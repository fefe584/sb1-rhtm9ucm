import React from 'react';
import { X, Share2, Edit3, Trash2, ChevronDown, ChevronUp, MapPin, Clock, Gauge, TrendingUp, TrendingDown } from 'lucide-react';
import { Route } from '../types';
import RouteMiniMap from './RouteMiniMap';

interface RoutesModalProps {
  isOpen: boolean;
  onClose: () => void;
  routes: Route[];
  onPublishRoute: (routeId: string) => void;
  onEditRoute: (routeId: string) => void;
  onDeleteRoute: (routeId: string) => void;
}

const RoutesModal: React.FC<RoutesModalProps> = ({ 
  isOpen, 
  onClose, 
  routes,
  onPublishRoute,
  onEditRoute,
  onDeleteRoute 
}) => {
  const [expandedRoutes, setExpandedRoutes] = React.useState<Set<string>>(new Set());

  const toggleExpanded = (routeId: string) => {
    const newExpanded = new Set(expandedRoutes);
    if (newExpanded.has(routeId)) {
      newExpanded.delete(routeId);
    } else {
      newExpanded.add(routeId);
    }
    setExpandedRoutes(newExpanded);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getActivityIcon = (activity: string) => {
    switch (activity) {
      case 'walking': return '🚶';
      case 'cycling': return '🚴';
      case 'mixed': return '🔄';
      default: return '🚶';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'Facile';
      case 'moderate': return 'Modéré';
      case 'hard': return 'Difficile';
      default: return difficulty;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-black bg-opacity-50 flex items-end">
      <div className="w-full h-full bg-white animate-slide-up flex flex-col">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Mes itinéraires</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto scrollbar-hide">
          {routes.length === 0 ? (
            <div className="text-center py-12">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Aucun itinéraire enregistré</p>
              <p className="text-gray-400">Commencez à tracer un parcours pour l'enregistrer ici</p>
            </div>
          ) : (
            <div className="space-y-4">
              {routes.map((route) => (
                <div key={route.id} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                  {/* En-tête de l'itinéraire */}
                  <div className="p-4">
                    <div className="flex items-start space-x-4">
                      {/* Photo à gauche */}
                      <div className="flex-shrink-0">
                        {route.photos && route.photos.length > 0 ? (
                          <img
                            src={route.photos[0]}
                            alt={route.name}
                            className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                            <MapPin className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Nom et lieu */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">{route.name}</h3>
                        <p className="text-gray-600 text-sm mb-3">{route.location}</p>
                        
                        {/* Badges */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800`}>
                            {getActivityIcon(route.activity)} {route.activity === 'walking' ? 'À pied' : route.activity === 'cycling' ? 'Vélo' : 'Mixte'}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(route.difficulty)}`}>
                            {getDifficultyLabel(route.difficulty)}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800`}>
                            {route.distance.toFixed(1)} km
                          </span>
                        </div>
                      </div>

                      {/* Boutons d'action */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => onPublishRoute(route.id)}
                          className={`p-2 rounded-full transition-colors ${
                            route.isPublic 
                              ? 'text-green-600 bg-green-50 cursor-default' 
                              : 'text-green-600 hover:bg-green-50'
                          }`}
                          title={route.isPublic ? "Déjà publié" : "Publier"}
                          disabled={route.isPublic}
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEditRoute(route.id)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                          title="Modifier"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteRoute(route.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleExpanded(route.id)}
                          className="p-2 text-gray-600 hover:bg-gray-50 rounded-full transition-colors"
                          title={expandedRoutes.has(route.id) ? "Réduire" : "Développer"}
                        >
                          {expandedRoutes.has(route.id) ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Détails déroulants */}
                  {expandedRoutes.has(route.id) && (
                    <div className="border-t border-gray-100 bg-gray-50 p-4">
                      {/* Mini-carte */}
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Tracé</h4>
                        <RouteMiniMap
                          coordinates={route.coordinates}
                          name={route.name}
                          photo={route.photos?.[0]}
                        />
                      </div>

                      {/* Description */}
                      {route.description && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Description</h4>
                          <p className="text-sm text-gray-600">{route.description}</p>
                        </div>
                      )}

                      {/* Statistiques détaillées */}
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 text-blue-500 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Distance</p>
                            <p className="text-sm font-medium">{route.distance.toFixed(1)} km</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <Clock className="w-4 h-4 text-gray-500 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Durée</p>
                            <p className="text-sm font-medium">{route.duration}</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <Gauge className="w-4 h-4 text-gray-500 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Vitesse moyenne</p>
                            <p className="text-sm font-medium">{route.averageSpeed.toFixed(1)} km/h</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <Gauge className="w-4 h-4 text-gray-500 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Vitesse max</p>
                            <p className="text-sm font-medium">{route.maxSpeed.toFixed(1)} km/h</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Dénivelé +</p>
                            <p className="text-sm font-medium">{route.elevationGain}m</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <TrendingDown className="w-4 h-4 text-red-500 mr-2" />
                          <div>
                            <p className="text-xs text-gray-500">Dénivelé -</p>
                            <p className="text-sm font-medium">{route.elevationLoss}m</p>
                          </div>
                        </div>
                      </div>

                      {/* Date de création */}
                      <div className="text-xs text-gray-500">
                        Créé le {route.createdAt.toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoutesModal;