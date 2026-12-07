import type { CreatorProfile } from '../types/instagram';
import { Avatar } from './Avatar';

interface RightSidebarProps {
  currentUserProfile: CreatorProfile | null;
  suggestedCreators: CreatorProfile[];
  followingIds: Set<string>;
  onToggleFollow: (uid: string) => void;
  onViewProfile: (uid: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function RightSidebar({
  currentUserProfile,
  suggestedCreators,
  followingIds,
  onToggleFollow,
  onViewProfile,
  onSignIn,
  onSignOut,
}: RightSidebarProps) {
  return (
    <aside className="hidden lg:block w-80 shrink-0 pt-4">
      <div className="sticky top-8 space-y-6">
        {/* Current User Profile Switch / Auth Card */}
        {currentUserProfile ? (
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onViewProfile(currentUserProfile.uid)}
              className="flex items-center gap-3 min-w-0 text-left group"
            >
              <Avatar
                src={currentUserProfile.avatarUrl}
                name={currentUserProfile.displayName}
                size="md"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate group-hover:underline">
                  {currentUserProfile.username}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate">
                  {currentUserProfile.displayName}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-zinc-900 dark:hover:text-zinc-100 whitespace-nowrap shrink-0"
            >
              Switch
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3 bg-zinc-50/70 dark:bg-zinc-900/50">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Join Lumengram
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Sign in with Google to publish photos, save bookmarks, follow creators, and persist comments.
              </p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="w-full py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              Sign in with Google
            </button>
          </div>
        )}

        {/* Suggested Accounts */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
              Suggested for you
            </h2>
          </div>

          <div className="space-y-3">
            {suggestedCreators.map((creator) => {
              const isFollowing = followingIds.has(creator.uid);
              return (
                <div
                  key={creator.uid}
                  className="flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onViewProfile(creator.uid)}
                    className="flex items-center gap-3 min-w-0 text-left group"
                  >
                    <Avatar
                      src={creator.avatarUrl}
                      name={creator.displayName}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate group-hover:underline">
                        {creator.username}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {creator.displayName}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(creator.uid)}
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 px-2 py-1 rounded-md transition-colors ${
                      isFollowing
                        ? 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50'
                        : 'text-blue-600 dark:text-blue-400 hover:text-blue-700'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiet Footer */}
        <footer className="pt-2 text-xs text-zinc-400 dark:text-zinc-600 space-y-1">
          <p>About · Help · Privacy · Terms</p>
          <p>© 2026 Lumengram</p>
        </footer>
      </div>
    </aside>
  );
}
