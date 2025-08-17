import React, { useState, useEffect } from 'react';
import { X, Camera, MapPin, Clock, Gauge, TrendingUp, TrendingDown } from 'lucide-react';
import { Route } from '../../types';

interface RouteFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (route: Omit<Route, 'id' | 'createdAt'>) => void;
  importedRoute?: {
    coordinates: [number, number][];
    name: string;
    distance: number;
  } | null;
  trackingData: {
    distance: number;
    duration: string;
    averageSpeed: number;
    maxSpeed: number;
    elevationGain: number;
    elevationLoss: number;
    coordinates: [number, number][];
  };
}

const RouteForm: React.FC<RouteFormProps> = ({ 
  isOpen, 
  onClose, 
  onSave,
  importedRoute,
  trackingData 
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [activity, setActivity] = useState<'walking' | 'cycling' | 'mixed'>('walking');
  const [difficulty, setDifficulty] = useState<'easy' | 'moderate' | 'hard'>('easy');
  const [photos, setPhotos] = useState<string[]>([]);

  // Réinitialiser le formulaire à chaque ouverture
  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setLocation('');
      setActivity('walking');
      setDifficulty('easy');
      setPhotos([]);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !location.trim()) {
      alert('Veuillez remplir le nom et le lieu de l\'itinéraire');
      return;
    }
    
    // Déterminer les coordonnées et distance à utiliser
    let finalCoordinates = trackingData.coordinates;
    let finalDistance = trackingData.distance;
    
    // Utiliser les données importées si disponibles
    if (importedRoute && importedRoute.coordinates && importedRoute.coordinates.length >= 2) {
      finalCoordinates = importedRoute.coordinates;
      finalDistance = importedRoute.distance;
    }
    
    // Vérifier qu'on a des coordonnées valides
    if (!finalCoordinates || finalCoordinates.length < 2) {
      alert('Aucun tracé valide trouvé. Veuillez tracer un parcours ou importer un fichier GPX/KML.');
      return;
    }
    
    const routeToSave = {
      name: name.trim(),
      description: description.trim(),
      location: location.trim(),
      activity,
      difficulty,
      photos,
      distance: trackingData.distance,
      duration: trackingData.duration,
      averageSpeed: trackingData.averageSpeed,
      maxSpeed: trackingData.maxSpeed,
      elevationGain: trackingData.elevationGain,
      elevationLoss: trackingData.elevationLoss,
      coordinates: finalCoordinates
    };
    
    onSave(routeToSave);
    
    setName('');
    setDescription('');
    setLocation('');
    setActivity('walking');
    setDifficulty('easy');
    setPhotos([]);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotos(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-black bg-opacity-50 flex items-end">
      <div className="w-full bg-white rounded-t-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Enregistrer l'itinéraire</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom de l'itinéraire
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Nom de votre parcours"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lieu
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Lieu de départ ou région"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              placeholder="Décrivez votre parcours, les points d'intérêt, la difficulté..."
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Photos (optionnelles)
            </label>
            <label className="block w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-green-500 transition-colors">
              <Camera className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <span className="text-sm text-gray-500">Cliquez pour ajouter des photos</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {photos.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {photos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={photo}
                      alt={`Photo ${index + 1} de l'itinéraire`}
                      className="w-full h-20 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 shadow-lg"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            {photos.length > 0 && (
              <p className="text-xs text-gray-500 mt-2">
                {photos.length} photo{photos.length > 1 ? 's' : ''} ajoutée{photos.length > 1 ? 's' : ''}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Activité
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'walking', label: '🚶 À pied' },
                { value: 'cycling', label: '🚴 Vélo' },
                { value: 'mixed', label: '🔄 Mixte' }
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setActivity(option.value as any)}
                  className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                    activity === option.value
                     ? 'border-yellow-400 bg-yellow-50 text-yellow-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Difficulté
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'easy', label: '🟢 Facile' },
                { value: 'moderate', label: '🟡 Modéré' },
                { value: 'hard', label: '🔴 Difficile' }
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDifficulty(option.value as any)}
                  className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                    difficulty === option.value
                     ? 'border-yellow-400 bg-yellow-50 text-yellow-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h3 className="font-medium text-gray-700">Statistiques du parcours</h3>
            
            {importedRoute && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                <p className="text-sm text-blue-700 font-medium">📁 Fichier importé: {importedRoute.name}</p>
                <p className="text-xs text-blue-600">{importedRoute.coordinates.length} points GPS</p>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center">
                <MapPin className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Distance</p>
                  <p className="font-semibold">
                    {(importedRoute?.distance || trackingData.distance).toFixed(2)} km
                  </p>
                </div>
              </div>

              <div className="flex items-center">
                <Clock className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Temps</p>
                  <p className="font-semibold">{trackingData.duration}</p>
                </div>
              </div>

              <div className="flex items-center">
                <Gauge className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Vitesse moy.</p>
                  <p className="font-semibold">{trackingData.averageSpeed.toFixed(1)} km/h</p>
                </div>
              </div>

              <div className="flex items-center">
                <Gauge className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Vitesse max</p>
                  <p className="font-semibold">{trackingData.maxSpeed.toFixed(1)} km/h</p>
                </div>
              </div>

              <div className="flex items-center">
                <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Dénivelé +</p>
                  <p className="font-semibold">{trackingData.elevationGain}m</p>
                </div>
              </div>

              <div className="flex items-center">
                <TrendingDown className="w-4 h-4 text-red-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Dénivelé -</p>
                  <p className="font-semibold">{trackingData.elevationLoss}m</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
             className="flex-1 bg-yellow-500 text-white py-4 rounded-lg font-medium hover:bg-yellow-600 transition-colors"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RouteForm;