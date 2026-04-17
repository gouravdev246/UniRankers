# UniRankers Master API Documentation

Welcome to the comprehensive API reference for the UniRankers platform. This document consolidates all backend endpoints, data models, and technical specifications.

---

## Table of Contents
1. [Technical Overview](#technical-overview)
2. [Data Models](#data-models)
3. [Authentication API](#authentication-api)
4. [Users & Profiles API](#users-profiles-api)
5. [Posts API](#posts-api)
6. [Rankings & Leaderboard API](#rankings-leaderboard-api)
7. [Social Features API](#social-features-api)
8. [Team Finder API](#team-finder-api)
9. [Notifications API](#notifications-api)
10. [Other & Planned Features](#other--planned-features)

---

## Technical Overview

### Base URL
The API is versioned and currently at `v1`.
`http://localhost:5000/api/v1`

### Authentication
- **Mechanism**: JWT-based authentication.
- **Delivery**: Tokens are typically set in HttpOnly cookies (`token`) or can be passed via the `Authorization: Bearer <token>` header.
- **Role-Based Access**: Some endpoints are restricted to specific roles (`student`, `teacher`, `admin`, `mentor`).

### Data Format
- All requests and responses use `application/json` unless otherwise specified (e.g., file uploads use `multipart/form-data`).

### Common Status Codes
- `200 OK`: Successful request.
- `201 Created`: Resource successfully created.
- `400 Bad Request`: Validation or client error.
- `401 Unauthorized`: Authentication required or failed.
- `403 Forbidden`: Insufficient permissions (role mismatch).
- `404 Not Found`: Resource not found.
- `500 Internal Server Error`: Critical server-side error.

---

## Data Models

### User Model
Represents a student, teacher, mentor, or admin.

| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | String | Full name of the user. |
| `regID` | String | Unique Registration ID (indexed). |
| `email` | String | Unique email address (indexed). |
| `role` | String | One of: `student`, `teacher`, `admin`, `mentor`. |
| `department`| String | Academic department. |
| `semester` | String | Current semester. |
| `year` | Number | Study year (1, 2, 3, 4). |
| `cgpa` | Number | Current CGPA (0.0 to 10.0). |
| `profileimage`| String | URL to profile picture. |
| `rankingScore`| Number | Total prestige points (indexed). |
| `postCount` | Number | Total posts created. |

### Post Model
Represents content shared by users.

| Field | Type | Description |
| :--- | :--- | :--- |
| `description` | String | Text content of the post. |
| `author` | ObjectId | Reference to the User who created it. |
| `image` | Array | URLs of uploaded images. |
| `category` | String | `certificate`, `hackathon`, `project`, `others`, `post`. |
| `likes` | Array | References to Like documents. |
| `comments` | Array | References to Comment documents. |

### Like & Comment Models
- **Like**: Links a `postId` to a `user`.
- **Comment**: Contains `postId`, `author`, and `text` (max 500 chars).

### Team Proposal Model
Represents a request to form a team for an event.

| Field | Type | Description |
| :--- | :--- | :--- |
| `author` | ObjectId | Reference to the core User creator. |
| `title` | String | Heading for the proposal. |
| `description` | String | Detailed requirements and event info. |
| `eventName` | String | The target hackathon or competition. |
| `skillsNeeded`| Array | List of required skills (Strings). |
| `teamSize` | Number | Targeted team size (Default: 4). |
| `currentMembers`| Array | References to Users already in the team. |
| `status` | String | `open` or `closed`. |
| `deadline` | Date | Cut-off date for applications. |

### Team Application Model
- **Field**: `proposalId` (Ref), `applicant` (Ref), `message` (String), `status` (`pending`, `accepted`, `rejected`).

### Notification Model
| Field | Type | Description |
| :--- | :--- | :--- |
| `recipient` | ObjectId | User receiving the alert (Indexed). |
| `sender` | ObjectId | User who triggered the event. |
| `type` | Enum | `like`, `comment`, `team_request`, `mentorship_update`, etc. |
| `relatedId` | ObjectId | Reference to the core object (Post, TeamProposal). |
| `message` | String | User-facing display text. |
| `read` | Boolean | Whether user has seen it. |

---

## Authentication API

### Register User
Creates a new user account. requires a valid OTP sent to the email.

- **URL**: `/api/v1/auth/register`
- **Method**: `POST`
- **Request Body**:
    ```json
    {
      "name": "John Doe",
      "regID": "12200001",
      "email": "john@example.com",
      "password": "securepassword",
      "otp": "123456",
      "role": "student"
    }
    ```
- **Success Response**: `201 Created`

### Login User
Authenticates a user and sets a JWT cookie.

- **URL**: `/api/v1/auth/login`
- **Method**: `POST`
- **Request Body**:
    ```json
    {
      "email": "john@example.com",
      "password": "securepassword"
    }
    ```
- **Success Response**: `200 OK`

### Google Login
- **URL**: `/api/v1/auth/google`
- **Method**: `POST`
- **Body**: `{ "token": "GOOGLE_ID_TOKEN" }`

### Send OTP
Generates and emails an OTP for registration or password reset.
- **URL**: `/api/v1/auth/otp`
- **Method**: `POST`
- **Body**: `{ "email": "john@example.com" }`

---

## Users & Profiles API

### Update Profile
Updates the authenticated user's profile details.

- **URL**: `/api/v1/auth/update`
- **Method**: `POST`
- **Auth required**: Yes
- **Request Body**:
    ```json
    {
      "name": "Jane Doe",
      "department": "CSE",
      "semester": "6",
      "cgpa": 9.2,
      "hostel": "GD Goenka",
      "profileimage": "url_to_image",
      "socialprofile": "linkedin.com/in/janedoe"
    }
    ```

### Get User Rank & Stats
Retrieve ranking data and stats for a specific user.

- **URL**: `/api/v1/rankings/user/:userId`
- **Method**: `GET`
- **Success Response**: `200 OK`
    ```json
    {
      "message": "User Found!!",
      "user": {
        "rankingScore": 850,
        "rankByYear": 2,
        "rankOverall": 15
      }
    }
    ```

---

## Posts API

### Create Post
Uploads a new post with images.

- **URL**: `/api/v1/posts/create`
- **Method**: `POST`
- **Auth required**: Yes
- **Content-Type**: `multipart/form-data`
- **Request Body**:
    - `description`: String (Required)
    - `category`: String (e.g., 'certificate', 'hackathon', 'project', 'others', 'post')
    - `image`: File(s) (Max 5)

### Get All Posts
- **URL**: `/api/v1/posts/all`
- **Method**: `GET`
- **Query Parameters**: `page` (Default: 1), `limit` (Default: 10)

### Update/Delete Post
- **Update**: `PUT /api/v1/posts/updatepost/:id` (Author only)
- **Delete**: `DELETE /api/v1/posts/posts/:id` (Author or Admin)

---

## Rankings & Leaderboard API

### Get Leaderboard
Retrieves the list of users ranked by their `rankingScore`.

- **URL**: `/api/v1/rankings/leaderboard`
- **Method**: `GET`
- **Query Parameters**:
    - `year`: Integer (1, 2, 3, 4) - Filter users by their study year.
    - `page`: Integer (Default: 1)
    - `limit`: Integer (Default: 20)
- **Success Response**: `200 OK`
    ```json
    {
      "success": true,
      "data": [ { "name": "John Doe", "rankingScore": 2500, ... } ]
    }
    ```

### Scoring Logic
The ranking score is calculated using the following weights:

| Category | Weight / Multiplier |
| :--- | :--- |
| **CGPA** | `cgpa * 200` |
| **Hackathon** | `+150` per event |
| **Project** | `+100` per project |
| **Internship** | `+200` per internship |
| **Certificate** | `+100` per certificate |
| **LeetCode** | `+10` per solved problem |
| **GitHub** | `+5` per commit |
| **Platform Post** | `+10` per post created |

---

## Social Features API

### Toggle Like
- **URL**: `/api/v1/likes/:postId/toggle`
- **Method**: `POST`
- **Success Response**: `200 OK` (Like removed) or `201 Created` (Like added)

### Comments
- **Add**: `POST /api/v1/comments/:postid` - Body: `{ "text": "Great job!" }`
- **Get**: `GET /api/v1/comments/:postid`
- **Delete**: `DELETE /api/v1/comments?id=commentId`

---

## Team Finder API

### Get All Proposals
- **URL**: `/api/v1/team-finder/proposals`
- **Method**: `GET`
- **Response**: List of all open team proposals with author details.

### Create Team Proposal
- **URL**: `/api/v1/team-finder/create-proposal`
- **Method**: `POST`
- **Request Body**:
    ```json
    {
      "title": "Need Backend Developers for SIH",
      "description": "Looking for students with experience in Node.js and MongoDB.",
      "eventname": "Smart India Hackathon 2026",
      "skillsneeded": ["Node.js", "MongoDB"],
      "teamsize": 4,
      "deadline": "2026-05-15"
    }
    ```

### Apply to Team
- **URL**: `/api/v1/team-finder/apply`
- **Method**: `POST`
- **Request Body**:
    ```json
    {
      "proposalId": "65f...",
      "message": "I am proficient in Node.js."
    }
    ```

### Manage Application
- **URL**: `/api/v1/team-finder/manage-application`
- **Method**: `POST`
- **Body**: `{ "applicationId", "status": "accepted"|"rejected" }`

---

## Notifications API

### Get My Notifications
- **URL**: `/api/v1/notifications`
- **Method**: `GET`
- **Response**: Paginated list of user alerts (likes, comments, team requests).

### Unread Count & Mark Read
- **Count**: `GET /api/v1/notifications/unread-count`
- **Mark Read**: `PATCH /api/v1/notifications/mark-as-read` - Body: `{ "notificationId" }`

---

## Other & Planned Features

### Health Check
- `GET /` -> "Hello Rankers.... Backend is Live!"

### Mentorship (Planned)
- `POST /api/v1/mentorship/apply`: Apply for mentorship.
- `GET /api/v1/mentorship/mentors`: List mentors.

### Admin Dashboard (Planned)
- `GET /api/v1/admin/stats`: Platform overview.
- `POST /api/v1/admin/recalculate-all`: Refresh all user scores.

---
*Document Version: 1.1.0*
*Last Updated: 2026-04-17*
