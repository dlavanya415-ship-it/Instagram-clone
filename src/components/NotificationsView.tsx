import { formatRelativeTime } from '../lib/imageUtils';
import type { FeedPost, NotificationItem } from '../types/instagram';
import { Avatar } from './Avatar';
import { ResilientImage } from './ResilientImage';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  followingIds: Set<string>;
  posts: FeedPost[];
  onToggleFollow: (uid: string) => void;
  onViewProfile: (uid: string) => void;
  onOpenPostDetail: (post: FeedPost) => void;
  onMarkAllRead: () => void;
}

export function NotificationsView({
  notifications,
  followingIds,
  posts,
  onToggleFollow,
  onViewProfile,
  onOpenPostDetail,
  onMarkAllRead,
}: NotificationsViewProps) {
  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
          Notifications
        </h1>
        {notifications.some((n) => !n.read) && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400 py-12 text-center">
          Activity from likes, comments, and new followers will appear here.
        </p>
      ) : (
        <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
          {notifications.map((notif) => {
            const isFollowing = followingIds.has(notif.actorId);
            const targetPost = notif.postId
              ? posts.find((p) => p.id === notif.postId)
              : undefined;

            return (
              <div
                key={notif.id}
                className={`py-3.5 flex items-center justify-between gap-3 ${
                  !notif.read ? 'bg-blue-50/40 dark:bg-blue-950/15 -mx-3 px-3 rounded-xl' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onViewProfile(notif.actorId)}
                    className="shrink-0"
                  >
                    <Avatar
                      src={notif.actorAvatarUrl}
                      name={notif.actorDisplayName}
                      size="md"
                    />
                  </button>
                  <p className="text-sm text-zinc-900 dark:text-zinc-100 leading-snug">
                    <button
                      type="button"
                      onClick={() => onViewProfile(notif.actorId)}
                      className="font-semibold mr-1 hover:underline"
                    >
                      {notif.actorUsername}
                    </button>
                    <span>{notif.text}</span>{' '}
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {formatRelativeTime(notif.createdAtMs)}
                    </span>
                  </p>
                </div>

                {notif.type === 'follow' ? (
                  <button
                    type="button"
                    onClick={() => onToggleFollow(notif.actorId)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                      isFollowing
                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow back'}
                  </button>
                ) : notif.postThumbnail && targetPost ? (
                  <button
                    type="button"
                    onClick={() => onOpenPostDetail(targetPost)}
                    className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-800"
                  >
                    <ResilientImage src={notif.postThumbnail} alt="Post preview" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
