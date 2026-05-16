import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

// ── Demo users (works without backend) ──────────────────────
const DEMO_USERS = {
  warden:     { id: 1, username: 'warden',     role: 'warden',     first_name: 'Dr. Rajesh',  last_name: 'Kumar' },
  supervisor: { id: 2, username: 'supervisor', role: 'supervisor', first_name: 'Mr. Suresh',  last_name: 'Babu'  },
  student001: { id: 3, username: 'student001', role: 'student',    first_name: 'Arjun',       last_name: 'Ravi'  },
};
const DEMO_PASSWORDS = { warden: 'warden123', supervisor: 'super123', student001: 'student123' };

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(() => {
    try { return JSON.parse(localStorage.getItem('hostel_user')); } catch { return null; }
  });
  const [token, setToken]   = useState(() => localStorage.getItem('access_token') || null);
  const [loading, setLoading] = useState(false);

  const login = async (username, password) => {
    // 1️⃣ Try demo credentials first (always works offline)
    if (DEMO_USERS[username] && DEMO_PASSWORDS[username] === password) {
      const u = DEMO_USERS[username];
      localStorage.setItem('hostel_user', JSON.stringify(u));
      localStorage.setItem('access_token', 'demo-token-' + u.role);
      setUser(u);
      setToken('demo-token-' + u.role);
      return u.role;
    }

    // 2️⃣ Try real backend if available
    try {
      const res = await api.post('/auth/login/', { username, password });
      const { access, refresh } = res.data;
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);

      // decode without jwt-decode library
      const payload = JSON.parse(atob(access.split('.')[1]));
      const u = { id: payload.user_id, username: payload.username, role: payload.role, first_name: payload.full_name || username };
      localStorage.setItem('hostel_user', JSON.stringify(u));
      setToken(access);
      setUser(u);
      return u.role;
    } catch (err) {
      // If backend not available and not a demo user, show error
      if (!DEMO_USERS[username]) throw new Error('Invalid credentials');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('hostel_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
