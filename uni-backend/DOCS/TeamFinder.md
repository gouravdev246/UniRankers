# Team Finder API

The Team Finder module allows users to post and browse collaborative team proposals for hackathons, projects, and other events.

## Get All Proposals
Browse all available team proposals with author and member details.

- **URL**: `/api/v1/team-finder/proposals`
- **Method**: `GET`
- **Auth required**: No
- **Response Example**:
    ```json
    {
      "success": true,
      "allproposals": [
        {
          "_id": "65f...",
          "author": { "name": "John Doe", "profileimage": "url..." },
          "title": "Need Backend Developers for SIH",
          "description": "Looking for Node.js experts",
          "eventName": "Smart India Hackathon",
          "skillsNeeded": ["Node.js", "MongoDB"],
          "teamSize": 4,
          "currentMembers": [...],
          "status": "open",
          "deadline": "2026-05-15T00:00:00.000Z"
        }
      ]
    }
    ```

## Create Team Proposal
Post a new team formation request.

- **URL**: `/api/v1/team-finder/create-proposal`
- **Method**: `POST`
- **Auth required**: Yes
- **Request Body**:
    ```json
    {
      "title": "Need Backend Developers for SIH",
      "description": "Looking for students with experience in Node.js and MongoDB.",
      "eventname": "Smart India Hackathon 2026",
      "skillsneeded": ["Node.js", "MongoDB", "Express"],
      "teamsize": 4,
      "deadline": "2026-05-15"
    }
    ```

## Apply to Team
Request to join an existing team proposal.

- **URL**: `/api/v1/team-finder/apply`
- **Method**: `POST`
- **Auth required**: Yes
- **Request Body**:
    ```json
    {
      "proposalId": "65f...",
      "message": "I am proficient in Node.js and would love to join."
    }
    ```

## Manage Application
Accept or reject an application (Author only).

- **URL**: `/api/v1/team-finder/manage-application`
- **Method**: `POST`
- **Auth required**: Yes (Author of the proposal)
- **Request Body**:
    ```json
    {
      "applicationId": "65g...",
      "status": "accepted" 
    }
    ```
    *Note: status can be 'accepted' or 'rejected'. Accepting an application automatically adds the user to the team and closes the proposal if the team size is reached.*
