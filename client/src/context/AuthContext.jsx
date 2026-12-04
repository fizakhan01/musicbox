import { createContext, useContext, useEffect, useState } from 'react';
import { api, saveTokens, clearTokens, hasToken } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(hasToken());

  useEffect(() => {
    if (!hasToken()) return;
    api('/auth/me').then((d) => setUser(d.user)).catch(() => clearTokens()).finally(() => setLoading(false));
  }, []);

  const authenticate = async (path, body) => {
    const data = await api(path, { method: 'POST', body });
    saveTokens(data);
    setUser(data.user);
  };
  const login = (email, password) => authenticate('/auth/login', { email, password });
  const register = (name, email, password) => authenticate('/auth/register', { name, email, password });
  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* token may already be expired */ }
    clearTokens();
    setUser(null);
  };

  const isLiked = (id) => !!user?.likedTracks.includes(id);
  const toggleLike = async (id) => {
    const { liked } = await api(`/library/likes/${id}`, { method: 'POST' });
    setUser((u) => ({ ...u, likedTracks: liked ? [...u.likedTracks, id] : u.likedTracks.filter((x) => x !== id) }));
    return liked;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isLiked, toggleLike }}>
      {children}
    </AuthContext.Provider>
  );
}
