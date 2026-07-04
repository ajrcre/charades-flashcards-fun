export type Difficulty = 'kids' | 'children' | 'adults';

export type CategoryId = 
  | 'animals'
  | 'professions'
  | 'sports'
  | 'food'
  | 'movies'
  | 'actions'
  | 'places'
  | 'objects';

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
}

export interface Word {
  id: string;
  text: string;
  category: CategoryId;
  difficulty: Difficulty;
  illustration?: string; // Emoji for kids mode
}

export interface Team {
  id: string;
  name: string;
  score: number;
  color: string;
}

export interface GameSettings {
  difficulty: Difficulty;
  categories: CategoryId[];
  timerSeconds: number | null; // null = no timer
  cardsPerTurn: number | null; // null = unlimited
  rounds: number | null; // null = unlimited (until words run out)
  teams: Team[];
}

export interface GameState {
  isPlaying: boolean;
  currentTeamIndex: number;
  usedWordIds: Set<string>;
  currentWord: Word | null;
  isCardFlipped: boolean;
  roundScore: number;
  cardsPlayedThisTurn: number;
  currentRound: number;
  turnsPlayedThisRound: number;
  showingTransition: boolean;
  nextTeamIndex: number | null;
}

export const TEAM_COLORS = [
  '#7c3aed', // purple
  '#f97316', // orange
  '#06b6d4', // cyan
  '#10b981', // green
];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  kids: 'ילדים קטנים (3-6)',
  children: 'ילדים (7-12)',
  adults: 'מבוגרים',
};

export const DIFFICULTY_SHORT_LABELS: Record<Difficulty, string> = {
  kids: 'קטנים',
  children: 'ילדים',
  adults: 'מבוגרים',
};

export const TIMER_OPTIONS = [
  { value: 30, label: '30 שניות' },
  { value: 60, label: 'דקה' },
  { value: 90, label: 'דקה וחצי' },
  { value: 120, label: '2 דקות' },
  { value: null, label: 'ללא טיימר' },
];

export const CARDS_PER_TURN_OPTIONS = [
  { value: 3, label: '3 קלפים' },
  { value: 5, label: '5 קלפים' },
  { value: 7, label: '7 קלפים' },
  { value: 10, label: '10 קלפים' },
  { value: null, label: 'ללא הגבלה' },
];

export const ROUNDS_OPTIONS = [
  { value: 2, label: '2 סיבובים' },
  { value: 3, label: '3 סיבובים' },
  { value: 5, label: '5 סיבובים' },
  { value: 10, label: '10 סיבובים' },
  { value: null, label: 'ללא הגבלה' },
];
