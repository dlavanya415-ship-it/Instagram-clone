import { useState } from 'react';
import {
  Bookmark,
  Camera,
  ExternalLink,
  Grid3X3,
  Heart,
  Layers,
  MessageCircle,
  Pencil,
  UserPlus,
} from 'lucide-react';
import { formatWebsiteHref } from '../lib/imageUtils';
import type { CreatorProfile, FeedPost } from '../types/instagram';
import { Avatar } from './Avatar';
import { ResilientImage } from './ResilientImage';

interface ProfileViewProps {
  profile: CreatorProfile | null;
  isOwnProfile: boolean;
  isFollowing: boolean;
  posts: FeedPost[];
  savedPosts: FeedPost[];
  onToggleFollow: (uid: string) => void;
  onOpenEditProfile: () => void;
  onOpenPostDetail: (post: FeedPost) => void;
  onOpenCreate: () => void;
  onMessageUser: (uid: string) => void;
  onSignIn: () => void;
}

export function ProfileView({
  profile,
  isOwnProfile,
  isFollowing,
  posts,
  savedPosts,
  onToggleFollow,
  onOpenEditProfile,
  onOpenPostDetail,
  onOpenCreate,
  onMessageUser,
  onSignIn,
}: ProfileViewProps) {
  const [tab, setTab] = useState<'posts' | 'saved'>('posts');

  if (!profile) {
    return (
      <div className="max-w-lg mx-auto py-16 px-6 text-center space-y-5">
        <div className="w-16 h-16 rounded-full border border-zinc-300 dark:border-zinc-700 mx-auto flex items-center justify-center text-zinc-700 dark:text-zinc-300">
          <Camera className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            Your Lumengram Profile
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Sign in with Google to claim your username, customize your bio and avatar, save bookmarks, and manage your photo gallery.
          </p>
        </div>
        <button
          type="button"
          onClick={onSignIn}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  const displayedPosts = tab === 'saved' && isOwnProfile ? savedPosts : posts;
  const effectivePostCount = Math.max(profile.postsCount, posts.length);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-10 space-y-8">
      {/* Profile Header */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-12 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <Avatar
          src={profile.avatarUrl}
          name={profile.displayName}
          size="xl"
          storyRing="active"
        />

        <div className="flex-1 min-w-0 space-y-4 w-full">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50 truncate">
              {profile.username}
            </h1>

            {isOwnProfile ? (
              <button
                type="button"
                onClick={onOpenEditProfile}
                className="px-4 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-950 dark:text-zinc-50 inline-flex items-center gap-1.5 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit profile</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFollow(profile.uid)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    isFollowing
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{isFollowing ? 'Following' : 'Follow'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onMessageUser(profile.uid)}
                  className="px-4 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-950 dark:text-zinc-50"
                >
                  Message
                </button>
              </div>
            )}
          </div>

          {/* Stats Row */}
          <div className="flex items-center gap-6 sm:gap-8 text-sm">
            <div>
              <span className="font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                {effectivePostCount.toLocaleString()}
              </span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">posts</span>
            </div>
            <div>
              <span className="font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                {profile.followersCount.toLocaleString()}
              </span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">followers</span>
            </div>
            <div>
              <span className="font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                {profile.followingCount.toLocaleString()}
              </span>{' '}
              <span className="text-zinc-600 dark:text-zinc-400">following</span>
            </div>
          </div>

          {/* Bio & Website */}
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-zinc-950 dark:text-zinc-50">
              {profile.displayName}
            </p>
            {profile.bio && (
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                {profile.bio}
              </p>
            )}
            {profile.website && (
              <a
                href={formatWebsiteHref(profile.website)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium hover:underline"
              >
                <span>{profile.website}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex items-center justify-center gap-10 border-b border-zinc-200 dark:border-zinc-800 -mt-8">
        <button
          type="button"
          onClick={() => setTab('posts')}
          className={`py-3.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide border-t-2 -mt-px transition-colors ${
            tab === 'posts'
              ? 'border-zinc-950 dark:border-zinc-50 text-zinc-950 dark:text-zinc-50'
              : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <Grid3X3 className="w-4 h-4" />
          <span>Posts</span>
        </button>

        {isOwnProfile && (
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`py-3.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide border-t-2 -mt-px transition-colors ${
              tab === 'saved'
                ? 'border-zinc-950 dark:border-zinc-50 text-zinc-950 dark:text-zinc-50'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved</span>
          </button>
        )}
      </div>

      {/* 3-Column Photo Grid */}
      {displayedPosts.length === 0 ? (
        <div className="py-14 text-center space-y-3">
          <div className="w-14 h-14 rounded-full border border-zinc-300 dark:border-zinc-700 mx-auto flex items-center justify-center text-zinc-500">
            {tab === 'saved' ? <Bookmark className="w-6 h-6" /> : <Camera className="w-6 h-6" />}
          </div>
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {tab === 'saved' ? 'No saved posts yet' : 'No posts yet'}
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {tab === 'saved'
              ? 'Bookmark photos from the feed to revisit them here.'
              : isOwnProfile
                ? 'Share your first photograph to populate your gallery.'
                : 'This creator has not shared any photos yet.'}
          </p>
          {isOwnProfile && tab === 'posts' && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              Share your first photo
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1 sm:gap-4">
          {displayedPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onOpenPostDetail(post)}
              className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-900 group focus-visible:outline-2 focus-visible:outline-blue-600 sm:rounded-lg"
            >
              <ResilientImage
                src={post.mediaUrls[0]}
                alt={post.caption || post.authorUsername}
              />

              {post.mediaUrls.length > 1 && (
                <span className="absolute top-2 right-2 text-white drop-shadow">
                  <Layers className="w-4 h-4" />
                </span>
              )}

              <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 text-white text-sm font-semibold">
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Heart className="w-4 h-4 fill-white" />
                  {post.likesCount}
                </span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <MessageCircle className="w-4 h-4 fill-white" />
                  {post.commentsCount}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
