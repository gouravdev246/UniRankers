# Posts API

Endpoints for creating, managing, and viewing posts.

## Create Post
Uploads a new post with images.

- **URL**: `/api/v1/posts/create`
- **Method**: `POST`
- **Auth required**: Yes
- **Content-Type**: `multipart/form-data`
- **Request Body**:
    - `description`: String (Required)
    - `category`: String (e.g., 'certificate', 'hackathon', 'project', 'others', 'post')
    - `image`: File(s) (Max 5)
- **Success Response**: `201 Created`
    ```json
    {
      "success": true,
      "message": "Post created successfully",
      "data": { ... }
    }
    ```

## Get All Posts
Retrieves a paginated list of all posts.

- **URL**: `/api/v1/posts/all`
- **Method**: `GET`
- **Query Parameters**:
    - `page`: Integer (Default: 1)
    - `limit`: Integer (Default: 10)
- **Success Response**: `200 OK`
    ```json
    {
      "totalItems": 100,
      "currentPage": 1,
      "totalPages": 10,
      "post": [ ... ]
    }
    ```

## Get User Posts
Retrieves a paginated list of posts by a specific user.

- **URL**: `/api/v1/posts/user/:id`
- **Method**: `GET`
- **Query Parameters**:
    - `page`: Integer (Default: 1)
    - `limit`: Integer (Default: 10)
- **Success Response**: `200 OK`

## Update Post
Updates the description of an existing post.

- **URL**: `/api/v1/posts/updatepost/:id`
- **Method**: `PUT`
- **Auth required**: Yes (Author only)
- **Request Body**:
    ```json
    {
      "description": "Updated description"
    }
    ```

## Delete Post
Removes a post.

- **URL**: `/api/v1/posts/posts/:id`
- **Method**: `DELETE`
- **Auth required**: Yes (Author or Admin)
