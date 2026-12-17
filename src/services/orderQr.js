import QRCode from 'qrcode';

/**
 * Stateless Order QR Payload Encoder/Decoder (`#order=...`).
 *
 * WHY STATELESS:
 * - Zero backend database required ($0 hosting cost, works offline to generate).
 * - Scanning the QR on any phone camera opens the live website directly to
 *   a pre-filled Buyer Quick-Order Card with product, unit, price, and pickup window.
 */

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded) {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildOrderShareUrl({
  nameMy,
  nameEn,
  unitGuideMy,
  priceMmk,
  pickupWindowMy,
  sellerName = '',
  contactPhone = '',
}) {
  const payload = {
    n: (nameMy || nameEn || 'အိမ်လုပ်ထုတ်ကုန်').slice(0, 60),
    u: (unitGuideMy || '၁ ထုပ်').slice(0, 32),
    p: Math.max(500, Math.round(Number(priceMmk) || 3000)),
    w: (pickupWindowMy || 'ညနေ ၅–၇').slice(0, 30),
    s: (sellerName || '').trim().slice(0, 30),
    c: (contactPhone || '').replace(/[^\d+ -]/g, '').trim().slice(0, 20),
  };

  const encoded = toBase64Url(JSON.stringify(payload));
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://lat-kan-ai.vercel.app/';

  return `${base}#order=${encoded}`;
}

export function parseOrderFromHash(hashString) {
  if (!hashString || !hashString.includes('order=')) return null;
  try {
    const match = hashString.match(/order=([A-Za-z0-9_-]+)/);
    if (!match?.[1]) return null;
    const raw = fromBase64Url(match[1]);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.n) return null;

    return {
      productName: String(parsed.n),
      unitGuide: String(parsed.u || '၁ ထုပ်'),
      priceMmk: Math.max(500, Number(parsed.p) || 3000),
      pickupWindow: String(parsed.w || 'ညနေ ၅–၇'),
      sellerName: String(parsed.s || ''),
      contactPhone: String(parsed.c || ''),
    };
  } catch {
    return null;
  }
}

export async function generateOrderQrDataUrl(orderUrl) {
  return QRCode.toDataURL(orderUrl, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#62183A',
      light: '#FFFFFF',
    },
  });
}
