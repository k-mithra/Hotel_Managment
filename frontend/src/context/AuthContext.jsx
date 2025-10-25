import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Enhanced test users with guest-specific data
  const testUsers = {
    'admin@hotel.com': { 
      password: 'admin123', 
      role: 'admin', 
      name: 'Hotel Admin',
      id: 'ADM001'
    },
    'reception@hotel.com': { 
      password: 'reception123', 
      role: 'receptionist', 
      name: 'Reception Staff',
      id: 'REC001'
    },
    'guest@test.com': { 
      password: 'guest123', 
      role: 'guest', 
      name: 'John Doe',
      id: 'GST001',
      isFrequentGuest: true,
      guestId: 'FREQ001',
      discountRate: 10
    },
    'newguest@test.com': { 
      password: 'guest123', 
      role: 'guest', 
      name: 'Alice Smith',
      id: 'GST002',
      isFrequentGuest: false,
      guestId: 'REG002',
      discountRate: 0
    }
  };

  useEffect(() => {
    // Simulate checking for saved user (like in localStorage)
    const checkAuthStatus = () => {
      try {
        // For testing: COMMENT OUT THE NEXT LINE TO SEE LOGIN PAGE
        // const savedUser = localStorage.getItem('hotelUser');
        const savedUser = null; // Force no user for testing
        
        if (savedUser) {
          const userData = JSON.parse(savedUser);
          // Verify the user still exists in our test users
          if (testUsers[userData.email]) {
            setUser(userData);
          } else {
            localStorage.removeItem('hotelUser');
          }
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        localStorage.removeItem('hotelUser');
      } finally {
        // Simulate async operation completion
        setTimeout(() => {
          setLoading(false);
        }, 500);
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (credentials) => {
    // Add a small delay to simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const userData = testUsers[credentials.email];
    
    if (userData && userData.password === credentials.password) {
      const user = {
        email: credentials.email,
        role: userData.role,
        name: userData.name,
        id: userData.id,
        token: Math.random().toString(36).substr(2),
        ...(userData.role === 'guest' && {
          isFrequentGuest: userData.isFrequentGuest,
          guestId: userData.guestId,
          discountRate: userData.discountRate
        })
      };
      
      setUser(user);
      localStorage.setItem('hotelUser', JSON.stringify(user));
      return user;
    }
    throw new Error('Invalid credentials');
  };

  const register = async (userData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate unique guest ID for new guests
    const guestId = userData.role === 'guest' ? 
      `REG${String(Object.keys(testUsers).length + 1).padStart(3, '0')}` : null;
    
    const newUser = {
      email: userData.email,
      role: userData.role,
      name: userData.name,
      id: `USR${String(Object.keys(testUsers).length + 1).padStart(3, '0')}`,
      token: Math.random().toString(36).substr(2),
      ...(userData.role === 'guest' && {
        isFrequentGuest: false,
        guestId: guestId,
        discountRate: 0
      })
    };
    
    // Add to test users (in real app, this would be API call)
    testUsers[userData.email] = {
      password: userData.password,
      ...newUser
    };
    
    setUser(newUser);
    localStorage.setItem('hotelUser', JSON.stringify(newUser));
    return newUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hotelUser');
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};