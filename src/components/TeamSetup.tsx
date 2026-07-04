import { Team, TEAM_COLORS } from '@/types/game';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface TeamSetupProps {
  teams: Team[];
  onAddTeam: (name: string) => void;
  onRemoveTeam: (id: string) => void;
  onUpdateName: (id: string, name: string) => void;
}

export function TeamSetup({ teams, onAddTeam, onRemoveTeam, onUpdateName }: TeamSetupProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAddTeam = () => {
    onAddTeam(`קבוצה ${teams.length + 1}`);
  };

  return (
    <div data-ev-id="ev_d67709425a" className="flex flex-col gap-3">
      <h3 data-ev-id="ev_d9dad80bae" className="text-lg font-bold text-gray-700">קבוצות</h3>
      
      <div data-ev-id="ev_ee45f7a896" className="flex flex-col gap-2">
        {teams.map((team, index) =>
        <div data-ev-id="ev_22d25f0aaf"
        key={team.id}
        className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">

            <div data-ev-id="ev_a5cadd44b3"
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg"
          style={{ backgroundColor: team.color }}>

              {index + 1}
            </div>
            
            {editingId === team.id ?
          <input data-ev-id="ev_d83f135fe7"
          type="text"
          value={team.name}
          onChange={(e) => onUpdateName(team.id, e.target.value)}
          onBlur={() => setEditingId(null)}
          onKeyDown={(e) => e.key === 'Enter' && setEditingId(null)}
          autoFocus
          className="flex-1 px-3 py-2 border-2 border-primary rounded-lg text-right font-medium" /> :


          <button data-ev-id="ev_ce6457fbec"
          onClick={() => setEditingId(team.id)}
          className="flex-1 text-right font-medium text-gray-700 hover:text-primary">

                {team.name}
              </button>
          }
            
            {teams.length > 2 &&
          <button data-ev-id="ev_2af6912171"
          onClick={() => onRemoveTeam(team.id)}
          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">

                <Trash2 className="w-5 h-5" />
              </button>
          }
          </div>
        )}
      </div>
      
      {teams.length < 4 &&
      <button data-ev-id="ev_ea4063a313"
      onClick={handleAddTeam}
      className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-primary hover:text-primary transition-colors">

          <Plus className="w-5 h-5" />
          <span data-ev-id="ev_d244693718" className="font-medium">הוסף קבוצה</span>
        </button>
      }
    </div>);

}