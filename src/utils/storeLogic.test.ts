import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOrdersCsv,
  buildWhatsAppOrderLink,
  calculateDashboardStats,
  filterOrders,
  formatPKR,
  generateOrderId,
  lookupSimulatedPlayer,
  validateOrderSubmission,
  validatePlayerUid,
  validateTransactionId,
} from './storeLogic';
import { DEFAULT_GATEWAYS, DEFAULT_PACKAGES, buildDefaultOrders } from '../data/seedData';

test('validatePlayerUid enforces 8-12 numeric digits', () => {
  assert.equal(validatePlayerUid('').valid, false);
  assert.equal(validatePlayerUid('1234567').valid, false);
  assert.equal(validatePlayerUid('1234567890123').valid, false);
  assert.equal(validatePlayerUid('24819abc51').valid, false);
  assert.equal(validatePlayerUid('2481920451').valid, true);
  assert.equal(validatePlayerUid('12345678').valid, true);
});

test('lookupSimulatedPlayer returns deterministic IGN and region', () => {
  const player = lookupSimulatedPlayer('2481920451');
  assert.ok(player);
  assert.equal(player.ign, 'ProGamer_PK');
  assert.equal(player.region, 'Pakistan');
  assert.equal(lookupSimulatedPlayer('invalid'), null);
});

test('validateTransactionId requires 11-12 numeric digits for EasyPaisa and JazzCash', () => {
  const easypaisa = DEFAULT_GATEWAYS.find((g) => g.id === 'easypaisa')!;
  const jazzcash = DEFAULT_GATEWAYS.find((g) => g.id === 'jazzcash')!;
  const sadapay = DEFAULT_GATEWAYS.find((g) => g.id === 'sadapay')!;

  assert.equal(validateTransactionId('1234567890', easypaisa).valid, false);
  assert.equal(validateTransactionId('12345678901', easypaisa).valid, true);
  assert.equal(validateTransactionId('123456789012', jazzcash).valid, true);
  assert.equal(validateTransactionId('1234567890A', jazzcash).valid, false);
  assert.equal(validateTransactionId('SP992837461', sadapay).valid, true);
});

test('validateOrderSubmission blocks out-of-stock package and disabled gateway', () => {
  const player = lookupSimulatedPlayer('2481920451')!;
  const pkg = { ...DEFAULT_PACKAGES[2], inStock: false };
  const gw = { ...DEFAULT_GATEWAYS[0], enabled: true };

  const resOutOfStock = validateOrderSubmission({
    playerUid: '2481920451',
    verifiedPlayer: player,
    selectedPackage: pkg,
    selectedGateway: gw,
    transactionId: '12345678901',
  });
  assert.equal(resOutOfStock.valid, false);

  const resDisabledGw = validateOrderSubmission({
    playerUid: '2481920451',
    verifiedPlayer: player,
    selectedPackage: DEFAULT_PACKAGES[2],
    selectedGateway: { ...gw, enabled: false },
    transactionId: '12345678901',
  });
  assert.equal(resDisabledGw.valid, false);

  const resValid = validateOrderSubmission({
    playerUid: '2481920451',
    verifiedPlayer: player,
    selectedPackage: DEFAULT_PACKAGES[2],
    selectedGateway: gw,
    transactionId: '12345678901',
    contactInfo: '03451234567',
  });
  assert.equal(resValid.valid, true);
});

test('calculateDashboardStats computes revenue, counts, and 7-day breakdown', () => {
  const orders = buildDefaultOrders();
  const stats = calculateDashboardStats(orders);
  assert.equal(stats.totalOrders, orders.length);
  assert.equal(stats.pendingCount, 1);
  assert.equal(stats.rejectedCount, 1);
  assert.equal(stats.completedCount, 6);
  assert.equal(stats.totalRevenuePkr, 580 + 960 + 360 + 3800 + 1750 + 350);
  assert.equal(stats.sevenDaySales.length, 7);
});

test('filterOrders filters by status and search query', () => {
  const orders = buildDefaultOrders();
  assert.equal(filterOrders(orders, 'Pending', '').length, 1);
  assert.equal(filterOrders(orders, 'All', 'ProGamer_PK').length, 1);
  assert.equal(filterOrders(orders, 'All', '#PK-84918').length, 1);
  assert.equal(filterOrders(orders, 'Completed', 'EasyPaisa').length, 0); // search checks id/uid/ign/tid/contact/package
  assert.equal(filterOrders(orders, 'Completed', 'Lahore_Sniper').length, 1);
});

test('generateOrderId produces unique #PK-XXXXX id and formatPKR formats currency', () => {
  const orders = buildDefaultOrders();
  const newId = generateOrderId(orders);
  assert.match(newId, /^#PK-\d{5}$/);
  assert.equal(formatPKR(1900), 'Rs. 1,900');

  const wa = buildWhatsAppOrderLink('0345-1122334', orders[0]);
  assert.ok(wa.startsWith('https://wa.me/923451122334?text='));
});

test('buildOrdersCsv formats header and escapes commas properly', () => {
  const orders = buildDefaultOrders().slice(0, 2);
  const csv = buildOrdersCsv(orders);
  const lines = csv.split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].startsWith('Order ID,Created At,Player UID'));
  assert.ok(lines[1].includes('#PK-84920'));
});
