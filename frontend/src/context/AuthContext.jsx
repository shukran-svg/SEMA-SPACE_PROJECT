import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/accounts/csrf/');
        if (res.data?.csrfToken) localStorage.setItem('csrftoken', res.data.csrfToken);
      } catch (e) { }
      const stored = sessionStorage.getItem('semaspace_user');
      if (stored) {
        try { setUser(JSON.parse(stored)); } catch (e) { sessionStorage.removeItem('semaspace_user'); }
      }
      setLoading(false);
    })();
  }, []);

  const login = async (username, password) => {
    const form = new URLSearchParams();
    form.append('username', username);
    form.append('password', password);
    const res = await api.post('/accounts/login/', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    const u = { username: res.data.username, role: res.data.role };
    setUser(u);
    sessionStorage.setItem('semaspace_user', JSON.stringify(u));
    return u;
  };

  const register = async (username, password1, password2, role) => {
    const form = new URLSearchParams();
    form.append('username', username);
    form.append('password1', password1);
    form.append('password2', password2);
    form.append('role', role);
    const res = await api.post('/accounts/register/', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    const u = { username: res.data.username, role: res.data.role };
    setUser(u);
    sessionStorage.setItem('semaspace_user', JSON.stringify(u));
    return u;
  };

  const logout = async () => {
    try { await api.post('/accounts/logout/'); } catch (e) { }
    setUser(null);
    sessionStorage.removeItem('semaspace_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }