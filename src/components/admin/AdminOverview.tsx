import { CheckCircle2, Clock, DollarSign, ShoppingBag, TrendingUp } from 'lucide-react';
import type { Order } from '../../types/store';
import { calculateDashboardStats, formatPKR } from '../../utils/storeLogic';

interface AdminOverviewProps {
  orders: Order[];
  onGoToPendingOrders: () => void;
}

export function AdminOverview({
  orders,
  onGoToPendingOrders,
}: AdminOverviewProps) {
  const stats = calculateDashboardStats(orders);

  const maxDayRevenue = Math.max(
    1,
    ...stats.sevenDaySales.map((d) => d.revenuePkr),
  );

  const totalGatewayRev = Math.max(
    1,
    stats.gatewayBreakdown.easypaisa.revenuePkr +
      stats.gatewayBreakdown.jazzcash.revenuePkr +
      stats.gatewayBreakdown.sadapay.revenuePkr +
      stats.gatewayBreakdown.raast.revenuePkr,
  );

  const gatewayRows = [
    {
      id: 'easypaisa',
      label: 'EasyPaisa',
      barClass: 'bg-emerald-500',
      textClass: 'text-emerald-400',
      ...stats.gatewayBreakdown.easypaisa,
    },
    {
      id: 'jazzcash',
      label: 'JazzCash',
      barClass: 'bg-red-500',
      textClass: 'text-red-400',
      ...stats.gatewayBreakdown.jazzcash,
    },
    {
      id: 'sadapay',
      label: 'SadaPay / NayaPay',
      barClass: 'bg-cyan-500',
      textClass: 'text-cyan-400',
      ...stats.gatewayBreakdown.sadapay,
    },
    {
      id: 'raast',
      label: 'Raast / Bank',
      barClass: 'bg-amber-500',
      textClass: 'text-amber-400',
      ...stats.gatewayBreakdown.raast,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
          Dashboard Overview
        </h2>
        <p className="text-sm text-slate-400">
          Live revenue, order verification queue, and EasyPaisa vs JazzCash performance
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="rounded-xl bg-[#1E293B] border border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="font-mono font-bold text-xl sm:text-2xl text-white tabular-nums">
            {formatPKR(stats.totalRevenuePkr)}
          </div>
          <p className="text-[11px] text-slate-400">Completed orders</p>
        </div>

        <div className="rounded-xl bg-[#1E293B] border border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Today&apos;s Sales</span>
            <TrendingUp className="w-4 h-4 text-orange-400" aria-hidden="true" />
          </div>
          <div className="font-mono font-bold text-xl sm:text-2xl text-orange-400 tabular-nums">
            {formatPKR(stats.todaySalesPkr)}
          </div>
          <p className="text-[11px] text-slate-400">Verified today</p>
        </div>

        <div className="rounded-xl bg-[#1E293B] border border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-slate-300" aria-hidden="true" />
          </div>
          <div className="font-mono font-bold text-xl sm:text-2xl text-white tabular-nums">
            {stats.totalOrders}
          </div>
          <p className="text-[11px] text-slate-400">All time</p>
        </div>

        <button
          type="button"
          onClick={onGoToPendingOrders}
          className="text-left rounded-xl bg-[#1E293B] border border-amber-500/40 hover:border-amber-400 p-4 space-y-1.5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-amber-300">
            <span>Pending Queue</span>
            <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
          </div>
          <div className="font-mono font-bold text-xl sm:text-2xl text-amber-400 tabular-nums">
            {stats.pendingCount}
          </div>
          <p className="text-[11px] text-amber-300/80">Click to review TIDs</p>
        </button>

        <div className="col-span-2 lg:col-span-1 rounded-xl bg-[#1E293B] border border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="font-mono font-bold text-xl sm:text-2xl text-emerald-400 tabular-nums">
            {stats.completedCount}
          </div>
          <p className="text-[11px] text-slate-400">
            {stats.rejectedCount} rejected
          </p>
        </div>
      </div>

      {/* 7-Day Sales Chart & Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Sales Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-[#1E293B] border border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-semibold text-base text-white">
                7-Day Completed Sales (PKR)
              </h3>
              <p className="text-xs text-slate-400">
                Daily verified diamond & membership revenue
              </p>
            </div>
          </div>

          <div
            role="img"
            aria-label="7-day sales revenue bar chart"
            className="h-52 pt-4 flex items-end justify-between gap-2 sm:gap-3"
          >
            {stats.sevenDaySales.map((day) => {
              const heightPct =
                day.revenuePkr > 0
                  ? Math.max(12, Math.round((day.revenuePkr / maxDayRevenue) * 100))
                  : 4;
              return (
                <div
                  key={day.dateKey}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] text-slate-300 tabular-nums text-center">
                    {day.revenuePkr > 0 ? `${Math.round(day.revenuePkr)}` : '0'}
                  </span>
                  <div className="w-full max-w-[44px] h-32 bg-[#0F172A] rounded-lg flex items-end overflow-hidden border border-slate-800">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-md transition-all ${
                        day.revenuePkr > 0
                          ? 'bg-gradient-to-t from-red-500 to-orange-500'
                          : 'bg-slate-800'
                      }`}
                    />
                  </div>
                  <span className="text-xs text-slate-400 font-medium">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gateway Breakdown */}
        <div className="lg:col-span-5 rounded-2xl bg-[#1E293B] border border-slate-800 p-5 space-y-4">
          <div>
            <h3 className="font-display font-semibold text-base text-white">
              Sales by Payment Method
            </h3>
            <p className="text-xs text-slate-400">
              EasyPaisa vs. JazzCash and bank wallet distribution
            </p>
          </div>

          <div className="space-y-4">
            {gatewayRows.map((row) => {
              const sharePct = Math.round((row.revenuePkr / totalGatewayRev) * 100);
              return (
                <div key={row.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className={`font-semibold ${row.textClass}`}>
                      {row.label}{' '}
                      <span className="text-slate-400 font-normal">
                        ({row.count} {row.count === 1 ? 'order' : 'orders'})
                      </span>
                    </span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {formatPKR(row.revenuePkr)}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#0F172A] border border-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${Math.max(row.revenuePkr > 0 ? 6 : 0, sharePct)}%` }}
                      className={`h-full rounded-full ${row.barClass}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
