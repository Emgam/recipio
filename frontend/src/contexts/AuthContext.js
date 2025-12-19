import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set up axios base URL and defaults
  useEffect(() => {
    // Set base URL for all axios requests
      axios.defaults.baseURL = 'http://localhost:8001';

    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Token ${token}`;
    }
  }, []);

const login = async (email, password) => {
  try {
    const response = await axios.post('/api/users/auth/login/', {
      email, // can be username OR email
      password,
    });



    const authUser = response.data.user;
    const token = response.data.token;

    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Token ${token}`;
    setUser(authUser);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error.response?.data?.non_field_errors?.[0] ||
        error.response?.data?.detail ||
        'Login failed',
    };
  }
};


  const register = async (userData) => {
    try {
      const response = await axios.post('/api/users/auth/register/', userData);
      
      const { user, token } = response.data;
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Token ${token}`;
      setUser(user);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data || { message: 'Registration failed' } 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Token ${token}`;
        const response = await axios.get('/api/users/auth/user/');
        setUser(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const value = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};