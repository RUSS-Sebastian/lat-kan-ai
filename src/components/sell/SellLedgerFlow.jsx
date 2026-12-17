import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Delete,
  Download,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  buildLedgerCsv,
  buildLedgerSummaryText,
  buildSyntheticDemoSales,
  computeOfflineRestockTip,
  createSaleEntry,
  hasConfiguredPin,
  loadSalesEntries,
  resetPinAndLedger,
  saveSalesEntries,
  setLedgerPin,
  summarizeLedger,
  verifyLedgerPin,
} from '../../services/salesLedger.js';
import { fetchLedgerInsight } from '../../services/aiClient.js';

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'];

/**
 * Stage 3 — 4-Digit PIN Private Sales Ledger (Shared-Phone Safe).
 *
 * WHY THIS MATTERS FOR RURAL MYANMAR WOMEN:
 * - Many women share one household Android phone. Locking income records behind
 *   a 4-digit PIN (hashed with salted SHA-256 via Web Crypto) protects her personal
 *   earnings privacy without needing accounts, passwords, or internet.
 */
export default function SellLedgerFlow({
  lang = 'my',
  isOnline = true,
  selectedProduct = null,
}) {
  const isMy = lang === 'my';

  const [pinExists, setPinExists] = useState(() => hasConfiguredPin());
  const [unlocked, setUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Unlocked ledger state
  const [sales, setSales] = useState(() => loadSalesEntries());
  const [showAddForm, setShowAddForm] = useState(false);
  const [saleName, setSaleName] = useState(
    selectedProduct ? (isMy ? selectedProduct.nameMy : selectedProduct.nameEn) : ''
  );
  const [saleQty, setSaleQty] = useState(1);
  const [salePrice, setSalePrice] = useState(
    selectedProduct?.savedPricing?.sellingPrice || 3000
  );
  const [saleUnitCost, setSaleUnitCost] = useState(
    selectedProduct?.savedPricing?.perUnitCost || 0
  );
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [tipText, setTipText] = useState('');
  const [tipSource, setTipSource] = useState('offline');

  // Sync default form values with active saved product
  useEffect(() => {
    if (selectedProduct) {
      setSaleName(isMy ? selectedProduct.nameMy : selectedProduct.nameEn);
      if (selectedProduct.savedPricing?.sellingPrice) {
        setSalePrice(selectedProduct.savedPricing.sellingPrice);
      }
      if (typeof selectedProduct.savedPricing?.perUnitCost === 'number') {
        setSaleUnitCost(selectedProduct.savedPricing.perUnitCost);
      }
    }
  }, [selectedProduct?.id, selectedProduct?.savedPricing?.sellingPrice, isMy]);

  useEffect(() => {
    saveSalesEntries(sales);
  }, [sales]);

  const stats = summarizeLedger(sales);

  // Refresh Top-Seller Restock Tip whenever unlocked sales change
  useEffect(() => {
    if (!unlocked) return;
    const offlineTip = computeOfflineRestockTip(sales, lang);
    setTipText(offlineTip);
    setTipSource('offline');

    if (!isOnline || !stats.topProduct) return;

    let cancelled = false;
    fetchLedgerInsight({
      lang,
      topProductName: stats.topProduct.name,
      topQty: stats.topProduct.qty,
      totalSales: stats.allTimeTotal,
      totalOrders: stats.totalOrders,
      fallbackTip: offlineTip,
      isOnline,
    }).then((res) => {
      if (!cancelled && res?.tip) {
        setTipText(res.tip);
        setTipSource(res.source || 'offline');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [unlocked, sales.length, stats.allTimeTotal, lang, isOnline]);

  const handleDigit = async (key) => {
    setPinError('');
    if (key === 'clear') {
      setPinEntry('');
      return;
    }
    if (key === 'back') {
      setPinEntry((p) => p.slice(0, -1));
      return;
    }
    if (pinEntry.length >= 4) return;

    const next = pinEntry + key;
    setPinEntry(next);

    if (next.length === 4) {
      if (!pinExists) {
        await setLedgerPin(next);
        setPinExists(true);
        setUnlocked(true);
        setPinEntry('');
      } else {
        const ok = await verifyLedgerPin(next);
        if (ok) {
          setUnlocked(true);
          setPinEntry('');
        } else {
          setPinError(
            isMy
              ? 'လျှို့ဝှက်နံပါတ် မှားနေပါတယ် — ထပ်စမ်းကြည့်ပါ'
              : 'Incorrect 4-digit PIN — please try again.'
          );
          setTimeout(() => setPinEntry(''), 300);
        }
      }
    }
  };

  const handleLockNow = () => {
    setUnlocked(false);
    setPinEntry('');
    setPinError('');
    setShowAddForm(false);
  };

  const handleResetAll = () => {
    resetPinAndLedger();
    setPinExists(false);
    setUnlocked(false);
    setSales([]);
    setPinEntry('');
    setPinError('');
    setConfirmReset(false);
  };

  const handleAddSale = (e) => {
    e.preventDefault();
    const cleanedName = saleName.trim();
    if (!cleanedName || Number(salePrice) <= 0) return;
    const entry = createSaleEntry({
      productName: cleanedName,
      qty: saleQty,
      unitPrice: salePrice,
      unitCost: saleUnitCost,
    });
    setSales((prev) => [entry, ...prev]);
    setSaleQty(1);
    setShowAddForm(false);
  };

  const handleLoadDemoSales = () => {
    setSales(buildSyntheticDemoSales());
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildLedgerSummaryText(sales, lang));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleExportCsv = () => {
    const csv = buildLedgerCsv(sales);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lat-kan-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // =========================================================================
  // LOCKED / FIRST-TIME PIN SETUP VIEW (Clean Numeric Keypad, Zero Clutter)
  // =========================================================================
  if (!unlocked) {
    return (
      <section className="animate-fade-up pt-1">
        <div className="rounded-3xl border border-[#EFE1D6] bg-white p-6 text-center shadow-[0_6px_24px_-8px_rgba(122,46,74,0.12)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7A2E4A] text-white shadow-sm">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-3 text-xl font-bold text-[#7A2E4A]">
            {pinExists
              ? isMy
                ? 'လျှို့ဝှက်နံပါတ် ၄ လုံး ထည့်ပါ'
                : 'Enter your 4-digit PIN'
              : isMy
                ? 'ကိုယ်ပိုင် လျှို့ဝှက်နံပါတ် ၄ လုံး သတ်မှတ်မယ်'
                : 'Set a 4-digit private PIN'}
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-[#7B5B67]">
            {pinExists
              ? isMy
                ? 'သင့်ကိုယ်ပိုင် အရောင်းစာရင်း ဖွင့်ရန် ဂဏန်း ၄ လုံး နှိပ်ပါ'
                : 'Unlock your private income record stored on this phone'
              : isMy
                ? 'မိသားစုဖုန်း အတူသုံးရင်လည်း သင့်ဝင်ငွေစာရင်းကို သင်တစ်ယောက်တည်း မြင်ရအောင်ပါ'
                : 'Protects your personal earnings privately on a shared family phone'}
          </p>

          {/* 4 PIN Dots */}
          <div className="mt-5 flex items-center justify-center gap-3.5" aria-live="polite">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`h-3.5 w-3.5 rounded-full border-2 transition-all ${
                  idx < pinEntry.length
                    ? 'scale-110 border-[#7A2E4A] bg-[#7A2E4A]'
                    : 'border-[#EFE1D6] bg-[#FFFDF5]'
                }`}
              />
            ))}
          </div>

          {pinError && (
            <p role="alert" className="mt-3 text-xs font-bold text-[#7A2E4A]">
              {pinError}
            </p>
          )}

          {/* Large Thumb-Friendly Numeric Keypad */}
          <div className="mx-auto mt-5 grid max-w-[260px] grid-cols-3 gap-2.5">
            {KEYPAD.map((key) => {
              if (key === 'clear') {
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleDigit('clear')}
                    className="flex h-13 items-center justify-center rounded-2xl bg-[#FFFDF5] text-xs font-bold text-[#7B5B67] ring-1 ring-[#EFE1D6] hover:text-[#7A2E4A]"
                  >
                    {isMy ? 'ဖျက်' : 'Clear'}
                  </button>
                );
              }
              if (key === 'back') {
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={isMy ? 'နောက်ပြန်ဖျက်' : 'Backspace'}
                    onClick={() => handleDigit('back')}
                    className="flex h-13 items-center justify-center rounded-2xl bg-[#FFFDF5] text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]"
                  >
                    <Delete className="h-4 w-4" />
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleDigit(key)}
                  className="flex h-13 items-center justify-center rounded-2xl border border-[#EFE1D6] bg-white text-lg font-extrabold text-[#3B1A26] shadow-sm transition hover:border-[#D76B7F] hover:bg-[#FFF7E6] active:scale-95"
                >
                  {key}
                </button>
              );
            })}
          </div>

          {/* Safe Reset Option if PIN Forgotten */}
          {pinExists && (
            <div className="mt-5">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs font-medium text-[#8C6B77] underline decoration-[#E4D1C3] underline-offset-4 hover:text-[#7A2E4A]"
                >
                  {isMy ? 'လျှို့ဝှက်နံပါတ် မေ့သွားရင် ပြန်စမယ်' : 'Forgot PIN? Reset'}
                </button>
              ) : (
                <div className="rounded-2xl bg-[#FFFDF5] p-3 text-xs text-[#7A2E4A] ring-1 ring-[#E7B14A]">
                  <p className="font-semibold">
                    {isMy
                      ? 'လျှို့ဝှက်နံပါတ်နှင့် ဤဖုန်းထဲက အရောင်းစာရင်းကို ဖျက်ပြီး ပြန်စမလား?'
                      : 'Reset PIN and clear local sales records on this phone?'}
                  </p>
                  <div className="mt-2 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg bg-white px-3 py-1.5 font-semibold text-[#7B5B67] ring-1 ring-[#EFE1D6]"
                    >
                      {isMy ? 'မလုပ်တော့ပါ' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="rounded-lg bg-[#7A2E4A] px-3 py-1.5 font-bold text-white"
                    >
                      {isMy ? 'ပြန်စမယ်' : 'Reset'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // UNLOCKED PRIVATE SALES LEDGER VIEW
  // =========================================================================
  return (
    <section className="animate-fade-up space-y-4 pt-1">
      {/* Top Bar with Instant 1-Tap Shared-Phone Lock */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold tracking-tight text-[#7A2E4A]">
          {isMy ? 'ကိုယ်ပိုင် အရောင်းစာရင်း' : 'Private Sales Ledger'}
        </h1>
        <button
          type="button"
          onClick={handleLockNow}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A2E4A] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#61223A]"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>{isMy ? 'လော့ခ်ချမယ်' : 'Lock Now'}</span>
        </button>
      </div>

      {/* Royal Plum Income Summary Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-[#7A2E4A] via-[#8C3857] to-[#61223A] p-5 text-white shadow-[0_12px_30px_-10px_rgba(122,46,74,0.4)]">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[#E7B14A]">
              {isMy ? 'ဒီနေ့ ဝင်ငွေ' : "Today's Income"}
            </p>
            <p className="mt-0.5 text-2xl font-extrabold">
              {stats.todayTotal.toLocaleString()}
              <span className="ml-1 text-xs font-semibold text-[#FFFDF5]/80">
                {isMy ? 'ကျပ်' : 'MMK'}
              </span>
            </p>
          </div>
          <div className="border-l border-white/15 pl-3">
            <p className="text-[11px] font-semibold text-[#E7B14A]">
              {isMy ? 'စုစုပေါင်း ဝင်ငွေ' : 'Total Income'}
            </p>
            <p className="mt-0.5 text-2xl font-extrabold">
              {stats.allTimeTotal.toLocaleString()}
              <span className="ml-1 text-xs font-semibold text-[#FFFDF5]/80">
                {isMy ? 'ကျပ်' : 'MMK'}
              </span>
            </p>
          </div>
        </div>
        {stats.hasProfitData && (
          <div className="mt-3 flex items-center gap-1.5 border-t border-white/15 pt-2.5 text-xs text-[#FFFDF5]/90">
            <ShieldCheck className="h-4 w-4 text-[#E7B14A]" />
            <span>
              {isMy ? 'ခန့်မှန်း အသားတင်အမြတ် - ' : 'Est. net profit: '}
              <strong>
                +{stats.knownProfit.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* 1-Tap Record New Sale Button or Clean Expandable Form */}
      {!showAddForm ? (
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D76B7F] text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.75)] transition hover:bg-[#BE566A] active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          <span>{isMy ? 'အရောင်းအသစ် မှတ်မယ်' : 'Record New Sale'}</span>
        </button>
      ) : (
        <form
          onSubmit={handleAddSale}
          className="animate-fade-up space-y-3 rounded-3xl border border-[#D76B7F]/50 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#7A2E4A]">
              {isMy ? 'အရောင်းအသစ် ထည့်မယ်' : 'Log a completed sale'}
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs font-semibold text-[#7B5B67] hover:text-[#7A2E4A]"
            >
              {isMy ? 'ပိတ်မယ်' : 'Cancel'}
            </button>
          </div>

          <div>
            <label htmlFor="sale-name" className="mb-1 block text-xs font-semibold text-[#7B5B67]">
              {isMy ? 'ရောင်းလိုက်သော ပစ္စည်းအမည်' : 'Product sold'}
            </label>
            <input
              id="sale-name"
              type="text"
              required
              maxLength={60}
              value={saleName}
              onChange={(e) => setSaleName(e.target.value)}
              placeholder={isMy ? 'ဥပမာ - အိမ်လုပ် မြေပဲယို' : 'e.g., Homemade Peanut Brittle'}
              className="h-10 w-full rounded-xl bg-[#FFFDF5] px-3 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <span className="mb-1 block text-xs font-semibold text-[#7B5B67]">
                {isMy ? 'အရေအတွက်' : 'Quantity'}
              </span>
              <div className="flex h-10 items-center justify-between rounded-xl bg-[#FFFDF5] px-2 ring-1 ring-[#EFE1D6]">
                <button
                  type="button"
                  onClick={() => setSaleQty((q) => Math.max(1, q - 1))}
                  className="p-1 text-[#7A2E4A]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-extrabold text-[#3B1A26]">{saleQty}</span>
                <button
                  type="button"
                  onClick={() => setSaleQty((q) => Math.min(99, q + 1))}
                  className="p-1 text-[#7A2E4A]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="sale-price" className="mb-1 block text-xs font-semibold text-[#7B5B67]">
                {isMy ? '၁ ခု ရောင်းဈေး (ကျပ်)' : 'Unit price (MMK)'}
              </label>
              <input
                id="sale-price"
                type="number"
                min={100}
                step={100}
                required
                value={salePrice}
                onChange={(e) => setSalePrice(Number(e.target.value))}
                className="h-10 w-full rounded-xl bg-[#FFFDF5] px-3 text-sm font-bold text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#FFF7E6] px-3.5 py-2.5 text-xs ring-1 ring-[#D76B7F]/35">
            <span className="font-semibold text-[#7A2E4A]">
              {isMy ? 'စုစုပေါင်း ကျသင့်ငွေ' : 'Total recorded'}
            </span>
            <span className="text-base font-extrabold text-[#7A2E4A]">
              {(saleQty * (Number(salePrice) || 0)).toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
            </span>
          </div>

          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center rounded-xl bg-[#D76B7F] text-sm font-bold text-white shadow-sm hover:bg-[#BE566A]"
          >
            {isMy ? 'စာရင်းသွင်းမယ်' : 'Save Sale'}
          </button>
        </form>
      )}

      {/* 1 Encouraging Top-Seller / Restock Tip */}
      {sales.length > 0 && tipText && (
        <div className="rounded-2xl border border-[#E7B14A]/40 bg-[#FFF7E6] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A2E4A]">
              <Sparkles className="h-3.5 w-3.5 text-[#D76B7F]" />
              {isMy ? 'နောက်တစ်သုတ် အကြံပြုချက်' : 'Restock Tip'}
            </span>
            <span className="text-[10px] font-semibold text-[#7B5B67]">
              {tipSource === 'ai'
                ? isMy
                  ? 'AI အကြံပြု'
                  : 'AI Live'
                : isMy
                  ? 'အလိုအလျောက်တွက်ချက်'
                  : 'Local Calc'}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#3B1A26]">{tipText}</p>
        </div>
      )}

      {/* Sales History List or Clean Empty State */}
      {sales.length === 0 ? (
        <div className="rounded-3xl border border-[#EFE1D6] bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-bold text-[#7A2E4A]">
            {isMy ? 'အရောင်းမှတ်တမ်း မရှိသေးပါ' : 'No sales recorded yet'}
          </p>
          <p className="mt-1 text-xs text-[#7B5B67]">
            {isMy
              ? 'အပေါ်က "အရောင်းအသစ် မှတ်မယ်" ကိုနှိပ်ပြီး နေ့စဉ်ဝင်ငွေ မှတ်နိုင်ပါတယ်။'
              : 'Tap "Record New Sale" above to track your private daily income.'}
          </p>
          <button
            type="button"
            onClick={handleLoadDemoSales}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#D76B7F]/45 bg-[#FFF7E6] px-3.5 py-2 text-xs font-bold text-[#7A2E4A] hover:border-[#D76B7F]"
          >
            <span>
              {isMy ? 'နမူနာအရောင်း ၃ ခု ထည့်စမ်းမယ်' : 'Load 3 sample sales'}
            </span>
            <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] text-[#D76B7F] ring-1 ring-[#D76B7F]/35">
              Demo
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {sales.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFE1D6] bg-white px-4 py-3 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-bold text-[#3B1A26]">
                    {row.productName}
                  </span>
                  {row.isDemo && (
                    <span className="shrink-0 rounded-full bg-[#FFFDF5] px-1.5 py-0.5 text-[9px] font-bold text-[#D76B7F] ring-1 ring-[#EFE1D6]">
                      Demo
                    </span>
                  )}
                </div>
                <span className="mt-0.5 block text-[11px] text-[#7B5B67]">
                  {row.qty} × {row.unitPrice.toLocaleString()} •{' '}
                  {String(row.createdAt || '').slice(0, 10)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-[#7A2E4A]">
                  {row.totalMmk.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
                </span>
                <button
                  type="button"
                  onClick={() => setSales((prev) => prev.filter((s) => s.id !== row.id))}
                  aria-label={isMy ? 'ဖျက်မယ်' : 'Delete entry'}
                  className="rounded-lg p-1.5 text-[#8C6B77] hover:bg-[#FFFDF5] hover:text-[#7A2E4A]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Copy Summary & Export CSV */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#EFE1D6] bg-white text-xs font-bold text-[#7A2E4A] shadow-sm hover:border-[#D76B7F]"
            >
              {copiedSummary ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>
                {copiedSummary
                  ? isMy
                    ? 'ကူးပြီးပါပြီ'
                    : 'Copied!'
                  : isMy
                    ? 'စာရင်းကူးမယ်'
                    : 'Copy Summary'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#EFE1D6] bg-white text-xs font-bold text-[#7A2E4A] shadow-sm hover:border-[#D76B7F]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isMy ? 'CSV သိမ်းမယ်' : 'Export CSV'}</span>
            </button>
          </div>
        </div>
      )}

      <p className="pt-1 text-center text-[11px] text-[#8C6B77]">
        {isMy
          ? 'အရောင်းစာရင်းများကို ဤဖုန်းထဲတွင်သာ လုံခြုံစွာ သိမ်းထားပါသည်။'
          : 'Records are stored privately on this device only (clearing browser data clears records).'}
      </p>
    </section>
  );
}
