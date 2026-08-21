import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('callpulse_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('callpulse_token');
      const storedUser = localStorage.getItem('callpulse_user');

      if (storedToken && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
          // Verify with backend
          const res = await authApi.getMe();
          setUser(res.data);
          localStorage.setItem('callpulse_user', JSON.stringify(res.data));
        } catch (err) {
          console.warn('Session expired or server restarted, re-authenticating default demo user');
          // Default to manager demo
          await login('manager@callpulse.ai', 'demo123');
        }
      } else {
        // Auto-login manager on first load for effortless demonstration
        try {
          await login('manager@callpulse.ai', 'demo123');
        } catch (e) {
          console.error('Initial login error', e);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authApi.login(email, password);
      const { access_token, user: userData } = res.data;
      setToken(access_token);
      setUser(userData);
      localStorage.setItem('callpulse_token', access_token);
      localStorage.setItem('callpulse_user', JSON.stringify(userData));
      return userData;
    } catch (err) {
      throw err;
    }
  };

  const register = async (userData) => {
    try {
      const res = await authApi.register(userData);
      const { access_token, user: newUser } = res.data;
      setToken(access_token);
      setUser(newUser);
      localStorage.setItem('callpulse_token', access_token);
      localStorage.setItem('callpulse_user', JSON.stringify(newUser));
      return newUser;
    } catch (err) {
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('callpulse_token');
    localStorage.removeItem('callpulse_user');
  };

  const switchRole = async (targetRole) => {
    setIsLoading(true);
    try {
      if (targetRole === 'MANAGER') {
        await login('manager@callpulse.ai', 'demo123');
      } else if (targetRole === 'SALESPERSON_PRIYA') {
        await login('sales@callpulse.ai', 'demo123');
      } else if (targetRole === 'SALESPERSON_RAVI') {
        await login('ravi@callpulse.ai', 'demo123');
      } else {
        await login('sales@callpulse.ai', 'demo123');
      }
    } catch (err) {
      console.error('Failed to switch role', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || 'MANAGER',
        isManager: user?.role === 'MANAGER',
        isSalesperson: user?.role === 'SALESPERSON',
        isAuthenticated: !!token,
        isLoading,
        login,
        register,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
