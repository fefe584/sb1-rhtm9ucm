import React, { useState, useEffect } from 'react';
import LoadingScreen from './components/LoadingScreen';
import LoginScreen from './components/LoginScreen';
import Map from './components/Map/MapContainer';
import MapControls from './components/Map/MapControls';
import BottomMenu from './components/BottomMenu';
import RouteForm from './components/Forms/RouteForm';
import POIForm from './components/Forms/POIForm';
import MenuModal from './components/MenuModal';
import RoutesModal from './components/RoutesModal';
import ExplorerModal from './components/ExplorerModal';
import { useGeolocation } from './hooks/useGeolocation';
import { useCompass } from './hooks/useCompass';
import { useMovementDetection } from './hooks/useMovementDetection';
import { useAuth } from './hooks/useAuth';
import { useRoutes } from './hooks/useRoutes';
import { MapLayer, Route, POI, TrackingData } from './types';

type AppState = 'loading' | 'login' | 'main';

function App() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { 
    routes, 
    publishedRoutes, 
    addRoute, 
    publishRoute, 
    editRoute, 
    deleteRoute,
    setRoutes,
    setPublishedRoutes
  } = useRoutes(user?.id || 'local_user');
  
  const [appState, setAppState] = useState<AppState>('loading');
  const [mapCenter, setMapCenter] = useState<[number, number]>([46.603354, 1.888334]); // Centre de la France
  const [mapZoom, setMapZoom] = useState(6);
  const [currentLayer, setCurrentLayer] = useState<MapLayer>('streets');
  const [isTracking, setIsTracking] = useState(false);
  const [pois, setPois] = useState<POI[]>([]);
  const [trackingData, setTrackingData] = useState<TrackingData>({
    isTracking: false,
    coordinates: [],
    distance: 0,
    duration: 0,
  });
  const [showRouteForm, setShowRouteForm] = useState(false);
  const [showPOIForm, setShowPOIForm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showRoutes, setShowRoutes] = useState(false);
  const [showExplorer, setShowExplorer] = useState(false);
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [previewRoute, setPreviewRoute] = useState<Route | null>(null);
  const [wasLocationEnabledBeforePreview, setWasLocationEnabledBeforePreview] = useState(false);
  const [importedRoute, setImportedRoute] = useState<{
    coordinates: [number, number][];
    name: string;
    distance: number;
  } | null>(null);
  
  const { heading, supported: compassSupported, startCompass } = useCompass();

  const { position, enabled: locationEnabled, toggleGeolocation } = useGeolocation();
  const { isMoving } = useMovementDetection(position);

  const mapLayers: MapLayer[] = ['streets', 'satellite', 'terrain', 'topo'];

  const handleLoadingComplete = () => {
    setAppState('login');
  };

  const handleLogin = () => {
    setAppState('main');
  };

  const handleLogout = () => {
    logout();
    setAppState('login');
    setShowMenu(false);
    // Réinitialiser l'état de l'application (mais garder les données sauvegardées)
    setPois([]);
    setIsTracking(false);
    setTrackingData({
      isTracking: false,
      coordinates: [],
      distance: 0,
      duration: 0,
    });
  };

  const handleLayerChange = () => {
    const currentIndex = mapLayers.indexOf(currentLayer);
    const nextIndex = (currentIndex + 1) % mapLayers.length;
    setCurrentLayer(mapLayers[nextIndex]);
  };

  const handleMapClick = (latlng: { lat: number; lng: number }) => {
  };

  const handleTraceToggle = () => {
      if (isTracking) {
        // Arrêter le traçage
        setIsTracking(false);
        
        // Si on a des coordonnées, créer les marqueurs et ouvrir le formulaire
        if (trackingData.coordinates && trackingData.coordinates.length > 1) {
          const startCoord = trackingData.coordinates[0];
          const endCoord = trackingData.coordinates[trackingData.coordinates.length - 1];
          
            const newPOIs: POI[] = [];
            
            // Marqueur de début
            newPOIs.push({
              id: `start-${Date.now()}`,
              type: 'start',
              position: startCoord,
              name: 'Début du parcours',
            });
          // Marqueur de fin
          newPOIs.push({
            id: `end-${Date.now() + 1}`,
            type: 'end',
            position: endCoord,
            name: 'Fin du parcours',
          });
          
            setPois(prev => [...prev, ...newPOIs]);
          
          // Ouvrir le formulaire d'enregistrement
          setShowRouteForm(true);
        }
      } else {
        // Commencer le traçage
        
        if (!position) {
          if (!locationEnabled) {
            toggleGeolocation();
          }
          return;
        }
        
        // Initialiser le traçage
        setIsTracking(true);
        setTrackingData({
          isTracking: true,
          startTime: new Date(),
          coordinates: [position],
          distance: 0,
          duration: 0,
        });
      }
  };

  const handleSaveRoute = (routeData: Omit<Route, 'id' | 'createdAt'>) => {
    // Utiliser le hook pour ajouter la route
    addRoute(routeData);
    
    // Réinitialiser les données de tracking et d'import
    setTrackingData({
      isTracking: false,
      coordinates: [],
      distance: 0,
      duration: 0,
    });
    
    setImportedRoute(null);
    
    // Nettoyer les variables globales
    (window as any).importedRouteData = null;
    
    // Remettre à zéro le système de traçage
    setIsTracking(false);
   
    // Supprimer les marqueurs de début et fin après enregistrement
    setPois(prev => prev.filter(poi => 
      poi.type !== 'start' && 
      poi.type !== 'end' && 
      poi.name !== 'À pied' && 
      poi.name !== 'Vélo' && 
      poi.name !== 'Mixte'
    ));
    
    // Fermer le formulaire
    setShowRouteForm(false);
  };

  const handleAddPOI = (type: POI['type']) => {
      if (position) {
        const newPOI: POI = {
          id: Date.now().toString(),
          type,
          position,
          name: `${type}`,
        };
        setPois(prev => [...prev, newPOI]);
      } else {
      }
  };

  const handleMenuToggle = () => {
    setShowMenu(true);
  };

  const handlePOIToggle = () => {
    setShowPOIForm(true);
  };

  const handleRoutesToggle = () => {
    setShowRoutes(true);
  };

  const handlePublishRoute = (routeId: string) => {
    const success = publishRoute(routeId);
    if (success) {
      alert('Itinéraire publié avec succès !');
    } else {
      const alreadyPublished = publishedRoutes.find(r => r.id === routeId);
      if (alreadyPublished) {
        alert('Cet itinéraire est déjà publié');
      } else {
        alert('Erreur : itinéraire non trouvé');
      }
    }
  };

  const handleEditRoute = (routeId: string) => {
    editRoute(routeId);
  };

  const handleDeleteRoute = (routeId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet itinéraire ?')) {
      deleteRoute(routeId);
    }
  };

  const handleDeletePublishedRoute = (routeId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet itinéraire publié ?')) {
      // Supprimer de la liste publiée
      setPublishedRoutes(prev => prev.filter(route => route.id !== routeId));
      // Supprimer aussi de la liste utilisateur si présent
      setRoutes(prev => prev.filter(route => route.id !== routeId));
    }
  };

  const handleEditPublishedRoute = (routeId: string) => {
    // TODO: Implémenter la modification d'itinéraire publié
    console.log('Modifier itinéraire publié:', routeId);
    alert('Fonctionnalité de modification en cours de développement');
  };
  const handleImportToggle = () => {
    // Créer un input file invisible pour sélectionner le fichier
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.gpx,.kml';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        handleFileImport(file);
      }
    };
    input.click();
  };

  const handleExplorerToggle = () => {
    setShowExplorer(true);
  };

  const handleCompassToggle = () => {
    if (compassSupported) {
      startCompass();
    } else {
      alert('Boussole non supportée sur cet appareil');
    }
  };

  const handleGoToStart = () => {
    if (previewRoute && previewRoute.coordinates.length > 0) {
      const startPosition = previewRoute.coordinates[0];
      const [lat, lng] = startPosition;
      
      // Ouvrir Google Maps avec les coordonnées du départ
      const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}&z=16`;
      window.open(googleMapsUrl, '_blank');
    }
  };

  const handleClosePreview = () => {
    // Réactiver la géolocalisation si elle était active avant l'aperçu
    if (wasLocationEnabledBeforePreview && !locationEnabled) {
      toggleGeolocation();
    }
    setPreviewRoute(null);
    setWasLocationEnabledBeforePreview(false);
  };

  const handleViewRoute = (route: Route) => {
    // Sauvegarder l'état de la géolocalisation et la désactiver si active
    if (locationEnabled) {
      setWasLocationEnabledBeforePreview(true);
      toggleGeolocation();
    }
    setPreviewRoute(route);
    setShowExplorer(false);
  };

  const handleFileImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      
      if (file.name.endsWith('.gpx')) {
        try {
          // Parser GPX
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(content, 'text/xml');
          
          // Vérifier les erreurs de parsing
          const parseError = xmlDoc.querySelector('parsererror');
          if (parseError) {
            alert('Erreur lors de la lecture du fichier GPX');
            return;
          }
          
          // Chercher les points de trace dans différents formats GPX
          let trackPoints = xmlDoc.querySelectorAll('trkpt');
          if (trackPoints.length === 0) {
            trackPoints = xmlDoc.querySelectorAll('rtept'); // Route points
          }
          if (trackPoints.length === 0) {
            trackPoints = xmlDoc.querySelectorAll('wpt'); // Waypoints
          }
          
          if (trackPoints.length === 0) {
            alert('Aucun point de trace trouvé dans le fichier GPX');
            return;
          }
          
          const coordinates: [number, number][] = [];
          trackPoints.forEach(point => {
            const lat = parseFloat(point.getAttribute('lat') || '0');
            const lon = parseFloat(point.getAttribute('lon') || '0');
            if (!isNaN(lat) && !isNaN(lon)) {
              coordinates.push([lat, lon]);
            }
          });
          
          if (coordinates.length > 0) {
            // Calculer la distance approximative
            let distance = 0;
            for (let i = 1; i < coordinates.length; i++) {
              const [lat1, lon1] = coordinates[i - 1];
              const [lat2, lon2] = coordinates[i];
              const R = 6371; // Rayon de la Terre en km
              const dLat = (lat2 - lat1) * Math.PI / 180;
              const dLon = (lon2 - lon1) * Math.PI / 180;
              const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                        Math.sin(dLon/2) * Math.sin(dLon/2);
              const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
              distance += R * c;
            }
            
            // Ajouter les marqueurs de début et fin
            const startCoord = coordinates[0];
            const endCoord = coordinates[coordinates.length - 1];
            
            const newPOIs: POI[] = [];
            
            // Marqueur de début
            newPOIs.push({
              id: `start-${Date.now()}`,
              type: 'start',
              position: startCoord,
              name: 'Début du parcours',
            });
            
            // Marqueur de fin
            newPOIs.push({
              id: `end-${Date.now() + 1}`,
              type: 'end',
              position: endCoord,
              name: 'Fin du parcours',
            });
            
            setPois(prev => [...prev, ...newPOIs]);
            
            // Stocker les données importées
            setImportedRoute({
              coordinates,
              name: file.name.replace('.gpx', ''),
              distance
            });
            
            // Stocker les données complètes pour le formulaire
            (window as any).importedRouteData = {
              coordinates,
              distance,
              name: file.name.replace('.gpx', '')
            };
            
            // Centrer la carte sur le début du parcours
            setMapCenter(startCoord);
            setMapZoom(14);
            
            // Ouvrir le formulaire d'enregistrement
            setShowRouteForm(true);
            
            alert(`Fichier GPX importé avec succès ! ${coordinates.length} points trouvés.`);
          } else {
            alert('Aucune coordonnée valide trouvée dans le fichier GPX');
          }
        } catch (error) {
          console.error('Erreur lors de l\'importation GPX:', error);
          alert('Erreur lors de l\'importation du fichier GPX');
        }
      } else if (file.name.endsWith('.kml')) {
        try {
          // Parser KML
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(content, 'text/xml');
          
          // Vérifier les erreurs de parsing
          const parseError = xmlDoc.querySelector('parsererror');
          if (parseError) {
            alert('Erreur lors de la lecture du fichier KML');
            return;
          }
          
          // Chercher les coordonnées dans le KML
          const coordinatesElements = xmlDoc.querySelectorAll('coordinates');
          
          if (coordinatesElements.length === 0) {
            alert('Aucune coordonnée trouvée dans le fichier KML');
            return;
          }
          
          const coordinates: [number, number][] = [];
          
          coordinatesElements.forEach(coordElement => {
            const coordText = coordElement.textContent?.trim();
            if (coordText) {
              const coordLines = coordText.split(/\s+/);
              coordLines.forEach(line => {
                const parts = line.split(',');
                if (parts.length >= 2) {
                  const lon = parseFloat(parts[0]);
                  const lat = parseFloat(parts[1]);
                  if (!isNaN(lat) && !isNaN(lon)) {
                    coordinates.push([lat, lon]);
                  }
                }
              });
            }
          });
          
          if (coordinates.length > 0) {
            // Calculer la distance approximative
            let distance = 0;
            for (let i = 1; i < coordinates.length; i++) {
              const [lat1, lon1] = coordinates[i - 1];
              const [lat2, lon2] = coordinates[i];
              const R = 6371; // Rayon de la Terre en km
              const dLat = (lat2 - lat1) * Math.PI / 180;
              const dLon = (lon2 - lon1) * Math.PI / 180;
              const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                        Math.sin(dLon/2) * Math.sin(dLon/2);
              const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
              distance += R * c;
            }
            
            // Ajouter les marqueurs de début et fin
            const startCoord = coordinates[0];
            const endCoord = coordinates[coordinates.length - 1];
            
            const newPOIs: POI[] = [];
            
            // Marqueur de début
            newPOIs.push({
              id: `start-${Date.now()}`,
              type: 'start',
              position: startCoord,
              name: 'Début du parcours',
            });
            
            // Marqueur de fin
            newPOIs.push({
              id: `end-${Date.now() + 1}`,
              type: 'end',
              position: endCoord,
              name: 'Fin du parcours',
            });
            
            setPois(prev => [...prev, ...newPOIs]);
            
            // Stocker les données importées
            setImportedRoute({
              coordinates,
              name: file.name.replace('.kml', ''),
              distance
            });
            
            // Stocker les données complètes pour le formulaire
            (window as any).importedRouteData = {
              coordinates,
              distance,
              name: file.name.replace('.kml', '')
            };
            
            // Centrer la carte sur le début du parcours
            setMapCenter(startCoord);
            setMapZoom(14);
            
            // Ouvrir le formulaire d'enregistrement
            setShowRouteForm(true);
            
            alert(`Fichier KML importé avec succès ! ${coordinates.length} points trouvés.`);
          } else {
            alert('Aucune coordonnée valide trouvée dans le fichier KML');
          }
        } catch (error) {
          console.error('Erreur lors de l\'importation KML:', error);
          alert('Erreur lors de l\'importation du fichier KML');
        }
      } else {
        alert('Format de fichier non supporté. Utilisez un fichier GPX ou KML.');
      }
    };
    
    reader.onerror = () => {
      alert('Erreur lors de la lecture du fichier');
    };
    
    reader.readAsText(file);
  };

  // Effet pour mettre à jour les données de tracking
  useEffect(() => {
    if (isTracking && position && trackingData.startTime) {
        const newCoordinates = [...(trackingData.coordinates || []), position];
        const duration = Math.floor((Date.now() - trackingData.startTime.getTime()) / 1000);
        
        // Calcul simple de la distance (approximatif)
        let distance = 0;
        for (let i = 1; i < newCoordinates.length; i++) {
          const [lat1, lon1] = newCoordinates[i - 1];
          const [lat2, lon2] = newCoordinates[i];
          const R = 6371; // Rayon de la Terre en km
          const dLat = (lat2 - lat1) * Math.PI / 180;
          const dLon = (lon2 - lon1) * Math.PI / 180;
          const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                    Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          distance += R * c;
        }

        setTrackingData(prev => ({
          ...prev,
          coordinates: newCoordinates,
          distance,
          duration,
        }));
    }
  }, [position, isTracking]);

  const handlePOIClick = (poi: POI) => {
    setSelectedPOI(poi);
  };

  const handleClosePOIPopup = () => {
    setSelectedPOI(null);
  };

  if (appState === 'loading') {
    return <LoadingScreen onComplete={handleLoadingComplete} />;
  }

  if (appState === 'login') {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // Utiliser la position utilisateur seulement si pas en aperçu
  const currentCenter = previewRoute ? mapCenter : (position || mapCenter);
  const currentZoom = previewRoute ? mapZoom : (position ? 16 : mapZoom);

  return (
    <div className="h-screen flex flex-col relative">
      <div className="flex-1 relative">
        <Map
          center={currentCenter}
          zoom={currentZoom}
          layer={currentLayer}
          routes={routes}
          pois={pois}
          userPosition={previewRoute ? null : position}
          userHeading={heading}
          isUserMoving={isMoving}
          publishedRoutes={publishedRoutes}
          trackingData={trackingData}
          importedRoute={importedRoute}
          previewRoute={previewRoute}
        />
        
        <MapControls
          currentLayer={currentLayer}
          onLayerChange={handleLayerChange}
          onLocationToggle={toggleGeolocation}
          locationEnabled={locationEnabled}
          onPOIToggle={handlePOIToggle}
          onImportToggle={handleImportToggle}
          bearing={heading}
          onTraceToggle={handleTraceToggle}
          isTracking={isTracking}
          onCompassToggle={handleCompassToggle}
          compassSupported={compassSupported}
          previewRoute={previewRoute}
          onGoToStart={handleGoToStart}
          onClosePreview={handleClosePreview}
        />
      </div>

      <BottomMenu
        onMenuToggle={handleMenuToggle}
        onRoutesToggle={handleRoutesToggle}
        onExplorerToggle={handleExplorerToggle}
      />

      <RouteForm
        isOpen={showRouteForm}
        onClose={() => setShowRouteForm(false)}
        onSave={handleSaveRoute}
        importedRoute={importedRoute}
        trackingData={{
          distance: trackingData.distance,
          duration: `${Math.floor(trackingData.duration / 3600)}:${Math.floor((trackingData.duration % 3600) / 60).toString().padStart(2, '0')}`,
          averageSpeed: trackingData.duration > 0 ? (trackingData.distance / (trackingData.duration / 3600)) : 0,
          maxSpeed: 15, // Valeur exemple
          elevationGain: 150, // Valeur exemple
          elevationLoss: 120, // Valeur exemple
          coordinates: trackingData.coordinates,
        }}
      />

      <POIForm
        isOpen={showPOIForm}
        onClose={() => setShowPOIForm(false)}
        onAddPOI={handleAddPOI}
      />

      <MenuModal
        isOpen={showMenu}
        onClose={() => setShowMenu(false)}
        onLogout={handleLogout}
      />

      <RoutesModal
        isOpen={showRoutes}
        onClose={() => setShowRoutes(false)}
        routes={routes}
        onPublishRoute={handlePublishRoute}
        onEditRoute={handleEditRoute}
        onDeleteRoute={handleDeleteRoute}
      />

      <ExplorerModal
        isOpen={showExplorer}
        onClose={() => {
          setShowExplorer(false);
        }}
        publishedRoutes={publishedRoutes}
        onViewRoute={handleViewRoute}
        isAdmin={isAdmin}
        onEditRoute={handleEditPublishedRoute}
        onDeleteRoute={handleDeletePublishedRoute}
      />
    </div>
  );
}

export default App;