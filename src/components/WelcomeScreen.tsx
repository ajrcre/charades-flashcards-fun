import { useState, useEffect } from 'react';
import { Sparkles, Users, Timer, Hand, MessageCircle } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const gameSteps = [
  { icon: Users, text: 'התחלקו לקבוצות', color: 'text-blue-500' },
  { icon: Hand, text: 'הציגו את המילה בפנטומימה', color: 'text-green-500' },
  { icon: MessageCircle, text: 'או תנו רמזים מילוליים', color: 'text-orange-500' },
  { icon: Timer, text: 'נחשו לפני שהזמן נגמר!', color: 'text-red-500' }];


  return (
    <div data-ev-id="ev_8ab7337f9c" className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Floating decorative elements */}
      <div data-ev-id="ev_13f3f2b3a5" className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) =>
        <div data-ev-id="ev_84f638095d"
        key={i}
        className="absolute text-4xl animate-bounce"
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 2}s`,
          animationDuration: `${2 + Math.random() * 3}s`,
          opacity: 0.6
        }}>

            {['🎭', '🎪', '🎯', '⭐', '🎨', '🎬', '✨', '🌟'][i % 8]}
          </div>
        )}
      </div>

      {/* Main content */}
      <div data-ev-id="ev_5e51f0df1b"
      className={`relative z-10 max-w-md w-full transition-all duration-1000 ${
      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`
      }>

        {/* Logo and Title */}
        <div data-ev-id="ev_c0a44d9206" className="text-center mb-8">
          <div data-ev-id="ev_2a864daa60" className="relative inline-block">
            <div data-ev-id="ev_4c6aa438e7" className="text-9xl mb-4 animate-pulse">🃏</div>
            <div data-ev-id="ev_9376078a13" className="absolute -top-2 -right-2 text-3xl animate-bounce">✨</div>
            <div data-ev-id="ev_707ddba5ec" className="absolute -bottom-2 -left-2 text-3xl animate-bounce" style={{ animationDelay: '0.5s' }}>⭐</div>
          </div>
          
          <h1 data-ev-id="ev_8244039ebe" className="text-5xl font-black text-white mb-3 drop-shadow-lg">
            נחש את המילה
          </h1>
          <p data-ev-id="ev_7299e2b55b" className="text-xl text-white/90 font-medium">
            פנטומימה ותן קו לכל המשפחה!
          </p>
        </div>

        {/* How to Play Card */}
        <div data-ev-id="ev_fa6b0bee80" className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 mb-8 shadow-2xl">
          <div data-ev-id="ev_86380f86ae" className="flex items-center gap-2 mb-4 justify-center">
            <Sparkles className="w-6 h-6 text-purple-500" />
            <h2 data-ev-id="ev_36e966a2a2" className="text-xl font-bold text-gray-800">איך משחקים?</h2>
          </div>
          
          <div data-ev-id="ev_d2edc8973d" className="flex flex-col gap-3">
            {gameSteps.map((step, index) =>
            <div data-ev-id="ev_d7aecf5b45"
            key={index}
            className={`flex items-center gap-3 p-3 bg-gray-50 rounded-xl transition-all duration-500 ${
            isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-5'}`
            }
            style={{ transitionDelay: `${0.3 + index * 0.15}s` }}>

                <div data-ev-id="ev_0ef22ec0a5" className={`p-2 rounded-full bg-white shadow-sm ${step.color}`}>
                  <step.icon className="w-5 h-5" />
                </div>
                <span data-ev-id="ev_31b441238e" className="font-medium text-gray-700">{step.text}</span>
              </div>
            )}
          </div>
        </div>

        {/* Start Button */}
        <button data-ev-id="ev_1f97e140ef"
        onClick={onStart}
        className="w-full py-5 bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-500 text-2xl font-black text-white rounded-2xl shadow-2xl hover:shadow-3xl transition-all active:scale-[0.98] hover:from-yellow-500 hover:via-orange-500 hover:to-pink-600">

          <span data-ev-id="ev_d66dda0cff" className="flex items-center justify-center gap-3 drop-shadow-md">
            <span data-ev-id="ev_8ac3ef25e7">🚀</span>
            <span data-ev-id="ev_d95b32aa4c">בואו נתחיל!</span>
            <span data-ev-id="ev_901ae5b0ab">🎮</span>
          </span>
        </button>

        {/* Fun fact */}
        <p data-ev-id="ev_71c5dbb567" className="text-center text-white/80 text-sm mt-6">
          💡 טיפ: ככל שהמילה קשה יותר, כך הניצחון מתוק יותר!
        </p>
      </div>
    </div>);

}