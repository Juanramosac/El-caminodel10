import React, { useState, useEffect } from 'react';
import { LoadingSpinner } from './LoadingSpinner';

interface StoryPanelProps {
  description: string;
  choices: string[];
  onChoiceSelected: (choice: string) => void;
  isLoading: boolean;
  onRestart: () => void;
  isGameOver: boolean;
}

const PlayIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.647c1.295.742 1.295 2.545 0 3.286L7.279 20.99c-1.25.717-2.779-.217-2.779-1.643V5.653Z" clipRule="evenodd" />
    </svg>
);

const StopIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path fillRule="evenodd" d="M4.5 7.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9Z" clipRule="evenodd" />
    </svg>
);


const ChoiceButton: React.FC<{
  choice: string;
  onClick: () => void;
  disabled: boolean;
}> = ({ choice, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="w-full text-left p-4 bg-gray-800/60 border border-gray-700 rounded-md hover:bg-cyan-900/50 hover:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-800/60 disabled:hover:border-gray-700"
  >
    {choice}
  </button>
);

export const StoryPanel: React.FC<StoryPanelProps> = ({
  description,
  choices,
  onChoiceSelected,
  isLoading,
  onRestart,
  isGameOver,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [description]);

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else if (description && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(description);
      const voices = window.speechSynthesis.getVoices();
      const spanishVoice = voices.find(voice => voice.lang.startsWith('es'));
      if (spanishVoice) {
        utterance.voice = spanishVoice;
      }
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  return (
    <div className="h-full bg-black/50 backdrop-blur-sm border border-gray-700 rounded-lg shadow-lg p-6 flex flex-col">
      <div className="flex-grow overflow-y-auto pr-2">
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-display text-cyan-400">{isGameOver ? "Fin de la Carrera" : "Escena Actual"}</h2>
            <button 
                onClick={handleToggleSpeech}
                disabled={isLoading || !description}
                className="text-cyan-400 hover:text-cyan-300 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
                aria-label={isSpeaking ? "Detener narración" : "Leer descripción en voz alta"}
            >
                {isSpeaking ? <StopIcon /> : <PlayIcon />}
            </button>
        </div>
        {isLoading && !description ? (
          <div className="space-y-2 animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-5/6"></div>
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
          </div>
        ) : (
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap animate-fade-in">
            {description}
          </p>
        )}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-700">
        {isGameOver ? (
            <div className="text-center animate-fade-in">
                <h3 className="text-xl font-display text-red-400 mb-4">Tu leyenda ha llegado a su fin.</h3>
                 <button 
                  onClick={onRestart}
                  className="w-full text-center mt-4 p-3 bg-cyan-800/60 border border-cyan-700 rounded-md hover:bg-cyan-700/50 hover:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all duration-300"
                >
                  Comenzar una Nueva Carrera
                </button>
            </div>
        ) : (
          <>
            <h3 className="text-xl font-display text-cyan-400 mb-4">Tu Movimiento</h3>
            {isLoading ? (
                <div className="flex items-center justify-center text-gray-400">
                    <LoadingSpinner />
                    <span className="ml-3">Generando siguiente capítulo...</span>
                </div>
            ) : (
                <div className="space-y-3 animate-fade-in">
                  {choices.map((choice, index) => (
                    <ChoiceButton
                      key={index}
                      choice={choice}
                      onClick={() => onChoiceSelected(choice)}
                      disabled={isLoading}
                    />
                  ))}
                </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};