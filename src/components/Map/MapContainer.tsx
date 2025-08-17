import React, { useEffect, useRef } from 'react';
import { MapLayer, POI, Route } from '../../types';

interface MapProps {
  center: [number, number];
  zoom: number;
  layer: MapLayer;
  routes: Route[];
  pois: POI[];
  userPosition?: [number, number] | null;
  userHeading?: number;
  isUserMoving?: boolean;
  publishedRoutes?: Route[];
  trackingData?: {
    isTracking: boolean;
    coordinates: [number, number][];
  };
  importedRoute?: {
    coordinates: [number, number][];
    name: string;
    distance: number;
  } | null;
  previewRoute?: Route | null;
  onPOIClick?: (poi: POI) => void;
  onMapClick?: (latlng: { lat: number; lng: number }) => void;
}

const Map: React.FC<MapProps> = ({ 
  center, 
  zoom, 
  layer, 
  routes, 
  pois, 
  userPosition,
  userHeading = 0,
  isUserMoving = false,
  publishedRoutes = [],
  trackingData,
  previewRoute,
  importedRoute,
  onPOIClick,
  onMapClick 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const currentTileLayerRef = useRef<any>(null);
  const userMarkerRef = useRef<any>(null);
  const poiMarkersRef = useRef<any[]>([]);
  const routeLayersRef = useRef<any[]>([]);
  const publishedRouteMarkersRef = useRef<any[]>([]);
  const trackingLayerRef = useRef<any>(null);
  const importedRouteLayerRef = useRef<any>(null);
  const previewRouteLayerRef = useRef<any>(null);
  const previewRouteMarkersRef = useRef<any[]>([]);
  const leafletLoadedRef = useRef(false);

  // Initialisation de la carte
  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current && !leafletLoadedRef.current) {
      leafletLoadedRef.current = true;
      
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
          const L = (window as any).L;
          
          if (!L) {
            return;
          }
          
          mapInstanceRef.current = L.map(mapRef.current, {
            zoomControl: false,
            attributionControl: false
          }).setView(center, zoom);
        
          // Configuration des couches
          const getTileLayerConfig = (layerType: MapLayer) => {
            switch (layerType) {
              case 'streets':
                return {
                  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                  attribution: '© OpenStreetMap'
                };
              case 'satellite':
                return {
                  url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                  attribution: '© Esri'
                };
              case 'terrain':
                return {
                  url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
                  attribution: '© OpenTopoMap'
                };
              case 'topo':
                return {
                  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                  attribution: '© OpenStreetMap'
                };
              default:
                return {
                  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                  attribution: '© OpenStreetMap'
                };
            }
          };

          // Ajouter la couche initiale
          const initialConfig = getTileLayerConfig(layer);
          currentTileLayerRef.current = L.tileLayer(initialConfig.url, {
            attribution: initialConfig.attribution,
            maxZoom: 19
          }).addTo(mapInstanceRef.current);

          // Gérer les clics sur la carte
          if (onMapClick) {
            mapInstanceRef.current.on('click', (e: any) => {
              onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
            });
          }

      };
      
      script.onerror = () => {
      };
      
      document.head.appendChild(script);
    }

    return () => {
      // Nettoyage lors du démontage
      if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
      }
    };
  }, []);

  // Mise à jour du centre et zoom
  useEffect(() => {
    if (mapInstanceRef.current) {
        mapInstanceRef.current.setView(center, zoom);
    }
  }, [center, zoom]);

  // Mise à jour de la couche
  useEffect(() => {
    if (mapInstanceRef.current && currentTileLayerRef.current && (window as any).L) {
        const L = (window as any).L;
        
        const getTileLayerConfig = (layerType: MapLayer) => {
          switch (layerType) {
            case 'streets':
              return {
                url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                attribution: '© OpenStreetMap'
              };
            case 'satellite':
              return {
                url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
                attribution: '© Esri'
              };
            case 'terrain':
              return {
                url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
                attribution: '© OpenTopoMap'
              };
            case 'topo':
              return {
                url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                attribution: '© OpenStreetMap'
              };
            default:
              return {
                url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
                attribution: '© OpenStreetMap'
              };
          }
        };

        // Supprimer l'ancienne couche
        mapInstanceRef.current.removeLayer(currentTileLayerRef.current);
        
        // Ajouter la nouvelle couche
        const newConfig = getTileLayerConfig(layer);
        currentTileLayerRef.current = L.tileLayer(newConfig.url, {
          attribution: newConfig.attribution,
          maxZoom: 19
        }).addTo(mapInstanceRef.current);
    }
  }, [layer]);

  // Mise à jour de la position utilisateur
  useEffect(() => {
    if (mapInstanceRef.current && userPosition && (window as any).L) {
        const L = (window as any).L;
        
        // Supprimer l'ancien marqueur
        if (userMarkerRef.current) {
          mapInstanceRef.current.removeLayer(userMarkerRef.current);
        }

        // Créer l'icône utilisateur
        const createUserIcon = () => {
          return L.divIcon({
            html: `
              <div class="user-position-marker">
                ${isUserMoving ? `
                  <div class="user-arrow" style="transform: rotate(${userHeading}deg)">
                    <div class="professional-arrow"></div>
                  </div>
                ` : `
                  <div class="user-dot">
                    <div class="user-dot-center"></div>
                  </div>
                `}
                <div class="user-pulse"></div>
              </div>
            `,
            className: 'user-position-icon',
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          });
        };

        // Ajouter le nouveau marqueur
        userMarkerRef.current = L.marker(userPosition, {
          icon: createUserIcon(),
          zIndexOffset: 1000
        }).addTo(mapInstanceRef.current);
    }
  }, [userPosition, userHeading, isUserMoving]);

  // Mise à jour des POI
  useEffect(() => {
    if (mapInstanceRef.current && (window as any).L) {
        const L = (window as any).L;
        
        // Supprimer tous les anciens marqueurs POI
        poiMarkersRef.current.forEach(marker => {
            mapInstanceRef.current.removeLayer(marker);
        });
        poiMarkersRef.current = [];

        // Ajouter les nouveaux marqueurs POI
        pois.forEach(poi => {
          if (!poi.position || poi.position.length !== 2) {
            return;
          }
          
          if (typeof poi.position[0] !== 'number' || typeof poi.position[1] !== 'number') {
            return;
          }
          
          const getPoiIcon = (type: string) => {
            const icons: Record<string, string> = {
              crossroads: '🛤️',
              shelter: '🏠',
              viewpoint: '🌄',
              visit: '🏛️',
              wc: '🚻',
              picnic: '🧺',
              parking: '🅿️',
              start: '🚩',
              end: '🏁'
            };
            return icons[type] || '📍';
          };

          const getPOIName = (type: string) => {
            const names: Record<string, string> = {
              crossroads: 'Croisement de chemins',
              shelter: 'Refuge',
              viewpoint: 'Point de vue',
              visit: 'À visiter',
              wc: 'Toilettes',
              picnic: 'Table de pique-nique',
              parking: 'Parking',
              start: 'Début du parcours',
              end: 'Fin du parcours'
            };
            return names[type] || 'Point d\'intérêt';
          };

            const iconEmoji = getPoiIcon(poi.type);
            const poiName = getPOIName(poi.type);
            
            const poiIcon = L.divIcon({
              html: `<div style="font-size: 36px; text-align: center; text-shadow: 2px 2px 4px rgba(0,0,0,0.8); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); line-height: 1;">${iconEmoji}</div>`,
              className: 'poi-marker',
              iconSize: [44, 44],
              iconAnchor: [22, 22]
            });

            const marker = L.marker(poi.position, { icon: poiIcon })
              .bindTooltip(poiName, {
                zIndexOffset: 2000,
                offset: [0, -15],
                className: 'poi-tooltip',
                permanent: false
              })
              .addTo(mapInstanceRef.current);
            
            poiMarkersRef.current.push(marker);
        });
    }
  }, [pois]);

  // Mise à jour des marqueurs des routes publiées
  useEffect(() => {
    if (mapInstanceRef.current && (window as any).L) {
      const L = (window as any).L;
      
      // Supprimer tous les anciens marqueurs de routes publiées
      publishedRouteMarkersRef.current.forEach(marker => {
        mapInstanceRef.current.removeLayer(marker);
      });
      publishedRouteMarkersRef.current = [];

      // Ajouter les marqueurs pour les routes publiées
      publishedRoutes.forEach(route => {
        if (!route.coordinates || route.coordinates.length === 0) {
          return;
        }
        
        const startPosition = route.coordinates[0];
        if (!startPosition || startPosition.length !== 2) {
          return;
        }
        
        if (typeof startPosition[0] !== 'number' || typeof startPosition[1] !== 'number') {
          return;
        }
        
        const getActivityIcon = (activity: string) => {
          switch (activity) {
            case 'walking': return '🚶';
            case 'cycling': return '🚴';
            case 'mixed': return '🔄';
            default: return '🚶';
          }
        };

        const activityIcon = getActivityIcon(route.activity);
        
        const routeIcon = L.divIcon({
          html: `
            <div style="
              width: 40px; 
              height: 40px; 
              background: linear-gradient(135deg, #f59e0b, #d97706); 
              border: 3px solid white; 
              border-radius: 50%; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              font-size: 20px; 
              box-shadow: 0 4px 12px rgba(0,0,0,0.3);
              position: relative;
            ">
              ${activityIcon}
            </div>
          `,
          className: 'published-route-marker',
          iconSize: [40, 40],
          iconAnchor: [20, 20]
        });

        const marker = L.marker(startPosition, { icon: routeIcon })
          .bindPopup(`
            <div class="route-popup">
              <div style="padding: 12px; min-width: 200px;">
                <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold; color: #1f2937;">${route.name}</h3>
                <p style="margin: 0 0 8px 0; font-size: 14px; color: #6b7280;">${route.location}</p>
                <div style="display: flex; gap: 8px; margin-bottom: 8px;">
                  <span style="background: #dbeafe; color: #1e40af; padding: 4px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;">
                    ${activityIcon} ${route.activity === 'walking' ? 'À pied' : route.activity === 'cycling' ? 'Vélo' : 'Mixte'}
                  </span>
                  <span style="background: #f3f4f6; color: #374151; padding: 4px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;">
                    ${route.distance.toFixed(1)} km
                  </span>
                </div>
                ${route.description ? `<p style="margin: 0; font-size: 13px; color: #6b7280; line-height: 1.4;">${route.description}</p>` : ''}
              </div>
            </div>
          `, {
            maxWidth: 300,
            className: 'route-popup'
          })
          .addTo(mapInstanceRef.current);
        
        publishedRouteMarkersRef.current.push(marker);
      });
    }
  }, [publishedRoutes]);
  // Mise à jour du traçage en cours
  useEffect(() => {
    if (mapInstanceRef.current && trackingData && (window as any).L) {
        const L = (window as any).L;
        
        // Supprimer l'ancienne ligne de traçage
        if (trackingLayerRef.current) {
          mapInstanceRef.current.removeLayer(trackingLayerRef.current);
          trackingLayerRef.current = null;
        }

        // Ajouter la nouvelle ligne de traçage si on a au moins 2 points
        if (trackingData.isTracking && trackingData.coordinates && trackingData.coordinates.length > 1) {
          trackingLayerRef.current = L.polyline(trackingData.coordinates, {
            color: '#ef4444', // Rouge
            weight: 5,
            opacity: 0.9,
            dashArray: '10, 5' // Ligne pointillée
          }).addTo(mapInstanceRef.current);
        } else if (!trackingData.isTracking && trackingLayerRef.current) {
          // S'assurer que la ligne est supprimée quand le traçage s'arrête
          mapInstanceRef.current.removeLayer(trackingLayerRef.current);
          trackingLayerRef.current = null;
        }
    }
  }, [trackingData]);

  // Mise à jour de l'itinéraire importé
  useEffect(() => {
    if (mapInstanceRef.current && (window as any).L) {
      const L = (window as any).L;
      
      // Supprimer l'ancien itinéraire importé
      if (importedRouteLayerRef.current) {
        mapInstanceRef.current.removeLayer(importedRouteLayerRef.current);
        importedRouteLayerRef.current = null;
      }

      // Ajouter le nouvel itinéraire importé
      if (importedRoute && importedRoute.coordinates && importedRoute.coordinates.length > 1) {
        importedRouteLayerRef.current = L.polyline(importedRoute.coordinates, {
          color: '#8b5cf6', // Violet pour différencier
          weight: 4,
          opacity: 0.8
        }).addTo(mapInstanceRef.current);
      }
    }
  }, [importedRoute]);

  // Mise à jour de l'aperçu d'itinéraire
  useEffect(() => {
    if (mapInstanceRef.current && (window as any).L) {
      const L = (window as any).L;
      
      // Supprimer l'ancien aperçu
      if (previewRouteLayerRef.current) {
        mapInstanceRef.current.removeLayer(previewRouteLayerRef.current);
        previewRouteLayerRef.current = null;
      }
      previewRouteMarkersRef.current.forEach(marker => {
        mapInstanceRef.current.removeLayer(marker);
      });
      previewRouteMarkersRef.current = [];

      // Ajouter le nouvel aperçu
      if (previewRoute && previewRoute.coordinates && previewRoute.coordinates.length > 1) {
        // Tracer la ligne de l'itinéraire
        previewRouteLayerRef.current = L.polyline(previewRoute.coordinates, {
          color: '#3b82f6', // Bleu
          weight: 4,
          opacity: 0.8
        }).addTo(mapInstanceRef.current);

        // Marqueur de départ
        const startIcon = L.divIcon({
          html: '<div style="font-size: 24px; text-align: center; text-shadow: 1px 1px 2px rgba(0,0,0,0.8);">🚩</div>',
          className: 'poi-marker',
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        // Marqueur d'arrivée
        const endIcon = L.divIcon({
          html: '<div style="font-size: 24px; text-align: center; text-shadow: 1px 1px 2px rgba(0,0,0,0.8);">🏁</div>',
          className: 'poi-marker',
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        const startMarker = L.marker(previewRoute.coordinates[0], { icon: startIcon })
          .bindTooltip('Départ', { className: 'poi-tooltip' })
          .addTo(mapInstanceRef.current);

        const endMarker = L.marker(previewRoute.coordinates[previewRoute.coordinates.length - 1], { icon: endIcon })
          .bindTooltip('Arrivée', { className: 'poi-tooltip' })
          .addTo(mapInstanceRef.current);

        previewRouteMarkersRef.current = [startMarker, endMarker];

        // Ajuster la vue pour montrer tout l'itinéraire
        const bounds = L.latLngBounds(previewRoute.coordinates);
        mapInstanceRef.current.fitBounds(bounds, { padding: [20, 20] });
      }
    }
  }, [previewRoute]);

  return (
    <div 
      ref={mapRef} 
      className="w-full h-full"
      style={{ minHeight: '400px' }}
    />
  );
};

export default Map;