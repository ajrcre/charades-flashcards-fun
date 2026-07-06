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
