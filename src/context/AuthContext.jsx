import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginApi } from '../api/auth.api';
import { clearAllChats } from '../components/chat/chatStorage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const roles = JSON.parse(localStorage.getItem('roles') || '[]');
    const full_name = localStorage.getItem('full_name');
    const email = localStorage.getItem('email');

    if (token) {
      setUser({
        isAuthenticated: true,
        token,
        roles,
        full_name,
        email,
      });
    }

    setLoading(false);
  }, []);

  const login = async (username, password) => {
    setLoading(true);

    try {
      const data = await loginApi(username, password);

      localStorage.setItem('authToken', data.access_token);
      localStorage.setItem('refreshToken', data.refresh_token);
      localStorage.setItem('roles', JSON.stringify(data.roles || []));
      localStorage.setItem('full_name', data.full_name || '');
      localStorage.setItem('email', data.email || '');

      setUser({
        isAuthenticated: true,
        token: data.access_token,
        roles: data.roles || [],
        full_name: data.full_name,
        email: data.email,
      });

      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);

    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('roles');
    localStorage.removeItem('full_name');
    localStorage.removeItem('email');

    clearAllChats();

    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);