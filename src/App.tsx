import { useEffect, useMemo, useState } from 'react';
import { AdminPanel } from './components/admin/AdminPanel';
import { AdminPinModal } from './components/AdminPinModal';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSlider } from './components/HeroSlider';
import { MaintenanceOverlay } from './components/MaintenanceOverlay';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { ReceiptModal } from './components/ReceiptModal';
import { Step1PlayerInfo } from './components/Step1PlayerInfo';
import { Step2Packages } from './components/Step2Packages';
import { Step3Payment } from './components/Step3Payment';
import { Step4Checkout } from './components/Step4Checkout';
import { StepProgressBar } from './components/StepProgressBar';
import { StoreTrustBar } from './components/StoreTrustBar';
import type {
  HeroSlide,
  Order,
  OrderStatus,
  PackageCategory,
  PaymentGateway,
  PlayerLookupResult,
  StoreSettings,
  StoreState,
  TopUpPackage,
} from './types/store';
import {
  STORAGE_KEY,
  loadStoreState,
  resetStoreState,
  saveStoreState,
} from './utils/storage';
import {
  formatPackageDiamonds,
  generateOrderId,
  lookupSimulatedPlayer,
  validateOrderSubmission,
  validatePlayerUid,
  validateTransactionId,
} from './utils/storeLogic';

const RECENT_UIDS_KEY = 'ff_recent_uids_v1';

function loadRecentPlayers(): Array<{ uid: string; ign: string }> {
  try {
    const raw = window.localStorage.getItem(RECENT_UIDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [store, setStore] = useState<StoreState>(() => loadStoreState());

  // Checkout state
  const [playerUid, setPlayerUid] = useState('');
  const [verifiedPlayer, setVerifiedPlayer] =
    useState<PlayerLookupResult | null>(null);
  const [recentPlayers, setRecentPlayers] = useState<
    Array<{ uid: string; ign: string }>
  >(() => loadRecentPlayers());
  const [isVerifyingUid, setIsVerifyingUid] = useState(false);
  const [uidError, setUidError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] =
    useState<PackageCategory>('Diamonds');
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(
    () =>
      store.packages.find((p) => p.id === 'pkg-310' && p.inStock)?.id ??
      store.packages.find((p) => p.inStock)?.id ??
      null,
  );
  const [selectedGatewayId, setSelectedGatewayId] = useState<string | null>(
    () => store.gateways.find((g) => g.enabled)?.id ?? null,
  );
  const [transactionId, setTransactionId] = useState('');
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<
    string | undefined
  >(undefined);
  const [contactInfo, setContactInfo] = useState('');
  const [submitErrors, setSubmitErrors] = useState<string[]>([]);

  // Modals & Admin navigation
  const [activeReceiptOrderId, setActiveReceiptOrderId] = useState<
    string | null
  >(null);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [trackerInitialQuery, setTrackerInitialQuery] = useState('');
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>(
    'storefront',
  );

  // Persist every store update to localStorage
  useEffect(() => {
    saveStoreState(store);
  }, [store]);

  // Cross-tab synchronization
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setStore(loadStoreState());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const selectedPackage = useMemo(
    () =>
      store.packages.find(
        (p) => p.id === selectedPackageId && p.inStock,
      ) ?? null,
    [store.packages, selectedPackageId],
  );

  const selectedGateway = useMemo(
    () =>
      store.gateways.find(
        (g) => g.id === selectedGatewayId && g.enabled,
      ) ??
      store.gateways.find((g) => g.enabled) ??
      null,
    [store.gateways, selectedGatewayId],
  );

  const activeReceiptOrder = useMemo(
    () => store.orders.find((o) => o.id === activeReceiptOrderId) ?? null,
    [store.orders, activeReceiptOrderId],
  );

  // Handlers: Step 1
  const handleChangeUid = (nextUid: string) => {
    setPlayerUid(nextUid);
    setUidError(null);
    setSubmitErrors([]);
    if (verifiedPlayer && verifiedPlayer.uid !== nextUid.trim()) {
      setVerifiedPlayer(null);
    }
  };

  const handleVerifyUid = (overrideUid?: string) => {
    const targetUid = overrideUid ?? playerUid;
    const check = validatePlayerUid(targetUid);
    if (!check.valid) {
      setUidError(check.error ?? 'Invalid Player UID.');
      setVerifiedPlayer(null);
      return;
    }
    setUidError(null);
    setIsVerifyingUid(true);
    window.setTimeout(() => {
      const result = lookupSimulatedPlayer(targetUid);
      setVerifiedPlayer(result);
      setIsVerifyingUid(false);
      setSubmitErrors([]);
      if (result) {
        setRecentPlayers((prev) => {
          const next = [
            { uid: result.uid, ign: result.ign },
            ...prev.filter((p) => p.uid !== result.uid),
          ].slice(0, 3);
          try {
            window.localStorage.setItem(RECENT_UIDS_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage failure
          }
          return next;
        });
      }
    }, 200);
  };

  // Handlers: Hero CTA
  const handleHeroCategoryCta = (category: PackageCategory) => {
    setActiveCategory(category);
    const firstInCategory = store.packages.find(
      (p) => p.category === category && p.inStock,
    );
    if (firstInCategory) {
      setSelectedPackageId(firstInCategory.id);
    }
    const step2El = document.getElementById('step-2');
    step2El?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Handlers: Checkout Submission
  const handleSubmitOrder = () => {
    const validation = validateOrderSubmission({
      playerUid,
      verifiedPlayer,
      selectedPackage,
      selectedGateway,
      transactionId,
      contactInfo,
    });

    if (!validation.valid) {
      setSubmitErrors(validation.errors);
      const step4El = document.getElementById('step-4');
      step4El?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!verifiedPlayer || !selectedPackage || !selectedGateway) return;

    const nowIso = new Date().toISOString();
    const newOrder: Order = {
      id: generateOrderId(store.orders),
      createdAt: nowIso,
      updatedAt: nowIso,
      playerUid: verifiedPlayer.uid,
      playerIgn: verifiedPlayer.ign,
      playerRegion: verifiedPlayer.region,
      packageId: selectedPackage.id,
      packageTitle: selectedPackage.title,
      diamondsSummary: formatPackageDiamonds(selectedPackage),
      amountPkr: selectedPackage.pricePkr,
      gatewayId: selectedGateway.id,
      gatewayName: selectedGateway.name,
      transactionId: transactionId.trim(),
      screenshotDataUrl,
      contactInfo: contactInfo.trim() || undefined,
      status: 'Pending',
      adminRemarks: 'Awaiting payment TID verification',
    };

    setStore((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
    }));

    setSubmitErrors([]);
    setTransactionId('');
    setScreenshotDataUrl(undefined);
    setActiveReceiptOrderId(newOrder.id);
  };

  // Handlers: Admin mutations
  const handleUpdateOrderStatus = (
    orderId: string,
    status: OrderStatus,
    remarks: string,
  ) => {
    setStore((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status,
              adminRemarks: remarks,
              updatedAt: new Date().toISOString(),
            }
          : order,
      ),
    }));
  };

  const handleUpdatePackage = (updatedPkg: TopUpPackage) => {
    setStore((prev) => ({
      ...prev,
      packages: prev.packages.map((p) =>
        p.id === updatedPkg.id ? updatedPkg : p,
      ),
    }));
  };

  const handleAddPackage = (newPkg: Omit<TopUpPackage, 'id'>) => {
    const id = `pkg-${Date.now()}`;
    setStore((prev) => ({
      ...prev,
      packages: [...prev.packages, { ...newPkg, id }],
    }));
  };

  const handleDeletePackage = (id: string) => {
    setStore((prev) => ({
      ...prev,
      packages: prev.packages.filter((p) => p.id !== id),
    }));
  };

  const handleUpdateGateway = (updatedGw: PaymentGateway) => {
    setStore((prev) => ({
      ...prev,
      gateways: prev.gateways.map((g) =>
        g.id === updatedGw.id ? updatedGw : g,
      ),
    }));
  };

  const handleUpdateSettings = (nextSettings: StoreSettings) => {
    setStore((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
  };

  const handleUpdateSlides = (nextSlides: HeroSlide[]) => {
    setStore((prev) => ({
      ...prev,
      slides: nextSlides,
    }));
  };

  const handleResetDemoData = () => {
    const reset = resetStoreState();
    setStore(reset);
    setSelectedPackageId(
      reset.packages.find((p) => p.id === 'pkg-310')?.id ?? null,
    );
    setSelectedGatewayId(reset.gateways.find((g) => g.enabled)?.id ?? null);
  };

  const openAdminAccess = () => {
    if (isAdminAuthenticated) {
      setViewMode('admin');
    } else {
      setShowAdminPinModal(true);
    }
  };

  // Admin View
  if (viewMode === 'admin' && isAdminAuthenticated) {
    return (
      <AdminPanel
        store={store}
        onExitToStore={() => setViewMode('storefront')}
        onLogout={() => {
          setIsAdminAuthenticated(false);
          setViewMode('storefront');
        }}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onUpdatePackage={handleUpdatePackage}
        onAddPackage={handleAddPackage}
        onDeletePackage={handleDeletePackage}
        onUpdateGateway={handleUpdateGateway}
        onUpdateSettings={handleUpdateSettings}
        onUpdateSlides={handleUpdateSlides}
        onResetDemoData={handleResetDemoData}
      />
    );
  }

  const isUidVerified =
    verifiedPlayer !== null && verifiedPlayer.uid === playerUid.trim();
  const isTidValid = selectedGateway
    ? validateTransactionId(transactionId, selectedGateway).valid
    : false;

  // Customer Storefront View
  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col">
      <Header
        brandName={store.settings.brandName}
        whatsappNumber={store.settings.whatsappSupportNumber}
        onOpenTracker={() => {
          setTrackerInitialQuery('');
          setTrackerOpen(true);
        }}
        onResetScroll={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <main className="flex-1">
        <HeroSlider
          slides={store.slides}
          settings={store.settings}
          onSelectCategoryCta={handleHeroCategoryCta}
        />

        <StoreTrustBar orders={store.orders} />

        <StepProgressBar
          uidVerified={isUidVerified}
          packageSelected={Boolean(selectedPackage)}
          tidValid={isTidValid}
        />

        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Steps 1, 2, 3 */}
            <div className="lg:col-span-8 space-y-6">
              <Step1PlayerInfo
                uid={playerUid}
                verifiedPlayer={verifiedPlayer}
                recentPlayers={recentPlayers}
                onChangeUid={handleChangeUid}
                onVerifyUid={handleVerifyUid}
                isVerifying={isVerifyingUid}
                uidError={uidError}
              />

              <Step2Packages
                packages={store.packages}
                activeCategory={activeCategory}
                selectedPackageId={selectedPackage?.id ?? null}
                onSelectCategory={setActiveCategory}
                onSelectPackage={(pkg) => {
                  setSelectedPackageId(pkg.id);
                  setSubmitErrors([]);
                }}
              />

              <Step3Payment
                gateways={store.gateways}
                selectedGatewayId={selectedGateway?.id ?? null}
                selectedPackage={selectedPackage}
                transactionId={transactionId}
                screenshotDataUrl={screenshotDataUrl}
                onSelectGateway={(gw) => {
                  setSelectedGatewayId(gw.id);
                  setSubmitErrors([]);
                }}
                onChangeTransactionId={(tid) => {
                  setTransactionId(tid);
                  setSubmitErrors([]);
                }}
                onChangeScreenshot={setScreenshotDataUrl}
              />
            </div>

            {/* Right 4 Cols: Step 4 Sticky Summary & Checkout */}
            <div className="lg:col-span-4">
              <Step4Checkout
                playerUid={playerUid}
                verifiedPlayer={verifiedPlayer}
                selectedPackage={selectedPackage}
                selectedGateway={selectedGateway}
                transactionId={transactionId}
                contactInfo={contactInfo}
                onChangeContactInfo={setContactInfo}
                onSubmitOrder={handleSubmitOrder}
                submitErrors={submitErrors}
              />
            </div>
          </div>
        </div>

        <FaqSection />
      </main>

      <Footer
        brandName={store.settings.brandName}
        whatsappNumber={store.settings.whatsappSupportNumber}
        onOpenAdminLogin={openAdminAccess}
        onOpenTracker={() => {
          setTrackerInitialQuery('');
          setTrackerOpen(true);
        }}
      />

      {store.settings.maintenanceMode && (
        <MaintenanceOverlay
          brandName={store.settings.brandName}
          whatsappNumber={store.settings.whatsappSupportNumber}
          onOpenAdminLogin={openAdminAccess}
        />
      )}

      {activeReceiptOrder && (
        <ReceiptModal
          order={activeReceiptOrder}
          brandName={store.settings.brandName}
          onClose={() => setActiveReceiptOrderId(null)}
          onOpenTracker={(orderId) => {
            setActiveReceiptOrderId(null);
            setTrackerInitialQuery(orderId);
            setTrackerOpen(true);
          }}
        />
      )}

      {trackerOpen && (
        <OrderTrackerModal
          orders={store.orders}
          initialQuery={trackerInitialQuery}
          onClose={() => setTrackerOpen(false)}
          onViewReceipt={(order) => {
            setTrackerOpen(false);
            setActiveReceiptOrderId(order.id);
          }}
        />
      )}

      {showAdminPinModal && (
        <AdminPinModal
          expectedPin={store.settings.adminPin}
          onSuccess={() => {
            setIsAdminAuthenticated(true);
            setShowAdminPinModal(false);
            setViewMode('admin');
          }}
          onClose={() => setShowAdminPinModal(false)}
        />
      )}
      <OfflineIndicator />
    </div>
  );
}
