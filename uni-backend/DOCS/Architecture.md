# Uni-Backend Architecture

This document captures the runtime architecture of `uni-backend` based on the current codebase in `src/`.

## High-Level View

- Entry point: `src/server.js`
- HTTP framework: Express 5 in `src/app.js`
- Persistence: MongoDB via Mongoose
- Background processing: `node-cron` daily ranking recalculation
- External integrations:
  - Google Identity for sign-in
  - Gmail SMTP via Nodemailer for OTP delivery
  - Cloudinary for image storage
  - GitHub GraphQL API for contribution sync
  - LeetCode GraphQL API for solved-count sync

## Architecture Diagram

```mermaid
flowchart TB
    client[Web or Mobile Client]

    subgraph backend[uni-backend Node.js Service]
        server[server.js\nBootstraps DB + cron + HTTP server]
        app[app.js\nExpress app + JSON + CORS + cookies]

        subgraph middleware[Cross-Cutting Middleware]
            auth[auth.middleware.js\nJWT auth]
            upload[upload.middleware.js\nMulter local temp upload]
            role[role.middleware.js\nDelete or edit authorization]
            validate[validate.middleware.js]
            rate[rateLimit.middleware.js]
            error[error.middleware.js]
        end

        subgraph api[Versioned REST API `/api/v1`]
            authApi[Auth API\n/register /login /google /otp /forget]
            userApi[User and Profile API]
            postApi[Posts API]
            commentApi[Comments API]
            likeApi[Likes API]
            rankingApi[Rankings API]
            teamApi[Team Finder API]
            notifApi[Notifications API]
            mentorApi[Mentorship API]
            socialApi[Social Sync API]
        end

        subgraph domain[Controllers and Domain Logic]
            authCtrl[Auth Controller]
            userCtrl[User and Profile Controllers]
            postCtrl[Post Controller]
            commentCtrl[Comment Controller]
            likeCtrl[Like Controller]
            rankingCtrl[Ranking Controller]
            teamCtrl[Team Finder Controller]
            notifCtrl[Notification Controller]
            mentorCtrl[Mentorship Controller]
            socialCtrl[Social Data Controller]
        end

        subgraph services[Shared Services]
            rankingSvc[ranking.service.js\nScore calculation + bulk rank recompute]
            notifSvc[notification.service.js\nCreate in-app notifications]
            mediaSvc[cloudynary.service.js\nUpload images to Cloudinary]
            githubSvc[github.service.js\nGitHub GraphQL sync]
            leetcodeSvc[leetcode.service.js\nLeetCode GraphQL sync]
        end

        subgraph jobs[Background Jobs]
            cronJob[ranking.job.js\nDaily midnight ranking refresh]
        end

        subgraph data[MongoDB Collections]
            users[(User)]
            otp[(OTP)]
            posts[(Post)]
            comments[(Comment)]
            likes[(Like)]
            notifications[(Notification)]
            profiles[(Profile)]
            mentorships[(Mentorship)]
            proposals[(TeamProposal)]
            applications[(TeamApplication)]
            snapshots[(RankingSnapshot)]
            badges[(SupporterBadge)]
        end
    end

    subgraph external[External Systems]
        mongo[(MongoDB)]
        google[Google Identity]
        gmail[Gmail SMTP]
        cloudinary[Cloudinary]
        github[GitHub GraphQL API]
        leetcode[LeetCode GraphQL API]
    end

    client --> server
    server --> app

    app --> authApi
    app --> userApi
    app --> postApi
    app --> commentApi
    app --> likeApi
    app --> rankingApi
    app --> teamApi
    app --> notifApi
    app --> mentorApi
    app --> socialApi

    authApi --> auth
    userApi --> auth
    postApi --> auth
    postApi --> upload
    postApi --> role
    commentApi --> auth
    likeApi --> auth
    teamApi --> auth
    notifApi --> auth
    socialApi --> auth

    authApi --> authCtrl
    userApi --> userCtrl
    postApi --> postCtrl
    commentApi --> commentCtrl
    likeApi --> likeCtrl
    rankingApi --> rankingCtrl
    teamApi --> teamCtrl
    notifApi --> notifCtrl
    mentorApi --> mentorCtrl
    socialApi --> socialCtrl

    authCtrl --> users
    authCtrl --> otp
    authCtrl --> google
    authCtrl --> gmail

    userCtrl --> users
    userCtrl --> profiles

    postCtrl --> posts
    postCtrl --> mediaSvc
    postCtrl --> rankingSvc

    commentCtrl --> comments
    commentCtrl --> notifSvc

    likeCtrl --> likes
    likeCtrl --> notifSvc

    teamCtrl --> proposals
    teamCtrl --> applications
    teamCtrl --> notifSvc

    notifCtrl --> notifications

    rankingCtrl --> users
    rankingCtrl --> rankingSvc

    socialCtrl --> githubSvc
    socialCtrl --> leetcodeSvc
    socialCtrl --> users
    socialCtrl --> rankingSvc

    mediaSvc --> cloudinary
    githubSvc --> github
    leetcodeSvc --> leetcode

    cronJob --> rankingSvc
    server --> cronJob

    users --> mongo
    otp --> mongo
    posts --> mongo
    comments --> mongo
    likes --> mongo
    notifications --> mongo
    profiles --> mongo
    mentorships --> mongo
    proposals --> mongo
    applications --> mongo
    snapshots --> mongo
    badges --> mongo
```

## Architectural Notes

1. `server.js` is the composition root.
   It establishes the database connection, registers cron jobs, and starts the HTTP listener.

2. `app.js` is the HTTP boundary.
   It owns middleware registration and mounts all REST modules under `/api/v1`.

3. Controllers currently contain a meaningful share of business logic.
   The codebase uses services mostly for reusable cross-domain concerns such as ranking, notifications, media upload, and external API sync.

4. Ranking is both event-driven and schedule-driven.
   Post creation or deletion and social sync operations trigger `updateAndSaveScore`, while `ranking.job.js` performs a full daily recalculation of all users.

5. Notifications are persisted in MongoDB, not pushed through a queue or websocket layer.
   Likes, comments, and team finder actions create in-app notifications via `notification.service.js`.

6. File upload is a two-step path.
   Multer stores files temporarily on disk, then `cloudynary.service.js` uploads them to Cloudinary and deletes the local temp file.

## Main Bounded Areas

- Authentication and identity
- User profile and academic metadata
- Social content: posts, comments, likes
- Competitive profile sync: GitHub and LeetCode
- Ranking and leaderboard computation
- Team formation workflows
- In-app notifications
- Mentorship

## Suggested Eraser Frame Layout

If you want to redraw this in Eraser as a polished architecture board, use four horizontal layers:

1. Clients
2. API and middleware
3. Domain controllers and services
4. Data stores and external providers

Place the ranking cron job to the side of the backend service and connect it directly to the ranking service.
