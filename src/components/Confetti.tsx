import { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  delay: number;
  duration: number;
  size: number;
}

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const colors = ['#7c3aed', '#f97316', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];
    const newPieces: ConfettiPiece[] = [];

    for (let i = 0; i < 50; i++) {
      newPieces.push({
        id: i,
        x: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 2,
        size: 8 + Math.random() * 8
      });
    }

    setPieces(newPieces);
  }, []);

  return (
    <div data-ev-id="ev_d69b10fd59" className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map((piece) =>
      <div data-ev-id="ev_8b7ff013ee"
      key={piece.id}
      className="absolute top-0 animate-confetti"
      style={{
        left: `${piece.x}%`,
        width: piece.size,
        height: piece.size,
        backgroundColor: piece.color,
        animationDelay: `${piece.delay}s`,
        animationDuration: `${piece.duration}s`,
        borderRadius: Math.random() > 0.5 ? '50%' : '0',
        transform: `rotate(${Math.random() * 360}deg)`
      }} />

      )}
      
      <style data-ev-id="ev_b34926769d">{`
        @keyframes confetti {
          0% {
            transform: translateY(-10px) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-confetti {
          animation: confetti linear forwards;
        }
      `}</style>
    </div>);

}