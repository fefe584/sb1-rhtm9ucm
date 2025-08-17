import React from 'react';

interface PositionCursorProps {
  position: [number, number];
  heading: number;
  isMoving: boolean;
  accuracy?: number;
}

const PositionCursor: React.FC<PositionCursorProps> = ({ 
  position, 
  heading, 
  isMoving, 
  accuracy 
}) => {
  return (
    <div className="relative">
      {/* Cercle de précision */}
      {accuracy && (
        <div 
          className="absolute rounded-full border-2 border-blue-300 bg-blue-100 opacity-30"
          style={{
            width: `${Math.min(accuracy * 2, 100)}px`,
            height: `${Math.min(accuracy * 2, 100)}px`,
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      )}
      
      {/* Curseur principal */}
      <div className="relative w-6 h-6 flex items-center justify-center">
        {isMoving ? (
          // Flèche directionnelle quand en mouvement
          <div 
            className="w-6 h-6 flex items-center justify-center transition-transform duration-300"
            style={{ transform: `rotate(${heading}deg)` }}
          >
            <div className="relative">
              {/* Corps de la flèche */}
              <div className="w-1 h-4 bg-blue-600 rounded-full"></div>
              {/* Pointe de la flèche */}
              <div 
                className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-0 h-0"
                style={{
                  borderLeft: '4px solid transparent',
                  borderRight: '4px solid transparent',
                  borderBottom: '6px solid #2563eb'
                }}
              ></div>
            </div>
          </div>
        ) : (
          // Point circulaire quand stationnaire
          <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg">
            {/* Point central */}
            <div className="w-1 h-1 bg-white rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
          </div>
        )}
        
        {/* Pulsation pour indiquer la position active */}
        <div className="absolute inset-0 w-6 h-6 bg-blue-400 rounded-full animate-ping opacity-20"></div>
      </div>
    </div>
  );
};

export default PositionCursor;