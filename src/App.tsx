/**
 * ⚠️ ROUTING RULES:
 * - Define all routes here using <Routes> + <Route>
 * - <BrowserRouter> is in main.tsx — do NOT add another router
 * - Use static imports only — no React.lazy()
 */
import { Routes, Route } from 'react-router';
import Index from '@/pages/Index';
import Game from '@/pages/Game';
import Results from '@/pages/Results';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/game" element={<Game />} />
      <Route path="/results" element={<Results />} />
    </Routes>
  );
}
