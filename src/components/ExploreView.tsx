import { useState } from 'react';
import { Heart, Layers, MessageCircle } from 'lucide-react';
import type { FeedPost } from '../types/instagram';
import { ResilientImage } from './ResilientImage';

interface ExploreViewProps {
  posts: FeedPost[];
  onOpenPostDetail: (post: FeedPost) => void;
}

const CATEGORIES = ['All', 'Architecture', 'Culinary', 'Travel', 'Ceramics', 'Community'] as const;

export function ExploreView({ posts, onOpenPostDetail }: ExploreViewProps) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered = posts.filter((post) => {
    if (category === 'All') return true;
    if (category === 'Community') return !post.isCurated;
    return post.category === category;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
            Explore
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Curated photography and recent community frames
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                category === item
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-zinc-500 dark:text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
          No posts match the {category} category yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-4">
          {filtered.map((post, idx) => {
            const featured = idx === 0 && filtered.length >= 4;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => onOpenPostDetail(post)}
                className={`relative overflow-hidden bg-zinc-100 dark:bg-zinc-900 group rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  featured ? 'col-span-2 sm:col-span-2 sm:row-span-2 aspect-square' : 'aspect-square'
                }`}
              >
                <ResilientImage
                  src={post.mediaUrls[0]}
                  alt={post.caption || post.authorUsername}
                />

                {post.mediaUrls.length > 1 && (
                  <span className="absolute top-2.5 right-2.5 text-white drop-shadow">
                    <Layers className="w-4 h-4" />
                  </span>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3.5 text-left text-white">
                  <p className="text-xs font-semibold truncate">@{post.authorUsername}</p>
                  <div className="flex items-center gap-3 text-xs mt-1 tabular-nums">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 fill-white" />
                      {post.likesCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5 fill-white" />
                      {post.commentsCount}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
