import { CARDS_PER_TURN_OPTIONS } from '@/types/game';
import { Layers, Infinity } from 'lucide-react';

interface CardsPerTurnSelectorProps {
  selected: number | null;
  onChange: (cards: number | null) => void;
}

export function CardsPerTurnSelector({ selected, onChange }: CardsPerTurnSelectorProps) {
  return (
    <div data-ev-id="ev_26ddb4b709" className="flex flex-col gap-3">
      <h3 data-ev-id="ev_9abb8da3f0" className="text-lg font-bold text-gray-700">קלפים לתור</h3>
      
      <div data-ev-id="ev_df8036339d" className="grid grid-cols-3 gap-2">
        {CARDS_PER_TURN_OPTIONS.map((option) => {
          const isSelected = selected === option.value;
          const isUnlimited = option.value === null;

          return (
            <button data-ev-id="ev_eb1a303b2a"
            key={option.value ?? 'none'}
            onClick={() => onChange(option.value)}
            className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
            isSelected ?
            'border-secondary bg-secondary/10' :
            'border-gray-200 hover:border-secondary/50'}`
            }>

              {isUnlimited ?
              <Infinity className={`w-5 h-5 ${isSelected ? 'text-secondary' : 'text-gray-400'}`} /> :

              <Layers className={`w-5 h-5 ${isSelected ? 'text-secondary' : 'text-gray-400'}`} />
              }
              <span data-ev-id="ev_4705847cfe"
              className={`text-sm font-medium ${
              isSelected ? 'text-secondary' : 'text-gray-600'}`
              }>

                {option.label}
              </span>
            </button>);

        })}
      </div>
      
      <p data-ev-id="ev_a778f50875" className="text-xs text-gray-400 text-center">
        כשמגיעים למספר הקלפים - התור עובר לקבוצה הבאה
      </p>
    </div>);

}