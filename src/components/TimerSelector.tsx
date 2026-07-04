import { TIMER_OPTIONS } from '@/types/game';
import { Clock, TimerOff } from 'lucide-react';

interface TimerSelectorProps {
  selected: number | null;
  onChange: (seconds: number | null) => void;
}

export function TimerSelector({ selected, onChange }: TimerSelectorProps) {
  return (
    <div data-ev-id="ev_81e9ff49f3" className="flex flex-col gap-3">
      <h3 data-ev-id="ev_ac320418b1" className="text-lg font-bold text-gray-700">זמן לתור</h3>
      
      <div data-ev-id="ev_bba533acc9" className="grid grid-cols-3 gap-2">
        {TIMER_OPTIONS.map((option) => {
          const isSelected = selected === option.value;
          const isNoTimer = option.value === null;

          return (
            <button data-ev-id="ev_8f5561cdc8"
            key={option.value ?? 'none'}
            onClick={() => onChange(option.value)}
            className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${
            isSelected ?
            'border-primary bg-primary/10' :
            'border-gray-200 hover:border-primary/50'}`
            }>

              {isNoTimer ?
              <TimerOff className={`w-5 h-5 ${isSelected ? 'text-primary' : 'text-gray-400'}`} /> :

              <Clock className={`w-5 h-5 ${isSelected ? 'text-primary' : 'text-gray-400'}`} />
              }
              <span data-ev-id="ev_ba50160ab3"
              className={`text-sm font-medium ${
              isSelected ? 'text-primary' : 'text-gray-600'}`
              }>

                {option.label}
              </span>
            </button>);

        })}
      </div>
    </div>);

}