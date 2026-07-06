import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { GameSettings, GameState, Team, Word, Category, CategoryId, Difficulty, TEAM_COLORS } from '@/types/game';
import { getRandomWord } from '@/lib/wordSelection';
import { FALLBACK_CATEGORIES, FALLBACK_WORDS } from '@/data/fallbackWords';
import { supabase } from '@/integrations/supabase/client';
import {
  fetchCategories,
  fetchWords,
  insertWord,
  updateWordRow,
  deleteWordRow,
  insertCategory,
} from '@/integrations/supabase/words';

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

  // Word & Category Management
  allWords: Word[];
  categories: Category[];
  visibleCategories: Category[];
  dataLoading: boolean;
  addWord: (word: Omit<Word, 'id'>) => Promise<Word>;
  removeWord: (id: string) => Promise<void>;
  updateWord: (id: string, updates: Partial<Word>) => Promise<void>;
  addCategory: (name: string, icon: string) => Promise<Category>;

  // Computed
  currentTeam: Team | null;
  availableWordsCount: number;
  remainingWordsCount: number;
  isGameComplete: boolean;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [words, setWords] = useState<Word[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [defaultsInitialized, setDefaultsInitialized] = useState(false);

  // Fetch words + categories once on mount (or fall back to bundled data if
  // Supabase isn't configured / the fetch fails).
  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!supabase) {
        if (!cancelled) {
          setCategories(FALLBACK_CATEGORIES);
          setWords(FALLBACK_WORDS);
          setDataLoading(false);
        }
        return;
      }
      try {
        const [cats, ws] = await Promise.all([fetchCategories(), fetchWords()]);
        if (!cancelled) {
          setCategories(cats);
          setWords(ws);
        }
      } catch (error) {
        console.error('Failed to load words/categories from Supabase', error);
        if (!cancelled) {
          setCategories(FALLBACK_CATEGORIES);
          setWords(FALLBACK_WORDS);
        }
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // A category only counts as "visible" (shown in the selector grid, counted
  // by "select all") once at least one word references it.
  const visibleCategories = categories.filter((c) => words.some((w) => w.category === c.id));

  // Settings state
  const [settings, setSettings] = useState<GameSettings>({
    difficulty: 'children',
    categories: [],
    timerSeconds: 60,
    cardsPerTurn: null,
    rounds: 3,
    teams: [
      { id: 'team-1', name: 'קבוצה 1', score: 0, color: TEAM_COLORS[0] },
      { id: 'team-2', name: 'קבוצה 2', score: 0, color: TEAM_COLORS[1] },
    ],
  });

  // Default settings.categories to "all visible categories" once data has
  // loaded (can't hardcode ids anymore now that they're DB-generated uuids).
  useEffect(() => {
    if (!dataLoading && !defaultsInitialized) {
      setSettings((s) => ({ ...s, categories: visibleCategories.map((c) => c.id) }));
      setDefaultsInitialized(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataLoading, defaultsInitialized]);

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
    const availableWords = words.filter(
      (word) =>
        settings.categories.includes(word.category) &&
        word.difficulty === newDifficulty
    );
    const newWord = getRandomWord(availableWords, gameState.usedWordIds);
    setGameState(s => ({ ...s, currentWord: newWord, isCardFlipped: false }));
  }, [words, settings.categories, gameState.usedWordIds]);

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
    setSettings(s => ({ ...s, categories: visibleCategories.map(c => c.id) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleCategories]);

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
    return words.filter(
      (word) =>
        settings.categories.includes(word.category) &&
        word.difficulty === settings.difficulty
    );
  }, [words, settings.categories, settings.difficulty]);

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

  // Word & category management — all real Supabase calls; state is patched
  // from the response rather than refetching the whole list.
  const addWord = useCallback(async (word: Omit<Word, 'id'>): Promise<Word> => {
    const newWord = await insertWord(word);
    setWords(ws => [...ws, newWord]);
    return newWord;
  }, []);

  const removeWord = useCallback(async (id: string): Promise<void> => {
    await deleteWordRow(id);
    setWords(ws => ws.filter(w => w.id !== id));
  }, []);

  const updateWord = useCallback(async (id: string, updates: Partial<Word>): Promise<void> => {
    const updated = await updateWordRow(id, updates);
    setWords(ws => ws.map(w => w.id === id ? updated : w));
  }, []);

  const addCategory = useCallback(async (name: string, icon: string): Promise<Category> => {
    const newCategory = await insertCategory(name, icon);
    setCategories(cs => [...cs, newCategory]);
    return newCategory;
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
        allWords: words,
        categories,
        visibleCategories,
        dataLoading,
        addWord,
        removeWord,
        updateWord,
        addCategory,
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
