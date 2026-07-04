import { Team } from '@/types/game';

interface TeamScoresProps {
  teams: Team[];
  currentTeamIndex: number;
  compact?: boolean;
}

export function TeamScores({ teams, currentTeamIndex, compact = false }: TeamScoresProps) {
  if (compact) {
    return (
      <div data-ev-id="ev_f5c1819682" className="flex flex-row gap-2 justify-center flex-wrap">
        {teams.map((team, index) =>
        <div data-ev-id="ev_d82493b519"
        key={team.id}
        className={`px-4 py-2 rounded-full flex items-center gap-2 transition-all ${
        index === currentTeamIndex ?
        'ring-2 ring-offset-2 ring-white scale-105' :
        'opacity-70'}`
        }
        style={{ backgroundColor: team.color }}>

            <span data-ev-id="ev_79b9982e04" className="text-white font-medium text-sm truncate max-w-[80px]">
              {team.name}
            </span>
            <span data-ev-id="ev_2d6cf39a68" className="text-white font-bold text-lg bg-white/20 px-2 rounded-full">
              {team.score}
            </span>
          </div>
        )}
      </div>);

  }

  return (
    <div data-ev-id="ev_a85302af84" className="flex flex-col gap-3 w-full max-w-md mx-auto">
      {teams.map((team, index) =>
      <div data-ev-id="ev_0ffa18e428"
      key={team.id}
      className={`p-4 rounded-2xl flex items-center justify-between transition-all ${
      index === currentTeamIndex ?
      'ring-4 ring-offset-2 scale-105' :
      'opacity-80'}`
      }
      style={{
        backgroundColor: team.color,
        ringColor: team.color
      }}>

          <span data-ev-id="ev_6d224148da" className="text-white font-bold text-xl">{team.name}</span>
          <span data-ev-id="ev_cf7d2ebbfe" className="text-white font-bold text-3xl bg-white/20 px-4 py-1 rounded-xl">
            {team.score}
          </span>
        </div>
      )}
    </div>);

}