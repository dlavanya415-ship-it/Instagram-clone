import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { CreatePostModal } from './components/CreatePostModal';
import { EditProfileModal } from './components/EditProfileModal';
import { ExploreView } from './components/ExploreView';
import { MessagesView } from './components/MessagesView';
import { Navigation } from './components/Navigation';
import { NotificationsView } from './components/NotificationsView';
import { PostCard } from './components/PostCard';
import { PostDetailModal } from './components/PostDetailModal';
import { ProfileView } from './components/ProfileView';
import { ReelsView } from './components/ReelsView';
import { RightSidebar } from './components/RightSidebar';
import { SearchView } from './components/SearchView';
import { StoriesBar } from './components/StoriesBar';
import { StoryViewerModal } from './components/StoryViewerModal';
import {
  CURATED_CREATORS,
  CURATED_NOTIFICATIONS,
  CURATED_POSTS,
  CURATED_REELS,
  CURATED_STORIES,
  INITIAL_CURATED_MESSAGES,
} from './data/seedData';
import { auth, googleAuthProvider, testConnection } from './lib/firebase';
import {
  addPostComment,
  createFeedPost,
  deleteFeedPost,
  deletePostComment,
  ensureUserProfile,
  fetchCuratedPrefs,
  fetchDirectMessages,
  fetchFollowingIds,
  fetchPostComments,
  fetchPublicCreators,
  fetchPublicPosts,
  fetchUserBookmarks,
  fetchUserLikedPostIds,
  saveCuratedPrefs,
  sendDirectMessage,
  toggleFollowUser,
  togglePostBookmark,
  togglePostLike,
  updateUserProfile,
} from './services/instagramService';
import type {
  CreatorProfile,
  DirectMessageItem,
  FeedPost,
  NavSection,
  NotificationItem,
  PostComment,
  ReelItem,
} from './types/instagram';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [feedMode, setFeedMode] = useState<'all' | 'following'>('all');

  // Auth & Current User State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<CreatorProfile | null>(null);

  // Content & Social State
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [firestorePosts, setFirestorePosts] = useState<FeedPost[]>([]);
  const [sessionPosts, setSessionPosts] = useState<FeedPost[]>([]);
  const [curatedPostsState, setCuratedPostsState] = useState<FeedPost[]>(CURATED_POSTS);
  const [firestoreCreators, setFirestoreCreators] = useState<CreatorProfile[]>([]);
  const [curatedCreatorsState, setCuratedCreatorsState] =
    useState<CreatorProfile[]>(CURATED_CREATORS);

  // Interactions State
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());
  const [followingIds, setFollowingIds] = useState<Set<string>>(
    new Set(['curated_maya', 'curated_kenji']),
  );
  const [commentsByPost, setCommentsByPost] = useState<Record<string, PostComment[]>>(() => {
    const initial: Record<string, PostComment[]> = {};
    for (const p of CURATED_POSTS) {
      if (p.initialComments) initial[p.id] = p.initialComments;
    }
    return initial;
  });
  const [seenStoryIds, setSeenStoryIds] = useState<Set<string>>(new Set());
  const [likedReelIds, setLikedReelIds] = useState<Set<string>>(new Set());
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(CURATED_NOTIFICATIONS);
  const [messages, setMessages] = useState<DirectMessageItem[]>(() =>
    Object.values(INITIAL_CURATED_MESSAGES).flat(),
  );

  // Modals & Navigation Targets
  const [createOpen, setCreateOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [storyViewerIndex, setStoryViewerIndex] = useState<number | null>(null);
  const [detailPostId, setDetailPostId] = useState<string | null>(null);
  const [viewedProfileId, setViewedProfileId] = useState<string | null>(null);
  const [messageRecipientId, setMessageRecipientId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; kind: 'info' | 'success' } | null>(
    null,
  );

  const showToast = useCallback((message: string, kind: 'info' | 'success' = 'info') => {
    setToast({ message, kind });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  }, []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Initial Firestore connection check & public data load
  useEffect(() => {
    let active = true;
    testConnection();

    (async () => {
      try {
        const [posts, creators] = await Promise.all([
          fetchPublicPosts(30),
          fetchPublicCreators(30),
        ]);
        if (!active) return;
        setFirestorePosts(posts);
        setFirestoreCreators(creators);
      } catch {
        // Curated feed remains available if offline
      } finally {
        if (active) setLoadingFeed(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setCurrentUserProfile(null);
        setAuthReady(true);
        return;
      }

      try {
        const profile = await ensureUserProfile(user);
        setCurrentUserProfile(profile);
        setFirestoreCreators((prev) => {
          const exists = prev.some((c) => c.uid === profile.uid);
          return exists
            ? prev.map((c) => (c.uid === profile.uid ? profile : c))
            : [profile, ...prev];
        });

        const [bookmarks, follows, prefs, dms, latestPosts] = await Promise.all([
          fetchUserBookmarks(user.uid),
          fetchFollowingIds(user.uid),
          fetchCuratedPrefs(user.uid),
          fetchDirectMessages(user.uid),
          fetchPublicPosts(30),
        ]);

        setFirestorePosts(latestPosts);
        const fsPostLikes = await fetchUserLikedPostIds(
          user.uid,
          latestPosts.map((p) => p.id),
        );

        setLikedPostIds(new Set([...fsPostLikes, ...prefs.likedCuratedIds]));
        setSavedPostIds(new Set([...bookmarks, ...prefs.savedCuratedIds]));
        setFollowingIds(
          new Set([
            ...follows,
            ...(prefs.followedCuratedIds.length > 0
              ? prefs.followedCuratedIds
              : ['curated_maya', 'curated_kenji']),
          ]),
        );

        setMessages((prev) => {
          const curatedMsgs = prev.filter((m) => m.senderId.startsWith('curated_') || m.recipientId.startsWith('curated_'));
          const merged = new Map<string, DirectMessageItem>();
          for (const m of [...curatedMsgs, ...dms]) merged.set(m.id, m);
          return Array.from(merged.values()).sort((a, b) => a.createdAtMs - b.createdAtMs);
        });
      } catch {
        showToast('Signed in, but some profile preferences could not sync.', 'info');
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, [showToast]);

  const allPosts = useMemo(() => {
    const combined = [...sessionPosts, ...firestorePosts, ...curatedPostsState];
    return combined.sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [sessionPosts, firestorePosts, curatedPostsState]);

  const allCreators = useMemo(() => {
    const map = new Map<string, CreatorProfile>();
    for (const c of [...firestoreCreators, ...curatedCreatorsState]) {
      map.set(c.uid, c);
    }
    if (currentUserProfile) {
      map.set(currentUserProfile.uid, currentUserProfile);
    }
    return Array.from(map.values());
  }, [firestoreCreators, curatedCreatorsState, currentUserProfile]);

  const visibleFeedPosts = useMemo(() => {
    if (feedMode === 'all') return allPosts;
    return allPosts.filter(
      (p) => followingIds.has(p.authorId) || p.authorId === currentUserProfile?.uid,
    );
  }, [allPosts, feedMode, followingIds, currentUserProfile]);

  const suggestedCreators = useMemo(() => {
    return allCreators
      .filter((c) => c.uid !== currentUserProfile?.uid)
      .slice(0, 5);
  }, [allCreators, currentUserProfile]);

  const persistCuratedPrefsIfSignedIn = useCallback(
    async (nextLikes: Set<string>, nextSaves: Set<string>, nextFollows: Set<string>) => {
      if (!firebaseUser) return;
      try {
        await saveCuratedPrefs(firebaseUser.uid, {
          likedCuratedIds: Array.from(nextLikes).filter((id) => id.startsWith('curated_')),
          savedCuratedIds: Array.from(nextSaves).filter((id) => id.startsWith('curated_')),
          followedCuratedIds: Array.from(nextFollows).filter((id) =>
            id.startsWith('curated_'),
          ),
        });
      } catch {
        // Non-blocking
      }
    },
    [firebaseUser],
  );

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
      showToast('Signed in to Lumengram', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Sign-in did not complete. Please allow popups and try again.', 'info');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setViewedProfileId(null);
    showToast('Signed out', 'info');
  };

  const handleLoadComments = useCallback(
    async (postId: string) => {
      if (postId.startsWith('curated_') || postId.startsWith('session_')) return;
      try {
        const list = await fetchPostComments(postId);
        setCommentsByPost((prev) => ({ ...prev, [postId]: list }));
      } catch {
        // Ignore transient read errors
      }
    },
    [],
  );

  const handleToggleLike = async (post: FeedPost) => {
    const currentlyLiked = likedPostIds.has(post.id);
    const isLocalOnly = Boolean(post.isCurated) || post.id.startsWith('session_');

    if (!isLocalOnly && !firebaseUser) {
      showToast('Sign in with Google to like community posts.', 'info');
      return;
    }

    const nextLikes = new Set(likedPostIds);
    if (currentlyLiked) nextLikes.delete(post.id);
    else nextLikes.add(post.id);
    setLikedPostIds(nextLikes);

    const delta = currentlyLiked ? -1 : 1;
    const applyDelta = (list: FeedPost[]) =>
      list.map((item) =>
        item.id === post.id
          ? { ...item, likesCount: Math.max(0, item.likesCount + delta) }
          : item,
      );

    if (post.isCurated) {
      setCuratedPostsState(applyDelta);
      await persistCuratedPrefsIfSignedIn(nextLikes, savedPostIds, followingIds);
      return;
    }
    if (post.id.startsWith('session_')) {
      setSessionPosts(applyDelta);
      return;
    }

    setFirestorePosts(applyDelta);
    try {
      await togglePostLike(post.id, firebaseUser!.uid, currentlyLiked);
    } catch {
      // Revert optimistic update on failure
      setLikedPostIds(likedPostIds);
      setFirestorePosts((list) =>
        list.map((item) =>
          item.id === post.id
            ? { ...item, likesCount: Math.max(0, item.likesCount - delta) }
            : item,
        ),
      );
      showToast('Could not update like. Please try again.', 'info');
    }
  };

  const handleToggleSave = async (post: FeedPost) => {
    const currentlySaved = savedPostIds.has(post.id);
    const isLocalOnly = Boolean(post.isCurated) || post.id.startsWith('session_');

    if (!isLocalOnly && !firebaseUser) {
      showToast('Sign in with Google to bookmark posts.', 'info');
      return;
    }

    const nextSaves = new Set(savedPostIds);
    if (currentlySaved) nextSaves.delete(post.id);
    else nextSaves.add(post.id);
    setSavedPostIds(nextSaves);

    if (post.isCurated || post.id.startsWith('session_')) {
      await persistCuratedPrefsIfSignedIn(likedPostIds, nextSaves, followingIds);
      showToast(currentlySaved ? 'Removed from saved' : 'Saved to your profile', 'success');
      return;
    }

    try {
      await togglePostBookmark(post.id, firebaseUser!.uid, currentlySaved);
      showToast(currentlySaved ? 'Removed from saved' : 'Saved to your profile', 'success');
    } catch {
      setSavedPostIds(savedPostIds);
      showToast('Could not update bookmark.', 'info');
    }
  };

  const handleAddComment = async (post: FeedPost, text: string): Promise<boolean> => {
    const isLocalOnly = Boolean(post.isCurated) || post.id.startsWith('session_');

    if (!isLocalOnly && (!firebaseUser || !currentUserProfile)) {
      showToast('Sign in with Google to comment on community posts.', 'info');
      return false;
    }

    if (isLocalOnly) {
      const comment: PostComment = {
        id: `c_${Date.now()}`,
        authorId: currentUserProfile?.uid || 'guest',
        authorUsername: currentUserProfile?.username || 'guest.viewer',
        authorAvatarUrl: currentUserProfile?.avatarUrl || '',
        text,
        createdAtMs: Date.now(),
      };
      setCommentsByPost((prev) => ({
        ...prev,
        [post.id]: [...(prev[post.id] || []), comment],
      }));
      const bump = (list: FeedPost[]) =>
        list.map((p) =>
          p.id === post.id ? { ...p, commentsCount: p.commentsCount + 1 } : p,
        );
      if (post.isCurated) setCuratedPostsState(bump);
      else setSessionPosts(bump);
      return true;
    }

    try {
      const created = await addPostComment(post.id, currentUserProfile!, text);
      setCommentsByPost((prev) => ({
        ...prev,
        [post.id]: [...(prev[post.id] || []), created],
      }));
      setFirestorePosts((list) =>
        list.map((p) =>
          p.id === post.id ? { ...p, commentsCount: p.commentsCount + 1 } : p,
        ),
      );
      return true;
    } catch {
      showToast('Could not post comment. Please try again.', 'info');
      return false;
    }
  };

  const handleDeleteComment = async (post: FeedPost, commentId: string) => {
    const isLocalOnly = Boolean(post.isCurated) || post.id.startsWith('session_');
    setCommentsByPost((prev) => ({
      ...prev,
      [post.id]: (prev[post.id] || []).filter((c) => c.id !== commentId),
    }));

    const decrementCount = (list: FeedPost[]) =>
      list.map((p) =>
        p.id === post.id
          ? { ...p, commentsCount: Math.max(0, p.commentsCount - 1) }
          : p,
      );

    if (isLocalOnly) {
      if (post.isCurated) setCuratedPostsState(decrementCount);
      else setSessionPosts(decrementCount);
      return;
    }

    setFirestorePosts(decrementCount);
    try {
      await deletePostComment(post.id, commentId);
    } catch {
      showToast('Could not delete comment.', 'info');
    }
  };

  const handleToggleFollow = async (targetUid: string) => {
    if (targetUid === currentUserProfile?.uid) return;
    const currentlyFollowing = followingIds.has(targetUid);
    const isCuratedTarget = targetUid.startsWith('curated_');

    if (!isCuratedTarget && (!firebaseUser || !currentUserProfile)) {
      showToast('Sign in with Google to follow creators.', 'info');
      return;
    }

    const nextFollows = new Set(followingIds);
    if (currentlyFollowing) nextFollows.delete(targetUid);
    else nextFollows.add(targetUid);
    setFollowingIds(nextFollows);

    const delta = currentlyFollowing ? -1 : 1;

    if (isCuratedTarget) {
      setCuratedCreatorsState((list) =>
        list.map((c) =>
          c.uid === targetUid
            ? { ...c, followersCount: Math.max(0, c.followersCount + delta) }
            : c,
        ),
      );
      await persistCuratedPrefsIfSignedIn(likedPostIds, savedPostIds, nextFollows);
      return;
    }

    setFirestoreCreators((list) =>
      list.map((c) =>
        c.uid === targetUid
          ? { ...c, followersCount: Math.max(0, c.followersCount + delta) }
          : c,
      ),
    );
    setCurrentUserProfile((prev) =>
      prev
        ? { ...prev, followingCount: Math.max(0, prev.followingCount + delta) }
        : prev,
    );

    try {
      await toggleFollowUser(firebaseUser!.uid, targetUid, currentlyFollowing);
    } catch {
      setFollowingIds(followingIds);
      showToast('Could not update follow status.', 'info');
    }
  };

  const handleCreatePost = async (payload: {
    mediaUrls: string[];
    caption: string;
    location: string;
  }) => {
    if (firebaseUser && currentUserProfile) {
      const created = await createFeedPost(currentUserProfile, payload);
      setFirestorePosts((prev) => [created, ...prev]);
      setCurrentUserProfile((prev) =>
        prev ? { ...prev, postsCount: prev.postsCount + 1 } : prev,
      );
      showToast('Post shared to your feed', 'success');
      setActiveSection('home');
      return;
    }

    const guestPost: FeedPost = {
      id: `session_${Date.now()}`,
      authorId: 'guest',
      authorUsername: 'guest.viewer',
      authorDisplayName: 'Guest Viewer',
      authorAvatarUrl: '',
      mediaUrls: payload.mediaUrls,
      caption: payload.caption,
      location: payload.location,
      visibility: 'public',
      likesCount: 0,
      commentsCount: 0,
      createdAtMs: Date.now(),
      isCurated: false,
      initialComments: [],
    };
    setSessionPosts((prev) => [guestPost, ...prev]);
    showToast('Preview post added (sign in to save permanently)', 'info');
    setActiveSection('home');
  };

  const handleDeletePost = async (post: FeedPost) => {
    if (post.id.startsWith('session_')) {
      setSessionPosts((prev) => prev.filter((p) => p.id !== post.id));
      showToast('Post deleted', 'info');
      return;
    }
    if (!firebaseUser || post.authorId !== firebaseUser.uid) return;

    setFirestorePosts((prev) => prev.filter((p) => p.id !== post.id));
    setCurrentUserProfile((prev) =>
      prev ? { ...prev, postsCount: Math.max(0, prev.postsCount - 1) } : prev,
    );
    try {
      await deleteFeedPost(post.id, firebaseUser.uid);
      showToast('Post deleted', 'info');
    } catch {
      showToast('Could not delete post.', 'info');
    }
  };

  const handleUpdateProfile = async (updates: {
    username: string;
    displayName: string;
    bio: string;
    website: string;
    avatarUrl: string;
  }) => {
    if (!firebaseUser || !currentUserProfile) return;
    await updateUserProfile(firebaseUser.uid, updates);
    const updated: CreatorProfile = { ...currentUserProfile, ...updates };
    setCurrentUserProfile(updated);
    setFirestoreCreators((prev) =>
      prev.map((c) => (c.uid === updated.uid ? updated : c)),
    );
    showToast('Profile updated', 'success');
  };

  const handleSendMessage = async (recipient: CreatorProfile, text: string) => {
    const isCuratedRecipient = recipient.uid.startsWith('curated_');
    if (!isCuratedRecipient && firebaseUser) {
      try {
        const sent = await sendDirectMessage(firebaseUser.uid, recipient.uid, text);
        setMessages((prev) => [...prev, sent]);
        return;
      } catch {
        showToast('Could not send message.', 'info');
        return;
      }
    }

    const msg: DirectMessageItem = {
      id: `dm_${Date.now()}`,
      senderId: currentUserProfile?.uid || 'me',
      recipientId: recipient.uid,
      text,
      createdAtMs: Date.now(),
    };
    setMessages((prev) => [...prev, msg]);
  };

  const handleSharePost = async (post: FeedPost) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${window.location.origin}/?post=${post.id}`);
      }
    } catch {
      // Clipboard may be blocked in sandboxed iframes
    }
    showToast(`Link copied for @${post.authorUsername}'s post`, 'success');
  };

  const handleShareReel = async (reel: ReelItem) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${window.location.origin}/?reel=${reel.id}`);
      }
    } catch {
      // Ignore clipboard restriction
    }
    showToast(`Link copied for @${reel.authorUsername}'s reel`, 'success');
  };

  const handleViewProfile = (uid: string) => {
    if (uid === 'guest') return;
    setViewedProfileId(uid);
    setActiveSection('profile');
  };

  const handleSelectSection = (section: NavSection) => {
    if (section === 'profile') {
      setViewedProfileId(currentUserProfile?.uid || null);
    }
    setActiveSection(section);
  };

  const activeDetailPost = detailPostId
    ? allPosts.find((p) => p.id === detailPostId) || null
    : null;

  const profileToDisplay = viewedProfileId
    ? allCreators.find((c) => c.uid === viewedProfileId) || currentUserProfile
    : currentUserProfile;

  const isOwnViewedProfile = Boolean(
    currentUserProfile &&
      profileToDisplay &&
      currentUserProfile.uid === profileToDisplay.uid,
  );

  const profilePosts = profileToDisplay
    ? allPosts.filter((p) => p.authorId === profileToDisplay.uid)
    : [];

  const savedPosts = allPosts.filter((p) => savedPostIds.has(p.id));
  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 flex flex-col md:flex-row">
      <Navigation
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onOpenCreate={() => setCreateOpen(true)}
        currentUserProfile={currentUserProfile}
        unreadNotifications={unreadNotificationCount}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-20 md:pb-8">
        {activeSection === 'home' && (
          <div className="max-w-5xl mx-auto px-4 pt-3 md:pt-6 flex justify-center gap-12">
            {/* Feed Column */}
            <div className="w-full max-w-[540px] space-y-4">
              <StoriesBar
                stories={CURATED_STORIES}
                seenStoryIds={seenStoryIds}
                currentUserProfile={currentUserProfile}
                onOpenStory={(idx) => setStoryViewerIndex(idx)}
                onOpenCreate={() => setCreateOpen(true)}
              />

              {/* Feed Mode Toggle */}
              <div className="flex items-center justify-between pt-1">
                <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 gap-1">
                  <button
                    type="button"
                    onClick={() => setFeedMode('all')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      feedMode === 'all'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    All Public
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedMode('following')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      feedMode === 'following'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    Following
                  </button>
                </div>

                {!currentUserProfile && authReady && (
                  <button
                    type="button"
                    onClick={handleSignIn}
                    className="lg:hidden text-xs font-semibold text-blue-600 dark:text-blue-400"
                  >
                    Sign in
                  </button>
                )}
              </div>

              {/* Posts Feed */}
              {loadingFeed ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-500">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <p className="text-sm">Loading feed...</p>
                </div>
              ) : visibleFeedPosts.length === 0 ? (
                <div className="py-14 px-6 text-center rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 space-y-3">
                  <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Your Following feed is quiet
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Follow creators from Suggestions or switch to All Public to explore recent photos.
                  </p>
                  <button
                    type="button"
                    onClick={() => setFeedMode('all')}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    View All Public posts
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleFeedPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      isLiked={likedPostIds.has(post.id)}
                      isSaved={savedPostIds.has(post.id)}
                      isFollowingAuthor={followingIds.has(post.authorId)}
                      isOwnPost={
                        Boolean(currentUserProfile && post.authorId === currentUserProfile.uid) ||
                        post.id.startsWith('session_')
                      }
                      currentUserId={currentUserProfile?.uid || 'guest'}
                      comments={commentsByPost[post.id] || post.initialComments || []}
                      onLoadComments={handleLoadComments}
                      onToggleLike={handleToggleLike}
                      onToggleSave={handleToggleSave}
                      onAddComment={handleAddComment}
                      onDeleteComment={handleDeleteComment}
                      onToggleFollow={handleToggleFollow}
                      onDeletePost={handleDeletePost}
                      onViewProfile={handleViewProfile}
                      onOpenDetail={(p) => setDetailPostId(p.id)}
                      onShare={handleSharePost}
                    />
                  ))}
                </div>
              )}
            </div>

            <RightSidebar
              currentUserProfile={currentUserProfile}
              suggestedCreators={suggestedCreators}
              followingIds={followingIds}
              onToggleFollow={handleToggleFollow}
              onViewProfile={handleViewProfile}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
          </div>
        )}

        {activeSection === 'search' && (
          <SearchView
            creators={allCreators}
            posts={allPosts}
            followingIds={followingIds}
            onViewProfile={handleViewProfile}
            onToggleFollow={handleToggleFollow}
            onOpenPostDetail={(p) => setDetailPostId(p.id)}
          />
        )}

        {activeSection === 'explore' && (
          <ExploreView
            posts={allPosts}
            onOpenPostDetail={(p) => setDetailPostId(p.id)}
          />
        )}

        {activeSection === 'reels' && (
          <ReelsView
            reels={CURATED_REELS}
            likedReelIds={likedReelIds}
            followingIds={followingIds}
            onToggleLikeReel={(id) =>
              setLikedReelIds((prev) => {
                const next = new Set(prev);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                return next;
              })
            }
            onToggleFollow={handleToggleFollow}
            onViewProfile={handleViewProfile}
            onShareReel={handleShareReel}
          />
        )}

        {activeSection === 'messages' && (
          <MessagesView
            currentUserProfile={currentUserProfile}
            creators={allCreators}
            initialRecipientId={messageRecipientId}
            messages={messages}
            onSendMessage={handleSendMessage}
            onSignIn={handleSignIn}
          />
        )}

        {activeSection === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            followingIds={followingIds}
            posts={allPosts}
            onToggleFollow={handleToggleFollow}
            onViewProfile={handleViewProfile}
            onOpenPostDetail={(p) => setDetailPostId(p.id)}
            onMarkAllRead={() =>
              setNotifications((list) => list.map((n) => ({ ...n, read: true })))
            }
          />
        )}

        {activeSection === 'profile' && (
          <ProfileView
            profile={profileToDisplay}
            isOwnProfile={isOwnViewedProfile}
            isFollowing={
              profileToDisplay ? followingIds.has(profileToDisplay.uid) : false
            }
            posts={profilePosts}
            savedPosts={savedPosts}
            onToggleFollow={handleToggleFollow}
            onOpenEditProfile={() => setEditProfileOpen(true)}
            onOpenPostDetail={(p) => setDetailPostId(p.id)}
            onOpenCreate={() => setCreateOpen(true)}
            onMessageUser={(uid) => {
              setMessageRecipientId(uid);
              setActiveSection('messages');
            }}
            onSignIn={handleSignIn}
          />
        )}
      </main>

      {/* Modals */}
      {createOpen && (
        <CreatePostModal
          currentUserProfile={currentUserProfile}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreatePost}
          onSignIn={handleSignIn}
        />
      )}

      {editProfileOpen && currentUserProfile && (
        <EditProfileModal
          profile={currentUserProfile}
          onClose={() => setEditProfileOpen(false)}
          onSave={handleUpdateProfile}
        />
      )}

      {storyViewerIndex !== null && (
        <StoryViewerModal
          stories={CURATED_STORIES}
          initialIndex={storyViewerIndex}
          onClose={() => setStoryViewerIndex(null)}
          onMarkSeen={(storyId) =>
            setSeenStoryIds((prev) => {
              if (prev.has(storyId)) return prev;
              const next = new Set(prev);
              next.add(storyId);
              return next;
            })
          }
          onReply={(authorId, username, text) => {
            const target = allCreators.find((c) => c.uid === authorId);
            if (target) handleSendMessage(target, text);
            showToast(`Replied to @${username}`, 'success');
          }}
          onViewProfile={handleViewProfile}
        />
      )}

      {activeDetailPost && (
        <PostDetailModal
          post={activeDetailPost}
          isLiked={likedPostIds.has(activeDetailPost.id)}
          isSaved={savedPostIds.has(activeDetailPost.id)}
          isFollowingAuthor={followingIds.has(activeDetailPost.authorId)}
          isOwnPost={
            Boolean(
              currentUserProfile &&
                activeDetailPost.authorId === currentUserProfile.uid,
            ) || activeDetailPost.id.startsWith('session_')
          }
          currentUserId={currentUserProfile?.uid || 'guest'}
          comments={
            commentsByPost[activeDetailPost.id] ||
            activeDetailPost.initialComments ||
            []
          }
          onLoadComments={handleLoadComments}
          onClose={() => setDetailPostId(null)}
          onToggleLike={handleToggleLike}
          onToggleSave={handleToggleSave}
          onAddComment={handleAddComment}
          onDeleteComment={handleDeleteComment}
          onToggleFollow={handleToggleFollow}
          onDeletePost={handleDeletePost}
          onViewProfile={handleViewProfile}
          onShare={handleSharePost}
        />
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium shadow-xl"
        >
          {toast.kind === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-blue-400 dark:text-blue-600 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
            className="opacity-70 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
