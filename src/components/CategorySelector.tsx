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
