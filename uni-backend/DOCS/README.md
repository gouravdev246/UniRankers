# UniRankers API Documentation

Welcome to the UniRankers API documentation. This documentation provides information about the available API endpoints, their expected inputs, and sample responses.

## Base URL
The API is versioned and currently at `v1`.
`http://localhost:5000/api/v1` (Replace with the production URL in the live environment)

## Documentation Sections

1.  **[Authentication](Authentication.md)**: User registration, login, token management, and password recovery.
2.  **[Users & Profiles](Users.md)**: Manage user information and public profiles.
3.  **[Posts](Posts.md)**: Content creation, retrieval, and feed management.
4.  **[Rankings & Leaderboard](Rankings.md)**: Scoring system, leaderboard retrieval, and rank calculation.
5.  **[Social Features](Social.md)**: Likes, comments, and interactions.
6.  **[Team Finder](TeamFinder.md)**: Collaboration and team formation proposals.
7.  **[Mentorship/Supporters](Other.md)**: Mentorship system and supporter badges.

---

## Technical Overview

- **Authentication**: JWT-based authentication via cookies or `Authorization` header.
- **Data Format**: All requests and responses use `application/json`.
- **Status Codes**:
    - `200 OK`: Successful request.
    - `201 Created`: Resource successfully created.
    - `400 Bad Request`: Validation or client error.
    - `401 Unauthorized`: Authentication required or failed.
    - `403 Forbidden`: Insufficient permissions.
    - `404 Not Found`: Resource not found.
    - `500 Internal Server Error`: Server-side error.

---

*Last Updated: 2026-04-10*
