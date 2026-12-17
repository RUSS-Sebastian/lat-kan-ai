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
 * RURAL UX SAFEGUARDS:
 * - First-time PIN setup confirms the 4-digit PIN twice so a typo never locks her out.
 * - Full 56px (`h-14`) thumb-friendly keypad buttons.
 * - Zero-typing quick-pick chips for saved products + +/- 500 MMK price steppers.
 * - 2-tap safe delete prevents accidental income deletion.
 */
export default function SellLedgerFlow({
  lang = 'my',
  isOnline = true,
  savedIdeas = [],
  selectedProduct = null,
}) {
  const isMy = lang === 'my';

  const [pinExists, setPinExists] = useState(() => hasConfiguredPin());
  const [unlocked, setUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [setupFirstPin, setSetupFirstPin] = useState('');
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
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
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
      // First-time setup: confirm twice so she never locks herself out on a typo
      if (!pinExists) {
        if (!setupFirstPin) {
          setSetupFirstPin(next);
          setTimeout(() => setPinEntry(''), 180);
          return;
        }
        if (next === setupFirstPin) {
          await setLedgerPin(next);
          setPinExists(true);
          setUnlocked(true);
          setSetupFirstPin('');
          setPinEntry('');
        } else {
          setPinError(
            isMy
              ? 'နံပါတ် ၂ ခါ မတူသေးပါ — အစကနေ ပြန်ရွေးပါနော်'
              : 'PIN did not match — please set it again.'
          );
          setSetupFirstPin('');
          setTimeout(() => setPinEntry(''), 250);
        }
        return;
      }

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
        setTimeout(() => setPinEntry(''), 280);
      }
    }
  };

  const handleLockNow = () => {
    setUnlocked(false);
    setPinEntry('');
    setPinError('');
    setShowAddForm(false);
    setConfirmDeleteId(null);
  };

  const handleResetAll = () => {
    resetPinAndLedger();
    setPinExists(false);
    setUnlocked(false);
    setSales([]);
    setPinEntry('');
    setSetupFirstPin('');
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
  // LOCKED / 2-STEP FIRST-TIME PIN SETUP VIEW (56px Thumb-Friendly Keypad)
  // =========================================================================
  if (!unlocked) {
    const headingText = pinExists
      ? isMy
        ? 'လျှို့ဝှက်နံပါတ် ၄ လုံး ထည့်ပါ'
        : 'Enter your 4-digit PIN'
      : setupFirstPin
        ? isMy
          ? 'သေချာအောင် နောက်တစ်ခါ ထပ်နှိပ်ပါ'
          : 'Confirm your 4-digit PIN'
        : isMy
          ? 'ကိုယ်ပိုင် လျှို့ဝှက်နံပါတ် ၄ လုံး ရွေးမယ်'
          : 'Set a 4-digit private PIN';

    const subText = pinExists
      ? isMy
        ? 'ကိုယ်ပိုင် အရောင်းစာရင်း ဖွင့်ဖို့ ဂဏန်း ၄ လုံး နှိပ်ပါ'
        : 'Unlock your private income record on this phone'
      : setupFirstPin
        ? isMy
          ? 'ခုနက ရွေးထားတဲ့ ဂဏန်း ၄ လုံးကိုပဲ ထပ်နှိပ်ပေးပါ'
          : 'Enter the exact same 4 digits once more'
        : isMy
          ? 'မိသားစုဖုန်း အတူသုံးရင်လည်း ကိုယ့်ဝင်ငွေစာရင်းကို ကိုယ်တစ်ယောက်တည်း မြင်ရအောင်ပါ'
          : 'Keeps your personal earnings private on a shared family phone';

    return (
      <section className="animate-fade-up pt-1">
        <div className="editorial-card rounded-3xl p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#7A2E4A] text-white shadow-sm">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-3 text-xl font-bold text-[#521A2F]">{headingText}</h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7B5B67]">{subText}</p>

          {/* 4 PIN Dots */}
          <div className="mt-5 flex items-center justify-center gap-4" aria-live="polite">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`h-4 w-4 rounded-full border-2 transition-all ${
                  idx < pinEntry.length
                    ? 'scale-110 border-[#7A2E4A] bg-[#7A2E4A]'
                    : 'border-[#E4D1C3] bg-[#FFFDF5]'
                }`}
              />
            ))}
          </div>

          {pinError && (
            <p role="alert" className="mt-3 text-xs font-bold text-[#D76B7F]">
              {pinError}
            </p>
          )}

          {/* Large 56px (h-14) Thumb-Friendly Numeric Keypad */}
          <div className="mx-auto mt-6 grid max-w-[276px] grid-cols-3 gap-3">
            {KEYPAD.map((key) => {
              if (key === 'clear') {
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleDigit('clear')}
                    className="flex h-14 items-center justify-center rounded-2xl bg-[#FFFDF5] text-xs font-bold text-[#7B5B67] ring-1 ring-[#EFE1D6] hover:text-[#7A2E4A] active:scale-95"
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
                    className="flex h-14 items-center justify-center rounded-2xl bg-[#FFFDF5] text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F] active:scale-95"
                  >
                    <Delete className="h-5 w-5" />
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleDigit(key)}
                  className="flex h-14 items-center justify-center rounded-2xl border border-[#EFE1D6] bg-white text-xl font-extrabold text-[#3B1A26] shadow-sm transition hover:border-[#D76B7F] hover:bg-[#FFF7E6] active:scale-95"
                >
                  {key}
                </button>
              );
            })}
          </div>

          {!pinExists && setupFirstPin && (
            <button
              type="button"
              onClick={() => {
                setSetupFirstPin('');
                setPinEntry('');
              }}
              className="mt-4 text-xs font-semibold text-[#7B5B67] underline decoration-[#E4D1C3] underline-offset-4 hover:text-[#7A2E4A]"
            >
              {isMy ? 'အစက ပြန်ရွေးမယ်' : 'Start PIN over'}
            </button>
          )}

          {/* Safe Reset Option if PIN Forgotten */}
          {pinExists && (
            <div className="mt-6">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs font-medium text-[#8C6B77] underline decoration-[#E4D1C3] underline-offset-4 hover:text-[#7A2E4A]"
                >
                  {isMy ? 'လျှို့ဝှက်နံပါတ် မေ့သွားရင် ပြန်စမယ်' : 'Forgot PIN? Reset'}
                </button>
              ) : (
                <div className="rounded-2xl bg-[#FFF7E6] p-3.5 text-xs text-[#521A2F] ring-1 ring-[#E7B14A]">
                  <p className="font-semibold leading-relaxed">
                    {isMy
                      ? 'လျှို့ဝှက်နံပါတ်နဲ့ ဒီဖုန်းထဲက အရောင်းစာရင်းကို ဖျက်ပြီး ပြန်စမလား?'
                      : 'Reset PIN and clear local sales records on this phone?'}
                  </p>
                  <div className="mt-2.5 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-full bg-white px-4 py-1.5 font-semibold text-[#7B5B67] ring-1 ring-[#EFE1D6]"
                    >
                      {isMy ? 'မလုပ်တော့ပါ' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="rounded-full bg-[#7A2E4A] px-4 py-1.5 font-bold text-white"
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
        <h1 className="text-xl font-bold tracking-tight text-[#521A2F]">
          {isMy ? 'ကိုယ်ပိုင် အရောင်းစာရင်း' : 'Private Sales Ledger'}
        </h1>
        <button
          type="button"
          onClick={handleLockNow}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#7A2E4A] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#61223A]"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>{isMy ? 'လော့ခ်ချမယ်' : 'Lock Now'}</span>
        </button>
      </div>

      {/* Soft Plum Income Summary Hero Card */}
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
          <div className="mt-3 flex items-center gap-1.5 border-t border-white/15 pt-2.5 text-xs text-[#FFFDF5]/95">
            <ShieldCheck className="h-4 w-4 text-[#E7B14A]" />
            <span>
              {isMy ? 'ခန့်မှန်း ကျန်ငွေ (အမြတ်) - ' : 'Est. net profit: '}
              <strong>
                +{stats.knownProfit.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* 1-Tap Record New Sale Button or Zero-Typing Friendly Form */}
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
          className="animate-fade-up space-y-3.5 rounded-3xl border border-[#D76B7F]/45 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#521A2F]">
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

          {/* Zero-Typing Quick Chips from Her Saved Products */}
          {savedIdeas.length > 0 && (
            <div>
              <p className="mb-1.5 text-[11px] font-semibold text-[#7B5B67]">
                {isMy ? 'သိမ်းထားတဲ့ ပစ္စည်း ၁ ချက်နှိပ်ရွေး' : 'Quick-pick saved product'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {savedIdeas.map((item) => {
                  const label = isMy ? item.nameMy : item.nameEn;
                  const active = saleName === label;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSaleName(label);
                        if (item.savedPricing?.sellingPrice) {
                          setSalePrice(item.savedPricing.sellingPrice);
                        }
                        if (typeof item.savedPricing?.perUnitCost === 'number') {
                          setSaleUnitCost(item.savedPricing.perUnitCost);
                        }
                      }}
                      className={`max-w-full truncate rounded-full px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? 'bg-[#7A2E4A] text-white'
                          : 'bg-[#FFFDF5] text-[#521A2F] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="sale-name" className="mb-1 block text-xs font-semibold text-[#7B5B67]">
              {isMy ? 'ရောင်းလိုက်တဲ့ ပစ္စည်းအမည်' : 'Product sold'}
            </label>
            <input
              id="sale-name"
              type="text"
              required
              maxLength={60}
              value={saleName}
              onChange={(e) => setSaleName(e.target.value)}
              placeholder={isMy ? 'ဥပမာ - အိမ်လုပ် မြေပဲယို' : 'e.g., Homemade Peanut Brittle'}
              className="h-11 w-full rounded-xl bg-[#FFFDF5] px-3.5 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
            />
          </div>

          <div className="space-y-3">
            {/* Quantity Stepper */}
            <div className="flex items-center justify-between rounded-2xl bg-[#FFFDF5] px-3.5 py-2.5 ring-1 ring-[#EFE1D6]">
              <span className="text-xs font-semibold text-[#521A2F]">
                {isMy ? 'ဘယ်နှခု ရောင်းရလဲ?' : 'Quantity sold'}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSaleQty((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#7A2E4A] ring-1 ring-[#EFE1D6]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-7 text-center text-base font-extrabold text-[#3B1A26]">
                  {saleQty}
                </span>
                <button
                  type="button"
                  onClick={() => setSaleQty((q) => Math.min(99, q + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#7A2E4A] ring-1 ring-[#EFE1D6]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Unit Price with Zero-Typing -500 / +500 Buttons */}
            <div className="rounded-2xl bg-[#FFFDF5] px-3.5 py-2.5 ring-1 ring-[#EFE1D6]">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sale-price" className="text-xs font-semibold text-[#521A2F]">
                  {isMy ? '၁ ခု ရောင်းဈေး' : 'Unit price'}
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSalePrice((p) => Math.max(500, (Number(p) || 500) - 500))}
                    className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6]"
                  >
                    -၅၀၀
                  </button>
                  <input
                    id="sale-price"
                    type="number"
                    min={100}
                    step={100}
                    required
                    value={salePrice}
                    onChange={(e) => setSalePrice(Number(e.target.value))}
                    className="h-9 w-24 rounded-xl bg-white px-2 text-center text-sm font-extrabold text-[#3B1A26] ring-1 ring-[#EFE1D6]"
                  />
                  <button
                    type="button"
                    onClick={() => setSalePrice((p) => (Number(p) || 0) + 500)}
                    className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6]"
                  >
                    +၅၀၀
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#FFF7E6] px-4 py-3 text-xs ring-1 ring-[#E7B14A]/50">
            <span className="font-semibold text-[#521A2F]">
              {isMy ? 'စုစုပေါင်း ဝင်ငွေ' : 'Total recorded'}
            </span>
            <span className="text-base font-extrabold text-[#7A2E4A]">
              {(saleQty * (Number(salePrice) || 0)).toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
            </span>
          </div>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center rounded-full bg-[#D76B7F] text-sm font-bold text-white shadow-sm hover:bg-[#BE566A]"
          >
            {isMy ? 'စာရင်းသွင်းမယ်' : 'Save Sale'}
          </button>
        </form>
      )}

      {/* 1 Encouraging Top-Seller / Restock Tip */}
      {sales.length > 0 && tipText && (
        <div className="rounded-2xl border border-[#E7B14A]/45 bg-[#FFF7E6] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#521A2F]">
              <Sparkles className="h-3.5 w-3.5 text-[#D76B7F]" />
              {isMy ? 'နောက်တစ်သုတ် အကြံလေး' : 'Restock Tip'}
            </span>
            <span className="text-[10.5px] font-semibold text-[#7B5B67]">
              {tipSource === 'ai'
                ? isMy
                  ? 'စိတ်ကြိုက်အကြံ'
                  : 'AI Live'
                : isMy
                  ? 'အလိုအလျောက်တွက်'
                  : 'Local Calc'}
            </span>
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#3B1A26]">{tipText}</p>
        </div>
      )}

      {/* Sales History List or Clean Empty State */}
      {sales.length === 0 ? (
        <div className="editorial-card rounded-3xl p-6 text-center">
          <p className="text-sm font-bold text-[#521A2F]">
            {isMy ? 'အရောင်းမှတ်တမ်း မရှိသေးပါ' : 'No sales recorded yet'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#7B5B67]">
            {isMy
              ? 'အပေါ်က "အရောင်းအသစ် မှတ်မယ်" ကိုနှိပ်ပြီး နေ့စဉ်ဝင်ငွေ မှတ်နိုင်ပါတယ်။'
              : 'Tap "Record New Sale" above to track your private daily income.'}
          </p>
          <button
            type="button"
            onClick={handleLoadDemoSales}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#D76B7F]/45 bg-[#FFF7E6] px-4 py-2 text-xs font-bold text-[#521A2F] hover:border-[#D76B7F]"
          >
            <span>
              {isMy ? 'နမူနာအရောင်း ၃ ခု ထည့်စမ်းမယ်' : 'Load 3 sample sales'}
            </span>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-[#D76B7F] ring-1 ring-[#D76B7F]/35">
              {isMy ? 'နမူနာ' : 'Demo'}
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {sales.map((row) => {
            const pendingDelete = confirmDeleteId === row.id;
            return (
              <div
                key={row.id}
                className="editorial-card flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[14.5px] font-bold text-[#3B1A26]">
                      {row.productName}
                    </span>
                    {row.isDemo && (
                      <span className="shrink-0 rounded-full bg-[#FFF7E6] px-2 py-0.5 text-[9.5px] font-bold text-[#D76B7F] ring-1 ring-[#EFE1D6]">
                        {isMy ? 'နမူနာ' : 'Demo'}
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5 block text-xs text-[#7B5B67]">
                    {row.qty} × {row.unitPrice.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'} •{' '}
                    {String(row.createdAt || '').slice(0, 10)}
                  </span>
                </div>

                {pendingDelete ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-full bg-[#FFFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#7B5B67] ring-1 ring-[#EFE1D6]"
                    >
                      {isMy ? 'မဖျက်' : 'Keep'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSales((prev) => prev.filter((s) => s.id !== row.id));
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-full bg-[#7A2E4A] px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      {isMy ? 'ဖျက်မယ်' : 'Delete'}
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-extrabold text-[#7A2E4A]">
                      {row.totalMmk.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(row.id)}
                      aria-label={isMy ? 'ဖျက်မယ်' : 'Delete entry'}
                      className="rounded-full p-1.5 text-[#9D7B87] hover:bg-[#FFFDF5] hover:text-[#7A2E4A]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Copy Summary & Save File */}
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#EFE1D6] bg-white text-xs font-bold text-[#7A2E4A] shadow-sm hover:border-[#D76B7F]"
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
              className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#EFE1D6] bg-white text-xs font-bold text-[#7A2E4A] shadow-sm hover:border-[#D76B7F]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isMy ? 'စာရင်းဖိုင် သိမ်းမယ်' : 'Save File (CSV)'}</span>
            </button>
          </div>
        </div>
      )}

      <p className="pt-1 text-center text-[11px] text-[#8C6B77]">
        {isMy
          ? 'အရောင်းစာရင်းတွေကို ဒီဖုန်းထဲမှာပဲ လုံလုံခြုံခြုံ သိမ်းထားပေးပါတယ်။'
          : 'Records are stored privately on this device only (clearing browser data clears records).'}
      </p>
    </section>
  );
}
