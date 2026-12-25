import type { CurrencyCode, Locale } from '../types/domain';

export const CURRENCIES: Array<{ code: CurrencyCode; label: string; symbol: string; decimals: number }> = [
  { code: 'COP', label: 'COP — Peso colombiano', symbol: 'COP', decimals: 0 },
  { code: 'CLP', label: 'CLP — Peso chileno', symbol: 'CLP', decimals: 0 },
  { code: 'MXN', label: 'MXN — Peso mexicano', symbol: 'MX$', decimals: 2 },
  { code: 'ARS', label: 'ARS — Peso argentino', symbol: 'ARS', decimals: 0 },
  { code: 'PEN', label: 'PEN — Sol peruano', symbol: 'S/', decimals: 2 },
  { code: 'BRL', label: 'BRL — Real brasileiro', symbol: 'R$', decimals: 2 },
  { code: 'UYU', label: 'UYU — Peso uruguayo', symbol: '$U', decimals: 0 },
  { code: 'USD', label: 'USD — US Dollar', symbol: 'US$', decimals: 2 },
  { code: 'EUR', label: 'EUR — Euro', symbol: '€', decimals: 2 },
];

export const COUNTRIES = [
  'Colombia',
  'Chile',
  'México',
  'Argentina',
  'Brasil',
  'España',
  'Perú',
  'Ecuador',
  'Uruguay',
  'Costa Rica',
  'Puerto Rico',
  'Panamá',
  'Bolivia',
  'Paraguay',
  'Portugal',
  'Estados Unidos',
  'Otro',
];

export function formatMoney(amount: number, currency: CurrencyCode = 'COP', locale: Locale = 'es'): string {
  const localeMap: Record<Locale, string> = {
    es: 'es-CO',
    pt: 'pt-BR',
    en: 'en-US',
  };
  const info = CURRENCIES.find((c) => c.code === currency);
  const decimals = info ? info.decimals : 0;
  try {
    return new Intl.NumberFormat(localeMap[locale], {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `${currency} ${Math.round(amount).toLocaleString()}`;
  }
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part = '';
  for (let i = 0; i < 6; i++) {
    part += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `BIC-${part}`;
}

export function cleanPhoneForWhatsApp(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = cleanPhoneForWhatsApp(phone);
  const encoded = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function compressImageToDataUrl(file: File, maxDim = 960, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', quality);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
