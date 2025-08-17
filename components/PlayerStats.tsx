import React from 'react';

interface PlayerStatsProps {
  age: number;
  currentTeam: string;
}

export const PlayerStats: React.FC<PlayerStatsProps> = ({ age, currentTeam }) => {
  return (
    <div className="bg-black/50 border border-gray-700 rounded-lg p-4 animate-fade-in">
      <div className="grid grid-cols-2 gap-4 text-center">
        <div>
          <p className="text-sm text-gray-400 font-display uppercase tracking-wider">Edad</p>
          <p className="text-lg font-bold text-cyan-400">{age}</p>
        </div>
        <div>
          <p className="text-sm text-gray-400 font-display uppercase tracking-wider">Equipo</p>
          <p className="text-lg font-bold text-cyan-400 truncate">{currentTeam}</p>
        </div>
      </div>
    </div>
  );
};