# Lumengram — Full-Stack Instagram Web App Clone

A responsive, full-stack photo and story sharing web application built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Firebase Authentication**, and **Cloud Firestore**.

---

## Features

- **Responsive Navigation Shell**
  - Sticky left navigation sidebar on desktop (`Home`, `Search`, `Explore`, `Reels`, `Messages`, `Notifications`, `Create`, `Profile`) plus Light/Dark theme toggle and Sign In / Sign Out controls.
  - Compact mobile top bar and fixed bottom navigation bar with touch-friendly (`>= 44px`) hitboxes.
- **Interactive Stories Strip & Viewer**
  - Horizontal Stories bar with active/seen gradient rings.
  - Full-screen Story Viewer modal with segmented auto-advancing progress bars, tap/keyboard navigation (`ArrowLeft`, `ArrowRight`, `Space`, `Escape`), pause/resume, and quick story replies.
- **Home Feed & Live Interactions**
  - Switch between **All Public** and **Following** feeds.
  - Multi-slide **Image Carousels** and single media frames with double-tap heart burst animation.
  - Persistent likes, bookmarks, expandable captions, live comment creation/deletion, and post options (`Copy link`, `View profile`, `Delete post`).
  - Desktop right sidebar with active user switch and **Suggested for you** creator follow toggles.
- **Create Post Modal**
  - Upload local JPEG/PNG/WebP images (validated up to 5 MB and resized client-side via `<canvas>` for fast loading), paste an `http(s)` image URL, or pick from curated sample photography.
  - Supports multi-slide carousels (up to 4 images), captions, and locations persisted in Firestore.
- **Creator Profiles & Edit Profile**
  - Profile view displaying avatar, username, display name, bio, website link, and post/follower/following counts.
  - 3-column photo grid with **Posts** and **Saved** tabs and full **Post Detail Modal** support.
  - Edit Profile modal to update display name, username, bio, website, and upload a new avatar.
- **Explore, Reels, Search, Messages & Notifications**
  - Category-filtered Explore grid, vertical 9:16 Reels player, instant creator/post Search, Direct Messages inbox, and Notifications activity list.

---

## Data Model & Security

Firestore collections and validation rules are documented in `firebase-blueprint.json` and enforced in `firestore.rules`:

- `users_public/{userId}`: Public creator profile (`uid`, `username`, `displayName`, `bio`, `website`, `avatarUrl`, `followersCount`, `followingCount`, `postsCount`).
- `users_private/{userId}`: Owner-only private account data (`email`) plus `bookmarks/{postId}` and `preferences/{prefId}` subcollections.
- `posts/{postId}`: Public posts with `likes/{userId}` and `comments/{commentId}` subcollections using atomic batched counter updates.
- `follows/{followId}`: Directional follower/following links (`{followerId}_{followingId}`).
- `direct_messages/{messageId}`: Private messages readable only by `senderId` or `recipientId`.

---

## Step-by-Step Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment & Firebase**
   - Firebase web configuration is stored in `firebase-applet-config.json` (automatically generated in AI Studio).
   - Copy `.env.example` to `.env` if running in a custom environment and populate any required variables.

3. **Deploy Firestore security rules (if using your own Firebase project)**
   ```bash
   npx eslint firestore.rules
   firebase deploy --only firestore:rules
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

5. **Type-check & build for production**
   ```bash
   npm run lint
   npm run build
   ```
