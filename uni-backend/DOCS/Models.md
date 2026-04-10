# Data Models

This section describes the core data structures used in the UniRankers platform.

## User Model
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

## Post Model
Represents content shared by users.

| Field | Type | Description |
| :--- | :--- | :--- |
| `description` | String | Text content of the post. |
| `author` | ObjectId | Reference to the User who created it. |
| `image` | Array | URLs of uploaded images. |
| `category` | String | `certificate`, `hackathon`, `project`, `others`, `post`. |
| `likes` | Array | References to Like documents. |
| `comments` | Array | References to Comment documents. |

## Like Model
Represents a user liking a post.

| Field | Type | Description |
| :--- | :--- | :--- |
| `postId` | ObjectId | Reference to the Post. |
| `user` | ObjectId | Reference to the User who liked. |

## Comment Model
Represents a user's comment on a post.

| Field | Type | Description |
| :--- | :--- | :--- |
| `postId` | ObjectId | Reference to the Post. |
| `author` | ObjectId | Reference to the User who commented. |
| `text` | String | Comment text (max 500 chars). |

## Team Proposal Model (Planned)
Represents a request to form a team for an event.

| Field | Type | Description |
| :--- | :--- | :--- |
| `author` | ObjectId | Reference to the creator. |
| `title` | String | Heading for the proposal. |
| `skillsNeeded`| Array | List of required skills. |
| `teamSize` | Number | Targeted team size. |
| `status` | String | `open` or `closed`. |
