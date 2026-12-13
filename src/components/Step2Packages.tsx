import { Check, Flame } from 'lucide-react';
import type { PackageCategory, TopUpPackage } from '../types/store';
import { formatPKR } from '../utils/storeLogic';
import { PackageArtwork } from './PackageArtwork';

interface Step2PackagesProps {
  packages: TopUpPackage[];
  activeCategory: PackageCategory;
  selectedPackageId: string | null;
  onSelectCategory: (category: PackageCategory) => void;
  onSelectPackage: (pkg: TopUpPackage) => void;
}

const CATEGORIES: PackageCategory[] = [
  'Diamonds',
  'Memberships',
  'Level Up Pass',
];

export function Step2Packages({
  packages,
  activeCategory,
  selectedPackageId,
  onSelectCategory,
  onSelectPackage,
}: Step2PackagesProps) {
  const filteredPackages = packages.filter((pkg) => pkg.category === activeCategory);

  return (
    <section
      id="step-2"
      aria-labelledby="step-2-heading"
      className="rounded-2xl bg-[#1E293B] border border-slate-800 p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
            2
          </span>
          <div>
            <h2
              id="step-2-heading"
              className="font-display text-lg sm:text-xl font-bold text-white"
            >
              Select Recharge Denomination
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Live PKR pricing with +10% bonus diamonds included
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Recharge Categories"
          className="inline-flex items-center p-1 rounded-xl bg-[#0F172A] border border-slate-800 self-start sm:self-auto"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`min-h-[38px] px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {filteredPackages.length === 0 ? (
        <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-8 text-center text-sm text-slate-400">
          No packages currently configured in {activeCategory}.
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredPackages.map((pkg) => {
            const isSelected = selectedPackageId === pkg.id;
            const disabled = !pkg.inStock;
            const bonusPct =
              pkg.baseDiamonds > 0 && pkg.bonusDiamonds > 0
                ? Math.round((pkg.bonusDiamonds / pkg.baseDiamonds) * 100)
                : 0;

            return (
              <button
                key={pkg.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectPackage(pkg)}
                aria-pressed={isSelected}
                className={`relative text-left rounded-xl p-4 border transition-all flex flex-col justify-between min-h-[136px] ${
                  disabled
                    ? 'bg-[#0F172A]/60 border-slate-800 opacity-55 cursor-not-allowed'
                    : isSelected
                      ? 'bg-[#0F172A] border-orange-500 ring-2 ring-orange-500/35 shadow-lg shadow-orange-500/10 cursor-pointer -translate-y-0.5'
                      : 'bg-[#0F172A] border-slate-800 hover:border-slate-600 hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                {/* Top row: Tiered SVG artwork + single status label */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <PackageArtwork pkg={pkg} />

                  {!pkg.inStock ? (
                    <span className="text-[11px] font-semibold text-red-400 bg-red-500/10 border border-red-500/30 px-2 py-0.5 rounded-md whitespace-nowrap">
                      Out of Stock
                    </span>
                  ) : pkg.isHot ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-400 whitespace-nowrap">
                      <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                      Popular
                    </span>
                  ) : bonusPct > 0 ? (
                    <span className="text-[11px] font-semibold text-emerald-400 whitespace-nowrap">
                      +{bonusPct}% Bonus
                    </span>
                  ) : null}
                </div>

                {/* Package Title & Bonus Info */}
                <div className="space-y-1">
                  <h3 className="font-display font-semibold text-sm sm:text-base text-white leading-snug">
                    {pkg.title}
                  </h3>
                  {pkg.bonusDiamonds > 0 ? (
                    <p className="text-xs text-emerald-400 font-medium tabular-nums">
                      Total: {(pkg.baseDiamonds + pkg.bonusDiamonds).toLocaleString()} Diamonds
                    </p>
                  ) : pkg.description ? (
                    <p className="text-xs text-slate-400 line-clamp-2">
                      {pkg.description}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400 tabular-nums">
                      {pkg.baseDiamonds} Diamonds Direct
                    </p>
                  )}
                </div>

                {/* Price */}
                <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-base sm:text-lg text-orange-400 tabular-nums">
                    {formatPKR(pkg.pricePkr)}
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      Selected
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
