import { Check, SkipForward } from 'lucide-react';

interface ActionButtonsProps {
  onSuccess: () => void;
  onSkip: () => void;
  disabled?: boolean;
}

export function ActionButtons({ onSuccess, onSkip, disabled }: ActionButtonsProps) {
  return (
    <div data-ev-id="ev_8269ce1149" className="flex flex-row gap-4 justify-center w-full max-w-md mx-auto">
      <button data-ev-id="ev_cfc8885030"
      onClick={onSkip}
      disabled={disabled}
      className="flex-1 py-5 px-6 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xl rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg">

        <SkipForward className="w-7 h-7" />
        <span data-ev-id="ev_b325f4efc4">דלג</span>
      </button>
      
      <button data-ev-id="ev_b3414a39eb"
      onClick={onSuccess}
      disabled={disabled}
      className="flex-1 py-5 px-6 bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xl rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg">

        <Check className="w-7 h-7" />
        <span data-ev-id="ev_871044d759">נכון!</span>
      </button>
    </div>);

}