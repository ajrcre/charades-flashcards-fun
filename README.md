# נחש את המילה — Charades Card Game

A mobile-first charades / word-guessing party game, built as a React + Vite SPA with a full Hebrew (RTL) interface. Split into teams, flip a virtual 3D card, and act out or describe the word before the timer runs out.

## How it works

1. **Split into teams** — 2 to however many groups you want, each with a name and a live score.
2. **Pick a difficulty** — little kids (3-6, simple words with emoji illustrations), kids (7-12), or adults (harder/abstract words).
3. **Pick categories** — Animals, Professions, Sports, Food, Movies & TV, Actions, Places, Objects — or mix them all.
4. **Configure the round** — timer length (or untimed), cards per turn, and number of rounds.
5. **Play** — flip the card, act it out or give verbal clues, and the team guesses before time runs out. Mark each card correct or skip; words already shown don't repeat until the deck resets.
6. **See results** — a winner announcement (or tie) with confetti and the final scoreboard, with options to play again or go back to setup.

## Screenshots

| Home | Game setup |
| --- | --- |
| ![Home screen](docs/screenshots/01-home.png) | ![Game setup screen](docs/screenshots/02-setup.png) |

| Gameplay | Results |
| --- | --- |
| ![Gameplay screen](docs/screenshots/03-gameplay.png) | ![Results screen](docs/screenshots/04-results.png) |

## Tech stack

- [React](https://react.dev/) + [Vite](https://vite.dev/) (`@vitejs/plugin-react-swc`), TypeScript
- [react-router](https://reactrouter.com/) for client-side routing (`/`, `/game`, `/results`)
- [Tailwind CSS v4](https://tailwindcss.com/)

Everything runs client-side — word data is static ([`src/data/words.ts`](src/data/words.ts)) and game/team/score state lives in React context. No backend or database is required.

## Getting started

```bash
npm install
npm run dev
```

## Deploying to Vercel

This is a client-side-routed SPA, so Vercel needs a rewrite so that direct links to `/game` or `/results` don't 404 — see [`vercel.json`](vercel.json). No environment variables are needed.
