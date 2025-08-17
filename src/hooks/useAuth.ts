import { useState, useEffect } from 'react';
import { User } from '../types';

const REMEMBER_ME_KEY = 'jpl_remember_me';
const USER_DATA_KEY = 'jpl_user_data';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuth = (): AuthState => {
  const [user, setUser] = useState<User | null>(null);

  // Charger l'utilisateur sauvegardé au démarrage
  useEffect(() => {
    const savedRememberMe = localStorage.getItem(REMEMBER_ME_KEY);
    const savedUserData = localStorage.getItem(USER_DATA_KEY);
    
    if (savedRememberMe === 'true' && savedUserData) {
      try {
        const userData = JSON.parse(savedUserData);
        setUser(userData);
      } catch (error) {
        console.error('Erreur lors du chargement des données utilisateur:', error);
        // Nettoyer les données corrompues
        localStorage.removeItem(REMEMBER_ME_KEY);
        localStorage.removeItem(USER_DATA_KEY);
      }
    }
  }, []);

  // Vérifier si l'utilisateur est admin (basé sur l'email pour la démo)
  const isAdmin = user?.email === 'admin@jpl.com';

  const login = async (email: string, password: string, rememberMe: boolean = false): Promise<void> => {
      // Vérification spéciale pour l'admin
      if (email === 'admin@jpl.com' && password !== 'jpl123_123') {
        throw new Error('Mot de passe administrateur incorrect');
      }
      
      const mockUser: User = {
        id: `user_${Date.now()}`,
        email,
        name: email.split('@')[0], // Utiliser la partie avant @ comme nom
      };

      setUser(mockUser);
      
      // Sauvegarder les données si "Se souvenir de moi" est coché
      if (rememberMe) {
        localStorage.setItem(REMEMBER_ME_KEY, 'true');
        localStorage.setItem(USER_DATA_KEY, JSON.stringify(mockUser));
      } else {
        // Supprimer les données sauvegardées si l'option n'est pas cochée
        localStorage.removeItem(REMEMBER_ME_KEY);
        localStorage.removeItem(USER_DATA_KEY);
      }
  };

  const register = async (name: string, email: string, password: string): Promise<void> => {
      const mockUser: User = {
        id: `user_${Date.now()}`,
        email,
        name,
      };

      setUser(mockUser);
  };

  const logout = (): void => {
    setUser(null);
    // Supprimer les données de connexion automatique
    localStorage.removeItem(REMEMBER_ME_KEY);
    localStorage.removeItem(USER_DATA_KEY);
  };

  return {
    user,
    isAuthenticated: !!user,
    isAdmin,
    login,
    register,
    logout,
  };
};