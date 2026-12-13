import { useState, type ReactNode } from 'react';
import { api } from '../api/client';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('token'),
  );

  async function login(email: string, password: string) {
    const { data } = await api.post<{ accessToken: string }>('/auth/login', {
      email,
      password,
    });
    localStorage.setItem('token', data.accessToken);
    setToken(data.accessToken);
  }

  async function register(name: string, email: string, password: string) {
    await api.post('/auth/register', { name, email, password });
    await login(email, password);
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}