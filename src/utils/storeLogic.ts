import type {
  GatewayId,
  Order,
  OrderStatus,
  PaymentGateway,
  PlayerLookupResult,
  TopUpPackage,
} from '../types/store';

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

export function validatePlayerUid(uid: string): { valid: boolean; error?: string } {
  const cleaned = uid.trim();
  if (!cleaned) {
    return { valid: false, error: 'Enter your Free Fire Player UID.' };
  }
  if (!/^\d+$/.test(cleaned)) {
    return { valid: false, error: 'Player UID must contain numbers only.' };
  }
  if (cleaned.length < 8 || cleaned.length > 12) {
    return { valid: false, error: 'Player UID must be between 8 and 12 digits.' };
  }
  return { valid: true };
}

const SAMPLE_IGNS = [
  'ProGamer_PK',
  'Lahore_Sniper',
  'Karachi_Clutch',
  'Booyah_Ustad',
  'Isloo_Phantom',
  'Peshawar_Ace',
  'Multan_Reaper',
  'Rawal_Striker',
  'Faisal_Headshot',
  'Quetta_Wolf',
];

const REGIONS: Array<'Pakistan' | 'Bangladesh' | 'Singapore'> = [
  'Pakistan',
  'Pakistan',
  'Pakistan',
  'Bangladesh',
  'Singapore',
];

export function lookupSimulatedPlayer(uid: string): PlayerLookupResult | null {
  const check = validatePlayerUid(uid);
  if (!check.valid) {
    return null;
  }
  const cleaned = uid.trim();
  if (cleaned === '2481920451') {
    return {
      uid: cleaned,
      ign: 'ProGamer_PK',
      region: 'Pakistan',
      level: 68,
    };
  }
  let hash = 0;
  for (let i = 0; i < cleaned.length; i += 1) {
    hash = (hash * 31 + cleaned.charCodeAt(i)) % 100000;
  }
  const ign = SAMPLE_IGNS[hash % SAMPLE_IGNS.length];
  const region = REGIONS[hash % REGIONS.length];
  const level = 42 + (hash % 40);
  return {
    uid: cleaned,
    ign,
    region,
    level,
  };
}

export function validateTransactionId(
  tid: string,
  gateway?: PaymentGateway | null,
): { valid: boolean; error?: string } {
  const cleaned = tid.trim();
  if (!cleaned) {
    return { valid: false, error: 'Enter the Transaction ID (TID) from your payment SMS/receipt.' };
  }
  if (gateway?.strictNumericTid) {
    if (!/^\d{11,12}$/.test(cleaned)) {
      return {
        valid: false,
        error: `${gateway.name} Transaction ID (TID) must be 11 or 12 digits.`,
      };
    }
    return { valid: true };
  }
  if (!/^[A-Za-z0-9-]{8,24}$/.test(cleaned)) {
    return {
      valid: false,
      error: 'Reference ID must be 8–24 alphanumeric characters.',
    };
  }
  return { valid: true };
}

export interface OrderSubmissionInput {
  playerUid: string;
  verifiedPlayer: PlayerLookupResult | null;
  selectedPackage: TopUpPackage | null;
  selectedGateway: PaymentGateway | null;
  transactionId: string;
  contactInfo?: string;
}

export function validateOrderSubmission(
  input: OrderSubmissionInput,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  const uidCheck = validatePlayerUid(input.playerUid);
  if (!uidCheck.valid) {
    errors.push(uidCheck.error ?? 'Invalid Player UID.');
  } else if (!input.verifiedPlayer || input.verifiedPlayer.uid !== input.playerUid.trim()) {
    errors.push('Please click "Verify UID" to confirm your In-Game Name before ordering.');
  }

  if (!input.selectedPackage) {
    errors.push('Select a Free Fire diamond package, membership, or pass.');
  } else if (!input.selectedPackage.inStock) {
    errors.push('The selected package is currently out of stock.');
  }

  if (!input.selectedGateway) {
    errors.push('Select an active payment method (EasyPaisa, JazzCash, SadaPay, or Raast).');
  } else if (!input.selectedGateway.enabled) {
    errors.push(`${input.selectedGateway.name} is currently disabled. Choose another payment method.`);
  }

  const tidCheck = validateTransactionId(input.transactionId, input.selectedGateway);
  if (!tidCheck.valid) {
    errors.push(tidCheck.error ?? 'Invalid Transaction ID.');
  }

  const contact = input.contactInfo?.trim();
  if (contact && contact.length > 0 && contact.length < 7) {
    errors.push('Enter a valid WhatsApp number or email address (or leave blank).');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function generateOrderId(existingOrders: Order[]): string {
  const existing = new Set(existingOrders.map((o) => o.id));
  let attempt = 0;
  while (attempt < 50) {
    const num = Math.floor(10000 + Math.random() * 89999);
    const id = `#PK-${num}`;
    if (!existing.has(id)) {
      return id;
    }
    attempt += 1;
  }
  return `#PK-${Date.now().toString().slice(-5)}`;
}

export interface DailySalesPoint {
  dateKey: string;
  label: string;
  revenuePkr: number;
  orderCount: number;
}

export interface DashboardStats {
  totalRevenuePkr: number;
  todaySalesPkr: number;
  totalOrders: number;
  pendingCount: number;
  completedCount: number;
  rejectedCount: number;
  gatewayBreakdown: Record<GatewayId, { revenuePkr: number; count: number }>;
  sevenDaySales: DailySalesPoint[];
}

export function calculateDashboardStats(orders: Order[], now: Date = new Date()): DashboardStats {
  const todayKey = now.toISOString().slice(0, 10);

  let totalRevenuePkr = 0;
  let todaySalesPkr = 0;
  let pendingCount = 0;
  let completedCount = 0;
  let rejectedCount = 0;

  const gatewayBreakdown: Record<GatewayId, { revenuePkr: number; count: number }> = {
    easypaisa: { revenuePkr: 0, count: 0 },
    jazzcash: { revenuePkr: 0, count: 0 },
    sadapay: { revenuePkr: 0, count: 0 },
    raast: { revenuePkr: 0, count: 0 },
  };

  const dayMap = new Map<string, DailySalesPoint>();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    dayMap.set(dateKey, { dateKey, label, revenuePkr: 0, orderCount: 0 });
  }

  for (const order of orders) {
    if (order.status === 'Pending') pendingCount += 1;
    if (order.status === 'Completed') completedCount += 1;
    if (order.status === 'Rejected') rejectedCount += 1;

    const gwEntry = gatewayBreakdown[order.gatewayId];
    if (gwEntry) {
      gwEntry.count += 1;
      if (order.status === 'Completed') {
        gwEntry.revenuePkr += order.amountPkr;
      }
    }

    if (order.status === 'Completed') {
      totalRevenuePkr += order.amountPkr;
      const orderDay = order.createdAt.slice(0, 10);
      if (orderDay === todayKey) {
        todaySalesPkr += order.amountPkr;
      }
      const point = dayMap.get(orderDay);
      if (point) {
        point.revenuePkr += order.amountPkr;
        point.orderCount += 1;
      }
    }
  }

  return {
    totalRevenuePkr,
    todaySalesPkr,
    totalOrders: orders.length,
    pendingCount,
    completedCount,
    rejectedCount,
    gatewayBreakdown,
    sevenDaySales: Array.from(dayMap.values()),
  };
}

export function filterOrders(
  orders: Order[],
  statusFilter: 'All' | OrderStatus,
  searchQuery: string,
): Order[] {
  const query = searchQuery.trim().toLowerCase();
  return orders.filter((order) => {
    if (statusFilter !== 'All' && order.status !== statusFilter) {
      return false;
    }
    if (!query) return true;
    return (
      order.id.toLowerCase().includes(query) ||
      order.playerUid.toLowerCase().includes(query) ||
      order.playerIgn.toLowerCase().includes(query) ||
      order.transactionId.toLowerCase().includes(query) ||
      (order.contactInfo?.toLowerCase().includes(query) ?? false) ||
      order.packageTitle.toLowerCase().includes(query)
    );
  });
}

export function normalizePakistanWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppOrderLink(rawPhone: string, order: Order): string {
  const normalized = normalizePakistanWhatsApp(rawPhone);
  const message = `Assalam-o-Alaikum! Update for your FF TOPUP PK order ${order.id} (${order.packageTitle} for UID ${order.playerUid}): Status is now ${order.status}.${order.adminRemarks ? ` Note: ${order.adminRemarks}` : ''}`;
  const encoded = encodeURIComponent(message);
  return normalized
    ? `https://wa.me/${normalized}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function formatPackageDiamonds(pkg: TopUpPackage): string {
  if (pkg.category === 'Diamonds') {
    const total = pkg.baseDiamonds + pkg.bonusDiamonds;
    return pkg.bonusDiamonds > 0
      ? `${pkg.baseDiamonds} + ${pkg.bonusDiamonds} Bonus (${total} Total)`
      : `${pkg.baseDiamonds} Diamonds`;
  }
  return pkg.description ?? `${pkg.baseDiamonds} Diamonds Value`;
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildOrdersCsv(orders: Order[]): string {
  const headers = [
    'Order ID',
    'Created At',
    'Player UID',
    'Player IGN',
    'Region',
    'Package',
    'Amount (PKR)',
    'Payment Method',
    'Transaction ID',
    'Contact',
    'Status',
    'Admin Remarks',
  ];
  const rows = orders.map((o) =>
    [
      o.id,
      o.createdAt,
      o.playerUid,
      o.playerIgn,
      o.playerRegion,
      o.packageTitle,
      o.amountPkr,
      o.gatewayName,
      o.transactionId,
      o.contactInfo ?? '',
      o.status,
      o.adminRemarks ?? '',
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  return [headers.join(','), ...rows].join('\n');
}
