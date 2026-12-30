import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('gadapa_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('gadapa_token'));
  const [checking, setChecking] = useState(Boolean(localStorage.getItem('gadapa_token')));

  useEffect(() => {
    if (!token) {
      setChecking(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('gadapa_user', JSON.stringify(res.data));
      })
      .catch(() => {
        logout();
      })
      .finally(() => setChecking(false));
  }, [token]);

  const loginSuccess = (authData) => {
    localStorage.setItem('gadapa_token', authData.token);
    localStorage.setItem('gadapa_user', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
  };

  const logout = () => {
    localStorage.removeItem('gadapa_token');
    localStorage.removeItem('gadapa_user');
    setToken(null);
    setUser(null);
  };

  const isAgentOrAdmin = user?.role === 'AGENT' || user?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, token, checking, loginSuccess, logout, isAgentOrAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
