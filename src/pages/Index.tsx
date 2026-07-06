import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useGame } from '@/context/GameContext';
import { DifficultySelector } from '@/components/DifficultySelector';
import { CategorySelector } from '@/components/CategorySelector';
import { TeamSetup } from '@/components/TeamSetup';
import { TimerSelector } from '@/components/TimerSelector';
import { CardsPerTurnSelector } from '@/components/CardsPerTurnSelector';
import { RoundsSelector } from '@/components/RoundsSelector';
import { WordEditor } from '@/components/WordEditor';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { Play, Settings, ArrowRight } from 'lucide-react';

// Persists across remounts of Index within the same page load, so returning
// to "/" after starting a game (or exiting one) goes straight to settings
// instead of showing the welcome splash again.
let hasSeenWelcome = false;

export default function Index() {
  const navigate = useNavigate();
  const {
    settings,
    setDifficulty,
    toggleCategory,
    selectAllCategories,
    setTimerSeconds,
    setCardsPerTurn,
    setRounds,
    addTeam,
    removeTeam,
    updateTeamName,
    startGame,
    allWords,
    categories,
    visibleCategories,
    addWord,
    removeWord,
    updateWord,
    addCategory,
    dataLoading,
    availableWordsCount
  } = useGame();

  const [showWordEditor, setShowWordEditor] = useState(false);
  const [pendingNewCategoryId, setPendingNewCategoryId] = useState<string | undefined>(undefined);
  const [showWelcome, setShowWelcomeState] = useState(!hasSeenWelcome);

  const setShowWelcome = (value: boolean) => {
    if (!value) hasSeenWelcome = true;
    setShowWelcomeState(value);
  };

  const handleStartGame = () => {
    if (availableWordsCount < 5) {
      alert('אין מספיק מילים בקטגוריות ורמת הקושי שנבחרו. נסו להוסיף מילים או לבחור קטגוריות נוספות.');
      return;
    }
    startGame();
    navigate('/game');
  };

  const handleCategoryAdded = (categoryId: string) => {
    setPendingNewCategoryId(categoryId);
    setShowWordEditor(true);
  };

  const handleCloseWordEditor = () => {
    setShowWordEditor(false);
    setPendingNewCategoryId(undefined);
  };

  if (showWelcome) {
    return <WelcomeScreen onStart={() => setShowWelcome(false)} />;
  }

  if (dataLoading) {
    return (
      <div data-ev-id="ev_loading_words" className="min-h-screen flex items-center justify-center text-gray-400 text-lg">
        טוען מילים...
      </div>
    );
  }

  return (
    <div data-ev-id="ev_dc158692d2" className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-orange-50 relative">
      <div data-ev-id="ev_ed635af1aa" className="max-w-lg mx-auto px-4 py-6 pb-32">
        {/* Header */}
        <div data-ev-id="ev_b83b5923fc" className="text-center mb-8">
          <button data-ev-id="ev_62ddbdd39f"
          onClick={() => setShowWelcome(true)}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors">

            <ArrowRight className="w-6 h-6" />
          </button>
          <div data-ev-id="ev_f5ab55affc" className="text-6xl mb-3">🃏</div>
          <h1 data-ev-id="ev_46c8a9b78e" className="text-3xl font-bold text-gray-800 mb-2">הגדרות משחק</h1>
          <p data-ev-id="ev_18c3cc5f93" className="text-gray-500">התאימו אישית את המשחק</p>
        </div>

        {/* Settings Sections */}
        <div data-ev-id="ev_03aab68ee3" className="flex flex-col gap-6">
          <DifficultySelector
            selected={settings.difficulty}
            onChange={setDifficulty} />


          <CategorySelector
            categories={visibleCategories}
            selected={settings.categories}
            onToggle={toggleCategory}
            onSelectAll={selectAllCategories}
            onAddCategory={addCategory}
            onCategoryAdded={handleCategoryAdded} />

          {!dataLoading && visibleCategories.length === 0 && (
            <p className="text-center text-gray-400 text-sm -mt-4">
              אין עדיין קטגוריות עם מילים — הוסיפו קטגוריה למטה כדי להתחיל
            </p>
          )}


          <TimerSelector
            selected={settings.timerSeconds}
            onChange={setTimerSeconds} />

          <CardsPerTurnSelector
            selected={settings.cardsPerTurn}
            onChange={setCardsPerTurn} />

          <RoundsSelector
            selected={settings.rounds}
            onChange={setRounds} />

          <TeamSetup
            teams={settings.teams}
            onAddTeam={addTeam}
            onRemoveTeam={removeTeam}
            onUpdateName={updateTeamName} />


          {/* Words Info */}
          <div data-ev-id="ev_ce4f06db23" className="bg-white/80 rounded-2xl p-4 flex items-center justify-between">
            <div data-ev-id="ev_5b0ad3575d">
              <div data-ev-id="ev_a47ebc0f60" className="text-gray-500 text-sm">מילים זמינים</div>
              <div data-ev-id="ev_7727b7c6e3" className="text-2xl font-bold text-primary">{availableWordsCount}</div>
            </div>
            <button data-ev-id="ev_6b8a82b985"
            onClick={() => setShowWordEditor(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-600 transition-colors">

              <Settings className="w-5 h-5" />
              <span data-ev-id="ev_1fe40a47cf" className="font-medium">עריכת מילים</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fixed Start Button */}
      <div data-ev-id="ev_757d3bd61b" className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent">
        <button data-ev-id="ev_2b79c61a57"
        onClick={handleStartGame}
        disabled={availableWordsCount < 5}
        className="w-full max-w-lg mx-auto flex items-center justify-center gap-3 py-5 bg-gradient-to-r from-primary to-purple-600 hover:from-purple-600 hover:to-primary text-white text-xl font-bold rounded-2xl shadow-lg shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed">

          <Play className="w-7 h-7" />
          <span data-ev-id="ev_e497b0d1e6">התחל משחק!</span>
        </button>
      </div>

      {/* Word Editor Modal */}
      {showWordEditor &&
      <WordEditor
        words={allWords}
        categories={categories}
        initialAddCategory={pendingNewCategoryId}
        onAddWord={addWord}
        onRemoveWord={removeWord}
        onUpdateWord={updateWord}
        onClose={handleCloseWordEditor} />

      }
    </div>);

}
