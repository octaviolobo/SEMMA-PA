import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Usuario } from '../types';
import { mockUsuarios } from '../data/mockData';

interface AuthContextType {
  user: Usuario | null;
  isAuthenticated: boolean;
  login: (email: string, senha: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('semma_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { localStorage.removeItem('semma_user'); }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, senha: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 600));
    const usuario = mockUsuarios.find(u => u.email === email && u.senha === senha && u.ativo);
    if (!usuario) return false;
    setUser(usuario);
    localStorage.setItem('semma_user', JSON.stringify(usuario));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('semma_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
