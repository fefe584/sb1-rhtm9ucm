import { useState, useEffect } from 'react';
import { Route } from '../types';

const ROUTES_STORAGE_KEY = 'jpl_user_routes';
const PUBLISHED_ROUTES_STORAGE_KEY = 'jpl_published_routes';

interface UseRoutesReturn {
  routes: Route[];
  publishedRoutes: Route[];
  addRoute: (route: Omit<Route, 'id' | 'createdAt'>) => void;
  publishRoute: (routeId: string) => boolean;
  editRoute: (routeId: string) => void;
  deleteRoute: (routeId: string) => void;
  setRoutes: React.Dispatch<React.SetStateAction<Route[]>>;
  setPublishedRoutes: React.Dispatch<React.SetStateAction<Route[]>>;
}

export const useRoutes = (userId: string): UseRoutesReturn => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [publishedRoutes, setPublishedRoutes] = useState<Route[]>([]);

  // Charger les itinéraires depuis le localStorage au démarrage
  useEffect(() => {
    try {
      // Charger les itinéraires utilisateur
      const savedRoutes = localStorage.getItem(ROUTES_STORAGE_KEY);
      if (savedRoutes) {
        const parsedRoutes = JSON.parse(savedRoutes).map((route: any) => ({
          ...route,
          createdAt: new Date(route.createdAt)
        }));
        setRoutes(parsedRoutes);
      }

      // Charger les itinéraires publiés
      const savedPublishedRoutes = localStorage.getItem(PUBLISHED_ROUTES_STORAGE_KEY);
      if (savedPublishedRoutes) {
        const parsedPublishedRoutes = JSON.parse(savedPublishedRoutes).map((route: any) => ({
          ...route,
          createdAt: new Date(route.createdAt)
        }));
        setPublishedRoutes(parsedPublishedRoutes);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des itinéraires:', error);
    }
  }, []);

  // Sauvegarder les itinéraires utilisateur dans le localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ROUTES_STORAGE_KEY, JSON.stringify(routes));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des itinéraires utilisateur:', error);
    }
  }, [routes]);

  // Sauvegarder les itinéraires publiés dans le localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PUBLISHED_ROUTES_STORAGE_KEY, JSON.stringify(publishedRoutes));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des itinéraires publiés:', error);
    }
  }, [publishedRoutes]);

  const addRoute = (routeData: Omit<Route, 'id' | 'createdAt'>) => {
    const newRoute: Route = {
      ...routeData,
      id: `route_${Date.now()}`,
      userId,
      createdAt: new Date(),
      isPublic: false,
    };

    setRoutes(prev => [...prev, newRoute]);
  };

  const publishRoute = (routeId: string): boolean => {
    const routeToPublish = routes.find(route => route.id === routeId);
    if (!routeToPublish) {
      return false;
    }

    // Vérifier si déjà publié
    if (publishedRoutes.find(r => r.id === routeId)) {
      return false;
    }

    // Créer la version publiée
    const publishedRoute = { ...routeToPublish, isPublic: true };

    // Ajouter aux routes publiées
    setPublishedRoutes(prev => [...prev, publishedRoute]);

    // Mettre à jour la route dans la liste principale
    setRoutes(prev => prev.map(route => 
      route.id === routeId ? publishedRoute : route
    ));

    return true;
  };

  const editRoute = (routeId: string) => {
    // TODO: Implémenter la modification
    console.log('Modifier itinéraire:', routeId);
  };

  const deleteRoute = (routeId: string) => {
    // Supprimer de la liste utilisateur
    setRoutes(prev => prev.filter(route => route.id !== routeId));
    
    // Supprimer aussi de la liste publiée si présent
    setPublishedRoutes(prev => prev.filter(route => route.id !== routeId));
  };

  return {
    routes,
    publishedRoutes,
    addRoute,
    publishRoute,
    editRoute,
    deleteRoute,
    setRoutes,
    setPublishedRoutes
  };
};