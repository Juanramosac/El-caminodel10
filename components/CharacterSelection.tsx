import React from 'react';
import type { PlayerGender } from '../types';

interface CharacterSelectionProps {
  onGenderSelect: (gender: PlayerGender) => void;
}

export const CharacterSelection: React.FC<CharacterSelectionProps> = ({ onGenderSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center bg-black/50 border border-gray-700 rounded-lg p-8 animate-fade-in">
      <h2 className="text-3xl font-display text-cyan-400 mb-2">Elige tu Protagonista</h2>
      <p className="text-gray-400 mb-8">Tu elección definirá el comienzo de tu historia.</p>
      <div className="flex gap-6">
        <button
          onClick={() => onGenderSelect('hombre')}
          className="px-8 py-4 bg-gray-800/60 border border-gray-700 rounded-md hover:bg-cyan-900/50 hover:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all duration-300"
        >
          <span className="text-2xl font-bold">Hombre</span>
        </button>
        <button
          onClick={() => onGenderSelect('mujer')}
          className="px-8 py-4 bg-gray-800/60 border border-gray-700 rounded-md hover:bg-pink-900/50 hover:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition-all duration-300"
        >
          <span className="text-2xl font-bold">Mujer</span>
        </button>
      </div>
    </div>
  );
};
