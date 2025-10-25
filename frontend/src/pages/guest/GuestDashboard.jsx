import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './GuestDashboard.css';

const GuestDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [bookingData, setBookingData] = useState({
    roomType: 'single',
    ac: true,
    checkIn: '',
    checkOut: '',
    guests: 1,
    specialRequests: ''
  });
  const [currentStay, setCurrentStay] = useState(null);
  const [foodOrders, setFoodOrders] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [loyaltyPoints, setLoyaltyPoints] = useState(1250);

  // Sample menu items
  const menuItems = [
    { id: 1, name: 'Continental Breakfast', category: 'breakfast', price: 12.99, available: true },
    { id: 2, name: 'Club Sandwich', category: 'lunch', price: 15.99, available: true },
    { id: 3, name: 'Grilled Salmon', category: 'dinner', price: 24.99, available: true },
    { id: 4, name: 'Caesar Salad', category: 'lunch', price: 10.99, available: true },
    { id: 5, name: 'Chocolate Brownie', category: 'dessert', price: 8.99, available: true },
    { id: 6, name: 'Mineral Water', category: 'beverages', price: 3.99, available: true }
  ];

  // Service options
  const serviceOptions = [
    { id: 1, name: 'Housekeeping', icon: '🧹', description: 'Room cleaning service' },
    { id: 2, name: 'Room Service', icon: '🍽️', description: 'Food delivery to room' },
    { id: 3, name: 'Laundry', icon: '👕', description: 'Laundry and dry cleaning' },
    { id: 4, name: 'Wake-up Call', icon: '⏰', description: 'Morning wake-up call' },
    { id: 5, name: 'Taxi Service', icon: '🚕', description: 'Transportation booking' },
    { id: 6, name: 'Spa Booking', icon: '💆', description: 'Spa and wellness' }
  ];

  // Initialize sample data
  useEffect(() => {
    // Simulate current stay data
    const stayData = {
      id: 'STAY001',
      roomNumber: '304',
      roomType: 'Deluxe King',
      checkIn: '2024-01-20',
      checkOut: '2024-01-25',
      rate: 299,
      status: 'checked-in',
      bill: {
        roomCharges: 1495,
        foodCharges: 287.50,
        serviceCharges: 75,
        tax: 185.75,
        discount: user.discountRate ? (1495 * user.discountRate / 100) : 0,
        total: 0 // Calculated below
      }
    };

    stayData.bill.total = stayData.bill.roomCharges + stayData.bill.foodCharges + 
                         stayData.bill.serviceCharges + stayData.bill.tax - stayData.bill.discount;

    setCurrentStay(stayData);

    // Sample previous orders
    setFoodOrders([
      { id: 1, items: ['Continental Breakfast', 'Coffee'], total: 16.98, status: 'delivered', timestamp: '2024-01-21 08:30' },
      { id: 2, items: ['Club Sandwich', 'Mineral Water'], total: 19.98, status: 'delivered', timestamp: '2024-01-21 13:15' }
    ]);

    // Sample service requests
    setServiceRequests([
      { id: 1, service: 'Housekeeping', status: 'completed', timestamp: '2024-01-21 10:00' },
      { id: 2, service: 'Wake-up Call', status: 'scheduled', timestamp: '2024-01-22 07:00' }
    ]);
  }, [user]);

  // Pre-Check-in: Online Booking
  const handleBookingSubmit = (e) => {
    e.preventDefault();
    const bookingConfirmation = {
      id: `BK${Date.now()}`,
      ...bookingData,
      status: 'confirmed',
      totalAmount: calculateBookingAmount(bookingData),
      guestId: user.guestId
    };
    
    alert(`Booking confirmed! Reference: ${bookingConfirmation.id}\nTotal: $${bookingConfirmation.totalAmount}`);
    // In real app, send to backend
  };

  const calculateBookingAmount = (booking) => {
    const baseRates = {
      single: { ac: 150, nonAc: 100 },
      double: { ac: 220, nonAc: 160 }
    };
    
    const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));
    const rate = baseRates[booking.roomType][booking.ac ? 'ac' : 'nonAc'];
    return rate * nights;
  };

  // During Stay: Food Ordering
  const handleFoodOrder = (item) => {
    const newOrder = {
      id: Date.now(),
      item: item.name,
      price: item.price,
      status: 'preparing',
      timestamp: new Date().toLocaleString()
    };
    
    setFoodOrders(prev => [newOrder, ...prev]);
    alert(`Order placed: ${item.name} - $${item.price}`);
  };

  // During Stay: Service Requests
  const handleServiceRequest = (service) => {
    const newRequest = {
      id: Date.now(),
      service: service.name,
      icon: service.icon,
      status: 'pending',
      timestamp: new Date().toLocaleString()
    };
    
    setServiceRequests(prev => [newRequest, ...prev]);
    alert(`Service requested: ${service.name}`);
  };

  // Check-out: Express Digital Check-out
  const handleExpressCheckout = () => {
    if (window.confirm('Are you sure you want to check out? Your final bill will be processed.')) {
      alert('Express check-out completed! Your receipt has been emailed.');
      setCurrentStay(null);
    }
  };

  // Loyalty Program
  const calculateTier = (points) => {
    if (points >= 2000) return { name: 'Platinum', discount: 15, color: '#e5e4e2' };
    if (points >= 1000) return { name: 'Gold', discount: 10, color: '#ffd700' };
    return { name: 'Silver', discount: 5, color: '#c0c0c0' };
  };

  const loyaltyTier = calculateTier(loyaltyPoints);

  return (
    <div className="guest-dashboard">
      {/* Header */}
      <header className="guest-header">
        <div className="header-content">
          <div className="welcome-section">
            <h1>Welcome back, {user.name}!</h1>
            <p>We're delighted to have you with us</p>
          </div>
          <div className="guest-info">
            <div className="guest-badge">
              <span className="guest-id">{user.guestId}</span>
              {user.isFrequentGuest && (
                <span className="frequent-guest-badge">Frequent Guest</span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="dashboard-nav">
        <button 
          className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          🏠 Dashboard
        </button>
        <button 
          className={`nav-tab ${activeTab === 'booking' ? 'active' : ''}`}
          onClick={() => setActiveTab('booking')}
        >
          📅 Book Stay
        </button>
        <button 
          className={`nav-tab ${activeTab === 'services' ? 'active' : ''}`}
          onClick={() => setActiveTab('services')}
        >
          🛎️ Services
        </button>
        <button 
          className={`nav-tab ${activeTab === 'loyalty' ? 'active' : ''}`}
          onClick={() => setActiveTab('loyalty')}
        >
          ⭐ Loyalty
        </button>
      </nav>

      {/* Main Content */}
      <main className="dashboard-content">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="tab-content">
            {/* Current Stay Overview */}
            {currentStay ? (
              <section className="current-stay-section">
                <div className="section-header">
                  <h2>Current Stay</h2>
                  <span className="stay-status active">Active</span>
                </div>
                <div className="stay-overview">
                  <div className="stay-card">
                    <div className="room-info">
                      <h3>Room {currentStay.roomNumber}</h3>
                      <p>{currentStay.roomType}</p>
                      <div className="stay-dates">
                        <span>Check-in: {currentStay.checkIn}</span>
                        <span>Check-out: {currentStay.checkOut}</span>
                      </div>
                    </div>
                    <div className="stay-actions">
                      <button className="btn-primary" onClick={handleExpressCheckout}>
                        Express Check-out
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Bill View */}
                <div className="bill-section">
                  <h3>Live Bill Summary</h3>
                  <div className="bill-card">
                    <div className="bill-item">
                      <span>Room Charges (5 nights)</span>
                      <span>${currentStay.bill.roomCharges}</span>
                    </div>
                    <div className="bill-item">
                      <span>Food & Beverages</span>
                      <span>${currentStay.bill.foodCharges}</span>
                    </div>
                    <div className="bill-item">
                      <span>Service Charges</span>
                      <span>${currentStay.bill.serviceCharges}</span>
                    </div>
                    <div className="bill-item">
                      <span>Taxes</span>
                      <span>${currentStay.bill.tax}</span>
                    </div>
                    {user.isFrequentGuest && (
                      <div className="bill-item discount">
                        <span>Frequent Guest Discount ({user.discountRate}%)</span>
                        <span>-${currentStay.bill.discount}</span>
                      </div>
                    )}
                    <div className="bill-total">
                      <span>Total Amount</span>
                      <span>${currentStay.bill.total}</span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="quick-actions">
                  <h3>Quick Actions</h3>
                  <div className="action-grid">
                    <button 
                      className="action-card"
                      onClick={() => setActiveTab('services')}
                    >
                      <span className="action-icon">🍽️</span>
                      <span>Order Food</span>
                    </button>
                    <button 
                      className="action-card"
                      onClick={() => setActiveTab('services')}
                    >
                      <span className="action-icon">🧹</span>
                      <span>Request Service</span>
                    </button>
                    <button 
                      className="action-card"
                      onClick={handleExpressCheckout}
                    >
                      <span className="action-icon">🚪</span>
                      <span>Express Check-out</span>
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <section className="no-stay-section">
                <div className="empty-state">
                  <h2>No Active Stay</h2>
                  <p>Book your next stay with us and enjoy our premium services</p>
                  <button 
                    className="btn-primary"
                    onClick={() => setActiveTab('booking')}
                  >
                    Book Now
                  </button>
                </div>
              </section>
            )}
          </div>
        )}

        {/* Booking Tab */}
        {activeTab === 'booking' && (
          <div className="tab-content">
            <section className="booking-section">
              <h2>Book Your Stay</h2>
              <form onSubmit={handleBookingSubmit} className="booking-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Room Type</label>
                    <select 
                      value={bookingData.roomType}
                      onChange={(e) => setBookingData({...bookingData, roomType: e.target.value})}
                    >
                      <option value="single">Single Bed</option>
                      <option value="double">Double Bed</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>AC / Non-AC</label>
                    <select 
                      value={bookingData.ac}
                      onChange={(e) => setBookingData({...bookingData, ac: e.target.value === 'true'})}
                    >
                      <option value={true}>AC</option>
                      <option value={false}>Non-AC</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Check-in Date</label>
                    <input 
                      type="date" 
                      value={bookingData.checkIn}
                      onChange={(e) => setBookingData({...bookingData, checkIn: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Check-out Date</label>
                    <input 
                      type="date" 
                      value={bookingData.checkOut}
                      onChange={(e) => setBookingData({...bookingData, checkOut: e.target.value})}
                      required 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Number of Guests</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="4"
                    value={bookingData.guests}
                    onChange={(e) => setBookingData({...bookingData, guests: parseInt(e.target.value)})}
                  />
                </div>

                <div className="form-group">
                  <label>Special Requests</label>
                  <textarea 
                    value={bookingData.specialRequests}
                    onChange={(e) => setBookingData({...bookingData, specialRequests: e.target.value})}
                    placeholder="Any special requirements or preferences..."
                    rows="4"
                  />
                </div>

                <div className="booking-summary">
                  <h4>Booking Summary</h4>
                  <div className="summary-details">
                    <p>Estimated Total: <strong>${calculateBookingAmount(bookingData)}</strong></p>
                    {user.isFrequentGuest && (
                      <p className="discount-note">
                        Your {user.discountRate}% frequent guest discount will be applied at check-out
                      </p>
                    )}
                  </div>
                </div>

                <button type="submit" className="btn-primary btn-large">
                  Confirm Booking
                </button>
              </form>
            </section>
          </div>
        )}

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="tab-content">
            {/* Food Ordering Section */}
            <section className="food-ordering-section">
              <h2>In-Room Dining</h2>
              <div className="menu-categories">
                <button className="category-btn active">All</button>
                <button className="category-btn">Breakfast</button>
                <button className="category-btn">Lunch</button>
                <button className="category-btn">Dinner</button>
                <button className="category-btn">Beverages</button>
              </div>
              
              <div className="menu-grid">
                {menuItems.map(item => (
                  <div key={item.id} className="menu-item">
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p className="item-category">{item.category}</p>
                      <p className="item-price">${item.price}</p>
                    </div>
                    <button 
                      className="btn-order"
                      onClick={() => handleFoodOrder(item)}
                    >
                      Order Now
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Service Requests Section */}
            <section className="services-section">
              <h2>Hotel Services</h2>
              <div className="services-grid">
                {serviceOptions.map(service => (
                  <div 
                    key={service.id} 
                    className="service-card"
                    onClick={() => handleServiceRequest(service)}
                  >
                    <div className="service-icon">{service.icon}</div>
                    <h4>{service.name}</h4>
                    <p>{service.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Recent Activity */}
            <section className="activity-section">
              <div className="activity-column">
                <h3>Recent Orders</h3>
                {foodOrders.length > 0 ? (
                  foodOrders.map(order => (
                    <div key={order.id} className="activity-item">
                      <div className="activity-info">
                        <strong>{order.items.join(', ')}</strong>
                        <span>${order.total}</span>
                      </div>
                      <div className="activity-meta">
                        <span className={`status ${order.status}`}>{order.status}</span>
                        <span>{order.timestamp}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-activity">No recent orders</p>
                )}
              </div>

              <div className="activity-column">
                <h3>Service Requests</h3>
                {serviceRequests.length > 0 ? (
                  serviceRequests.map(request => (
                    <div key={request.id} className="activity-item">
                      <div className="activity-info">
                        <strong>{request.service}</strong>
                        <span>{request.icon}</span>
                      </div>
                      <div className="activity-meta">
                        <span className={`status ${request.status}`}>{request.status}</span>
                        <span>{request.timestamp}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-activity">No service requests</p>
                )}
              </div>
            </section>
          </div>
        )}

        {/* Loyalty Tab */}
        {activeTab === 'loyalty' && (
          <div className="tab-content">
            <section className="loyalty-section">
              <div className="loyalty-header">
                <div className="tier-card">
                  <div className="tier-badge" style={{backgroundColor: loyaltyTier.color}}>
                    {loyaltyTier.name}
                  </div>
                  <h2>Loyalty Program</h2>
                  <p>Enjoy exclusive benefits and rewards</p>
                </div>
                
                <div className="points-display">
                  <div className="points-count">
                    <span className="points-number">{loyaltyPoints}</span>
                    <span className="points-label">Points</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{width: `${(loyaltyPoints / 2000) * 100}%`}}
                    ></div>
                  </div>
                  <p>{2000 - loyaltyPoints} points to Platinum tier</p>
                </div>
              </div>

              <div className="benefits-grid">
                <div className="benefit-card">
                  <div className="benefit-icon">🎁</div>
                  <h4>Welcome Gift</h4>
                  <p>Complimentary gift on arrival</p>
                </div>
                <div className="benefit-card">
                  <div className="benefit-icon">🕒</div>
                  <h4>Early Check-in</h4>
                  <p>Priority room availability</p>
                </div>
                <div className="benefit-card">
                  <div className="benefit-icon">📧</div>
                  <h4>Exclusive Offers</h4>
                  <p>Special rates and packages</p>
                </div>
                <div className="benefit-card">
                  <div className="benefit-icon">💎</div>
                  <h4>Room Upgrade</h4>
                  <p>Priority upgrade when available</p>
                </div>
              </div>

              {user.isFrequentGuest ? (
                <div className="frequent-guest-benefits">
                  <h3>Your Frequent Guest Benefits</h3>
                  <ul>
                    <li>✅ {user.discountRate}% discount on all stays</li>
                    <li>✅ Free room upgrade (subject to availability)</li>
                    <li>✅ Late check-out until 2 PM</li>
                    <li>✅ Complimentary breakfast</li>
                    <li>✅ Priority booking during peak seasons</li>
                  </ul>
                </div>
              ) : (
                <div className="become-frequent">
                  <h3>Become a Frequent Guest</h3>
                  <p>Stay 5 times to unlock exclusive benefits and discounts</p>
                  <div className="progress-steps">
                    <div className="step completed">1 Stay</div>
                    <div className="step">2 Stays</div>
                    <div className="step">3 Stays</div>
                    <div className="step">4 Stays</div>
                    <div className="step">5 Stays</div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default GuestDashboard;