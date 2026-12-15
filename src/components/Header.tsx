import { MessageCircle, Search, Zap } from 'lucide-react';
import { normalizePakistanWhatsApp } from '../utils/storeLogic';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  brandName: string;
  whatsappNumber: string;
  onOpenTracker: () => void;
  onResetScroll: () => void;
}

export function Header({
  brandName,
  whatsappNumber,
  onOpenTracker,
  onResetScroll,
}: HeaderProps) {
  const waPhone = normalizePakistanWhatsApp(whatsappNumber);
  const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
    'Assalam-o-Alaikum! I need help with a Free Fire diamond top-up.',
  )}`;

  return (
    <header className="sticky top-0 z-40 h-14 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={onResetScroll}
          className="flex items-center gap-2 text-left shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-lg py-1"
        >
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 sm:w-5 sm:h-5 text-white"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 2L4.5 9.5L12 22L19.5 9.5L12 2Z"
                fill="currentColor"
                fillOpacity="0.92"
              />
              <path
                d="M12 2L8.5 9.5L12 22L15.5 9.5L12 2Z"
                fill="#0F172A"
                fillOpacity="0.22"
              />
            </svg>
          </span>
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-white">
            {brandName}
          </span>
        </button>

        <div className="hidden md:flex items-center gap-2 text-xs font-medium text-emerald-400 whitespace-nowrap shrink-0">
          <Zap className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
          <span>24/7 Instant Delivery</span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-300">EasyPaisa & JazzCash Active</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton variant="header" />

          <button
            type="button"
            onClick={onOpenTracker}
            className="min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-medium text-slate-100 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
            <span className="hidden sm:inline">Track Order</span>
            <span className="sm:hidden">Track</span>
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            aria-label="WhatsApp Support"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">WhatsApp Support</span>
            <span className="sm:hidden">Support</span>
          </a>
        </div>
      </div>
    </header>
  );
}
