import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem('wbs_token'));
  const [loading, setLoading] = useState(true); // true saat pertama load

  /* ── Restore session saat app pertama dibuka ── */
  useEffect(() => {
    const restore = async () => {
      const savedToken = localStorage.getItem('wbs_token');
      if (!savedToken) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await authApi.me();
        setUser(data.data);
      } catch {
        // Token expired atau invalid
        localStorage.removeItem('wbs_token');
        localStorage.removeItem('wbs_user');
        setToken(null);
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await authApi.login(email, password);
    const { token: t, user: u } = data.data;

    localStorage.setItem('wbs_token', t);
    localStorage.setItem('wbs_user',  JSON.stringify(u));
    setToken(t);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Tetap logout meski request gagal
    } finally {
      localStorage.removeItem('wbs_token');
      localStorage.removeItem('wbs_user');
      setToken(null);
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((updatedFields) => {
    setUser((prev) => {
      const merged = { ...prev, ...updatedFields };
      localStorage.setItem('wbs_user', JSON.stringify(merged));
      return merged;
    });
  }, []);

  const isSuperAdmin = user?.role === 'superadmin';
  const isAdmin      = user?.role === 'admin' || isSuperAdmin;
  const isLoggedIn   = !!token && !!user;

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      isLoggedIn, isSuperAdmin, isAdmin,
      login, logout, updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
};
