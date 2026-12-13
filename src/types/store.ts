export type PackageCategory = 'Diamonds' | 'Memberships' | 'Level Up Pass';

export interface TopUpPackage {
  id: string;
  title: string;
  baseDiamonds: number;
  bonusDiamonds: number;
  pricePkr: number;
  category: PackageCategory;
  inStock: boolean;
  isHot: boolean;
  description?: string;
}

export type GatewayId = 'easypaisa' | 'jazzcash' | 'sadapay' | 'raast';

export interface PaymentGateway {
  id: GatewayId;
  name: string;
  subtitle: string;
  enabled: boolean;
  isPrimary: boolean;
  accentTheme: 'emerald' | 'crimson' | 'cyan' | 'amber';
  accountTitle: string;
  accountNumber: string;
  ibanOrBank?: string;
  instructions: string;
  tidLengthHint: string;
  strictNumericTid: boolean;
}

export type OrderStatus = 'Pending' | 'Completed' | 'Rejected';

export interface Order {
  id: string; // e.g. #PK-84920
  createdAt: string; // ISO string
  playerUid: string;
  playerIgn: string;
  playerRegion: string;
  packageId: string;
  packageTitle: string;
  diamondsSummary: string;
  amountPkr: number;
  gatewayId: GatewayId;
  gatewayName: string;
  transactionId: string;
  screenshotDataUrl?: string;
  contactInfo?: string;
  status: OrderStatus;
  adminRemarks?: string;
  updatedAt: string;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  headline: string;
  subtext: string;
  ctaLabel: string;
  targetCategory: PackageCategory;
  imageUrl: string;
}

export interface StoreSettings {
  brandName: string;
  maintenanceMode: boolean;
  tickerText: string;
  heroHeadline: string;
  heroPromoText: string;
  whatsappSupportNumber: string;
  adminPin: string;
}

export interface StoreState {
  packages: TopUpPackage[];
  gateways: PaymentGateway[];
  orders: Order[];
  slides: HeroSlide[];
  settings: StoreSettings;
}

export interface PlayerLookupResult {
  uid: string;
  ign: string;
  region: 'Pakistan' | 'Bangladesh' | 'Singapore';
  level: number;
}
