import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Minus, Plus, RotateCcw, ShieldCheck } from 'lucide-react';

const BANKNOTES = [500, 1000, 5000, 10000];

function roundUpTo500(val) {
  if (!val || val <= 0) return 500;
  return Math.ceil(val / 500) * 500;
}

/**
 * Zero-Typing 3-Tap "Protect Your Profit" Fair Price Builder (Stage 2 Core Module).
 *
 * WHY THIS MATTERS FOR RURAL MYANMAR WOMEN:
 * - Hardcoded prices lose money when local oil, jaggery, or fuel costs rise.
 * - No percentages or math required:
 *   1) Tap banknotes for total batch cost (with item-specific hidden-cost reminder)
 *      OR tap "Home-grown / 0 cash" for foraged/backyard crafts (switches to time-value wage).
 *   2) Tap - / + for how many packs/pieces the batch makes -> instant Break-Even Floor.
 *   3) Pick 1 of 3 plain village price tiers (Quick Village / Fair Standard / Gift-Town)
 *      + optional +/- 500 MMK adjust with a live Loss-Shield warning if below break-even.
 */
export default function FairPriceBuilder({ lang = 'my', product, onPriceChange }) {
  const isMy = lang === 'my';

  const saved = product?.savedPricing;
  const defaultBatchCount = saved?.batchCount || product?.typicalBatchCount || 5;
  const defaultZeroCash =
    typeof saved?.zeroCash === 'boolean' ? saved.zeroCash : Boolean(product?.zeroCashFriendly);
  const prepMinutes = product?.prepMinutes || 60;
  const costChecklist = isMy
    ? product?.costChecklistMy || ['ကုန်ကြမ်း', 'ထင်း/ဆီ', 'ထုပ်ပိုးအိတ်']
    : product?.costChecklistEn || ['Ingredients', 'Fuel/oil', 'Packaging'];

  const [zeroCash, setZeroCash] = useState(defaultZeroCash);
  const [batchCost, setBatchCost] = useState(
    typeof saved?.batchCost === 'number' ? saved.batchCost : defaultZeroCash ? 0 : 10000
  );
  const [batchCount, setBatchCount] = useState(defaultBatchCount);
  const [selectedTier, setSelectedTier] = useState(saved?.selectedTier || 'fair'); // 'quick' | 'fair' | 'gift' | 'custom'
  const [customPrice, setCustomPrice] = useState(
    saved?.selectedTier === 'custom' ? saved.sellingPrice : null
  );

  // Sync defaults when user chooses a different product from Stage 1 (respecting restored savedPricing)
  useEffect(() => {
    const s = product?.savedPricing;
    const isZero =
      typeof s?.zeroCash === 'boolean' ? s.zeroCash : Boolean(product?.zeroCashFriendly);
    setZeroCash(isZero);
    setBatchCost(typeof s?.batchCost === 'number' ? s.batchCost : isZero ? 0 : 10000);
    setBatchCount(s?.batchCount || product?.typicalBatchCount || 5);
    setSelectedTier(s?.selectedTier || 'fair');
    setCustomPrice(s?.selectedTier === 'custom' ? s.sellingPrice : null);
  }, [
    product?.id,
    product?.nameMy,
    product?.savedAt,
    product?.typicalBatchCount,
    product?.zeroCashFriendly,
  ]);

  const perUnitCost = zeroCash ? 0 : Math.round(batchCost / Math.max(1, batchCount));

  // For home-grown / zero-cash crafts, estimate fair time-value baseline per piece
  const baseEffortUnit = zeroCash
    ? roundUpTo500((prepMinutes / 60) * 2000)
    : perUnitCost;

  const tiers = [
    {
      id: 'quick',
      labelMy: 'ရွာတွင်း ဈေးချို',
      labelEn: 'Quick Village',
      hintMy: 'အမြန်ရောင်းထွက်ဖို့',
      hintEn: 'Fast local sale',
      price: zeroCash
        ? Math.max(1000, roundUpTo500(baseEffortUnit))
        : Math.max(perUnitCost + 500, roundUpTo500(perUnitCost * 1.25)),
    },
    {
      id: 'fair',
      labelMy: 'သင့်တင့်မျှတဈေး',
      labelEn: 'Fair Standard',
      badgeMy: 'အကြံပြု',
      badgeEn: 'Best',
      hintMy: 'ရောင်းသူရော ဝယ်သူပါ အဆင်ပြေ',
      hintEn: 'Balanced for seller & buyer',
      price: zeroCash
        ? Math.max(1500, roundUpTo500(baseEffortUnit * 1.4))
        : Math.max(perUnitCost + 500, roundUpTo500(perUnitCost * 1.5)),
    },
    {
      id: 'gift',
      labelMy: 'လက်ဆောင် / မြို့ပို့ဈေး',
      labelEn: 'Gift / Town',
      hintMy: 'ထုပ်ပိုးခနဲ့ လက်ရာတန်ဖိုးပါ',
      hintEn: 'Covers extra packing & craft',
      price: zeroCash
        ? Math.max(2000, roundUpTo500(baseEffortUnit * 1.9))
        : Math.max(perUnitCost + 1000, roundUpTo500(perUnitCost * 2.0)),
    },
  ];

  const activeTierObj = tiers.find((t) => t.id === selectedTier) || tiers[1];
  const sellingPrice =
    selectedTier === 'custom' && customPrice !== null ? customPrice : activeTierObj.price;
  const profitPerUnit = sellingPrice - perUnitCost;
  const isBelowCost = !zeroCash && batchCost > 0 && sellingPrice < perUnitCost;

  useEffect(() => {
    if (onPriceChange) {
      onPriceChange({
        sellingPrice,
        perUnitCost,
        profitPerUnit,
        batchCost,
        batchCount,
        zeroCash,
        selectedTier,
        isBelowCost,
      });
    }
  }, [
    sellingPrice,
    perUnitCost,
    profitPerUnit,
    batchCost,
    batchCount,
    zeroCash,
    selectedTier,
    isBelowCost,
    onPriceChange,
  ]);

  const handleAdjustPrice = (delta) => {
    const next = Math.max(500, sellingPrice + delta);
    setSelectedTier('custom');
    setCustomPrice(next);
  };

  return (
    <div className="space-y-4">
      {/* STEP 1: BATCH COST (BANKNOTE TAPS + HIDDEN COST REMINDER) */}
      <div className="rounded-2xl border border-[#E8DCD5] bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#D9822B]">
              {isMy ? 'အဆင့် ၁ • အရင်းတွက်မယ်' : 'Step 1 • Batch Cost'}
            </p>
            <h2 className="mt-0.5 text-base font-bold text-[#62183A]">
              {isMy ? 'ဒီတစ်သုတ် အရင်းဘယ်လောက်ကုန်လဲ?' : 'Total cash spent for this batch?'}
            </h2>
          </div>
          {!zeroCash && batchCost > 0 && (
            <button
              type="button"
              onClick={() => {
                setBatchCost(0);
                setSelectedTier('fair');
                setCustomPrice(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#FDF7F4] px-2 py-1 text-[11px] font-semibold text-[#7D626E] ring-1 ring-[#E8DCD5] hover:text-[#62183A]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{isMy ? 'ပြန်စ' : 'Reset'}</span>
            </button>
          )}
        </div>

        {/* Dynamic hidden-cost checklist from Stage 1 */}
        <p className="mt-2 rounded-xl bg-[#FDF7F4] px-3 py-2 text-xs leading-relaxed text-[#6B4F5C] ring-1 ring-[#E8DCD5]/80">
          <span className="font-semibold text-[#62183A]">
            {isMy ? 'မမေ့နဲ့နော် - ' : 'Remember to include: '}
          </span>
          {costChecklist.join(' • ')}
        </p>

        {/* Zero-cash / Home-grown toggle */}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setZeroCash(false);
              if (batchCost === 0) setBatchCost(10000);
              setSelectedTier('fair');
              setCustomPrice(null);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              !zeroCash
                ? 'bg-[#62183A] text-white shadow-sm'
                : 'bg-[#FDF7F4] text-[#6B4F5C] ring-1 ring-[#E8DCD5]'
            }`}
          >
            {isMy ? 'ငွေကုန်ကျမှုရှိ' : 'Spent cash'}
          </button>
          <button
            type="button"
            onClick={() => {
              setZeroCash(true);
              setBatchCost(0);
              setSelectedTier('fair');
              setCustomPrice(null);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              zeroCash
                ? 'bg-[#62183A] text-white shadow-sm'
                : 'bg-[#FDF7F4] text-[#6B4F5C] ring-1 ring-[#E8DCD5]'
            }`}
          >
            {isMy ? 'အိမ်ထွက်မို့ ငွေမကုန်ဘူး' : 'Home-grown (0 cash)'}
          </button>
        </div>

        {!zeroCash ? (
          <>
            <div className="mt-3 flex items-baseline justify-between rounded-xl bg-[#FDF7F4] px-3.5 py-2.5 ring-1 ring-[#E8DCD5]">
              <span className="text-xs font-medium text-[#7D626E]">
                {isMy ? 'တစ်သုတ်လုံး အရင်း' : 'Total batch cost'}
              </span>
              <span className="text-lg font-extrabold text-[#2A141F]">
                {batchCost.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-4 gap-2">
              {BANKNOTES.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setBatchCost((prev) => prev + amt);
                    setSelectedTier('fair');
                    setCustomPrice(null);
                  }}
                  className="rounded-xl border border-[#D9822B]/45 bg-[#FFF9F2] py-2.5 text-xs font-bold text-[#62183A] shadow-sm transition hover:border-[#D9822B] hover:bg-[#D9822B] hover:text-white active:scale-95"
                >
                  +{amt.toLocaleString()}
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-3 rounded-xl bg-[#FFF9F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#62183A] ring-1 ring-[#D9822B]/35">
            {isMy
              ? `ငွေမကုန်ပေမယ့် သင့်လက်ရာနဲ့ အချိန် (${product?.prepTimeMy || '၁ နာရီ'}) တန်ဖိုးရှိပါတယ် — အောက်မှာ လုပ်အားခဈေး ရွေးပါ။`
              : `Even with 0 cash spent, your time (${product?.prepTimeEn || '~1 hr'}) and skill have value — pick a fair effort price below.`}
          </p>
        )}
      </div>

      {/* STEP 2: HOW MANY PACKS/PIECES -> BREAK-EVEN FLOOR */}
      {!zeroCash && (
        <div className="rounded-2xl border border-[#E8DCD5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#D9822B]">
                {isMy ? 'အဆင့် ၂ • အရေအတွက်' : 'Step 2 • Pack Count'}
              </p>
              <h2 className="mt-0.5 text-sm font-bold text-[#62183A]">
                {isMy ? 'ဘယ်နှထုပ် / ဘယ်နှခု ရလဲ?' : 'How many packs/pieces?'}
              </h2>
              {product?.unitGuideMy && (
                <p className="mt-0.5 text-[11px] text-[#7D626E]">
                  {isMy ? product.unitGuideMy : product.unitGuideEn}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={isMy ? 'လျှော့မယ်' : 'Decrease'}
                onClick={() => {
                  setBatchCount((c) => Math.max(1, c - 1));
                  setSelectedTier('fair');
                  setCustomPrice(null);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF7F4] text-[#62183A] ring-1 ring-[#E8DCD5] hover:border-[#D9822B]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-lg font-extrabold text-[#2A141F]">
                {batchCount}
              </span>
              <button
                type="button"
                aria-label={isMy ? 'တိုးမယ်' : 'Increase'}
                onClick={() => {
                  setBatchCount((c) => Math.min(50, c + 1));
                  setSelectedTier('fair');
                  setCustomPrice(null);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF7F4] text-[#62183A] ring-1 ring-[#E8DCD5] hover:border-[#D9822B]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#62183A]/5 px-3.5 py-2.5 ring-1 ring-[#62183A]/15">
            <span className="text-xs font-semibold text-[#62183A]">
              {isMy ? '၁ ခု အရင်း (ဒီအောက် မရောင်းရ)' : 'Break-even cost per unit'}
            </span>
            <span className="text-sm font-extrabold text-[#62183A]">
              {perUnitCost.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
            </span>
          </div>
        </div>
      )}

      {/* STEP 3: PICK 1 OF 3 FAIR VILLAGE PRICES + LOSS-SHIELD */}
      <div className="rounded-2xl border border-[#E8DCD5] bg-white p-4 shadow-sm">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[#D9822B]">
          {isMy
            ? zeroCash
              ? 'အဆင့် ၂ • မျှတတဲ့ဈေး ရွေးမယ်'
              : 'အဆင့် ၃ • မျှတတဲ့ဈေး ရွေးမယ်'
            : zeroCash
              ? 'Step 2 • Fair Effort Price'
              : 'Step 3 • Pick Fair Price'}
        </p>
        <h2 className="mt-0.5 text-base font-bold text-[#62183A]">
          {isMy ? 'ရောင်းသူရော ဝယ်သူပါ အဆင်ပြေမယ့်ဈေး' : 'Choose a fair selling price'}
        </h2>

        <div className="mt-3 space-y-2">
          {tiers.map((t) => {
            const isActive = selectedTier === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTier(t.id);
                  setCustomPrice(null);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                  isActive
                    ? 'border-[#D9822B] bg-[#FFF9F2] ring-1 ring-[#D9822B]'
                    : 'border-[#E8DCD5] bg-white hover:border-[#D9822B]/60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#2A141F]">
                      {isMy ? t.labelMy : t.labelEn}
                    </span>
                    {t.badgeMy && (
                      <span className="rounded-full bg-[#62183A] px-2 py-0.5 text-[10px] font-bold text-white">
                        {isMy ? t.badgeMy : t.badgeEn}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#7D626E]">
                    {isMy ? t.hintMy : t.hintEn}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-[#62183A]">
                    {t.price.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
                  </span>
                  {isActive && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D9822B] text-white">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Fine-tune +/- 500 MMK + Live Profit / Loss-Shield Summary */}
        <div className="mt-4 rounded-2xl bg-[#FDF7F4] p-3.5 ring-1 ring-[#E8DCD5]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-[#7D626E]">
                {isMy ? 'သတ်မှတ်ရောင်းဈေး' : 'Selected selling price'}
              </p>
              <p className="text-xl font-extrabold text-[#62183A]">
                {sellingPrice.toLocaleString()} {isMy ? 'ကျပ်' : 'MMK'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleAdjustPrice(-500)}
                className="rounded-xl bg-white px-2.5 py-2 text-xs font-bold text-[#62183A] shadow-sm ring-1 ring-[#E8DCD5] hover:border-[#D9822B]"
              >
                -၅၀၀
              </button>
              <button
                type="button"
                onClick={() => handleAdjustPrice(500)}
                className="rounded-xl bg-white px-2.5 py-2 text-xs font-bold text-[#62183A] shadow-sm ring-1 ring-[#E8DCD5] hover:border-[#D9822B]"
              >
                +၅၀၀
              </button>
            </div>
          </div>

          {isBelowCost ? (
            <div
              role="alert"
              className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#E27D86]/20 px-3 py-2 text-xs font-bold text-[#62183A] ring-1 ring-[#E27D86]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#62183A]" />
              <span>
                {isMy
                  ? `သတိ — အရင်း (${perUnitCost.toLocaleString()} ကျပ်) အောက် ရောက်နေလို့ ရောင်းရင် ရှုံးနိုင်ပါတယ်`
                  : `Warning — below your ${perUnitCost.toLocaleString()} MMK break-even cost!`}
              </span>
            </div>
          ) : (
            <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-[#62183A]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#D9822B]" />
              <span>
                {zeroCash
                  ? isMy
                    ? `၁ ခုရောင်းတိုင်း လုပ်အားခဝင်ငွေ +${sellingPrice.toLocaleString()} ကျပ်`
                    : `Net earnings per piece: +${sellingPrice.toLocaleString()} MMK`
                  : isMy
                    ? `မရှုံးပါဘူး — ၁ ခုရောင်းတိုင်း အမြတ် +${profitPerUnit.toLocaleString()} ကျပ်`
                    : `Profit-safe — earns +${profitPerUnit.toLocaleString()} MMK per unit`}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
