import { Team } from '@/types/game';
import { Trophy, ArrowLeft, RotateCcw } from 'lucide-react';

interface TransitionCardProps {
  teams: Team[];
  currentTeamIndex: number;
  nextTeamIndex: number;
  currentRound: number;
  totalRounds: number | null;
  isNewRound: boolean;
  onContinue: () => void;
}

export function TransitionCard({
  teams,
  currentTeamIndex,
  nextTeamIndex,
  currentRound,
  totalRounds,
  isNewRound,
  onContinue
}: TransitionCardProps) {
  const nextTeam = teams[nextTeamIndex];

  // Sort teams by score for display
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  const nextRound = isNewRound ? currentRound + 1 : currentRound;

  return (
    <div data-ev-id="ev_726fa8e4b6"
    className="w-full max-w-[380px] aspect-[3/4] mx-auto rounded-3xl flex flex-col items-center justify-between p-6"
    style={{
      background: isNewRound ?
      `linear-gradient(135deg, #fbbf2420 0%, white 50%, #fbbf2420 100%)` :
      `linear-gradient(135deg, ${nextTeam.color}20 0%, white 50%, ${nextTeam.color}20 100%)`,
      boxShadow: isNewRound ?
      `0 25px 50px -12px #fbbf2440` :
      `0 25px 50px -12px ${nextTeam.color}40`,
      border: isNewRound ?
      `3px solid #fbbf24` :
      `3px solid ${nextTeam.color}`
    }}>

      {/* Header */}
      <div data-ev-id="ev_f446e0ba98" className="text-center">
        {isNewRound ?
        <>
            <div data-ev-id="ev_1cd9784fa8" className="text-5xl mb-2">✨</div>
            <h2 data-ev-id="ev_04365f1134" className="text-2xl font-bold text-gray-800">סיימנו סיבוב {currentRound}!</h2>
            {totalRounds &&
          <p data-ev-id="ev_5a4197d2b5" className="text-lg text-yellow-600 font-bold mt-1">
                מתחילים סיבוב {nextRound} מתוך {totalRounds}
              </p>
          }
          </> :

        <>
            <div data-ev-id="ev_f320e931bf" className="text-5xl mb-2">🔄</div>
            <h2 data-ev-id="ev_aa30ca4830" className="text-2xl font-bold text-gray-800">החלפת תור!</h2>
          </>
        }
      </div>

      {/* Scores */}
      <div data-ev-id="ev_8766f00b6c" className="w-full flex flex-col gap-2">
        <div data-ev-id="ev_46c17c9baf" className="text-center text-gray-500 text-sm font-medium mb-1">
          <Trophy className="w-4 h-4 inline-block ml-1" />
          מצב הניקוד
        </div>
        {sortedTeams.map((team, index) =>
        <div data-ev-id="ev_afacc5d028"
        key={team.id}
        className={`flex items-center justify-between px-4 py-3 rounded-xl ${
        index === 0 ? 'bg-yellow-100 ring-2 ring-yellow-400' : 'bg-gray-100'}`
        }>

            <div data-ev-id="ev_7a82d83f78" className="flex items-center gap-2">
              {index === 0 && <span data-ev-id="ev_7bc9e6c657" className="text-lg">👑</span>}
              <span data-ev-id="ev_a64d347663"
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: team.color }} />

              <span data-ev-id="ev_0141399c81" className="font-bold text-gray-800">{team.name}</span>
            </div>
            <span data-ev-id="ev_476dc06e1f" className="text-2xl font-black" style={{ color: team.color }}>
              {team.score}
            </span>
          </div>
        )}
      </div>

      {/* Next Team */}
      <div data-ev-id="ev_3b34046e36" className="w-full">
        <button data-ev-id="ev_3b5edea757"
        onClick={onContinue}
        className="w-full py-4 rounded-2xl text-white font-bold text-xl flex items-center justify-center gap-3 transition-transform active:scale-[0.98]"
        style={{ backgroundColor: nextTeam.color }}>

          <span data-ev-id="ev_9275a14087">תור {nextTeam.name}</span>
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>
    </div>);

}