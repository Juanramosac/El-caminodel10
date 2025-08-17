import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';

interface SceneDisplayProps {
  imageUrl: string;
  isLoading: boolean;
}

export const SceneDisplay: React.FC<SceneDisplayProps> = ({ imageUrl, isLoading }) => {
  return (
    <div className="aspect-video w-full bg-black/50 rounded-lg shadow-2xl overflow-hidden border-2 border-gray-700 relative flex items-center justify-center">
      {isLoading && !imageUrl && (
        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-800/50 animate-pulse">
            <LoadingSpinner />
            <p className="mt-4 font-display tracking-widest">ILUSTRANDO ESCENA...</p>
        </div>
      )}
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Escena generada"
          className="w-full h-full object-cover transition-opacity duration-1000 animate-fade-in"
        />
      )}
      {!isLoading && !imageUrl && (
          <div className="w-full h-full flex items-center justify-center text-gray-500 bg-gray-800">
            <p>No se pudo cargar la imagen.</p>
          </div>
      )}
    </div>
  );
};