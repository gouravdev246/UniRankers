# Team Finder API (Planned)

The Team Finder module allows users to post and browse collaborative team proposals for hackathons, projects, and other events.

## Create Team Proposal
Post a new team formation request.

- **URL**: `/api/v1/team-finder/create`
- **Method**: `POST`
- **Auth required**: Yes
- **Request Body**:
    ```json
    {
      "title": "Need Backend Developers for SIH",
      "description": "Looking for students with experience in Node.js and MongoDB for the Smart India Hackathon.",
      "eventName": "Smart India Hackathon 2026",
      "skillsNeeded": ["Node.js", "MongoDB", "Express"],
      "teamSize": 4,
      "deadline": "2026-05-15"
    }
    ```

## Browse Proposals
View all open team proposals.

- **URL**: `/api/v1/team-finder/all`
- **Method**: `GET`
- **Query Parameters**:
    - `page`: Integer
    - `limit`: Integer
    - `skills`: Array (Filter by required skills)

## Apply to Team
Join a proposed team.

- **URL**: `/api/v1/team-finder/:id/apply`
- **Method**: `POST`
- **Auth required**: Yes

## Close Proposal
Mark a team as full or closed.

- **URL**: `/api/v1/team-finder/:id/close`
- **Method**: `PUT`
- **Auth required**: Yes (Author only)
