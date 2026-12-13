import { useState, type FormEvent } from 'react';
import { Flame, Plus, Trash2 } from 'lucide-react';
import type { PackageCategory, TopUpPackage } from '../../types/store';

interface AdminPackagesProps {
  packages: TopUpPackage[];
  onUpdatePackage: (pkg: TopUpPackage) => void;
  onAddPackage: (pkg: Omit<TopUpPackage, 'id'>) => void;
  onDeletePackage: (id: string) => void;
}

const CATEGORIES: PackageCategory[] = [
  'Diamonds',
  'Memberships',
  'Level Up Pass',
];

export function AdminPackages({
  packages,
  onUpdatePackage,
  onAddPackage,
  onDeletePackage,
}: AdminPackagesProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [baseDiamonds, setBaseDiamonds] = useState('100');
  const [bonusDiamonds, setBonusDiamonds] = useState('10');
  const [pricePkr, setPricePkr] = useState('210');
  const [category, setCategory] = useState<PackageCategory>('Diamonds');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddPackage({
      title: title.trim(),
      baseDiamonds: Math.max(0, Number(baseDiamonds) || 0),
      bonusDiamonds: Math.max(0, Number(bonusDiamonds) || 0),
      pricePkr: Math.max(1, Number(pricePkr) || 100),
      category,
      inStock: true,
      isHot: false,
    });
    setTitle('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Package & Pricing Manager
          </h2>
          <p className="text-sm text-slate-400">
            Inline edit prices, bonus diamonds, stock availability, and Popular badges — syncs live to the storefront
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{showAddForm ? 'Cancel' : 'Add New Package'}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl bg-[#1E293B] border border-orange-500/40 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label
              htmlFor="new-pkg-title"
              className="block text-xs font-medium text-slate-300 mb-1"
            >
              Package Title
            </label>
            <input
              id="new-pkg-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 720 Diamonds + 72 Bonus"
              className="w-full min-h-[40px] px-3 rounded-lg bg-[#0F172A] border border-slate-700 text-sm text-white"
            />
          </div>
          <div>
            <label
              htmlFor="new-pkg-cat"
              className="block text-xs font-medium text-slate-300 mb-1"
            >
              Category
            </label>
            <select
              id="new-pkg-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as PackageCategory)}
              className="w-full min-h-[40px] px-3 rounded-lg bg-[#0F172A] border border-slate-700 text-sm text-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="new-pkg-base"
              className="block text-xs font-medium text-slate-300 mb-1"
            >
              Base Diamonds
            </label>
            <input
              id="new-pkg-base"
              type="number"
              min={0}
              value={baseDiamonds}
              onChange={(e) => setBaseDiamonds(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-lg bg-[#0F172A] border border-slate-700 font-mono text-sm text-white"
            />
          </div>
          <div>
            <label
              htmlFor="new-pkg-price"
              className="block text-xs font-medium text-slate-300 mb-1"
            >
              Price (PKR)
            </label>
            <input
              id="new-pkg-price"
              type="number"
              min={1}
              value={pricePkr}
              onChange={(e) => setPricePkr(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-lg bg-[#0F172A] border border-slate-700 font-mono text-sm text-white"
            />
          </div>
          <button
            type="submit"
            className="min-h-[40px] px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white cursor-pointer"
          >
            Create Package
          </button>
        </form>
      )}

      <div className="space-y-3">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="rounded-xl bg-[#1E293B] border border-slate-800 p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
          >
            <div className="lg:col-span-3">
              <label className="block text-[11px] text-slate-400 mb-1">
                Package Title
              </label>
              <input
                type="text"
                aria-label={`Title for ${pkg.title}`}
                value={pkg.title}
                onChange={(e) =>
                  onUpdatePackage({ ...pkg, title: e.target.value })
                }
                className="w-full min-h-[38px] px-3 rounded-lg bg-[#0F172A] border border-slate-700 text-sm font-medium text-white"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">
                Category
              </label>
              <select
                aria-label={`Category for ${pkg.title}`}
                value={pkg.category}
                onChange={(e) =>
                  onUpdatePackage({
                    ...pkg,
                    category: e.target.value as PackageCategory,
                  })
                }
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#0F172A] border border-slate-700 text-xs text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2 lg:col-span-4">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Base
                </label>
                <input
                  type="number"
                  min={0}
                  aria-label={`Base diamonds for ${pkg.title}`}
                  value={pkg.baseDiamonds}
                  onChange={(e) =>
                    onUpdatePackage({
                      ...pkg,
                      baseDiamonds: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#0F172A] border border-slate-700 font-mono text-xs text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Bonus
                </label>
                <input
                  type="number"
                  min={0}
                  aria-label={`Bonus diamonds for ${pkg.title}`}
                  value={pkg.bonusDiamonds}
                  onChange={(e) =>
                    onUpdatePackage({
                      ...pkg,
                      bonusDiamonds: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#0F172A] border border-slate-700 font-mono text-xs text-white tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Price (PKR)
                </label>
                <input
                  type="number"
                  min={1}
                  aria-label={`Price in PKR for ${pkg.title}`}
                  value={pkg.pricePkr}
                  onChange={(e) =>
                    onUpdatePackage({
                      ...pkg,
                      pricePkr: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#0F172A] border border-slate-700 font-mono text-xs font-bold text-orange-400 tabular-nums"
                />
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdatePackage({ ...pkg, inStock: !pkg.inStock })
                }
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  pkg.inStock
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-500/15 border-red-500/40 text-red-300'
                }`}
              >
                {pkg.inStock ? 'In Stock' : 'Out of Stock'}
              </button>

              <button
                type="button"
                onClick={() => onUpdatePackage({ ...pkg, isHot: !pkg.isHot })}
                aria-label={`Toggle Popular badge for ${pkg.title}`}
                className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  pkg.isHot
                    ? 'bg-orange-500/20 border-orange-500/50 text-orange-300'
                    : 'bg-[#0F172A] border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hot</span>
              </button>

              <button
                type="button"
                onClick={() => onDeletePackage(pkg.id)}
                aria-label={`Delete ${pkg.title}`}
                className="min-h-[36px] min-w-[36px] rounded-lg bg-[#0F172A] hover:bg-red-500/20 border border-slate-700 text-slate-400 hover:text-red-400 flex items-center justify-center cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
