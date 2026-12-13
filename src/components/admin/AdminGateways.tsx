import type { PaymentGateway } from '../../types/store';

interface AdminGatewaysProps {
  gateways: PaymentGateway[];
  onUpdateGateway: (gateway: PaymentGateway) => void;
}

export function AdminGateways({
  gateways,
  onUpdateGateway,
}: AdminGatewaysProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          Payment Gateways & Accounts Manager
        </h2>
        <p className="text-sm text-slate-400">
          Control EasyPaisa, JazzCash, SadaPay, and Raast status, account titles, mobile numbers, and instructions in real time
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {gateways.map((gw) => (
          <div
            key={gw.id}
            className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-lg text-white">
                    {gw.name}
                  </h3>
                  {gw.isPrimary && (
                    <span className="text-xs font-medium text-emerald-400">
                      · Primary
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">{gw.subtitle}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={gw.enabled}
                aria-label={`Toggle ${gw.name} gateway`}
                onClick={() =>
                  onUpdateGateway({ ...gw, enabled: !gw.enabled })
                }
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                  gw.enabled
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {gw.enabled ? 'ON · Active' : 'OFF · Disabled'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={`gw-title-${gw.id}`}
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  Account Title
                </label>
                <input
                  id={`gw-title-${gw.id}`}
                  type="text"
                  value={gw.accountTitle}
                  onChange={(e) =>
                    onUpdateGateway({ ...gw, accountTitle: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-lg bg-[#0F172A] border border-slate-700 text-sm text-white"
                />
              </div>

              <div>
                <label
                  htmlFor={`gw-num-${gw.id}`}
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  Account / Mobile Number
                </label>
                <input
                  id={`gw-num-${gw.id}`}
                  type="text"
                  value={gw.accountNumber}
                  onChange={(e) =>
                    onUpdateGateway({ ...gw, accountNumber: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-lg bg-[#0F172A] border border-slate-700 font-mono text-sm text-emerald-400"
                />
              </div>
            </div>

            {gw.ibanOrBank !== undefined && (
              <div>
                <label
                  htmlFor={`gw-iban-${gw.id}`}
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  Bank Name / IBAN
                </label>
                <input
                  id={`gw-iban-${gw.id}`}
                  type="text"
                  value={gw.ibanOrBank}
                  onChange={(e) =>
                    onUpdateGateway({ ...gw, ibanOrBank: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-lg bg-[#0F172A] border border-slate-700 font-mono text-xs text-white"
                />
              </div>
            )}

            <div>
              <label
                htmlFor={`gw-inst-${gw.id}`}
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                Customer Payment Instructions
              </label>
              <textarea
                id={`gw-inst-${gw.id}`}
                rows={2}
                value={gw.instructions}
                onChange={(e) =>
                  onUpdateGateway({ ...gw, instructions: e.target.value })
                }
                className="w-full p-3 rounded-lg bg-[#0F172A] border border-slate-700 text-xs text-slate-200 leading-relaxed"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
