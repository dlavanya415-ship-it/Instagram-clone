import { Plus } from 'lucide-react';
import type { CreatorProfile, StoryGroup } from '../types/instagram';
import { Avatar } from './Avatar';

interface StoriesBarProps {
  stories: StoryGroup[];
  seenStoryIds: Set<string>;
  currentUserProfile: CreatorProfile | null;
  onOpenStory: (index: number) => void;
  onOpenCreate: () => void;
}

export function StoriesBar({
  stories,
  seenStoryIds,
  currentUserProfile,
  onOpenStory,
  onOpenCreate,
}: StoriesBarProps) {
  return (
    <section
      aria-label="Stories"
      className="border-b border-zinc-200 dark:border-zinc-800 pb-4 pt-2"
    >
      <div className="flex items-start gap-4 overflow-x-auto no-scrollbar px-1 py-1">
        {/* Current user quick story / post trigger */}
        <button
          type="button"
          onClick={onOpenCreate}
          className="flex flex-col items-center gap-1.5 shrink-0 w-[70px] group focus-visible:outline-2 focus-visible:outline-blue-600 rounded-xl"
        >
          <div className="relative">
            <Avatar
              src={currentUserProfile?.avatarUrl}
              name={currentUserProfile?.displayName || 'You'}
              size="lg"
              storyRing="none"
            />
            <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-blue-600 text-white border-2 border-white dark:border-zinc-950 flex items-center justify-center">
              <Plus className="w-3 h-3" strokeWidth={3} />
            </span>
          </div>
          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate w-full text-center">
            {currentUserProfile ? 'Your story' : 'Add post'}
          </span>
        </button>

        {/* Creator story rings */}
        {stories.map((story, idx) => {
          const isSeen = seenStoryIds.has(story.id);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpenStory(idx)}
              className="flex flex-col items-center gap-1.5 shrink-0 w-[70px] group focus-visible:outline-2 focus-visible:outline-blue-600 rounded-xl"
            >
              <Avatar
                src={story.avatarUrl}
                name={story.displayName}
                size="lg"
                storyRing={isSeen ? 'seen' : 'active'}
                className="group-hover:scale-[1.03] transition-transform duration-150"
              />
              <span
                className={`text-xs truncate w-full text-center ${
                  isSeen
                    ? 'text-zinc-500 dark:text-zinc-500'
                    : 'text-zinc-900 dark:text-zinc-100 font-medium'
                }`}
              >
                {story.username}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
