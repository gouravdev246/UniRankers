# UniRankers — MVP Implementation Plan

## Current State Assessment

### ✅ What's Already Built
- **Auth system**: Register (with OTP email), Login, Google OAuth, Forgot Password, Profile Update
- **User model**: name, regID, email, role, password, department, semester, cgpa, hostel, profileimage, socialprofiles
- **Post model**: description, author, image[], category (certificate/hackathon/project/others/post), likes[], comments[]
- **Ranking model**: userId + totalpoints (skeleton — has a bug: uses `Schema.Types.ObjectId` without importing `Schema`)
- **Cloudinary upload service** (has a bug: returns `response` from Express instead of `result`)
- **Multer middleware** for local temp uploads
- **Folder structure** with placeholders for controllers, routes, services, utils, validations, jobs, seeders

### ❌ What's Missing (Everything Below)
- All models except User/Post/OTP are empty placeholders
- All controllers except auth are empty `export default {};`
- All routes except auth are empty
- No auth middleware (JWT verification)
- No frontend at all (`uni-frontend/` is empty)
- No ranking algorithm or scoring system
- No comment/like API logic
- No team finder logic

---

## MVP Scope — 4 Phases

### Phase 1: Backend Core (Fix Bugs + Auth Middleware + Posts CRUD)
### Phase 2: Ranking System (Models, Scoring Algorithm, Leaderboard API)
### Phase 3: Social Features (Comments, Likes, Team Finder)
### Phase 4: Frontend (Next.js — Auth, Feed, Rankings, Team Finder)

---

## Phase 1 — Backend Core

### 1.1 Bug Fixes

#### [MODIFY] [cloudynary.service.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/services/cloudynary.service.js)
- Line 20: `return response` → `return result` (currently returns the Express `response` import)
- Line 2: Remove unused `import { response } from 'express'`

#### [MODIFY] [RankingSnapshot.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/models/RankingSnapshot.js)
- Line 6: `Schema.Types.ObjectId` → `mongoose.Schema.Types.ObjectId` (Schema is not imported)

#### [MODIFY] [Comment.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/models/Comment.js)
- Model name `'Comment.js'` → `'Comment'` (current placeholder has `.js` in the model name)
- Same issue in all placeholder models

---

### 1.2 Auth Middleware (JWT verification for protected routes)

#### [MODIFY] [auth.middleware.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/middlewares/auth.middleware.js)
```js
// Verify JWT from cookie or Authorization header
// Attach user object to req.user
// Export: authenticate, optionalAuth
```

#### [MODIFY] [role.middleware.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/middlewares/role.middleware.js)
```js
// Check req.user.role against allowed roles
// Export: authorize('admin', 'mentor')
```

---

### 1.3 Post CRUD (Complete the social feed)

#### [MODIFY] [post.controller.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/controllers/post.controller.js)
- `createPost` — upload images to Cloudinary, create Post document, auto-award ranking points based on `category`
- `getAllPosts` — paginated feed with author populated, sorted by recency
- `getPostById` — single post with comments populated
- `getUserPosts` — all posts by a specific user
- `deletePost` — only by author or admin
- `editPost` — update description/category

#### [MODIFY] [post.routes.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/routes/post.routes.js)
```
POST   /              → createPost (auth + multer)
GET    /              → getAllPosts (public, paginated)
GET    /:id           → getPostById
GET    /user/:userId  → getUserPosts
PUT    /:id           → editPost (auth, owner-only)
DELETE /:id           → deletePost (auth, owner/admin)
```

---

## Phase 2 — Ranking System

### 2.1 Redesign the User Model for Ranking Data

#### [MODIFY] [User.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/models/User.js)
Add these fields to the existing schema:
```js
// Academic
year:           { type: Number, enum: [1,2,3,4] },       // study year
cgpa:           { type: Number, min: 0, max: 10 },       // change from String → Number

// Achievement Counts (user self-reports, verified by post uploads)
hackathonCount: { type: Number, default: 0 },
projectCount:   { type: Number, default: 0 },
internshipCount:{ type: Number, default: 0 },
certificateCount:{ type: Number, default: 0 },

// Coding Platform Stats (user inputs their profile links)
codingProfiles: {
  leetcode:     { username: String, solvedCount: { type: Number, default: 0 } },
  hackerrank:   { username: String, solvedCount: { type: Number, default: 0 } },
  github:       { username: String, totalCommits: { type: Number, default: 0 } }
},

// Computed Ranking
rankingScore:       { type: Number, default: 0, index: true },
rankByYear:         { type: Number },   // rank within their year
rankOverall:        { type: Number },   // rank across all students
postCount:          { type: Number, default: 0 },
```

### 2.2 Ranking Score Algorithm

#### [MODIFY] [ranking.service.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/services/ranking.service.js)

Scoring weights (configurable in `utils/constants.js`):

| Factor | Points | Notes |
|---|---|---|
| CGPA | `cgpa × 100` | Max 1000 pts (10.0 CGPA) |
| Each Hackathon | +150 | Based on hackathonCount |
| Each Project | +100 | Based on projectCount |
| Each Internship | +200 | Based on internshipCount |
| Each Certificate | +50 | Based on certificateCount |
| LeetCode solved | +2 per problem | From codingProfiles |
| HackerRank solved | +2 per problem | From codingProfiles |
| GitHub commits | +0.5 per commit | From codingProfiles |
| Each Post on platform | +10 | Encourages engagement |

```js
// calculateScore(user) → number
// recalculateAllRankings() → bulk update all users' rankingScore, rankByYear, rankOverall
// recalculateUserRanking(userId) → single user recalc
```

### 2.3 Ranking API

#### [MODIFY] [ranking.controller.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/controllers/ranking.controller.js)
- `getLeaderboard` — paginated, filterable by `year` (1st/2nd/3rd/4th/overall), `department`
- `getUserRank` — single user's rank + score breakdown
- `recalculateRankings` — admin-only trigger for full recalc

#### [MODIFY] [ranking.routes.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/routes/ranking.routes.js)
```
GET  /                   → getLeaderboard (?year=2&department=CSE&page=1&limit=20)
GET  /user/:userId       → getUserRank
POST /recalculate        → recalculateRankings (admin-only)
```

### 2.4 Auto-Update Rankings on Post Creation

When a user creates a post with category `hackathon`/`project`/`certificate`, their corresponding count is incremented and `rankingScore` is recalculated.

---

## Phase 3 — Social Features

### 3.1 Comments

#### [MODIFY] [Comment.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/models/Comment.js)
```js
{
  postId:  { type: ObjectId, ref: 'Post', required: true, index: true },
  author:  { type: ObjectId, ref: 'User', required: true },
  text:    { type: String, required: true, maxlength: 500 },
  timestamps: true
}
```

#### [MODIFY] [comment.controller.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/controllers/comment.controller.js)
- `addComment` — create comment, push to Post.comments[]
- `getCommentsByPost` — paginated
- `deleteComment` — by author or admin

#### [MODIFY] [Post.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/models/Post.js)
- Change `comments` ref from `'User'` → `'Comment'` (current bug: comments ref User instead of Comment)

### 3.2 Likes

#### [MODIFY] [like.controller.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/controllers/like.controller.js)
- `toggleLike` — toggle user in Post.likes[] array (add if not present, remove if present)
- `getLikesByPost` — list of users who liked

### 3.3 Team Finder

#### [MODIFY] [TeamProposal.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/models/TeamProposal.js)
```js
{
  author:       { type: ObjectId, ref: 'User', required: true },
  title:        { type: String, required: true },           // "Looking for ML Hackathon Team"
  description:  { type: String, required: true },
  eventName:    { type: String },                            // "Smart India Hackathon 2026"
  skillsNeeded: [{ type: String }],                          // ["React", "Python", "ML"]
  teamSize:     { type: Number, default: 4 },
  currentMembers: [{ type: ObjectId, ref: 'User' }],
  status:       { type: String, enum: ['open','closed'], default: 'open' },
  deadline:     { type: Date },
  timestamps: true
}
```

#### [MODIFY] [teamFinder.controller.js](file:///c:/Users/omgop/OneDrive/Desktop/UniRankers/uni-backend/src/controllers/teamFinder.controller.js)
- `createProposal` — auth required
- `getAllProposals` — paginated, filter by skills/status
- `getProposalById`
- `applyToTeam` — add user to currentMembers
- `closeProposal` — author only

---

## Phase 4 — Frontend (Next.js)

> [!IMPORTANT]
> The `uni-frontend/` directory is currently **empty**. We need to scaffold a full Next.js app.

### 4.1 Project Setup
```
npx -y create-next-app@latest ./ --ts --tailwind --eslint --app --src-dir --import-alias "@/*"
```
- Inside `uni-frontend/`
- App Router, TypeScript, Tailwind CSS, `src/` directory

### 4.2 Pages & Layout

| Route | Page | Auth? |
|---|---|---|
| `/` | Landing / Home Feed | Public |
| `/login` | Login (Email + Google) | Public |
| `/register` | Register with OTP | Public |
| `/feed` | Post Feed (infinite scroll) | Public (like optional) |
| `/rankings` | Leaderboard with filters | Public |
| `/rankings/:userId` | User rank detail | Public |
| `/profile/:userId` | User profile + posts | Public |
| `/profile/edit` | Edit own profile + coding links | Auth |
| `/create-post` | Create post with image upload | Auth |
| `/team-finder` | Browse team proposals | Public |
| `/team-finder/create` | Create team proposal | Auth |

### 4.3 Key Frontend Components
- `Navbar` — logo, search, auth state, mobile hamburger
- `PostCard` — image carousel, like/comment counts, author chip
- `LeaderboardTable` — rank, avatar, name, score, year filter tabs
- `TeamCard` — title, skills tags, member count, apply button
- `AuthForms` — login, register (with OTP flow), Google button
- `ProfileHeader` — avatar, name, rank badge, coding stats grid
- `ImageUploader` — drag-and-drop with preview

### 4.4 Design Direction
- **Dark theme** primary with vibrant accent (electric blue `#3B82F6` + warm orange `#F59E0B` for ranks)
- **Mobile-first** responsive (80% LPU students on iPhone)
- **Inter font** from Google Fonts
- Glassmorphism cards, smooth page transitions

---

## Open Questions

> [!IMPORTANT]
> **1. Coding profile verification**: For MVP, should users self-report their LeetCode/HackerRank/GitHub stats, or should we attempt API scraping? 
> - **Recommendation**: Self-report for MVP. API integration (LeetCode GraphQL, GitHub REST) can come in v2.

> [!WARNING]
> **2. Tailwind CSS**: Your spec says Next.js. The `create-next-app` default includes Tailwind. Should I use Tailwind (fast iteration) or vanilla CSS (per my default guidelines)? I recommend Tailwind for this project given the mobile-first + rapid MVP needs.

> [!IMPORTANT]
> **3. Image storage**: You have Cloudinary configured. Should all post images go through Cloudinary, or should we use a different strategy for MVP?

> [!NOTE]
> **4. Deployment target**: Where are you planning to deploy? (Vercel for frontend, Railway/Render for backend?) This affects env setup.

---

## Verification Plan

### Automated Tests
- Test all API endpoints using the existing `api-testing/` folder (Postman/Thunder Client collections)
- Run `node src/server.js` after each phase to verify no import errors

### Manual Verification
- Register → Login → Create Post → See in Feed → Like → Comment → Check Ranking change
- Google Login flow
- Team Finder: Create proposal → Browse → Apply
- Mobile responsive check on frontend

---

## Estimated Effort

| Phase | Scope | Estimate |
|---|---|---|
| Phase 1 | Bug fixes + Auth middleware + Post CRUD | ~1 session |
| Phase 2 | Ranking system (model, algorithm, API) | ~1 session |
| Phase 3 | Comments, Likes, Team Finder | ~1 session |
| Phase 4 | Full Next.js frontend | ~2-3 sessions |
| **Total** | **MVP** | **~5-6 sessions** |
