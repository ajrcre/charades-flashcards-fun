import { useCallback, useRef } from 'react';

// Create audio context lazily
let audioContext: AudioContext | null = null;

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return audioContext;
}

export function useSound() {
  const isEnabledRef = useRef(true);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine') => {
    if (!isEnabledRef.current) return;
    
    try {
      const ctx = getAudioContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch {
      // Audio not supported
    }
  }, []);

  const playSuccess = useCallback(() => {
    playTone(523.25, 0.1); // C5
    setTimeout(() => playTone(659.25, 0.1), 100); // E5
    setTimeout(() => playTone(783.99, 0.15), 200); // G5
  }, [playTone]);

  const playSkip = useCallback(() => {
    playTone(350, 0.15, 'square');
  }, [playTone]);

  const playTimeUp = useCallback(() => {
    // Alarm-like sound
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        playTone(880, 0.15); // A5
        setTimeout(() => playTone(698.46, 0.15), 150); // F5
      }, i * 400);
    }
  }, [playTone]);

  const playTick = useCallback(() => {
    playTone(1000, 0.05, 'square');
  }, [playTone]);

  const playFlip = useCallback(() => {
    playTone(400, 0.08);
    setTimeout(() => playTone(600, 0.08), 50);
  }, [playTone]);

  const playVictory = useCallback(() => {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.2), i * 150);
    });
  }, [playTone]);

  const setEnabled = useCallback((enabled: boolean) => {
    isEnabledRef.current = enabled;
  }, []);

  return {
    playSuccess,
    playSkip,
    playTimeUp,
    playTick,
    playFlip,
    playVictory,
    setEnabled,
  };
}
