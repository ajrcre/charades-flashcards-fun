import { Word, Category, CategoryId, Difficulty } from '@/types/game';

export const CATEGORIES: Category[] = [
  { id: 'animals', name: 'חיות', icon: '🐾' },
  { id: 'professions', name: 'מקצועות', icon: '👷' },
  { id: 'sports', name: 'ספורט', icon: '⚽' },
  { id: 'food', name: 'אוכל', icon: '🍕' },
  { id: 'movies', name: 'סרטים וטלוויזיה', icon: '🎬' },
  { id: 'actions', name: 'פעולות', icon: '🏃' },
  { id: 'places', name: 'מקומות', icon: '🏠' },
  { id: 'objects', name: 'חפצים', icon: '📦' },
];

// Helper to create word with unique ID
let wordIdCounter = 0;
const createWord = (
  text: string,
  category: CategoryId,
  difficulty: Difficulty,
  illustration?: string
): Word => ({
  id: `word-${++wordIdCounter}`,
  text,
  category,
  difficulty,
  illustration,
});

// ============= ANIMALS (30+ words) =============
const animalWords: Word[] = [
  // Kids (with illustrations)
  createWord('כלב', 'animals', 'kids', '🐕'),
  createWord('חתול', 'animals', 'kids', '🐱'),
  createWord('פרה', 'animals', 'kids', '🐄'),
  createWord('סוס', 'animals', 'kids', '🐴'),
  createWord('תרנגול', 'animals', 'kids', '🐓'),
  createWord('ציפור', 'animals', 'kids', '🐦'),
  createWord('דג', 'animals', 'kids', '🐟'),
  createWord('פרפר', 'animals', 'kids', '🦋'),
  createWord('ארנב', 'animals', 'kids', '🐰'),
  createWord('צב', 'animals', 'kids', '🐢'),
  createWord('נחש', 'animals', 'kids', '🐍'),
  createWord('עכבר', 'animals', 'kids', '🐭'),
  createWord('ברווז', 'animals', 'kids', '🦆'),
  createWord('כבשה', 'animals', 'kids', '🐑'),
  // Children
  createWord('אריה', 'animals', 'children'),
  createWord('פיל', 'animals', 'children'),
  createWord('קוף', 'animals', 'children'),
  createWord('זברה', 'animals', 'children'),
  createWord('ג׳ירפה', 'animals', 'children'),
  createWord('דולפין', 'animals', 'children'),
  createWord('פינגווין', 'animals', 'children'),
  createWord('נמר', 'animals', 'children'),
  createWord('דוב', 'animals', 'children'),
  createWord('תנין', 'animals', 'children'),
  createWord('עקרב', 'animals', 'children'),
  createWord('עטלף', 'animals', 'children'),
  createWord('לוויתן', 'animals', 'children'),
  createWord('ינשוף', 'animals', 'children'),
  createWord('צבי', 'animals', 'children'),
  // Adults
  createWord('קיפוד', 'animals', 'adults'),
  createWord('לטאה', 'animals', 'adults'),
  createWord('סלמנדרה', 'animals', 'adults'),
  createWord('אלפקה', 'animals', 'adults'),
  createWord('למור', 'animals', 'adults'),
  createWord('טפיר', 'animals', 'adults'),
  createWord('איגואנה', 'animals', 'adults'),
  createWord('קואלה', 'animals', 'adults'),
];

// ============= PROFESSIONS (25+ words) =============
const professionWords: Word[] = [
  // Kids
  createWord('רופא', 'professions', 'kids', '👨‍⚕️'),
  createWord('שוטר', 'professions', 'kids', '👮'),
  createWord('כבאי', 'professions', 'kids', '🧑‍🚒'),
  createWord('מורה', 'professions', 'kids', '👩‍🏫'),
  createWord('נהג', 'professions', 'kids', '🚗'),
  createWord('טבח', 'professions', 'kids', '👨‍🍳'),
  createWord('רופא שיניים', 'professions', 'kids', '🦷'),
  createWord('גנן', 'professions', 'kids', '👨‍🌾'),
  // Children
  createWord('עורך דין', 'professions', 'children'),
  createWord('מהנדס', 'professions', 'children'),
  createWord('אדריכל', 'professions', 'children'),
  createWord('שחקן', 'professions', 'children'),
  createWord('זמר', 'professions', 'children'),
  createWord('צלם', 'professions', 'children'),
  createWord('טייס', 'professions', 'children'),
  createWord('אסטרונאוט', 'professions', 'children'),
  createWord('ספר', 'professions', 'children'),
  createWord('עיתונאי', 'professions', 'children'),
  createWord('וטרינר', 'professions', 'children'),
  // Adults
  createWord('פסיכולוג', 'professions', 'adults'),
  createWord('קוסמטיקאית', 'professions', 'adults'),
  createWord('אקטואר', 'professions', 'adults'),
  createWord('דיפלומט', 'professions', 'adults'),
  createWord('קונסרבטור', 'professions', 'adults'),
  createWord('קוראטור', 'professions', 'adults'),
  createWord('אפידמיולוג', 'professions', 'adults'),
];

// ============= SPORTS (25+ words) =============
const sportsWords: Word[] = [
  // Kids
  createWord('כדורגל', 'sports', 'kids', '⚽'),
  createWord('שחייה', 'sports', 'kids', '🏊'),
  createWord('ריצה', 'sports', 'kids', '🏃'),
  createWord('אופניים', 'sports', 'kids', '🚴'),
  createWord('קפיצה', 'sports', 'kids', '🤸'),
  createWord('מחבואים', 'sports', 'kids', '🙌'),
  createWord('כדור', 'sports', 'kids', '🏀'),
  // Children
  createWord('כדורסל', 'sports', 'children'),
  createWord('טניס', 'sports', 'children'),
  createWord('גלישה', 'sports', 'children'),
  createWord('סקי', 'sports', 'children'),
  createWord('התעמלות', 'sports', 'children'),
  createWord('קרטה', 'sports', 'children'),
  createWord('כדורעף', 'sports', 'children'),
  createWord('גולף', 'sports', 'children'),
  createWord('הוקי קרח', 'sports', 'children'),
  createWord('בדמינטון', 'sports', 'children'),
  createWord('אגרוף', 'sports', 'children'),
  // Adults
  createWord('פולו', 'sports', 'adults'),
  createWord('סנוקר', 'sports', 'adults'),
  createWord('טריאתלון', 'sports', 'adults'),
  createWord('פנצ׳ינג', 'sports', 'adults'),
  createWord('קרוקט', 'sports', 'adults'),
  createWord('רוגבי', 'sports', 'adults'),
  createWord('סקווש', 'sports', 'adults'),
];

// ============= FOOD (25+ words) =============
const foodWords: Word[] = [
  // Kids
  createWord('תפוח', 'food', 'kids', '🍎'),
  createWord('בננה', 'food', 'kids', '🍌'),
  createWord('פיצה', 'food', 'kids', '🍕'),
  createWord('גלידה', 'food', 'kids', '🍦'),
  createWord('עוגה', 'food', 'kids', '🎂'),
  createWord('לחם', 'food', 'kids', '🍞'),
  createWord('ביצה', 'food', 'kids', '🥚'),
  createWord('חלב', 'food', 'kids', '🥛'),
  createWord('ענבים', 'food', 'kids', '🍇'),
  createWord('תפוז', 'food', 'kids', '🍊'),
  // Children
  createWord('המבורגר', 'food', 'children'),
  createWord('סושי', 'food', 'children'),
  createWord('פסטה', 'food', 'children'),
  createWord('שווארמה', 'food', 'children'),
  createWord('פלאפל', 'food', 'children'),
  createWord('שוקולד', 'food', 'children'),
  createWord('סלט', 'food', 'children'),
  createWord('נקניקיות', 'food', 'children'),
  createWord('צ׳יפס', 'food', 'children'),
  createWord('פופקורן', 'food', 'children'),
  // Adults
  createWord('קרפצ׳יו', 'food', 'adults'),
  createWord('פאייה', 'food', 'adults'),
  createWord('ראמן', 'food', 'adults'),
  createWord('טארטר', 'food', 'adults'),
  createWord('קישקע', 'food', 'adults'),
  createWord('הומוס', 'food', 'adults'),
  createWord('פואה גרא', 'food', 'adults'),
];

// ============= MOVIES/TV (25+ words) =============
const moviesWords: Word[] = [
  // Kids
  createWord('מלך האריות', 'movies', 'kids', '🦁'),
  createWord('פרוזן', 'movies', 'kids', '❄️'),
  createWord('רכבת הדינוזאורים', 'movies', 'kids', '🦕'),
  createWord('ספוג בוב', 'movies', 'kids', '🧽'),
  createWord('פפה חזיר', 'movies', 'kids', '🐷'),
  createWord('מואנה', 'movies', 'kids', '🎶'),
  createWord('הנסיך הקטן', 'movies', 'kids', '👑'),
  createWord('במבי', 'movies', 'kids', '🦌'),
  // Children
  createWord('הארי פוטר', 'movies', 'children'),
  createWord('מלחמת הכוכבים', 'movies', 'children'),
  createWord('הנוקמים', 'movies', 'children'),
  createWord('שרק', 'movies', 'children'),
  createWord('מיניונים', 'movies', 'children'),
  createWord('ספיידרמן', 'movies', 'children'),
  createWord('באטמן', 'movies', 'children'),
  createWord('צעצועי של סיפור', 'movies', 'children'),
  createWord('המפלצות המדהימות', 'movies', 'children'),
  // Adults
  createWord('שובר שורות', 'movies', 'adults'),
  createWord('משחקי הכס', 'movies', 'adults'),
  createWord('פאלפ פיקשן', 'movies', 'adults'),
  createWord('הסנדק', 'movies', 'adults'),
  createWord('פורסט גאמפ', 'movies', 'adults'),
  createWord('האחים קוהן', 'movies', 'adults'),
  createWord('טיטאניק', 'movies', 'adults'),
  createWord('אינספשן', 'movies', 'adults'),
];

// ============= ACTIONS (25+ words) =============
const actionsWords: Word[] = [
  // Kids
  createWord('לרקוד', 'actions', 'kids', '💃'),
  createWord('לשיר', 'actions', 'kids', '🎤'),
  createWord('לישון', 'actions', 'kids', '😴'),
  createWord('לאכול', 'actions', 'kids', '🍽️'),
  createWord('לשתות', 'actions', 'kids', '🥤'),
  createWord('לצחוק', 'actions', 'kids', '😂'),
  createWord('לבכות', 'actions', 'kids', '😢'),
  createWord('לקפוץ', 'actions', 'kids', '🦘'),
  createWord('לרוץ', 'actions', 'kids', '🏃'),
  createWord('להתגלגל', 'actions', 'kids', '🛷'),
  // Children
  createWord('לצייר', 'actions', 'children'),
  createWord('לשחות', 'actions', 'children'),
  createWord('לטפס', 'actions', 'children'),
  createWord('להתחפש', 'actions', 'children'),
  createWord('לבשל', 'actions', 'children'),
  createWord('לנהוג', 'actions', 'children'),
  createWord('לצלם', 'actions', 'children'),
  createWord('לגלוש', 'actions', 'children'),
  createWord('להתרגש', 'actions', 'children'),
  createWord('לעטש', 'actions', 'children'),
  // Adults
  createWord('להתמקח', 'actions', 'adults'),
  createWord('לגשר', 'actions', 'adults'),
  createWord('להתנדב', 'actions', 'adults'),
  createWord('לפלרטט', 'actions', 'adults'),
  createWord('לזמזם', 'actions', 'adults'),
  createWord('להתפשר', 'actions', 'adults'),
  createWord('להתמהמה', 'actions', 'adults'),
];

// ============= PLACES (25+ words) =============
const placesWords: Word[] = [
  // Kids
  createWord('בית', 'places', 'kids', '🏠'),
  createWord('גן', 'places', 'kids', '🏫'),
  createWord('חוף ים', 'places', 'kids', '🏖️'),
  createWord('גן חיות', 'places', 'kids', '🦒'),
  createWord('פארק', 'places', 'kids', '🌳'),
  createWord('סופרמרקט', 'places', 'kids', '🛒'),
  createWord('בריכת שעשועים', 'places', 'kids', '🎢'),
  createWord('יער', 'places', 'kids', '🌲'),
  // Children
  createWord('בית ספר', 'places', 'children'),
  createWord('בית חולים', 'places', 'children'),
  createWord('שדה תעופה', 'places', 'children'),
  createWord('מוזיאון', 'places', 'children'),
  createWord('קניון', 'places', 'children'),
  createWord('מסעדה', 'places', 'children'),
  createWord('ספרייה', 'places', 'children'),
  createWord('מלון', 'places', 'children'),
  createWord('אצטדיון', 'places', 'children'),
  createWord('תחנת רכבת', 'places', 'children'),
  // Adults
  createWord('אולם משפט', 'places', 'adults'),
  createWord('שגרירות', 'places', 'adults'),
  createWord('בורסה', 'places', 'adults'),
  createWord('מנזר', 'places', 'adults'),
  createWord('אופרה', 'places', 'adults'),
  createWord('קונסוליה', 'places', 'adults'),
  createWord('פלנטריום', 'places', 'adults'),
];

// ============= OBJECTS (25+ words) =============
const objectsWords: Word[] = [
  // Kids
  createWord('כדור', 'objects', 'kids', '⚽'),
  createWord('בובה', 'objects', 'kids', '🧸'),
  createWord('מכונית', 'objects', 'kids', '🚗'),
  createWord('טלפון', 'objects', 'kids', '📱'),
  createWord('כובע', 'objects', 'kids', '🎩'),
  createWord('נעליים', 'objects', 'kids', '👟'),
  createWord('שמש', 'objects', 'kids', '☀️'),
  createWord('ירח', 'objects', 'kids', '🌙'),
  createWord('כוכב', 'objects', 'kids', '⭐'),
  createWord('בלון', 'objects', 'kids', '🎈'),
  // Children
  createWord('מחשב', 'objects', 'children'),
  createWord('מטריה', 'objects', 'children'),
  createWord('משקפיים', 'objects', 'children'),
  createWord('שעון', 'objects', 'children'),
  createWord('מפתח', 'objects', 'children'),
  createWord('מראה', 'objects', 'children'),
  createWord('מגנט', 'objects', 'children'),
  createWord('פנס', 'objects', 'children'),
  createWord('גלובוס', 'objects', 'children'),
  createWord('מיקרוסקופ', 'objects', 'children'),
  // Adults
  createWord('קלידוסקופ', 'objects', 'adults'),
  createWord('פרגמנט', 'objects', 'adults'),
  createWord('סקסופון', 'objects', 'adults'),
  createWord('פנדל', 'objects', 'adults'),
  createWord('אסטרולב', 'objects', 'adults'),
  createWord('מטרונום', 'objects', 'adults'),
  createWord('קומפס', 'objects', 'adults'),
];

// Combine all words
export const ALL_WORDS: Word[] = [
  ...animalWords,
  ...professionWords,
  ...sportsWords,
  ...foodWords,
  ...moviesWords,
  ...actionsWords,
  ...placesWords,
  ...objectsWords,
];

// Get words by filters
export function getFilteredWords(
  categories: CategoryId[],
  difficulty: Difficulty
): Word[] {
  return ALL_WORDS.filter(
    (word) =>
      categories.includes(word.category) && word.difficulty === difficulty
  );
}

// Get random word from available words (excluding used ones)
export function getRandomWord(
  availableWords: Word[],
  usedIds: Set<string>
): Word | null {
  const unusedWords = availableWords.filter((w) => !usedIds.has(w.id));
  if (unusedWords.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * unusedWords.length);
  return unusedWords[randomIndex];
}
