import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'receptionist'
  });
  const { login } = useAuth();

  const testCredentials = {
    admin: { email: 'admin@hotel.com', password: 'admin123' },
    receptionist: { email: 'reception@hotel.com', password: 'reception123' },
    guest: { email: 'guest@test.com', password: 'guest123' }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(formData);
    } catch (error) {
      alert('Login failed: ' + error.message);
    }
  };

  const fillTestCredentials = (role) => {
    setFormData({
      email: testCredentials[role].email,
      password: testCredentials[role].password,
      role: role
    });
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h2>Hotel Automation System</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Role:</label>
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="admin">Admin</option>
              <option value="receptionist">Receptionist</option>
              <option value="guest">Guest</option>
            </select>
          </div>

          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="login-btn">Login</button>
        </form>

        <div className="test-credentials">
          <h4>Test Credentials:</h4>
          <button onClick={() => fillTestCredentials('admin')}>Admin Test</button>
          <button onClick={() => fillTestCredentials('receptionist')}>Receptionist Test</button>
          <button onClick={() => fillTestCredentials('guest')}>Guest Test</button>
        </div>
      </div>
    </div>
  );
};

export default Login;