import { useState, useEffect } from 'react';

interface GeolocationState {
  position: [number, number] | null;
  error: string | null;
  loading: boolean;
  enabled: boolean;
  manuallyDisabled: boolean;
  onLocationFound?: (position: [number, number]) => void;
}

export const useGeolocation = (onLocationFound?: (position: [number, number]) => void) => {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    loading: true,
    enabled: true,
    manuallyDisabled: false,
    onLocationFound,
  });

  // Activer automatiquement la géolocalisation au démarrage seulement si pas désactivée manuellement
  useEffect(() => {
    if (!state.manuallyDisabled) {
      enableGeolocation();
    }
  }, []);

  const enableGeolocation = () => {
    if (!navigator.geolocation) {
      setState(prev => ({ ...prev, error: 'Géolocalisation non prise en charge' }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, enabled: true }));

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const newPosition: [number, number] = [position.coords.latitude, position.coords.longitude];
        setState(prev => ({
          ...prev,
          position: newPosition,
          error: null,
          loading: false,
        }));
        
        // Appeler le callback si fourni
        if (onLocationFound) {
          onLocationFound(newPosition);
        }
      },
      (error) => {
        setState(prev => ({
          ...prev,
          error: `Erreur de géolocalisation : ${error.message}`,
          loading: false,
          enabled: false,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  };

  const disableGeolocation = () => {
    setState(prev => ({
      ...prev,
      enabled: false,
      position: null,
      manuallyDisabled: true,
    }));
  };

  const toggleGeolocation = () => {
    if (state.enabled) {
      disableGeolocation();
    } else {
      setState(prev => ({ ...prev, manuallyDisabled: false }));
      enableGeolocation();
    }
  };

  return {
    ...state,
    enableGeolocation,
    disableGeolocation,
    toggleGeolocation,
  };
};