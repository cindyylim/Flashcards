import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, setUnauthorizedHandler } from './api.ts';
import { jwtDecode } from 'jwt-decode';

interface AuthContextType {
  user: string | null;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  // Set up unauthorized handler for apiRequest
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, []);

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode<{ sub: string; exp: number }>(token);
        
        // Check if token is expired
        const currentTime = Date.now() / 1000; // Convert to seconds
        if (decoded.exp && decoded.exp < currentTime) {
          // Token is expired, log out
          logout();
          return;
        }
        
        setUser(decoded.sub!);
        localStorage.setItem('token', token);
      } catch (error) {
        // Invalid token, log out
        logout();
      }
    } else {
      setUser(null);
      localStorage.removeItem('token');
    }
  }, [token]);

  const login = async (username: string, password: string) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(res.accessToken);
  };

  const register = async (username: string, password: string) => {
    await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    // After registration, automatically log in
    await login(username, password);
  };


  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
} 