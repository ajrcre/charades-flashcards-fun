import { useState, useEffect } from 'react';
import { Word } from '@/types/game';
import { FALLBACK_CATEGORIES as CATEGORIES } from '@/data/fallbackWords';

interface Card3DProps {
  word: Word | null;
  isFlipped: boolean;
  onFlip: () => void;
  showIllustration: boolean;
  teamColor?: string;
  teamName?: string;
  secondsLeft?: number;
  totalSeconds?: number;
  isTimerLow?: boolean;
}

export function Card3D({
  word,
  isFlipped,
  onFlip,
  showIllustration,
  teamColor = '#7c3aed',
  teamName,
  secondsLeft,
  totalSeconds,
  isTimerLow
}: Card3DProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayWord, setDisplayWord] = useState<Word | null>(word);

  useEffect(() => {
    if (word !== displayWord) {
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setDisplayWord(word);
        setIsAnimating(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [word, displayWord]);

  const handleClick = () => {
    if (!isFlipped && word) {
      onFlip();
    }
  };

  return (
    <div data-ev-id="ev_e60ef6b6d9"
    className="w-full max-w-[380px] aspect-[3/4] cursor-pointer mx-auto"
    style={{ perspective: '1000px' }}
    onClick={handleClick}>



      <div data-ev-id="ev_9313d6954a"
      className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
      isFlipped ? 'rotate-y-180' : ''} ${
      isAnimating ? 'scale-95 opacity-80' : 'scale-100 opacity-100'}`}
      style={{
        transformStyle: 'preserve-3d',
        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
      }}>

        {/* Card Back */}
        <div data-ev-id="ev_3f0de407c7"
        className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center"
        style={{
          backfaceVisibility: 'hidden',
          background: `linear-gradient(135deg, ${teamColor} 0%, ${teamColor}dd 50%, ${teamColor} 100%)`,
          boxShadow: `0 25px 50px -12px ${teamColor}80`
        }}>

          {/* Team name on back */}
          {teamName &&
          <div data-ev-id="ev_2e4bb546e6" className="absolute top-4 left-0 right-0 text-center">
              <span data-ev-id="ev_09d57521a6" className="bg-white/20 text-white px-4 py-2 rounded-full font-bold text-lg">
                תור {teamName}
              </span>
            </div>
          }
          
          <div data-ev-id="ev_2dbef0465a" className="text-center p-8">
            <div data-ev-id="ev_9a02c8cc7b" className="text-8xl mb-4">🃏</div>
            <div data-ev-id="ev_94a5db1428" className="text-white/90 text-xl font-bold">
              {word ? 'לחץ להפוך' : 'נגמרו המילים!'}
            </div>
          </div>
          
          {/* Decorative pattern */}
          <div data-ev-id="ev_fb55c0eb47" className="absolute inset-4 border-2 border-white/20 rounded-2xl" />
          <div data-ev-id="ev_4c79e0a614" className="absolute inset-8 border border-white/10 rounded-xl" />
        </div>

        {/* Card Front */}
        <div data-ev-id="ev_a08ad7e8c7"
        className="absolute inset-0 rounded-3xl flex flex-col items-center p-4"
        style={{
          backfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
          background: `linear-gradient(135deg, ${teamColor}15 0%, white 50%, ${teamColor}15 100%)`,
          boxShadow: `0 25px 50px -12px ${teamColor}40`,
          border: `3px solid ${teamColor}`
        }}>

          {/* Team name Header */}
          <div data-ev-id="ev_e5a9cb7072" className="w-full flex justify-end pt-1">
            {teamName &&
            <span data-ev-id="ev_640616fa36"
            className="text-white px-4 py-2 rounded-full font-bold text-base"
            style={{ backgroundColor: teamColor }}>

                {teamName}
              </span>
            }
          </div>

          {/* Word Area */}
          {displayWord ?
          <div data-ev-id="ev_5a775ca6a7" className="flex-1 flex flex-col items-center justify-center w-full px-4">
              {showIllustration && displayWord.illustration &&
            <div data-ev-id="ev_6fa44a61ef" className="text-8xl mb-2">
                  {displayWord.illustration}
                </div>
            }
              <div data-ev-id="ev_47cea63616"
            className="font-black text-center text-gray-800 leading-none w-full whitespace-nowrap"
            style={{
              fontSize: displayWord.text.length <= 4 ?
              'clamp(5rem, 25vw, 10rem)' :
              displayWord.text.length <= 7 ?
              'clamp(4rem, 20vw, 8rem)' :
              displayWord.text.length <= 10 ?
              'clamp(3rem, 15vw, 6rem)' :
              displayWord.text.length <= 14 ?
              'clamp(2rem, 12vw, 4.5rem)' :
              'clamp(1.5rem, 9vw, 3.5rem)'
            }}>

                {displayWord.text}
              </div>
            </div> :

          <div data-ev-id="ev_a25091178b" className="flex-1 flex items-center justify-center text-2xl text-gray-400">אין מילים</div>
          }

          {/* Timer Circle */}
          {secondsLeft !== undefined && totalSeconds && displayWord &&
          <div data-ev-id="ev_01c6ba3f85" className="relative flex items-center justify-center mb-2">
              <svg data-ev-id="ev_b14978ca22" className="w-20 h-20 transform -rotate-90">
                {/* Background circle */}
                <circle data-ev-id="ev_577b7739a3"
              cx="40"
              cy="40"
              r="36"
              stroke="#e5e7eb"
              strokeWidth="6"
              fill="none" />

                {/* Progress circle */}
                <circle data-ev-id="ev_c7da3f048f"
              cx="40"
              cy="40"
              r="36"
              stroke={isTimerLow ? '#ef4444' : teamColor}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 36}
              strokeDashoffset={2 * Math.PI * 36 * (1 - secondsLeft / totalSeconds)}
              className={`transition-all duration-1000 ${isTimerLow ? 'animate-pulse' : ''}`} />

              </svg>
              <div data-ev-id="ev_b51f7d46f4"
            className={`absolute text-3xl font-black ${
            isTimerLow ? 'text-red-500 animate-pulse' : 'text-gray-700'}`
            }>

                {secondsLeft}
              </div>
            </div>
          }

          {/* Category */}
          {displayWord &&
          <div data-ev-id="ev_ac01a27be8" className="pb-2">
              <span data-ev-id="ev_3a49e890ed"
            className="text-sm font-medium px-3 py-1 rounded-full"
            style={{ backgroundColor: `${teamColor}20`, color: teamColor }}>

                {CATEGORIES.find((c) => c.id === displayWord.category)?.icon}{' '}
                {CATEGORIES.find((c) => c.id === displayWord.category)?.name}
              </span>
            </div>
          }
          
          {/* Card border decoration */}
          <div data-ev-id="ev_8563061a02"
          className="absolute inset-3 border-2 rounded-2xl pointer-events-none"
          style={{ borderColor: `${teamColor}30` }} />

        </div>
      </div>
    </div>);

}