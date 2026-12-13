import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
} from 'lucide-react';
import type {
  HeroSlide,
  OrderStatus,
  PaymentGateway,
  StoreSettings,
  StoreState,
  TopUpPackage,
} from '../../types/store';
import { AdminOverview } from './AdminOverview';
import { AdminOrders } from './AdminOrders';
import { AdminPackages } from './AdminPackages';
import { AdminGateways } from './AdminGateways';
import { AdminSettings } from './AdminSettings';

type AdminTab = 'overview' | 'orders' | 'packages' | 'gateways' | 'settings';

interface AdminPanelProps {
  store: StoreState;
  onExitToStore: () => void;
  onLogout: () => void;
  onUpdateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    remarks: string,
  ) => void;
  onUpdatePackage: (pkg: TopUpPackage) => void;
  onAddPackage: (pkg: Omit<TopUpPackage, 'id'>) => void;
  onDeletePackage: (id: string) => void;
  onUpdateGateway: (gateway: PaymentGateway) => void;
  onUpdateSettings: (settings: StoreSettings) => void;
  onUpdateSlides: (slides: HeroSlide[]) => void;
  onResetDemoData: () => void;
}

export function AdminPanel({
  store,
  onExitToStore,
  onLogout,
  onUpdateOrderStatus,
  onUpdatePackage,
  onAddPackage,
  onDeletePackage,
  onUpdateGateway,
  onUpdateSettings,
  onUpdateSlides,
  onResetDemoData,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orderInitialFilter, setOrderInitialFilter] = useState<
    'All' | OrderStatus
  >('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2400);
  };

  const pendingCount = store.orders.filter((o) => o.status === 'Pending').length;

  const navItems: Array<{
    id: AdminTab;
    label: string;
    Icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Dashboard', Icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', Icon: ShoppingCart, badge: pendingCount },
    { id: 'packages', label: 'Packages', Icon: Package },
    { id: 'gateways', label: 'EasyPaisa & Gateways', Icon: CreditCard },
    { id: 'settings', label: 'Store Settings', Icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 h-14 bg-[#1E293B] border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display font-bold text-base sm:text-lg text-white truncate">
            {store.settings.brandName} Admin
          </span>
          {store.settings.maintenanceMode && (
            <span className="text-xs font-semibold text-red-400 whitespace-nowrap">
              · Maintenance ON
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExitToStore}
            className="min-h-[38px] px-3.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
            <span>View Storefront</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[38px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lock</span>
          </button>
        </div>
      </header>

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar / Mobile Tabs */}
        <aside className="lg:w-64 bg-[#1E293B]/60 border-b lg:border-b-0 lg:border-r border-slate-800 p-3 sm:p-4 shrink-0">
          <nav
            aria-label="Admin sections"
            className="flex lg:flex-col gap-1.5 overflow-x-auto"
          >
            {navItems.map(({ id, label, Icon, badge }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (id === 'orders') setOrderInitialFilter('All');
                    setActiveTab(id);
                  }}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  {typeof badge === 'number' && badge > 0 && (
                    <span
                      className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md tabular-nums ${
                        active
                          ? 'bg-black/25 text-white'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Admin Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl">
          {activeTab === 'overview' && (
            <AdminOverview
              orders={store.orders}
              onGoToPendingOrders={() => {
                setOrderInitialFilter('Pending');
                setActiveTab('orders');
              }}
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrders
              orders={store.orders}
              initialFilter={orderInitialFilter}
              onUpdateOrderStatus={(id, status, remarks) => {
                onUpdateOrderStatus(id, status, remarks);
                notify(`Order ${id} marked ${status}`);
              }}
            />
          )}

          {activeTab === 'packages' && (
            <AdminPackages
              packages={store.packages}
              onUpdatePackage={(pkg) => {
                onUpdatePackage(pkg);
                notify(`Updated "${pkg.title}"`);
              }}
              onAddPackage={(pkg) => {
                onAddPackage(pkg);
                notify(`Added "${pkg.title}"`);
              }}
              onDeletePackage={(id) => {
                onDeletePackage(id);
                notify('Package removed');
              }}
            />
          )}

          {activeTab === 'gateways' && (
            <AdminGateways
              gateways={store.gateways}
              onUpdateGateway={(gw) => {
                onUpdateGateway(gw);
                notify(`Saved ${gw.name} settings`);
              }}
            />
          )}

          {activeTab === 'settings' && (
            <AdminSettings
              settings={store.settings}
              slides={store.slides}
              onUpdateSettings={onUpdateSettings}
              onUpdateSlides={onUpdateSlides}
              onResetDemoData={() => {
                onResetDemoData();
                notify('Demo data restored');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}
