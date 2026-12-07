import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { formatRelativeTime } from '../lib/imageUtils';
import type { FeedPost, PostComment } from '../types/instagram';
import { Avatar } from './Avatar';
import { ResilientImage } from './ResilientImage';

interface PostDetailModalProps {
  post: FeedPost;
  isLiked: boolean;
  isSaved: boolean;
  isFollowingAuthor: boolean;
  isOwnPost: boolean;
  currentUserId?: string;
  comments: PostComment[];
  onLoadComments: (postId: string) => void;
  onClose: () => void;
  onToggleLike: (post: FeedPost) => void;
  onToggleSave: (post: FeedPost) => void;
  onAddComment: (post: FeedPost, text: string) => Promise<boolean>;
  onDeleteComment: (post: FeedPost, commentId: string) => void;
  onToggleFollow: (authorId: string) => void;
  onDeletePost: (post: FeedPost) => void;
  onViewProfile: (authorId: string) => void;
  onShare: (post: FeedPost) => void;
}

export function PostDetailModal({
  post,
  isLiked,
  isSaved,
  isFollowingAuthor,
  isOwnPost,
  currentUserId,
  comments,
  onLoadComments,
  onClose,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onDeleteComment,
  onToggleFollow,
  onDeletePost,
  onViewProfile,
  onShare,
}: PostDetailModalProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!post.isCurated) {
      onLoadComments(post.id);
    }
  }, [post.id, post.isCurated, onLoadComments]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    const ok = await onAddComment(post, trimmed);
    setSubmitting(false);
    if (ok) setCommentText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Post by ${post.authorUsername}`}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close post detail"
        className="absolute top-4 right-4 z-50 min-h-[44px] min-w-[44px] rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70"
      >
        <X className="w-6 h-6" />
      </button>

      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-12 shadow-2xl">
        {/* Media Pane */}
        <div className="md:col-span-7 relative bg-black flex items-center justify-center aspect-square md:aspect-auto md:min-h-[540px]">
          <ResilientImage
            src={post.mediaUrls[slideIdx] || post.mediaUrls[0]}
            alt={post.caption || post.authorUsername}
          />
          {post.mediaUrls.length > 1 && (
            <>
              {slideIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => i - 1)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              {slideIdx < post.mediaUrls.length - 1 && (
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => i + 1)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Details & Comments Pane */}
        <div className="md:col-span-5 flex flex-col max-h-[52vh] md:max-h-[92vh]">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => {
                onClose();
                onViewProfile(post.authorId);
              }}
              className="flex items-center gap-3 text-left min-w-0"
            >
              <Avatar
                src={post.authorAvatarUrl}
                name={post.authorDisplayName}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                  {post.authorUsername}
                </p>
                {post.location && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {post.location}
                  </p>
                )}
              </div>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              {!isOwnPost && (
                <button
                  type="button"
                  onClick={() => onToggleFollow(post.authorId)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${
                    isFollowingAuthor
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  {isFollowingAuthor ? 'Following' : 'Follow'}
                </button>
              )}
              {isOwnPost && (
                <button
                  type="button"
                  onClick={() => {
                    onDeletePost(post);
                    onClose();
                  }}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  aria-label="Delete post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Caption & Comments */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {post.caption && (
              <div className="flex items-start gap-3 text-sm">
                <Avatar
                  src={post.authorAvatarUrl}
                  name={post.authorDisplayName}
                  size="sm"
                />
                <div className="space-y-1 min-w-0">
                  <p className="text-zinc-900 dark:text-zinc-100 leading-relaxed">
                    <span className="font-semibold mr-1.5">
                      {post.authorUsername}
                    </span>
                    {post.caption}
                  </p>
                  <p className="text-[11px] text-zinc-400 tabular-nums">
                    {formatRelativeTime(post.createdAtMs)}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3 pt-1">
              {comments.map((comment) => {
                const canDelete =
                  Boolean(currentUserId) &&
                  (comment.authorId === currentUserId || isOwnPost);
                return (
                  <div
                    key={comment.id}
                    className="flex items-start justify-between gap-2 text-sm"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Avatar
                        src={comment.authorAvatarUrl}
                        name={comment.authorUsername}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-zinc-900 dark:text-zinc-100 leading-snug">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onViewProfile(comment.authorId);
                            }}
                            className="font-semibold mr-1.5 hover:underline"
                          >
                            {comment.authorUsername}
                          </button>
                          <span>{comment.text}</span>
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-0.5 tabular-nums">
                          {formatRelativeTime(comment.createdAtMs)}
                        </p>
                      </div>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDeleteComment(post, comment.id)}
                        className="text-zinc-400 hover:text-rose-500 p-1"
                        aria-label="Delete comment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Actions & Comment Form */}
          <div className="border-t border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleLike(post)}
                  aria-label={isLiked ? 'Unlike post' : 'Like post'}
                  className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  <Heart
                    className={`w-6 h-6 ${
                      isLiked
                        ? 'text-rose-500 fill-rose-500'
                        : 'text-zinc-900 dark:text-zinc-100'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onShare(post)}
                  aria-label="Share post"
                  className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onToggleSave(post)}
                aria-label={isSaved ? 'Remove bookmark' : 'Save post'}
                className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
              >
                <Bookmark
                  className={`w-6 h-6 ${
                    isSaved ? 'fill-zinc-950 dark:fill-zinc-50' : ''
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <span className="font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                {post.likesCount.toLocaleString()} likes
              </span>
              <span className="text-zinc-400" aria-hidden="true">
                ·
              </span>
              <span className="text-zinc-500 dark:text-zinc-400 tabular-nums flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5" />
                {Math.max(post.commentsCount, comments.length)}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                maxLength={500}
                className="flex-1 text-sm bg-transparent text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || submitting}
                className="text-sm font-semibold text-blue-600 dark:text-blue-400 disabled:opacity-40"
              >
                {submitting ? 'Posting...' : 'Post'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
