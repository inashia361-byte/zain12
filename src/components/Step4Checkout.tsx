import { AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import type {
  PaymentGateway,
  PlayerLookupResult,
  TopUpPackage,
} from '../types/store';
import { formatPKR } from '../utils/storeLogic';

interface Step4CheckoutProps {
  playerUid: string;
  verifiedPlayer: PlayerLookupResult | null;
  selectedPackage: TopUpPackage | null;
  selectedGateway: PaymentGateway | null;
  transactionId: string;
  contactInfo: string;
  onChangeContactInfo: (val: string) => void;
  onSubmitOrder: () => void;
  submitErrors: string[];
}

export function Step4Checkout({
  playerUid,
  verifiedPlayer,
  selectedPackage,
  selectedGateway,
  transactionId,
  contactInfo,
  onChangeContactInfo,
  onSubmitOrder,
  submitErrors,
}: Step4CheckoutProps) {
  const isUidMatch = verifiedPlayer && verifiedPlayer.uid === playerUid.trim();

  return (
    <>
      <section
        id="step-4"
        aria-labelledby="step-4-heading"
        className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 sm:p-6 lg:sticky lg:top-20"
      >
        <div className="flex items-center gap-3 mb-5">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
            4
          </span>
          <div>
            <h2
              id="step-4-heading"
              className="font-display text-lg sm:text-xl font-bold text-white"
            >
              Order Summary & Checkout
            </h2>
            <p className="text-xs text-slate-400">
              Review details and submit for instant delivery
            </p>
          </div>
        </div>

        {/* Optional WhatsApp / Email */}
        <div className="mb-5">
          <label
            htmlFor="customer-contact"
            className="block text-xs sm:text-sm font-semibold text-white mb-1.5"
          >
            WhatsApp Number or Email{' '}
            <span className="text-slate-400 font-normal">(Optional for receipt updates)</span>
          </label>
          <input
            id="customer-contact"
            type="text"
            value={contactInfo}
            onChange={(e) => onChangeContactInfo(e.target.value)}
            placeholder="e.g. 03001234567 or player@gmail.com"
            className="w-full min-h-[46px] px-4 rounded-xl bg-[#0F172A] border border-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 text-sm text-white placeholder:text-slate-500"
          />
        </div>

        {/* Summary Rows */}
        <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Player UID</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {playerUid.trim() || 'Not entered'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Player IGN</span>
            <span
              className={`font-medium ${
                isUidMatch ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              {isUidMatch ? `${verifiedPlayer.ign} (${verifiedPlayer.region})` : 'Verify UID in Step 1'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Selected Package</span>
            <span className="font-semibold text-white text-right">
              {selectedPackage ? selectedPackage.title : 'Select in Step 2'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Payment Method</span>
            <span className="font-medium text-white">
              {selectedGateway ? selectedGateway.name : 'Select in Step 3'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Transaction ID</span>
            <span className="font-mono text-xs text-slate-200 tabular-nums">
              {transactionId.trim() || 'Pending input'}
            </span>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-baseline justify-between gap-2">
            <span className="font-display font-semibold text-base text-white">
              Total Payable
            </span>
            <span className="font-mono font-bold text-xl text-orange-400 tabular-nums">
              {selectedPackage ? formatPKR(selectedPackage.pricePkr) : 'Rs. 0'}
            </span>
          </div>
        </div>

        {submitErrors.length > 0 && (
          <div
            role="alert"
            className="mt-4 rounded-xl bg-red-500/10 border border-red-500/40 p-3.5 text-xs text-red-300 space-y-1"
          >
            <div className="flex items-center gap-1.5 font-semibold text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Please complete the required fields:</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 pl-1">
              {submitErrors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={onSubmitOrder}
          className="mt-5 w-full min-h-[50px] px-6 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 active:scale-[0.99] transition-all cursor-pointer"
        >
          <span>Buy Now</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          <span>Encrypted Order · Instant Pakistan Server Processing</span>
        </div>
      </section>

      {/* Compact Mobile Sticky Bottom Bar (<= 60px, so total sticky mobile height <= 116px < 15% of 844px) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-[60px] bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-800 px-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] text-slate-400 truncate">
            {selectedPackage ? selectedPackage.title : 'Select a diamond package'}
          </div>
          <div className="font-mono font-bold text-base text-orange-400 tabular-nums">
            {selectedPackage ? formatPKR(selectedPackage.pricePkr) : 'Rs. 0'}
          </div>
        </div>
        <button
          type="button"
          onClick={onSubmitOrder}
          className="min-h-[42px] px-5 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-display font-bold text-sm flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer"
        >
          <span>Buy Now</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
