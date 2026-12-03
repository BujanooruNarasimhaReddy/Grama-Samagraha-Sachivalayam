import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const STAFF_ROLES = [
  'Super Admin',
  'District Administrator',
  'Mandal Administrator',
  'Village Secretary',
  'Digital Assistant',
  'Village Revenue Officer',
  'Agriculture Assistant',
  'ANM / Health Assistant',
  'Panchayat Secretary',
  'Village Volunteers',
  'Health Workers',
  'Other Government Staff'
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gss_user') || 'null');
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('gss_token') || '');
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('gss_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('gss_token');
        localStorage.removeItem('gss_user');
        setToken('');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const setSession = (newToken, newUser) => {
    localStorage.setItem('gss_token', newToken);
    localStorage.setItem('gss_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (_) {}
    localStorage.removeItem('gss_token');
    localStorage.removeItem('gss_user');
    setToken('');
    setUser(null);
  };

  const isStaff = Boolean(user && STAFF_ROLES.includes(user.role));
  const isAdmin = Boolean(user && ['Super Admin', 'District Administrator', 'Mandal Administrator'].includes(user.role));

  return (
    <AuthContext.Provider value={{ user, token, loading, setSession, logout, isStaff, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
