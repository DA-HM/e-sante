'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { User, LoginDto, RegisterDto } from '@e-sante/shared';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginDto) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const isAuthenticated = !!user;

  // Vérifier l'authentification au chargement
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData.user);
      }
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'authentification:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginDto) => {
    try {
      setIsLoading(true);

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Erreur de connexion');
      }

      setUser(data.user);
      
      toast.success('Connexion réussie', {
        description: 'Bienvenue sur E-Santé Niger',
      });

      // Redirection selon le rôle
      switch (data.user.role) {
        case 'PATIENT':
          router.push('/dashboard/patient');
          break;
        case 'MEDICIN':
          router.push('/dashboard/medecin');
          break;
        case 'PHARMACIEN':
          router.push('/dashboard/pharmacien');
          break;
        case 'LABORANTIN':
          router.push('/dashboard/laborantin');
          break;
        case 'ADMIN_CENTRE':
          router.push('/dashboard/admin-centre');
          break;
        case 'SUPER_ADMIN':
          router.push('/dashboard/super-admin');
          break;
        default:
          router.push('/dashboard');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur de connexion';
      toast.error('Erreur de connexion', {
        description: message,
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterDto) => {
    try {
      setIsLoading(true);

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        credentials: 'include',
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error?.message || 'Erreur d\'inscription');
      }

      setUser(responseData.user);
      
      toast.success('Inscription réussie', {
        description: 'Votre compte a été créé avec succès',
      });

      router.push('/dashboard');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erreur d\'inscription';
      toast.error('Erreur d\'inscription', {
        description: message,
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });

      setUser(null);
      
      toast.success('Déconnexion réussie', {
        description: 'À bientôt sur E-Santé Niger',
      });

      router.push('/auth/login');
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      // Même en cas d'erreur, on déconnecte localement
      setUser(null);
      router.push('/auth/login');
    }
  };

  const refreshUser = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData.user);
      }
    } catch (error) {
      console.error('Erreur lors du rafraîchissement de l\'utilisateur:', error);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
