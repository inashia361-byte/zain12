import type { Order } from '../types/store';
import { formatPKR } from './storeLogic';

export function downloadOrderReceiptPng(order: Order, brandName: string): void {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 940;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep slate background
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer card surface
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(36, 36, 688, 868, 20);
  ctx.fill();
  ctx.stroke();

  // Top accent bar
  const grad = ctx.createLinearGradient(36, 36, 724, 36);
  grad.addColorStop(0, '#EF4444');
  grad.addColorStop(1, '#F97316');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(36, 36, 688, 12, [20, 20, 0, 0]);
  ctx.fill();

  // Header
  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(brandName, 72, 108);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 18px sans-serif';
  ctx.fillText('Digital Top-Up Receipt', 72, 140);

  // Order ID
  ctx.fillStyle = '#F97316';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(order.id, 72, 198);

  // Status text
  const statusColor =
    order.status === 'Completed'
      ? '#10B981'
      : order.status === 'Rejected'
        ? '#EF4444'
        : '#F59E0B';
  ctx.fillStyle = statusColor;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(
    order.status === 'Pending' ? 'Status: Pending Verification' : `Status: ${order.status}`,
    72,
    234,
  );

  // Divider
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(72, 266);
  ctx.lineTo(688, 266);
  ctx.stroke();

  const rows: Array<[string, string]> = [
    ['Date & Time', new Date(order.createdAt).toLocaleString('en-PK')],
    ['Player UID', order.playerUid],
    ['In-Game Name', `${order.playerIgn} (${order.playerRegion})`],
    ['Package', order.packageTitle],
    ['Diamonds Value', order.diamondsSummary],
    ['Payment Method', order.gatewayName],
    ['Transaction ID (TID)', order.transactionId],
    ['Total Paid', formatPKR(order.amountPkr)],
    ['Contact', order.contactInfo || 'Not provided'],
  ];

  let y = 320;
  for (const [label, value] of rows) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 18px sans-serif';
    ctx.fillText(label, 72, y);

    ctx.fillStyle = label === 'Total Paid' ? '#F97316' : '#F8FAFC';
    ctx.font = label === 'Total Paid' ? 'bold 22px monospace' : '600 18px monospace';
    ctx.fillText(value, 310, y);

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
    ctx.beginPath();
    ctx.moveTo(72, y + 20);
    ctx.lineTo(688, y + 20);
    ctx.stroke();

    y += 56;
  }

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 16px sans-serif';
  ctx.fillText('Track your live order anytime at FF TOPUP PK using your Order ID or UID.', 72, 858);

  const link = document.createElement('a');
  link.download = `FF-TOPUP-PK-${order.id.replace('#', '')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
