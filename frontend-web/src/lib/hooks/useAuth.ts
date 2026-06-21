"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getApi, User, AuthResponse, LoginCredentials, RegisterData } from '../api';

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

  // Use a client-side Api instance; getApi() is safe to call on client
  const api = typeof window !== 'undefined' ? getApi() : null;

  // Charger l'utilisateur au démarrage
  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    if (token) {
      getCurrentUser();
    } else {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getCurrentUser = useCallback(async () => {
    try {
      setIsLoading(true);
      if (!api) throw new Error('API client not available');
      const response = await api.getCurrentUser();
      setUser(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement de l'utilisateur:", error);
      try {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
        }
      } catch (e) {
        // ignore
      }
      router.push('/auth/login');
    } finally {
      setIsLoading(false);
    }
  }, [router, api]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      try {
        setIsLoading(true);
        if (!api) throw new Error('API client not available');
        const response = await api.login(credentials);

        // Sauvegarder le token
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('refreshToken', response.data.refreshToken);
        }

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
    },
    [router, api]
  );

  const register = useCallback(
    async (data: RegisterData) => {
      try {
        setIsLoading(true);
        if (!api) throw new Error('API client not available');
        const response = await api.register(data);

        // Sauvegarder le token
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('refreshToken', response.data.refreshToken);
        }

        // Mettre à jour l'utilisateur
        setUser(response.data.user);

        // Rediriger vers le dashboard
        router.push('/dashboard');
      } catch (error: any) {
        const message = error.response?.data?.message || "Erreur lors de l'inscription";
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [router, api]
  );

  const logout = useCallback(() => {
    try {
      // Appeler l'API de logout (asynchrone, non bloquant)
      if (api) api.logout().catch(console.error);
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
    } finally {
      // Nettoyer le stockage local
      try {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
        }
      } catch (e) {
        // ignore
      }

      // Réinitialiser l'état
      setUser(null);

      // Rediriger vers la page de login
      router.push('/auth/login');
    }
  }, [router, api]);

  const updateUser = useCallback(
    async (userData: Partial<User>) => {
      try {
        setIsLoading(true);
        if (!api || !user?.id) throw new Error('API client not available or user not loaded');
        const response = await api.updateUser(user.id!, userData);
        setUser(response.data);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erreur lors de la mise à jour';
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [user, api]
  );

  const refreshToken = useCallback(
    async () => {
      try {
        if (typeof window === 'undefined') return;
        const refresh = localStorage.getItem('refreshToken');
        if (!refresh) {
          throw new Error('Pas de refresh token disponible');
        }

        if (!api) throw new Error('API client not available');
        const response = await api.refreshToken(refresh);

        // Mettre à jour les tokens
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('refreshToken', response.data.refreshToken);

        // Mettre à jour l'utilisateur
        setUser(response.data.user);
      } catch (error) {
        console.error('Erreur lors du rafraîchissement du token:', error);
        logout();
      }
    },
    [logout, api]
  );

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
