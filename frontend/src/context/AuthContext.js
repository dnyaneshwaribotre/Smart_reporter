import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('swachhata_user');
    const token = localStorage.getItem('swachhata_token');
    if (stored && token) {
      setUser(JSON.parse(stored));
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = useCallback((userData, accessToken, refreshToken) => {
    setUser(userData);
    localStorage.setItem('swachhata_user', JSON.stringify(userData));
    localStorage.setItem('swachhata_token', accessToken);
    localStorage.setItem('swachhata_refresh', refreshToken);
    api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('swachhata_user');
    localStorage.removeItem('swachhata_token');
    localStorage.removeItem('swachhata_refresh');
    delete api.defaults.headers.common['Authorization'];
  }, []);

  const updateUser = useCallback((updatedData) => {
    const updated = { ...user, ...updatedData };
    setUser(updated);
    localStorage.setItem('swachhata_user', JSON.stringify(updated));
  }, [user]);

  const isAdmin = user?.role === 'admin' || user?.role === 'authority';
  const isCitizen = user?.role === 'citizen';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAdmin, isCitizen }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
