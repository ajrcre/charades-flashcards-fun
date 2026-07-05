import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useGame } from '@/context/GameContext';
import { useTimer } from '@/hooks/useTimer';
import { useSound } from '@/hooks/useSound';
import { Card3D } from '@/components/Card3D';
import { TransitionCard } from '@/components/TransitionCard';
import { TeamScores } from '@/components/TeamScores';
import { ActionButtons } from '@/components/ActionButtons';
import { Difficulty, DIFFICULTY_SHORT_LABELS } from '@/types/game';
import { Home, ArrowLeft, Baby, User, Users, Trophy } from 'lucide-react';

export default function Game() {
  const navigate = useNavigate();
  const {
    settings,
    gameState,
    setDifficulty,
    refreshCard,
    flipCard,
    nextCard,
    nextTeam,
    confirmTransition,
    endGame,
    currentTeam,
    remainingWordsCount,
    categories
  } = useGame();
  const { playSuccess, playSkip, playTimeUp, playFlip } = useSound();

  const handleTimeUp = useCallback(() => {
    playTimeUp();
    // Show time's up for a moment, then switch teams
    setTimeout(() => {
      const gameEnded = nextTeam();
      if (gameEnded || remainingWordsCount <= 0) {
        navigate('/results');
      }
    }, 1500);
  }, [playTimeUp, nextTeam, navigate, remainingWordsCount]);

  const {
    secondsLeft,
    isRunning,
    isLow,
    start,
    reset
  } = useTimer({
    initialSeconds: settings.timerSeconds || 60,
    onTimeUp: handleTimeUp,
    autoStart: false
  });

  // Redirect to home only if navigated directly to /game without starting a game
  useEffect(() => {
    // Only redirect if ALL of these are true:
    // - Game is not playing
    // - No current word
    // - Not showing transition
    // - No words have been used (game was never started)
    const gameNeverStarted = 
      !gameState.isPlaying && 
      !gameState.currentWord && 
      !gameState.showingTransition && 
      gameState.usedWordIds.size === 0;
    
    if (gameNeverStarted) {
      navigate('/');
    }
  }, [gameState.isPlaying, gameState.currentWord, gameState.showingTransition, gameState.usedWordIds.size, navigate]);

  // Start timer when card is flipped (only if timer is enabled)
  useEffect(() => {
    if (gameState.isCardFlipped && settings.timerSeconds && !isRunning) {
      start();
    }
  }, [gameState.isCardFlipped, settings.timerSeconds, isRunning, start]);

  const handleFlip = () => {
    playFlip();
    flipCard();
  };

  const handleSuccess = () => {
    playSuccess();
    nextCard(true);

    // Check if no more words
    if (remainingWordsCount <= 1) {
      endGame();
      navigate('/results');
      return;
    }

    // Check if reached cards per turn limit
    const newCardsPlayed = gameState.cardsPlayedThisTurn + 1;
    if (settings.cardsPerTurn && newCardsPlayed >= settings.cardsPerTurn) {
      const gameEnded = nextTeam();
      if (gameEnded) {
        navigate('/results');
      }
    }
  };

  const handleSkip = () => {
    playSkip();
    nextCard(false);

    // Check if no more words
    if (remainingWordsCount <= 1) {
      endGame();
      navigate('/results');
      return;
    }

    // Check if reached cards per turn limit
    const newCardsPlayed = gameState.cardsPlayedThisTurn + 1;
    if (settings.cardsPerTurn && newCardsPlayed >= settings.cardsPerTurn) {
      const gameEnded = nextTeam();
      if (gameEnded) {
        navigate('/results');
      }
    }
  };

  const handleEndTurn = () => {
    const gameEnded = nextTeam();
    if (gameEnded || remainingWordsCount <= 0) {
      navigate('/results');
    }
  };

  const handleFinishGame = () => {
    if (confirm('לסיים את המשחק ולראות תוצאות?')) {
      endGame();
      navigate('/results');
    }
  };

  const handleExit = () => {
    if (confirm('בטוח שתרצה לסיים את המשחק?')) {
      endGame();
      navigate('/');
    }
  };

  const handleWordsExhausted = () => {
    endGame();
    navigate('/results');
  };

  const showIllustration = settings.difficulty === 'kids';

  return (
    <div data-ev-id="ev_032bf4c4e3" className="min-h-screen bg-gradient-to-br from-purple-100 via-white to-orange-100 flex flex-col">
      {/* Card - at top */}
      <div data-ev-id="ev_4377cd53ab" className="flex-1 flex items-center justify-center p-4 pt-6">
        {gameState.showingTransition ?
        <TransitionCard
          teams={settings.teams}
          currentTeamIndex={gameState.currentTeamIndex}
          nextTeamIndex={gameState.nextTeamIndex ?? 0}
          currentRound={gameState.currentRound}
          totalRounds={settings.rounds}
          isNewRound={gameState.turnsPlayedThisRound + 1 >= settings.teams.length}
          onContinue={() => {
            reset(settings.timerSeconds || 60);
            confirmTransition();
          }}
        /> :


        <Card3D
          word={gameState.currentWord}
          categories={categories}
          isFlipped={gameState.isCardFlipped}
          onFlip={handleFlip}
          showIllustration={showIllustration}
          teamColor={currentTeam?.color}
          teamName={currentTeam?.name}
          secondsLeft={gameState.isCardFlipped && settings.timerSeconds ? secondsLeft : undefined}
          totalSeconds={settings.timerSeconds || undefined}
          isTimerLow={isLow} />

        }
      </div>

      {/* Action Buttons - hide during transition */}
      <div data-ev-id="ev_b58e865b5b" className={`p-4 ${gameState.showingTransition ? 'invisible' : ''}`}>
        {gameState.isCardFlipped ?
        <div data-ev-id="ev_b29ffea93b" className="flex flex-col gap-3">
            <ActionButtons
            onSuccess={handleSuccess}
            onSkip={handleSkip}
            disabled={!gameState.currentWord} />

            
            {/* End Turn Button */}
            <button data-ev-id="ev_94d3a4f364"
          onClick={handleEndTurn}
          className="w-full max-w-md mx-auto py-3 bg-secondary hover:bg-orange-600 text-white font-bold text-lg rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-lg">

              <ArrowLeft className="w-6 h-6" />
              <span data-ev-id="ev_c8644fc4b1">החלף קבוצה</span>
            </button>
          </div> :

        gameState.currentWord ?
        <div data-ev-id="ev_5c6e5e30c8" className="text-center">
            <div data-ev-id="ev_0d39ce89ab" className="text-xl text-gray-500 animate-pulse">
              לחץ על הקלף כדי להפוך
            </div>
          </div> :

        <div data-ev-id="ev_a1b2c3d4e5" className="flex flex-col gap-3 items-center">
            <div className="text-lg text-gray-600 font-medium">
              נגמרו המילים בקטגוריות ורמת הקושי שנבחרו 🎉
            </div>
            <button
          onClick={handleWordsExhausted}
          className="w-full max-w-md mx-auto py-3 bg-primary hover:bg-purple-700 text-white font-bold text-lg rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-lg">

              <Trophy className="w-6 h-6" />
              <span>לסיום המשחק ולתוצאות</span>
            </button>
          </div>
        }
      </div>

      {/* Bottom Controls */}
      <div data-ev-id="ev_b978e26996" className="bg-white/60 backdrop-blur-sm border-t border-gray-200 p-3 flex flex-col gap-2">
        {/* Difficulty Selector */}
        <div data-ev-id="ev_095edaa812" className="flex flex-row gap-1 justify-center">
          {(["kids", "children", "adults"] as Difficulty[]).map((diff) => {
            const isSelected = settings.difficulty === diff;
            const Icon = diff === 'kids' ? Baby : diff === 'children' ? User : Users;

            return (
              <button data-ev-id="ev_91fe0d841b"
              key={diff}
              onClick={() => {
                if (diff !== settings.difficulty) {
                  setDifficulty(diff);
                  if (!gameState.isCardFlipped) {
                    refreshCard(diff);
                  }
                }
              }}
              className={`flex-1 py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              isSelected ?
              'bg-primary text-white shadow-md' :
              'bg-gray-100 text-gray-600 hover:bg-gray-200'}`
              }>

                <Icon className="w-4 h-4" />
                <span data-ev-id="ev_9f7f1456b3" className="text-sm font-medium">{DIFFICULTY_SHORT_LABELS[diff]}</span>
              </button>);

          })}
        </div>

        {/* Bottom Bar: Home, Scores, Round, Finish */}
        <div data-ev-id="ev_acfed2b4c2" className="flex items-center justify-between gap-2">
          <button data-ev-id="ev_f2bb064453"
          onClick={handleExit}
          className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">

            <Home className="w-5 h-5 text-gray-600" />
          </button>

          <TeamScores
            teams={settings.teams}
            currentTeamIndex={gameState.currentTeamIndex}
            compact />


          {settings.rounds &&
          <div data-ev-id="ev_55086a68b4" className="bg-accent/20 text-accent px-3 py-1 rounded-full font-bold text-sm">
              {gameState.currentRound}/{settings.rounds}
            </div>
          }

          <button data-ev-id="ev_10f35c614a"
          onClick={handleFinishGame}
          className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-full font-bold text-sm flex items-center gap-1 transition-colors">

            <Trophy className="w-4 h-4" />
            סיים
          </button>
        </div>
      </div>
    </div>);

}