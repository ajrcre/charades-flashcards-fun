# Supabase Word & Category Storage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the in-memory (per-tab, non-persistent) word list with a shared Supabase-backed store for words and categories, so edits made in the Word Editor persist across devices and users, and add the ability to create new categories.

**Architecture:** Two Supabase tables (`categories`, `words`) with permissive RLS (no auth in this app). `GameContext` fetches both on mount and exposes async CRUD functions backed by a small `src/integrations/supabase/words.ts` data-access module. When Supabase isn't configured (no env vars), the app falls back to a small bundled seed file so local dev without a linked project still works (read-only — writes will fail since there's nothing to persist to). `CategoryId` changes from a fixed string union to a plain `string` since categories are now dynamic.

**Tech Stack:** React 18 + TypeScript + Vite, `@supabase/supabase-js`, Supabase Postgres + RLS. No test framework exists in this repo (no vitest/jest) — verification uses `npm run build` (tsc type-check + vite build) after every task, `npm run lint`, and manual browser testing via the Vercel Preview MCP tools, per this project's existing conventions.

## Global Constraints

- No auth/user accounts — all data is shared and globally readable/writable (see `docs/superpowers/specs/2026-07-05-supabase-word-storage-design.md`).
- Categories are add-only in the UI: no edit/delete policies or UI for categories.
- A category is only shown in the category grid / counted by "select all" if at least one word currently references it (computed client-side, not stored).
- Loading states are per-action (the specific button/row in flight), never a single global spinner, and must be manually verified to actually appear/clear, not just assumed from reading the code.
- Do not commit `.env.local` (holds a local Supabase anon key for the Docker-based dev instance used for testing in this plan).

---

## Before you start: local Supabase via Docker

This plan uses the Supabase CLI's local Docker-based stack (already available: `docker` and `npx supabase` both work in this environment, confirmed via `docker info` and `npx supabase --version`) to get a **real** Postgres instance to develop and test against, without needing the user's actual Vercel-linked Supabase project. This is separate from that production project — the user still needs to connect the real Supabase integration via the Vercel "Browse Storage" flow (or `supabase link`) before the deployed app persists real data; this plan's local instance is purely a development/verification aid using the same migration files that will eventually be pushed to the real project.

---

### Task 1: Type & data foundation

**Files:**
- Modify: `src/types/game.ts:3-11`
- Create: `src/lib/wordSelection.ts`
- Create: `src/data/fallbackWords.ts`
- Delete: `src/data/words.ts`
- Modify: `src/context/GameContext.tsx:3` (import line only)
- Modify: `src/components/CategorySelector.tsx:2` (import line only)
- Modify: `src/components/Card3D.tsx:3` (import line only)
- Modify: `src/components/WordEditor.tsx:3` (import line only)

**Interfaces:**
- Produces: `export type CategoryId = string;` in `src/types/game.ts` (was a fixed union of 8 literals).
- Produces: `export function getRandomWord(availableWords: Word[], usedIds: Set<string>): Word | null` in `src/lib/wordSelection.ts`.
- Produces: `export const FALLBACK_CATEGORIES: Category[]` and `export const FALLBACK_WORDS: Word[]` in `src/data/fallbackWords.ts` — identical data to the old `src/data/words.ts` (8 categories, 219 words), used later (Task 5) as the offline/unconfigured fallback and as the source the seed migration (Task 3) was generated from.

This is a pure mechanical move with zero behavior change — the app must look and work identically after this task (still using the same 8 categories and 219 words, just re-imported from a new location under temporary aliases).

- [ ] **Step 1: Change `CategoryId` to a plain string**

In `src/types/game.ts`, replace lines 3-11:

```ts
export type CategoryId = 
  | 'animals'
  | 'professions'
  | 'sports'
  | 'food'
  | 'movies'
  | 'actions'
  | 'places'
  | 'objects';
```

with:

```ts
export type CategoryId = string;
```

- [ ] **Step 2: Create `src/lib/wordSelection.ts`**

```ts
import { Word } from '@/types/game';

export function getRandomWord(availableWords: Word[], usedIds: Set<string>): Word | null {
  const unusedWords = availableWords.filter((w) => !usedIds.has(w.id));
  if (unusedWords.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * unusedWords.length);
  return unusedWords[randomIndex];
}
```

- [ ] **Step 3: Create `src/data/fallbackWords.ts`**

```ts
import { Word, Category, CategoryId, Difficulty } from '@/types/game';

export const FALLBACK_CATEGORIES: Category[] = [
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
export const FALLBACK_WORDS: Word[] = [
  ...animalWords,
  ...professionWords,
  ...sportsWords,
  ...foodWords,
  ...moviesWords,
  ...actionsWords,
  ...placesWords,
  ...objectsWords,
];
```

- [ ] **Step 4: Delete the old data file**

```bash
rm src/data/words.ts
```

- [ ] **Step 5: Repoint the 4 existing importers (temporary aliases)**

In `src/context/GameContext.tsx`, replace line 3:
```ts
import { getFilteredWords, getRandomWord, ALL_WORDS, CATEGORIES } from '@/data/words';
```
with:
```ts
import { getRandomWord } from '@/lib/wordSelection';
import { FALLBACK_CATEGORIES as CATEGORIES, FALLBACK_WORDS as ALL_WORDS } from '@/data/fallbackWords';
```
(`getFilteredWords` had no other callers in the codebase — confirmed via `grep -rn "getFilteredWords" src` — so it's dropped, not carried over.)

In `src/components/CategorySelector.tsx`, replace line 2:
```ts
import { CATEGORIES } from '@/data/words';
```
with:
```ts
import { FALLBACK_CATEGORIES as CATEGORIES } from '@/data/fallbackWords';
```

In `src/components/Card3D.tsx`, replace line 3:
```ts
import { CATEGORIES } from '@/data/words';
```
with:
```ts
import { FALLBACK_CATEGORIES as CATEGORIES } from '@/data/fallbackWords';
```

In `src/components/WordEditor.tsx`, replace line 3:
```ts
import { CATEGORIES } from '@/data/words';
```
with:
```ts
import { FALLBACK_CATEGORIES as CATEGORIES } from '@/data/fallbackWords';
```

These aliases are temporary scaffolding — Task 5 replaces all four properly with dynamic, context-provided data. This step's only job is to keep the app compiling and behaving identically while the data source physically moves.

- [ ] **Step 6: Verify**

```bash
npm run build
```
Expected: exits 0, no TypeScript errors.

- [ ] **Step 7: Commit**

```bash
git add src/types/game.ts src/lib/wordSelection.ts src/data/fallbackWords.ts src/context/GameContext.tsx src/components/CategorySelector.tsx src/components/Card3D.tsx src/components/WordEditor.tsx
git rm src/data/words.ts
git commit -m "$(cat <<'EOF'
Move static word data to fallback module, widen CategoryId to string

Prep step for Supabase-backed word/category storage: CategoryId can no
longer be a fixed union once categories are user-creatable, and the
static word list becomes the offline fallback rather than the source
of truth.
EOF
)"
```

---

### Task 2: Supabase Database types

**Files:**
- Modify: `src/integrations/supabase/types.ts` (full rewrite)

**Interfaces:**
- Consumes: nothing new.
- Produces: `Database['public']['Tables']['categories']` and `Database['public']['Tables']['words']` Row/Insert/Update shapes, used by `src/integrations/supabase/client.ts` (already imports `Database`) and by Task 4's data-access module.

- [ ] **Step 1: Rewrite `src/integrations/supabase/types.ts`**

```ts
// Types for the categories/words tables — see
// supabase/migrations/20260705120000_create_categories_and_words.sql
// Once this project is linked to a live Supabase project, these can be
// regenerated with `supabase gen types typescript --linked`.
/* eslint-disable @typescript-eslint/no-empty-object-type */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
	public: {
		Tables: {
			categories: {
				Row: {
					id: string;
					name: string;
					icon: string;
					created_at: string;
				};
				Insert: {
					id?: string;
					name: string;
					icon: string;
					created_at?: string;
				};
				Update: {
					id?: string;
					name?: string;
					icon?: string;
					created_at?: string;
				};
			};
			words: {
				Row: {
					id: string;
					text: string;
					category_id: string;
					difficulty: string;
					illustration: string | null;
					created_at: string;
				};
				Insert: {
					id?: string;
					text: string;
					category_id: string;
					difficulty: string;
					illustration?: string | null;
					created_at?: string;
				};
				Update: {
					id?: string;
					text?: string;
					category_id?: string;
					difficulty?: string;
					illustration?: string | null;
					created_at?: string;
				};
			};
		};
		Views: {
			[_ in never]: never;
		};
		Functions: {
			[_ in never]: never;
		};
		Enums: {
			[_ in never]: never;
		};
		CompositeTypes: {
			[_ in never]: never;
		};
	};
}
```

- [ ] **Step 2: Verify**

```bash
npm run build
```
Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add src/integrations/supabase/types.ts
git commit -m "$(cat <<'EOF'
Hand-author Supabase types for categories/words tables

No live project is linked yet, so these are written by hand to match
the upcoming migration rather than generated via the Supabase CLI.
EOF
)"
```

---

### Task 3: Migration, local Supabase verification, and dev env setup

**Files:**
- Create: `supabase/migrations/20260705120000_create_categories_and_words.sql`
- Create: `supabase/seed.sql` (empty — `config.toml` references this path; an empty file avoids `supabase db reset` warnings)
- Modify: `.gitignore` (add `.env*.local`)
- Create (untracked): `.env.local`

**Interfaces:**
- Produces: `categories` table (`id`, `name`, `icon`, `created_at`) and `words` table (`id`, `text`, `category_id`, `difficulty`, `illustration`, `created_at`) in Postgres, seeded with the same 8 categories / 219 words as `src/data/fallbackWords.ts`.
- Produces: a running local Supabase stack at `http://127.0.0.1:54321` that Tasks 4-6 develop and test against.

- [ ] **Step 1: Create the migration file**

`supabase/migrations/20260705120000_create_categories_and_words.sql`:

```sql
create extension if not exists pgcrypto;

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  icon text not null,
  created_at timestamptz not null default now()
);

create table words (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  category_id uuid not null references categories(id),
  difficulty text not null check (difficulty in ('kids', 'children', 'adults')),
  illustration text,
  created_at timestamptz not null default now()
);

alter table categories enable row level security;
alter table words enable row level security;

-- Shared, no-auth app: anyone using the app can read/write. Categories are
-- add-only in the UI (no edit/delete policies) per the product decision.
create policy "Anyone can read categories" on categories for select using (true);
create policy "Anyone can insert categories" on categories for insert with check (true);

create policy "Anyone can read words" on words for select using (true);
create policy "Anyone can insert words" on words for insert with check (true);
create policy "Anyone can update words" on words for update using (true) with check (true);
create policy "Anyone can delete words" on words for delete using (true);

insert into categories (name, icon) values
  ('חיות', '🐾'),
  ('מקצועות', '👷'),
  ('ספורט', '⚽'),
  ('אוכל', '🍕'),
  ('סרטים וטלוויזיה', '🎬'),
  ('פעולות', '🏃'),
  ('מקומות', '🏠'),
  ('חפצים', '📦');

insert into words (text, category_id, difficulty, illustration) values
  ('כלב', (select id from categories where name = 'חיות'), 'kids', '🐕'),
  ('חתול', (select id from categories where name = 'חיות'), 'kids', '🐱'),
  ('פרה', (select id from categories where name = 'חיות'), 'kids', '🐄'),
  ('סוס', (select id from categories where name = 'חיות'), 'kids', '🐴'),
  ('תרנגול', (select id from categories where name = 'חיות'), 'kids', '🐓'),
  ('ציפור', (select id from categories where name = 'חיות'), 'kids', '🐦'),
  ('דג', (select id from categories where name = 'חיות'), 'kids', '🐟'),
  ('פרפר', (select id from categories where name = 'חיות'), 'kids', '🦋'),
  ('ארנב', (select id from categories where name = 'חיות'), 'kids', '🐰'),
  ('צב', (select id from categories where name = 'חיות'), 'kids', '🐢'),
  ('נחש', (select id from categories where name = 'חיות'), 'kids', '🐍'),
  ('עכבר', (select id from categories where name = 'חיות'), 'kids', '🐭'),
  ('ברווז', (select id from categories where name = 'חיות'), 'kids', '🦆'),
  ('כבשה', (select id from categories where name = 'חיות'), 'kids', '🐑'),
  ('אריה', (select id from categories where name = 'חיות'), 'children', null),
  ('פיל', (select id from categories where name = 'חיות'), 'children', null),
  ('קוף', (select id from categories where name = 'חיות'), 'children', null),
  ('זברה', (select id from categories where name = 'חיות'), 'children', null),
  ('ג׳ירפה', (select id from categories where name = 'חיות'), 'children', null),
  ('דולפין', (select id from categories where name = 'חיות'), 'children', null),
  ('פינגווין', (select id from categories where name = 'חיות'), 'children', null),
  ('נמר', (select id from categories where name = 'חיות'), 'children', null),
  ('דוב', (select id from categories where name = 'חיות'), 'children', null),
  ('תנין', (select id from categories where name = 'חיות'), 'children', null),
  ('עקרב', (select id from categories where name = 'חיות'), 'children', null),
  ('עטלף', (select id from categories where name = 'חיות'), 'children', null),
  ('לוויתן', (select id from categories where name = 'חיות'), 'children', null),
  ('ינשוף', (select id from categories where name = 'חיות'), 'children', null),
  ('צבי', (select id from categories where name = 'חיות'), 'children', null),
  ('קיפוד', (select id from categories where name = 'חיות'), 'adults', null),
  ('לטאה', (select id from categories where name = 'חיות'), 'adults', null),
  ('סלמנדרה', (select id from categories where name = 'חיות'), 'adults', null),
  ('אלפקה', (select id from categories where name = 'חיות'), 'adults', null),
  ('למור', (select id from categories where name = 'חיות'), 'adults', null),
  ('טפיר', (select id from categories where name = 'חיות'), 'adults', null),
  ('איגואנה', (select id from categories where name = 'חיות'), 'adults', null),
  ('קואלה', (select id from categories where name = 'חיות'), 'adults', null),
  ('רופא', (select id from categories where name = 'מקצועות'), 'kids', '👨‍⚕️'),
  ('שוטר', (select id from categories where name = 'מקצועות'), 'kids', '👮'),
  ('כבאי', (select id from categories where name = 'מקצועות'), 'kids', '🧑‍🚒'),
  ('מורה', (select id from categories where name = 'מקצועות'), 'kids', '👩‍🏫'),
  ('נהג', (select id from categories where name = 'מקצועות'), 'kids', '🚗'),
  ('טבח', (select id from categories where name = 'מקצועות'), 'kids', '👨‍🍳'),
  ('רופא שיניים', (select id from categories where name = 'מקצועות'), 'kids', '🦷'),
  ('גנן', (select id from categories where name = 'מקצועות'), 'kids', '👨‍🌾'),
  ('עורך דין', (select id from categories where name = 'מקצועות'), 'children', null),
  ('מהנדס', (select id from categories where name = 'מקצועות'), 'children', null),
  ('אדריכל', (select id from categories where name = 'מקצועות'), 'children', null),
  ('שחקן', (select id from categories where name = 'מקצועות'), 'children', null),
  ('זמר', (select id from categories where name = 'מקצועות'), 'children', null),
  ('צלם', (select id from categories where name = 'מקצועות'), 'children', null),
  ('טייס', (select id from categories where name = 'מקצועות'), 'children', null),
  ('אסטרונאוט', (select id from categories where name = 'מקצועות'), 'children', null),
  ('ספר', (select id from categories where name = 'מקצועות'), 'children', null),
  ('עיתונאי', (select id from categories where name = 'מקצועות'), 'children', null),
  ('וטרינר', (select id from categories where name = 'מקצועות'), 'children', null),
  ('פסיכולוג', (select id from categories where name = 'מקצועות'), 'adults', null),
  ('קוסמטיקאית', (select id from categories where name = 'מקצועות'), 'adults', null),
  ('אקטואר', (select id from categories where name = 'מקצועות'), 'adults', null),
  ('דיפלומט', (select id from categories where name = 'מקצועות'), 'adults', null),
  ('קונסרבטור', (select id from categories where name = 'מקצועות'), 'adults', null),
  ('קוראטור', (select id from categories where name = 'מקצועות'), 'adults', null),
  ('אפידמיולוג', (select id from categories where name = 'מקצועות'), 'adults', null),
  ('כדורגל', (select id from categories where name = 'ספורט'), 'kids', '⚽'),
  ('שחייה', (select id from categories where name = 'ספורט'), 'kids', '🏊'),
  ('ריצה', (select id from categories where name = 'ספורט'), 'kids', '🏃'),
  ('אופניים', (select id from categories where name = 'ספורט'), 'kids', '🚴'),
  ('קפיצה', (select id from categories where name = 'ספורט'), 'kids', '🤸'),
  ('מחבואים', (select id from categories where name = 'ספורט'), 'kids', '🙌'),
  ('כדור', (select id from categories where name = 'ספורט'), 'kids', '🏀'),
  ('כדורסל', (select id from categories where name = 'ספורט'), 'children', null),
  ('טניס', (select id from categories where name = 'ספורט'), 'children', null),
  ('גלישה', (select id from categories where name = 'ספורט'), 'children', null),
  ('סקי', (select id from categories where name = 'ספורט'), 'children', null),
  ('התעמלות', (select id from categories where name = 'ספורט'), 'children', null),
  ('קרטה', (select id from categories where name = 'ספורט'), 'children', null),
  ('כדורעף', (select id from categories where name = 'ספורט'), 'children', null),
  ('גולף', (select id from categories where name = 'ספורט'), 'children', null),
  ('הוקי קרח', (select id from categories where name = 'ספורט'), 'children', null),
  ('בדמינטון', (select id from categories where name = 'ספורט'), 'children', null),
  ('אגרוף', (select id from categories where name = 'ספורט'), 'children', null),
  ('פולו', (select id from categories where name = 'ספורט'), 'adults', null),
  ('סנוקר', (select id from categories where name = 'ספורט'), 'adults', null),
  ('טריאתלון', (select id from categories where name = 'ספורט'), 'adults', null),
  ('פנצ׳ינג', (select id from categories where name = 'ספורט'), 'adults', null),
  ('קרוקט', (select id from categories where name = 'ספורט'), 'adults', null),
  ('רוגבי', (select id from categories where name = 'ספורט'), 'adults', null),
  ('סקווש', (select id from categories where name = 'ספורט'), 'adults', null),
  ('תפוח', (select id from categories where name = 'אוכל'), 'kids', '🍎'),
  ('בננה', (select id from categories where name = 'אוכל'), 'kids', '🍌'),
  ('פיצה', (select id from categories where name = 'אוכל'), 'kids', '🍕'),
  ('גלידה', (select id from categories where name = 'אוכל'), 'kids', '🍦'),
  ('עוגה', (select id from categories where name = 'אוכל'), 'kids', '🎂'),
  ('לחם', (select id from categories where name = 'אוכל'), 'kids', '🍞'),
  ('ביצה', (select id from categories where name = 'אוכל'), 'kids', '🥚'),
  ('חלב', (select id from categories where name = 'אוכל'), 'kids', '🥛'),
  ('ענבים', (select id from categories where name = 'אוכל'), 'kids', '🍇'),
  ('תפוז', (select id from categories where name = 'אוכל'), 'kids', '🍊'),
  ('המבורגר', (select id from categories where name = 'אוכל'), 'children', null),
  ('סושי', (select id from categories where name = 'אוכל'), 'children', null),
  ('פסטה', (select id from categories where name = 'אוכל'), 'children', null),
  ('שווארמה', (select id from categories where name = 'אוכל'), 'children', null),
  ('פלאפל', (select id from categories where name = 'אוכל'), 'children', null),
  ('שוקולד', (select id from categories where name = 'אוכל'), 'children', null),
  ('סלט', (select id from categories where name = 'אוכל'), 'children', null),
  ('נקניקיות', (select id from categories where name = 'אוכל'), 'children', null),
  ('צ׳יפס', (select id from categories where name = 'אוכל'), 'children', null),
  ('פופקורן', (select id from categories where name = 'אוכל'), 'children', null),
  ('קרפצ׳יו', (select id from categories where name = 'אוכל'), 'adults', null),
  ('פאייה', (select id from categories where name = 'אוכל'), 'adults', null),
  ('ראמן', (select id from categories where name = 'אוכל'), 'adults', null),
  ('טארטר', (select id from categories where name = 'אוכל'), 'adults', null),
  ('קישקע', (select id from categories where name = 'אוכל'), 'adults', null),
  ('הומוס', (select id from categories where name = 'אוכל'), 'adults', null),
  ('פואה גרא', (select id from categories where name = 'אוכל'), 'adults', null),
  ('מלך האריות', (select id from categories where name = 'סרטים וטלוויזיה'), 'kids', '🦁'),
  ('פרוזן', (select id from categories where name = 'סרטים וטלוויזיה'), 'kids', '❄️'),
  ('רכבת הדינוזאורים', (select id from categories where name = 'סרטים וטלוויזיה'), 'kids', '🦕'),
  ('ספוג בוב', (select id from categories where name = 'סרטים וטלוויזיה'), 'kids', '🧽'),
  ('פפה חזיר', (select id from categories where name = 'סרטים וטלוויזיה'), 'kids', '🐷'),
  ('מואנה', (select id from categories where name = 'סרטים וטלוויזיה'), 'kids', '🎶'),
  ('הנסיך הקטן', (select id from categories where name = 'סרטים וטלוויזיה'), 'kids', '👑'),
  ('במבי', (select id from categories where name = 'סרטים וטלוויזיה'), 'kids', '🦌'),
  ('הארי פוטר', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('מלחמת הכוכבים', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('הנוקמים', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('שרק', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('מיניונים', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('ספיידרמן', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('באטמן', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('צעצועי של סיפור', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('המפלצות המדהימות', (select id from categories where name = 'סרטים וטלוויזיה'), 'children', null),
  ('שובר שורות', (select id from categories where name = 'סרטים וטלוויזיה'), 'adults', null),
  ('משחקי הכס', (select id from categories where name = 'סרטים וטלוויזיה'), 'adults', null),
  ('פאלפ פיקשן', (select id from categories where name = 'סרטים וטלוויזיה'), 'adults', null),
  ('הסנדק', (select id from categories where name = 'סרטים וטלוויזיה'), 'adults', null),
  ('פורסט גאמפ', (select id from categories where name = 'סרטים וטלוויזיה'), 'adults', null),
  ('האחים קוהן', (select id from categories where name = 'סרטים וטלוויזיה'), 'adults', null),
  ('טיטאניק', (select id from categories where name = 'סרטים וטלוויזיה'), 'adults', null),
  ('אינספשן', (select id from categories where name = 'סרטים וטלוויזיה'), 'adults', null),
  ('לרקוד', (select id from categories where name = 'פעולות'), 'kids', '💃'),
  ('לשיר', (select id from categories where name = 'פעולות'), 'kids', '🎤'),
  ('לישון', (select id from categories where name = 'פעולות'), 'kids', '😴'),
  ('לאכול', (select id from categories where name = 'פעולות'), 'kids', '🍽️'),
  ('לשתות', (select id from categories where name = 'פעולות'), 'kids', '🥤'),
  ('לצחוק', (select id from categories where name = 'פעולות'), 'kids', '😂'),
  ('לבכות', (select id from categories where name = 'פעולות'), 'kids', '😢'),
  ('לקפוץ', (select id from categories where name = 'פעולות'), 'kids', '🦘'),
  ('לרוץ', (select id from categories where name = 'פעולות'), 'kids', '🏃'),
  ('להתגלגל', (select id from categories where name = 'פעולות'), 'kids', '🛷'),
  ('לצייר', (select id from categories where name = 'פעולות'), 'children', null),
  ('לשחות', (select id from categories where name = 'פעולות'), 'children', null),
  ('לטפס', (select id from categories where name = 'פעולות'), 'children', null),
  ('להתחפש', (select id from categories where name = 'פעולות'), 'children', null),
  ('לבשל', (select id from categories where name = 'פעולות'), 'children', null),
  ('לנהוג', (select id from categories where name = 'פעולות'), 'children', null),
  ('לצלם', (select id from categories where name = 'פעולות'), 'children', null),
  ('לגלוש', (select id from categories where name = 'פעולות'), 'children', null),
  ('להתרגש', (select id from categories where name = 'פעולות'), 'children', null),
  ('לעטש', (select id from categories where name = 'פעולות'), 'children', null),
  ('להתמקח', (select id from categories where name = 'פעולות'), 'adults', null),
  ('לגשר', (select id from categories where name = 'פעולות'), 'adults', null),
  ('להתנדב', (select id from categories where name = 'פעולות'), 'adults', null),
  ('לפלרטט', (select id from categories where name = 'פעולות'), 'adults', null),
  ('לזמזם', (select id from categories where name = 'פעולות'), 'adults', null),
  ('להתפשר', (select id from categories where name = 'פעולות'), 'adults', null),
  ('להתמהמה', (select id from categories where name = 'פעולות'), 'adults', null),
  ('בית', (select id from categories where name = 'מקומות'), 'kids', '🏠'),
  ('גן', (select id from categories where name = 'מקומות'), 'kids', '🏫'),
  ('חוף ים', (select id from categories where name = 'מקומות'), 'kids', '🏖️'),
  ('גן חיות', (select id from categories where name = 'מקומות'), 'kids', '🦒'),
  ('פארק', (select id from categories where name = 'מקומות'), 'kids', '🌳'),
  ('סופרמרקט', (select id from categories where name = 'מקומות'), 'kids', '🛒'),
  ('בריכת שעשועים', (select id from categories where name = 'מקומות'), 'kids', '🎢'),
  ('יער', (select id from categories where name = 'מקומות'), 'kids', '🌲'),
  ('בית ספר', (select id from categories where name = 'מקומות'), 'children', null),
  ('בית חולים', (select id from categories where name = 'מקומות'), 'children', null),
  ('שדה תעופה', (select id from categories where name = 'מקומות'), 'children', null),
  ('מוזיאון', (select id from categories where name = 'מקומות'), 'children', null),
  ('קניון', (select id from categories where name = 'מקומות'), 'children', null),
  ('מסעדה', (select id from categories where name = 'מקומות'), 'children', null),
  ('ספרייה', (select id from categories where name = 'מקומות'), 'children', null),
  ('מלון', (select id from categories where name = 'מקומות'), 'children', null),
  ('אצטדיון', (select id from categories where name = 'מקומות'), 'children', null),
  ('תחנת רכבת', (select id from categories where name = 'מקומות'), 'children', null),
  ('אולם משפט', (select id from categories where name = 'מקומות'), 'adults', null),
  ('שגרירות', (select id from categories where name = 'מקומות'), 'adults', null),
  ('בורסה', (select id from categories where name = 'מקומות'), 'adults', null),
  ('מנזר', (select id from categories where name = 'מקומות'), 'adults', null),
  ('אופרה', (select id from categories where name = 'מקומות'), 'adults', null),
  ('קונסוליה', (select id from categories where name = 'מקומות'), 'adults', null),
  ('פלנטריום', (select id from categories where name = 'מקומות'), 'adults', null),
  ('כדור', (select id from categories where name = 'חפצים'), 'kids', '⚽'),
  ('בובה', (select id from categories where name = 'חפצים'), 'kids', '🧸'),
  ('מכונית', (select id from categories where name = 'חפצים'), 'kids', '🚗'),
  ('טלפון', (select id from categories where name = 'חפצים'), 'kids', '📱'),
  ('כובע', (select id from categories where name = 'חפצים'), 'kids', '🎩'),
  ('נעליים', (select id from categories where name = 'חפצים'), 'kids', '👟'),
  ('שמש', (select id from categories where name = 'חפצים'), 'kids', '☀️'),
  ('ירח', (select id from categories where name = 'חפצים'), 'kids', '🌙'),
  ('כוכב', (select id from categories where name = 'חפצים'), 'kids', '⭐'),
  ('בלון', (select id from categories where name = 'חפצים'), 'kids', '🎈'),
  ('מחשב', (select id from categories where name = 'חפצים'), 'children', null),
  ('מטריה', (select id from categories where name = 'חפצים'), 'children', null),
  ('משקפיים', (select id from categories where name = 'חפצים'), 'children', null),
  ('שעון', (select id from categories where name = 'חפצים'), 'children', null),
  ('מפתח', (select id from categories where name = 'חפצים'), 'children', null),
  ('מראה', (select id from categories where name = 'חפצים'), 'children', null),
  ('מגנט', (select id from categories where name = 'חפצים'), 'children', null),
  ('פנס', (select id from categories where name = 'חפצים'), 'children', null),
  ('גלובוס', (select id from categories where name = 'חפצים'), 'children', null),
  ('מיקרוסקופ', (select id from categories where name = 'חפצים'), 'children', null),
  ('קלידוסקופ', (select id from categories where name = 'חפצים'), 'adults', null),
  ('פרגמנט', (select id from categories where name = 'חפצים'), 'adults', null),
  ('סקסופון', (select id from categories where name = 'חפצים'), 'adults', null),
  ('פנדל', (select id from categories where name = 'חפצים'), 'adults', null),
  ('אסטרולב', (select id from categories where name = 'חפצים'), 'adults', null),
  ('מטרונום', (select id from categories where name = 'חפצים'), 'adults', null),
  ('קומפס', (select id from categories where name = 'חפצים'), 'adults', null);
```

- [ ] **Step 2: Add an empty seed file**

`config.toml` has `[db.seed] sql_paths = ["./seed.sql"]` but no such file exists yet — create an empty one so `supabase db reset` doesn't warn about a missing path:

```bash
touch supabase/seed.sql
```

- [ ] **Step 3: Start the local Supabase stack**

```bash
npx supabase start
```
Expected: after pulling images (first run only, can take a few minutes), prints a block including `API URL`, `anon key`, `service_role key`, etc. Keep this output — you need the API URL and anon key for Step 6.

- [ ] **Step 4: Apply the migration**

```bash
npx supabase db reset
```
Expected: exits 0, output mentions applying `20260705120000_create_categories_and_words.sql`.

- [ ] **Step 5: Verify row counts land correctly**

```bash
docker exec supabase_db_app psql -U postgres -d postgres -t -c "select count(*) from categories;"
docker exec supabase_db_app psql -U postgres -d postgres -t -c "select count(*) from words;"
```
Expected: first prints `8`, second prints `219` (whitespace aside). If the container name differs, list it with `docker ps --format '{{.Names}}' | grep supabase_db`.

- [ ] **Step 6: Point local dev at the local Supabase instance**

Using the `API URL` and `anon key` printed in Step 3, create `.env.local` at the repo root:

```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<anon key from `npx supabase start` output>
```

- [ ] **Step 7: Ignore local env files**

In `.gitignore`, add a new line after the `dist-ssr` block:
```
.env*.local
```

- [ ] **Step 8: Commit (migration + seed file + gitignore only — not `.env.local`)**

```bash
git add supabase/migrations/20260705120000_create_categories_and_words.sql supabase/seed.sql .gitignore
git commit -m "$(cat <<'EOF'
Add categories/words schema migration with seed data

Seeds the same 8 categories and 219 words as the fallback data file.
Verified locally via the Supabase CLI's Docker stack (8/219 row counts
confirmed) — this is separate from the user's actual Vercel-linked
Supabase project, which still needs to be connected for production use.
EOF
)"
```

---

### Task 4: Supabase data-access module

**Files:**
- Create: `src/integrations/supabase/words.ts`

**Interfaces:**
- Consumes: `supabase` client from `src/integrations/supabase/client.ts`; `Category`, `Word`, `Difficulty` from `src/types/game.ts`.
- Produces (consumed by Task 5's `GameContext.tsx`):
  - `fetchCategories(): Promise<Category[]>`
  - `fetchWords(): Promise<Word[]>`
  - `insertWord(word: Omit<Word, 'id'>): Promise<Word>`
  - `updateWordRow(id: string, updates: Partial<Word>): Promise<Word>`
  - `deleteWordRow(id: string): Promise<void>`
  - `insertCategory(name: string, icon: string): Promise<Category>`

All write functions throw if `supabase` is `null` (not configured) — this is what makes the app "read-only" when unconfigured, per the design spec.

- [ ] **Step 1: Create `src/integrations/supabase/words.ts`**

```ts
import { supabase } from './client';
import type { Category, Word, Difficulty } from '@/types/game';

interface WordRow {
  id: string;
  text: string;
  category_id: string;
  difficulty: string;
  illustration: string | null;
}

function mapWordRow(row: WordRow): Word {
  return {
    id: row.id,
    text: row.text,
    category: row.category_id,
    difficulty: row.difficulty as Difficulty,
    illustration: row.illustration ?? undefined,
  };
}

export async function fetchCategories(): Promise<Category[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('categories').select('*');
  if (error) throw error;
  return data.map((row) => ({ id: row.id, name: row.name, icon: row.icon }));
}

export async function fetchWords(): Promise<Word[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('words').select('*');
  if (error) throw error;
  return data.map(mapWordRow);
}

export async function insertWord(word: Omit<Word, 'id'>): Promise<Word> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase
    .from('words')
    .insert({
      text: word.text,
      category_id: word.category,
      difficulty: word.difficulty,
      illustration: word.illustration ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return mapWordRow(data);
}

export async function updateWordRow(id: string, updates: Partial<Word>): Promise<Word> {
  if (!supabase) throw new Error('Supabase is not configured');
  const patch: { text?: string; category_id?: string; difficulty?: string; illustration?: string | null } = {};
  if (updates.text !== undefined) patch.text = updates.text;
  if (updates.category !== undefined) patch.category_id = updates.category;
  if (updates.difficulty !== undefined) patch.difficulty = updates.difficulty;
  if (updates.illustration !== undefined) patch.illustration = updates.illustration ?? null;

  const { data, error } = await supabase.from('words').update(patch).eq('id', id).select().single();
  if (error) throw error;
  return mapWordRow(data);
}

export async function deleteWordRow(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.from('words').delete().eq('id', id);
  if (error) throw error;
}

export async function insertCategory(name: string, icon: string): Promise<Category> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase.from('categories').insert({ name, icon }).select().single();
  if (error) throw error;
  return { id: data.id, name: data.name, icon: data.icon };
}
```

- [ ] **Step 2: Verify**

```bash
npm run build
```
Expected: exits 0. (Functional verification happens in Task 6, once `GameContext` actually calls these against the local Supabase instance from Task 3.)

- [ ] **Step 3: Commit**

```bash
git add src/integrations/supabase/words.ts
git commit -m "$(cat <<'EOF'
Add Supabase data-access functions for words and categories

Thin wrapper around supabase-js calls, mapping DB rows (category_id)
to the app's Word type (category). Write functions throw when Supabase
isn't configured, which is what makes the app read-only in that state.
EOF
)"
```

---

### Task 5: Wire dynamic words & categories through the app

This is one cohesive task across `GameContext`, `CategorySelector`, `WordEditor`, `Card3D`/`Game`, and `Index` — they change together and the app will not be in a consistently working state until all of them land, so they're reviewed and committed as a single unit rather than split into artificially independent pieces.

**Files:**
- Modify: `src/context/GameContext.tsx` (full rewrite)
- Modify: `src/components/CategorySelector.tsx` (full rewrite)
- Modify: `src/components/WordEditor.tsx` (full rewrite)
- Modify: `src/components/Card3D.tsx` (add `categories` prop)
- Modify: `src/pages/Game.tsx` (pass `categories` through to `Card3D`)
- Modify: `src/pages/Index.tsx` (full rewrite)

**Interfaces:**
- Consumes: `fetchCategories`, `fetchWords`, `insertWord`, `updateWordRow`, `deleteWordRow`, `insertCategory` from `src/integrations/supabase/words.ts` (Task 4); `FALLBACK_CATEGORIES`, `FALLBACK_WORDS` from `src/data/fallbackWords.ts` (Task 1); `supabase` from `src/integrations/supabase/client.ts`.
- Produces (new/changed `useGame()` context shape):
  - `categories: Category[]` — all categories.
  - `visibleCategories: Category[]` — categories with at least one word.
  - `dataLoading: boolean`
  - `addWord: (word: Omit<Word, 'id'>) => Promise<Word>` (was synchronous `void`)
  - `updateWord: (id: string, updates: Partial<Word>) => Promise<void>` (was synchronous `void`)
  - `removeWord: (id: string) => Promise<void>` (was synchronous `void`)
  - `addCategory: (name: string, icon: string) => Promise<Category>` (new)
  - `allWords: Word[]` (unchanged name/shape, now backed by real fetched data instead of the old custom/soft-delete overlay)

- [ ] **Step 1: Rewrite `src/context/GameContext.tsx`**

```tsx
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
```

- [ ] **Step 2: Rewrite `src/components/CategorySelector.tsx`**

```tsx
import { useState } from 'react';
import { Category, CategoryId } from '@/types/game';
import { Shuffle, Plus, Loader2 } from 'lucide-react';

interface CategorySelectorProps {
  categories: Category[];
  selected: CategoryId[];
  onToggle: (category: CategoryId) => void;
  onSelectAll: () => void;
  onAddCategory: (name: string, icon: string) => Promise<Category>;
  onCategoryAdded: (categoryId: string) => void;
}

export function CategorySelector({ categories, selected, onToggle, onSelectAll, onAddCategory, onCategoryAdded }: CategorySelectorProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allSelected = categories.length > 0 && selected.length === categories.length;

  const startAdd = () => {
    setName('');
    setIcon('');
    setError(null);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setIsAdding(false);
    setError(null);
  };

  const handleSave = async () => {
    if (!name.trim() || !icon.trim()) return;
    setIsSaving(true);
    setError(null);
    try {
      const category = await onAddCategory(name.trim(), icon.trim());
      setName('');
      setIcon('');
      setIsAdding(false);
      onCategoryAdded(category.id);
    } catch {
      setError('הוספת הקטגוריה נכשלה, נסו שוב');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div data-ev-id="ev_3327b5728a" className="flex flex-col gap-3">
      <div data-ev-id="ev_a8e32ddc9a" className="flex items-center justify-between">
        <h3 data-ev-id="ev_3afde0451b" className="text-lg font-bold text-gray-700">קטגוריות</h3>
        <button data-ev-id="ev_2c108ee576"
        onClick={onSelectAll}
        className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${
        allSelected ?
        'bg-primary text-white' :
        'bg-gray-100 text-gray-600 hover:bg-gray-200'}`
        }>

          <Shuffle className="w-4 h-4" />
          ערבב הכל
        </button>
      </div>

      <div data-ev-id="ev_a636f671b0" className="grid grid-cols-2 gap-2">
        {categories.map((category) => {
          const isSelected = selected.includes(category.id);
          return (
            <button data-ev-id="ev_89a3b01b8b"
            key={category.id}
            onClick={() => onToggle(category.id)}
            className={`p-3 rounded-xl border-2 transition-all flex items-center gap-3 ${
            isSelected ?
            'border-primary bg-primary/10' :
            'border-gray-200 hover:border-primary/50'}`
            }>

              <span data-ev-id="ev_a67b48cba7" className="text-2xl">{category.icon}</span>
              <span data-ev-id="ev_926f29a963"
              className={`font-medium ${
              isSelected ? 'text-primary' : 'text-gray-600'}`
              }>

                {category.name}
              </span>
            </button>);

        })}
      </div>

      {isAdding ? (
        <div className="flex flex-col gap-2 p-3 bg-gray-50 rounded-xl">
          <div className="flex flex-row gap-2">
            <input
              type="text"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="אמוג׳י"
              maxLength={4}
              className="w-20 px-3 py-2 border-2 border-gray-200 rounded-xl text-center text-xl"
            />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="שם הקטגוריה"
              autoFocus
              className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-xl text-right"
            />
          </div>
          {error && <div className="text-sm text-red-500">{error}</div>}
          <div className="flex flex-row gap-2">
            <button
              onClick={handleCancel}
              disabled={isSaving}
              className="flex-1 py-2 border-2 border-gray-300 rounded-xl font-medium text-gray-600 disabled:opacity-50"
            >
              ביטול
            </button>
            <button
              onClick={handleSave}
              disabled={!name.trim() || !icon.trim() || isSaving}
              className="flex-1 py-2 bg-primary text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSaving ? 'שומר...' : 'הוסף קטגוריה'}
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={startAdd}
          className="w-full py-2 border-2 border-dashed border-gray-300 rounded-xl font-medium text-gray-500 hover:border-primary/50 hover:text-primary flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          הוסף קטגוריה חדשה
        </button>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Rewrite `src/components/WordEditor.tsx`**

```tsx
import { useState, useEffect } from 'react';
import { Word, Category, CategoryId, Difficulty, DIFFICULTY_LABELS, DIFFICULTY_SHORT_LABELS } from '@/types/game';
import { Trash2, Plus, Search, X, Filter, Pencil, Loader2 } from 'lucide-react';

interface WordEditorProps {
  words: Word[];
  categories: Category[];
  initialAddCategory?: string;
  onAddWord: (word: Omit<Word, 'id'>) => Promise<Word>;
  onRemoveWord: (id: string) => Promise<void>;
  onUpdateWord: (id: string, updates: Partial<Word>) => Promise<void>;
  onClose: () => void;
}

export function WordEditor({ words, categories, initialAddCategory, onAddWord, onRemoveWord, onUpdateWord, onClose }: WordEditorProps) {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<CategoryId | 'all'>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | 'all'>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newWord, setNewWord] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryId>(categories[0]?.id ?? '');
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>('children');
  const [newIllustration, setNewIllustration] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // When opened right after creating a category (see Index.tsx), jump
  // straight into "add a word to this category".
  useEffect(() => {
    if (initialAddCategory) {
      setEditingId(null);
      setNewWord('');
      setNewCategory(initialAddCategory);
      setNewDifficulty('children');
      setNewIllustration('');
      setIsAdding(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredWords = words.filter((word) => {
    if (search && !word.text.includes(search)) return false;
    if (filterCategory !== 'all' && word.category !== filterCategory) return false;
    if (filterDifficulty !== 'all' && word.difficulty !== filterDifficulty) return false;
    return true;
  });

  const startAdd = () => {
    setEditingId(null);
    setNewWord('');
    setNewCategory(categories[0]?.id ?? '');
    setNewDifficulty('children');
    setNewIllustration('');
    setSaveError(null);
    setIsAdding(true);
  };

  const startEdit = (word: Word) => {
    setEditingId(word.id);
    setNewWord(word.text);
    setNewCategory(word.category);
    setNewDifficulty(word.difficulty);
    setNewIllustration(word.illustration || '');
    setSaveError(null);
    setIsAdding(true);
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setSaveError(null);
  };

  const handleSaveWord = async () => {
    if (!newWord.trim()) return;

    const wordData = {
      text: newWord.trim(),
      category: newCategory,
      difficulty: newDifficulty,
      illustration: newDifficulty === 'kids' ? newIllustration || undefined : undefined
    };

    setIsSaving(true);
    setSaveError(null);
    try {
      if (editingId) {
        await onUpdateWord(editingId, wordData);
      } else {
        await onAddWord(wordData);
      }
      setNewWord('');
      setNewIllustration('');
      setIsAdding(false);
      setEditingId(null);
    } catch {
      setSaveError('שמירת המילה נכשלה, נסו שוב');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveWord = async (id: string) => {
    setDeletingId(id);
    setDeleteError(null);
    try {
      await onRemoveWord(id);
    } catch {
      setDeleteError('מחיקת המילה נכשלה, נסו שוב');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div data-ev-id="ev_47c14ba972" className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center">
      <div data-ev-id="ev_a5e158ba13" className="bg-white w-full max-w-2xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl flex flex-col">
        {/* Header */}
        <div data-ev-id="ev_697ad4ef29" className="flex items-center justify-between p-4 border-b">
          <h2 data-ev-id="ev_fbfa4a8fec" className="text-xl font-bold text-gray-800">עריכת מילים</h2>
          <button data-ev-id="ev_176bbd2be8"
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full">

            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search & Filters */}
        <div data-ev-id="ev_1834a9044b" className="p-4 border-b flex flex-col gap-3">
          <div data-ev-id="ev_b89c33ce18" className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input data-ev-id="ev_7950df5d8d"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="חיפוש מילה..."
            className="w-full pr-10 pl-4 py-3 border-2 border-gray-200 rounded-xl text-right" />

          </div>

          <div data-ev-id="ev_0898a1bd48" className="flex flex-row gap-2 overflow-x-auto pb-1">
            <div data-ev-id="ev_5f6cf19f83" className="flex items-center gap-1 shrink-0">
              <Filter className="w-4 h-4 text-gray-400" />
            </div>
            <select data-ev-id="ev_1ed44da505"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as CategoryId | 'all')}
            className="px-3 py-2 border rounded-lg text-sm bg-white">

              <option data-ev-id="ev_e732f1ee88" value="all">כל הקטגוריות</option>
              {categories.map((cat) =>
              <option data-ev-id="ev_57b29e6cd2" key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              )}
            </select>
            <select data-ev-id="ev_da1c2756f8"
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value as Difficulty | 'all')}
            className="px-3 py-2 border rounded-lg text-sm bg-white">

              <option data-ev-id="ev_2008d2de17" value="all">כל הרמות</option>
              {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((diff) =>
              <option data-ev-id="ev_69adc083ab" key={diff} value={diff}>
                  {DIFFICULTY_LABELS[diff]}
                </option>
              )}
            </select>
          </div>
        </div>

        {/* Word List */}
        <div data-ev-id="ev_6b8ab353fb" className="flex-1 overflow-y-auto p-4">
          {deleteError && <div className="mb-2 text-sm text-red-500 text-center">{deleteError}</div>}
          <div data-ev-id="ev_ce32159486" className="flex flex-col gap-2">
            {filteredWords.map((word) => {
              const category = categories.find((c) => c.id === word.category);
              const isDeleting = deletingId === word.id;
              return (
                <div data-ev-id="ev_534e6d428b"
                key={word.id}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">

                  <span data-ev-id="ev_fea8544a75" className="text-xl">{word.illustration || category?.icon}</span>
                  <span data-ev-id="ev_210ac7ee6e" className="flex-1 font-medium text-gray-700">{word.text}</span>
                  <span data-ev-id="ev_c8bd46155c" className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded">
                    {DIFFICULTY_SHORT_LABELS[word.difficulty]}
                  </span>
                  <button data-ev-id="ev_b7c3e19a02"
                  onClick={() => startEdit(word)}
                  disabled={isDeleting}
                  className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg disabled:opacity-50">

                    <Pencil className="w-4 h-4" />
                  </button>
                  <button data-ev-id="ev_a323e26e8e"
                  onClick={() => handleRemoveWord(word.id)}
                  disabled={isDeleting}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50">

                    {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>);

            })}

            {filteredWords.length === 0 &&
            <div data-ev-id="ev_420ae8a010" className="text-center py-8 text-gray-400">
                לא נמצאו מילים
              </div>
            }
          </div>
        </div>

        {/* Add Word Form */}
        {isAdding ?
        <div data-ev-id="ev_f40caf6b77" className="p-4 border-t bg-gray-50 flex flex-col gap-3">
            <input data-ev-id="ev_64ae2c28a5"
          type="text"
          value={newWord}
          onChange={(e) => setNewWord(e.target.value)}
          placeholder="מילה חדשה..."
          autoFocus
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-right" />

            <div data-ev-id="ev_cd041c1658" className="flex flex-row gap-2">
              <select data-ev-id="ev_db402940e3"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-lg bg-white">

                {categories.map((cat) =>
              <option data-ev-id="ev_e7e64b64cc" key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
              )}
              </select>
              <select data-ev-id="ev_ee1d1b27b5"
            value={newDifficulty}
            onChange={(e) => setNewDifficulty(e.target.value as Difficulty)}
            className="flex-1 px-3 py-2 border rounded-lg bg-white">

                {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((diff) =>
              <option data-ev-id="ev_063f9aa69a" key={diff} value={diff}>
                    {DIFFICULTY_LABELS[diff]}
                  </option>
              )}
              </select>
            </div>
            {newDifficulty === 'kids' &&
          <input data-ev-id="ev_9c5acbe0f8"
          type="text"
          value={newIllustration}
          onChange={(e) => setNewIllustration(e.target.value)}
          placeholder="אמוג׳י לאיור (אופציונלי)"
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-right" />

          }
            {saveError && <div className="text-sm text-red-500 text-center">{saveError}</div>}
            <div data-ev-id="ev_568899a548" className="flex flex-row gap-2">
              <button data-ev-id="ev_11c2e45d1a"
            onClick={handleCancel}
            disabled={isSaving}
            className="flex-1 py-3 border-2 border-gray-300 rounded-xl font-medium text-gray-600 disabled:opacity-50">

                ביטול
              </button>
              <button data-ev-id="ev_f86ea6603f"
            onClick={handleSaveWord}
            disabled={!newWord.trim() || isSaving}
            className="flex-1 py-3 bg-primary text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2">

                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSaving ? 'שומר...' : editingId ? 'שמור שינויים' : 'הוסף'}
              </button>
            </div>
          </div> :

        <div data-ev-id="ev_8c05848fb2" className="p-4 border-t">
            <button data-ev-id="ev_0cb4d56531"
          onClick={startAdd}
          className="w-full py-3 bg-primary text-white rounded-xl font-medium flex items-center justify-center gap-2">

              <Plus className="w-5 h-5" />
              הוסף מילה חדשה
            </button>
          </div>
        }
      </div>
    </div>);

}
```

- [ ] **Step 4: Update `src/components/Card3D.tsx` to accept `categories` as a prop**

Replace lines 1-3 (note: this is the state after Task 1's Step 5 aliasing, not the original file):
```tsx
import { useState, useEffect } from 'react';
import { Word } from '@/types/game';
import { FALLBACK_CATEGORIES as CATEGORIES } from '@/data/fallbackWords';
```
with:
```tsx
import { useState, useEffect } from 'react';
import { Word, Category } from '@/types/game';
```

Add `categories: Category[];` to `Card3DProps` (after `word: Word | null;`):
```tsx
interface Card3DProps {
  word: Word | null;
  categories: Category[];
  isFlipped: boolean;
  ...
```

Add `categories` to the destructured props:
```tsx
export function Card3D({
  word,
  categories,
  isFlipped,
  ...
```

Replace the two `CATEGORIES.find(...)` calls (around line 191-192) with `categories.find(...)`:
```tsx
                {categories.find((c) => c.id === displayWord.category)?.icon}{' '}
                {categories.find((c) => c.id === displayWord.category)?.name}
```

- [ ] **Step 5: Pass `categories` through in `src/pages/Game.tsx`**

In the `useGame()` destructure (around line 15-27), add `categories`:
```tsx
  const {
    settings,
    gameState,
    setDifficulty,
    refreshCard,
    flipCard,
    nextCard,
    nextTeam,
    confirmTransition,
    endGame,
    currentTeam,
    remainingWordsCount,
    categories
  } = useGame();
```

In the `<Card3D .../>` usage (around line 172-181), add the `categories` prop:
```tsx
        <Card3D
          word={gameState.currentWord}
          categories={categories}
          isFlipped={gameState.isCardFlipped}
          onFlip={handleFlip}
          showIllustration={showIllustration}
          teamColor={currentTeam?.color}
          teamName={currentTeam?.name}
          secondsLeft={gameState.isCardFlipped && settings.timerSeconds ? secondsLeft : undefined}
          totalSeconds={settings.timerSeconds || undefined}
          isTimerLow={isLow} />
```

- [ ] **Step 6: Rewrite `src/pages/Index.tsx`**

```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useGame } from '@/context/GameContext';
import { DifficultySelector } from '@/components/DifficultySelector';
import { CategorySelector } from '@/components/CategorySelector';
import { TeamSetup } from '@/components/TeamSetup';
import { TimerSelector } from '@/components/TimerSelector';
import { CardsPerTurnSelector } from '@/components/CardsPerTurnSelector';
import { RoundsSelector } from '@/components/RoundsSelector';
import { WordEditor } from '@/components/WordEditor';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { Play, Settings, ArrowRight } from 'lucide-react';

// Persists across remounts of Index within the same page load, so returning
// to "/" after starting a game (or exiting one) goes straight to settings
// instead of showing the welcome splash again.
let hasSeenWelcome = false;

export default function Index() {
  const navigate = useNavigate();
  const {
    settings,
    setDifficulty,
    toggleCategory,
    selectAllCategories,
    setTimerSeconds,
    setCardsPerTurn,
    setRounds,
    addTeam,
    removeTeam,
    updateTeamName,
    startGame,
    allWords,
    categories,
    visibleCategories,
    addWord,
    removeWord,
    updateWord,
    addCategory,
    dataLoading,
    availableWordsCount
  } = useGame();

  const [showWordEditor, setShowWordEditor] = useState(false);
  const [pendingNewCategoryId, setPendingNewCategoryId] = useState<string | undefined>(undefined);
  const [showWelcome, setShowWelcomeState] = useState(!hasSeenWelcome);

  const setShowWelcome = (value: boolean) => {
    if (!value) hasSeenWelcome = true;
    setShowWelcomeState(value);
  };

  const handleStartGame = () => {
    if (availableWordsCount < 5) {
      alert('אין מספיק מילים בקטגוריות ורמת הקושי שנבחרו. נסו להוסיף מילים או לבחור קטגוריות נוספות.');
      return;
    }
    startGame();
    navigate('/game');
  };

  const handleCategoryAdded = (categoryId: string) => {
    setPendingNewCategoryId(categoryId);
    setShowWordEditor(true);
  };

  const handleCloseWordEditor = () => {
    setShowWordEditor(false);
    setPendingNewCategoryId(undefined);
  };

  if (showWelcome) {
    return <WelcomeScreen onStart={() => setShowWelcome(false)} />;
  }

  if (dataLoading) {
    return (
      <div data-ev-id="ev_loading_words" className="min-h-screen flex items-center justify-center text-gray-400 text-lg">
        טוען מילים...
      </div>
    );
  }

  return (
    <div data-ev-id="ev_dc158692d2" className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-orange-50 relative">
      <div data-ev-id="ev_ed635af1aa" className="max-w-lg mx-auto px-4 py-6 pb-32">
        {/* Header */}
        <div data-ev-id="ev_b83b5923fc" className="text-center mb-8">
          <button data-ev-id="ev_62ddbdd39f"
          onClick={() => setShowWelcome(true)}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors">

            <ArrowRight className="w-6 h-6" />
          </button>
          <div data-ev-id="ev_f5ab55affc" className="text-6xl mb-3">🃏</div>
          <h1 data-ev-id="ev_46c8a9b78e" className="text-3xl font-bold text-gray-800 mb-2">הגדרות משחק</h1>
          <p data-ev-id="ev_18c3cc5f93" className="text-gray-500">התאימו אישית את המשחק</p>
        </div>

        {/* Settings Sections */}
        <div data-ev-id="ev_03aab68ee3" className="flex flex-col gap-6">
          <DifficultySelector
            selected={settings.difficulty}
            onChange={setDifficulty} />


          <CategorySelector
            categories={visibleCategories}
            selected={settings.categories}
            onToggle={toggleCategory}
            onSelectAll={selectAllCategories}
            onAddCategory={addCategory}
            onCategoryAdded={handleCategoryAdded} />


          <TimerSelector
            selected={settings.timerSeconds}
            onChange={setTimerSeconds} />

          <CardsPerTurnSelector
            selected={settings.cardsPerTurn}
            onChange={setCardsPerTurn} />

          <RoundsSelector
            selected={settings.rounds}
            onChange={setRounds} />

          <TeamSetup
            teams={settings.teams}
            onAddTeam={addTeam}
            onRemoveTeam={removeTeam}
            onUpdateName={updateTeamName} />


          {/* Words Info */}
          <div data-ev-id="ev_ce4f06db23" className="bg-white/80 rounded-2xl p-4 flex items-center justify-between">
            <div data-ev-id="ev_5b0ad3575d">
              <div data-ev-id="ev_a47ebc0f60" className="text-gray-500 text-sm">מילים זמינים</div>
              <div data-ev-id="ev_7727b7c6e3" className="text-2xl font-bold text-primary">{availableWordsCount}</div>
            </div>
            <button data-ev-id="ev_6b8a82b985"
            onClick={() => setShowWordEditor(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 transition-colors">

              <Settings className="w-5 h-5" />
              <span data-ev-id="ev_1fe40a47cf" className="font-medium">עריכת מילים</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fixed Start Button */}
      <div data-ev-id="ev_757d3bd61b" className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent">
        <button data-ev-id="ev_2b79c61a57"
        onClick={handleStartGame}
        disabled={availableWordsCount < 5}
        className="w-full max-w-lg mx-auto flex items-center justify-center gap-3 py-5 bg-gradient-to-r from-primary to-purple-600 hover:from-purple-600 hover:to-primary text-white text-xl font-bold rounded-2xl shadow-lg shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">

          <Play className="w-7 h-7" />
          <span data-ev-id="ev_e497b0d1e6">התחל משחק!</span>
        </button>
      </div>

      {/* Word Editor Modal */}
      {showWordEditor &&
      <WordEditor
        words={allWords}
        categories={categories}
        initialAddCategory={pendingNewCategoryId}
        onAddWord={addWord}
        onRemoveWord={removeWord}
        onUpdateWord={updateWord}
        onClose={handleCloseWordEditor} />

      }
    </div>);

}
```

- [ ] **Step 7: Verify**

```bash
npm run build
```
Expected: exits 0, no TypeScript errors.

- [ ] **Step 8: Commit**

```bash
git add src/context/GameContext.tsx src/components/CategorySelector.tsx src/components/WordEditor.tsx src/components/Card3D.tsx src/pages/Game.tsx src/pages/Index.tsx
git commit -m "$(cat <<'EOF'
Wire Supabase-backed words/categories through the app

GameContext now fetches words and categories on mount (falling back to
bundled data if Supabase isn't configured), exposes async CRUD plus
addCategory, and computes visibleCategories (categories with >=1 word).
CategorySelector gets an inline add-category form; adding one opens the
Word Editor pre-filled to that category so the user's next action is
naturally "add a word to it". WordEditor and CategorySelector each show
a per-action (not global) loading/error state around their Supabase
calls.
EOF
)"
```

---

### Task 6: Full manual verification against local Supabase

**Files:** none (verification only; fix forward in this task's files if something's broken).

- [ ] **Step 1: Confirm the local stack is up**

```bash
npx supabase status
```
Expected: shows `API URL: http://127.0.0.1:54321` as running (matches `.env.local` from Task 3).

- [ ] **Step 2: Full build + lint**

```bash
npm run build
npm run lint
```
Expected: both exit 0.

- [ ] **Step 3: Start the dev server and open it**

Use the Preview tool (`preview_start` with the `dev` script from `package.json`, creating `.claude/launch.json` if it doesn't exist yet) rather than a raw background shell.

- [ ] **Step 4: Verify initial load**

Using `preview_snapshot`/`preview_screenshot`: dismiss the welcome screen, confirm the settings screen briefly shows "טוען מילים..." then shows real data — 8 categories all selected, "מילים זמינים" reading 219.

- [ ] **Step 5: Verify word add — loading state actually appears**

Open עריכת מילים (Word Editor), click הוסף מילה חדשה, fill in a word for an existing category, click הוסף. Using `preview_eval` or a quick `preview_screenshot` timed right after the click, confirm the save button shows the spinner + "שומר..." label and is disabled during the request, then reverts and the new word appears in the list. Refresh the page and confirm the word is still there (proves it round-tripped through the local Postgres instance, not just local state).

- [ ] **Step 6: Verify word edit**

Click the pencil icon on the word just added, change its text, save. Confirm the same saving/disabled behavior, and the updated text shows in the list after.

- [ ] **Step 7: Verify word delete — per-row loading state**

Click the trash icon on that word. Confirm only that row shows the spinner (other rows/buttons stay interactive), and the word disappears from the list after. Refresh and confirm it's gone for good.

- [ ] **Step 8: Verify add-category flow end-to-end**

Close the Word Editor. In הוסף קטגוריה חדשה, enter a name + emoji, save. Confirm the save button shows the spinner while in flight. After it succeeds, confirm the Word Editor auto-opens with the add-word form already open and the new category pre-selected in the dropdown. Add a word to it, close the editor, and confirm the new category now appears in the category grid (and is included when "ערבב הכל" is clicked).

- [ ] **Step 9: Verify a full game still plays**

With the new category included, start a game and confirm cards render with the correct category name/icon (exercises the `Card3D`/`Game.tsx` prop wiring from Task 5).

- [ ] **Step 10: Fix forward**

If any step surfaces a bug, fix it in the relevant file from Task 5 and re-run the affected verification steps before continuing.

- [ ] **Step 11: Commit (only if Step 10 required fixes)**

```bash
git add -A
git commit -m "$(cat <<'EOF'
Fix issues found during manual E2E verification
EOF
)"
```

- [ ] **Step 12: Report to the user**

Summarize what was verified, and remind them: this was tested against a local Docker-based Supabase instance for development purposes. For the deployed app to actually persist data across real devices/users, they still need to connect the real Supabase integration via the Vercel "Browse Storage" flow (or `supabase link`), then push this migration (`supabase db push`, or however the Vercel integration surfaces it) to that live project, and set the resulting `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` in Vercel's environment variables.
