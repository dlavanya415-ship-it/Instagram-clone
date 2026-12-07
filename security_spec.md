# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **PII Isolation**: Email addresses and private account settings live exclusively in `users_private/{userId}` and are readable/writable only by `request.auth.uid == userId`. `users_public/{userId}` never contains PII.
2. **Identity Integrity**: Every created `users_public`, `posts`, `likes`, `comments`, `follows`, and `direct_messages` record must bind its author/owner/sender/follower field to `request.auth.uid` (and require `request.auth.token.email_verified == true`).
3. **Immutable Ownership & Creation Timestamps**: `uid`, `authorId`, `followerId`, `followingId`, `createdAt`, and `visibility` cannot be modified after creation; `createdAt == request.time` on create and `updatedAt == request.time` on update.
4. **Atomic Counter Synchronization**: `posts.likesCount`, `posts.commentsCount`, `users_public.postsCount`, `users_public.followersCount`, and `users_public.followingCount` can only change by `+1` or `-1` in an atomic batch synchronized with their corresponding child/relationship document (`existsAfter` / `getAfter`).
5. **Strict Schema & Bounds**: All IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), strings have explicit `size()` limits, `mediaUrls` has 1..4 valid string elements, and unknown shadow keys are rejected via `hasOnly()`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Profile**: Create `users_public/{uid}` with extra field `isAdmin: true`.
2. **Identity Spoofing on Post**: Create `posts/{postId}` with `authorId: "victim_uid"` while authenticated as `attacker_uid`.
3. **Unverified Email Write**: Create `posts/{postId}` when `request.auth.token.email_verified == false`.
4. **PII Snooping**: Read `users_private/victim_uid` while authenticated as `attacker_uid`.
5. **Arbitrary Like Counter Inflation**: Update `posts/{postId}` setting `likesCount: 9999` without a batched `likes/{uid}` document.
6. **Double-Like Abuse**: Create `posts/{postId}/likes/{uid}` when `likes/{uid}` already exists.
7. **Orphan Comment Injection**: Create `posts/nonexistent_post/comments/c1` where the parent post does not exist.
8. **Self-Follow Abuse**: Create `follows/uid_uid` where `followerId == followingId`.
9. **Oversized Caption / Resource Exhaustion**: Create `posts/{postId}` with a 5,000-char caption (`> 2200`).
10. **Empty Media Array**: Create `posts/{postId}` with `mediaUrls: []`.
11. **Timestamp Forgery**: Create `posts/{postId}` with a backdated client timestamp `createdAt != request.time`.
12. **Direct Message Eavesdropping**: Read `direct_messages/{messageId}` where `senderId` and `recipientId` are neither `request.auth.uid`.
