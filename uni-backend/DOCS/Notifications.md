# Notifications API

The Notifications system allows users to stay updated on platform activity such as likes, comments, team requests, and milestones.

## Get My Notifications
Retrieve a paginated list of notifications for the currently logged-in user.

- **URL**: `/api/v1/notifications`
- **Method**: `GET`
- **Auth required**: Yes
- **Query Parameters**:
    - `page`: Integer (Default: 1)
    - `limit`: Integer (Default: 20)
- **Response Example**:
    ```json
    {
      "success": true,
      "notifications": [
        {
          "_id": "661...",
          "recipient": "userId",
          "sender": { "name": "Alice", "profileimage": "..." },
          "type": "like",
          "relatedId": "postId",
          "message": "Alice liked your post",
          "read": false,
          "createdAt": "2026-04-11T..."
        }
      ],
      "total": 45,
      "currentPage": 1,
      "totalPages": 3
    }
    ```

## Get Unread Count
Fetch the number of unread notifications (useful for UI badges).

- **URL**: `/api/v1/notifications/unread-count`
- **Method**: `GET`
- **Auth required**: Yes
- **Response Example**:
    ```json
    {
      "success": true,
      "unreadCount": 5
    }
    ```

## Mark as Read
Mark either a specific notification or all notifications as read.

- **URL**: `/api/v1/notifications/mark-as-read`
- **Method**: `PATCH`
- **Auth required**: Yes
- **Request Body** (Optional for bulk):
    ```json
    {
      "notificationId": "661..." 
    }
    ```
    *If `notificationId` is omitted, all unread notifications for the user will be marked as read.*

## Notification Types
The platform currently supports the following notification events:
1. `like`: When someone likes your post.
2. `comment`: When someone comments on your post.
3. `team_request`: When someone applies to your team proposal.
4. `team_accepted`: When your team application is accepted.
5. `team_rejected`: When your team application is rejected.
6. `mentorship_update`: Status updates on mentorship requests.
7. `badge_awarded`: When you earn a new prestige badge.
