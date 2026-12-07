import { useState } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import type { CreatorProfile, FeedPost } from '../types/instagram';
import { Avatar } from './Avatar';
import { ResilientImage } from './ResilientImage';

interface SearchViewProps {
  creators: CreatorProfile[];
  posts: FeedPost[];
  followingIds: Set<string>;
  onViewProfile: (uid: string) => void;
  onToggleFollow: (uid: string) => void;
  onOpenPostDetail: (post: FeedPost) => void;
}

export function SearchView({
  creators,
  posts,
  followingIds,
  onViewProfile,
  onToggleFollow,
  onOpenPostDetail,
}: SearchViewProps) {
  const [queryText, setQueryText] = useState('');
  const normalized = queryText.trim().toLowerCase();

  const matchedCreators = creators.filter((c) => {
    if (!normalized) return true;
    return (
      c.username.toLowerCase().includes(normalized) ||
      c.displayName.toLowerCase().includes(normalized) ||
      c.bio.toLowerCase().includes(normalized)
    );
  });

  const matchedPosts = normalized
    ? posts.filter(
        (p) =>
          p.caption.toLowerCase().includes(normalized) ||
          p.location.toLowerCase().includes(normalized) ||
          p.authorUsername.toLowerCase().includes(normalized),
      )
    : [];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
        Search
      </h1>

      <div className="relative">
        <SearchIcon className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search creators, locations, or captions..."
          autoFocus
          className="w-full h-11 pl-10 pr-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        {queryText && (
          <button
            type="button"
            onClick={() => setQueryText('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-zinc-400 hover:text-zinc-700"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Creators Section */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          {normalized ? 'Matching accounts' : 'Discover creators'}
        </h2>
        {matchedCreators.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 py-4">
            No accounts found matching “{queryText}”.
          </p>
        ) : (
          <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
            {matchedCreators.map((creator) => {
              const isFollowing = followingIds.has(creator.uid);
              return (
                <div
                  key={creator.uid}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onViewProfile(creator.uid)}
                    className="flex items-center gap-3 min-w-0 text-left group"
                  >
                    <Avatar
                      src={creator.avatarUrl}
                      name={creator.displayName}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate group-hover:underline">
                        {creator.username}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {creator.displayName} · {creator.followersCount.toLocaleString()} followers
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(creator.uid)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                      isFollowing
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Matching Posts */}
      {normalized && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Matching posts
          </h2>
          {matchedPosts.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No posts matched your search.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {matchedPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onOpenPostDetail(post)}
                  className="aspect-square rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-900"
                >
                  <ResilientImage
                    src={post.mediaUrls[0]}
                    alt={post.caption || post.authorUsername}
                  />
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
