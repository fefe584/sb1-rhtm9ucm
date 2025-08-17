import { useState, useEffect } from 'react';

interface CompassState {
  heading: number;
  accuracy: number | null;
  supported: boolean;
  permission: 'granted' | 'denied' | 'prompt' | 'unknown';
}

export const useCompass = () => {
  const [compass, setCompass] = useState<CompassState>({
    heading: 0,
    accuracy: null,
    supported: false,
    permission: 'unknown'
  });

  const requestPermission = async () => {
    if ('DeviceOrientationEvent' in window) {
      // Pour iOS 13+ qui nécessite une permission explicite
      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        try {
          const permission = await (DeviceOrientationEvent as any).requestPermission();
          setCompass(prev => ({ ...prev, permission }));
          return permission === 'granted';
        } catch (error) {
          setCompass(prev => ({ ...prev, permission: 'denied' }));
          return false;
        }
      } else {
        // Pour les autres navigateurs
        setCompass(prev => ({ ...prev, permission: 'granted' }));
        return true;
      }
    }
    return false;
  };

  const startCompass = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      let heading = 0;
      
      if (event.webkitCompassHeading !== undefined) {
        // iOS Safari
        heading = event.webkitCompassHeading;
      } else if (event.alpha !== null) {
        // Android Chrome et autres
        heading = 360 - event.alpha;
      }

      setCompass(prev => ({
        ...prev,
        heading: Math.round(heading),
        accuracy: event.webkitCompassAccuracy || null,
        supported: true
      }));
    };

    window.addEventListener('deviceorientation', handleOrientation);
    
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  };

  useEffect(() => {
    // Vérifier la prise en charge
    if ('DeviceOrientationEvent' in window) {
      setCompass(prev => ({ ...prev, supported: true }));
    }
  }, []);

  return {
    ...compass,
    startCompass,
    requestPermission
  };
};