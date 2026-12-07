/**
 * Payload-First Security Rule Verification Suite (Dirty Dozen)
 * Validates that every adversarial payload violates at least one Eight Pillars gate.
 */

export const DIRTY_DOZEN_SPECS = [
  {
    id: 1,
    name: 'Shadow Field Injection on Public Profile',
    collection: 'users_public/{uid}',
    payload: { uid: 'u1', username: 'maya.lin', isAdmin: true },
    expected: 'PERMISSION_DENIED (hasOnly rejects isAdmin)',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Post',
    collection: 'posts/{postId}',
    payload: { authorId: 'victim_uid', visibility: 'public' },
    expected: 'PERMISSION_DENIED (authorId != request.auth.uid)',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    collection: 'posts/{postId}',
    auth: { uid: 'u1', email_verified: false },
    expected: 'PERMISSION_DENIED (isVerified requires email_verified == true)',
  },
  {
    id: 4,
    name: 'PII Snooping on Private User Doc',
    collection: 'users_private/victim_uid',
    auth: { uid: 'attacker_uid', email_verified: true },
    expected: 'PERMISSION_DENIED (isOwner enforces uid == userId)',
  },
  {
    id: 5,
    name: 'Arbitrary Like Counter Inflation',
    collection: 'posts/{postId}',
    payload: { likesCount: 9999 },
    expected: 'PERMISSION_DENIED (requires +1 and existsAfter on likes/{uid})',
  },
  {
    id: 6,
    name: 'Double-Like Abuse',
    collection: 'posts/{postId}/likes/{uid}',
    expected: 'PERMISSION_DENIED (doc already exists / +1 gate)',
  },
  {
    id: 7,
    name: 'Orphan Comment Injection',
    collection: 'posts/missing_post/comments/c1',
    expected: 'PERMISSION_DENIED (exists(/posts/missing_post) fails)',
  },
  {
    id: 8,
    name: 'Self-Follow Abuse',
    collection: 'follows/u1_u1',
    payload: { followerId: 'u1', followingId: 'u1' },
    expected: 'PERMISSION_DENIED (followerId != followingId fails)',
  },
  {
    id: 9,
    name: 'Oversized Caption Resource Exhaustion',
    collection: 'posts/{postId}',
    payload: { captionLength: 5000 },
    expected: 'PERMISSION_DENIED (caption.size() <= 2200 fails)',
  },
  {
    id: 10,
    name: 'Empty Media Array',
    collection: 'posts/{postId}',
    payload: { mediaUrls: [] },
    expected: 'PERMISSION_DENIED (mediaUrls.size() >= 1 fails)',
  },
  {
    id: 11,
    name: 'Timestamp Forgery',
    collection: 'posts/{postId}',
    payload: { createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED (createdAt == request.time fails)',
  },
  {
    id: 12,
    name: 'Direct Message Eavesdropping',
    collection: 'direct_messages/{messageId}',
    auth: { uid: 'eavesdropper', email_verified: true },
    expected: 'PERMISSION_DENIED (senderId/recipientId != request.auth.uid)',
  },
];
