import { Difficulty, DIFFICULTY_LABELS } from '@/types/game';
import { Baby, User, Users } from 'lucide-react';

interface DifficultySelectorProps {
  selected: Difficulty;
  onChange: (difficulty: Difficulty) => void;
}

const DIFFICULTY_CONFIG: Record<Difficulty, {icon: typeof Baby;description: string;}> = {
  kids: { icon: Baby, description: 'מילים פשוטים + איורים' },
  children: { icon: User, description: 'מילים ברמת קושי בינוני' },
  adults: { icon: Users, description: 'מילים מאתגרות ומושגים' }
};

export function DifficultySelector({ selected, onChange }: DifficultySelectorProps) {
  return (
    <div data-ev-id="ev_92c9fb4a79" className="flex flex-col gap-3">
      <h3 data-ev-id="ev_297ac251c3" className="text-lg font-bold text-gray-700 mb-1">רמת קושי</h3>
      <div data-ev-id="ev_a47ee089d4" className="flex flex-col gap-2">
        {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((difficulty) => {
          const config = DIFFICULTY_CONFIG[difficulty];
          const Icon = config.icon;
          const isSelected = selected === difficulty;

          return (
            <button data-ev-id="ev_d9b3dafa16"
            key={difficulty}
            onClick={() => onChange(difficulty)}
            className={`p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${
            isSelected ?
            'border-primary bg-primary/10' :
            'border-gray-200 hover:border-primary/50'}`
            }>

              <div data-ev-id="ev_00dffacede"
              className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500'}`
              }>

                <Icon className="w-6 h-6" />
              </div>
              <div data-ev-id="ev_35d7d8edc4" className="text-right flex-1">
                <div data-ev-id="ev_72f8ff6071" className={`font-bold ${isSelected ? 'text-primary' : 'text-gray-700'}`}>
                  {DIFFICULTY_LABELS[difficulty]}
                </div>
                <div data-ev-id="ev_a82e84c2a8" className="text-sm text-gray-500">{config.description}</div>
              </div>
            </button>);

        })}
      </div>
    </div>);

}