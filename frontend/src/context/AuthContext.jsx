import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { clearStoredToken, getStoredToken, storeToken } from '../utils/constants';
import { loginUser, registerUser } from '../services/authService';
import { getMyProfile } from '../services/userService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getStoredToken()));
  const skipNextEffectRef = useRef(false);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      setLoading(true);
      const profile = await getMyProfile();
      setUser(profile);
      return profile;
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 404) {
        logout();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (skipNextEffectRef.current) {
      skipNextEffectRef.current = false;
      return;
    }
    if (token) {
      refreshProfile();
    } else {
      setLoading(false);
    }
  }, [token, refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (credentials, rememberMe = true) => {
    clearStoredToken();
    setToken(null);
    setUser(null);
    const result = await loginUser(credentials);
    storeToken(result.token, rememberMe);
    skipNextEffectRef.current = true;
    setToken(result.token);
    const profile = await getMyProfile();
    setUser(profile);
    setLoading(false);
    return { ...result, user: profile };
  };

  const register = async (formData) => {
    return registerUser(formData);
  };

  const value = {
    token,
    user,
    setUser,
    loading,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'Admin',
    login,
    register,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
