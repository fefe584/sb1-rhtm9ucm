import React from 'react';
import { Compass, Target, Layers, MapPin, Upload, Play, Square, Navigation, X } from 'lucide-react';
import { MapLayer, Route } from '../../types';

const getLayerName = (layer: MapLayer): string => {
  switch (layer) {
    case 'streets': return 'Plan';
    case 'satellite': return 'Satellite';
    case 'terrain': return 'Terrain';
    case 'topo': return 'Topographique';
    default: return 'Plan';
  }
};

interface MapControlsProps {
  currentLayer: MapLayer;
  onLayerChange: () => void;
  onLocationToggle: () => void;
  locationEnabled: boolean;
  onPOIToggle: () => void;
  onImportToggle: () => void;
  bearing: number;
  onTraceToggle: () => void;
  isTracking: boolean;
  onCompassToggle: () => void;
  compassSupported: boolean;
  previewRoute?: Route | null;
  onGoToStart?: () => void;
  onClosePreview?: () => void;
}

const MapControls: React.FC<MapControlsProps> = ({
  currentLayer,
  onLayerChange,
  onLocationToggle,
  locationEnabled,
  onPOIToggle,
  onImportToggle,
  bearing,
  onTraceToggle,
  isTracking,
  onCompassToggle,
  compassSupported,
  previewRoute,
  onGoToStart,
  onClosePreview
}) => {
  return (
    <>
      {/* Panneau de contrôle d'aperçu */}
      {previewRoute && (
        <div className="fixed bottom-20 left-4 right-4 z-[1100] bg-white rounded-t-lg shadow-lg p-4 animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 truncate flex-1 mr-4">
              Aperçu: {previewRoute.name}
            </h3>
            <button
              onClick={onClosePreview}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
              title="Fermer l'aperçu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onGoToStart}
              className="flex-1 bg-blue-500 text-white py-2 px-3 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center text-sm"
            >
              <Navigation className="w-4 h-4 mr-2" />
              Aller au départ
            </button>
            <button
              onClick={onClosePreview}
              className="flex-1 bg-gray-500 text-white py-2 px-3 rounded-lg font-medium hover:bg-gray-600 transition-colors text-sm"
            >
              Fermer l'aperçu
            </button>
          </div>
        </div>
      )}

      {/* Contrôles de carte normaux */}
      <div className="absolute right-4 top-20 z-[1000] flex flex-col gap-2">
      {/* Boussole */}
      <button
        onClick={onCompassToggle}
        className="bg-yellow-400 rounded-full shadow-lg relative w-12 h-12 flex items-center justify-center hover:bg-yellow-500 transition-colors"
        title={compassSupported ? `Boussole - ${bearing}°` : "Boussole non supportée"}
      >
        <div 
          className="relative w-8 h-8 rounded-full border-2 border-white bg-yellow-400 flex items-center justify-center"
          style={{ transform: `rotate(${-bearing}deg)` }}
        >
          {/* Graduations principales */}
          <div className="absolute inset-0">
            {/* Nord */}
            <div className="absolute top-0 left-1/2 w-0.5 h-1.5 bg-white transform -translate-x-0.5"></div>
            {/* Sud */}
            <div className="absolute bottom-0 left-1/2 w-0.5 h-1.5 bg-white transform -translate-x-0.5"></div>
            {/* Est */}
            <div className="absolute right-0 top-1/2 h-0.5 w-1.5 bg-white transform -translate-y-0.5"></div>
            {/* Ouest */}
            <div className="absolute left-0 top-1/2 h-0.5 w-1.5 bg-white transform -translate-y-0.5"></div>
          </div>
          
          {/* Aiguille rouge pointant vers le nord */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              {/* Partie nord de l'aiguille (rouge) */}
              <div className="absolute top-0 left-1/2 w-0.5 h-2 bg-red-500 transform -translate-x-0.5 -translate-y-2 origin-bottom"
                   style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}>
              </div>
              {/* Partie sud de l'aiguille (blanche avec bordure) */}
              <div className="absolute bottom-0 left-1/2 w-0.5 h-2 bg-white border border-gray-400 transform -translate-x-0.5 translate-y-2 origin-top"
                   style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }}>
              </div>
              {/* Centre de l'aiguille */}
              <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-white rounded-full transform -translate-x-0.5 -translate-y-0.5"></div>
            </div>
          </div>
        </div>
        
        {/* Indicateur de fonctionnement */}
        {compassSupported && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white" />
        )}
        
        {/* Affichage numérique de l'angle */}
        <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 bg-yellow-600 text-white text-xs px-1.5 py-0.5 rounded">
          {bearing}°
        </div>
      </button>

      {/* Bouton Tracer */}
      <button 
        onClick={onTraceToggle}
        className={`w-12 h-12 rounded-full shadow-lg transition-colors text-white font-bold text-xs flex items-center justify-center ${
          isTracking
            ? 'bg-red-600 hover:bg-red-700'
            : 'bg-yellow-400 hover:bg-yellow-500'
        }`}
        title={isTracking ? "Arrêter le traçage" : "Commencer le traçage"}
      >
        {isTracking ? 'Stop' : 'Tracer'}
        {isTracking && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
        )}
      </button>

      {/* Géolocalisation */}
      <button 
        onClick={onLocationToggle}
        className={`w-12 h-12 rounded-full shadow-lg transition-colors relative flex items-center justify-center ${
          locationEnabled 
            ? 'bg-yellow-400 hover:bg-yellow-500' 
            : 'bg-gray-300 hover:bg-gray-400'
        }`}
        title="Géolocalisation"
      >
        {/* Viseur unique */}
        <div className={`w-6 h-6 relative flex items-center justify-center ${
          locationEnabled ? 'opacity-100' : 'opacity-60'
        }`}>
          {/* Cercle extérieur */}
          <div className={`w-4 h-4 border-2 rounded-full relative ${
            locationEnabled ? 'border-white' : 'border-gray-600'
          }`}>
            {/* Croix au centre */}
            <div className="absolute inset-0 flex items-center justify-center">
              {/* Ligne horizontale */}
              <div className={`absolute w-2 h-0.5 ${
                locationEnabled ? 'bg-white' : 'bg-gray-600'
              }`}></div>
              {/* Ligne verticale */}
              <div className={`absolute h-2 w-0.5 ${
                locationEnabled ? 'bg-white' : 'bg-gray-600'
              }`}></div>
            </div>
          </div>
        </div>
        
        {/* Indicateur vert quand la géolocalisation est active */}
        {locationEnabled && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
        )}
      </button>

      {/* Calques */}
      <button 
        onClick={onLayerChange}
        className="w-12 h-12 bg-gray-500 rounded-full shadow-lg hover:bg-gray-600 transition-colors flex items-center justify-center"
        title={`Carte: ${getLayerName(currentLayer)}`}
      >
        <Layers className="w-5 h-5 text-white" />
      </button>

      {/* POI */}
      <button 
        onClick={onPOIToggle}
        className="w-12 h-12 bg-gray-500 rounded-full shadow-lg hover:bg-gray-600 transition-colors flex items-center justify-center"
        title="Points d'intérêt"
      >
        <MapPin className="w-5 h-5 text-white" />
      </button>

      {/* Import GPX/KML */}
      <button 
        onClick={onImportToggle}
        className="w-12 h-12 bg-gray-500 rounded-full shadow-lg hover:bg-gray-600 transition-colors flex items-center justify-center"
        title="Importer GPX/KML"
      >
        <Upload className="w-5 h-5 text-white" />
      </button>
    </div>
    </>
  );
};

export default MapControls;