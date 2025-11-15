# Bus Ticket Booking API Documentation

Base URL: `/api/`

## Authentication
- `POST /auth/register` — Register a new user (name, email, password, role)
- `POST /auth/login` — Login and receive JWT token (email, password)

## User
- `GET /user/me` — Get current user info (JWT required)

## Bus
- `POST /bus` — Add a bus (operator/admin, JWT required)
- `GET /bus/mine` — Get operator's buses (operator, JWT required)
- `GET /bus` — Get all buses (admin, JWT required)
- `DELETE /bus/:id` — Delete a bus (operator/admin, JWT required)

## Trip
- `POST /trip` — Create a trip (operator/admin, JWT required)
- `GET /trip` — List all trips
- `GET /trip/:id` — Get trip details
- `DELETE /trip/:id` — Delete a trip (operator/admin, JWT required)

## Booking
- `POST /booking` — Book a trip (customer, JWT required)
  - Body: `{ tripId, seatsBooked }`
- `GET /booking` — Get user's bookings (customer, JWT required)
- `PUT /booking/:id/cancel` — Cancel a booking (customer, JWT required)

## Schedule Request
- `POST /schedule` — Submit schedule request (operator, JWT required)
- `GET /schedule/mine` — Get operator's schedule requests (operator, JWT required)
- `GET /schedule` — Get all schedule requests (admin, JWT required)
- `PUT /schedule/:id/approve` — Approve schedule request (admin, JWT required)
- `PUT /schedule/:id/reject` — Reject schedule request (admin, JWT required)

## Auth & Role
- All protected endpoints require `Authorization: Bearer <JWT>` header
- Roles: `customer`, `operator`, `admin`

---

*Update this file as new endpoints or features are added.*
