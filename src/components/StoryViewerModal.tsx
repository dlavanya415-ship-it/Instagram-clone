import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Send, X } from 'lucide-react';
import type { StoryGroup } from '../types/instagram';
import { Avatar } from './Avatar';
import { ResilientImage } from './ResilientImage';

interface StoryViewerModalProps {
  stories: StoryGroup[];
  initialIndex: number;
  onClose: () => void;
  onMarkSeen: (storyId: string) => void;
  onReply: (authorId: string, username: string, text: string) => void;
  onViewProfile: (authorId: string) => void;
}

const SLIDE_DURATION_MS = 5000;

export function StoryViewerModal({
  stories,
  initialIndex,
  onClose,
  onMarkSeen,
  onReply,
  onViewProfile,
}: StoryViewerModalProps) {
  const [groupIdx, setGroupIdx] = useState(initialIndex);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [replySent, setReplySent] = useState(false);

  const currentGroup = stories[groupIdx];
  const currentSlide = currentGroup?.slides[slideIdx];

  useEffect(() => {
    if (currentGroup) {
      onMarkSeen(currentGroup.id);
    }
  }, [currentGroup, onMarkSeen]);

  const goNext = () => {
    if (!currentGroup) return;
    if (slideIdx < currentGroup.slides.length - 1) {
      setSlideIdx((s) => s + 1);
      setProgress(0);
    } else if (groupIdx < stories.length - 1) {
      setGroupIdx((g) => g + 1);
      setSlideIdx(0);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) {
      setSlideIdx((s) => s - 1);
      setProgress(0);
    } else if (groupIdx > 0) {
      const prevGroup = stories[groupIdx - 1];
      setGroupIdx((g) => g - 1);
      setSlideIdx(Math.max(0, prevGroup.slides.length - 1));
      setProgress(0);
    }
  };

  useEffect(() => {
    if (paused) return;
    const stepMs = 50;
    const incrementPct = (stepMs / SLIDE_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + incrementPct >= 100) {
          goNext();
          return 0;
        }
        return prev + incrementPct;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === ' ') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'INPUT') {
          e.preventDefault();
          setPaused((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!currentGroup || !currentSlide) return null;

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onReply(currentGroup.authorId, currentGroup.username, trimmed);
    setReplyText('');
    setReplySent(true);
    window.setTimeout(() => setReplySent(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/95 flex items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Story by ${currentGroup.username}`}
    >
      {/* Close Button */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-50 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
        aria-label="Close story viewer"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Previous Story Group Desktop Button */}
      {groupIdx > 0 && (
        <button
          type="button"
          onClick={goPrev}
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors mr-4"
          aria-label="Previous story"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Story Card Stage */}
      <div className="relative w-full h-full sm:h-[85vh] sm:max-w-[420px] sm:rounded-2xl overflow-hidden bg-zinc-900 shadow-2xl flex flex-col">
        {/* Progress Bars */}
        <div className="absolute top-0 left-0 right-0 z-20 p-3 pt-3.5 bg-gradient-to-b from-black/75 via-black/35 to-transparent space-y-2.5">
          <div className="flex items-center gap-1.5">
            {currentGroup.slides.map((slide, idx) => {
              const pct =
                idx < slideIdx ? 100 : idx === slideIdx ? progress : 0;
              return (
                <div
                  key={slide.id}
                  className="h-0.5 flex-1 rounded-full bg-white/30 overflow-hidden"
                >
                  <div
                    className="h-full bg-white transition-none"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onViewProfile(currentGroup.authorId);
              }}
              className="flex items-center gap-2.5 text-left min-w-0"
            >
              <Avatar
                src={currentGroup.avatarUrl}
                name={currentGroup.displayName}
                size="sm"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-white">
                  <span className="font-semibold truncate">{currentGroup.username}</span>
                  <span className="text-white/70">{currentSlide.timestampLabel}</span>
                </div>
                {currentSlide.location && (
                  <p className="text-[11px] text-white/75 truncate">
                    {currentSlide.location}
                  </p>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-white/90 hover:bg-white/15"
              aria-label={paused ? 'Resume story' : 'Pause story'}
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Story Media */}
        <div className="relative flex-1 w-full h-full">
          <ResilientImage
            src={currentSlide.imageUrl}
            alt={currentSlide.caption || currentGroup.username}
          />
          {/* Tap zones */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="absolute inset-y-16 left-0 w-1/3 z-10 cursor-pointer"
          />
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="absolute inset-y-16 right-0 w-2/3 z-10 cursor-pointer"
          />
        </div>

        {/* Caption & Quick Reply */}
        <div className="absolute bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent space-y-3">
          {currentSlide.caption && (
            <p className="text-sm text-white/95 leading-snug">{currentSlide.caption}</p>
          )}
          {replySent && (
            <p className="text-xs font-medium text-emerald-300">
              Reply sent to @{currentGroup.username}
            </p>
          )}
          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${currentGroup.username}...`}
              maxLength={300}
              className="flex-1 h-10 px-4 rounded-full bg-black/40 border border-white/35 text-sm text-white placeholder:text-white/65 focus:outline-none focus:border-white"
            />
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-white text-zinc-950 disabled:opacity-40 transition-opacity"
              aria-label="Send story reply"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Next Story Group Desktop Button */}
      {groupIdx < stories.length - 1 && (
        <button
          type="button"
          onClick={goNext}
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors ml-4"
          aria-label="Next story"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}
