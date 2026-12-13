import { useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  History,
  Loader2,
  Shield,
  UserCheck,
  X,
} from 'lucide-react';
import type { PlayerLookupResult } from '../types/store';
import { validatePlayerUid } from '../utils/storeLogic';

interface Step1PlayerInfoProps {
  uid: string;
  verifiedPlayer: PlayerLookupResult | null;
  recentPlayers?: Array<{ uid: string; ign: string }>;
  onChangeUid: (nextUid: string) => void;
  onVerifyUid: (overrideUid?: string) => void;
  isVerifying: boolean;
  uidError: string | null;
}

export function Step1PlayerInfo({
  uid,
  verifiedPlayer,
  recentPlayers = [],
  onChangeUid,
  onVerifyUid,
  isVerifying,
  uidError,
}: Step1PlayerInfoProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const isCurrentUidVerified =
    verifiedPlayer !== null && verifiedPlayer.uid === uid.trim();

  const uidCheck = validatePlayerUid(uid);

  return (
    <section
      id="step-1"
      aria-labelledby="step-1-heading"
      className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
            1
          </span>
          <div>
            <h2
              id="step-1-heading"
              className="font-display text-lg sm:text-xl font-bold text-white"
            >
              Enter Player Information
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Enter your Free Fire UID (8–12 digits) — no password required
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowTooltip((prev) => !prev)}
          aria-expanded={showTooltip}
          aria-label="How to find Free Fire Player UID"
          className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          {showTooltip ? <X className="w-4 h-4" /> : <HelpCircle className="w-4 h-4" />}
        </button>
      </div>

      {showTooltip && (
        <div
          role="region"
          aria-label="How to find your Player UID"
          className="mb-4 rounded-xl bg-[#0F172A] border border-slate-700 p-4 text-xs sm:text-sm text-slate-300 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-semibold text-white">Where to find your Free Fire UID:</p>
              <ol className="list-decimal list-inside space-y-1 text-slate-300">
                <li>Open Free Fire and tap your Profile Banner in the top-left Lobby.</li>
                <li>Locate the 8–12 digit numeric ID directly under your In-Game Name.</li>
                <li>Tap Copy next to your ID and paste it into the field below.</li>
              </ol>
            </div>
            {/* Mini Lobby Profile Card Illustration */}
            <div className="rounded-xl bg-[#1E293B] border border-slate-700 p-3 min-w-[205px] shrink-0">
              <div className="text-[10px] text-slate-400 mb-1.5">In-Game Profile Example</div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center font-display font-bold text-white text-xs">
                  FF
                </div>
                <div>
                  <div className="text-xs font-bold text-white">ProGamer_PK</div>
                  <div className="font-mono text-[11px] text-orange-400 bg-orange-500/10 border border-orange-500/30 rounded px-1.5 py-0.5 mt-0.5">
                    UID: 2481920451
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label htmlFor="ff-player-uid" className="sr-only">
            Free Fire Player UID
          </label>
          <input
            id="ff-player-uid"
            type="text"
            inputMode="numeric"
            maxLength={12}
            value={uid}
            onChange={(e) => onChangeUid(e.target.value.replace(/[^\d]/g, ''))}
            placeholder="e.g. 2481920451"
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#0F172A] border border-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 text-white font-mono text-base placeholder:text-slate-500 tabular-nums"
          />
        </div>

        <button
          type="button"
          onClick={() => onVerifyUid()}
          disabled={isVerifying || !uid.trim()}
          className="min-h-[48px] px-5 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer"
        >
          {isVerifying ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Verifying...</span>
            </>
          ) : (
            <>
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              <span>Verify UID</span>
            </>
          )}
        </button>
      </div>

      {/* Quick sample UID & recent verified UIDs */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Quick fill demo UID:{' '}
            <button
              type="button"
              onClick={() => {
                onChangeUid('2481920451');
                onVerifyUid('2481920451');
              }}
              className="font-mono text-orange-400 hover:text-orange-300 underline underline-offset-2 cursor-pointer"
            >
              2481920451
            </button>
          </span>

          {recentPlayers.length > 0 && (
            <span className="inline-flex flex-wrap items-center gap-1.5 pl-2 border-l border-slate-700">
              <History className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {recentPlayers.slice(0, 3).map((rp) => (
                <button
                  key={rp.uid}
                  type="button"
                  onClick={() => {
                    onChangeUid(rp.uid);
                    onVerifyUid(rp.uid);
                  }}
                  className="px-2 py-0.5 rounded-md bg-[#0F172A] hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-200 cursor-pointer"
                >
                  {rp.ign} · <span className="font-mono text-orange-400">{rp.uid}</span>
                </button>
              ))}
            </span>
          )}
        </div>

        {uid.length > 0 && !uidCheck.valid && (
          <span className="text-amber-400">
            {uid.length}/8–12 digits entered
          </span>
        )}
      </div>

      {uidError && (
        <p role="alert" className="mt-3 text-xs sm:text-sm text-red-400 font-medium">
          {uidError}
        </p>
      )}

      {isCurrentUidVerified && verifiedPlayer && (
        <div
          role="status"
          className="mt-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            </div>
            <div className="text-sm">
              <div className="font-semibold text-emerald-300">
                ✓ Player Found: {verifiedPlayer.ign}
              </div>
              <div className="text-slate-300 text-xs">
                Server: {verifiedPlayer.region} · Account Level {verifiedPlayer.level} · UID{' '}
                <span className="font-mono">{verifiedPlayer.uid}</span>
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            UID Verified
          </span>
        </div>
      )}
    </section>
  );
}
