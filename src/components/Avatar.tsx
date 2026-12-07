import { useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  storyRing?: 'active' | 'seen' | 'none';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 md:w-32 md:h-32 text-xl md:text-3xl',
};

export function Avatar({
  src,
  name,
  size = 'sm',
  storyRing = 'none',
  className = '',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const initials = (name || 'L')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'L';

  const core = (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full overflow-hidden shrink-0 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-semibold text-zinc-700 dark:text-zinc-200 select-none border border-zinc-200/80 dark:border-zinc-700/80 ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );

  if (storyRing === 'none') return core;

  return (
    <div
      className={`rounded-full p-[2px] shrink-0 ${
        storyRing === 'active'
          ? 'bg-gradient-to-tr from-amber-400 via-rose-500 to-fuchsia-600'
          : 'bg-zinc-300 dark:bg-zinc-700'
      }`}
    >
      <div className="rounded-full p-[2px] bg-white dark:bg-zinc-950">{core}</div>
    </div>
  );
}
