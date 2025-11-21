import React, { createContext, useState, useContext, useEffect } from 'react';
import { isAuthenticated, logout } from '../services/auth';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fonction pour charger le profil utilisateur depuis le backend
  const loadUserProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      if (response.data.success) {
        setUser(response.data.data.user);
      }
    } catch (error) {
      console.error('Erreur chargement profil:', error);
      // Si l'erreur est 401, déconnecter l'utilisateur
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    // Vérifier si l'utilisateur est authentifié au chargement
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (token && isAuthenticated()) {
        await loadUserProfile();
      }
      setLoading(false);
    };

    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    setUser(null);
    logout();
  };

  const value = {
    user,
    setUser,
    loading,
    logout: handleLogout,
    isAuthenticated: isAuthenticated(),
    loadUserProfile, // Exposer pour pouvoir recharger le profil après login
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
