import React, { createContext, useState } from 'react';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext({
  user: null,
  token: null,
  login: () => {},
  logout: () => {},
});

const parseUserFromToken = (jwtToken) => {
  if (!jwtToken) return null;
  try {
    const decoded = jwtDecode(jwtToken);
    return {
      id: decoded.userId,
      name: decoded.name || 'Fullstack Tester',
      email: decoded.email || decoded.sub,
      role: decoded.role || 'FACULTY',
    };
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('jwt');
    if (stored && parseUserFromToken(stored)) {
      return stored;
    }
    if (stored) {
      localStorage.removeItem('jwt');
      localStorage.removeItem('refreshToken');
    }
    return null;
  });

  const [user, setUser] = useState(() => parseUserFromToken(localStorage.getItem('jwt')));

  const login = (newToken, newRefreshToken) => {
    localStorage.setItem('jwt', newToken);
    if (newRefreshToken) {
      localStorage.setItem('refreshToken', newRefreshToken);
    }
    setToken(newToken);
    const parsed = parseUserFromToken(newToken);
    if (parsed) {
      setUser(parsed);
    } else {
      console.error('Invalid token on login');
    }
  };

  const logout = () => {
    localStorage.removeItem('jwt');
    localStorage.removeItem('refreshToken');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
