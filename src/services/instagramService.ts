import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  CreatorProfile,
  DirectMessageItem,
  FeedPost,
  PostComment,
} from '../types/instagram';

export interface CuratedPrefs {
  likedCuratedIds: string[];
  savedCuratedIds: string[];
  followedCuratedIds: string[];
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function sanitizeUsername(raw: string, uid: string): string {
  const base = raw
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, 22);
  if (base.length >= 3) return base;
  return `creator_${uid.slice(0, 6).toLowerCase()}`;
}

export async function ensureUserProfile(user: User): Promise<CreatorProfile> {
  const pubPath = `users_public/${user.uid}`;
  const privPath = `users_private/${user.uid}`;
  try {
    const pubRef = doc(db, 'users_public', user.uid);
    const privRef = doc(db, 'users_private', user.uid);
    const [pubSnap, privSnap] = await Promise.all([getDoc(pubRef), getDoc(privRef)]);

    if (!privSnap.exists()) {
      await setDoc(privRef, {
        uid: user.uid,
        email: (user.email || `${user.uid}@lumengram.app`).slice(0, 150),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (pubSnap.exists()) {
      const data = pubSnap.data();
      return {
        uid: data.uid,
        username: data.username,
        displayName: data.displayName,
        bio: data.bio || '',
        website: data.website || '',
        avatarUrl: data.avatarUrl || '',
        followersCount: Number(data.followersCount || 0),
        followingCount: Number(data.followingCount || 0),
        postsCount: Number(data.postsCount || 0),
        isPublic: true,
        createdAtMs: toMillis(data.createdAt),
      };
    }

    const emailPrefix = user.email ? user.email.split('@')[0] : '';
    const username = sanitizeUsername(user.displayName || emailPrefix || 'creator', user.uid);
    const displayName = (user.displayName || emailPrefix || 'Lumengram Creator').slice(0, 60);
    const avatarUrl =
      user.photoURL && user.photoURL.length <= 350000 ? user.photoURL : '';

    await setDoc(pubRef, {
      uid: user.uid,
      username,
      displayName,
      bio: 'Visual storyteller on Lumengram.',
      website: '',
      avatarUrl,
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      uid: user.uid,
      username,
      displayName,
      bio: 'Visual storyteller on Lumengram.',
      website: '',
      avatarUrl,
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      isPublic: true,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, pubPath || privPath);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    username: string;
    displayName: string;
    bio: string;
    website: string;
    avatarUrl: string;
  },
): Promise<void> {
  const path = `users_public/${uid}`;
  try {
    const pubRef = doc(db, 'users_public', uid);
    await setDoc(
      pubRef,
      {
        username: updates.username.trim().toLowerCase().slice(0, 30),
        displayName: updates.displayName.trim().slice(0, 60),
        bio: updates.bio.trim().slice(0, 200),
        website: updates.website.trim().slice(0, 120),
        avatarUrl: updates.avatarUrl.slice(0, 350000),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublicCreators(maxCount = 30): Promise<CreatorProfile[]> {
  const path = 'users_public';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(maxCount),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        username: data.username,
        displayName: data.displayName,
        bio: data.bio || '',
        website: data.website || '',
        avatarUrl: data.avatarUrl || '',
        followersCount: Number(data.followersCount || 0),
        followingCount: Number(data.followingCount || 0),
        postsCount: Number(data.postsCount || 0),
        isPublic: true,
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicPosts(maxCount = 30): Promise<FeedPost[]> {
  const path = 'posts';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      limit(maxCount),
    );
    const snap = await getDocs(q);
    const items: FeedPost[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorId: data.authorId,
        authorUsername: data.authorUsername,
        authorDisplayName: data.authorDisplayName,
        authorAvatarUrl: data.authorAvatarUrl || '',
        mediaUrls: Array.isArray(data.mediaUrls) ? data.mediaUrls : [],
        caption: data.caption || '',
        location: data.location || '',
        visibility: 'public',
        likesCount: Number(data.likesCount || 0),
        commentsCount: Number(data.commentsCount || 0),
        createdAtMs: toMillis(data.createdAt),
        isCurated: false,
      };
    });
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFeedPost(
  profile: CreatorProfile,
  payload: { mediaUrls: string[]; caption: string; location: string },
): Promise<FeedPost> {
  const postRef = doc(collection(db, 'posts'));
  const userRef = doc(db, 'users_public', profile.uid);
  const path = `posts/${postRef.id}`;
  const cleanMedia = payload.mediaUrls.slice(0, 4).filter(Boolean);

  try {
    const batch = writeBatch(db);
    batch.set(postRef, {
      authorId: profile.uid,
      authorUsername: profile.username,
      authorDisplayName: profile.displayName,
      authorAvatarUrl: profile.avatarUrl || '',
      mediaUrls: cleanMedia,
      caption: payload.caption.trim().slice(0, 2200),
      location: payload.location.trim().slice(0, 100),
      visibility: 'public',
      likesCount: 0,
      commentsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(userRef, {
      postsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      id: postRef.id,
      authorId: profile.uid,
      authorUsername: profile.username,
      authorDisplayName: profile.displayName,
      authorAvatarUrl: profile.avatarUrl || '',
      mediaUrls: cleanMedia,
      caption: payload.caption.trim().slice(0, 2200),
      location: payload.location.trim().slice(0, 100),
      visibility: 'public',
      likesCount: 0,
      commentsCount: 0,
      createdAtMs: Date.now(),
      isLiked: false,
      isSaved: false,
      isCurated: false,
      initialComments: [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFeedPost(postId: string, uid: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'posts', postId));
    batch.update(doc(db, 'users_public', uid), {
      postsCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function togglePostLike(
  postId: string,
  uid: string,
  currentlyLiked: boolean,
): Promise<void> {
  const path = `posts/${postId}/likes/${uid}`;
  try {
    const batch = writeBatch(db);
    const likeRef = doc(db, 'posts', postId, 'likes', uid);
    const postRef = doc(db, 'posts', postId);

    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(postRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(likeRef, {
        userId: uid,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserLikedPostIds(
  uid: string,
  postIds: string[],
): Promise<Set<string>> {
  const liked = new Set<string>();
  await Promise.all(
    postIds.map(async (postId) => {
      const path = `posts/${postId}/likes/${uid}`;
      try {
        const snap = await getDoc(doc(db, 'posts', postId, 'likes', uid));
        if (snap.exists()) liked.add(postId);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    }),
  );
  return liked;
}

export async function fetchUserBookmarks(uid: string): Promise<Set<string>> {
  const path = `users_private/${uid}/bookmarks`;
  try {
    const q = query(collection(db, 'users_private', uid, 'bookmarks'), limit(100));
    const snap = await getDocs(q);
    return new Set(snap.docs.map((d) => d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function togglePostBookmark(
  postId: string,
  uid: string,
  currentlySaved: boolean,
): Promise<void> {
  const path = `users_private/${uid}/bookmarks/${postId}`;
  try {
    const ref = doc(db, 'users_private', uid, 'bookmarks', postId);
    if (currentlySaved) {
      const batch = writeBatch(db);
      batch.delete(ref);
      await batch.commit();
    } else {
      await setDoc(ref, {
        postId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPostComments(postId: string): Promise<PostComment[]> {
  const path = `posts/${postId}/comments`;
  try {
    const q = query(collection(db, 'posts', postId, 'comments'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorId: data.authorId,
          authorUsername: data.authorUsername,
          authorAvatarUrl: data.authorAvatarUrl || '',
          text: data.text,
          createdAtMs: toMillis(data.createdAt),
        };
      })
      .sort((a, b) => a.createdAtMs - b.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addPostComment(
  postId: string,
  profile: CreatorProfile,
  text: string,
): Promise<PostComment> {
  const commentRef = doc(collection(db, 'posts', postId, 'comments'));
  const postRef = doc(db, 'posts', postId);
  const path = `posts/${postId}/comments/${commentRef.id}`;
  const cleanText = text.trim().slice(0, 500);

  try {
    const batch = writeBatch(db);
    batch.set(commentRef, {
      authorId: profile.uid,
      authorUsername: profile.username,
      authorAvatarUrl: profile.avatarUrl || '',
      text: cleanText,
      createdAt: serverTimestamp(),
    });
    batch.update(postRef, {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      id: commentRef.id,
      authorId: profile.uid,
      authorUsername: profile.username,
      authorAvatarUrl: profile.avatarUrl || '',
      text: cleanText,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePostComment(
  postId: string,
  commentId: string,
): Promise<void> {
  const path = `posts/${postId}/comments/${commentId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'posts', postId, 'comments', commentId));
    batch.update(doc(db, 'posts', postId), {
      commentsCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchFollowingIds(uid: string): Promise<Set<string>> {
  const path = 'follows';
  try {
    const q = query(
      collection(db, 'follows'),
      where('followerId', '==', uid),
      limit(100),
    );
    const snap = await getDocs(q);
    return new Set(snap.docs.map((d) => String(d.data().followingId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleFollowUser(
  currentUid: string,
  targetUid: string,
  currentlyFollowing: boolean,
): Promise<void> {
  const followId = `${currentUid}_${targetUid}`;
  const path = `follows/${followId}`;
  try {
    const batch = writeBatch(db);
    const followRef = doc(db, 'follows', followId);
    const currentUserRef = doc(db, 'users_public', currentUid);
    const targetUserRef = doc(db, 'users_public', targetUid);

    if (currentlyFollowing) {
      batch.delete(followRef);
      batch.update(currentUserRef, {
        followingCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      batch.update(targetUserRef, {
        followersCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(followRef, {
        followerId: currentUid,
        followingId: targetUid,
        createdAt: serverTimestamp(),
      });
      batch.update(currentUserRef, {
        followingCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      batch.update(targetUserRef, {
        followersCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCuratedPrefs(uid: string): Promise<CuratedPrefs> {
  const path = `users_private/${uid}/preferences/feed`;
  try {
    const snap = await getDoc(doc(db, 'users_private', uid, 'preferences', 'feed'));
    if (!snap.exists()) {
      return { likedCuratedIds: [], savedCuratedIds: [], followedCuratedIds: [] };
    }
    const data = snap.data();
    return {
      likedCuratedIds: Array.isArray(data.likedCuratedIds) ? data.likedCuratedIds : [],
      savedCuratedIds: Array.isArray(data.savedCuratedIds) ? data.savedCuratedIds : [],
      followedCuratedIds: Array.isArray(data.followedCuratedIds) ? data.followedCuratedIds : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCuratedPrefs(uid: string, prefs: CuratedPrefs): Promise<void> {
  const path = `users_private/${uid}/preferences/feed`;
  try {
    await setDoc(doc(db, 'users_private', uid, 'preferences', 'feed'), {
      likedCuratedIds: prefs.likedCuratedIds.slice(0, 50),
      savedCuratedIds: prefs.savedCuratedIds.slice(0, 50),
      followedCuratedIds: prefs.followedCuratedIds.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchDirectMessages(uid: string): Promise<DirectMessageItem[]> {
  const path = 'direct_messages';
  try {
    const [sentSnap, recvSnap] = await Promise.all([
      getDocs(query(collection(db, 'direct_messages'), where('senderId', '==', uid), limit(50))),
      getDocs(query(collection(db, 'direct_messages'), where('recipientId', '==', uid), limit(50))),
    ]);
    const map = new Map<string, DirectMessageItem>();
    for (const d of [...sentSnap.docs, ...recvSnap.docs]) {
      const data = d.data();
      map.set(d.id, {
        id: d.id,
        senderId: data.senderId,
        recipientId: data.recipientId,
        text: data.text,
        createdAtMs: toMillis(data.createdAt),
      });
    }
    return Array.from(map.values()).sort((a, b) => a.createdAtMs - b.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendDirectMessage(
  senderId: string,
  recipientId: string,
  text: string,
): Promise<DirectMessageItem> {
  const msgRef = doc(collection(db, 'direct_messages'));
  const path = `direct_messages/${msgRef.id}`;
  const cleanText = text.trim().slice(0, 1000);
  try {
    await setDoc(msgRef, {
      senderId,
      recipientId,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
    return {
      id: msgRef.id,
      senderId,
      recipientId,
      text: cleanText,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
