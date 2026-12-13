import { useState } from 'react';
import { AlertTriangle, Images, RotateCcw, Wrench } from 'lucide-react';
import type { HeroSlide, PackageCategory, StoreSettings } from '../../types/store';

interface AdminSettingsProps {
  settings: StoreSettings;
  slides: HeroSlide[];
  onUpdateSettings: (next: StoreSettings) => void;
  onUpdateSlides: (nextSlides: HeroSlide[]) => void;
  onResetDemoData: () => void;
}

const CATEGORIES: PackageCategory[] = [
  'Diamonds',
  'Memberships',
  'Level Up Pass',
];

export function AdminSettings({
  settings,
  slides,
  onUpdateSettings,
  onUpdateSlides,
  onResetDemoData,
}: AdminSettingsProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSlideChange = (
    slideId: string,
    patch: Partial<HeroSlide>,
  ) => {
    const nextSlides = slides.map((s) =>
      s.id === slideId ? { ...s, ...patch } : s,
    );
    onUpdateSlides(nextSlides);
    if (slides[0]?.id === slideId) {
      if (patch.headline !== undefined) {
        onUpdateSettings({ ...settings, heroHeadline: patch.headline });
      } else if (patch.subtext !== undefined) {
        onUpdateSettings({ ...settings, heroPromoText: patch.subtext });
      }
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          Storefront & Banner Settings
        </h2>
        <p className="text-sm text-slate-400">
          Manage Maintenance Mode, announcement ticker, all 3 hero slider deals, WhatsApp support, and Admin PIN
        </p>
      </div>

      {/* Maintenance Mode */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400 flex items-center justify-center shrink-0">
            <Wrench className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display font-semibold text-base text-white">
              Store Maintenance Mode
            </h3>
            <p className="text-xs text-slate-400">
              Displays a full-screen &ldquo;Store Under Maintenance - Back Soon&rdquo; overlay on the customer storefront
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={settings.maintenanceMode}
          aria-label="Toggle Store Maintenance Mode"
          onClick={() =>
            onUpdateSettings({
              ...settings,
              maintenanceMode: !settings.maintenanceMode,
            })
          }
          className={`min-h-[40px] px-4 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
            settings.maintenanceMode
              ? 'bg-red-500/20 border-red-500/50 text-red-300'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
          }`}
        >
          {settings.maintenanceMode ? 'Maintenance ON' : 'Store Live (OFF)'}
        </button>
      </div>

      {/* Storefront Core Settings */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 space-y-4">
        <div>
          <label
            htmlFor="setting-ticker"
            className="block text-xs font-semibold text-slate-300 mb-1.5"
          >
            Announcement Ticker Text
          </label>
          <input
            id="setting-ticker"
            type="text"
            value={settings.tickerText}
            onChange={(e) =>
              onUpdateSettings({ ...settings, tickerText: e.target.value })
            }
            className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#0F172A] border border-slate-700 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="setting-wa"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              WhatsApp Support Number
            </label>
            <input
              id="setting-wa"
              type="text"
              value={settings.whatsappSupportNumber}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  whatsappSupportNumber: e.target.value,
                })
              }
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#0F172A] border border-slate-700 font-mono text-sm text-white"
            />
          </div>

          <div>
            <label
              htmlFor="setting-pin"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Admin Login PIN
            </label>
            <input
              id="setting-pin"
              type="text"
              maxLength={8}
              value={settings.adminPin}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  adminPin: e.target.value.replace(/\s/g, ''),
                })
              }
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#0F172A] border border-slate-700 font-mono text-sm text-orange-400"
            />
          </div>
        </div>
      </div>

      {/* Hero Banner Slides Editor */}
      <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <Images className="w-5 h-5 text-orange-400" aria-hidden="true" />
          <div>
            <h3 className="font-display font-semibold text-base text-white">
              Hero Banner Slider Deals
            </h3>
            <p className="text-xs text-slate-400">
              Edit all 3 promotional slides on the storefront hero carousel
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-orange-400">
                  Slide {idx + 1}
                </span>
                <select
                  aria-label={`Target category for slide ${idx + 1}`}
                  value={slide.targetCategory}
                  onChange={(e) =>
                    handleSlideChange(slide.id, {
                      targetCategory: e.target.value as PackageCategory,
                    })
                  }
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#1E293B] border border-slate-700 text-xs text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      Target: {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Kicker Tag
                  </label>
                  <input
                    type="text"
                    value={slide.kicker}
                    onChange={(e) =>
                      handleSlideChange(slide.id, { kicker: e.target.value })
                    }
                    className="w-full min-h-[38px] px-3 rounded-lg bg-[#1E293B] border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={slide.ctaLabel}
                    onChange={(e) =>
                      handleSlideChange(slide.id, { ctaLabel: e.target.value })
                    }
                    className="w-full min-h-[38px] px-3 rounded-lg bg-[#1E293B] border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={idx === 0 ? settings.heroHeadline : slide.headline}
                  onChange={(e) =>
                    handleSlideChange(slide.id, { headline: e.target.value })
                  }
                  className="w-full min-h-[38px] px-3 rounded-lg bg-[#1E293B] border border-slate-700 text-sm font-medium text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Promo Description
                </label>
                <input
                  type="text"
                  value={idx === 0 ? settings.heroPromoText : slide.subtext}
                  onChange={(e) =>
                    handleSlideChange(slide.id, { subtext: e.target.value })
                  }
                  className="w-full min-h-[38px] px-3 rounded-lg bg-[#1E293B] border border-slate-700 text-xs text-slate-200"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reset Demo Data */}
      <div className="rounded-2xl bg-[#1E293B] border border-red-500/30 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-display font-semibold text-base text-white">
              Reset Demo Data
            </h3>
            <p className="text-xs text-slate-400">
              Restores default 11 diamond packages, EasyPaisa/JazzCash details, sample orders, and PIN 1234
            </p>
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[40px] px-4 rounded-xl bg-red-600/20 hover:bg-red-600/35 border border-red-500/40 text-xs font-semibold text-red-300 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setConfirmReset(false);
              }}
              className="min-h-[40px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[40px] px-3 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
