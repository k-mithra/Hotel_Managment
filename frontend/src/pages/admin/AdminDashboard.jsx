import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [rooms, setRooms] = useState([]);
  const [occupancyData, setOccupancyData] = useState([]);
  const [financialData, setFinancialData] = useState({});
  const [pricingConfig, setPricingConfig] = useState({
    singleAc: 2000,
    singleNonAc: 1500,
    doubleAc: 3000,
    doubleNonAc: 2200,
    seasonalMultiplier: 1.2
  });

  // Initialize sample data
  useEffect(() => {
    // Sample rooms data
    const sampleRooms = [
      { id: 1, number: '101', type: 'single', ac: true, baseRate: 2000, currentRate: 2000, status: 'available', floor: '1' },
      { id: 2, number: '102', type: 'double', ac: true, baseRate: 3000, currentRate: 3000, status: 'occupied', floor: '1' },
      { id: 3, number: '103', type: 'single', ac: false, baseRate: 1500, currentRate: 1500, status: 'available', floor: '1' },
      { id: 4, number: '201', type: 'double', ac: false, baseRate: 2200, currentRate: 2200, status: 'maintenance', floor: '2' },
      { id: 5, number: '202', type: 'single', ac: true, baseRate: 2000, currentRate: 2000, status: 'available', floor: '2' },
      { id: 6, number: '301', type: 'double', ac: true, baseRate: 3000, currentRate: 3000, status: 'occupied', floor: '3' }
    ];
    setRooms(sampleRooms);

    // Sample occupancy data
    const sampleOccupancy = [
      { month: 'January', occupancy: 65, revenue: 1250000 },
      { month: 'February', occupancy: 70, revenue: 1350000 },
      { month: 'March', occupancy: 80, revenue: 1550000 },
      { month: 'April', occupancy: 45, revenue: 850000 },
      { month: 'May', occupancy: 60, revenue: 1150000 },
      { month: 'June', occupancy: 85, revenue: 1650000 }
    ];
    setOccupancyData(sampleOccupancy);

    // Sample financial data
    setFinancialData({
      totalRevenue: 6800000,
      averageOccupancy: 67.5,
      totalBookings: 245,
      revenueGrowth: 12.5
    });
  }, []);

  // Strategy & Configuration Functions
  const updatePricing = (roomType, field, value) => {
    setPricingConfig(prev => ({
      ...prev,
      [field]: parseInt(value)
    }));
  };

  const applySeasonalPricing = (multiplier) => {
    setRooms(prevRooms => 
      prevRooms.map(room => ({
        ...room,
        currentRate: Math.round(room.baseRate * multiplier)
      }))
    );
    setPricingConfig(prev => ({
      ...prev,
      seasonalMultiplier: multiplier
    }));
  };

  const generateFinancialReport = () => {
    const report = {
      period: 'Last 6 Months',
      totalRevenue: financialData.totalRevenue,
      averageOccupancy: financialData.averageOccupancy,
      mostProfitableMonth: occupancyData.reduce((max, month) => 
        month.revenue > max.revenue ? month : max, occupancyData[0]
      ),
      revenueBreakdown: occupancyData
    };
    alert(`Financial Report Generated!\nTotal Revenue: ₹${report.totalRevenue.toLocaleString()}\nAverage Occupancy: ${report.averageOccupancy}%`);
    return report;
  };

  const getOccupancyStats = (month) => {
    const data = occupancyData.find(d => d.month.toLowerCase() === month.toLowerCase());
    return data || { occupancy: 0, revenue: 0 };
  };

  const calculateRoomStatistics = () => {
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(room => room.status === 'occupied').length;
    const availableRooms = rooms.filter(room => room.status === 'available').length;
    const maintenanceRooms = rooms.filter(room => room.status === 'maintenance').length;
    
    return {
      totalRooms,
      occupiedRooms,
      availableRooms,
      maintenanceRooms,
      occupancyRate: Math.round((occupiedRooms / totalRooms) * 100)
    };
  };

  const roomStats = calculateRoomStatistics();

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="header-content">
          <div className="header-info">
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {user?.name}</p>
          </div>
          <div className="header-actions">
            <button className="btn-logout" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="admin-nav">
        <button 
          className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button 
          className={`nav-tab ${activeTab === 'pricing' ? 'active' : ''}`}
          onClick={() => setActiveTab('pricing')}
        >
          💰 Pricing Strategy
        </button>
        <button 
          className={`nav-tab ${activeTab === 'occupancy' ? 'active' : ''}`}
          onClick={() => setActiveTab('occupancy')}
        >
          📈 Occupancy Reports
        </button>
        <button 
          className={`nav-tab ${activeTab === 'financial' ? 'active' : ''}`}
          onClick={() => setActiveTab('financial')}
        >
          💳 Financial Oversight
        </button>
        <button 
          className={`nav-tab ${activeTab === 'system' ? 'active' : ''}`}
          onClick={() => setActiveTab('system')}
        >
          ⚙️ System Management
        </button>
      </nav>

      {/* Main Content */}
      <main className="admin-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="tab-content">
            <div className="stats-grid">
              <div className="stat-card revenue">
                <div className="stat-icon">💰</div>
                <div className="stat-info">
                  <h3>Total Revenue</h3>
                  <p className="stat-value">₹{financialData.totalRevenue?.toLocaleString()}</p>
                  <p className="stat-growth">↑ {financialData.revenueGrowth}% growth</p>
                </div>
              </div>
              
              <div className="stat-card occupancy">
                <div className="stat-icon">🏨</div>
                <div className="stat-info">
                  <h3>Occupancy Rate</h3>
                  <p className="stat-value">{roomStats.occupancyRate}%</p>
                  <p className="stat-detail">{roomStats.occupiedRooms}/{roomStats.totalRooms} rooms occupied</p>
                </div>
              </div>
              
              <div className="stat-card bookings">
                <div className="stat-icon">📅</div>
                <div className="stat-info">
                  <h3>Total Bookings</h3>
                  <p className="stat-value">{financialData.totalBookings}</p>
                  <p className="stat-detail">This quarter</p>
                </div>
              </div>
              
              <div className="stat-card available">
                <div className="stat-icon">🛏️</div>
                <div className="stat-info">
                  <h3>Available Rooms</h3>
                  <p className="stat-value">{roomStats.availableRooms}</p>
                  <p className="stat-detail">{roomStats.maintenanceRooms} under maintenance</p>
                </div>
              </div>
            </div>

            <div className="overview-actions">
              <div className="action-card">
                <h3>Quick Actions</h3>
                <div className="action-buttons">
                  <button onClick={() => setActiveTab('pricing')} className="btn-primary">
                    Update Pricing
                  </button>
                  <button onClick={generateFinancialReport} className="btn-secondary">
                    Generate Report
                  </button>
                  <button onClick={() => setActiveTab('system')} className="btn-secondary">
                    Manage System
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pricing Strategy Tab */}
        {activeTab === 'pricing' && (
          <div className="tab-content">
            <section className="pricing-section">
              <h2>Room Pricing Strategy</h2>
              
              <div className="pricing-config">
                <div className="config-card">
                  <h3>Base Pricing</h3>
                  <div className="price-inputs">
                    <div className="price-group">
                      <label>Single AC Room</label>
                      <input
                        type="number"
                        value={pricingConfig.singleAc}
                        onChange={(e) => updatePricing('single', 'singleAc', e.target.value)}
                      />
                    </div>
                    <div className="price-group">
                      <label>Single Non-AC Room</label>
                      <input
                        type="number"
                        value={pricingConfig.singleNonAc}
                        onChange={(e) => updatePricing('single', 'singleNonAc', e.target.value)}
                      />
                    </div>
                    <div className="price-group">
                      <label>Double AC Room</label>
                      <input
                        type="number"
                        value={pricingConfig.doubleAc}
                        onChange={(e) => updatePricing('double', 'doubleAc', e.target.value)}
                      />
                    </div>
                    <div className="price-group">
                      <label>Double Non-AC Room</label>
                      <input
                        type="number"
                        value={pricingConfig.doubleNonAc}
                        onChange={(e) => updatePricing('double', 'doubleNonAc', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="config-card">
                  <h3>Seasonal Pricing</h3>
                  <div className="seasonal-controls">
                    <p>Current Multiplier: {pricingConfig.seasonalMultiplier}x</p>
                    <div className="multiplier-buttons">
                      <button onClick={() => applySeasonalPricing(1.0)} className="btn-outline">
                        Normal (1.0x)
                      </button>
                      <button onClick={() => applySeasonalPricing(1.2)} className="btn-outline">
                        Peak (1.2x)
                      </button>
                      <button onClick={() => applySeasonalPricing(1.5)} className="btn-outline">
                        High Season (1.5x)
                      </button>
                      <button onClick={() => applySeasonalPricing(0.8)} className="btn-outline">
                        Off-Season (0.8x)
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="current-rates">
                <h3>Current Room Rates</h3>
                <div className="rates-grid">
                  {rooms.map(room => (
                    <div key={room.id} className="rate-card">
                      <h4>Room {room.number}</h4>
                      <p>{room.type} {room.ac ? 'AC' : 'Non-AC'}</p>
                      <p className="rate-price">₹{room.currentRate}/night</p>
                      <span className={`status ${room.status}`}>{room.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Occupancy Reports Tab */}
        {activeTab === 'occupancy' && (
          <div className="tab-content">
            <section className="occupancy-section">
              <h2>Occupancy Analytics</h2>
              
              <div className="occupancy-stats">
                <div className="occupancy-card">
                  <h3>Monthly Occupancy Rates</h3>
                  <div className="occupancy-list">
                    {occupancyData.map((month, index) => (
                      <div key={index} className="occupancy-item">
                        <span className="month">{month.month}</span>
                        <div className="occupancy-bar">
                          <div 
                            className="occupancy-fill"
                            style={{ width: `${month.occupancy}%` }}
                          ></div>
                        </div>
                        <span className="occupancy-percent">{month.occupancy}%</span>
                        <span className="revenue">₹{month.revenue.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="insights-card">
                  <h3>Key Insights</h3>
                  <div className="insights-list">
                    <div className="insight-item">
                      <strong>Best Performing Month:</strong>
                      <span>June - 85% occupancy</span>
                    </div>
                    <div className="insight-item">
                      <strong>Lowest Occupancy:</strong>
                      <span>April - 45% occupancy</span>
                    </div>
                    <div className="insight-item">
                      <strong>Average Occupancy:</strong>
                      <span>{financialData.averageOccupancy}%</span>
                    </div>
                    <div className="insight-item">
                      <strong>Recommendation:</strong>
                      <span>Consider promotional offers for April</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Financial Oversight Tab */}
        {activeTab === 'financial' && (
          <div className="tab-content">
            <section className="financial-section">
              <h2>Financial Oversight</h2>
              
              <div className="financial-cards">
                <div className="financial-card">
                  <h3>Revenue Breakdown</h3>
                  <div className="revenue-chart">
                    {occupancyData.map((month, index) => (
                      <div key={index} className="revenue-item">
                        <span>{month.month}</span>
                        <div className="revenue-bar">
                          <div 
                            className="revenue-fill"
                            style={{ 
                              height: `${(month.revenue / 2000000) * 100}%`,
                              backgroundColor: month.revenue > 1500000 ? '#48bb78' : '#4299e1'
                            }}
                          ></div>
                        </div>
                        <span>₹{(month.revenue / 100000).toFixed(1)}L</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="financial-card">
                  <h3>Financial Actions</h3>
                  <div className="financial-actions">
                    <button onClick={generateFinancialReport} className="btn-primary">
                      Generate Quarterly Report
                    </button>
                    <button className="btn-secondary">
                      Export Financial Data
                    </button>
                    <button className="btn-secondary">
                      View Tax Reports
                    </button>
                    <button className="btn-secondary">
                      Audit Trail
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* System Management Tab */}
        {activeTab === 'system' && (
          <div className="tab-content">
            <section className="system-section">
              <h2>System Management</h2>
              
              <div className="system-cards">
                <div className="system-card">
                  <h3>Room Management</h3>
                  <div className="system-actions">
                    <button className="btn-primary">
                      Add New Room
                    </button>
                    <button className="btn-secondary">
                      Update Room Status
                    </button>
                    <button className="btn-secondary">
                      Room Maintenance
                    </button>
                  </div>
                </div>

                <div className="system-card">
                  <h3>Staff Management</h3>
                  <div className="system-actions">
                    <button className="btn-primary">
                      Manage Users
                    </button>
                    <button className="btn-secondary">
                      Role Permissions
                    </button>
                    <button className="btn-secondary">
                      Activity Logs
                    </button>
                  </div>
                </div>

                <div className="system-card">
                  <h3>System Settings</h3>
                  <div className="system-actions">
                    <button className="btn-primary">
                      Backup Data
                    </button>
                    <button className="btn-secondary">
                      System Health
                    </button>
                    <button className="btn-secondary">
                      API Configuration
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;