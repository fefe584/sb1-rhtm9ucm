import React, { useState } from 'react';
import { X } from 'lucide-react';
import { POI } from '../../types';

interface POIFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPOI: (type: POI['type']) => void;
}

const POIForm: React.FC<POIFormProps> = ({ isOpen, onClose, onAddPOI }) => {
  const poiTypes = [
    { type: 'crossroads', label: '🛤️ Croisement de chemins', icon: '🛤️' },
    { type: 'shelter', label: '🏠 Refuge', icon: '🏠' },
    { type: 'viewpoint', label: '🌄 Point de vue', icon: '🌄' },
    { type: 'visit', label: '🏛️ À visiter', icon: '🏛️' },
    { type: 'wc', label: '🚻 Toilettes', icon: '🚻' },
    { type: 'picnic', label: '🧺 Table de pique-nique', icon: '🧺' },
    { type: 'parking', label: '🅿️ Parking', icon: '🅿️' },
  ] as const;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-black bg-opacity-50 flex items-end">
      <div className="w-full bg-white rounded-t-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Points d'intérêt</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-gray-600 mb-6">
            Sélectionnez un type de point d'intérêt à ajouter à votre position actuelle
          </p>

          <div className="space-y-3">
            {poiTypes.map((poi) => (
              <button
                key={poi.type}
                onClick={() => {
                  onAddPOI(poi.type);
                  onClose();
                }}
                className="w-full p-4 text-left border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors flex items-center space-x-3"
              >
                <span className="text-2xl">{poi.icon}</span>
                <span className="font-medium">{poi.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default POIForm;