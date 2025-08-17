export type PlayerGender = 'hombre' | 'mujer';
export type GameStatus = 'character-selection' | 'playing' | 'game-over' | 'error';

export interface Scene {
  description: string;
  choices: string[];
  imagePrompt: string;
  team: string;
  isGameOver?: boolean;
}

export interface GameState {
  gameStatus: GameStatus;
  playerGender: PlayerGender | null;
  age: number;
  season: number;
  chapter: number;
  currentTeam: string;
  storyHistory: string[];
  currentSceneDescription: string;
  currentImagePrompt: string;
  choices: string[];
}