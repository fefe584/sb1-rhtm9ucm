import React, { useState } from 'react';
import { X, LogOut, User, Settings, Info } from 'lucide-react';

interface MenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  userName?: string;
  userEmail?: string;
}

const MenuModal: React.FC<MenuModalProps> = ({ 
  isOpen, 
  onClose, 
  onLogout,
  userName,
  userEmail 
}) => {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    onLogout();
    setShowLogoutConfirm(false);
    onClose();
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-black bg-opacity-50 flex items-end">
      <div className="w-full bg-white rounded-t-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Menu</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Options du menu */}
          <div className="space-y-3 mb-6">
            <button className="w-full flex items-center p-4 text-left border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors">
              <Settings className="w-5 h-5 text-gray-500 mr-3" />
              <div>
                <p className="font-medium text-gray-800">Paramètres</p>
                <p className="text-sm text-gray-600">Gérer vos préférences</p>
              </div>
            </button>

            <button className="w-full flex items-center p-4 text-left border border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors">
              <Info className="w-5 h-5 text-gray-500 mr-3" />
              <div>
                <p className="font-medium text-gray-800">À propos</p>
                <p className="text-sm text-gray-600">JPL - GPS & Randonnée v1.0</p>
              </div>
            </button>
          </div>

          {/* Bouton de déconnexion */}
          <div className="border-t pt-6">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center p-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Se déconnecter
            </button>
          </div>
        </div>
      </div>

      {/* Boîte de dialogue de confirmation personnalisée */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[2100] bg-black bg-opacity-60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
              Voulez-vous vraiment vous déconnecter ?
            </h3>
            
            <div className="flex gap-3">
              <button
                onClick={cancelLogout}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 bg-red-500 text-white py-3 rounded-lg font-medium hover:bg-red-600 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuModal;