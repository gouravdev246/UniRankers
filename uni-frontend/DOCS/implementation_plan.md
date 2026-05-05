# UniRankers Frontend Implementation Plan

This document outlines the comprehensive strategy for building and completing the UniRankers frontend. It leverages Next.js 16, Tailwind CSS v4, Material UI, and Anime.js to deliver a premium, responsive, and dynamic user experience that seamlessly integrates with the documented Node.js backend.

## User Review Required

> [!WARNING]
> **State Management Choice:** The documentation suggests Zustand for state management (`store/` directory). Unless specified otherwise, I will proceed with Zustand due to its lightweight nature and ease of use with React 19.
> 
> **Authentication Token Storage:** The API docs state that tokens are typically set in `HttpOnly` cookies. If the backend already sets this cookie, our Axios interceptors won't need to manually attach the token. Please confirm if the backend handles cookie setting, or if we need to store the token in LocalStorage/SessionStorage and send it via the `Authorization: Bearer <token>` header.

## Open Questions

> [!NOTE]
> 1. Are we building the **Admin Dashboard** and **Mentorship** features in this immediate phase, or should we focus exclusively on Auth, Profile, Feed, Rankings, and Teams for now?
> 2. For image uploads (e.g., Profile Picture, Posts), does the backend expect raw files via `multipart/form-data`, and are we displaying them directly from the provided backend URLs?

## Proposed Changes

### 1. API Integration Layer (`src/services/`)
We need to create the service layer to interact with the backend endpoints defined in the `Master_API_Documentation.md`.

#### [NEW] `src/services/api.js`
- Set up an Axios instance with base URL `http://localhost:5000/api/v1` (configurable via `.env.local`).
- Implement request interceptors (for auth tokens if not using HttpOnly cookies) and response interceptors (for global error handling).

#### [NEW] `src/services/auth.service.js`
- `register(data)` -> `/auth/register`
- `login(data)` -> `/auth/login`
- `sendOtp(email)` -> `/auth/otp`

#### [NEW] `src/services/profile.service.js`
- `updateProfile(data)` -> `/auth/update`
- `getUserStats(userId)` -> `/rankings/user/:userId`

#### [NEW] `src/services/post.service.js`
- `createPost(data)` -> `/posts/create` (using `multipart/form-data`)
- `getPosts(page, limit)` -> `/posts/all`
- `toggleLike(postId)` -> `/likes/:postId/toggle`

#### [NEW] `src/services/ranking.service.js`
- `getLeaderboard(year, page, limit)` -> `/rankings/leaderboard`

#### [NEW] `src/services/team.service.js`
- `getProposals()` -> `/team-finder/proposals`
- `createProposal(data)` -> `/team-finder/create-proposal`
- `applyToTeam(data)` -> `/team-finder/apply`

---

### 2. Global State Management (`src/store/`)
Implement Zustand stores to manage global application state.

#### [NEW] `src/store/authStore.js`
- Manage `isAuthenticated`, `user` (current logged-in user details), and `token`.
- Actions: `login`, `logout`, `setAuthData`.

#### [NEW] `src/store/postStore.js`
- Manage `posts` array, `isLoading`, `hasMore`.
- Actions: `fetchPosts`, `addPost`, `updatePostLikes`.

#### [NEW] `src/store/rankingStore.js`
- Manage leaderboard data and active filters (e.g., by Year).

---

### 3. Core Pages & Layouts (`src/app/`)

#### [NEW] `src/app/(auth)/login/page.js` & `src/app/(auth)/register/page.js`
- Implement stunning, glassmorphism-styled authentication pages.
- Integrate `auth.service.js` and `authStore`.

#### [MODIFY] `src/app/(main)/layout.js`
- Ensure `Navbar` and `Sidebar` are properly integrated with the global state (showing current user info).

#### [MODIFY] `src/app/(main)/profile/edit/page.js`
- Connect the existing `ProfileForm` to `profile.service.js` to send updates.

#### [NEW] `src/app/(main)/page.js` (Feed/Dashboard)
- Render the `MainFeed` component.
- Connect to `postStore.js` to fetch and display posts dynamically.

#### [NEW] `src/app/(main)/leaderboard/page.js`
- Implement a data table or list view for top-ranked users.

---

### 4. Reusable UI Components (`src/components/ui/`)

#### [NEW] `src/components/ui/Button.jsx`, `Input.jsx`, `Modal.jsx`, `Loader.jsx`
- Create highly reusable, Tailwind-styled atomic components to ensure visual consistency across the app.
- Incorporate subtle hover and click micro-animations using Anime.js and Tailwind transitions.

---

## Verification Plan

### Automated / Manual Verification
1. **API Connectivity:** Manually test login/register to ensure the Axios instance correctly communicates with the local backend.
2. **State Persistence:** Verify that upon logging in, the user data persists across page reloads (using Zustand's persist middleware or checking cookie status).
3. **UI Responsiveness:** Test all new pages (Feed, Profile, Leaderboard) across Mobile, Tablet, and Desktop viewports using Chrome DevTools.
4. **Performance:** Ensure no unnecessary re-renders in the Feed when a new post is added or liked.
