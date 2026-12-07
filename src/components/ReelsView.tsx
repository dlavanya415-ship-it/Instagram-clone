import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  MapPin,
  Music,
  Pause,
  Play,
  Share2,
} from 'lucide-react';
import type { ReelItem } from '../types/instagram';
import { Avatar } from './Avatar';
import { ResilientImage } from './ResilientImage';

interface ReelsViewProps {
  reels: ReelItem[];
  likedReelIds: Set<string>;
  followingIds: Set<string>;
  onToggleLikeReel: (reelId: string) => void;
  onToggleFollow: (authorId: string) => void;
  onViewProfile: (authorId: string) => void;
  onShareReel: (reel: ReelItem) => void;
}

export function ReelsView({
  reels,
  likedReelIds,
  followingIds,
  onToggleLikeReel,
  onToggleFollow,
  onViewProfile,
  onShareReel,
}: ReelsViewProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const current = reels[index];
  if (!current) return null;

  const isLiked = likedReelIds.has(current.id);
  const isFollowing = followingIds.has(current.authorId);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
      <div className="flex items-center gap-4 w-full justify-center">
        {/* Vertical 9:16 Stage */}
        <div className="relative w-full max-w-[390px] aspect-[9/16] max-h-[78vh] rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
          <div
            className={`w-full h-full transition-transform duration-[6000ms] ease-out ${
              playing ? 'scale-105' : 'scale-100'
            }`}
          >
            <ResilientImage src={current.imageUrl} alt={current.caption} />
          </div>

          {/* Top Controls */}
          <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-b from-black/65 to-transparent">
            <span className="text-sm font-semibold text-white">Reels</span>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="w-9 h-9 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65"
              aria-label={playing ? 'Pause motion' : 'Play motion'}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          </div>

          {/* Right Vertical Actions */}
          <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4 z-10">
            <button
              type="button"
              onClick={() => onToggleLikeReel(current.id)}
              className="flex flex-col items-center gap-1 text-white"
              aria-label={isLiked ? 'Unlike reel' : 'Like reel'}
            >
              <span className="w-10 h-10 rounded-full bg-black/45 flex items-center justify-center">
                <Heart
                  className={`w-5 h-5 ${isLiked ? 'text-rose-500 fill-rose-500' : 'text-white'}`}
                />
              </span>
              <span className="text-xs font-medium tabular-nums">
                {(current.likesCount + (isLiked ? 1 : 0)).toLocaleString()}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onShareReel(current)}
              className="flex flex-col items-center gap-1 text-white"
              aria-label="Share reel"
            >
              <span className="w-10 h-10 rounded-full bg-black/45 flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </span>
              <span className="text-xs font-medium">Share</span>
            </button>
          </div>

          {/* Bottom Creator & Caption */}
          <div className="absolute bottom-0 left-0 right-0 p-4 pr-16 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white space-y-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onViewProfile(current.authorId)}
                className="flex items-center gap-2.5 min-w-0"
              >
                <Avatar src={current.authorAvatarUrl} name={current.authorUsername} size="sm" />
                <span className="text-sm font-semibold truncate">{current.authorUsername}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleFollow(current.authorId)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  isFollowing
                    ? 'border-white/40 bg-white/15 text-white'
                    : 'border-white text-white hover:bg-white/15'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>

            <p className="text-sm text-white/95 leading-snug">{current.caption}</p>

            <div className="flex items-center gap-3 text-xs text-white/80">
              <span className="flex items-center gap-1 truncate">
                <Music className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{current.audioLabel}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 shrink-0">
                <MapPin className="w-3.5 h-3.5" />
                {current.location}
              </span>
            </div>
          </div>
        </div>

        {/* Up/Down Navigation */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            aria-label="Previous reel"
            className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 disabled:opacity-35 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <span className="text-xs text-center text-zinc-500 tabular-nums">
            {index + 1}/{reels.length}
          </span>
          <button
            type="button"
            disabled={index >= reels.length - 1}
            onClick={() => setIndex((i) => Math.min(reels.length - 1, i + 1))}
            aria-label="Next reel"
            className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 disabled:opacity-35 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
