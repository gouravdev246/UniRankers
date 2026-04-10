# Authentication API

Endpoints for user registration, login, and security.

## Register User
Creates a new user account. requires a valid OTP sent to the email.

- **URL**: `/api/v1/auth/register`
- **Method**: `POST`
- **Auth required**: No
- **Request Body**:
    ```json
    {
      "name": "John Doe",
      "regID": "12200001",
      "email": "john@example.com",
      "password": "securepassword",
      "otp": "123456",
      "role": "student" // Optional: default is 'student'
    }
    ```
- **Success Response**: `201 Created`
    ```json
    {
      "message": "User registered successfully",
      "user": { ... }
    }
    ```

## Login User
Authenticates a user and sets a JWT cookie.

- **URL**: `/api/v1/auth/login`
- **Method**: `POST`
- **Auth required**: No
- **Request Body**:
    ```json
    {
      "email": "john@example.com",
      "password": "securepassword"
    }
    ```
- **Success Response**: `200 OK`
    ```json
    {
      "message": "User logged in successfully",
      "user": { ... }
    }
    ```

## Google Login
Authenticates or registers a user via Google OAuth2 token.

- **URL**: `/api/v1/auth/google`
- **Method**: `POST`
- **Auth required**: No
- **Request Body**:
    ```json
    {
      "token": "GOOGLE_ID_TOKEN"
    }
    ```

## Forgot Password
Resets user password using OTP.

- **URL**: `/api/v1/auth/forget`
- **Method**: `POST`
- **Auth required**: No
- **Request Body**:
    ```json
    {
      "email": "john@example.com",
      "otp": "123456",
      "password": "newsecurepassword"
    }
    ```

## Update User (Basic Info)
Updates basic user details.

- **URL**: `/api/v1/auth/update`
- **Method**: `POST`
- **Auth required**: Yes (Cookie: token)
- **Request Body**:
    ```json
    {
      "name": "John Updated",
      "department": "CSE",
      "semester": "6",
      "cgpa": 8.5,
      "hostel": "H1",
      "profileimage": "url_to_image",
      "socialprofile": "github_link"
    }
    ```

## Send OTP
Generates and emails an OTP for registration or password reset.

- **URL**: `/api/v1/auth/otp`
- **Method**: `POST`
- **Auth required**: No
- **Request Body**:
    ```json
    {
      "email": "john@example.com"
    }
    ```
