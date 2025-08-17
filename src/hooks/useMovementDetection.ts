import { useState, useEffect, useRef } from 'react';

interface MovementState {
  isMoving: boolean;
  speed: number; // km/h
  lastPosition: [number, number] | null;
  lastUpdateTime: number;
}

export const useMovementDetection = (position: [number, number] | null) => {
  const [movement, setMovement] = useState<MovementState>({
    isMoving: false,
    speed: 0,
    lastPosition: null,
    lastUpdateTime: Date.now(),
  });

  const movementTimeoutRef = useRef<NodeJS.Timeout>();

  // Fonction pour calculer la distance entre deux points (formule de Haversine)
  const calculateDistance = (pos1: [number, number], pos2: [number, number]): number => {
    const [lat1, lon1] = pos1;
    const [lat2, lon2] = pos2;
    
    const R = 6371; // Rayon de la Terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance en km
  };

  useEffect(() => {
    if (!position) return;

    const currentTime = Date.now();
    
    if (movement.lastPosition) {
      const distance = calculateDistance(movement.lastPosition, position);
      const timeElapsed = (currentTime - movement.lastUpdateTime) / 1000; // en secondes
      
      if (timeElapsed > 0) {
        const speed = (distance / timeElapsed) * 3600; // Convertir en km/h
        
        // Considérer comme en mouvement si la vitesse > 1 km/h (environ 0.28 m/s)
        const isMoving = speed > 1;
        
        setMovement({
          isMoving,
          speed,
          lastPosition: position,
          lastUpdateTime: currentTime,
        });

        // Arrêter le mouvement après 3 secondes sans mise à jour
        if (movementTimeoutRef.current) {
          clearTimeout(movementTimeoutRef.current);
        }
        
        if (isMoving) {
          movementTimeoutRef.current = setTimeout(() => {
            setMovement(prev => ({ ...prev, isMoving: false, speed: 0 }));
          }, 3000);
        }
      }
    } else {
      // Première position
      setMovement(prev => ({
        ...prev,
        lastPosition: position,
        lastUpdateTime: currentTime,
      }));
    }

    return () => {
      if (movementTimeoutRef.current) {
        clearTimeout(movementTimeoutRef.current);
      }
    };
  }, [position]);

  return {
    isMoving: movement.isMoving,
    speed: movement.speed,
  };
};