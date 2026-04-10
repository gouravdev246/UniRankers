# Social Features API

Interactions such as liking posts and commenting.

## Toggle Like
Toggles a like on a specific post. If the user already liked the post, the like is removed; otherwise, it is added.

- **URL**: `/api/v1/likes/:postId/toggle`
- **Method**: `POST`
- **Auth required**: Yes
- **Success Response**: `200 OK` (Like removed) or `201 Created` (Like added)
    ```json
    {
      "success": true,
      "message": "Like added",
      "isLiked": true,
      "like": { ... }
    }
    ```

## Get Post Likes
Retrieves a list of users who liked a post.

- **URL**: `/api/v1/likes/:postId`
- **Method**: `GET`
- **Success Response**: `200 OK`
    ```json
    {
      "success": true,
      "count": 5,
      "data": [ ... ]
    }
    ```

## Add Comment
Adds a comment to a post.

- **URL**: `/api/v1/comments/:postid`
- **Method**: `POST`
- **Auth required**: Yes
- **Request Body**:
    ```json
    {
      "text": "Great achievement! Congratulations."
    }
    ```
- **Success Response**: `201 Created`
    ```json
    {
      "message": "Comment successfully",
      "comment": { ... }
    }
    ```

## Get Post Comments
Retrieves comments for a specific post.

- **URL**: `/api/v1/comments/:postid`
- **Method**: `GET`
- **Query Parameters**:
    - `limit`: Integer (Default: 10)
- **Success Response**: `302 Found` (Note: Controller currently returns 302 for successful fetch)
    ```json
    {
      "message": "Comments Found",
      "comments": { ... }
    }
    ```

## Delete Comment
Removes a comment.

- **URL**: `/api/v1/comments`
- **Method**: `DELETE`
- **Query Parameters**:
    - `id`: Comment ID (Required)
- **Success Response**: `200 OK`
