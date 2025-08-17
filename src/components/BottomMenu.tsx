import React from 'react';
import { Menu, Map, Compass } from 'lucide-react';

interface BottomMenuProps {
  onMenuToggle: () => void;
  onRoutesToggle: () => void;
  onExplorerToggle: () => void;
}

const BottomMenu: React.FC<BottomMenuProps> = ({
  onMenuToggle,
  onRoutesToggle,
  onExplorerToggle
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-[1500] bg-white border-t border-gray-200 px-4 py-3 safe-area-bottom">
      <div className="flex items-center justify-center max-w-md mx-auto space-x-6">
        <button
          onClick={onExplorerToggle}
          className="flex flex-col items-center p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Compass className="w-6 h-6 text-gray-600 mb-1" />
          <span className="text-xs text-gray-600">Explorer</span>
        </button>
        <button
          onClick={onRoutesToggle}
          className="flex flex-col items-center p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Map className="w-6 h-6 text-gray-600 mb-1" />
          <span className="text-xs text-gray-600">Mes itinéraires</span>
        </button>
        <button
          onClick={onMenuToggle}
          className="flex flex-col items-center p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6 text-gray-600 mb-1" />
          <span className="text-xs text-gray-600">Menu</span>
        </button>
      </div>
    </div>
  );
};

export default BottomMenu;