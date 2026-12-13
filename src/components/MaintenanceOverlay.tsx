import { Lock, MessageCircle, Wrench } from 'lucide-react';
import { normalizePakistanWhatsApp } from '../utils/storeLogic';

interface MaintenanceOverlayProps {
  brandName: string;
  whatsappNumber: string;
  onOpenAdminLogin: () => void;
}

export function MaintenanceOverlay({
  brandName,
  whatsappNumber,
  onOpenAdminLogin,
}: MaintenanceOverlayProps) {
  const waHref = `https://wa.me/${normalizePakistanWhatsApp(whatsappNumber)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="maintenance-title"
      className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center p-6"
    >
      <div className="max-w-md w-full rounded-2xl bg-[#1E293B] border border-slate-700 p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-orange-500/15 border border-orange-500/30 text-orange-400 flex items-center justify-center mx-auto">
          <Wrench className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-orange-400">{brandName}</p>
          <h1
            id="maintenance-title"
            className="font-display text-2xl font-bold text-white text-balance"
          >
            Store Under Maintenance - Back Soon
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            We are performing scheduled server & diamond stock updates. Existing orders are still being processed.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Contact WhatsApp Support</span>
          </a>

          <button
            type="button"
            onClick={onOpenAdminLogin}
            className="min-h-[40px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-300 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Admin Access</span>
          </button>
        </div>
      </div>
    </div>
  );
}
