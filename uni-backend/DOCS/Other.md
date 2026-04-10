# Other Features

This section covers miscellaneous API features including mentorship, supporter badges, and health checks.

## Health Check
Check if the backend service is live.

- **URL**: `/`
- **Method**: `GET`
- **Success Response**: `200 OK`
    - "Hello Rankers.... Backend is Live!"

## Mentorship (Planned)
The mentorship system connects students with mentors for academic and career guidance.

- **Status**: Under Development
- **Planned Endpoints**:
    - `GET /api/v1/mentorship/mentors`: List available mentors.
    - `POST /api/v1/mentorship/apply`: Apply for mentorship.
    - `GET /api/v1/mentorship/my-mentees`: View mentees (for mentors).

## Supporter Badges (Planned)
Support the platform and earn badges that appear on your profile.

- **Status**: Under Development
- **Planned Endpoints**:
    - `GET /api/v1/supporter/badges`: List available badges.
    - `POST /api/v1/supporter/purchase`: Purchase or earn a badge.

## Admin Dashboard (Planned)
Administrative tools for managing users and platform content.

- **Status**: Restricted to 'admin' role.
- **Planned Endpoints**:
    - `GET /api/v1/admin/stats`: Overview of platform growth.
    - `DELETE /api/v1/admin/user/:id`: Delete or suspend a user.
    - `POST /api/v1/admin/recalculate-all`: Trigger full ranking recalculation.
