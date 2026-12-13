import type { TopUpPackage } from '../types/store';

interface PackageArtworkProps {
  pkg: TopUpPackage;
}

export function PackageArtwork({ pkg }: PackageArtworkProps) {
  if (pkg.category === 'Memberships') {
    const isMonthly = pkg.title.toLowerCase().includes('monthly');
    return (
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
          isMonthly
            ? 'bg-gradient-to-br from-amber-500/25 to-orange-500/20 border-amber-400/40'
            : 'bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-400/35'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <rect
            x="4"
            y="8"
            width="28"
            height="20"
            rx="4"
            fill={isMonthly ? '#F59E0B' : '#F97316'}
            fillOpacity="0.22"
            stroke={isMonthly ? '#FBBF24' : '#FB923C'}
            strokeWidth="1.8"
          />
          <path
            d="M18 12L21.5 17.5L18 24L14.5 17.5L18 12Z"
            fill={isMonthly ? '#FDE68A' : '#38BDF8'}
          />
          <path
            d="M8 13H12M24 23H28"
            stroke={isMonthly ? '#FBBF24' : '#FB923C'}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (pkg.category === 'Level Up Pass') {
    return (
      <div
        className="w-11 h-11 rounded-xl bg-gradient-to-br from-red-500/25 to-orange-500/20 border border-red-400/40 flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path
            d="M18 4L29 9.5V18.5C29 24.8 24.2 29.8 18 32C11.8 29.8 7 24.8 7 18.5V9.5L18 4Z"
            fill="#EF4444"
            fillOpacity="0.22"
            stroke="#F87171"
            strokeWidth="1.8"
          />
          <path
            d="M18 11L23 17H19.5V24H16.5V17H13L18 11Z"
            fill="#FDBA74"
          />
        </svg>
      </div>
    );
  }

  const total = pkg.baseDiamonds + pkg.bonusDiamonds;

  // Tier 4: Mega pack (2000+)
  if (total >= 2000) {
    return (
      <div
        className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/25 via-sky-500/20 to-indigo-500/25 border border-cyan-400/40 flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M18 5L27 14L18 30L9 14L18 5Z" fill="#22D3EE" />
          <path d="M18 5L22.5 14L18 30L13.5 14L18 5Z" fill="#A5F3FC" fillOpacity="0.55" />
          <path d="M9 14H27" stroke="#0E7490" strokeWidth="1.2" />
          <path d="M8 9L11 12L8 17L5 12L8 9Z" fill="#38BDF8" />
          <path d="M28 9L31 12L28 17L25 12L28 9Z" fill="#38BDF8" />
          <circle cx="18" cy="3.5" r="1.3" fill="#FBBF24" />
        </svg>
      </div>
    );
  }

  // Tier 3: Large cluster (500 - 1999)
  if (total >= 500) {
    return (
      <div
        className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/35 flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M12 12L17 17L12 27L7 17L12 12Z" fill="#0EA5E9" fillOpacity="0.85" />
          <path d="M24 12L29 17L24 27L19 17L24 12Z" fill="#0EA5E9" fillOpacity="0.85" />
          <path d="M18 6L25 14L18 29L11 14L18 6Z" fill="#22D3EE" />
          <path d="M18 6L21.5 14L18 29L14.5 14L18 6Z" fill="#CFFAFE" fillOpacity="0.5" />
        </svg>
      </div>
    );
  }

  // Tier 2: Twin diamonds (100 - 499)
  if (total >= 100) {
    return (
      <div
        className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M23 11L29 17L23 28L17 17L23 11Z" fill="#0284C7" fillOpacity="0.85" />
          <path d="M14 8L21 16L14 29L7 16L14 8Z" fill="#22D3EE" />
          <path d="M14 8L17.5 16L14 29L10.5 16L14 8Z" fill="#BAE6FD" fillOpacity="0.55" />
        </svg>
      </div>
    );
  }

  // Tier 1: Single gem (25 - 99)
  return (
    <div
      className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
        <path d="M18 6L27 15L18 30L9 15L18 6Z" fill="#22D3EE" />
        <path d="M18 6L22.5 15L18 30L13.5 15L18 6Z" fill="#A5F3FC" fillOpacity="0.5" />
        <path d="M9 15H27" stroke="#0891B2" strokeWidth="1.2" />
      </svg>
    </div>
  );
}
