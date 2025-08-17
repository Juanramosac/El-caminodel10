import React, { useState, useCallback } from 'react';
import { SceneDisplay } from './components/SceneDisplay';
import { StoryPanel } from './components/StoryPanel';
import { CharacterSelection } from './components/CharacterSelection';
import { PlayerStats } from './components/PlayerStats';
import { PauseMenu } from './components/PauseMenu';
import { generateInitialScene, generateNextScene, generateImage } from './services/geminiService';
import type { GameState, PlayerGender } from './types';

const PauseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 0 1 .75-.75H9a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75H7.5a.75.75 0 0 1-.75-.75V5.25Zm7.5 0a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75V5.25Z" clipRule="evenodd" />
    </svg>
);


const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    gameStatus: 'character-selection',
    playerGender: null,
    age: 0,
    season: 0,
    chapter: 0,
    currentTeam: '',
    storyHistory: [],
    currentSceneDescription: '',
    currentImagePrompt: '',
    choices: [],
  });
  const [currentImageUrl, setCurrentImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const startGame = useCallback(async (gender: PlayerGender) => {
    setGameState(prev => ({ ...prev, gameStatus: 'playing' }));
    setIsLoading(true);
    setError(null);
    setCurrentImageUrl('');
    try {
      const initialScene = await generateInitialScene(gender);
      const imageUrl = await generateImage(initialScene.imagePrompt);

      setGameState({
        gameStatus: 'playing',
        playerGender: gender,
        age: 16,
        season: 1,
        chapter: 1,
        currentTeam: initialScene.team,
        storyHistory: [`El protagonista es un ${gender} de 16 años, jugando para ${initialScene.team}.`],
        currentSceneDescription: initialScene.description,
        currentImagePrompt: initialScene.imagePrompt,
        choices: initialScene.choices,
      });
      setCurrentImageUrl(imageUrl);
    } catch (err) {
      console.error('Failed to start game:', err);
      setError('No se pudo iniciar la aventura. La IA podría estar descansando. Por favor, inténtalo de nuevo.');
      setGameState(prev => ({ ...prev, gameStatus: 'error' }));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handlePlayerAction = async (action: string) => {
    setIsLoading(true);
    setError(null);
    setCurrentImageUrl('');
    window.speechSynthesis.cancel();

    const newStoryHistory = [
      ...gameState.storyHistory,
      `Escena (Edad ${gameState.age}, Equipo: ${gameState.currentTeam}): ${gameState.currentSceneDescription}`,
      `El jugador eligió: ${action}`,
    ];

    let nextChapter = gameState.chapter + 1;
    let nextAge = gameState.age;

    if (nextChapter > 20) {
      nextChapter = 1;
      nextAge +=1;
    }

    try {
      const { playerGender, age, season, chapter, currentTeam } = gameState;
      const nextScene = await generateNextScene({
          storyHistory: newStoryHistory,
          gender: playerGender!,
          age: age,
          season: season,
          chapter: chapter,
          currentTeam: currentTeam,
      });
      
      const imageUrl = await generateImage(nextScene.imagePrompt);

      if (nextScene.isGameOver) {
        setGameState(prev => ({
            ...prev,
            gameStatus: 'game-over',
            currentSceneDescription: nextScene.description,
            currentTeam: nextScene.team,
            choices: [],
        }));
      } else {
        setGameState({
          ...gameState,
          storyHistory: newStoryHistory,
          currentSceneDescription: nextScene.description,
          currentImagePrompt: nextScene.imagePrompt,
          choices: nextScene.choices,
          chapter: nextChapter,
          age: nextAge,
          currentTeam: nextScene.team,
        });
      }

      setCurrentImageUrl(imageUrl);
    } catch (err) {
      console.error('Failed to advance story:', err);
      setError('La historia tomó un giro inesperado y llegó a un callejón sin salida. Intenta esa elección de nuevo o reinicia.');
    } finally {
      setIsLoading(false);
    }
  };

  const restartGame = () => {
    setGameState({
        gameStatus: 'character-selection',
        playerGender: null,
        age: 0,
        season: 0,
        chapter: 0,
        currentTeam: '',
        storyHistory: [],
        currentSceneDescription: '',
        currentImagePrompt: '',
        choices: [],
    });
    setCurrentImageUrl('');
    setError(null);
    setIsLoading(false);
    setIsPaused(false);
  }

  const renderContent = () => {
    switch (gameState.gameStatus) {
      case 'character-selection':
        return <CharacterSelection onGenderSelect={startGame} />;
      case 'playing':
      case 'game-over':
        return (
          <>
            <PlayerStats 
              age={gameState.age}
              currentTeam={gameState.currentTeam}
            />
            <main className="flex flex-col gap-8 mt-4">
              <div className="animate-fade-in">
                <SceneDisplay imageUrl={currentImageUrl} isLoading={isLoading} />
              </div>
              <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
                <StoryPanel
                  description={gameState.currentSceneDescription}
                  choices={gameState.choices}
                  onChoiceSelected={handlePlayerAction}
                  isLoading={isLoading}
                  onRestart={restartGame}
                  isGameOver={gameState.gameStatus === 'game-over'}
                />
              </div>
            </main>
          </>
        );
      case 'error':
        return null;
      default:
        return <p>Cargando...</p>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
       {isPaused && <PauseMenu onContinue={() => setIsPaused(false)} onRestart={restartGame} />}
      <div className="max-w-4xl mx-auto">
        <header className="relative text-center mb-8 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-cyan-400 tracking-wider">
            El Camino del 10
          </h1>
          <p className="text-gray-400 mt-2 text-lg">Forja tu leyenda en el campo de juego</p>
          {gameState.gameStatus === 'playing' && (
             <button 
                onClick={() => setIsPaused(true)}
                className="absolute top-0 right-0 p-2 text-gray-400 hover:text-white transition-colors"
                aria-label="Pausar el juego"
            >
                <PauseIcon />
            </button>
          )}
        </header>

        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6 text-center animate-fade-in">
            <p className="font-bold">Ocurrió un Error</p>
            <p>{error}</p>
            <button onClick={restartGame} className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md">Reiniciar</button>
          </div>
        )}

        {renderContent()}
      </div>
    </div>
  );
};

export default App;