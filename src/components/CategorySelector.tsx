import { CategoryId } from '@/types/game';
import { CATEGORIES } from '@/data/words';
import { Shuffle } from 'lucide-react';

interface CategorySelectorProps {
  selected: CategoryId[];
  onChange: (categories: CategoryId[]) => void;
}

export function CategorySelector({ selected, onChange }: CategorySelectorProps) {
  const allSelected = selected.length === CATEGORIES.length;

  const toggleCategory = (id: CategoryId) => {
    if (selected.includes(id)) {
      // Don't allow deselecting last category
      if (selected.length > 1) {
        onChange(selected.filter((c) => c !== id));
      }
    } else {
      onChange([...selected, id]);
    }
  };

  const selectAll = () => {
    onChange(CATEGORIES.map((c) => c.id));
  };

  return (
    <div data-ev-id="ev_3327b5728a" className="flex flex-col gap-3">
      <div data-ev-id="ev_a8e32ddc9a" className="flex items-center justify-between">
        <h3 data-ev-id="ev_3afde0451b" className="text-lg font-bold text-gray-700">קטגוריות</h3>
        <button data-ev-id="ev_2c108ee576"
        onClick={selectAll}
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
        {CATEGORIES.map((category) => {
          const isSelected = selected.includes(category.id);
          return (
            <button data-ev-id="ev_89a3b01b8b"
            key={category.id}
            onClick={() => toggleCategory(category.id)}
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
    </div>);

}