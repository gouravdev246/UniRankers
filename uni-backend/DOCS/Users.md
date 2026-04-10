# Users & Profiles API

Manage user profiles and retrieve public user data.

## Update Profile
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
- **Success Response**: `200 OK`
    ```json
    {
      "message": "User updated successfully",
      "user": { ... }
    }
    ```

## Get User Rank & Stats
Retrieve ranking data for a specific user.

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

## Get User Posts
Retrieve all posts created by a specific user.

- **URL**: `/api/v1/posts/user/:id`
- **Method**: `GET`
- **Query Parameters**:
    - `page`: Integer
    - `limit`: Integer
- **Success Response**: `200 OK`
