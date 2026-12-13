import { useState, type FormEvent } from 'react';
import { KeyRound, Lock, X } from 'lucide-react';

interface AdminPinModalProps {
  expectedPin: string;
  onSuccess: () => void;
  onClose: () => void;
}

export function AdminPinModal({
  expectedPin,
  onSuccess,
  onClose,
}: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === expectedPin.trim()) {
      setError(null);
      onSuccess();
    } else {
      setError('Incorrect Admin PIN. Please try again.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-pin-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm rounded-2xl bg-[#1E293B] border border-slate-700 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 text-white flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="admin-pin-title"
                className="font-display text-lg font-bold text-white"
              >
                Admin Panel Login
              </h2>
              <p className="text-xs text-slate-400">
                Enter your Store Admin PIN
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin login modal"
            className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-pin-input"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Security PIN
            </label>
            <div className="relative">
              <KeyRound
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="admin-pin-input"
                type="password"
                inputMode="numeric"
                autoFocus
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(null);
                }}
                placeholder="Enter PIN"
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#0F172A] border border-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 font-mono text-base text-white tracking-widest"
              />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Default demo PIN:{' '}
              <button
                type="button"
                onClick={() => setPin(expectedPin)}
                className="font-mono font-semibold text-orange-400 hover:text-orange-300 underline underline-offset-2 cursor-pointer"
              >
                1234
              </button>{' '}
              (or enter custom PIN if updated)
            </p>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-display font-bold text-sm cursor-pointer transition-all"
          >
            Unlock Admin Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
