const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize SQLite database connection
const db = new Database('hotel.db');

// Initialize database schema tables if they do not exist
db.exec(`
  CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_number TEXT NOT NULL,
    room_type TEXT NOT NULL,
    price REAL NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS guests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guest_id INTEGER NOT NULL,
    room_id INTEGER NOT NULL,
    check_in TEXT NOT NULL,
    check_out TEXT NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

// Retrieve aggregated statistical data for the main dashboard metrics
app.get('/dashboard', (req, res) => {
  try {
    const totalRooms = db.prepare('SELECT COUNT(*) as count FROM rooms').get().count;
    const availableRooms = db.prepare("SELECT COUNT(*) as count FROM rooms WHERE status = 'Available'").get().count;
    const occupiedRooms = db.prepare("SELECT COUNT(*) as count FROM rooms WHERE status = 'Occupied'").get().count;
    const totalGuests = db.prepare('SELECT COUNT(*) as count FROM guests').get().count;
    const totalBookings = db.prepare('SELECT COUNT(*) as count FROM bookings').get().count;
    const totalRevenue = db.prepare('SELECT SUM(total_amount) as total FROM bookings').get().total || 0;

    res.json({ totalRooms, availableRooms, occupiedRooms, totalGuests, totalBookings, totalRevenue });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fetch all available room entries from the database
app.get('/rooms', (req, res) => {
  try {
    const rooms = db.prepare('SELECT * FROM rooms').all();
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Insert a new room entry into the system with validation constraints
app.post('/rooms', (req, res) => {
  try {
    const { room_number, room_type, price, status } = req.body;
    if (!room_number) return res.status(400).json({ error: 'Room number is required.' });
    if (!price || price <= 0) return res.status(400).json({ error: 'Price must be a positive number.' });

    const stmt = db.prepare('INSERT INTO rooms (room_number, room_type, price, status, created_at) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(room_number, room_type, price, status || 'Available', new Date().toISOString());
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Modify an existing room records attributes based on its specific identifier
app.put('/rooms/:id', (req, res) => {
  try {
    const { room_number, room_type, price, status } = req.body;
    if (!room_number) return res.status(400).json({ error: 'Room number is required.' });
    if (!price || price <= 0) return res.status(400).json({ error: 'Price must be a positive number.' });

    const stmt = db.prepare('UPDATE rooms SET room_number = ?, room_type = ?, price = ?, status = ? WHERE id = ?');
    stmt.run(room_number, room_type, price, status, req.params.id);
    res.json({ updated: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Permanently remove a room setup from the system database structure
app.delete('/rooms/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM rooms WHERE id = ?').run(req.params.id);
    res.json({ deleted: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fetch all guest database records from the system configuration
app.get('/guests', (req, res) => {
  try {
    const guests = db.prepare('SELECT * FROM guests').all();
    res.json(guests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validate inputs and create a new guest profile inside the database
app.post('/guests', (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ error: 'Guest name is required.' });
    if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

    const stmt = db.prepare('INSERT INTO guests (name, phone, email, address, created_at) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(name, phone, email, address, new Date().toISOString());
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit personal details of a registered guest profile dynamically via id
app.put('/guests/:id', (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ error: 'Guest name is required.' });
    if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

    const stmt = db.prepare('UPDATE guests SET name = ?, phone = ?, email = ?, address = ? WHERE id = ?');
    stmt.run(name, phone, email, address, req.params.id);
    res.json({ updated: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminate a distinct guest entity from the system profile list entirely
app.delete('/guests/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM guests WHERE id = ?').run(req.params.id);
    res.json({ deleted: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Return a full relational listing of booking logs coupled with guest and room parameters
app.get('/bookings', (req, res) => {
  try {
    const bookings = db.prepare(`
      SELECT b.*, g.name as guest_name, r.room_number 
      FROM bookings b
      JOIN guests g ON b.guest_id = g.id
      JOIN rooms r ON b.room_id = r.id
    `).all();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Verify validity, establish new reservations, and switch corresponding room status properties
app.post('/bookings', (req, res) => {
  try {
    const { guest_id, room_id, check_in, check_out, total_amount, status } = req.body;
    const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(room_id);
    if (!room) return res.status(404).json({ error: 'Selected room does not exist.' });
    if (room.status === 'Occupied') return res.status(400).json({ error: 'Cannot book an already occupied room.' });

    const stmt = db.prepare('INSERT INTO bookings (guest_id, room_id, check_in, check_out, total_amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const info = stmt.run(guest_id, room_id, check_in, check_out, total_amount, status || 'Confirmed', new Date().toISOString());

    db.prepare("UPDATE rooms SET status = 'Occupied' WHERE id = ?").run(room_id);
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update standard metrics of an individual stay booking reservation log
app.put('/bookings/:id', (req, res) => {
  try {
    const { guest_id, room_id, check_in, check_out, total_amount, status } = req.body;
    const oldBooking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
    
    if (oldBooking && oldBooking.room_id !== parseInt(room_id)) {
      const newRoom = db.prepare('SELECT * FROM rooms WHERE id = ?').get(room_id);
      if (newRoom && newRoom.status === 'Occupied') return res.status(400).json({ error: 'New selected room is occupied.' });
      db.prepare("UPDATE rooms SET status = 'Available' WHERE id = ?").run(oldBooking.room_id);
      db.prepare("UPDATE rooms SET status = 'Occupied' WHERE id = ?").run(room_id);
    }

    const stmt = db.prepare('UPDATE bookings SET guest_id = ?, room_id = ?, check_in = ?, check_out = ?, total_amount = ?, status = ? WHERE id = ?');
    stmt.run(guest_id, room_id, check_in, check_out, total_amount, status, req.params.id);
    res.json({ updated: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel or purge a registration index profile and turn related rooms back into Available states
app.delete('/bookings/:id', (req, res) => {
  try {
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
    if (booking) {
      db.prepare("UPDATE rooms SET status = 'Available' WHERE id = ?").run(booking.room_id);
    }
    db.prepare('DELETE FROM bookings WHERE id = ?').run(req.params.id);
    res.json({ deleted: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listen on port 5000 and run the backend express configuration server
app.listen(5000, () => {
  console.log('Hotel management system backend server processing requests on port 5000');
});