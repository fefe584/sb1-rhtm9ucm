import React from 'react';
import { X, ChevronDown, ChevronUp, MapPin, Clock, Gauge, TrendingUp, TrendingDown, ChevronLeft, ChevronRight, Eye, Search, Filter, Edit3, Trash2 } from 'lucide-react';
import { Route } from '../types';
import RouteMiniMap from './RouteMiniMap';

interface ExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  publishedRoutes: Route[];
  onViewRoute: (route: Route) => void;
  isAdmin?: boolean;
  onEditRoute?: (routeId: string) => void;
  onDeleteRoute?: (routeId: string) => void;
}

const ExplorerModal: React.FC<ExplorerModalProps> = ({ 
  isOpen, 
  onClose, 
  publishedRoutes, 
  onViewRoute,
  isAdmin = false,
  onEditRoute,
  onDeleteRoute
}) => {
  const [expandedRoutes, setExpandedRoutes] = React.useState<Set<string>>(new Set());
  const [currentPhotoIndex, setCurrentPhotoIndex] = React.useState<Record<string, number>>({});
  const [searchTerm, setSearchTerm] = React.useState('');
  const [activityFilter, setActivityFilter] = React.useState<'all' | 'walking' | 'cycling' | 'mixed'>('all');
  const [difficultyFilter, setDifficultyFilter] = React.useState<'all' | 'easy' | 'moderate' | 'hard'>('all');

  const toggleExpanded = (routeId: string) => {
    const newExpanded = new Set(expandedRoutes);
    if (newExpanded.has(routeId)) {
      newExpanded.delete(routeId);
    } else {
      newExpanded.add(routeId);
    }
    setExpandedRoutes(newExpanded);
  };

  const nextPhoto = (routeId: string, totalPhotos: number) => {
    setCurrentPhotoIndex(prev => ({
      ...prev,
      [routeId]: ((prev[routeId] || 0) + 1) % totalPhotos
    }));
  };

  const prevPhoto = (routeId: string, totalPhotos: number) => {
    setCurrentPhotoIndex(prev => ({
      ...prev,
      [routeId]: ((prev[routeId] || 0) - 1 + totalPhotos) % totalPhotos
    }));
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

  // Filtrer les routes selon les critères
  const filteredRoutes = publishedRoutes.filter(route => {
    const matchesSearch = route.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         route.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (route.description && route.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesActivity = activityFilter === 'all' || route.activity === activityFilter;
    const matchesDifficulty = difficultyFilter === 'all' || route.difficulty === difficultyFilter;
    
    return matchesSearch && matchesActivity && matchesDifficulty;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-black bg-opacity-50 flex items-end">
      <div className="w-full h-full bg-white animate-slide-up flex flex-col">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Explorer</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Barre de recherche */}
          <div className="p-6 pb-4 border-b border-gray-100">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un itinéraire..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            
            {/* Filtres */}
            <div className="flex gap-3 overflow-x-auto scrollbar-hide">
              {/* Filtre Activité */}
              <div className="flex-shrink-0">
                <select
                  value={activityFilter}
                  onChange={(e) => setActivityFilter(e.target.value as any)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                >
                  <option value="all">Toutes activités</option>
                  <option value="walking">🚶 À pied</option>
                  <option value="cycling">🚴 Vélo</option>
                  <option value="mixed">🔄 Mixte</option>
                </select>
              </div>
              
              {/* Filtre Difficulté */}
              <div className="flex-shrink-0">
                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value as any)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
                >
                  <option value="all">Toutes difficultés</option>
                  <option value="easy">🟢 Facile</option>
                  <option value="moderate">🟡 Modéré</option>
                  <option value="hard">🔴 Difficile</option>
                </select>
              </div>
              
              {/* Compteur de résultats */}
              <div className="flex-shrink-0 flex items-center px-3 py-2 bg-gray-100 rounded-lg text-sm text-gray-600">
                <Filter className="w-4 h-4 mr-1" />
                {filteredRoutes.length} résultat{filteredRoutes.length > 1 ? 's' : ''}
              </div>
            </div>
          </div>

          <div className="p-6">
          {publishedRoutes.length === 0 ? (
            <div className="text-center py-12">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Aucun itinéraire publié</p>
              <p className="text-gray-400">Les itinéraires publiés par la communauté apparaîtront ici</p>
            </div>
          ) : filteredRoutes.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Aucun résultat trouvé</p>
              <p className="text-gray-400">Essayez de modifier vos critères de recherche</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRoutes.map((route) => (
                <div key={route.id} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                  {/* Carousel de photos */}
                  {route.photos && route.photos.length > 0 && (
                    <div className="relative h-48 bg-gray-200">
                      <img
                        src={route.photos[currentPhotoIndex[route.id] || 0]}
                        alt={`Photo ${(currentPhotoIndex[route.id] || 0) + 1} de ${route.name}`}
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Overlay sombre pour la lisibilité */}
                      <div className="absolute inset-0 bg-black bg-opacity-40"></div>
                      
                      {/* Contrôles du carousel */}
                      {route.photos.length > 1 && (
                        <>
                          <button
                            onClick={() => prevPhoto(route.id, route.photos!.length)}
                            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/30 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black/50 transition-colors"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => nextPhoto(route.id, route.photos!.length)}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/30 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black/50 transition-colors"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          
                          {/* Indicateurs de photos */}
                          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                            {route.photos.map((_, index) => (
                              <button
                                key={index}
                                onClick={() => setCurrentPhotoIndex(prev => ({ ...prev, [route.id]: index }))}
                                className={`w-2 h-2 rounded-full transition-colors ${
                                  index === (currentPhotoIndex[route.id] || 0)
                                    ? 'bg-white'
                                    : 'bg-white/50'
                                }`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                      
                      {/* Informations principales sur la photo */}
                      <div className="absolute inset-0 p-4 flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-1 drop-shadow-lg">{route.name}</h3>
                            <p className="text-white/90 text-sm drop-shadow-lg">{route.location}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {/* Boutons admin */}
                            {isAdmin && (
                              <>
                                <button
                                  onClick={() => onEditRoute?.(route.id)}
                                  className="bg-black/30 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black/50 transition-colors"
                                  title="Modifier l'itinéraire"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => onDeleteRoute?.(route.id)}
                                  className="bg-red-500/80 backdrop-blur-sm text-white p-2 rounded-full hover:bg-red-600/80 transition-colors"
                                  title="Supprimer l'itinéraire"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => toggleExpanded(route.id)}
                              className="bg-black/30 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black/50 transition-colors"
                            >
                              {expandedRoutes.has(route.id) ? (
                                <ChevronUp className="w-5 h-5" />
                              ) : (
                                <ChevronDown className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          {/* Badges */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm text-white border border-white/30">
                              {getActivityIcon(route.activity)} {route.activity === 'walking' ? 'À pied' : route.activity === 'cycling' ? 'Vélo' : 'Mixte'}
                            </span>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm text-white border border-white/30`}>
                              {getDifficultyLabel(route.difficulty)}
                            </span>
                          </div>
                          
                          {/* Distance */}
                          <div className="flex items-center text-white">
                            <MapPin className="w-4 h-4 mr-2" />
                            <span className="text-lg font-semibold drop-shadow-lg">{route.distance.toFixed(1)} km</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Carte sans photo */}
                  {(!route.photos || route.photos.length === 0) && (
                    <>
                      {/* Carte avec photo en arrière-plan */}
                      <div 
                        className="relative h-48 bg-cover bg-center"
                        style={{
                          backgroundImage: 'linear-gradient(135deg, #10b981, #059669)'
                        }}
                      >
                        {/* Overlay avec informations principales */}
                        <div className="absolute inset-0 p-4 flex flex-col justify-between">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-white mb-1 drop-shadow-lg">{route.name}</h3>
                              <p className="text-white/90 text-sm drop-shadow-lg">{route.location}</p>
                            </div>
                            <button
                              onClick={() => toggleExpanded(route.id)}
                              className="bg-black/30 backdrop-blur-sm text-white p-2 rounded-full hover:bg-black/50 transition-colors"
                            >
                              {expandedRoutes.has(route.id) ? (
                                <ChevronUp className="w-5 h-5" />
                              ) : (
                                <ChevronDown className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                          
                          <div className="space-y-3">
                            {/* Badges */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm text-white border border-white/30">
                                {getActivityIcon(route.activity)} {route.activity === 'walking' ? 'À pied' : route.activity === 'cycling' ? 'Vélo' : 'Mixte'}
                              </span>
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm text-white border border-white/30`}>
                                {getDifficultyLabel(route.difficulty)}
                              </span>
                            </div>
                            
                            {/* Distance */}
                            <div className="flex items-center text-white">
                              <MapPin className="w-4 h-4 mr-2" />
                              <span className="text-lg font-semibold drop-shadow-lg">{route.distance.toFixed(1)} km</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                  {/* Description sous la photo */}
                  {route.description && (
                    <div className="p-4 bg-white border-b border-gray-100">
                      <p className="text-gray-700 text-sm leading-relaxed">{route.description}</p>
                    </div>
                  )}

                  {/* Détails déroulants */}
                  {expandedRoutes.has(route.id) && (
                    <div className="p-4 bg-gray-50">
                      {/* Aperçu de l'itinéraire */}
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Aperçu du tracé</h4>
                        <RouteMiniMap
                          coordinates={route.coordinates}
                          name={route.name}
                          photo={route.photos?.[0]}
                        />
                      </div>

                      {/* Statistiques */}
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="col-span-2">
                          <h4 className="text-sm font-medium text-gray-700 mb-3">Statistiques</h4>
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

                      {/* Date de publication */}
                      <div className="text-xs text-gray-500">
                        Publié le {route.createdAt.toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </div>

                    </div>
                  )}
                  
                  {/* Bouton Voir itinéraire */}
                  <div className="p-4 bg-white border-t border-gray-100">
                    <button
                      onClick={() => onViewRoute(route)}
                      className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center"
                    >
                      <Eye className="w-5 h-5 mr-2" />
                      Voir l'itinéraire
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExplorerModal;