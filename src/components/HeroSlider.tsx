import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Megaphone, ShieldCheck, Zap } from 'lucide-react';
import type { HeroSlide, PackageCategory, StoreSettings } from '../types/store';

interface HeroSliderProps {
  slides: HeroSlide[];
  settings: StoreSettings;
  onSelectCategoryCta: (category: PackageCategory) => void;
}

export function HeroSlider({
  slides,
  settings,
  onSelectCategoryCta,
}: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[activeIndex] ?? slides[0];
  if (!currentSlide) return null;

  const displayHeadline =
    activeIndex === 0 && settings.heroHeadline.trim()
      ? settings.heroHeadline
      : currentSlide.headline;
  const displaySubtext =
    activeIndex === 0 && settings.heroPromoText.trim()
      ? settings.heroPromoText
      : currentSlide.subtext;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section aria-label="Promotional Deals" className="border-b border-slate-800/80">
      {/* Slim Announcement Ticker */}
      <div className="bg-[#1E293B] border-b border-slate-800 overflow-hidden h-9 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 flex items-center gap-3 overflow-hidden">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-400 shrink-0 whitespace-nowrap">
            <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Notice</span>
          </span>
          <div className="flex-1 overflow-hidden relative [mask-image:linear-gradient(to_right,transparent,black_18px,black_calc(100%-18px),transparent)]">
            <div className="animate-ticker text-xs text-slate-300 font-medium pl-4">
              <span className="pr-16">{settings.tickerText}</span>
              <span className="pr-16" aria-hidden="true">
                {settings.tickerText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Banner Slider */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-5">
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#1E293B] min-h-[230px] sm:min-h-[250px] lg:min-h-[260px] flex flex-col justify-between">
          <img
            src={currentSlide.imageUrl}
            alt={displayHeadline}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/82 to-[#0F172A]/40"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full px-5 sm:px-9 py-6 sm:py-7 flex flex-col justify-between gap-4 max-w-2xl">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-orange-400">
                <span>{currentSlide.kicker}</span>
                <span className="text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="text-emerald-400 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  100% Safe UID Top-Up
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold text-white leading-tight text-balance">
                {displayHeadline}
              </h1>

              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                {displaySubtext}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectCategoryCta(currentSlide.targetCategory)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg shadow-red-500/20 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  <span>{currentSlide.ctaLabel}</span>
                </button>

                <span className="text-xs text-slate-300">
                  EasyPaisa & JazzCash Ready
                </span>
              </div>
            </div>
          </div>

          {slides.length > 1 && (
            <div className="relative sm:absolute sm:right-5 sm:bottom-5 z-10 px-5 pb-4 sm:p-0 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous promotion slide"
                className="w-8 h-8 rounded-lg bg-[#0F172A]/85 hover:bg-[#0F172A] border border-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 px-1.5">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Show slide ${idx + 1}: ${slide.kicker}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'w-6 bg-orange-500'
                        : 'w-2 bg-slate-500 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next promotion slide"
                className="w-8 h-8 rounded-lg bg-[#0F172A]/85 hover:bg-[#0F172A] border border-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
