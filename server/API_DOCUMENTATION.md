# Bus Ticket Booking System API Documentation

## Overview
This is a comprehensive Bus Ticket Booking System backend with three types of users: **Admin**, **Bus Operator**, and **Customer**. The system supports role-based access, approval workflows, and complete booking functionality.

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <token>
```

## User Roles
- **admin**: Can approve/decline buses and schedules, manage all data
- **operator**: Can add buses and create schedule requests
- **customer**: Can search buses, make bookings, and manage their bookings

---

## Authentication Routes

### Register User
**POST** `/auth/register`

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "customer" // customer, operator, admin
}
```

### Login User
**POST** `/auth/login`

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt_token_here"
}
```

---

## Bus Routes

### Search Buses (Public)
**GET** `/bus/search?from=City1&to=City2&date=2024-12-25`

### Get Recent Buses (Public)
**GET** `/bus/recent`

### Get All Approved Buses (Public)
**GET** `/bus`

### Create Bus (Operator/Admin)
**POST** `/bus`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "busNumber": "BUS001",
  "busModel": "Volvo B11R",
  "seatingCapacity": 45,
  "manufactureYear": 2022,
  "licensePlate": "ABC-1234",
  "features": {
    "ac": true,
    "wifi": true,
    "gps": true,
    "usbCharging": true,
    "entertainment": false,
    "wheelChairAccess": true
  }
}
```

### Get My Buses (Operator)
**GET** `/bus/my-buses`

### Approve/Decline Bus (Admin)
**PATCH** `/bus/:id/approve`

**Body:**
```json
{
  "status": "approved" // or "declined"
}
```

---

## Schedule Routes

### Get Approved Schedules (Public)
**GET** `/schedule/approved?from=City1&to=City2&date=2024-12-25`

### Create Schedule Request (Operator)
**POST** `/schedule`

**Body:**
```json
{
  "bus": "bus_id_here",
  "from": "New York",
  "to": "Boston",
  "departureTime": "2024-12-25T08:00:00Z",
  "arrivalTime": "2024-12-25T12:00:00Z"
}
```

### Get My Schedule Requests (Operator)
**GET** `/schedule/my-requests`

### Get All Schedule Requests (Admin)
**GET** `/schedule/requests`

### Approve Schedule Request (Admin)
**PATCH** `/schedule/:id/approve`

**Body:**
```json
{
  "price": 500
}
```

### Reject Schedule Request (Admin)
**PATCH** `/schedule/:id/reject`

**Body:**
```json
{
  "reason": "Invalid route"
}
```

---

## Booking Routes

### Create Booking (Customer)
**POST** `/booking`

**Body:**
```json
{
  "scheduleId": "schedule_id_here",
  "passengerDetails": [
    {
      "name": "John Doe",
      "age": 30,
      "gender": "male"
    },
    {
      "name": "Jane Doe", 
      "age": 28,
      "gender": "female"
    }
  ],
  "seats": 2
}
```

### Get My Bookings (Customer)
**GET** `/booking/my`

### Get Upcoming Bookings (Customer)
**GET** `/booking/upcoming`

### Get Booking History (Customer)
**GET** `/booking/history`

### Cancel Booking (Customer)
**PATCH** `/booking/:id/cancel`

### Get Booking by ID (Customer/Admin)
**GET** `/booking/:id`

### Get All Bookings (Admin)
**GET** `/booking/all`

---

## Payment Routes

### Initiate Payment (Customer)
**POST** `/payment/initiate`

**Body:**
```json
{
  "bookingId": "booking_id_here",
  "paymentMethod": "credit_card"
}
```

### Verify Payment (Customer)
**GET** `/payment/:id/verify`

### Get My Payments (Customer)
**GET** `/payment/my-payments`

### Mock Payment Success (Admin - Testing)
**PATCH** `/payment/:id/mock-success`

### Get All Payments (Admin)
**GET** `/payment/all`

---

## Admin Routes

### Dashboard Statistics
**GET** `/admin/dashboard`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 150,
    "totalBuses": 45,
    "pendingBuses": 5,
    "totalBookings": 230,
    "totalRevenue": 125000
  }
}
```

### Add Bus Directly (Admin)
**POST** `/admin/bus`

### Get All Buses (Admin)
**GET** `/admin/buses?status=pending&page=1&limit=10`

### Update Bus Status (Admin)
**PATCH** `/admin/bus/:id/status`

### Get Schedule Requests (Admin)
**GET** `/admin/schedule-requests`

### Update Schedule Status (Admin)
**PATCH** `/admin/schedule/:id/status`

---

## Data Flow

### For Bus Operators:
1. Register as 'operator'
2. Login to get JWT token
3. Create bus → Status: 'pending'
4. Create schedule request → Status: 'pending'
5. Wait for admin approval

### For Admins:
1. Register as 'admin'
2. Login to get JWT token
3. View pending buses and schedule requests
4. Approve/decline buses and schedules
5. Monitor system via dashboard

### For Customers:
1. Register as 'customer'
2. Search available buses (no login required)
3. Login to make bookings
4. Create booking → Status: 'pending'
5. Initiate payment
6. Payment success → Booking status: 'confirmed'

---

## Error Responses

All error responses follow this format:
```json
{
  "success": false,
  "error": "Error message here"
}
```

## Success Responses

All success responses follow this format:
```json
{
  "success": true,
  "data": { /* response data */ },
  "pagination": { /* pagination info for lists */ }
}
```

## Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

---

## Environment Variables Required

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/bus-booking
JWT_SECRET=your-jwt-secret-key
```

## Running the Server

```bash
npm install
npm run dev  # Development with nodemon
npm start    # Production
```

## Testing

```bash
npm test
```

## Health Check

**GET** `/health`

Returns server status and timestamp.