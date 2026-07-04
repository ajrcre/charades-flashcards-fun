import { useState, useEffect, useCallback, useRef } from 'react';

interface UseTimerProps {
  initialSeconds: number;
  onTimeUp: () => void;
  autoStart?: boolean;
}

export function useTimer({ initialSeconds, onTimeUp, autoStart = false }: UseTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const onTimeUpRef = useRef(onTimeUp);
  
  // Keep callback ref updated
  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;

    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setIsRunning(false);
          onTimeUpRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback((newSeconds?: number) => {
    setSecondsLeft(newSeconds ?? initialSeconds);
    setIsRunning(false);
  }, [initialSeconds]);

  const restart = useCallback((newSeconds?: number) => {
    setSecondsLeft(newSeconds ?? initialSeconds);
    setIsRunning(true);
  }, [initialSeconds]);

  const progress = initialSeconds > 0 ? secondsLeft / initialSeconds : 0;
  const isLow = secondsLeft <= 10 && secondsLeft > 0;

  return {
    secondsLeft,
    isRunning,
    progress,
    isLow,
    start,
    pause,
    reset,
    restart,
  };
}
