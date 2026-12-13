import { createSeedState } from '../data/seedData';
import type { StoreState } from '../types/store';

export const STORAGE_KEY = 'ff_topup_pk_store_v1';

export function loadStoreState(): StoreState {
  const seed = createSeedState();
  if (typeof window === 'undefined') {
    return seed;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    const mergedSettings = parsed.settings
      ? { ...seed.settings, ...parsed.settings }
      : seed.settings;
    if (
      mergedSettings.whatsappSupportNumber === '923001234567' ||
      mergedSettings.whatsappSupportNumber === '03001234567'
    ) {
      mergedSettings.whatsappSupportNumber = seed.settings.whatsappSupportNumber;
    }
    return {
      packages: Array.isArray(parsed.packages) && parsed.packages.length > 0 ? parsed.packages : seed.packages,
      gateways: Array.isArray(parsed.gateways) && parsed.gateways.length > 0 ? parsed.gateways : seed.gateways,
      orders: Array.isArray(parsed.orders) ? parsed.orders : seed.orders,
      slides: Array.isArray(parsed.slides) && parsed.slides.length > 0 ? parsed.slides : seed.slides,
      settings: mergedSettings,
    };
  } catch {
    return seed;
  }
}

export function saveStoreState(state: StoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota safely if large screenshots are uploaded
    const compactOrders = state.orders.map((order, idx) =>
      idx > 5 ? { ...order, screenshotDataUrl: undefined } : order,
    );
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, orders: compactOrders }),
      );
    } catch {
      // Ignore unrecoverable quota error
    }
  }
}

export function resetStoreState(): StoreState {
  const seed = createSeedState();
  saveStoreState(seed);
  return seed;
}

export function compressImageFile(file: File, maxWidth = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
