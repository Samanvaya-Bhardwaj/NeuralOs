import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';

const isDev = process.env.NODE_ENV !== 'production';
const API_URL = process.env.REACT_APP_API_URL || (isDev ? 'http://localhost:5000' : '');
const devLoginEnabled = !!process.env.REACT_APP_DEV_SEED_SECRET && isDev;
const devLoginPayload = {
  email: process.env.REACT_APP_DEV_EMAIL || 'dev@neuralos.local',
  name: process.env.REACT_APP_DEV_NAME || 'Dev User',
  password: process.env.REACT_APP_DEV_PASSWORD || 'DevPass123!',
  key: process.env.REACT_APP_DEV_SEED_SECRET,
};

const parseJsonSafe = async (response) => {
  const text = await response.text();
  try {
    return { data: JSON.parse(text), raw: text };
  } catch (err) {
    return { data: null, raw: text };
  }
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const devLoginAttemptedRef = useRef(false);

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const userData = localStorage.getItem('userData');
        if (token && userData) {
          setUser(JSON.parse(userData));
          return;
        }

        // Auto-seed a verified dev user in development when enabled
        if (!token && devLoginEnabled && !devLoginAttemptedRef.current) {
          devLoginAttemptedRef.current = true;
          try {
            const response = await fetch(`${API_URL}/api/auth/dev-login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(devLoginPayload),
            });

            const { data, raw } = await parseJsonSafe(response);
            if (response.ok && data?.token && data?.user) {
              localStorage.setItem('authToken', data.token);
              localStorage.setItem('userData', JSON.stringify(data.user));
              setUser(data.user);
              return;
            }
            console.warn('Dev login skipped:', data?.message || raw || 'Unknown dev login issue');
          } catch (devErr) {
            console.warn('Dev login error:', devErr.message);
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  // Register with email/password
  const register = useCallback(async (email, password, name) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      // Send verification email (backend endpoint)
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      });

      const { data, raw } = await parseJsonSafe(response);
      if (!response.ok) {
        throw new Error((data && data.message) || raw || 'Registration failed');
      }
      // User created but not verified yet
      localStorage.setItem('pendingEmail', email);
      return { success: true, message: 'Check your email to verify account' };
    } catch (err) {
      setAuthError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Verify email with OTP/token
  const verifyEmail = useCallback(async (email, code) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const response = await fetch(`${API_URL}/api/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const { data, raw } = await parseJsonSafe(response);
      if (!response.ok) {
        throw new Error((data && data.message) || raw || 'Verification failed');
      }
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('userData', JSON.stringify(data.user));
      localStorage.removeItem('pendingEmail');
      setUser(data.user);
      return { success: true };
    } catch (err) {
      setAuthError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Login with email/password
  const login = useCallback(async (email, password) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const { data, raw } = await parseJsonSafe(response);
      if (!response.ok) {
        throw new Error((data && data.message) || raw || 'Login failed');
      }
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('userData', JSON.stringify(data.user));
      setUser(data.user);
      return { success: true };
    } catch (err) {
      setAuthError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Login with Auth0
  const loginWithAuth0 = useCallback(async () => {
    try {
      // This will be implemented via @auth0/auth0-react
      // Auth0 redirect will happen through the Auth0Provider
      console.log('Redirecting to Auth0...');
    } catch (err) {
      setAuthError(err.message);
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    try {
      // Optional: Call backend logout endpoint
      await fetch(`${API_URL}/api/auth/logout`, { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      localStorage.removeItem('pendingEmail');
      setUser(null);
    }
  }, []);

  const value = {
    user,
    isLoading,
    authError,
    register,
    verifyEmail,
    login,
    loginWithAuth0,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
