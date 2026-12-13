import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import type { Order } from '../types/store';
import { formatPKR } from '../utils/storeLogic';
import { downloadOrderReceiptPng } from '../utils/receiptCanvas';

interface ReceiptModalProps {
  order: Order;
  brandName: string;
  onClose: () => void;
  onOpenTracker: (prefillOrderId: string) => void;
}

export function ReceiptModal({
  order,
  brandName,
  onClose,
  onOpenTracker,
}: ReceiptModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(order.id);
    } catch {
      const el = document.createElement('textarea');
      el.value = order.id;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const statusMeta =
    order.status === 'Completed'
      ? {
          label: 'Completed · Diamonds Delivered',
          color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35',
          Icon: CheckCircle2,
        }
      : order.status === 'Rejected'
        ? {
            label: 'Rejected · Verification Failed',
            color: 'text-red-300 bg-red-500/15 border-red-500/35',
            Icon: XCircle,
          }
        : {
            label: 'Pending Verification',
            color: 'text-amber-300 bg-amber-500/15 border-amber-500/35',
            Icon: Clock,
          };

  const StatusIcon = statusMeta.Icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#1E293B] border border-slate-700 overflow-hidden shadow-2xl">
        {/* Accent top stripe */}
        <div className="h-1.5 bg-gradient-to-r from-red-500 to-orange-500" />

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-400">{brandName}</p>
              <h2
                id="receipt-modal-title"
                className="font-display text-xl font-bold text-white mt-0.5"
              >
                Digital Order Receipt
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt modal"
              className="min-h-[40px] min-w-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Order ID & Live Status */}
          <div className="mt-4 rounded-xl bg-[#0F172A] border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-400">Order Reference</div>
                <div className="font-mono font-bold text-xl text-orange-400 tabular-nums mt-0.5">
                  {order.id}
                </div>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${statusMeta.color}`}
              >
                <StatusIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </div>
            </div>

            {/* 3-Step Visual Progress */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
              <div className="text-emerald-400 font-semibold">
                1. Order Logged ✓
              </div>
              <div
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
                    ? '2. TID Flagged ✕'
                    : '2. Verifying TID...'}
              </div>
              <div
                className={`font-semibold text-right ${
                  order.status === 'Completed'
                    ? 'text-emerald-400'
                    : 'text-slate-500'
                }`}
              >
                {order.status === 'Completed' ? '3. Credited ✓' : '3. Delivery'}
              </div>
            </div>
          </div>

          {/* Itemized Details */}
          <div className="mt-4 rounded-xl bg-[#0F172A] border border-slate-800 divide-y divide-slate-800 text-sm">
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400">Player UID</span>
              <span className="font-mono text-white tabular-nums">{order.playerUid}</span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400">Player IGN</span>
              <span className="font-medium text-emerald-400">
                {order.playerIgn} ({order.playerRegion})
              </span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400">Package</span>
              <span className="font-semibold text-white text-right">
                {order.packageTitle}
              </span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400">Payment Method</span>
              <span className="font-medium text-white">{order.gatewayName}</span>
            </div>
            <div className="px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-400">Transaction ID (TID)</span>
              <span className="font-mono text-slate-200 tabular-nums">
                {order.transactionId}
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <span className="font-semibold text-white">Amount Paid</span>
              <span className="font-mono font-bold text-lg text-orange-400 tabular-nums">
                {formatPKR(order.amountPkr)}
              </span>
            </div>
          </div>

          {order.adminRemarks && (
            <p className="mt-3 text-xs text-slate-300 bg-[#0F172A] border border-slate-800 rounded-lg px-3.5 py-2.5">
              <span className="font-semibold text-slate-200">Status Note:</span>{' '}
              {order.adminRemarks}
            </p>
          )}

          {/* Actions */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleCopyOrderId}
              className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-300">Copied Order ID!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-orange-400" aria-hidden="true" />
                  <span>Copy Order ID</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => downloadOrderReceiptPng(order, brandName)}
              className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Receipt</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenTracker(order.id)}
            className="mt-3 w-full min-h-[42px] px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
            <span>Open Live Order Tracker</span>
          </button>
        </div>
      </div>
    </div>
  );
}
