Hotel-Management-System
# 🏨 Hotel Management System

A full-stack **Hotel Management System** built using **React, Express, and SQLite**. The application helps manage hotel rooms, guests, bookings, and provides a real-time dashboard showing hotel statistics.

---

## 📌 Features

### Dashboard
- Total Rooms
- Available Rooms
- Occupied Rooms
- Total Guests
- Total Bookings
- Total Revenue

### Room Management
- Add new rooms
- Edit room details
- Delete rooms
- View all rooms
- Room availability status

### Guest Management
- Add guest information
- Update guest details
- Delete guests
- View guest list

### Booking Management
- Create bookings
- Update bookings
- Delete bookings
- View all bookings
- Automatically marks booked rooms as **Occupied**
- Automatically marks rooms as **Available** after booking deletion

### Search & Filter
- Search rooms by room number
- Search guests by name
- Filter bookings by booking status

### Validation
- Room number is required
- Price must be greater than zero
- Guest name is required
- Guest phone number is required
- Prevent booking occupied rooms

---

# 🛠 Technologies Used

## Frontend
- React
- React Hooks
- CSS3
- Fetch API

## Backend
- Node.js
- Express.js
- CORS
- better-sqlite3

## Database
- SQLite

---

# 📁 Project Structure


Hotel-Management-System/
│
├── backend/
│ ├── index.js
│ ├── hotel.db
│ └── package.json
│
├── frontend/
│ ├── src/
│ │ ├── App.jsx
│ │ └── App.css
│ └── package.json
│
└── README.md


---

# ⚙ Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/Hotel-Management-System.git
Backend
cd backend
npm start

Backend runs on:

http://localhost:5000
Frontend
cd frontend
npm run dev

Frontend runs on:

http://localhost:5173
Database

SQLite database file:

hotel.db

Tables

Rooms
Guests
Bookings
REST API
Rooms
Method	Endpoint
GET	/rooms
POST	/rooms
PUT	/rooms/:id
DELETE	/rooms/:id
Guests
Method	Endpoint
GET	/guests
POST	/guests
PUT	/guests/:id
DELETE	/guests/:id
Bookings
Method	Endpoint
GET	/bookings
POST	/bookings
PUT	/bookings/:id
DELETE	/bookings/:id
Dashboard
GET /dashboard

Example Response

{
  "totalRooms": 20,
  "availableRooms": 12,
  "occupiedRooms": 8,
  "totalGuests": 15,
  "totalBookings": 18,
  "totalRevenue": 78500
}
Validation Rules
Room number cannot be empty.
Price must be positive.
Guest name is mandatory.
Phone number is mandatory.
Occupied rooms cannot be booked.
Booking creation changes room status to Occupied.
Booking deletion changes room status to Available.
Screens
Dashboard
Room Management
Guest Management
Booking Management
Search & Filter
Future Improvements
User Authentication
Admin Dashboard
Room Images
Online Payments
Invoice Generation
Reports
Export to PDF/Excel
Email Notifications
License

This project is created for educational purposes.

Author

Supriya Kalal

Built using React + Express + SQLite
