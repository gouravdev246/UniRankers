# UniRankers API Documentation

Welcome to the UniRankers API documentation. This documentation provides information about the available API endpoints, their expected inputs, and sample responses.

## Base URL
The API is versioned and currently at `v1`.
`http://localhost:5000/api/v1` (Replace with the production URL in the live environment)

## Documentation Sections

## Documentation
All backend API details are now consolidated into a single document:

- **[Master API Documentation](Master_API_Documentation.md)**: Comprehensive reference for all endpoints, models, and technical specifications.

---

---

## Technical Overview

- **Authentication**: JWT-based authentication via cookies or `Authorization` header.
- **Data Format**: All requests and responses use `application/json`.
- **Status Codes**:
    - `200 OK`: Successful request.
    - `201 Created`: Resource successfully created.
    - `400 Bad Request`: Validation or client error.
    - `401 Unauthorized`: Authentication required or failed.
    - `403 Forbidden`: Insufficient permissions.
    - `404 Not Found`: Resource not found.
    - `500 Internal Server Error`: Server-side error.

---

*Last Updated: 2026-04-10*
