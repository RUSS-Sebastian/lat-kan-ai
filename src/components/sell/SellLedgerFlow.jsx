import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  KeyRound,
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
  hasRecoveryKey,
  loadSalesEntries,
  resetPinAndLedger,
  saveSalesEntries,
  setLedgerPin,
  setRecoveryKey,
  summarizeLedger,
  verifyLedgerPin,
  verifyRecoveryKey,
} from '../../services/salesLedger.js';
import { fetchLedgerInsight } from '../../services/aiClient.js';
import { PictureKeyGrid, PinKeypad } from './PinSecurityControls.jsx';

const MAX_RECOVERY_ATTEMPTS = 5;
const RECOVERY_COOLDOWN_SECONDS = 30;

/**
 * Stage 3 — 4-Digit PIN Private Sales Ledger (Shared-Phone Safe).
 *
 * RURAL UX SAFEGUARDS:
 * - First-time setup guides calmly through 3 steps: PIN → Confirm PIN → 2-Picture Recovery Key.
 * - Zero-typing 2-Picture Recovery Key lets her reset a forgotten PIN without losing sales records
 *   and avoids Burmese keyboard spelling errors or shared-phone guessable security questions.
 * - Change PIN and Recovery Key updates inside the unlocked ledger require current PIN confirmation
 *   so someone borrowing an unlocked phone cannot lock her out.
 * - Full 56px (`h-14`) thumb-friendly keypad, zero-typing saved-product chips, and 2-tap safe delete.
 */
export default function SellLedgerFlow({
  lang = 'my',
  isOnline = true,
  savedIdeas = [],
  selectedProduct = null,
}) {
  const isMy = lang === 'my';

  const [pinExists, setPinExists] = useState(() => hasConfiguredPin());
  const [recoveryExists, setRecoveryExists] = useState(() => hasRecoveryKey());
  const [unlocked, setUnlocked] = useState(false);

  // Locked / Setup / Recovery sub-views:
  // 'setup_pin_1' | 'setup_pin_2' | 'setup_recovery' | 'unlock'
  // | 'forgot_picture' | 'forgot_new_pin_1' | 'forgot_new_pin_2' | 'forgot_wipe'
  const [authView, setAuthView] = useState(() =>
    hasConfiguredPin() ? 'unlock' : 'setup_pin_1'
  );

  // Unlocked sub-views:
  // 'main' | 'security_menu' | 'change_pin_current' | 'change_pin_new_1'
  // | 'change_pin_new_2' | 'update_recovery_verify' | 'update_recovery_pick'
  const [ledgerView, setLedgerView] = useState('main');

  // Shared PIN & Recovery transient state
  const [pinEntry, setPinEntry] = useState('');
  const [pinBusy, setPinBusy] = useState(false);
  const [pendingPin, setPendingPin] = useState('');
  const [verifiedCurrentPin, setVerifiedCurrentPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [wrongUnlockCount, setWrongUnlockCount] = useState(0);

  const [pickedPictures, setPickedPictures] = useState([]);
  const [pictureError, setPictureError] = useState('');
  const [recoveryAttempts, setRecoveryAttempts] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const [securityNotice, setSecurityNotice] = useState('');
  const [dismissRecoveryPrompt, setDismissRecoveryPrompt] = useState(false);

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

  // Cooldown timer after repeated wrong recovery picture attempts (shared-phone protection)
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setTimeout(() => {
      setCooldownSeconds((sec) => Math.max(0, sec - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldownSeconds]);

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

  const clearTransientSecurityState = () => {
    setPinEntry('');
    setPinBusy(false);
    setPendingPin('');
    setVerifiedCurrentPin('');
    setPinError('');
    setPickedPictures([]);
    setPictureError('');
  };

  const resetPinEntryBriefly = (delayMs = 220, onDone = null) => {
    setPinBusy(true);
    setTimeout(() => {
      setPinEntry('');
      setPinBusy(false);
      if (onDone) onDone();
    }, delayMs);
  };

  // =========================================================================
  // PIN KEYPAD HANDLER (Handles Setup, Unlock, Forgot Reset, and Change PIN)
  // =========================================================================
  const handlePinDigit = async (key) => {
    if (pinBusy) return;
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

    if (next.length < 4) return;

    // --- LOCKED / FIRST-TIME SETUP / FORGOT-PIN FLOWS ---
    if (!unlocked) {
      if (authView === 'setup_pin_1') {
        setPendingPin(next);
        resetPinEntryBriefly(180, () => setAuthView('setup_pin_2'));
        return;
      }

      if (authView === 'setup_pin_2') {
        if (next === pendingPin) {
          await setLedgerPin(next);
          setPinExists(true);
          clearTransientSecurityState();
          setAuthView('setup_recovery');
        } else {
          setPinError(
            isMy
              ? 'နံပါတ် ၂ ခါ မတူသေးပါ — အစကနေ ပြန်ရွေးပါနော်'
              : 'PINs did not match — please choose your PIN again.'
          );
          setPendingPin('');
          resetPinEntryBriefly(280, () => setAuthView('setup_pin_1'));
        }
        return;
      }

      if (authView === 'unlock') {
        const ok = await verifyLedgerPin(next);
        if (ok) {
          setUnlocked(true);
          setLedgerView('main');
          setWrongUnlockCount(0);
          clearTransientSecurityState();
        } else {
          setWrongUnlockCount((c) => c + 1);
          setPinError(
            isMy
              ? 'လျှို့ဝှက်နံပါတ် မှားနေပါတယ် — ထပ်စမ်းကြည့်ပါ'
              : 'Incorrect 4-digit PIN — please try again.'
          );
          resetPinEntryBriefly(280);
        }
        return;
      }

      if (authView === 'forgot_new_pin_1') {
        setPendingPin(next);
        resetPinEntryBriefly(180, () => setAuthView('forgot_new_pin_2'));
        return;
      }

      if (authView === 'forgot_new_pin_2') {
        if (next === pendingPin) {
          await setLedgerPin(next);
          setPinExists(true);
          setUnlocked(true);
          setLedgerView('main');
          setWrongUnlockCount(0);
          setRecoveryAttempts(0);
          clearTransientSecurityState();
          setSecurityNotice(
            isMy
              ? 'လျှို့ဝှက်နံပါတ် အသစ်ပြောင်းပြီးပါပြီ — အရောင်းစာရင်းအားလုံး လုံခြုံစွာရှိနေပါတယ်။'
              : 'New PIN saved — all your sales records are safe!'
          );
        } else {
          setPinError(
            isMy
              ? 'နံပါတ်အသစ် ၂ ခါ မတူသေးပါ — ပြန်ရိုက်ပေးပါ'
              : 'New PINs did not match — please enter your new PIN again.'
          );
          setPendingPin('');
          resetPinEntryBriefly(280, () => setAuthView('forgot_new_pin_1'));
        }
        return;
      }

      if (authView === 'locked_change_current') {
        const ok = await verifyLedgerPin(next);
        if (ok) {
          setVerifiedCurrentPin(next);
          resetPinEntryBriefly(180, () => setAuthView('locked_change_new_1'));
        } else {
          setPinError(
            isMy
              ? 'လက်ရှိ လျှို့ဝှက်နံပါတ် မှားနေပါတယ် — ထပ်စမ်းပါ'
              : 'Current PIN is incorrect — please try again.'
          );
          resetPinEntryBriefly(280);
        }
        return;
      }

      if (authView === 'locked_change_new_1') {
        if (next === verifiedCurrentPin) {
          setPinError(
            isMy
              ? 'လက်ရှိနံပါတ်နဲ့ အတူတူဖြစ်နေပါတယ် — နံပါတ်အသစ်တစ်ခု ရွေးပါ'
              : 'That is your current PIN — please pick a different 4-digit PIN.'
          );
          resetPinEntryBriefly(280);
          return;
        }
        setPendingPin(next);
        resetPinEntryBriefly(180, () => setAuthView('locked_change_new_2'));
        return;
      }

      if (authView === 'locked_change_new_2') {
        if (next === pendingPin) {
          await setLedgerPin(next);
          setPinExists(true);
          setUnlocked(true);
          setLedgerView('main');
          setWrongUnlockCount(0);
          clearTransientSecurityState();
          setSecurityNotice(
            isMy
              ? 'လျှို့ဝှက်နံပါတ် အသစ်ပြောင်းပြီးပါပြီ — စာရင်းအားလုံး လုံခြုံစွာရှိနေပါတယ်။'
              : 'Your 4-digit PIN has been changed — all sales records stay safe!'
          );
        } else {
          setPinError(
            isMy
              ? 'နံပါတ်အသစ် ၂ ခါ မတူသေးပါ — အသစ်ပြန်ရွေးပါ'
              : 'New PINs did not match — please pick your new PIN again.'
          );
          setPendingPin('');
          resetPinEntryBriefly(280, () => setAuthView('locked_change_new_1'));
        }
        return;
      }
      return;
    }

    // --- UNLOCKED SECURITY FLOWS (CHANGE PIN / UPDATE RECOVERY KEY) ---
    if (ledgerView === 'change_pin_current') {
      const ok = await verifyLedgerPin(next);
      if (ok) {
        setVerifiedCurrentPin(next);
        resetPinEntryBriefly(180, () => setLedgerView('change_pin_new_1'));
      } else {
        setPinError(
          isMy
            ? 'လက်ရှိ လျှို့ဝှက်နံပါတ် မှားနေပါတယ် — ထပ်စမ်းပါ'
            : 'Current PIN is incorrect — please try again.'
        );
        resetPinEntryBriefly(280);
      }
      return;
    }

    if (ledgerView === 'change_pin_new_1') {
      if (next === verifiedCurrentPin) {
        setPinError(
          isMy
            ? 'လက်ရှိနံပါတ်နဲ့ အတူတူဖြစ်နေပါတယ် — နံပါတ်အသစ်တစ်ခု ရွေးပါ'
            : 'That is your current PIN — please pick a different 4-digit PIN.'
        );
        resetPinEntryBriefly(280);
        return;
      }
      setPendingPin(next);
      resetPinEntryBriefly(180, () => setLedgerView('change_pin_new_2'));
      return;
    }

    if (ledgerView === 'change_pin_new_2') {
      if (next === pendingPin) {
        await setLedgerPin(next);
        clearTransientSecurityState();
        setLedgerView('main');
        setSecurityNotice(
          isMy
            ? 'လျှို့ဝှက်နံပါတ် အသစ်ပြောင်းပြီးပါပြီ — စာရင်းအားလုံး ရှိနေပါတယ်။'
            : 'Your 4-digit PIN has been updated — all records stay safe.'
        );
      } else {
        setPinError(
          isMy
            ? 'နံပါတ်အသစ် ၂ ခါ မတူသေးပါ — အသစ်ပြန်ရွေးပါ'
            : 'New PINs did not match — please pick your new PIN again.'
        );
        setPendingPin('');
        resetPinEntryBriefly(280, () => setLedgerView('change_pin_new_1'));
      }
      return;
    }

    if (ledgerView === 'update_recovery_verify') {
      const ok = await verifyLedgerPin(next);
      if (ok) {
        clearTransientSecurityState();
        setLedgerView('update_recovery_pick');
      } else {
        setPinError(
          isMy
            ? 'လက်ရှိ လျှို့ဝှက်နံပါတ် မှားနေပါတယ် — ထပ်စမ်းပါ'
            : 'Current PIN is incorrect — please try again.'
        );
        resetPinEntryBriefly(280);
      }
    }
  };

  // =========================================================================
  // 2-PICTURE RECOVERY KEY HANDLERS
  // =========================================================================
  const handleSaveInitialRecovery = async () => {
    if (pickedPictures.length !== 2) return;
    await setRecoveryKey(pickedPictures);
    setRecoveryExists(true);
    setUnlocked(true);
    setLedgerView('main');
    clearTransientSecurityState();
    setSecurityNotice(
      isMy
        ? 'လျှို့ဝှက်နံပါတ်နဲ့ ပြန်ဖွင့်ပုံ ၂ ပုံ သိမ်းပြီးပါပြီ။'
        : 'PIN and 2-Picture Recovery Key are ready!'
    );
  };

  const handleSkipInitialRecovery = () => {
    setUnlocked(true);
    setLedgerView('main');
    clearTransientSecurityState();
  };

  const handleOpenForgotFlow = () => {
    clearTransientSecurityState();
    setAuthView(recoveryExists ? 'forgot_picture' : 'forgot_wipe');
  };

  const handleVerifyRecoveryPictures = async () => {
    if (pickedPictures.length !== 2 || cooldownSeconds > 0) return;
    setPictureError('');

    const ok = await verifyRecoveryKey(pickedPictures);
    if (ok) {
      setRecoveryAttempts(0);
      clearTransientSecurityState();
      setAuthView('forgot_new_pin_1');
      return;
    }

    const nextAttempts = recoveryAttempts + 1;
    setRecoveryAttempts(nextAttempts);
    setPickedPictures([]);

    if (nextAttempts >= MAX_RECOVERY_ATTEMPTS) {
      setRecoveryAttempts(0);
      setCooldownSeconds(RECOVERY_COOLDOWN_SECONDS);
      setPictureError(
        isMy
          ? `ပုံမှားနေတာ ${MAX_RECOVERY_ATTEMPTS} ကြိမ်ရှိပြီမို့ စက္ကန့် ${RECOVERY_COOLDOWN_SECONDS} ခဏစောင့်ပြီး ထပ်စမ်းပါနော်`
          : `Too many wrong tries — please wait ${RECOVERY_COOLDOWN_SECONDS}s to keep this phone safe.`
      );
    } else {
      setPictureError(
        isMy
          ? 'ပုံ ၂ ပုံ (သို့) အစဉ်လိုက် မကိုက်သေးပါ — သေချာပြန်စဉ်းစားပြီး ရွေးကြည့်ပါ'
          : 'Those 2 pictures (or their order) did not match — please try again.'
      );
    }
  };

  const handleSaveUpdatedRecovery = async () => {
    if (pickedPictures.length !== 2) return;
    await setRecoveryKey(pickedPictures);
    setRecoveryExists(true);
    setDismissRecoveryPrompt(false);
    clearTransientSecurityState();
    setLedgerView('main');
    setSecurityNotice(
      isMy
        ? 'လျှို့ဝှက်ပုံ ၂ ပုံ သိမ်းပြီးပါပြီ — နံပါတ်မေ့ရင် စာရင်းမပျောက်ဘဲ ပြန်ဖွင့်နိုင်ပါပြီ။'
        : '2-Picture Recovery Key saved — you can reset a forgotten PIN without losing records.'
    );
  };

  const handleLockNow = () => {
    setUnlocked(false);
    setAuthView(pinExists ? 'unlock' : 'setup_pin_1');
    setLedgerView('main');
    setSecurityNotice('');
    setShowAddForm(false);
    setConfirmDeleteId(null);
    clearTransientSecurityState();
  };

  const handleResetAll = () => {
    resetPinAndLedger();
    setPinExists(false);
    setRecoveryExists(false);
    setUnlocked(false);
    setAuthView('setup_pin_1');
    setLedgerView('main');
    setSales([]);
    setWrongUnlockCount(0);
    setRecoveryAttempts(0);
    setCooldownSeconds(0);
    setSecurityNotice('');
    clearTransientSecurityState();
  };

  // =========================================================================
  // LEDGER ENTRY HANDLERS
  // =========================================================================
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
  // LOCKED / FIRST-TIME SETUP / FORGOT PIN RECOVERY VIEWS
  // =========================================================================
  if (!unlocked) {
    // 1. First-Time Setup Step 3/3: Set 2-Picture Recovery Key
    if (authView === 'setup_recovery') {
      return (
        <section className="animate-fade-up pt-1">
          <div className="editorial-card rounded-3xl p-5 text-center">
            <span className="inline-flex items-center rounded-full bg-[#FFF7E6] px-3 py-1 text-[11px] font-bold text-[#7A2E4A] ring-1 ring-[#E7B14A]/60">
              {isMy ? 'အဆင့် ၃ / ၃ • နံပါတ်မေ့ကာကွယ်ရေး' : 'Step 3 of 3 • Forgot-PIN Backup'}
            </span>

            <h1 className="mt-3 text-lg font-bold text-[#521A2F]">
              {isMy ? 'လျှို့ဝှက်ပုံ ၂ ပုံ ရွေးထားမယ်' : 'Pick 2 secret recovery pictures'}
            </h1>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7B5B67]">
              {isMy
                ? 'နောင်တစ်ချိန် နံပါတ် ၄ လုံး မေ့သွားရင် ဒီပုံ ၂ ပုံကို အစဉ်လိုက်နှိပ်ပြီး စာရင်းမပျောက်ဘဲ ပြန်ဖွင့်နိုင်အောင်ပါ။'
                : 'If you ever forget your PIN, tapping these 2 pictures in order lets you set a new PIN without losing your sales records.'}
            </p>

            <PictureKeyGrid
              selectedIds={pickedPictures}
              onChange={(ids) => {
                setPickedPictures(ids);
                setPictureError('');
              }}
              onSubmit={handleSaveInitialRecovery}
              submitLabel={isMy ? 'သိမ်းပြီး စာရင်းဖွင့်မယ်' : 'Save & Open Ledger'}
              isMy={isMy}
              errorText={pictureError}
            />

            <button
              type="button"
              onClick={handleSkipInitialRecovery}
              className="mt-3 text-xs font-semibold text-[#8C6B77] underline decoration-[#E4D1C3] underline-offset-4 hover:text-[#7A2E4A]"
            >
              {isMy ? 'နောက်မှ ထည့်မယ်' : 'Skip for now'}
            </button>
          </div>
        </section>
      );
    }

    // 2. Forgot PIN: Non-Destructive 2-Picture Verification
    if (authView === 'forgot_picture') {
      return (
        <section className="animate-fade-up pt-1">
          <div className="editorial-card rounded-3xl p-5 text-center">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  clearTransientSecurityState();
                  setAuthView('unlock');
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF5] px-3 py-1.5 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:border-[#D76B7F]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{isMy ? 'နောက်သို့' : 'Back'}</span>
              </button>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                {isMy ? 'စာရင်းမပျောက်ပါ' : 'Records stay safe'}
              </span>
            </div>

            <h1 className="mt-3.5 text-lg font-bold text-[#521A2F]">
              {isMy ? 'လျှို့ဝှက်ပုံ ၂ ပုံနဲ့ ပြန်ဖွင့်မယ်' : 'Recover PIN with your 2 pictures'}
            </h1>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7B5B67]">
              {isMy
                ? 'အရင်က ရွေးသိမ်းထားတဲ့ ပုံ ၂ ပုံကို အစဉ်လိုက်နှိပ်ပေးပါ — အရောင်းစာရင်းအားလုံး လုံခြုံစွာရှိနေပါမယ်။'
                : 'Tap the 2 secret pictures you saved in order. Your sales records will not be deleted.'}
            </p>

            {cooldownSeconds > 0 && (
              <div
                role="alert"
                className="mt-3 rounded-2xl bg-[#FFF7E6] px-3.5 py-2.5 text-xs font-bold text-[#521A2F] ring-1 ring-[#E7B14A]"
              >
                {isMy
                  ? `ဖုန်းလုံခြုံရေးအတွက် စက္ကန့် ${cooldownSeconds} ခဏစောင့်ပြီး ထပ်စမ်းပါနော်`
                  : `Please wait ${cooldownSeconds}s before trying again to protect your privacy.`}
              </div>
            )}

            <PictureKeyGrid
              selectedIds={pickedPictures}
              onChange={(ids) => {
                setPickedPictures(ids);
                setPictureError('');
              }}
              onSubmit={handleVerifyRecoveryPictures}
              submitLabel={isMy ? 'ပုံ ၂ ပုံ အတည်ပြုမယ်' : 'Verify 2 Pictures'}
              isMy={isMy}
              disabled={cooldownSeconds > 0}
              errorText={cooldownSeconds > 0 ? '' : pictureError}
            />

            <div className="mt-5 border-t border-[#EFE1D6] pt-3.5">
              <button
                type="button"
                onClick={() => {
                  clearTransientSecurityState();
                  setAuthView('forgot_wipe');
                }}
                className="text-xs font-medium text-[#8C6B77] underline decoration-[#E4D1C3] underline-offset-4 hover:text-[#7A2E4A]"
              >
                {isMy
                  ? 'ပုံ ၂ ပုံပါ မေ့သွားရင် အစကနေ ပြန်စမယ်'
                  : 'Forgot your pictures too? Reset & start fresh'}
              </button>
            </div>
          </div>
        </section>
      );
    }

    // 3. Forgot PIN Last-Resort Full Reset Confirmation
    if (authView === 'forgot_wipe') {
      return (
        <section className="animate-fade-up pt-1">
          <div className="editorial-card rounded-3xl p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF7E6] text-[#B4690E] ring-1 ring-[#E7B14A]">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h1 className="mt-3.5 text-lg font-bold text-[#521A2F]">
              {isMy ? 'အစကနေ ပြန်စမလား?' : 'Reset PIN & start fresh?'}
            </h1>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#7B5B67]">
              {recoveryExists
                ? isMy
                  ? 'မိသားစုဖုန်း အတူသုံးသူတွေ ဝင်မကြည့်နိုင်အောင် ပုံ ၂ ပုံ မမှတ်မိရင် စာရင်းအဟောင်းကို ဖျက်ပြီးမှ နံပါတ်အသစ် ပြန်ပေးလို့ရပါတယ်။'
                  : 'To keep your earnings private on a shared phone, resetting without your 2 recovery pictures will erase local records before setting a new PIN.'
                : isMy
                  ? 'လျှို့ဝှက်ပုံ ၂ ပုံ မထည့်ထားရသေးလို့ နံပါတ်အသစ်ပြန်စရင် ဒီဖုန်းထဲက အရောင်းစာရင်းကို ဖျက်ပေးရပါမယ်။'
                  : 'No 2-picture recovery key was set yet. To protect privacy on a shared phone, resetting your PIN clears local sales records.'}
            </p>

            <div className="mt-4 rounded-2xl bg-[#FFF7E6] px-4 py-3 text-xs font-semibold text-[#521A2F] ring-1 ring-[#E7B14A]/70">
              {sales.length > 0
                ? isMy
                  ? `သတိပြုရန် — ဒီဖုန်းထဲက အရောင်းမှတ်တမ်း ${sales.length} ခု ပျက်သွားပါမယ်။`
                  : `Warning: This will permanently clear ${sales.length} saved sales ${sales.length === 1 ? 'record' : 'records'} on this phone.`
                : isMy
                  ? 'ဒီဖုန်းထဲမှာ သိမ်းထားတဲ့ အရောင်းမှတ်တမ်း မရှိသေးပါ — စိတ်ချလက်ချ ပြန်စနိုင်ပါတယ်။'
                  : 'There are 0 saved sales records on this phone — safe to reset.'}
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  clearTransientSecurityState();
                  setAuthView(recoveryExists ? 'forgot_picture' : 'unlock');
                }}
                className="flex h-12 w-full items-center justify-center rounded-full bg-[#7A2E4A] text-sm font-bold text-white shadow-sm hover:bg-[#61223A]"
              >
                {recoveryExists
                  ? isMy
                    ? 'ပုံ ၂ ပုံနဲ့ ပြန်စမ်းကြည့်မယ်'
                    : 'Try 2-Picture Recovery Again'
                  : isMy
                    ? 'မဖျက်တော့ဘူး — နောက်ပြန်သွားမယ်'
                    : 'Keep Records & Go Back'}
              </button>

              <button
                type="button"
                onClick={handleResetAll}
                className="flex h-11 w-full items-center justify-center rounded-full border border-[#D76B7F]/60 bg-white text-xs font-bold text-[#B63A55] hover:bg-[#FFF5F7]"
              >
                {isMy ? 'စာရင်းဖျက်ပြီး နံပါတ်အသစ် ပြန်စမယ်' : 'Clear Records & Reset PIN'}
              </button>
            </div>
          </div>
        </section>
      );
    }

    // 4. PIN Keypad Views: setup_pin_1, setup_pin_2, unlock, forgot_new_pin_1, forgot_new_pin_2
    let stepBadge = '';
    let headingText = '';
    let subText = '';
    let verifiedBanner = false;

    if (authView === 'setup_pin_1') {
      stepBadge = isMy ? 'အဆင့် ၁ / ၃' : 'Step 1 of 3';
      headingText = isMy ? 'ကိုယ်ပိုင် လျှို့ဝှက်နံပါတ် ၄ လုံး ရွေးမယ်' : 'Set a 4-digit private PIN';
      subText = isMy
        ? 'မိသားစုဖုန်း အတူသုံးရင်လည်း ကိုယ့်ဝင်ငွေစာရင်းကို ကိုယ်တစ်ယောက်တည်း မြင်ရအောင်ပါ'
        : 'Keeps your personal earnings private on a shared family phone';
    } else if (authView === 'setup_pin_2') {
      stepBadge = isMy ? 'အဆင့် ၂ / ၃' : 'Step 2 of 3';
      headingText = isMy ? 'သေချာအောင် နောက်တစ်ခါ ထပ်နှိပ်ပါ' : 'Confirm your 4-digit PIN';
      subText = isMy
        ? 'ခုနက ရွေးထားတဲ့ ဂဏန်း ၄ လုံးကိုပဲ ထပ်နှိပ်ပေးပါ'
        : 'Enter the exact same 4 digits once more';
    } else if (authView === 'forgot_new_pin_1') {
      verifiedBanner = true;
      stepBadge = isMy ? 'အဆင့် ၁ / ၂' : 'Step 1 of 2';
      headingText = isMy ? 'လျှို့ဝှက်နံပါတ် အသစ် ၄ လုံး ရွေးပါ' : 'Choose a new 4-digit PIN';
      subText = isMy
        ? 'မှတ်ရလွယ်မယ့် ဂဏန်း ၄ လုံး အသစ်ရွေးပေးပါ'
        : 'Pick a new 4-digit PIN to unlock your ledger';
    } else if (authView === 'forgot_new_pin_2') {
      verifiedBanner = true;
      stepBadge = isMy ? 'အဆင့် ၂ / ၂' : 'Step 2 of 2';
      headingText = isMy ? 'နံပါတ်အသစ်ကို ထပ်နှိပ်ပါ' : 'Confirm your new PIN';
      subText = isMy
        ? 'ခုနက ရွေးလိုက်တဲ့ ဂဏန်း ၄ လုံးကိုပဲ ထပ်နှိပ်ပေးပါ'
        : 'Enter your new 4 digits once more to save';
    } else if (authView === 'locked_change_current') {
      stepBadge = isMy ? 'နံပါတ်ပြောင်းမယ် • အဆင့် ၁ / ၃' : 'Change PIN • Step 1 of 3';
      headingText = isMy ? 'လက်ရှိ လျှို့ဝှက်နံပါတ် ထည့်ပါ' : 'Enter current 4-digit PIN';
      subText = isMy
        ? 'နံပါတ်အသစ် မပြောင်းခင် လက်ရှိနံပါတ် ၄ လုံးကို အရင်အတည်ပြုပါ (စာရင်းမပျောက်ပါ)'
        : 'Verify your current PIN first — your sales records stay safe';
    } else if (authView === 'locked_change_new_1') {
      stepBadge = isMy ? 'နံပါတ်ပြောင်းမယ် • အဆင့် ၂ / ၃' : 'Change PIN • Step 2 of 3';
      headingText = isMy ? 'လျှို့ဝှက်နံပါတ် အသစ် ၄ လုံး ရွေးပါ' : 'Choose new 4-digit PIN';
      subText = isMy
        ? 'မှတ်ရလွယ်မယ့် ဂဏန်း ၄ လုံး အသစ်ရွေးပေးပါ'
        : 'Pick a new 4-digit PIN you will remember';
    } else if (authView === 'locked_change_new_2') {
      stepBadge = isMy ? 'နံပါတ်ပြောင်းမယ် • အဆင့် ၃ / ၃' : 'Change PIN • Step 3 of 3';
      headingText = isMy ? 'နံပါတ်အသစ်ကို ထပ်နှိပ်ပါ' : 'Confirm new 4-digit PIN';
      subText = isMy
        ? 'သေချာအောင် နံပါတ်အသစ် ၄ လုံးကိုပဲ ထပ်နှိပ်ပေးပါ'
        : 'Enter your new PIN once more to save';
    } else {
      headingText = isMy ? 'လျှို့ဝှက်နံပါတ် ၄ လုံး ထည့်ပါ' : 'Enter your 4-digit PIN';
      subText = isMy
        ? 'ကိုယ်ပိုင် အရောင်းစာရင်း ဖွင့်ဖို့ ဂဏန်း ၄ လုံး နှိပ်ပါ'
        : 'Unlock your private income record on this phone';
    }

    const helperHint =
      authView === 'unlock' && wrongUnlockCount >= 2
        ? isMy
          ? 'နံပါတ်မေ့သွားရင် အောက်က "လျှို့ဝှက်နံပါတ် မေ့သွားလား?" ကိုနှိပ်ပြီး ပြန်ယူနိုင်ပါတယ်'
          : 'Forgot your PIN? Tap "Forgot PIN?" below to recover safely.'
        : '';

    return (
      <section className="animate-fade-up pt-1">
        <div className="editorial-card rounded-3xl p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#7A2E4A] text-white shadow-sm">
            {verifiedBanner ? <KeyRound className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          </div>

          {verifiedBanner && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {isMy
                  ? 'အတည်ပြုပြီး — အရောင်းစာရင်းအားလုံး ရှိနေပါတယ်'
                  : 'Verified — all your sales records are safe'}
              </span>
            </div>
          )}

          {stepBadge && (
            <div className="mt-2.5">
              <span className="inline-flex rounded-full bg-[#FFF7E6] px-3 py-0.5 text-[11px] font-bold text-[#7A2E4A] ring-1 ring-[#E7B14A]/50">
                {stepBadge}
              </span>
            </div>
          )}

          <h1 className="mt-2.5 text-xl font-bold text-[#521A2F]">{headingText}</h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7B5B67]">{subText}</p>

          <PinKeypad
            pinEntry={pinEntry}
            onDigit={handlePinDigit}
            isMy={isMy}
            disabled={pinBusy}
            errorText={pinError}
            helperText={helperHint}
          />

          {authView === 'setup_pin_2' && (
            <button
              type="button"
              onClick={() => {
                clearTransientSecurityState();
                setAuthView('setup_pin_1');
              }}
              className="mt-4 text-xs font-semibold text-[#7B5B67] underline decoration-[#E4D1C3] underline-offset-4 hover:text-[#7A2E4A]"
            >
              {isMy ? 'အစက ပြန်ရွေးမယ်' : 'Start PIN over'}
            </button>
          )}

          {(authView === 'forgot_new_pin_1' ||
            authView === 'forgot_new_pin_2' ||
            authView === 'locked_change_current' ||
            authView === 'locked_change_new_1' ||
            authView === 'locked_change_new_2') && (
            <button
              type="button"
              onClick={() => {
                clearTransientSecurityState();
                setAuthView('unlock');
              }}
              className="mt-4 text-xs font-semibold text-[#7B5B67] underline decoration-[#E4D1C3] underline-offset-4 hover:text-[#7A2E4A]"
            >
              {isMy ? 'မပြောင်းတော့ပါ — နောက်ပြန်သွားမယ်' : 'Cancel & return to unlock'}
            </button>
          )}

          {/* Forgot PIN & Change PIN Entry Points Directly on Unlock Screen */}
          {authView === 'unlock' && pinExists && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleOpenForgotFlow}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7E6] px-3.5 py-2 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#E7B14A]/65 transition hover:bg-[#FFEFD0]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>{isMy ? 'နံပါတ်မေ့သွားလား?' : 'Forgot PIN?'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearTransientSecurityState();
                  setAuthView('locked_change_current');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6] transition hover:border-[#D76B7F] hover:bg-[#FFFDF5]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{isMy ? 'နံပါတ်ပြောင်းမယ်' : 'Change PIN'}</span>
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // UNLOCKED SECURITY SETTINGS VIEWS (CHANGE PIN & MANAGE 2-PICTURE KEY)
  // =========================================================================
  if (ledgerView === 'security_menu') {
    return (
      <section className="animate-fade-up space-y-4 pt-1">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              clearTransientSecurityState();
              setLedgerView('main');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:border-[#D76B7F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isMy ? 'စာရင်းသို့ ပြန်သွားမယ်' : 'Back to Ledger'}</span>
          </button>

          <button
            type="button"
            onClick={handleLockNow}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#7A2E4A] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#61223A]"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{isMy ? 'လော့ခ်ချမယ်' : 'Lock Now'}</span>
          </button>
        </div>

        <div className="editorial-card rounded-3xl p-5">
          <h1 className="text-lg font-bold text-[#521A2F]">
            {isMy ? 'လျှို့ဝှက်နံပါတ်နှင့် လုံခြုံရေး' : 'PIN & Recovery Security'}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#7B5B67]">
            {isMy
              ? 'လျှို့ဝှက်နံပါတ် ပြောင်းတာပဲဖြစ်ဖြစ်၊ ပြန်ဖွင့်ပုံ သတ်မှတ်တာပဲဖြစ်ဖြစ် အရောင်းစာရင်းတွေ လုံးဝမပျောက်ပါဘူး။'
              : 'Changing your PIN or recovery pictures never deletes your saved sales records.'}
          </p>

          <div className="mt-4 space-y-3">
            {/* Action 1: Change 4-Digit PIN */}
            <button
              type="button"
              onClick={() => {
                clearTransientSecurityState();
                setLedgerView('change_pin_current');
              }}
              className="flex w-full items-center gap-3.5 rounded-2xl border border-[#EFE1D6] bg-white p-4 text-left shadow-sm transition hover:border-[#D76B7F] hover:bg-[#FFFDF5] active:scale-[0.99]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7A2E4A] text-white">
                <KeyRound className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#521A2F]">
                  {isMy ? 'လျှို့ဝှက်နံပါတ် ၄ လုံး ပြောင်းမယ်' : 'Change 4-Digit PIN'}
                </p>
                <p className="mt-0.5 text-xs text-[#7B5B67]">
                  {isMy
                    ? 'လက်ရှိနံပါတ် ထည့်ပြီး နံပါတ်အသစ် ပြောင်းနိုင်ပါတယ်'
                    : 'Verify your current PIN, then choose a new one'}
                </p>
              </div>
            </button>

            {/* Action 2: Set or Update 2-Picture Recovery Key */}
            <button
              type="button"
              onClick={() => {
                clearTransientSecurityState();
                setLedgerView(recoveryExists ? 'update_recovery_verify' : 'update_recovery_pick');
              }}
              className="flex w-full items-center gap-3.5 rounded-2xl border border-[#EFE1D6] bg-white p-4 text-left shadow-sm transition hover:border-[#D76B7F] hover:bg-[#FFFDF5] active:scale-[0.99]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF7E6] text-[#7A2E4A] ring-1 ring-[#E7B14A]/70">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-[#521A2F]">
                    {isMy ? 'လျှို့ဝှက်ပုံ ၂ ပုံ (မေ့ရင်ပြန်ဖွင့်)' : '2-Picture Recovery Key'}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      recoveryExists
                        ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                        : 'bg-[#FFF7E6] text-[#9A5B13] ring-1 ring-[#E7B14A]/70'
                    }`}
                  >
                    {recoveryExists
                      ? isMy
                        ? 'ထည့်ထားပြီး'
                        : 'Active'
                      : isMy
                        ? 'မထည့်ရသေး'
                        : 'Not set'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#7B5B67]">
                  {recoveryExists
                    ? isMy
                      ? 'နံပါတ်မေ့ရင် ပြန်ဖွင့်မယ့် ပုံ ၂ ပုံကို အသစ်ပြောင်းမယ်'
                      : 'Update your 2 secret recovery pictures'
                    : isMy
                      ? 'နံပါတ်မေ့သွားရင် စာရင်းမပျောက်ဘဲ ပြန်ဖွင့်ဖို့ ပုံ ၂ ပုံ ရွေးထားပါ'
                      : 'Set 2 secret pictures so you can reset a forgotten PIN safely'}
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (
    ledgerView === 'change_pin_current' ||
    ledgerView === 'change_pin_new_1' ||
    ledgerView === 'change_pin_new_2' ||
    ledgerView === 'update_recovery_verify'
  ) {
    let badge = '';
    let title = '';
    let subtitle = '';

    if (ledgerView === 'change_pin_current') {
      badge = isMy ? 'အဆင့် ၁ / ၃' : 'Step 1 of 3';
      title = isMy ? 'လက်ရှိ လျှို့ဝှက်နံပါတ် ထည့်ပါ' : 'Enter current PIN';
      subtitle = isMy
        ? 'သင်ကိုယ်တိုင်ဖြစ်ကြောင်း သေချာအောင် အရင်နံပါတ် ၄ လုံး ထည့်ပေးပါ'
        : 'Confirm it is you before choosing a new PIN';
    } else if (ledgerView === 'change_pin_new_1') {
      badge = isMy ? 'အဆင့် ၂ / ၃' : 'Step 2 of 3';
      title = isMy ? 'လျှို့ဝှက်နံပါတ် အသစ် ၄ လုံး ရွေးပါ' : 'Enter new 4-digit PIN';
      subtitle = isMy
        ? 'မှတ်ရလွယ်မယ့် ဂဏန်း ၄ လုံး အသစ်ထည့်ပါ'
        : 'Choose a new 4-digit PIN';
    } else if (ledgerView === 'change_pin_new_2') {
      badge = isMy ? 'အဆင့် ၃ / ၃' : 'Step 3 of 3';
      title = isMy ? 'နံပါတ်အသစ်ကို ထပ်နှိပ်ပါ' : 'Confirm new 4-digit PIN';
      subtitle = isMy
        ? 'သေချာအောင် နံပါတ်အသစ် ၄ လုံးကိုပဲ ထပ်နှိပ်ပေးပါ'
        : 'Enter your new PIN one more time to save';
    } else {
      badge = isMy ? 'အဆင့် ၁ / ၂' : 'Step 1 of 2';
      title = isMy ? 'လက်ရှိ လျှို့ဝှက်နံပါတ် ထည့်ပါ' : 'Enter current PIN';
      subtitle = isMy
        ? 'လျှို့ဝှက်ပုံ ၂ ပုံ မပြောင်းခင် လက်ရှိနံပါတ် ၄ လုံး အရင်အတည်ပြုပါ'
        : 'Confirm your current PIN before updating your recovery pictures';
    }

    return (
      <section className="animate-fade-up pt-1">
        <div className="editorial-card rounded-3xl p-6 text-center">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                clearTransientSecurityState();
                setLedgerView('main');
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF5] px-3 py-1.5 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isMy ? 'နောက်သို့' : 'Back'}</span>
            </button>
            <span className="rounded-full bg-[#FFF7E6] px-3 py-1 text-[11px] font-bold text-[#7A2E4A] ring-1 ring-[#E7B14A]/50">
              {badge}
            </span>
          </div>

          <h1 className="mt-4 text-lg font-bold text-[#521A2F]">{title}</h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7B5B67]">{subtitle}</p>

          <PinKeypad
            pinEntry={pinEntry}
            onDigit={handlePinDigit}
            isMy={isMy}
            disabled={pinBusy}
            errorText={pinError}
          />
        </div>
      </section>
    );
  }

  if (ledgerView === 'update_recovery_pick') {
    return (
      <section className="animate-fade-up pt-1">
        <div className="editorial-card rounded-3xl p-5 text-center">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                clearTransientSecurityState();
                setLedgerView('main');
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#FFFDF5] px-3 py-1.5 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isMy ? 'နောက်သို့' : 'Back'}</span>
            </button>
            <span className="rounded-full bg-[#FFF7E6] px-3 py-1 text-[11px] font-bold text-[#7A2E4A] ring-1 ring-[#E7B14A]/50">
              {recoveryExists
                ? isMy
                  ? 'အဆင့် ၂ / ၂'
                  : 'Step 2 of 2'
                : isMy
                  ? 'စာရိုက်စရာမလို'
                  : 'Zero typing'}
            </span>
          </div>

          <h1 className="mt-3.5 text-lg font-bold text-[#521A2F]">
            {recoveryExists
              ? isMy
                ? 'လျှို့ဝှက်ပုံ ၂ ပုံ အသစ်ရွေးမယ်'
                : 'Choose 2 new recovery pictures'
              : isMy
                ? 'လျှို့ဝှက်ပုံ ၂ ပုံ ရွေးထားမယ်'
                : 'Pick 2 secret recovery pictures'}
          </h1>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#7B5B67]">
            {isMy
              ? 'နံပါတ် ၄ လုံး မေ့သွားတဲ့အခါ ဒီပုံ ၂ ပုံကို အစဉ်လိုက်နှိပ်ပြီး စာရင်းမပျောက်ဘဲ ပြန်ဖွင့်နိုင်ပါမယ်။'
              : 'Tap 2 pictures in order. If you ever forget your PIN, these unlock PIN reset without losing your records.'}
          </p>

          <PictureKeyGrid
            selectedIds={pickedPictures}
            onChange={(ids) => {
              setPickedPictures(ids);
              setPictureError('');
            }}
            onSubmit={handleSaveUpdatedRecovery}
            submitLabel={isMy ? 'လျှို့ဝှက်ပုံ ၂ ပုံ သိမ်းမယ်' : 'Save 2-Picture Recovery Key'}
            isMy={isMy}
            errorText={pictureError}
          />
        </div>
      </section>
    );
  }

  // =========================================================================
  // UNLOCKED PRIVATE SALES LEDGER VIEW (MAIN)
  // =========================================================================
  return (
    <section className="animate-fade-up space-y-4 pt-1">
      {/* Top Bar with Instant 1-Tap Shared-Phone Lock */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="min-w-0 truncate text-xl font-bold tracking-tight text-[#521A2F]">
          {isMy ? 'ကိုယ်ပိုင် အရောင်းစာရင်း' : 'Private Sales Ledger'}
        </h1>
        <button
          type="button"
          onClick={handleLockNow}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#7A2E4A] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#61223A]"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>{isMy ? 'လော့ခ်ချမယ်' : 'Lock Now'}</span>
        </button>
      </div>

      {/* Direct 1-Tap PIN Security Bar (Zero Hidden Submenus) */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setSecurityNotice('');
            clearTransientSecurityState();
            setLedgerView('change_pin_current');
          }}
          className="flex h-10 items-center justify-center gap-1.5 rounded-2xl bg-white px-3 text-xs font-bold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] transition hover:border-[#D76B7F] hover:bg-[#FFF7E6] active:scale-[0.99]"
        >
          <KeyRound className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{isMy ? 'နံပါတ်ပြောင်းမယ်' : 'Change PIN'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSecurityNotice('');
            clearTransientSecurityState();
            setLedgerView(recoveryExists ? 'update_recovery_verify' : 'update_recovery_pick');
          }}
          className="flex h-10 items-center justify-center gap-1.5 rounded-2xl bg-white px-3 text-xs font-bold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] transition hover:border-[#D76B7F] hover:bg-[#FFF7E6] active:scale-[0.99]"
        >
          <ShieldCheck
            className={`h-3.5 w-3.5 shrink-0 ${
              recoveryExists ? 'text-emerald-600' : 'text-[#D9822B]'
            }`}
          />
          <span className="truncate">
            {recoveryExists
              ? isMy
                ? 'ပြန်ဖွင့်ပုံ ပြောင်း'
                : 'Recovery Pics ✓'
              : isMy
                ? 'ပြန်ဖွင့်ပုံ ထည့်မယ်'
                : 'Set Recovery Pics'}
          </span>
        </button>
      </div>

      {/* Confirmation Toast Banner (after PIN Change / Recovery / Backup Save) */}
      {securityNotice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-2.5 rounded-2xl bg-emerald-50 px-3.5 py-3 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span className="leading-relaxed">{securityNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSecurityNotice('')}
            className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
          >
            {isMy ? 'ပိတ်' : 'OK'}
          </button>
        </div>
      )}

      {/* Gentle 1-Tap Reminder if Recovery Pictures Were Skipped */}
      {!recoveryExists && !dismissRecoveryPrompt && (
        <div className="flex items-center justify-between gap-2.5 rounded-2xl bg-[#FFF7E6] px-3.5 py-2.5 ring-1 ring-[#E7B14A]/65">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#521A2F]">
              {isMy ? 'နံပါတ်မေ့ကာကွယ်ပုံ မထည့်ရသေးပါ' : 'Add a Forgot-PIN backup'}
            </p>
            <p className="mt-0.5 text-[11px] text-[#7B5B67]">
              {isMy
                ? 'ပုံ ၂ ပုံ ရွေးထားရင် နံပါတ်မေ့လည်း စာရင်းမပျောက်ပါ'
                : 'Pick 2 secret pictures so you never lose records'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                clearTransientSecurityState();
                setLedgerView('update_recovery_pick');
              }}
              className="rounded-full bg-[#7A2E4A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#61223A]"
            >
              {isMy ? 'ထည့်မယ်' : 'Set Now'}
            </button>
            <button
              type="button"
              aria-label={isMy ? 'နောက်မှ' : 'Dismiss reminder'}
              onClick={() => setDismissRecoveryPrompt(true)}
              className="rounded-full px-1.5 py-1 text-[11px] font-semibold text-[#8C6B77] hover:text-[#521A2F]"
            >
              ✕
            </button>
          </div>
        </div>
      )}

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
