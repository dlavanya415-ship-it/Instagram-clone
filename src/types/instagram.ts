export type NavSection =
  | 'home'
  | 'search'
  | 'explore'
  | 'reels'
  | 'messages'
  | 'notifications'
  | 'profile';

export interface CreatorProfile {
  uid: string;
  username: string;
  displayName: string;
  bio: string;
  website: string;
  avatarUrl: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isPublic: boolean;
  isCurated?: boolean;
  verified?: boolean;
  createdAtMs: number;
}

export interface PostComment {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatarUrl: string;
  text: string;
  createdAtMs: number;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatarUrl: string;
  mediaUrls: string[];
  caption: string;
  location: string;
  category?: 'Architecture' | 'Culinary' | 'Travel' | 'Ceramics' | 'Editorial';
  visibility: 'public';
  likesCount: number;
  commentsCount: number;
  createdAtMs: number;
  isLiked?: boolean;
  isSaved?: boolean;
  isCurated?: boolean;
  initialComments?: PostComment[];
}

export interface StorySlide {
  id: string;
  imageUrl: string;
  caption?: string;
  location?: string;
  timestampLabel: string;
}

export interface StoryGroup {
  id: string;
  authorId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  slides: StorySlide[];
  seen?: boolean;
}

export interface DirectMessageItem {
  id: string;
  senderId: string;
  recipientId: string;
  text: string;
  createdAtMs: number;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow';
  actorUsername: string;
  actorDisplayName: string;
  actorAvatarUrl: string;
  actorId: string;
  postId?: string;
  postThumbnail?: string;
  text: string;
  createdAtMs: number;
  read: boolean;
}

export interface ReelItem {
  id: string;
  authorId: string;
  authorUsername: string;
  authorAvatarUrl: string;
  imageUrl: string;
  caption: string;
  audioLabel: string;
  likesCount: number;
  commentsCount: number;
  location: string;
}
