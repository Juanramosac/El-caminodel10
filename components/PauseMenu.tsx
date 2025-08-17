import React from 'react';

interface PauseMenuProps {
    onContinue: () => void;
    onRestart: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({ onContinue, onRestart }) => {
    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-gray-800 border border-cyan-700 rounded-lg shadow-2xl p-8 text-center w-full max-w-sm">
                <h2 className="text-3xl font-display text-cyan-400 mb-6">Juego en Pausa</h2>
                <div className="space-y-4">
                     <button
                        onClick={onContinue}
                        className="w-full px-8 py-4 bg-cyan-800/60 border border-cyan-700 rounded-md hover:bg-cyan-700/50 hover:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all duration-300"
                    >
                        <span className="text-xl font-bold">Continuar</span>
                    </button>
                    <button
                        onClick={onRestart}
                        className="w-full px-8 py-4 bg-red-800/60 border border-red-700 rounded-md hover:bg-red-700/50 hover:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all duration-300"
                    >
                        <span className="text-xl font-bold">Reiniciar Carrera</span>
                    </button>
                </div>
            </div>
        </div>
    );
};