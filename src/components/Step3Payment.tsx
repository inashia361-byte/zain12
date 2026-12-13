import { useRef, useState, type ChangeEvent } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Lock,
  Smartphone,
  Trash2,
  Wallet,
} from 'lucide-react';
import type { PaymentGateway, TopUpPackage } from '../types/store';
import { formatPKR, validateTransactionId } from '../utils/storeLogic';
import { compressImageFile } from '../utils/storage';

interface Step3PaymentProps {
  gateways: PaymentGateway[];
  selectedGatewayId: string | null;
  selectedPackage: TopUpPackage | null;
  transactionId: string;
  screenshotDataUrl?: string;
  onSelectGateway: (gateway: PaymentGateway) => void;
  onChangeTransactionId: (tid: string) => void;
  onChangeScreenshot: (dataUrl: string | undefined) => void;
}

export function Step3Payment({
  gateways,
  selectedGatewayId,
  selectedPackage,
  transactionId,
  screenshotDataUrl,
  onSelectGateway,
  onChangeTransactionId,
  onChangeScreenshot,
}: Step3PaymentProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const orderedGateways = [...gateways].sort((a, b) => {
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    return 0;
  });

  const activeGateway =
    gateways.find((g) => g.id === selectedGatewayId && g.enabled) ?? null;

  const tidValidation = activeGateway
    ? validateTransactionId(transactionId, activeGateway)
    : null;

  const handleCopyNumber = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2200);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a JPG, PNG, or WebP payment screenshot.');
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      onChangeScreenshot(compressed);
    } catch {
      setUploadError('Could not process this image file. Try another screenshot.');
    }
  };

  const renderGatewayIcon = (gw: PaymentGateway) => {
    if (gw.id === 'easypaisa') {
      return (
        <span className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-display font-bold text-sm shrink-0">
          EP
        </span>
      );
    }
    if (gw.id === 'jazzcash') {
      return (
        <span className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 flex items-center justify-center font-display font-bold text-sm shrink-0">
          JC
        </span>
      );
    }
    if (gw.id === 'sadapay') {
      return (
        <span className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
          <Wallet className="w-5 h-5" aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
        <Building2 className="w-5 h-5" aria-hidden="true" />
      </span>
    );
  };

  return (
    <section
      id="step-3"
      aria-labelledby="step-3-heading"
      className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
            3
          </span>
          <div>
            <h2
              id="step-3-heading"
              className="font-display text-lg sm:text-xl font-bold text-white"
            >
              Select Payment Method
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              EasyPaisa & JazzCash are 100% active 24/7 for instant Pakistani checkout
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>EasyPaisa & JazzCash Active</span>
        </span>
      </div>

      {/* Gateway Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {orderedGateways.map((gw) => {
          const isSelected = activeGateway?.id === gw.id;
          const isDisabled = !gw.enabled;

          return (
            <button
              key={gw.id}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectGateway(gw)}
              aria-pressed={isSelected}
              className={`text-left rounded-xl p-4 border transition-all flex items-center justify-between gap-3 min-h-[76px] ${
                isDisabled
                  ? 'bg-[#0F172A]/50 border-slate-800 opacity-50 cursor-not-allowed'
                  : isSelected
                    ? gw.id === 'easypaisa'
                      ? 'bg-[#0F172A] border-emerald-500 ring-2 ring-emerald-500/30 cursor-pointer'
                      : 'bg-[#0F172A] border-orange-500 ring-2 ring-orange-500/30 cursor-pointer'
                    : gw.isPrimary
                      ? 'bg-[#0F172A] border-slate-700 hover:border-emerald-500/60 cursor-pointer'
                      : 'bg-[#0F172A] border-slate-800 hover:border-slate-600 cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {renderGatewayIcon(gw)}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-semibold text-base text-white">
                      {gw.name}
                    </span>
                    {gw.isPrimary && gw.enabled && (
                      <span className="text-[11px] font-semibold text-emerald-400">
                        · Recommended
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 truncate">{gw.subtitle}</p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                {isDisabled ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    Disabled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md border text-emerald-300 bg-emerald-500/15 border-emerald-500/35">
                    Active / Instant
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Payment Instruction Card */}
      {activeGateway && (
        <div
          aria-label={`${activeGateway.name} Payment Instructions`}
          className="mt-5 rounded-xl bg-[#0F172A] border border-slate-700 p-4 sm:p-5 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-orange-400" aria-hidden="true" />
              <h3 className="font-display font-semibold text-base text-white">
                {activeGateway.name} Payment Details
              </h3>
            </div>
            <span className="font-mono text-sm font-bold text-orange-400 tabular-nums">
              Payable: {selectedPackage ? formatPKR(selectedPackage.pricePkr) : 'Select a package'}
            </span>
          </div>

          {/* 3-Step Visual Mini Guide */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-lg bg-[#1E293B]/70 border border-slate-800 px-3 py-2 text-slate-300">
              <span className="font-bold text-orange-400">1. Copy Number</span>
              <span className="block text-slate-400 mt-0.5">
                Copy the {activeGateway.name} account below
              </span>
            </div>
            <div className="rounded-lg bg-[#1E293B]/70 border border-slate-800 px-3 py-2 text-slate-300">
              <span className="font-bold text-orange-400">
                2. Send {selectedPackage ? formatPKR(selectedPackage.pricePkr) : 'PKR'}
              </span>
              <span className="block text-slate-400 mt-0.5">
                Via App or *786# ({activeGateway.accountTitle})
              </span>
            </div>
            <div className="rounded-lg bg-[#1E293B]/70 border border-slate-800 px-3 py-2 text-slate-300">
              <span className="font-bold text-orange-400">3. Paste TID</span>
              <span className="block text-slate-400 mt-0.5">
                Enter the 11/12-digit SMS Transaction ID
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {activeGateway.instructions}
          </p>

          {/* Account Title, Mobile Number & Copy Button */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg bg-[#1E293B] border border-slate-800 px-4 py-3">
              <div className="text-xs text-slate-400">Official Account Title</div>
              <div className="mt-1 font-semibold text-sm sm:text-base text-white">
                {activeGateway.accountTitle}
              </div>
              {activeGateway.ibanOrBank && (
                <div className="mt-1 text-xs font-mono text-slate-400 break-all">
                  {activeGateway.ibanOrBank}
                </div>
              )}
            </div>

            <div className="rounded-lg bg-[#1E293B] border border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-slate-400">
                  {activeGateway.name} Number
                </div>
                <div className="mt-1 font-mono font-bold text-base sm:text-lg text-emerald-400 tabular-nums">
                  {activeGateway.accountNumber}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleCopyNumber(activeGateway.accountNumber, activeGateway.id)
                }
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                {copiedId === activeGateway.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                    <span>Copy Number</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {copiedId === activeGateway.id && (
            <div
              role="status"
              className="text-xs font-medium text-emerald-400 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Copied {activeGateway.accountNumber} to clipboard!</span>
            </div>
          )}

          {/* TID Input & Screenshot Upload */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="payment-tid"
                  className="block text-xs sm:text-sm font-semibold text-white"
                >
                  Transaction ID (TID) <span className="text-red-400">*</span>
                </label>
                {tidValidation?.valid && (
                  <span className="text-[11px] font-semibold text-emerald-400">
                    ✓ Valid TID Format
                  </span>
                )}
              </div>
              <input
                id="payment-tid"
                type="text"
                inputMode={activeGateway.strictNumericTid ? 'numeric' : 'text'}
                maxLength={activeGateway.strictNumericTid ? 12 : 24}
                value={transactionId}
                onChange={(e) => {
                  const val = activeGateway.strictNumericTid
                    ? e.target.value.replace(/[^\d]/g, '')
                    : e.target.value.trim();
                  onChangeTransactionId(val);
                }}
                placeholder={
                  activeGateway.strictNumericTid ? 'e.g. 38491029481' : 'e.g. SP992837461'
                }
                className={`w-full min-h-[46px] px-4 rounded-xl bg-[#1E293B] border focus:outline-none focus:ring-2 font-mono text-sm sm:text-base text-white placeholder:text-slate-500 tabular-nums ${
                  tidValidation?.valid
                    ? 'border-emerald-500/60 focus:border-emerald-500 focus:ring-emerald-500/30'
                    : 'border-slate-700 focus:border-orange-500 focus:ring-orange-500/30'
                }`}
              />
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={
                    transactionId.length > 0 && tidValidation && !tidValidation.valid
                      ? 'text-amber-400'
                      : 'text-slate-400'
                  }
                >
                  {activeGateway.tidLengthHint}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeTransactionId(
                      activeGateway.strictNumericTid ? '38491029481' : 'SP992837461',
                    )
                  }
                  className="font-mono text-orange-400 hover:text-orange-300 underline underline-offset-2 cursor-pointer"
                >
                  Fill Demo TID
                </button>
              </div>
            </div>

            <div>
              <span className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
                Payment Screenshot <span className="text-slate-400 font-normal">(Optional)</span>
              </span>
              <input
                ref={fileInputRef}
                id="payment-screenshot"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
              {!screenshotDataUrl ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#1E293B] border border-dashed border-slate-600 hover:border-orange-500 text-xs sm:text-sm text-slate-300 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ImagePlus className="w-4 h-4 text-orange-400" aria-hidden="true" />
                  <span>Upload Receipt Screenshot</span>
                </button>
              ) : (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-[#1E293B] border border-slate-700">
                  <img
                    src={screenshotDataUrl}
                    alt="Uploaded payment receipt preview"
                    className="w-12 h-12 rounded-lg object-cover border border-slate-600 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-emerald-400 truncate">
                      Receipt Attached
                    </p>
                    <p className="text-[11px] text-slate-400">Ready for verification</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeScreenshot(undefined)}
                    aria-label="Remove uploaded screenshot"
                    className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
              {uploadError && (
                <p className="mt-1.5 text-xs text-red-400">{uploadError}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
