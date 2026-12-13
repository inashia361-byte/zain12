import { CheckCircle2, ShieldCheck, Timer, Zap } from 'lucide-react';
import type { Order } from '../types/store';
import { formatPKR } from '../utils/storeLogic';

interface StoreTrustBarProps {
  orders: Order[];
}

export function StoreTrustBar({ orders }: StoreTrustBarProps) {
  const completedOrders = orders.filter((o) => o.status === 'Completed');
  const latestCompleted = completedOrders[0];

  return (
    <section
      aria-label="Store Trust and Recent Delivery"
      className="max-w-7xl mx-auto px-3 sm:px-6 pt-1 pb-2"
    >
      <div className="rounded-xl bg-[#1E293B]/80 border border-slate-800 px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>UID Only · 100% Ban-Free</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Timer className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
            <span>Avg. Delivery: 45 Sec</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
            <Zap className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
            <span>{completedOrders.length} Verified Deliveries</span>
          </span>
        </div>

        {latestCompleted && (
          <div className="flex items-center gap-2 text-slate-300 md:text-right border-t border-slate-800 pt-2 md:border-t-0 md:pt-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Latest:{' '}
              <strong className="text-white font-semibold">
                {latestCompleted.playerIgn}
              </strong>{' '}
              received{' '}
              <span className="text-orange-400 font-medium">
                {latestCompleted.packageTitle}
              </span>{' '}
              ({formatPKR(latestCompleted.amountPkr)} via {latestCompleted.gatewayName})
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
