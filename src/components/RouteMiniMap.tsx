import React, { useEffect, useRef } from 'react';

interface RouteMiniMapProps {
  coordinates: [number, number][];
  name: string;
  photo?: string;
}

const RouteMiniMap: React.FC<RouteMiniMapProps> = ({ coordinates, name, photo }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const initTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (mapRef.current && coordinates.length > 1 && !mapInstanceRef.current) {
      // Charger Leaflet si pas déjà fait
      if (!(window as any).L) {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => {
          // Délai pour s'assurer que Leaflet est complètement chargé
          initTimeoutRef.current = setTimeout(() => {
            initMap();
          }, 100);
        };
        document.head.appendChild(script);
      } else {
        // Délai pour éviter les conflits de rendu
        initTimeoutRef.current = setTimeout(() => {
          initMap();
        }, 50);
      }
    }

    function initMap() {
      try {
        const L = (window as any).L;
        if (!L || !mapRef.current) return;

        // Calculer les limites du tracé
        const bounds = L.latLngBounds(coordinates);
        
        // Créer la mini-carte
        mapInstanceRef.current = L.map(mapRef.current, {
          zoomControl: false,
          attributionControl: false,
          dragging: false,
          touchZoom: false,
          doubleClickZoom: false,
          scrollWheelZoom: false,
          boxZoom: false,
          keyboard: false,
          tap: false
        });

        // Ajouter la couche de tuiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '',
          maxZoom: 18
        }).addTo(mapInstanceRef.current);

        // Ajouter le tracé
        const polyline = L.polyline(coordinates, {
          color: '#3b82f6',
          weight: 3,
          opacity: 0.8
        }).addTo(mapInstanceRef.current);

        // Ajouter les marqueurs de début et fin
        const startIcon = L.divIcon({
          html: '<div style="font-size: 20px; text-align: center; text-shadow: 1px 1px 2px rgba(0,0,0,0.8);">🚩</div>',
          className: 'poi-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const endIcon = L.divIcon({
          html: '<div style="font-size: 20px; text-align: center; text-shadow: 1px 1px 2px rgba(0,0,0,0.8);">🏁</div>',
          className: 'poi-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        L.marker(coordinates[0], { icon: startIcon }).addTo(mapInstanceRef.current);
        L.marker(coordinates[coordinates.length - 1], { icon: endIcon }).addTo(mapInstanceRef.current);

        // Ajuster la vue pour montrer tout le tracé
        mapInstanceRef.current.fitBounds(bounds, { padding: [10, 10] });

      } catch (error) {
        console.warn('Erreur lors de l\'initialisation de la mini-carte:', error);
      }
    }

    return () => {
      // Nettoyer le timeout
      if (initTimeoutRef.current) {
        clearTimeout(initTimeoutRef.current);
        initTimeoutRef.current = null;
      }
      
      // Nettoyer la carte
      if (mapInstanceRef.current) {
        try {
          // Supprimer tous les layers et événements
          mapInstanceRef.current.eachLayer((layer: any) => {
            mapInstanceRef.current.removeLayer(layer);
          });
          mapInstanceRef.current.off();
          mapInstanceRef.current.remove();
        } catch (error) {
          console.warn('Erreur lors du nettoyage de la mini-carte:', error);
        }
        mapInstanceRef.current = null;
      }
    };
  }, [coordinates, name]);

  if (coordinates.length < 2) {
    return (
      <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
        <span className="text-gray-500 text-sm">Pas de tracé disponible</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-32 rounded-lg overflow-hidden border border-gray-200">
      {/* Photo en arrière-plan si disponible */}
      {photo && (
        <div className="absolute inset-0 z-0">
          <img
            src={photo}
            alt={name}
            className="w-full h-full object-cover opacity-30"
          />
        </div>
      )}
      
      {/* Mini-carte */}
      <div 
        ref={mapRef} 
        className="w-full h-full relative z-10"
        style={{ background: photo ? 'transparent' : '#f8f9fa' }}
      />
      
      {/* Overlay avec le nom */}
      <div className="absolute bottom-2 left-2 right-2 z-20">
        <div className="bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
          <span className="font-medium">{name}</span>
        </div>
      </div>
    </div>
  );
};

export default RouteMiniMap;