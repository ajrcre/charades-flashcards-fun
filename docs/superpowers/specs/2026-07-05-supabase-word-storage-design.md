# Supabase-backed shared word & category storage

## Problem

Word edits made through the in-app Word Editor only live in React state
(`GameContext.tsx`). They are lost on page refresh and never seen on another
device. The goal is a shared word list (and now categories) that persists
across devices/users with no login system, using Supabase (a Vercel-supported
storage provider already scaffolded into this project via
`src/integrations/supabase/`).

## Scope decisions

- **Shared, global data** — no user accounts. Anyone using the app can add,
  edit, or delete words and add categories; changes are visible to everyone.
  This is an accepted trust trade-off (same model as a shared whiteboard).
- **Full migration, not a diff overlay** — the static `src/data/words.ts` word
  list is replaced entirely by Supabase tables. No more `custom-` id /
  soft-delete overlay in `GameContext.tsx`.
- **Categories: add-only.** Users can create new categories (name + emoji
  icon). No edit/delete UI for categories in this iteration.
- **No realtime sync.** Other users' edits appear on next load/refresh, not
  live while playing.
- **External dependency**: the Supabase integration itself must be connected
  to this Vercel project (via the "Browse Storage" → Supabase marketplace
  flow, or `supabase link`) before `VITE_SUPABASE_URL` /
  `VITE_SUPABASE_ANON_KEY` exist and the app can read/write real data. Until
  then, `supabase` client is `null` and the app falls back to a small bundled
  seed list in read-only mode (existing fallback pattern in `client.ts`).

## Data model

```sql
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
  difficulty text not null,
  illustration text,
  created_at timestamptz not null default now()
);
```

`CategoryId` in `src/types/game.ts` changes from a fixed string union to a
plain `string` (holds a category's uuid). `Word.category` continues to be
named `category` in the app's `Word` type (mapped to `category_id` in the DB
row) to minimize churn in existing components.

### RLS

Both tables have RLS enabled with permissive policies allowing anonymous
`select`/`insert`/`update`/`delete`, matching the "shared, no-auth" scope
decision above.

### Seed migration

A single SQL migration under `supabase/migrations/`:
1. Inserts the 8 current categories (חיות, מקצועות, ספורט, אוכל, סרטים
   וטלוויזיה, פעולות, מקומות, חפצים) with their current emoji icons.
2. Inserts every word currently in `src/data/words.ts`, looking up its
   category's generated uuid by name (e.g.
   `(select id from categories where name = 'חיות')`).

After this migration lands and is verified, `src/data/words.ts` is deleted.

## Category visibility rule

A category is only shown in `CategorySelector.tsx`'s grid, and only counted
by "select all" (ערבב הכל / `selectAllCategories`), if at least one word
currently references it:

```ts
const visibleCategories = categories.filter(
  (c) => words.some((w) => w.category === c.id)
);
```

This is computed client-side from live data, not a stored flag, so it stays
correct as words are added/removed. A newly added category (0 words) is
therefore invisible in the grid until it has a word — see the UX flow below.

## UX: adding a category

The add-category form lives inline in `CategorySelector.tsx` (name + emoji
icon fields, styled like the word-add form in `WordEditor.tsx`).

On successful add:
1. `Index.tsx` receives an `onCategoryAdded(categoryId)` callback from
   `CategorySelector`.
2. It opens the Word Editor modal (`setShowWordEditor(true)`) passing a new
   `initialAddCategory={categoryId}` prop to `WordEditor`.
3. `WordEditor`, on mount with `initialAddCategory` set, opens the add-word
   form directly (`isAdding = true`) with that category pre-selected in the
   category dropdown, so the user's next action is naturally "add a word to
   this new category" — avoiding the confusion of a category that
   immediately vanishes from the grid.

## GameContext changes (`src/context/GameContext.tsx`)

- Remove `customWords`, `deletedWordIds`, and all `custom-`-id / soft-delete
  logic.
- Add `words`, `categories`, and a `dataLoading` state; fetch both from
  Supabase in a `useEffect` on mount (or use the bundled fallback seed if
  `supabase` is `null`).
- `addWord`/`updateWord`/`removeWord` become real Supabase
  insert/update/delete calls; on success, patch local state from the
  response (no full refetch needed).
- New `addCategory(name, icon)`: inserts into `categories`, appends the
  returned row to local state, returns the new category's id (so `Index.tsx`
  can pass it to `WordEditor`).
- New `visibleCategories` computed value (see rule above); `CategorySelector`
  renders from this instead of the static `CATEGORIES` import.
- `selectAllCategories` selects all `visibleCategories` ids instead of all
  `CATEGORIES` ids.
- Initial `settings.categories` default (currently a hardcoded list of 8
  string ids) must be derived once data has loaded, since ids are now
  DB-generated uuids — initialize it to "all visible categories" the first
  time `words`/`categories` finish loading, rather than a hardcoded array.

## Loading states (per action, not global)

- Word add/edit save button: disabled + spinner label while in flight;
  re-enabled on success or failure. Input values are preserved on failure
  (nothing lost) with an inline error message shown near the form.
- Word delete: only the specific row being deleted shows a spinner/disabled
  state — not the whole list.
- Category add button: same disabled+spinner+inline-error pattern.
- Initial `words`+`categories` fetch: a loading state gates the settings
  screen (`Index.tsx`) until first load completes.
- These states will be manually verified in the browser (add/edit/delete a
  word, add a category) as part of implementation — not just asserted from
  reading the code.

## Out of scope (explicitly deferred)

- User accounts / auth / per-user private word lists.
- Realtime multi-device sync while actively editing.
- Editing or deleting categories.
- Any offline/optimistic-write conflict resolution beyond what's described
  above.
