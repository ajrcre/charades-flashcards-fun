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
