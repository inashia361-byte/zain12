import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import type { Order } from '../types/store';
import { formatPKR } from '../utils/storeLogic';

interface OrderTrackerModalProps {
  orders: Order[];
  initialQuery?: string;
  onClose: () => void;
  onViewReceipt: (order: Order) => void;
}

export function OrderTrackerModal({
  orders,
  initialQuery = '',
  onClose,
  onViewReceipt,
}: OrderTrackerModalProps) {
  const [query, setQuery] = useState(initialQuery);

  const matchingOrders = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return orders.slice(0, 5);
    }
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(trimmed) ||
        o.id.replace('#', '').toLowerCase().includes(trimmed) ||
        o.playerUid.toLowerCase().includes(trimmed),
    );
  }, [orders, query]);

  const renderStatus = (order: Order) => {
    if (order.status === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-1 rounded-md">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          Completed
        </span>
      );
    }
    if (order.status === 'Rejected') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-300 bg-red-500/15 border border-red-500/35 px-2.5 py-1 rounded-md">
          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/35 px-2.5 py-1 rounded-md">
        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
        Pending Verification
      </span>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracker-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#1E293B] border border-slate-700 overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="tracker-modal-title"
              className="font-display text-xl font-bold text-white"
            >
              Track Your Top-Up Order
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Search by Order ID (e.g. #PK-84920) or Free Fire Player UID
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order tracker"
            className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          <div className="relative">
            <label htmlFor="track-order-input" className="sr-only">
              Search by Order ID or Player UID
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="track-order-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order ID (#PK-84920) or Player UID (2481920451)"
              className="w-full min-h-[46px] pl-11 pr-4 rounded-xl bg-[#0F172A] border border-slate-700 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 font-mono text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {query.trim()
                ? `${matchingOrders.length} matching order${matchingOrders.length === 1 ? '' : 's'}`
                : 'Recent store orders'}
            </span>
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-orange-400 hover:text-orange-300 cursor-pointer"
              >
                Clear search
              </button>
            )}
          </div>

          {matchingOrders.length === 0 ? (
            <div className="rounded-xl bg-[#0F172A] border border-slate-800 p-8 text-center">
              <p className="text-sm font-medium text-slate-300">
                No order found for &ldquo;{query}&rdquo;.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Double-check your Order ID (like #PK-84920) or 8–12 digit Player UID.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {matchingOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-base text-orange-400 tabular-nums">
                        {order.id}
                      </span>
                      <span className="text-xs text-slate-400">
                        · {new Date(order.createdAt).toLocaleString('en-PK')}
                      </span>
                    </div>
                    {renderStatus(order)}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block">Player UID</span>
                      <span className="font-mono text-white tabular-nums">
                        {order.playerUid}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">In-Game Name</span>
                      <span className="font-medium text-emerald-400">
                        {order.playerIgn}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Package</span>
                      <span className="font-medium text-white">
                        {order.packageTitle}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Paid via {order.gatewayName}</span>
                      <span className="font-mono font-bold text-orange-400 tabular-nums">
                        {formatPKR(order.amountPkr)}
                      </span>
                    </div>
                  </div>

                  {/* 3-Step Live Progress */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
                    <span className="text-emerald-400 font-semibold">
                      1. Submitted ✓
                    </span>
                    <span
                      className={`font-semibold text-center ${
                        order.status === 'Completed'
                          ? 'text-emerald-400'
                          : order.status === 'Rejected'
                            ? 'text-red-400'
                            : 'text-amber-400'
                      }`}
                    >
                      {order.status === 'Completed'
                        ? '2. TID Verified ✓'
                        : order.status === 'Rejected'
                          ? '2. TID Rejected ✕'
                          : '2. Verifying TID...'}
                    </span>
                    <span
                      className={`font-semibold text-right ${
                        order.status === 'Completed'
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                      }`}
                    >
                      {order.status === 'Completed' ? '3. Delivered ✓' : '3. Credit UID'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-300">
                      <span className="text-slate-400">Remarks:</span>{' '}
                      {order.adminRemarks || 'Order logged in verification queue.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => onViewReceipt(order)}
                      className="min-h-[36px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                      <span>View Receipt</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
