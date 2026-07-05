import { Word } from '@/types/game';

export function getRandomWord(availableWords: Word[], usedIds: Set<string>): Word | null {
  const unusedWords = availableWords.filter((w) => !usedIds.has(w.id));
  if (unusedWords.length === 0) return null;
  const randomIndex = Math.floor(Math.random() * unusedWords.length);
  return unusedWords[randomIndex];
}
