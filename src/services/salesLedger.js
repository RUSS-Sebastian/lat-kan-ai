/**
 * Private Sales Ledger Persistence & 4-Digit PIN Security Service.
 *
 * PRIVACY FOR SHARED FAMILY PHONES:
 * - Rural Myanmar women frequently share household Android phones (GSMA/LIRNEasia).
 * - Instead of storing a plaintext PIN or sending income data to a cloud server,
 *   we store a salted SHA-256 hash via Web Crypto API locally on-device.
 * - All sales rows remain strictly in localStorage on the user's phone.
 */

const PIN_STORAGE_KEY = 'latkan_ledger_pin_v1';
const RECOVERY_STORAGE_KEY = 'latkan_ledger_recovery_v1';
const LEDGER_STORAGE_KEY = 'latkan_sales_ledger_v1';

/**
 * Everyday visual symbols for the zero-typing 2-Picture Recovery Key.
 * Why pictures instead of typed security questions:
 * - Zero Burmese/English typing friction or Unicode spelling mismatches.
 * - Family members sharing a phone know birthdays/village names, but not her chosen 2-picture pair.
 */
export const RECOVERY_SYMBOLS = [
  { id: 'flower', labelMy: 'ပန်း', labelEn: 'Flower' },
  { id: 'sun', labelMy: 'နေ', labelEn: 'Sun' },
  { id: 'moon', labelMy: 'လ', labelEn: 'Moon' },
  { id: 'star', labelMy: 'ကြယ်', labelEn: 'Star' },
  { id: 'leaf', labelMy: 'သစ်ရွက်', labelEn: 'Leaf' },
  { id: 'tea', labelMy: 'လက်ဖက်ရည်', labelEn: 'Tea Cup' },
  { id: 'bird', labelMy: 'ငှက်', labelEn: 'Bird' },
  { id: 'fish', labelMy: 'ငါး', labelEn: 'Fish' },
  { id: 'heart', labelMy: 'အသည်း', labelEn: 'Heart' },
];

/**
 * Hashes a 4-digit PIN with a per-device salt using Web Crypto SHA-256.
 * Includes a deterministic fallback only if crypto.subtle is unavailable
 * (e.g., plain HTTP LAN preview on older mobile WebViews).
 */
async function sha256Hex(text) {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const bytes = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Safe fallback for non-HTTPS local LAN testing only
  let h1 = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h1 ^= text.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `fallback-${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function generateSalt() {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint8Array(12);
    window.crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return String(Date.now());
}

export function hasConfiguredPin() {
  try {
    const raw = window.localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed?.salt && parsed?.hash);
  } catch {
    return false;
  }
}

export async function setLedgerPin(pin4) {
  const clean = String(pin4 || '').replace(/\D/g, '');
  if (clean.length !== 4) {
    throw new Error('PIN must be exactly 4 digits');
  }
  const salt = generateSalt();
  const hash = await sha256Hex(`${salt}:${clean}`);
  window.localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify({ salt, hash }));
  return true;
}

export async function verifyLedgerPin(pin4) {
  try {
    const raw = window.localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return false;
    const { salt, hash } = JSON.parse(raw);
    if (!salt || !hash) return false;
    const candidate = await sha256Hex(`${salt}:${String(pin4 || '').replace(/\D/g, '')}`);
    return candidate === hash;
  } catch {
    return false;
  }
}

const VALID_RECOVERY_IDS = new Set(RECOVERY_SYMBOLS.map((item) => item.id));

function normalizeRecoveryPair(symbolIds) {
  if (!Array.isArray(symbolIds) || symbolIds.length !== 2) return null;
  const [first, second] = symbolIds.map((id) => String(id || '').trim());
  if (!VALID_RECOVERY_IDS.has(first) || !VALID_RECOVERY_IDS.has(second) || first === second) {
    return null;
  }
  return `${first}>${second}`;
}

export function hasRecoveryKey() {
  try {
    const raw = window.localStorage.getItem(RECOVERY_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed?.salt && parsed?.hash);
  } catch {
    return false;
  }
}

export async function setRecoveryKey(symbolIds) {
  const normalized = normalizeRecoveryPair(symbolIds);
  if (!normalized) {
    throw new Error('Recovery key must be 2 distinct symbols');
  }
  const salt = generateSalt();
  const hash = await sha256Hex(`${salt}:${normalized}`);
  window.localStorage.setItem(RECOVERY_STORAGE_KEY, JSON.stringify({ salt, hash }));
  return true;
}

export async function verifyRecoveryKey(symbolIds) {
  try {
    const normalized = normalizeRecoveryPair(symbolIds);
    if (!normalized) return false;
    const raw = window.localStorage.getItem(RECOVERY_STORAGE_KEY);
    if (!raw) return false;
    const { salt, hash } = JSON.parse(raw);
    if (!salt || !hash) return false;
    const candidate = await sha256Hex(`${salt}:${normalized}`);
    return candidate === hash;
  } catch {
    return false;
  }
}

export function resetPinAndLedger() {
  try {
    window.localStorage.removeItem(PIN_STORAGE_KEY);
    window.localStorage.removeItem(RECOVERY_STORAGE_KEY);
    window.localStorage.removeItem(LEDGER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSalesEntries() {
  try {
    const raw = window.localStorage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSalesEntries(entries) {
  try {
    window.localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

export function createSaleEntry({
  productName,
  qty = 1,
  unitPrice = 3000,
  unitCost = 0,
  isDemo = false,
}) {
  const safeQty = Math.max(1, Math.round(Number(qty) || 1));
  const safePrice = Math.max(100, Math.round(Number(unitPrice) || 0));
  const safeCost = Math.max(0, Math.round(Number(unitCost) || 0));
  const totalMmk = safeQty * safePrice;
  const profitMmk = safeCost > 0 ? safeQty * (safePrice - safeCost) : null;

  return {
    id: `sale-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    productName: String(productName || 'အိမ်လုပ်ထုတ်ကုန်').trim().slice(0, 60),
    qty: safeQty,
    unitPrice: safePrice,
    unitCost: safeCost,
    totalMmk,
    profitMmk,
    createdAt: new Date().toISOString(),
    isDemo: Boolean(isDemo),
  };
}

/**
 * Strictly synthetic demo entries for safe stage demonstrations (AGENTS.md compliant).
 */
export function buildSyntheticDemoSales() {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  return [
    {
      ...createSaleEntry({
        productName: 'အိမ်လုပ် မြေပဲယို',
        qty: 3,
        unitPrice: 3000,
        unitCost: 2000,
        isDemo: true,
      }),
      id: 'demo-sale-1',
      createdAt: new Date(now).toISOString(),
    },
    {
      ...createSaleEntry({
        productName: 'ဆားနှမ်းထောင်းမွှေး',
        qty: 2,
        unitPrice: 2500,
        unitCost: 1500,
        isDemo: true,
      }),
      id: 'demo-sale-2',
      createdAt: new Date(now - oneDay).toISOString(),
    },
    {
      ...createSaleEntry({
        productName: 'ဝါးနှီး ဗန်းသေး',
        qty: 1,
        unitPrice: 4500,
        unitCost: 0,
        isDemo: true,
      }),
      id: 'demo-sale-3',
      createdAt: new Date(now - oneDay * 2).toISOString(),
    },
  ];
}

export function summarizeLedger(entries) {
  const todayStr = new Date().toISOString().slice(0, 10);
  let todayTotal = 0;
  let allTimeTotal = 0;
  let knownProfit = 0;
  let hasProfitData = false;
  const byProduct = new Map();

  for (const row of entries) {
    const rev = Number(row.totalMmk) || 0;
    allTimeTotal += rev;
    if (String(row.createdAt || '').slice(0, 10) === todayStr) {
      todayTotal += rev;
    }
    if (typeof row.profitMmk === 'number') {
      knownProfit += row.profitMmk;
      hasProfitData = true;
    }
    const prev = byProduct.get(row.productName) || { name: row.productName, qty: 0, rev: 0 };
    prev.qty += Number(row.qty) || 1;
    prev.rev += rev;
    byProduct.set(row.productName, prev);
  }

  const ranked = [...byProduct.values()].sort((a, b) => b.rev - a.rev);

  return {
    todayTotal,
    allTimeTotal,
    knownProfit,
    hasProfitData,
    totalOrders: entries.length,
    topProduct: ranked[0] || null,
  };
}

export function computeOfflineRestockTip(entries, lang = 'my') {
  const isMy = lang === 'my';
  const stats = summarizeLedger(entries);
  if (!stats.topProduct) {
    return isMy
      ? 'ပထမဆုံး အရောင်း ၁ ခု စမှတ်လိုက်တာနဲ့ အရောင်းရဆုံး ပစ္စည်းကို တွက်ပြပေးပါမယ်။'
      : 'Record your first sale to see your top-selling product and restock tip.';
  }
  const { name, qty, rev } = stats.topProduct;
  return isMy
    ? `"${name}" ဟာ အရောင်းရဆုံးဖြစ်နေပါတယ် (${qty} ခု • ${rev.toLocaleString()} ကျပ်) — နောက်တစ်သုတ်အတွက် ကုန်ကြမ်းကြိုပြင်ထားပါနော်။`
    : `"${name}" is your top seller (${qty} sold • ${rev.toLocaleString()} MMK) — consider prepping ingredients early for your next batch.`;
}

export function buildLedgerSummaryText(entries, lang = 'my') {
  const isMy = lang === 'my';
  const stats = summarizeLedger(entries);
  const lines = [
    isMy ? 'လက်ကမ်း AI — ကိုယ်ပိုင်အရောင်းစာရင်း' : 'Lat-Kan AI — Private Sales Summary',
    isMy
      ? `ဒီနေ့ဝင်ငွေ: ${stats.todayTotal.toLocaleString()} ကျပ်`
      : `Today: ${stats.todayTotal.toLocaleString()} MMK`,
    isMy
      ? `စုစုပေါင်းဝင်ငွေ (${stats.totalOrders} ကြိမ်): ${stats.allTimeTotal.toLocaleString()} ကျပ်`
      : `Total (${stats.totalOrders} sales): ${stats.allTimeTotal.toLocaleString()} MMK`,
  ];
  if (stats.topProduct) {
    lines.push(
      isMy
        ? `အရောင်းရဆုံး: ${stats.topProduct.name} (${stats.topProduct.qty} ခု)`
        : `Top seller: ${stats.topProduct.name} (${stats.topProduct.qty} sold)`
    );
  }
  return lines.join('\n');
}

export function buildLedgerCsv(entries) {
  const header = 'Date,Product,Qty,UnitPrice_MMK,Total_MMK,UnitCost_MMK,Profit_MMK,Demo\n';
  const rows = entries.map((e) => {
    const safeName = `"${String(e.productName || '').replace(/"/g, '""')}"`;
    const date = String(e.createdAt || '').slice(0, 10);
    return [
      date,
      safeName,
      e.qty,
      e.unitPrice,
      e.totalMmk,
      e.unitCost || 0,
      typeof e.profitMmk === 'number' ? e.profitMmk : '',
      e.isDemo ? 'demo' : '',
    ].join(',');
  });
  return '\uFEFF' + header + rows.join('\n'); // UTF-8 BOM for Myanmar Excel compatibility
}
