import { ReactNode } from 'react';
import { GameProvider } from '@/context/GameContext';

/**
 * ⚠️ App-wide providers. Add new providers here — they'll be available in all routes.
 * This component wraps <BrowserRouter> in main.tsx.
 * NEVER add <BrowserRouter> or any router here.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GameProvider>
      {children}
    </GameProvider>
  );
}
