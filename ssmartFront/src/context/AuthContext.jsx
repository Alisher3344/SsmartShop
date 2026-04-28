import { createContext, useContext, useEffect, useState } from 'react';
import { authApi, clearToken, getToken, setToken } from '../api/client';

const AuthContext = createContext();

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

// Frontend "username" -> backend email mapping (faqat super admin)
const USERNAME_TO_EMAIL = {
  superadmin: 'superadmin@ssmart.uz',
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sahifa yuklanganda — token bo'lsa, /me chaqirib joriy userni olamiz
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    authApi.me()
      .then(setUser)
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const email = USERNAME_TO_EMAIL[username] || username;
    try {
      const res = await authApi.login(email, password);
      setToken(res.access_token);
      setUser(res.user);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message || "Login yoki parol noto'g'ri" };
    }
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  const isSuperAdmin = user?.role === 'superadmin';
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  return (
    <AuthContext.Provider value={{
      user: user ? { ...user, name: user.full_name || user.email } : null,
      login,
      logout,
      isAdmin,
      isSuperAdmin,
      loading,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
