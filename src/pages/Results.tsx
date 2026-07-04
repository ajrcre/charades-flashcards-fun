import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useGame } from '@/context/GameContext';
import { useSound } from '@/hooks/useSound';
import { TeamScores } from '@/components/TeamScores';
import { Confetti } from '@/components/Confetti';
import { Trophy, RotateCcw, Home } from 'lucide-react';

export default function Results() {
  const navigate = useNavigate();
  const { settings, startGame } = useGame();
  const { playVictory } = useSound();

  // Find winner
  const sortedTeams = [...settings.teams].sort((a, b) => b.score - a.score);
  const winner = sortedTeams[0];
  const isTie = sortedTeams.length > 1 && sortedTeams[0].score === sortedTeams[1].score;

  useEffect(() => {
    playVictory();
  }, [playVictory]);

  const handlePlayAgain = () => {
    startGame();
    navigate('/game');
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <div data-ev-id="ev_329906d242" className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-purple-50 flex flex-col items-center justify-center p-6">
      <Confetti />

      {/* Trophy */}
      <div data-ev-id="ev_432ee84ce5" className="text-8xl mb-6 animate-bounce">
        <Trophy className="w-24 h-24 text-yellow-500" />
      </div>

      {/* Winner Announcement */}
      <div data-ev-id="ev_9b0ed5a7d3" className="text-center mb-8">
        {isTie ?
        <>
            <h1 data-ev-id="ev_9b489aaf26" className="text-3xl font-bold text-gray-800 mb-2">תיקו!</h1>
            <p data-ev-id="ev_078bd67001" className="text-xl text-gray-600">כל הכבוד לכולם!</p>
          </> :

        <>
            <h1 data-ev-id="ev_7611b14fdb" className="text-3xl font-bold text-gray-800 mb-2">🎉 מזל טוב!</h1>
            <div data-ev-id="ev_f61613c3b3"
          className="text-4xl font-bold px-8 py-3 rounded-2xl text-white inline-block"
          style={{ backgroundColor: winner.color }}>

              {winner.name}
            </div>
            <p data-ev-id="ev_38fd199db0" className="text-xl text-gray-600 mt-3">
              עם {winner.score} נקודות!
            </p>
          </>
        }
      </div>

      {/* All Scores */}
      <div data-ev-id="ev_0906f6bbd7" className="w-full max-w-md mb-8">
        <h2 data-ev-id="ev_27a931af98" className="text-lg font-bold text-gray-600 text-center mb-4">תוצאות</h2>
        <TeamScores
          teams={sortedTeams}
          currentTeamIndex={-1} />

      </div>

      {/* Action Buttons */}
      <div data-ev-id="ev_fdec127d78" className="flex flex-col gap-3 w-full max-w-md">
        <button data-ev-id="ev_9cc9aa8616"
        onClick={handlePlayAgain}
        className="w-full py-4 bg-gradient-to-r from-primary to-purple-600 text-white text-xl font-bold rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-primary/30 transition-all active:scale-[0.98]">

          <RotateCcw className="w-6 h-6" />
          משחק נוסף
        </button>
        
        <button data-ev-id="ev_6d32643a01"
        onClick={handleBackToHome}
        className="w-full py-4 bg-white border-2 border-gray-200 text-gray-700 text-xl font-medium rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98]">

          <Home className="w-6 h-6" />
          חזרה להגדרות
        </button>
      </div>
    </div>);

}