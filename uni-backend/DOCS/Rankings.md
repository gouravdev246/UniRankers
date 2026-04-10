# Rankings & Leaderboard API

The ranking system calculates a user's prestige based on their academic performance, professional achievements, and platform engagement.

## Get Leaderboard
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
      "filterApplied": { "year": 2 },
      "count": 20,
      "totalPages": 5,
      "currentPage": 1,
      "data": [
        {
          "name": "John Doe",
          "rankingScore": 2500,
          "year": 2,
          ...
        }
      ]
    }
    ```

## Get User Rank
Retrieves a specific user's rank and score details.

- **URL**: `/api/v1/rankings/user/:userId`
- **Method**: `GET`
- **Success Response**: `200 OK`
    ```json
    {
      "message": "User Found!!",
      "user": {
        "rankingScore": 2500,
        "rankByYear": 5,
        "rankOverall": 12
      }
    }
    ```

## Recalculate Rankings
Triggers a system-wide recalculation of scores and ranks.

- **URL**: `/api/v1/rankings/recalculate`
- **Method**: `POST`
- **Auth required**: Yes (Admin only)
- **Success Response**: `200 OK`

---

## Scoring Logic
The ranking score is calculated using the following weights:

| Category | Weight / Multiplier |
| :--- | :--- |
| **CGPA** | `cgpa * 200` |
| **Hackathon** | `+150` per event |
| **Project** | `+100` per project |
| **Internship** | `+200` per internship |
| **Certificate** | `+100` per certificate |
| **LeetCode** | `+10` per solved problem |
| **HackerRank** | `+10` per solved problem |
| **GitHub** | `+5` per commit |
| **Platform Post** | `+10` per post created |

> Scores are automatically updated whenever a user creates/deletes a post or updates their profile attributes.
