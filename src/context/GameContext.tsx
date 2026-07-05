import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { GameSettings, GameState, Team, Word, CategoryId, Difficulty, TEAM_COLORS } from '@/types/game';
import { getRandomWord } from '@/lib/wordSelection';
import { FALLBACK_CATEGORIES as CATEGORIES, FALLBACK_WORDS as ALL_WORDS } from '@/data/fallbackWords';

interface GameContextType {
  // Settings
  settings: GameSettings;
  setDifficulty: (difficulty: Difficulty) => void;
  refreshCard: (newDifficulty: Difficulty) => void;
  toggleCategory: (category: CategoryId) => void;
  selectAllCategories: () => void;
  setTimerSeconds: (seconds: number | null) => void;
  setCardsPerTurn: (cards: number | null) => void;
  setRounds: (rounds: number | null) => void;
  setTeams: (teams: Team[]) => void;
  addTeam: () => void;
  removeTeam: (id: string) => void;
  updateTeamName: (id: string, name: string) => void;
  
  // Game State
  gameState: GameState;
  startGame: () => void;
  endGame: () => void;
  nextCard: (scored: boolean) => void;
  flipCard: () => void;
  nextTeam: () => boolean; // returns true if game ended
  confirmTransition: () => void;
  resetRound: () => void;
  
  // Word Management
  allWords: Word[];
  addWord: (word: Omit<Word, 'id'>) => void;
  removeWord: (id: string) => void;
  updateWord: (id: string, updates: Partial<Word>) => void;
  
  // Computed
  currentTeam: Team | null;
  availableWordsCount: number;
  remainingWordsCount: number;
  isGameComplete: boolean;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  // Custom words storage
  const [customWords, setCustomWords] = useState<Word[]>([]);
  const [deletedWordIds, setDeletedWordIds] = useState<Set<string>>(new Set());
  
  const allWords = [
    ...ALL_WORDS.filter(w => !deletedWordIds.has(w.id)),
    ...customWords,
  ];

  // Settings state
  const [settings, setSettings] = useState<GameSettings>({
    difficulty: 'children',
    categories: ['animals', 'professions', 'sports', 'food', 'movies', 'actions', 'places', 'objects'],
    timerSeconds: 60,
    cardsPerTurn: null,
    rounds: 3,
    teams: [
      { id: 'team-1', name: 'קבוצה 1', score: 0, color: TEAM_COLORS[0] },
      { id: 'team-2', name: 'קבוצה 2', score: 0, color: TEAM_COLORS[1] },
    ],
  });

  // Game state
  const [gameState, setGameState] = useState<GameState>({
    isPlaying: false,
    currentTeamIndex: 0,
    usedWordIds: new Set(),
    currentWord: null,
    isCardFlipped: false,
    roundScore: 0,
    cardsPlayedThisTurn: 0,
    currentRound: 1,
    turnsPlayedThisRound: 0,
    showingTransition: false,
    nextTeamIndex: null,
  });

  // Settings setters
  const setDifficulty = useCallback((difficulty: Difficulty) => {
    setSettings(s => ({ ...s, difficulty }));
  }, []);

  // Refresh current card with new difficulty (call after changing difficulty)
  const refreshCard = useCallback((newDifficulty: Difficulty) => {
    const availableWords = allWords.filter(
      (word) =>
        settings.categories.includes(word.category) &&
        word.difficulty === newDifficulty
    );
    const newWord = getRandomWord(availableWords, gameState.usedWordIds);
    setGameState(s => ({ ...s, currentWord: newWord, isCardFlipped: false }));
  }, [allWords, settings.categories, gameState.usedWordIds]);

  const toggleCategory = useCallback((category: CategoryId) => {
    setSettings(s => {
      if (s.categories.includes(category)) {
        // Don't allow deselecting the last category
        if (s.categories.length <= 1) return s;
        return { ...s, categories: s.categories.filter(c => c !== category) };
      }
      return { ...s, categories: [...s.categories, category] };
    });
  }, []);

  const selectAllCategories = useCallback(() => {
    setSettings(s => ({ ...s, categories: CATEGORIES.map(c => c.id) }));
  }, []);

  const setTimerSeconds = useCallback((timerSeconds: number | null) => {
    setSettings(s => ({ ...s, timerSeconds }));
  }, []);

  const setCardsPerTurn = useCallback((cardsPerTurn: number | null) => {
    setSettings(s => ({ ...s, cardsPerTurn }));
  }, []);

  const setRounds = useCallback((rounds: number | null) => {
    setSettings(s => ({ ...s, rounds }));
  }, []);

  const setTeams = useCallback((teams: Team[]) => {
    setSettings(s => ({ ...s, teams }));
  }, []);

  const addTeam = useCallback(() => {
    setSettings(s => {
      if (s.teams.length >= 4) return s;
      const newTeam: Team = {
        id: `team-${Date.now()}-${s.teams.length}`,
        name: `קבוצה ${s.teams.length + 1}`,
        score: 0,
        color: TEAM_COLORS[s.teams.length % TEAM_COLORS.length],
      };
      return { ...s, teams: [...s.teams, newTeam] };
    });
  }, []);

  const removeTeam = useCallback((id: string) => {
    setSettings(s => {
      if (s.teams.length <= 2) return s;
      return { ...s, teams: s.teams.filter(t => t.id !== id) };
    });
  }, []);

  const updateTeamName = useCallback((id: string, name: string) => {
    setSettings(s => ({
      ...s,
      teams: s.teams.map(t => t.id === id ? { ...t, name } : t),
    }));
  }, []);

  // Get available words based on current settings
  const getAvailableWords = useCallback(() => {
    return allWords.filter(
      (word) =>
        settings.categories.includes(word.category) &&
        word.difficulty === settings.difficulty
    );
  }, [allWords, settings.categories, settings.difficulty]);

  // Game actions
  const startGame = useCallback(() => {
    const availableWords = getAvailableWords();
    const firstWord = getRandomWord(availableWords, new Set());
    
    // Reset team scores
    setSettings(s => ({
      ...s,
      teams: s.teams.map(t => ({ ...t, score: 0 })),
    }));
    
    setGameState({
      isPlaying: true,
      currentTeamIndex: 0,
      usedWordIds: new Set(),
      currentWord: firstWord,
      isCardFlipped: false,
      roundScore: 0,
      cardsPlayedThisTurn: 0,
      currentRound: 1,
      turnsPlayedThisRound: 0,
      showingTransition: false,
      nextTeamIndex: null,
    });
  }, [getAvailableWords]);

  const endGame = useCallback(() => {
    setGameState(s => ({ ...s, isPlaying: false }));
  }, []);

  const flipCard = useCallback(() => {
    setGameState(s => ({ ...s, isCardFlipped: true }));
  }, []);

  const nextCard = useCallback((scored: boolean) => {
    const availableWords = getAvailableWords();
    
    setGameState(s => {
      const newUsedIds = new Set(s.usedWordIds);
      if (s.currentWord) {
        newUsedIds.add(s.currentWord.id);
      }
      
      const nextWord = getRandomWord(availableWords, newUsedIds);
      const newRoundScore = scored ? s.roundScore + 1 : s.roundScore;
      
      return {
        ...s,
        usedWordIds: newUsedIds,
        currentWord: nextWord,
        isCardFlipped: false,
        roundScore: newRoundScore,
        cardsPlayedThisTurn: s.cardsPlayedThisTurn + 1,
      };
    });
    
    if (scored) {
      setSettings(s => ({
        ...s,
        teams: s.teams.map((t, i) =>
          i === gameState.currentTeamIndex ? { ...t, score: t.score + 1 } : t
        ),
      }));
    }
  }, [getAvailableWords, gameState.currentTeamIndex]);

  const nextTeam = useCallback((): boolean => {
    const teamsCount = settings.teams.length;
    
    // Calculate if game should end based on current state
    const newTurnsPlayed = gameState.turnsPlayedThisRound + 1;
    const isRoundComplete = newTurnsPlayed >= teamsCount;
    const newRound = isRoundComplete ? gameState.currentRound + 1 : gameState.currentRound;
    const shouldEndGame = settings.rounds !== null && isRoundComplete && newRound > settings.rounds;
    
    if (shouldEndGame) {
      setGameState(s => ({ ...s, isPlaying: false }));
      return true;
    }
    
    // Show transition screen
    const nextIndex = (gameState.currentTeamIndex + 1) % teamsCount;
    setGameState(s => ({
      ...s,
      showingTransition: true,
      nextTeamIndex: nextIndex,
      isCardFlipped: false,
    }));
    
    return false;
  }, [settings.teams.length, settings.rounds, gameState.turnsPlayedThisRound, gameState.currentRound, gameState.currentTeamIndex]);

  const confirmTransition = useCallback(() => {
    const availableWords = getAvailableWords();
    const teamsCount = settings.teams.length;
    
    setGameState(s => {
      const newTurnsPlayed = s.turnsPlayedThisRound + 1;
      const isRoundComplete = newTurnsPlayed >= teamsCount;
      const newRound = isRoundComplete ? s.currentRound + 1 : s.currentRound;
      const nextWord = getRandomWord(availableWords, s.usedWordIds);
      
      return {
        ...s,
        currentTeamIndex: s.nextTeamIndex ?? s.currentTeamIndex,
        currentWord: nextWord,
        isCardFlipped: false,
        roundScore: 0,
        cardsPlayedThisTurn: 0,
        currentRound: newRound,
        turnsPlayedThisRound: isRoundComplete ? 0 : newTurnsPlayed,
        showingTransition: false,
        nextTeamIndex: null,
      };
    });
  }, [getAvailableWords, settings.teams.length]);

  const resetRound = useCallback(() => {
    setGameState(s => ({ ...s, roundScore: 0 }));
  }, []);

  // Word management
  const addWord = useCallback((word: Omit<Word, 'id'>) => {
    const newWord: Word = {
      ...word,
      id: `custom-${Date.now()}`,
    };
    setCustomWords(words => [...words, newWord]);
  }, []);

  const removeWord = useCallback((id: string) => {
    if (id.startsWith('custom-')) {
      setCustomWords(words => words.filter(w => w.id !== id));
    } else {
      setDeletedWordIds(ids => new Set([...ids, id]));
    }
  }, []);

  const updateWord = useCallback((id: string, updates: Partial<Word>) => {
    if (id.startsWith('custom-')) {
      setCustomWords(words =>
        words.map(w => w.id === id ? { ...w, ...updates } : w)
      );
      return;
    }
    // Built-in word: soft-delete the original and add an edited copy as a custom word
    const original = ALL_WORDS.find(w => w.id === id);
    if (!original) return;
    setDeletedWordIds(ids => new Set([...ids, id]));
    setCustomWords(words => [...words, { ...original, ...updates, id: `custom-${Date.now()}` }]);
  }, []);

  // Computed values
  const currentTeam = settings.teams[gameState.currentTeamIndex] || null;
  const availableWordsCount = getAvailableWords().length;
  const remainingWordsCount = availableWordsCount - gameState.usedWordIds.size;
  const isGameComplete = settings.rounds 
    ? gameState.currentRound > settings.rounds 
    : remainingWordsCount <= 0;

  return (
    <GameContext.Provider
      value={{
        settings,
        setDifficulty,
        refreshCard,
        toggleCategory,
        selectAllCategories,
        setTimerSeconds,
        setCardsPerTurn,
        setRounds,
        setTeams,
        addTeam,
        removeTeam,
        updateTeamName,
        gameState,
        startGame,
        endGame,
        nextCard,
        flipCard,
        nextTeam,
        confirmTransition,
        resetRound,
        allWords,
        addWord,
        removeWord,
        updateWord,
        currentTeam,
        availableWordsCount,
        remainingWordsCount,
        isGameComplete,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
