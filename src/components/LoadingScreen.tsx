import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';

interface LoadingScreenProps {
  onComplete: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 via-yellow-300 to-yellow-200 flex flex-col items-center justify-center p-8">
      <div className="flex flex-col items-center justify-center text-center mb-12">
        <div className="relative mb-8 flex justify-center">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl p-3 mx-auto">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <rect x="47" y="10" width="6" height="80" fill="#B8860B" rx="3"/>
              <path d="M20 25 L45 25 L50 30 L45 35 L20 35 L15 30 Z" fill="#2F4F4F"/>
              <path d="M55 20 L80 20 L85 25 L80 30 L55 30 L50 25 Z" fill="#4682B4"/>
              <path d="M55 40 L85 40 L90 45 L85 50 L55 50 L50 45 Z" fill="#FFD700"/>
            </svg>
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-4 text-center">JPL</h1>
        <p className="text-white text-lg text-center">Votre plein air commence ici</p>
      </div>

      <div className="w-64 bg-white/30 rounded-full h-2 mb-4 mx-auto">
        <div 
          className="bg-white h-2 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-white text-sm text-center">{progress}% - Chargement...</p>
    </div>
  );
};

export default LoadingScreen;