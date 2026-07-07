import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = "http://localhost:5000";

export default function App() {
  // Application component state definitions
  const [dashboard, setDashboard] = useState({ totalRooms: 0, availableRooms: 0, occupiedRooms: 0, totalGuests: 0, totalBookings: 0, totalRevenue: 0 });
  const [rooms, setRooms] = useState([]);
  const [guests, setGuests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Management Form states definition variables
  const [roomForm, setRoomForm] = useState({ id: null, room_number: '', room_type: 'Standard', price: '', status: 'Available' });
  const [guestForm, setGuestForm] = useState({ id: null, name: '', phone: '', email: '', address: '' });
  const [bookingForm, setBookingForm] = useState({ id: null, guest_id: '', room_id: '', check_in: '', check_out: '', total_amount: '', status: 'Confirmed' });

  // Filter systems state management trackers
  const [roomSearch, setRoomSearch] = useState('');
  const [guestSearch, setGuestSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState('All');

  // Trigger centralized batch updates to gather data records from local APIs
  useEffect(() => {
    fetchAllData();
  }, []);

  // Asynchronously query database collections structure to sync interface states
  async function fetchAllData() {
    setLoading(true);
    setError(null);
    try {
      const [dbRes, roomsRes, guestsRes, bookingsRes] = await Promise.all([
        fetch(`${API_URL}/dashboard`).then(r => r.json()),
        fetch(`${API_URL}/rooms`).then(r => r.json()),
        fetch(`${API_URL}/guests`).then(r => r.json()),
        fetch(`${API_URL}/bookings`).then(r => r.json())
      ]);
      setDashboard(dbRes);
      setRooms(roomsRes);
      setGuests(guestsRes);
      setBookings(bookingsRes);
    } catch (err) {
      setError("Failed to fetch hotel application dataset securely.");
    } finally {
      setLoading(false);
    }
  }

  // Handle submissions to create or modify internal room data arrays
  async function handleRoomSubmit(e) {
    e.preventDefault();
    try {
      const url = roomForm.id ? `${API_URL}/rooms/${roomForm.id}` : `${API_URL}/rooms`;
      const method = roomForm.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roomForm)
      });
      if (!res.ok) throw new Error("Validation failure during room update schema process.");
      setRoomForm({ id: null, room_number: '', room_type: 'Standard', price: '', status: 'Available' });
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  }

  // Handle operations targeting room profile deletion metrics
  async function handleRoomDelete(id) {
    if (!confirm("Confirm deleting this room asset profile?")) return;
    try {
      await fetch(`${API_URL}/rooms/${id}`, { method: 'DELETE' });
      fetchAllData();
    } catch (err) {
      setError("Error trying to process target room removal entry tracking.");
    }
  }

  // Handle operations targeting guest updates or creations inside records
  async function handleGuestSubmit(e) {
    e.preventDefault();
    try {
      const url = guestForm.id ? `${API_URL}/guests/${guestForm.id}` : `${API_URL}/guests`;
      const method = guestForm.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guestForm)
      });
      if (!res.ok) throw new Error("Validation issue within saving your target guest data.");
      setGuestForm({ id: null, name: '', phone: '', email: '', address: '' });
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  }

  // Execute structural query tracking to delete targeted profiles from records
  async function handleGuestDelete(id) {
    if (!confirm("Confirm deleting this unique guest database configuration profile?")) return;
    try {
      await fetch(`${API_URL}/guests/${id}`, { method: 'DELETE' });
      fetchAllData();
    } catch (err) {
      setError("Error handling standard database operations during profile deletion metrics.");
    }
  }

  // Processes new allocations or updates targeting operational bookings trackers
  async function handleBookingSubmit(e) {
    e.preventDefault();
    try {
      const url = bookingForm.id ? `${API_URL}/bookings/${bookingForm.id}` : `${API_URL}/bookings`;
      const method = bookingForm.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingForm)
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Problem saving targeted allocation details parameters.");
      }
      setBookingForm({ id: null, guest_id: '', room_id: '', check_in: '', check_out: '', total_amount: '', status: 'Confirmed' });
      fetchAllData();
    } catch (err) {
      alert(err.message);
    }
  }

  // Delete reservations logs entries securely and clean allocated configurations
  async function handleBookingDelete(id) {
    if (!confirm("Remove selected booking parameters safely?")) return;
    try {
      await fetch(`${API_URL}/bookings/${id}`, { method: 'DELETE' });
      fetchAllData();
    } catch (err) {
      setError("Error managing internal allocation cancellation processes logs.");
    }
  }

  // Parse list structures and match search constraints mapping rooms
  const filteredRooms = rooms.filter(r => r.room_number.toLowerCase().includes(roomSearch.toLowerCase()));

  // Filter records collection elements matching configured guest inputs strings
  const filteredGuests = guests.filter(g => g.name.toLowerCase().includes(guestSearch.toLowerCase()));

  // Refine array indexing objects based on dashboard status parameters toggle
  const filteredBookings = bookings.filter(b => bookingFilter === 'All' ? true : b.status === bookingFilter);

  if (loading) return <div className="loading-state">Syncing dashboard variables infrastructure...</div>;
  if (error) return <div className="error-state">Alert Notice: {error}</div>;

  return (
    <div className="dashboard-container">
      <header className="main-header">
        <h1>Hotel Management System</h1>
      </header>

      {/* Overview Analytics Layout Section */}
      <section className="stats-grid">
        <div className="card metrics-card"><h3>Total Rooms</h3><p className="metric">{dashboard.totalRooms}</p></div>
        <div className="card metrics-card"><h3>Available Rooms</h3><p className="metric positive">{dashboard.availableRooms}</p></div>
        <div className="card metrics-card"><h3>Occupied Rooms</h3><p className="metric negative">{dashboard.occupiedRooms}</p></div>
        <div className="card metrics-card"><h3>Guests Total</h3><p className="metric">{dashboard.totalGuests}</p></div>
        <div className="card metrics-card"><h3>Bookings Count</h3><p className="metric info">{dashboard.totalBookings}</p></div>
        <div className="card metrics-card"><h3>Total Revenue</h3><p className="metric revenue">${dashboard.totalRevenue.toFixed(2)}</p></div>
      </section>

      {/* Grid containing Room and Guest management layouts */}
      <div className="management-grid">
        {/* Rooms Infrastructure Card */}
        <section className="card section-container">
          <h2>Room Management</h2>
          <form onSubmit={handleRoomSubmit} className="styled-form">
            <input type="text" placeholder="Room Number" value={roomForm.room_number} onChange={e => setRoomForm({...roomForm, room_number: e.target.value})} required />
            <select value={roomForm.room_type} onChange={e => setRoomForm({...roomForm, room_type: e.target.value})}>
              <option value="Standard">Standard Room Type</option>
              <option value="Deluxe">Deluxe Room Type</option>
              <option value="Suite">Suite Layout Package</option>
            </select>
            <input type="number" step="0.01" placeholder="Price Per Stay Session" value={roomForm.price} onChange={e => setRoomForm({...roomForm, price: e.target.value})} required />
            <select value={roomForm.status} onChange={e => setRoomForm({...roomForm, status: e.target.value})}>
              <option value="Available">Available Status Status</option>
              <option value="Occupied">Occupied Unit Profile</option>
            </select>
            <button type="submit" className="btn btn-primary">{roomForm.id ? "Update Room Asset" : "Add New Room Asset"}</button>
            {roomForm.id && <button type="button" className="btn btn-secondary" onClick={() => setRoomForm({ id: null, room_number: '', room_type: 'Standard', price: '', status: 'Available' })}>Cancel</button>}
          </form>

          <div className="search-container">
            <input type="text" placeholder="Search rooms by code number..." value={roomSearch} onChange={e => setRoomSearch(e.target.value)} className="search-input" />
          </div>

          <div className="table-responsive">
            <table>
              <thead>
                <tr><th>Room Number</th><th>Type Classification</th><th>Nightly Cost</th><th>Status Matrix</th><th>Actions Layout</th></tr>
              </thead>
              <tbody>
                {filteredRooms.map(r => (
                  <tr key={r.id}>
                    <td><strong>{r.room_number}</strong></td>
                    <td>{r.room_type}</td>
                    <td>${r.price.toFixed(2)}</td>
                    <td><span className={`badge ${r.status === 'Available' ? 'badge-available' : 'badge-occupied'}`}>{r.status}</span></td>
                    <td>
                      <button className="btn btn-sm btn-edit" onClick={() => setRoomForm(r)}>Edit</button>
                      <button className="btn btn-sm btn-delete" onClick={() => handleRoomDelete(r.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Guest Management Information Systems Panel Card */}
        <section className="card section-container">
          <h2>Guest Management</h2>
          <form onSubmit={handleGuestSubmit} className="styled-form">
            <input type="text" placeholder="Full Client Name" value={guestForm.name} onChange={e => setGuestForm({...guestForm, name: e.target.value})} required />
            <input type="text" placeholder="Phone Identification Index" value={guestForm.phone} onChange={e => setGuestForm({...guestForm, phone: e.target.value})} required />
            <input type="email" placeholder="Email Account Address" value={guestForm.email} onChange={e => setGuestForm({...guestForm, email: e.target.value})} />
            <input type="text" placeholder="Residential Street Address" value={guestForm.address} onChange={e => setGuestForm({...guestForm, address: e.target.value})} />
            <button type="submit" className="btn btn-primary">{guestForm.id ? "Update Profile Setup" : "Add Guest Index Profile"}</button>
            {guestForm.id && <button type="button" className="btn btn-secondary" onClick={() => setGuestForm({ id: null, name: '', phone: '', email: '', address: '' })}>Cancel</button>}
          </form>

          <div className="search-container">
            <input type="text" placeholder="Search profiles by matching name attributes..." value={guestSearch} onChange={e => setGuestSearch(e.target.value)} className="search-input" />
          </div>

          <div className="table-responsive">
            <table>
              <thead>
                <tr><th>Client Name</th><th>Phone Matrix</th><th>Email Information</th><th>Actions Controls</th></tr>
              </thead>
              <tbody>
                {filteredGuests.map(g => (
                  <tr key={g.id}>
                    <td>{g.name}</td>
                    <td>{g.phone}</td>
                    <td>{g.email || 'N/A'}</td>
                    <td>
                      <button className="btn btn-sm btn-edit" onClick={() => setGuestForm(g)}>Edit</button>
                      <button className="btn btn-sm btn-delete" onClick={() => handleGuestDelete(g.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Allocation booking control component parameters wrapper sections layout */}
      <section className="card section-container bottom-margin-block">
        <h2>Booking Management Operations Matrix</h2>
        <form onSubmit={handleBookingSubmit} className="styled-form inline-form-grid">
          <select value={bookingForm.guest_id} onChange={e => setBookingForm({...bookingForm, guest_id: e.target.value})} required>
            <option value="">Choose Guest Client Target Mapping</option>
            {guests.map(g => <option key={g.id} value={g.id}>{g.name} ({g.phone})</option>)}
          </select>

          <select value={bookingForm.room_id} onChange={e => setBookingForm({...bookingForm, room_id: e.target.value})} required>
            <option value="">Choose Suite Target Asset</option>
            {rooms.map(r => (
              <option key={r.id} value={r.id} disabled={r.status === 'Occupied' && bookingForm.room_id !== String(r.id)}>
                Room {r.room_number} - {r.room_type} (${r.price}/night) [{r.status}]
              </option>
            ))}
          </select>

          <input type="date" placeholder="Check In Date Configuration" value={bookingForm.check_in} onChange={e => setBookingForm({...bookingForm, check_in: e.target.value})} required />
          <input type="date" placeholder="Check Out Date Configuration" value={bookingForm.check_out} onChange={e => setBookingForm({...bookingForm, check_out: e.target.value})} required />
          <input type="number" step="0.01" placeholder="Calculated Invoice Amount" value={bookingForm.total_amount} onChange={e => setBookingForm({...bookingForm, total_amount: e.target.value})} required />
          
          <select value={bookingForm.status} onChange={e => setBookingForm({...bookingForm, status: e.target.value})}>
            <option value="Confirmed">Confirmed System Status</option>
            <option value="Completed">Completed Allocation Cycle</option>
            <option value="Cancelled">Cancelled Allocation Process</option>
          </select>

          <button type="submit" className="btn btn-primary">{bookingForm.id ? "Modify Stays Reservation" : "Confirm New Stays Setup"}</button>
          {bookingForm.id && <button type="button" className="btn btn-secondary" onClick={() => setBookingForm({ id: null, guest_id: '', room_id: '', check_in: '', check_out: '', total_amount: '', status: 'Confirmed' })}>Cancel</button>}
        </form>

        <div className="search-container filter-row">
          <label>Filter items tracking allocations metrics status: </label>
          <select value={bookingFilter} onChange={e => setBookingFilter(e.target.value)} className="search-input compact-selector">
            <option value="All">All Transactions Tracking Elements</option>
            <option value="Confirmed">Confirmed Status Setup Only</option>
            <option value="Completed">Completed Profile Cycle Only</option>
            <option value="Cancelled">Cancelled Parameters States Only</option>
          </select>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr><th>Target Client</th><th>Target Room</th><th>Arrival Point</th><th>Departure Point</th><th>Gross Price</th><th>Current Status</th><th>Actions Index Control</th></tr>
            </thead>
            <tbody>
              {filteredBookings.map(b => (
                <tr key={b.id}>
                  <td>{b.guest_name}</td>
                  <td><strong>Room {b.room_number}</strong></td>
                  <td>{b.check_in}</td>
                  <td>{b.check_out}</td>
                  <td>${b.total_amount.toFixed(2)}</td>
                  <td><span className={`badge badge-generic status-${b.status.toLowerCase()}`}>{b.status}</span></td>
                  <td>
                    <button className="btn btn-sm btn-edit" onClick={() => setBookingForm({
                      id: b.id,
                      guest_id: String(b.guest_id),
                      room_id: String(b.room_id),
                      check_in: b.check_in,
                      check_out: b.check_out,
                      total_amount: String(b.total_amount),
                      status: b.status
                    })}>Edit</button>
                    <button className="btn btn-sm btn-delete" onClick={() => handleBookingDelete(b.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}