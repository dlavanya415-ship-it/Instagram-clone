import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { formatRelativeTime } from '../lib/imageUtils';
import type { FeedPost, PostComment } from '../types/instagram';
import { Avatar } from './Avatar';
import { ResilientImage } from './ResilientImage';

interface PostCardProps {
  post: FeedPost;
  isLiked: boolean;
  isSaved: boolean;
  isFollowingAuthor: boolean;
  isOwnPost: boolean;
  currentUserId?: string;
  comments: PostComment[];
  onLoadComments: (postId: string) => void;
  onToggleLike: (post: FeedPost) => void;
  onToggleSave: (post: FeedPost) => void;
  onAddComment: (post: FeedPost, text: string) => Promise<boolean>;
  onDeleteComment: (post: FeedPost, commentId: string) => void;
  onToggleFollow: (authorId: string) => void;
  onDeletePost: (post: FeedPost) => void;
  onViewProfile: (authorId: string) => void;
  onOpenDetail: (post: FeedPost) => void;
  onShare: (post: FeedPost) => void;
}

export function PostCard({
  post,
  isLiked,
  isSaved,
  isFollowingAuthor,
  isOwnPost,
  currentUserId,
  comments,
  onLoadComments,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onDeleteComment,
  onToggleFollow,
  onDeletePost,
  onViewProfile,
  onOpenDetail,
  onShare,
}: PostCardProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [heartBurst, setHeartBurst] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [expandedCaption, setExpandedCaption] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleDoubleTap = () => {
    if (!isLiked) {
      onToggleLike(post);
    }
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 650);
  };

  const handleToggleComments = () => {
    const next = !showComments;
    setShowComments(next);
    if (next && !post.isCurated) {
      onLoadComments(post.id);
    }
    if (next) {
      window.setTimeout(() => commentInputRef.current?.focus(), 50);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || submittingComment) return;
    setSubmittingComment(true);
    const ok = await onAddComment(post, trimmed);
    setSubmittingComment(false);
    if (ok) {
      setCommentText('');
      setShowComments(true);
    }
  };

  const mediaCount = post.mediaUrls.length;
  const activeMedia = post.mediaUrls[slideIndex] || post.mediaUrls[0];
  const isLongCaption = post.caption.length > 130;

  return (
    <article className="border-b border-zinc-200 dark:border-zinc-800 pb-5">
      {/* Post Header */}
      <div className="flex items-center justify-between py-3 px-1">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onViewProfile(post.authorId)}
            className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-blue-600"
            aria-label={`View ${post.authorUsername} profile`}
          >
            <Avatar
              src={post.authorAvatarUrl}
              name={post.authorDisplayName}
              size="sm"
              storyRing="active"
            />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm leading-tight">
              <button
                type="button"
                onClick={() => onViewProfile(post.authorId)}
                className="font-semibold text-zinc-950 dark:text-zinc-50 hover:opacity-75 truncate"
              >
                {post.authorUsername}
              </button>
              <span className="text-zinc-400" aria-hidden="true">
                ·
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
                {formatRelativeTime(post.createdAtMs)}
              </span>
              {!isOwnPost && !isFollowingAuthor && (
                <>
                  <span className="text-zinc-400" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(post.authorId)}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 whitespace-nowrap"
                  >
                    Follow
                  </button>
                </>
              )}
            </div>
            {post.location && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                {post.location}
              </p>
            )}
          </div>
        </div>

        {/* Options Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
            aria-label="Post options"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-48 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg py-1 z-20 text-sm">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onViewProfile(post.authorId);
                }}
                className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <UserIcon className="w-4 h-4" />
                <span>View profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onShare(post);
                }}
                className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <Copy className="w-4 h-4" />
                <span>Copy link</span>
              </button>
              {!isOwnPost && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleFollow(post.authorId);
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  {isFollowingAuthor ? 'Unfollow' : 'Follow'} @{post.authorUsername}
                </button>
              )}
              {isOwnPost && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeletePost(post);
                  }}
                  className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-medium"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete post</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Media Frame / Carousel */}
      <div
        onDoubleClick={handleDoubleTap}
        className="relative aspect-square sm:aspect-[4/5] w-full rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 select-none cursor-pointer"
      >
        <ResilientImage
          src={activeMedia}
          alt={post.caption || `Post by ${post.authorUsername}`}
        />

        {/* Double-tap heart burst */}
        {heartBurst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart className="w-24 h-24 text-white fill-white drop-shadow-xl animate-ping" />
          </div>
        )}

        {/* Carousel controls */}
        {mediaCount > 1 && (
          <>
            {slideIndex > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIndex((i) => Math.max(0, i - 1));
                }}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            {slideIndex < mediaCount - 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSlideIndex((i) => Math.min(mediaCount - 1, i + 1));
                }}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45">
              {post.mediaUrls.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIndex(idx);
                  }}
                  aria-label={`Photo ${idx + 1}`}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    idx === slideIndex ? 'bg-white scale-125' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Action Bar */}
      <div className="flex items-center justify-between pt-2.5 pb-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleLike(post)}
            aria-label={isLiked ? 'Unlike post' : 'Like post'}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 active:scale-90 transition-transform"
          >
            <Heart
              className={`w-6 h-6 transition-colors ${
                isLiked
                  ? 'text-rose-500 fill-rose-500'
                  : 'text-zinc-900 dark:text-zinc-100'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={handleToggleComments}
            aria-label="Toggle comments"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            <MessageCircle className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={() => onShare(post)}
            aria-label="Share post"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(post)}
          aria-label={isSaved ? 'Remove bookmark' : 'Save post'}
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
        >
          <Bookmark className={`w-6 h-6 ${isSaved ? 'fill-zinc-950 dark:fill-zinc-50' : ''}`} />
        </button>
      </div>

      {/* Likes & Caption */}
      <div className="px-1 space-y-1.5">
        <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
          {post.likesCount.toLocaleString()} {post.likesCount === 1 ? 'like' : 'likes'}
        </p>

        {post.caption && (
          <p className="text-sm text-zinc-900 dark:text-zinc-100 leading-relaxed">
            <button
              type="button"
              onClick={() => onViewProfile(post.authorId)}
              className="font-semibold mr-1.5 hover:opacity-75"
            >
              {post.authorUsername}
            </button>
            <span>
              {isLongCaption && !expandedCaption
                ? `${post.caption.slice(0, 130)}...`
                : post.caption}
            </span>
            {isLongCaption && !expandedCaption && (
              <button
                type="button"
                onClick={() => setExpandedCaption(true)}
                className="ml-1 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 font-medium"
              >
                more
              </button>
            )}
          </p>
        )}

        {/* Comments Toggle */}
        {(post.commentsCount > 0 || comments.length > 0) && (
          <button
            type="button"
            onClick={handleToggleComments}
            className="text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 block"
          >
            {showComments
              ? 'Hide comments'
              : `View all ${Math.max(post.commentsCount, comments.length)} comments`}
          </button>
        )}

        {/* Expanded Live Comments List */}
        {showComments && (
          <div className="pt-1 space-y-2">
            {comments.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No comments yet. Start the conversation below.
              </p>
            ) : (
              comments.map((c) => {
                const canDelete =
                  Boolean(currentUserId) &&
                  (c.authorId === currentUserId || isOwnPost);
                return (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-2 text-sm group"
                  >
                    <p className="text-zinc-900 dark:text-zinc-100 leading-snug">
                      <button
                        type="button"
                        onClick={() => onViewProfile(c.authorId)}
                        className="font-semibold mr-1.5 hover:opacity-75"
                      >
                        {c.authorUsername}
                      </button>
                      <span>{c.text}</span>
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] text-zinc-400 tabular-nums">
                        {formatRelativeTime(c.createdAtMs)}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteComment(post, c.id)}
                          className="text-zinc-400 hover:text-rose-500 transition-colors"
                          aria-label="Delete comment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <button
              type="button"
              onClick={() => onOpenDetail(post)}
              className="text-xs text-zinc-500 dark:text-zinc-400 hover:underline"
            >
              Open full post view
            </button>
          </div>
        )}

        {/* Inline Live Comment Input */}
        <form
          onSubmit={handleCommentSubmit}
          className="flex items-center gap-2 pt-1.5"
        >
          <input
            ref={commentInputRef}
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
            maxLength={500}
            className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none py-1.5"
          />
          {commentText.trim().length > 0 && (
            <button
              type="submit"
              disabled={submittingComment}
              className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 disabled:opacity-50 px-2 py-1"
            >
              {submittingComment ? 'Posting...' : 'Post'}
            </button>
          )}
        </form>
      </div>
    </article>
  );
}
