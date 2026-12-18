import QRCode from 'qrcode';
import { findCatalogProductById } from '../data/discoverCatalog.js';

/**
 * Ultra-Compact Stateless Order QR Encoder/Decoder (`#o=...`).
 *
 * WHY ULTRA-COMPACT:
 * - Long Burmese UTF-8 JSON URLs create dense 65x65 QR codes that blur on small
 *   screens or after Facebook/Viber photo compression.
 * - Encoding short ASCII catalog IDs + 1-letter pickup codes (`m`/`a`/`e`) shrinks
 *   the URL from ~310 chars down to ~65-95 chars -> large, chunky Version 4 QR
 *   squares that scan instantly even on low-end Android cameras.
 */

const PICKUP_CODE_MAP = {
  flexible: { code: 'f', my: 'ချိန်းပြီး ယူလို့ရတယ်', en: 'Arrange when ordering' },
  morning: { code: 'm', my: 'မနက် ၇–၁၀ နာရီ', en: 'Morning 7–10 AM' },
  afternoon: { code: 'a', my: 'နေ့လယ် ၁–၄ နာရီ', en: 'Afternoon 1–4 PM' },
  evening: { code: 'e', my: 'ညနေ ၅–၇ နာရီ', en: 'Evening 5–7 PM' },
};

function pickupIdToCode(pickupId, pickupWindowMy = '') {
  if (pickupId === 'custom') {
    const clean = (pickupWindowMy || '').trim().slice(0, 36);
    return clean ? `~${toBase64Url(clean)}` : 'f';
  }
  if (PICKUP_CODE_MAP[pickupId]) return PICKUP_CODE_MAP[pickupId].code;
  if (pickupWindowMy.includes('ချိန်း') || /arrange|flexible/i.test(pickupWindowMy)) return 'f';
  if (pickupWindowMy.includes('မနက်') || /morning/i.test(pickupWindowMy)) return 'm';
  if (pickupWindowMy.includes('နေ့လယ်') || /afternoon/i.test(pickupWindowMy)) return 'a';
  if (pickupWindowMy.includes('ညနေ') || /evening/i.test(pickupWindowMy)) return 'e';
  const clean = (pickupWindowMy || '').trim().slice(0, 36);
  return clean ? `~${toBase64Url(clean)}` : 'f';
}

function pickupCodeToLabel(code, lang = 'my') {
  if (code && code.startsWith('~') && code.length > 1) {
    try {
      const decoded = fromBase64Url(code.slice(1)).trim();
      if (decoded) return decoded;
    } catch {
      // Fall back to flexible label below
    }
  }
  const entry =
    Object.values(PICKUP_CODE_MAP).find((v) => v.code === code) ||
    PICKUP_CODE_MAP.flexible;
  return lang === 'en' ? entry.en : entry.my;
}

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
  productId = '',
  nameMy = '',
  nameEn = '',
  unitGuideMy = '',
  priceMmk = 3000,
  pickupId = 'flexible',
  pickupWindowMy = '',
  sellerName = '',
  contactPhone = '',
}) {
  const price = Math.max(500, Math.round(Number(priceMmk) || 3000));
  const wCode = pickupIdToCode(pickupId, pickupWindowMy);
  const seller = (sellerName || '').trim().slice(0, 20);
  const phoneAscii = (contactPhone || '').replace(/[၀-၉]/g, (d) =>
    String(d.charCodeAt(0) - 0x1040)
  );
  const phone = phoneAscii.replace(/[^\d+]/g, '').slice(0, 15);
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://lat-kan-ai.vercel.app/';

  // Ultra-short ASCII hash when product exists in catalog (and name wasn't heavily customized)
  const catalogMatch = findCatalogProductById(productId);
  const cleanName = (nameMy || nameEn || '').trim();
  const isCatalogName =
    catalogMatch &&
    (!cleanName || cleanName === catalogMatch.nameMy || cleanName === catalogMatch.nameEn);

  if (isCatalogName) {
    // Format: #o=id.price.w[.phone][.b64seller]  (~65 chars total!)
    const parts = [catalogMatch.id, String(price), wCode];
    if (phone || seller) {
      parts.push(phone);
      if (seller) parts.push(toBase64Url(seller));
    }
    return `${base}#o=${parts.join('.')}`;
  }

  // Compact custom format for voice/AI products
  const compact = [
    cleanName.slice(0, 40) || 'အိမ်လုပ်ထုတ်ကုန်',
    (unitGuideMy || '၁ ထုပ်').slice(0, 22),
    String(price),
    wCode,
    phone,
    seller,
  ].join('|');

  return `${base}#oc=${toBase64Url(compact)}`;
}

export function parseOrderFromHash(hashString, lang = 'my') {
  if (!hashString) return null;

  // 1. Ultra-compact catalog QR format: #o=id.price.w[.phone][.b64seller]
  const shortMatch = hashString.match(/#o=([^&]+)/);
  if (shortMatch?.[1]) {
    try {
      const [id, priceStr, wCode, phone = '', b64Seller = ''] = shortMatch[1].split('.');
      const prod = findCatalogProductById(id);
      if (!prod) return null;
      const sellerName = b64Seller ? fromBase64Url(b64Seller) : '';
      return {
        productName: lang === 'en' ? prod.nameEn : prod.nameMy,
        productNameMy: prod.nameMy,
        productNameEn: prod.nameEn,
        unitGuide: lang === 'en' ? prod.unitGuideEn : prod.unitGuideMy,
        priceMmk: Math.max(500, Number(priceStr) || 3000),
        pickupWindow: pickupCodeToLabel(wCode, lang),
        sellerName,
        contactPhone: phone,
      };
    } catch {
      return null;
    }
  }

  // 2. Compact custom QR format: #oc=base64url(name|unit|price|w|phone|seller)
  const customMatch = hashString.match(/#oc=([A-Za-z0-9_-]+)/);
  if (customMatch?.[1]) {
    try {
      const [name, unit, priceStr, wCode, phone = '', seller = ''] = fromBase64Url(
        customMatch[1]
      ).split('|');
      if (!name) return null;
      return {
        productName: name,
        unitGuide: unit || '၁ ထုပ်',
        priceMmk: Math.max(500, Number(priceStr) || 3000),
        pickupWindow: pickupCodeToLabel(wCode, lang),
        sellerName: seller,
        contactPhone: phone,
      };
    } catch {
      return null;
    }
  }

  // 3. Backwards-compatible legacy format: #order=...
  const legacyMatch = hashString.match(/order=([A-Za-z0-9_-]+)/);
  if (legacyMatch?.[1]) {
    try {
      const parsed = JSON.parse(fromBase64Url(legacyMatch[1]));
      if (!parsed?.n) return null;
      return {
        productName: String(parsed.n),
        unitGuide: String(parsed.u || '၁ ထုပ်'),
        priceMmk: Math.max(500, Number(parsed.p) || 3000),
        pickupWindow: String(parsed.w || 'ညနေ ၅–၇ နာရီ'),
        sellerName: String(parsed.s || ''),
        contactPhone: String(parsed.c || ''),
      };
    } catch {
      return null;
    }
  }

  return null;
}

export async function generateOrderQrDataUrl(orderUrl) {
  return QRCode.toDataURL(orderUrl, {
    width: 640,
    margin: 3,
    errorCorrectionLevel: 'L',
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });
}
