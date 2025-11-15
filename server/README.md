# Bus Ticket Booking Backend

This is the backend for a full stack bus ticket booking app using Node.js, Express, and MongoDB. It supports three user roles: Customer, Operator, and Admin.

## Features
- Customer: Search trips, book tickets, manage bookings
- Operator: Add/manage buses, submit schedule requests for admin approval
- Admin: Add buses, approve operator schedule requests, manage users and buses

## Tech Stack
- Node.js
- Express
- MongoDB

## Setup
1. Install dependencies: `npm install`
2. Configure environment variables in `.env`
3. Start the server: `npm start`

## Folder Structure
- `models/` - Mongoose models
- `controllers/` - Route controllers
- `routes/` - Express routes
- `middleware/` - Auth and other middleware
- `config/` - DB and app config

## Next Steps
- Implement authentication and user roles
- Build models for User, Bus, Trip, Booking, ScheduleRequest
- Create RESTful API endpoints

---

*This README will be updated as development progresses.*
