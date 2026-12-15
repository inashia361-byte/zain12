import { Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import { normalizePakistanWhatsApp } from '../utils/storeLogic';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  brandName: string;
  whatsappNumber: string;
  onOpenAdminLogin: () => void;
  onOpenTracker: () => void;
}

export function Footer({
  brandName,
  whatsappNumber,
  onOpenAdminLogin,
  onOpenTracker,
}: FooterProps) {
  const waHref = `https://wa.me/${normalizePakistanWhatsApp(whatsappNumber)}`;

  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] pb-20 lg:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-base text-white">
              {brandName}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Pakistan Direct UID Top-Up
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-md">
            Instant Free Fire Diamonds, Memberships & Level Up Pass delivery via EasyPaisa, JazzCash, SadaPay, and Raast.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <PWAInstallButton variant="footer" />

          <button
            type="button"
            onClick={onOpenTracker}
            className="text-slate-300 hover:text-white underline-offset-4 hover:underline cursor-pointer min-h-[36px] px-2"
          >
            Track Order
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 min-h-[36px] px-2"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>WhatsApp Support</span>
          </a>

          <button
            type="button"
            onClick={onOpenAdminLogin}
            aria-label="Admin Login"
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700 rounded-lg px-3 py-1.5 min-h-[36px] transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Admin Login</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
