import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './ReceptionistDashboard.css';

const ReceptionistDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('checkin');
  const [guests, setGuests] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [newGuest, setNewGuest] = useState({
    name: '',
    email: '',
    phone: '',
    idProof: '',
    roomType: 'single',
    ac: true,
    checkInDate: '',
    checkOutDate: '',
    duration: 1,
    advancePaid: 0,
    guests: 1
  });
  const [currentBill, setCurrentBill] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);

  // Initialize sample data
  useEffect(() => {
    // Sample rooms data
    const sampleRooms = [
      { id: 1, number: '101', type: 'single', ac: true, rate: 2000, status: 'available', floor: '1' },
      { id: 2, number: '102', type: 'double', ac: true, rate: 3000, status: 'occupied', floor: '1' },
      { id: 3, number: '103', type: 'single', ac: false, rate: 1500, status: 'available', floor: '1' },
      { id: 4, number: '201', type: 'double', ac: false, rate: 2200, status: 'available', floor: '2' },
      { id: 5, number: '202', type: 'single', ac: true, rate: 2000, status: 'occupied', floor: '2' },
      { id: 6, number: '301', type: 'double', ac: true, rate: 3000, status: 'maintenance', floor: '3' }
    ];
    setRooms(sampleRooms);

    // Sample guests data
    const sampleGuests = [
      { 
        id: 1, 
        token: 'TK001', 
        name: 'John Doe', 
        email: 'john@example.com',
        phone: '+1234567890',
        room: '102', 
        checkIn: '2024-01-20', 
        checkOut: '2024-01-25',
        duration: 5,
        advance: 5000,
        foodCharges: 2500,
        serviceCharges: 500,
        status: 'checked-in'
      },
      { 
        id: 2, 
        token: 'TK002', 
        name: 'Alice Smith', 
        email: 'alice@example.com',
        phone: '+0987654321',
        room: '202', 
        checkIn: '2024-01-22', 
        checkOut: '2024-01-24',
        duration: 2,
        advance: 3000,
        foodCharges: 1200,
        serviceCharges: 300,
        status: 'checked-in'
      }
    ];
    setGuests(sampleGuests);
  }, []);

  // Operations & Guest Service Functions
  const handleNewGuestChange = (e) => {
    setNewGuest({
      ...newGuest,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
    });
  };

  const assignRoom = () => {
    const availableRoom = rooms.find(room => 
      room.status === 'available' && 
      room.type === newGuest.roomType && 
      room.ac === newGuest.ac
    );

    if (!availableRoom) {
      alert('No suitable rooms available. Please try different criteria.');
      return;
    }

    const token = `TK${String(guests.length + 1).padStart(3, '0')}`;
    const guest = {
      id: guests.length + 1,
      token,
      ...newGuest,
      room: availableRoom.number,
      checkIn: new Date().toISOString().split('T')[0],
      status: 'checked-in',
      foodCharges: 0,
      serviceCharges: 0
    };

    setGuests([...guests, guest]);
    
    // Update room status
    setRooms(rooms.map(room => 
      room.number === availableRoom.number ? { ...room, status: 'occupied' } : room
    ));

    alert(`Room ${availableRoom.number} assigned successfully! Token: ${token}`);
    
    // Reset form
    setNewGuest({
      name: '',
      email: '',
      phone: '',
      idProof: '',
      roomType: 'single',
      ac: true,
      checkInDate: '',
      checkOutDate: '',
      duration: 1,
      advancePaid: 0,
      guests: 1
    });
  };

  const calculateBill = (guest) => {
    const room = rooms.find(r => r.number === guest.room);
    const roomCharges = room.rate * guest.duration;
    const totalCharges = roomCharges + (guest.foodCharges || 0) + (guest.serviceCharges || 0);
    const balance = totalCharges - guest.advance;

    return {
      guest: guest.name,
      room: guest.room,
      duration: guest.duration,
      roomCharges,
      foodCharges: guest.foodCharges || 0,
      serviceCharges: guest.serviceCharges || 0,
      advance: guest.advance,
      total: totalCharges,
      balance: balance > 0 ? balance : 0,
      refund: balance < 0 ? Math.abs(balance) : 0
    };
  };

  const handleCheckout = (guestId) => {
    const guest = guests.find(g => g.id === guestId);
    const bill = calculateBill(guest);
    setCurrentBill(bill);
    setShowCheckout(true);
  };

  const confirmCheckout = () => {
    // Free up the room
    setRooms(rooms.map(room => 
      room.number === currentBill.room ? { ...room, status: 'available' } : room
    ));
    
    // Remove guest
    setGuests(guests.filter(g => g.room !== currentBill.room));
    setShowCheckout(false);
    alert('Checkout completed successfully! Bill printed.');
  };

  const addCharges = (guestId, type, amount) => {
    setGuests(guests.map(guest => 
      guest.id === guestId 
        ? { 
            ...guest, 
            [type === 'food' ? 'foodCharges' : 'serviceCharges']: 
            (guest[type === 'food' ? 'foodCharges' : 'serviceCharges'] || 0) + amount 
          }
        : guest
    ));
    alert(`${type.charAt(0).toUpperCase() + type.slice(1)} charges added: ₹${amount}`);
  };

  const updateRoomStatus = (roomNumber, status) => {
    setRooms(rooms.map(room => 
      room.number === roomNumber ? { ...room, status } : room
    ));
    alert(`Room ${roomNumber} status updated to ${status}`);
  };

  const getRoomStatistics = () => {
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(room => room.status === 'occupied').length;
    const availableRooms = rooms.filter(room => room.status === 'available').length;
    
    return {
      totalRooms,
      occupiedRooms,
      availableRooms,
      occupancyRate: Math.round((occupiedRooms / totalRooms) * 100)
    };
  };

  const roomStats = getRoomStatistics();

  return (
    <div className="receptionist-dashboard">
      {/* Header */}
      <header className="receptionist-header">
        <div className="header-content">
          <div className="header-info">
            <h1>Receptionist Dashboard</h1>
            <p>Welcome, {user?.name}</p>
          </div>
          <div className="header-stats">
            <div className="stat">
              <span className="stat-value">{roomStats.occupiedRooms}</span>
              <span className="stat-label">Occupied</span>
            </div>
            <div className="stat">
              <span className="stat-value">{roomStats.availableRooms}</span>
              <span className="stat-label">Available</span>
            </div>
            <div className="stat">
              <span className="stat-value">{guests.length}</span>
              <span className="stat-label">Guests</span>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn-logout" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="receptionist-nav">
        <button 
          className={`nav-tab ${activeTab === 'checkin' ? 'active' : ''}`}
          onClick={() => setActiveTab('checkin')}
        >
          🏨 Check-in
        </button>
        <button 
          className={`nav-tab ${activeTab === 'guests' ? 'active' : ''}`}
          onClick={() => setActiveTab('guests')}
        >
          👥 Current Guests
        </button>
        <button 
          className={`nav-tab ${activeTab === 'rooms' ? 'active' : ''}`}
          onClick={() => setActiveTab('rooms')}
        >
          🛏️ Room Management
        </button>
        <button 
          className={`nav-tab ${activeTab === 'billing' ? 'active' : ''}`}
          onClick={() => setActiveTab('billing')}
        >
          💰 Billing
        </button>
      </nav>

      {/* Main Content */}
      <main className="receptionist-content">
        {/* Check-in Tab */}
        {activeTab === 'checkin' && (
          <div className="tab-content">
            <section className="checkin-section">
              <h2>Guest Check-in</h2>
              
              <div className="checkin-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={newGuest.name}
                      onChange={handleNewGuestChange}
                      placeholder="Enter guest name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="email"
                      value={newGuest.email}
                      onChange={handleNewGuestChange}
                      placeholder="Enter email"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={newGuest.phone}
                      onChange={handleNewGuestChange}
                      placeholder="Enter phone number"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>ID Proof Number</label>
                    <input
                      type="text"
                      name="idProof"
                      value={newGuest.idProof}
                      onChange={handleNewGuestChange}
                      placeholder="Enter ID proof number"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Room Type</label>
                    <select name="roomType" value={newGuest.roomType} onChange={handleNewGuestChange}>
                      <option value="single">Single Bed</option>
                      <option value="double">Double Bed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>AC / Non-AC</label>
                    <select name="ac" value={newGuest.ac} onChange={handleNewGuestChange}>
                      <option value={true}>AC Room</option>
                      <option value={false}>Non-AC Room</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Number of Guests</label>
                    <input
                      type="number"
                      name="guests"
                      min="1"
                      max="4"
                      value={newGuest.guests}
                      onChange={handleNewGuestChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Check-in Date</label>
                    <input
                      type="date"
                      name="checkInDate"
                      value={newGuest.checkInDate}
                      onChange={handleNewGuestChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Check-out Date</label>
                    <input
                      type="date"
                      name="checkOutDate"
                      value={newGuest.checkOutDate}
                      onChange={handleNewGuestChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Duration (nights)</label>
                    <input
                      type="number"
                      name="duration"
                      min="1"
                      value={newGuest.duration}
                      onChange={handleNewGuestChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Advance Paid (₹)</label>
                  <input
                    type="number"
                    name="advancePaid"
                    value={newGuest.advancePaid}
                    onChange={handleNewGuestChange}
                    placeholder="Enter advance amount"
                  />
                </div>

                <button onClick={assignRoom} className="btn-primary btn-large">
                  Assign Room & Check-in
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Current Guests Tab */}
        {activeTab === 'guests' && (
          <div className="tab-content">
            <section className="guests-section">
              <h2>Current Guests ({guests.length})</h2>
              
              <div className="guests-grid">
                {guests.map(guest => (
                  <div key={guest.id} className="guest-card">
                    <div className="guest-header">
                      <h3>{guest.name}</h3>
                      <span className="token">{guest.token}</span>
                    </div>
                    <div className="guest-info">
                      <p><strong>Room:</strong> {guest.room}</p>
                      <p><strong>Phone:</strong> {guest.phone}</p>
                      <p><strong>Check-in:</strong> {guest.checkIn}</p>
                      <p><strong>Check-out:</strong> {guest.checkOut}</p>
                      <p><strong>Duration:</strong> {guest.duration} nights</p>
                    </div>
                    <div className="guest-charges">
                      <p>Food Charges: ₹{guest.foodCharges || 0}</p>
                      <p>Service Charges: ₹{guest.serviceCharges || 0}</p>
                    </div>
                    <div className="guest-actions">
                      <button 
                        onClick={() => {
                          const amount = parseFloat(prompt('Enter food charges amount:'));
                          if (amount) addCharges(guest.id, 'food', amount);
                        }}
                        className="btn-outline"
                      >
                        Add Food
                      </button>
                      <button 
                        onClick={() => {
                          const amount = parseFloat(prompt('Enter service charges amount:'));
                          if (amount) addCharges(guest.id, 'service', amount);
                        }}
                        className="btn-outline"
                      >
                        Add Service
                      </button>
                      <button 
                        onClick={() => handleCheckout(guest.id)}
                        className="btn-primary"
                      >
                        Check-out
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Room Management Tab */}
        {activeTab === 'rooms' && (
          <div className="tab-content">
            <section className="rooms-section">
              <h2>Real-time Room Management</h2>
              
              <div className="rooms-overview">
                <div className="overview-stats">
                  <div className="overview-stat">
                    <span className="stat-number">{roomStats.totalRooms}</span>
                    <span className="stat-label">Total Rooms</span>
                  </div>
                  <div className="overview-stat available">
                    <span className="stat-number">{roomStats.availableRooms}</span>
                    <span className="stat-label">Available</span>
                  </div>
                  <div className="overview-stat occupied">
                    <span className="stat-number">{roomStats.occupiedRooms}</span>
                    <span className="stat-label">Occupied</span>
                  </div>
                  <div className="overview-stat maintenance">
                    <span className="stat-number">
                      {rooms.filter(r => r.status === 'maintenance').length}
                    </span>
                    <span className="stat-label">Maintenance</span>
                  </div>
                </div>
              </div>

              <div className="rooms-grid">
                {rooms.map(room => (
                  <div key={room.id} className={`room-card ${room.status}`}>
                    <div className="room-header">
                      <h3>Room {room.number}</h3>
                      <span className={`status ${room.status}`}>{room.status}</span>
                    </div>
                    <div className="room-info">
                      <p>{room.type} {room.ac ? 'AC' : 'Non-AC'}</p>
                      <p className="room-rate">₹{room.rate}/night</p>
                      <p>Floor {room.floor}</p>
                    </div>
                    <div className="room-actions">
                      <select 
                        value={room.status}
                        onChange={(e) => updateRoomStatus(room.number, e.target.value)}
                        className="status-select"
                      >
                        <option value="available">Available</option>
                        <option value="occupied">Occupied</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="cleaning">Cleaning</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === 'billing' && (
          <div className="tab-content">
            <section className="billing-section">
              <h2>Guest Billing</h2>
              
              <div className="billing-actions">
                <div className="action-card">
                  <h3>Quick Bill Generation</h3>
                  <div className="action-buttons">
                    <button className="btn-primary">
                      Generate Daily Report
                    </button>
                    <button className="btn-secondary">
                      Print All Bills
                    </button>
                    <button className="btn-secondary">
                      View Payment History
                    </button>
                  </div>
                </div>
              </div>

              <div className="pending-bills">
                <h3>Active Guest Bills</h3>
                <div className="bills-list">
                  {guests.map(guest => {
                    const bill = calculateBill(guest);
                    return (
                      <div key={guest.id} className="bill-card">
                        <div className="bill-header">
                          <h4>{guest.name} - Room {guest.room}</h4>
                          <span className="token">{guest.token}</span>
                        </div>
                        <div className="bill-details">
                          <div className="bill-item">
                            <span>Room Charges ({guest.duration} nights):</span>
                            <span>₹{bill.roomCharges}</span>
                          </div>
                          <div className="bill-item">
                            <span>Food Charges:</span>
                            <span>₹{bill.foodCharges}</span>
                          </div>
                          <div className="bill-item">
                            <span>Service Charges:</span>
                            <span>₹{bill.serviceCharges}</span>
                          </div>
                          <div className="bill-item total">
                            <span>Total:</span>
                            <span>₹{bill.total}</span>
                          </div>
                          <div className="bill-item">
                            <span>Advance Paid:</span>
                            <span>₹{bill.advance}</span>
                          </div>
                          <div className="bill-item balance">
                            <span>Balance Payable:</span>
                            <span>₹{bill.balance}</span>
                          </div>
                        </div>
                        <div className="bill-actions">
                          <button 
                            onClick={() => handleCheckout(guest.id)}
                            className="btn-primary"
                          >
                            Process Check-out
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Checkout Modal */}
      {showCheckout && currentBill && (
        <div className="modal-overlay">
          <div className="checkout-modal">
            <h2>Checkout & Bill Generation</h2>
            <div className="bill-summary">
              <div className="bill-header">
                <h3>Final Bill - {currentBill.guest}</h3>
                <p>Room {currentBill.room}</p>
              </div>
              <div className="bill-details">
                <div className="bill-item">
                  <span>Room Charges:</span>
                  <span>₹{currentBill.roomCharges}</span>
                </div>
                <div className="bill-item">
                  <span>Food Charges:</span>
                  <span>₹{currentBill.foodCharges}</span>
                </div>
                <div className="bill-item">
                  <span>Service Charges:</span>
                  <span>₹{currentBill.serviceCharges}</span>
                </div>
                <div className="bill-item total">
                  <span>Total Amount:</span>
                  <span>₹{currentBill.total}</span>
                </div>
                <div className="bill-item">
                  <span>Advance Paid:</span>
                  <span>₹{currentBill.advance}</span>
                </div>
                {currentBill.balance > 0 && (
                  <div className="bill-item balance-due">
                    <span>Balance Payable:</span>
                    <span>₹{currentBill.balance}</span>
                  </div>
                )}
                {currentBill.refund > 0 && (
                  <div className="bill-item refund">
                    <span>Refund Amount:</span>
                    <span>₹{currentBill.refund}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-actions">
              <button onClick={confirmCheckout} className="btn-primary">
                Confirm Checkout & Print Bill
              </button>
              <button onClick={() => setShowCheckout(false)} className="btn-outline">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReceptionistDashboard;