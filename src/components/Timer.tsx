import { useEffect } from 'react';
import { useSound } from '@/hooks/useSound';

interface TimerProps {
  secondsLeft: number;
  totalSeconds: number;
  isLow: boolean;
}

export function Timer({ secondsLeft, totalSeconds, isLow }: TimerProps) {
  const { playTick } = useSound();
  const progress = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference * (1 - progress);

  // Play tick sound in last 5 seconds
  useEffect(() => {
    if (secondsLeft <= 5 && secondsLeft > 0) {
      playTick();
    }
  }, [secondsLeft, playTick]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}:${secs.toString().padStart(2, '0')}` : secs.toString();
  };

  return (
    <div data-ev-id="ev_11c123d523" className="relative w-28 h-28">
      {/* Background circle */}
      <svg data-ev-id="ev_d5beefe096" className="w-full h-full transform -rotate-90">
        <circle data-ev-id="ev_945d6b5bf2"
        cx="56"
        cy="56"
        r="45"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        className="text-gray-200" />

        {/* Progress circle */}
        <circle data-ev-id="ev_3acf38412d"
        cx="56"
        cy="56"
        r="45"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        className={`transition-all duration-1000 ${
        isLow ? 'text-red-500' : 'text-primary'}`
        } />

      </svg>
      
      {/* Time display */}
      <div data-ev-id="ev_8158e22b34"
      className={`absolute inset-0 flex items-center justify-center text-3xl font-bold ${
      isLow ? 'text-red-500 animate-pulse' : 'text-gray-700'}`
      }>

        {formatTime(secondsLeft)}
      </div>
    </div>);

}