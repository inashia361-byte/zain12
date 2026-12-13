import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  MessageCircle,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import type { Order, OrderStatus } from '../../types/store';
import {
  buildOrdersCsv,
  buildWhatsAppOrderLink,
  filterOrders,
  formatPKR,
} from '../../utils/storeLogic';

interface AdminOrdersProps {
  orders: Order[];
  initialFilter?: 'All' | OrderStatus;
  onUpdateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    remarks: string,
  ) => void;
}

const STATUS_TABS: Array<'All' | OrderStatus> = [
  'All',
  'Pending',
  'Completed',
  'Rejected',
];

const QUICK_REJECT_REASONS = [
  'Invalid EasyPaisa TID',
  'Invalid JazzCash TID',
  'Payment not received in account',
  'Underpaid PKR amount',
];

export function AdminOrders({
  orders,
  initialFilter = 'All',
  onUpdateOrderStatus,
}: AdminOrdersProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'amount'>('newest');
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Invalid EasyPaisa TID');
  const [previewScreenshot, setPreviewScreenshot] = useState<string | null>(null);

  const filtered = [...filterOrders(orders, statusFilter, searchQuery)].sort(
    (a, b) => {
      if (sortBy === 'amount') return b.amountPkr - a.amountPkr;
      return b.createdAt.localeCompare(a.createdAt);
    },
  );

  const handleExportCsv = () => {
    const csv = buildOrdersCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ff-topup-pk-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmReject = (orderId: string) => {
    const reason = rejectReason.trim() || 'Payment verification failed';
    onUpdateOrderStatus(orderId, 'Rejected', reason);
    setRejectingOrderId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Order Management System
          </h2>
          <p className="text-sm text-slate-400">
            Verify TIDs, inspect payment screenshots, and approve diamond deliveries
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#1E293B] border border-slate-800 self-start">
          {STATUS_TABS.map((tab) => {
            const count =
              tab === 'All'
                ? orders.length
                : orders.filter((o) => o.status === tab).length;
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Search, Sort & Export */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <label htmlFor="admin-order-search" className="sr-only">
            Search orders
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="admin-order-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID (#PK-...), UID, IGN, TID, or WhatsApp..."
            className="w-full min-h-[44px] pl-11 pr-4 rounded-xl bg-[#1E293B] border border-slate-800 focus:border-orange-500 focus:outline-none text-sm text-white placeholder:text-slate-500"
          />
        </div>

        <select
          aria-label="Sort orders"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'amount')}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#1E293B] border border-slate-800 text-xs sm:text-sm text-white"
        >
          <option value="newest">Newest First</option>
          <option value="amount">Highest Amount</option>
        </select>

        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[44px] px-4 rounded-xl bg-[#1E293B] hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4 text-orange-400" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Orders Cards / List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#1E293B] border border-slate-800 p-10 text-center text-sm text-slate-400">
          No orders match your current filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => {
            const isRejecting = rejectingOrderId === order.id;

            return (
              <div
                key={order.id}
                className="rounded-2xl bg-[#1E293B] border border-slate-800 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono font-bold text-base text-orange-400 tabular-nums">
                        {order.id}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleString('en-PK')}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {order.packageTitle}{' '}
                      <span className="text-slate-400 font-normal">
                        · {order.gatewayName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-lg text-white tabular-nums">
                      {formatPKR(order.amountPkr)}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${
                        order.status === 'Completed'
                          ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35'
                          : order.status === 'Rejected'
                            ? 'text-red-300 bg-red-500/15 border-red-500/35'
                            : 'text-amber-300 bg-amber-500/15 border-amber-500/35'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-[#0F172A] border border-slate-800 p-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 block">Player UID & IGN</span>
                    <span className="font-mono text-white tabular-nums">
                      {order.playerUid}
                    </span>
                    <span className="block text-emerald-400 font-medium">
                      {order.playerIgn} ({order.playerRegion})
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block">Transaction ID (TID)</span>
                    <span className="font-mono font-semibold text-orange-300 tabular-nums break-all">
                      {order.transactionId}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block">Customer Contact</span>
                    <span className="text-slate-200 break-all">
                      {order.contactInfo || 'Not provided'}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block">Payment Screenshot</span>
                    {order.screenshotDataUrl ? (
                      <button
                        type="button"
                        onClick={() => setPreviewScreenshot(order.screenshotDataUrl!)}
                        className="mt-1 inline-flex items-center gap-2 text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                      >
                        <img
                          src={order.screenshotDataUrl}
                          alt={`Screenshot for ${order.id}`}
                          className="w-8 h-8 rounded object-cover border border-slate-700"
                        />
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          View Full
                        </span>
                      </button>
                    ) : (
                      <span className="text-slate-500">No screenshot</span>
                    )}
                  </div>
                </div>

                {/* Remarks & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-400">
                    <span className="text-slate-300 font-medium">Remarks:</span>{' '}
                    {order.adminRemarks || 'None'}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateOrderStatus(
                          order.id,
                          'Completed',
                          'Diamonds delivered to Player UID',
                        )
                      }
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Approve & Complete</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRejectingOrderId(isRejecting ? null : order.id);
                        setRejectReason(
                          order.gatewayId === 'jazzcash'
                            ? 'Invalid JazzCash TID'
                            : 'Invalid EasyPaisa TID',
                        );
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/35 border border-red-500/40 text-xs font-semibold text-red-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reject / Flag</span>
                    </button>

                    <a
                      href={buildWhatsAppOrderLink(order.contactInfo || '', order)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-emerald-400 inline-flex items-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>WhatsApp Reply</span>
                    </a>
                  </div>
                </div>

                {/* Inline Rejection Reason Drawer */}
                {isRejecting && (
                  <div className="rounded-xl bg-[#0F172A] border border-red-500/40 p-4 space-y-3">
                    <div className="text-xs font-semibold text-red-300">
                      Rejection Reason for {order.id} (visible in Customer Order Tracker)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_REJECT_REASONS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setRejectReason(preset)}
                          className={`px-2.5 py-1 rounded-md text-xs border cursor-pointer ${
                            rejectReason === preset
                              ? 'bg-red-500/20 border-red-500 text-red-200'
                              : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        aria-label="Custom rejection reason"
                        className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#1E293B] border border-slate-700 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleConfirmReject(order.id)}
                        className="min-h-[40px] px-4 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        Confirm Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Full-Size Screenshot Lightbox */}
      {previewScreenshot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment receipt full-size preview"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div className="relative max-w-2xl w-full rounded-2xl bg-[#1E293B] border border-slate-700 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-white">
                Customer Payment Screenshot
              </span>
              <button
                type="button"
                onClick={() => setPreviewScreenshot(null)}
                aria-label="Close screenshot preview"
                className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewScreenshot}
              alt="Full-size payment proof"
              className="w-full max-h-[75vh] object-contain rounded-xl bg-[#0F172A]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
