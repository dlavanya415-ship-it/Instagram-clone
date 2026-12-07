import {
  Camera,
  Compass,
  Film,
  Heart,
  Home,
  LogIn,
  LogOut,
  MessageCircle,
  Moon,
  PlusSquare,
  Search,
  Sun,
} from 'lucide-react';
import type { CreatorProfile, NavSection } from '../types/instagram';
import { Avatar } from './Avatar';

interface NavigationProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenCreate: () => void;
  currentUserProfile: CreatorProfile | null;
  unreadNotifications: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Navigation({
  activeSection,
  onSelectSection,
  onOpenCreate,
  currentUserProfile,
  unreadNotifications,
  darkMode,
  onToggleDarkMode,
  onSignIn,
  onSignOut,
}: NavigationProps) {
  const navItems: Array<{
    id: NavSection | 'create';
    label: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'reels', label: 'Reels', icon: Film },
    { id: 'messages', label: 'Messages', icon: MessageCircle },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Heart,
      badge: unreadNotifications,
    },
    { id: 'create', label: 'Create', icon: PlusSquare },
  ];

  const handleNavClick = (id: NavSection | 'create') => {
    if (id === 'create') {
      onOpenCreate();
      return;
    }
    onSelectSection(id);
  };

  return (
    <>
      {/* Desktop / Tablet Sticky Left Sidebar */}
      <aside className="hidden md:flex flex-col justify-between sticky top-0 h-screen w-20 xl:w-60 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-6 z-30">
        <div className="space-y-6">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="w-full flex items-center justify-center xl:justify-start gap-2.5 px-3 py-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
            aria-label="Lumengram Home"
          >
            <Camera className="w-7 h-7 text-zinc-950 dark:text-zinc-50 shrink-0" />
            <span className="hidden xl:inline font-wordmark text-2xl tracking-tight text-zinc-950 dark:text-zinc-50 whitespace-nowrap">
              Lumengram
            </span>
          </button>

          {/* Primary Nav Links */}
          <nav aria-label="Primary Navigation" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.id !== 'create' && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-center xl:justify-start gap-4 px-3 py-3 rounded-xl text-[15px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'font-semibold text-zinc-950 dark:text-zinc-50 bg-zinc-100 dark:bg-zinc-900'
                      : 'font-normal text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-zinc-900/70'
                  }`}
                >
                  <div className="relative shrink-0">
                    <Icon
                      className="w-6 h-6"
                      strokeWidth={isActive ? 2.4 : 1.8}
                    />
                    {item.badge && item.badge > 0 ? (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    ) : null}
                  </div>
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              );
            })}

            {/* Profile Link */}
            <button
              type="button"
              onClick={() => onSelectSection('profile')}
              className={`w-full flex items-center justify-center xl:justify-start gap-4 px-3 py-3 rounded-xl text-[15px] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600 ${
                activeSection === 'profile'
                  ? 'font-semibold text-zinc-950 dark:text-zinc-50 bg-zinc-100 dark:bg-zinc-900'
                  : 'font-normal text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-zinc-900/70'
              }`}
            >
              <Avatar
                src={currentUserProfile?.avatarUrl}
                name={currentUserProfile?.displayName || 'Guest'}
                size="xs"
                className={
                  activeSection === 'profile'
                    ? 'ring-2 ring-zinc-950 dark:ring-zinc-50'
                    : ''
                }
              />
              <span className="hidden xl:inline">Profile</span>
            </button>
          </nav>
        </div>

        {/* Bottom Utility Actions */}
        <div className="space-y-1 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-center xl:justify-start gap-4 px-3 py-2.5 rounded-xl text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="w-5 h-5 shrink-0" /> : <Moon className="w-5 h-5 shrink-0" />}
            <span className="hidden xl:inline">{darkMode ? 'Light theme' : 'Dark theme'}</span>
          </button>

          {currentUserProfile ? (
            <button
              type="button"
              onClick={onSignOut}
              className="w-full flex items-center justify-center xl:justify-start gap-4 px-3 py-2.5 rounded-xl text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span className="hidden xl:inline">Log out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full flex items-center justify-center xl:justify-start gap-4 px-3 py-2.5 rounded-xl text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <LogIn className="w-5 h-5 shrink-0" />
              <span className="hidden xl:inline">Sign in</span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Compact Sticky Top Bar (<= 52px) */}
      <header className="md:hidden sticky top-0 z-30 h-13 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md">
        <button
          type="button"
          onClick={() => onSelectSection('home')}
          className="font-wordmark text-xl tracking-tight text-zinc-950 dark:text-zinc-50 whitespace-nowrap shrink-0"
        >
          Lumengram
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-zinc-700 dark:text-zinc-300"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('notifications')}
            className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-zinc-700 dark:text-zinc-300"
            aria-label="Notifications"
          >
            <Heart className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('messages')}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-zinc-700 dark:text-zinc-300"
            aria-label="Messages"
          >
            <MessageCircle className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar (<= 56px) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 px-2 grid grid-cols-6 items-center border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => onSelectSection('home')}
          className="min-h-[44px] flex items-center justify-center text-zinc-800 dark:text-zinc-200"
          aria-label="Home"
        >
          <Home className="w-6 h-6" strokeWidth={activeSection === 'home' ? 2.5 : 1.8} />
        </button>
        <button
          type="button"
          onClick={() => onSelectSection('search')}
          className="min-h-[44px] flex items-center justify-center text-zinc-800 dark:text-zinc-200"
          aria-label="Search"
        >
          <Search className="w-6 h-6" strokeWidth={activeSection === 'search' ? 2.5 : 1.8} />
        </button>
        <button
          type="button"
          onClick={() => onSelectSection('explore')}
          className="min-h-[44px] flex items-center justify-center text-zinc-800 dark:text-zinc-200"
          aria-label="Explore"
        >
          <Compass className="w-6 h-6" strokeWidth={activeSection === 'explore' ? 2.5 : 1.8} />
        </button>
        <button
          type="button"
          onClick={onOpenCreate}
          className="min-h-[44px] flex items-center justify-center text-zinc-800 dark:text-zinc-200"
          aria-label="Create Post"
        >
          <PlusSquare className="w-6 h-6" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={() => onSelectSection('reels')}
          className="min-h-[44px] flex items-center justify-center text-zinc-800 dark:text-zinc-200"
          aria-label="Reels"
        >
          <Film className="w-6 h-6" strokeWidth={activeSection === 'reels' ? 2.5 : 1.8} />
        </button>
        <button
          type="button"
          onClick={() => onSelectSection('profile')}
          className="min-h-[44px] flex items-center justify-center"
          aria-label="Profile"
        >
          <Avatar
            src={currentUserProfile?.avatarUrl}
            name={currentUserProfile?.displayName || 'Guest'}
            size="xs"
            className={
              activeSection === 'profile' ? 'ring-2 ring-zinc-950 dark:ring-zinc-50' : ''
            }
          />
        </button>
      </nav>
    </>
  );
}
