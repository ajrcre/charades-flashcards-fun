import { ROUNDS_OPTIONS } from '@/types/game';
import { RotateCcw, Infinity } from 'lucide-react';

interface RoundsSelectorProps {
  selected: number | null;
  onChange: (rounds: number | null) => void;
}

export function RoundsSelector({ selected, onChange }: RoundsSelectorProps) {
  return (
    <div data-ev-id="ev_dc0b5c6efc" className="flex flex-col gap-3">
      <h3 data-ev-id="ev_8611d500af" className="text-lg font-bold text-gray-700">מספר סיבובים</h3>
      
      <div data-ev-id="ev_669d63c37f" className="grid grid-cols-3 gap-2">
        {ROUNDS_OPTIONS.map((option) => {
          const isSelected = selected === option.value;
          const isUnlimited = option.value === null;

          return (
            <button data-ev-id="ev_5e85d008b5"
            key={option.value ?? 'none'}
            onClick={() => onChange(option.value)}
            className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
            isSelected ?
            'border-accent bg-accent/10' :
            'border-gray-200 hover:border-accent/50'}`
            }>

              {isUnlimited ?
              <Infinity className={`w-5 h-5 ${isSelected ? 'text-accent' : 'text-gray-400'}`} /> :

              <RotateCcw className={`w-5 h-5 ${isSelected ? 'text-accent' : 'text-gray-400'}`} />
              }
              <span data-ev-id="ev_2260511ecb"
              className={`text-sm font-medium ${
              isSelected ? 'text-accent' : 'text-gray-600'}`
              }>

                {option.label}
              </span>
            </button>);

        })}
      </div>
      
      <p data-ev-id="ev_9636b29671" className="text-xs text-gray-400 text-center">
        סיבוב = כל קבוצה משחקת פעם אחת
      </p>
    </div>);

}