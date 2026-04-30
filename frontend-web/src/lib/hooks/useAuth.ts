import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api, User, AuthResponse, LoginCredentials, RegisterData } from '../api';

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => Promise<void>;
  refreshToken: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Charger l'utilisateur au démarrage
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      getCurrentUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  const getCurrentUser = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.getCurrentUser();
      setUser(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'utilisateur:', error);
      localStorage.removeItem('token');
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);
      const response = await api.login(credentials);
      
      // Sauvegarder le token
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      // Mettre à jour l'utilisateur
      setUser(response.data.user);
      
      // Rediriger vers le dashboard
      router.push('/dashboard');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors de la connexion';
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const register = useCallback(async (data: RegisterData) => {
    try {
      setIsLoading(true);
      const response = await api.register(data);
      
      // Sauvegarder le token
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      // Mettre à jour l'utilisateur
      setUser(response.data.user);
      
      // Rediriger vers le dashboard
      router.push('/dashboard');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors de l\'inscription';
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const logout = useCallback(() => {
    try {
      // Appeler l'API de logout (asynchrone, non bloquant)
      api.logout().catch(console.error);
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      // Nettoyer le stockage local
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      
      // Réinitialiser l'état
      setUser(null);
      
      // Rediriger vers la page de login
      router.push('/login');
    }
  }, [router]);

  const updateUser = useCallback(async (userData: Partial<User>) => {
    try {
      setIsLoading(true);
      const response = await api.updateUser(user.id!, userData);
      setUser(response.data);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors de la mise à jour';
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('Pas de refresh token disponible');
      }

      const response = await api.refreshToken(refreshToken);
      
      // Mettre à jour les tokens
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      
      // Mettre à jour l'utilisateur
      setUser(response.data.user);
    } catch (error) {
      console.error('Erreur lors du rafraîchissement du token:', error);
      logout();
    }
  }, [logout]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateUser,
    refreshToken,
  };
}
