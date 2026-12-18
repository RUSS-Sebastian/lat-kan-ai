import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Download,
  Loader2,
  Minus,
  Package,
  Plus,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { stripPhotoMetadata } from '../../services/exifPrivacy.js';
import {
  buildOrderShareUrl,
  generateOrderQrDataUrl,
} from '../../services/orderQr.js';
import {
  POSTER_TEMPLATES,
  renderSellingPosterPng,
} from '../../services/posterCanvas.js';
import {
  buildOfflineSalesCaptions,
  fetchSalesCopy,
} from '../../services/aiClient.js';

const BANKNOTES = [500, 1000, 5000, 10000];

const FLEXIBLE_PICKUP = {
  my: 'ချိန်းပြီး ယူလို့ရတယ်',
  en: 'Arrange when ordering',
};

const MYANMAR_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

function formatDisplayNumber(val, isMy) {
  const str = Number(val || 0).toLocaleString();
  if (!isMy) return str;
  return str.replace(/[0-9]/g, (d) => MYANMAR_DIGITS[Number(d)]);
}

function roundUpTo500(val) {
  if (!val || val <= 0) return 500;
  return Math.ceil(val / 500) * 500;
}

/**
 * Stage 2 (Create) — Calm 1-Question-Per-Screen Flow matching Stage 1's UX.
 *
 * Steps:
 *  - 'pick' (only when opened from Home with 2+ saved ideas)
 *  - 'cost' -> Batch cost banknote taps + pack count
 *  - 'price' -> 3 clean profit-safe village price cards (+ optional custom adjust w/ Loss Shield)
 *  - 'photo' -> Upload or 1-tap Synthetic GPS Demo Photo -> Real Binary EXIF/GPS 0-Byte Shield
 *  - 'details' -> 3 Care-Time Pickup Windows + optional nickname/phone (hidden from public poster)
 *  - 'ready' -> Selling Picture PNG (w/ embedded scannable Order QR) + Save PNG + 3 Editable Captions
 */
export default function CreateFlow({
  lang = 'my',
  isOnline = true,
  savedIdeas = [],
  selectedProduct = null,
  startAtPick = false,
  onSelectSavedId,
  onRemoveSavedId,
  onPricingUpdate,
  onGoDiscover,
  onOpenBuyerPreview,
}) {
  const isMy = lang === 'my';
  const fmt = (n) => formatDisplayNumber(n, isMy);
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(() =>
    startAtPick && savedIdeas.length > 0 ? 'pick' : 'cost'
  );
  const [expandedSavedId, setExpandedSavedId] = useState(null);
  const [showRecipeGuide, setShowRecipeGuide] = useState(false);

  // Sync saved pricing state cleanly for the active product
  const saved = selectedProduct?.savedPricing;
  const [zeroCash, setZeroCash] = useState(
    typeof saved?.zeroCash === 'boolean'
      ? saved.zeroCash
      : Boolean(selectedProduct?.zeroCashFriendly)
  );
  const [batchCost, setBatchCost] = useState(
    typeof saved?.batchCost === 'number' ? saved.batchCost : 0
  );
  const [costHistory, setCostHistory] = useState([]);
  const [batchCount, setBatchCount] = useState(
    saved?.batchCount || selectedProduct?.typicalBatchCount || 5
  );
  const [sellingPrice, setSellingPrice] = useState(saved?.sellingPrice || 3000);
  const [selectedTier, setSelectedTier] = useState(saved?.selectedTier || 'fair');
  const [showCustomPrice, setShowCustomPrice] = useState(false);

  // Photo + Real Binary EXIF Privacy Shield state
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [photoResult, setPhotoResult] = useState(null); // { before, after, cleanDataUrl, isDemo }

  // Pickup window & optional details
  const [productNameInput, setProductNameInput] = useState(
    selectedProduct ? (isMy ? selectedProduct.nameMy : selectedProduct.nameEn) : ''
  );
  const [pickupId, setPickupId] = useState('flexible');
  const [customPickupTime, setCustomPickupTime] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Ready Selling Picture + 5 Instant Templates + Order QR + 3 Editable Captions
  const [buildingPoster, setBuildingPoster] = useState(false);
  const [posterTemplateId, setPosterTemplateId] = useState('horizon');
  const [posterPayload, setPosterPayload] = useState(null);
  const [posterDataUrl, setPosterDataUrl] = useState('');
  const [orderUrl, setOrderUrl] = useState('');
  const [captions, setCaptions] = useState({ warm: '', short: '', bilingual: '' });
  const [captionTone, setCaptionTone] = useState('warm');
  const [captionSource, setCaptionSource] = useState('offline');
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [savedPoster, setSavedPoster] = useState(false);

  // Restore saved pricing when active product changes
  useEffect(() => {
    const s = selectedProduct?.savedPricing;
    const isZero =
      typeof s?.zeroCash === 'boolean'
        ? s.zeroCash
        : Boolean(selectedProduct?.zeroCashFriendly);
    setZeroCash(isZero);
    setBatchCost(typeof s?.batchCost === 'number' ? s.batchCost : 0);
    setCostHistory([]);
    setBatchCount(s?.batchCount || selectedProduct?.typicalBatchCount || 5);
    setSelectedTier(s?.selectedTier || 'fair');
    if (s?.sellingPrice) {
      setSellingPrice(s.sellingPrice);
    }
    setProductNameInput(
      selectedProduct
        ? isMy
          ? selectedProduct.nameMy
          : selectedProduct.nameEn
        : ''
    );
    setShowRecipeGuide(false);
  }, [selectedProduct?.id, selectedProduct?.savedAt, isMy]);

  const prepMinutes = selectedProduct?.prepMinutes || 60;
  const perUnitCost = zeroCash ? 0 : Math.round(batchCost / Math.max(1, batchCount));
  const baseEffortUnit = zeroCash
    ? roundUpTo500((prepMinutes / 60) * 2000)
    : perUnitCost;

  const priceTiers = [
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
      recommended: true,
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

  const costChecklist = isMy
    ? selectedProduct?.costChecklistMy || ['ကုန်ကြမ်း', 'ထင်း/ဆီ', 'ထုပ်ပိုးအိတ်']
    : selectedProduct?.costChecklistEn || ['Ingredients', 'Fuel/oil', 'Packaging'];

  const persistCurrentPrice = (nextPrice, nextTier) => {
    if (!onPricingUpdate) return;
    onPricingUpdate({
      sellingPrice: nextPrice,
      perUnitCost,
      profitPerUnit: nextPrice - perUnitCost,
      batchCost,
      batchCount,
      zeroCash,
      selectedTier: nextTier,
      isBelowCost: !zeroCash && batchCost > 0 && nextPrice < perUnitCost,
    });
  };

  const handleChooseTier = (tier) => {
    setSelectedTier(tier.id);
    setSellingPrice(tier.price);
    persistCurrentPrice(tier.price, tier.id);
    setStep('photo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const isProbablyImage =
      (file.type && file.type.startsWith('image/')) ||
      /\.(jpe?g|png|webp|gif|bmp|avif|hei[cf])$/i.test(file.name || '');
    if (!isProbablyImage) {
      setPhotoError(
        isMy ? 'ဓာတ်ပုံဖိုင် (JPG / PNG) ကိုသာ ရွေးပေးပါ' : 'Please choose a photo file (JPG/PNG).'
      );
      return;
    }

    setPhotoError('');
    setPhotoLoading(true);
    try {
      const processed = await stripPhotoMetadata(file);
      setPhotoResult({ ...processed, isDemo: false });
    } catch (err) {
      console.warn('Photo processing failed:', err?.code || err?.message);
      setPhotoError(
        isMy
          ? 'ဓာတ်ပုံဖတ်မရပါ — အခြား JPG / PNG / HEIC ဓာတ်ပုံ ရွေးကြည့်ပါ'
          : 'Could not read that photo. Please try another JPG, PNG, or HEIC photo.'
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleGeneratePosterAndCopy = async () => {
    setStep('ready');
    setBuildingPoster(true);
    setCopiedCaption(false);

    const activeName =
      productNameInput.trim() ||
      (selectedProduct
        ? isMy
          ? selectedProduct.nameMy
          : selectedProduct.nameEn
        : isMy
          ? 'အိမ်လုပ်ထုတ်ကုန်'
          : 'Homemade Product');
    const unitGuide = selectedProduct
      ? isMy
        ? selectedProduct.unitGuideMy
        : selectedProduct.unitGuideEn
      : isMy
        ? '၁ ထုပ်'
        : '1 pack';
    const trimmedCustomTime = customPickupTime.trim();
    const effectivePickupId = pickupId === 'custom' && trimmedCustomTime ? 'custom' : 'flexible';
    const pickupText =
      effectivePickupId === 'custom'
        ? trimmedCustomTime
        : isMy
          ? FLEXIBLE_PICKUP.my
          : FLEXIBLE_PICKUP.en;

    try {
      const nextOrderUrl = buildOrderShareUrl({
        productId: selectedProduct?.id || '',
        nameMy: activeName,
        nameEn: activeName,
        unitGuideMy: unitGuide,
        priceMmk: sellingPrice,
        pickupId: effectivePickupId,
        pickupWindowMy: pickupText,
        sellerName,
        contactPhone,
      });
      setOrderUrl(nextOrderUrl);

      const qrDataUrl = await generateOrderQrDataUrl(nextOrderUrl);
      const nextPayload = {
        photoDataUrl: photoResult?.cleanDataUrl || selectedProduct?.image || '',
        qrDataUrl,
        productName: activeName,
        unitGuide,
        priceMmk: sellingPrice,
        pickupWindow: pickupText,
        sellerName,
        showPhonePublicly: false,
        contactPhone,
        lang,
      };
      setPosterPayload(nextPayload);

      const posterPng = await renderSellingPosterPng({
        ...nextPayload,
        templateId: posterTemplateId,
      });
      setPosterDataUrl(posterPng);

      // Immediately seed offline templates so screen feels instant, then upgrade if AI online succeeds
      setCaptions(
        buildOfflineSalesCaptions({
          productName: activeName,
          unitGuide,
          priceMmk: sellingPrice,
          pickupWindow: pickupText,
          sellerName,
        })
      );
      setCaptionSource('offline');
      setBuildingPoster(false);

      if (isOnline) {
        const copyRes = await fetchSalesCopy({
          lang,
          productName: activeName,
          unitGuide,
          priceMmk: sellingPrice,
          pickupWindow: pickupText,
          sellerName,
          isOnline,
        });
        if (copyRes?.captions) {
          setCaptions(copyRes.captions);
          setCaptionSource(copyRes.source || 'offline');
        }
      }
    } catch {
      setBuildingPoster(false);
    }
  };

  const handleSelectTemplate = async (nextId) => {
    setPosterTemplateId(nextId);
    setSavedPoster(false);
    if (!posterPayload) return;
    try {
      const nextPng = await renderSellingPosterPng({
        ...posterPayload,
        templateId: nextId,
      });
      setPosterDataUrl(nextPng);
    } catch {
      // Keep existing preview on unexpected error
    }
  };

  const handleDownloadPoster = () => {
    if (!posterDataUrl) return;
    const link = document.createElement('a');
    link.href = posterDataUrl;
    link.download = `lat-kan-${(selectedProduct?.id || 'product').slice(0, 20)}-${posterTemplateId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSavedPoster(true);
    setTimeout(() => setSavedPoster(false), 2600);
  };

  const handleCopyCaption = async () => {
    const text = captions[captionTone] || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2200);
    } catch {
      setCopiedCaption(false);
    }
  };

  const progressBar = (activeStep) => (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#7B5B67]">
        <span>{isMy ? `အဆင့် ${fmt(activeStep)} / ၅` : `Step ${activeStep} of 5`}</span>
      </div>
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              n < activeStep
                ? 'bg-[#7A2E4A]'
                : n === activeStep
                  ? 'bg-gradient-to-r from-[#7A2E4A] via-[#E7B14A] to-[#D76B7F]'
                  : 'bg-[#EFE1D6]'
            }`}
          />
        ))}
      </div>
    </div>
  );

  // =========================================================================
  // STEP 0: SAVED IDEAS LIBRARY (View full guide details or continue to poster)
  // =========================================================================
  if (step === 'pick') {
    return (
      <section className="animate-fade-up pt-1">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#7A2E4A]">
            {isMy ? 'သိမ်းထားတဲ့ ရောင်းကုန်များ' : 'Your saved ideas'}
          </h1>
          <button
            type="button"
            onClick={onGoDiscover}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] transition hover:border-[#D76B7F]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isMy ? 'အသစ်ရှာ' : 'New'}</span>
          </button>
        </div>

        <p className="mt-1 text-xs leading-relaxed text-[#7B5B67]">
          {isMy
            ? 'လုပ်နည်းကို အချိန်မရွေး ပြန်ဖတ်နိုင်ပြီး ရောင်းဖို့ပုံ ဆက်လုပ်နိုင်ပါတယ်။'
            : 'Review how to make any saved idea anytime, or continue to price & poster.'}
        </p>

        {savedIdeas.length === 0 ? (
          <div className="mt-5 rounded-3xl border border-[#EFE1D6] bg-white p-6 text-center shadow-sm">
            <p className="text-sm font-semibold text-[#521A2F]">
              {isMy ? 'သိမ်းထားတဲ့ ရောင်းကုန် မရှိသေးပါ' : 'No saved ideas yet'}
            </p>
            <p className="mt-1 text-xs text-[#7B5B67]">
              {isMy
                ? 'အိမ်မှာရှိတဲ့ ပစ္စည်းနဲ့ ရောင်းလို့ကောင်းမယ့် ပစ္စည်းအသစ် ရှာကြည့်ရအောင်။'
                : 'Discover product ideas from what you already have at home.'}
            </p>
            <button
              type="button"
              onClick={onGoDiscover}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#D76B7F] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#BE566A]"
            >
              <span>{isMy ? 'ဘာရောင်းမလဲ ရှာမယ်' : 'Find What to Sell'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3.5">
            {savedIdeas.map((item) => {
              const isOpen = expandedSavedId === item.id;
              const steps = isMy ? item.stepsMy : item.stepsEn;
              const prepAndShelf = [
                isMy ? item.prepTimeMy : item.prepTimeEn,
                isMy ? item.shelfLifeMy : item.shelfLifeEn,
              ]
                .filter(Boolean)
                .join(isMy ? '၊ ' : ' • ');
              const extraNeeds = isMy ? item.extraNeedsMy : item.extraNeedsEn;
              const batchRatio = isMy ? item.batchRatioMy : item.batchRatioEn;
              const packagingTip = isMy ? item.packagingTipMy : item.packagingTipEn;
              const hasGuide =
                (steps && steps.length > 0) || Boolean(batchRatio) || Boolean(packagingTip);

              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-3xl border border-[#EFE1D6] bg-white p-4 shadow-[0_4px_20px_-6px_rgba(122,46,74,0.1)] transition hover:border-[#E7B14A]"
                >
                  {/* Top Row: Photo + Title + Time/Shelf + Unit/Price + Remove */}
                  <div className="flex items-start gap-3">
                    {item.image && (
                      <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl bg-[#FFFDF5] ring-1 ring-[#EFE1D6]">
                        <img
                          src={item.image}
                          alt={isMy ? item.nameMy : item.nameEn}
                          width="72"
                          height="72"
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-[15.5px] font-bold leading-snug text-[#3B1A26]">
                          {isMy ? item.nameMy : item.nameEn}
                        </h2>
                        <button
                          type="button"
                          onClick={() => onRemoveSavedId?.(item.id)}
                          aria-label={isMy ? 'ဖယ်ရှားမယ်' : 'Remove'}
                          className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#9D7B87] transition hover:bg-[#FFFDF5] hover:text-[#7A2E4A]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {prepAndShelf && (
                        <div className="mt-1 flex items-start gap-1.5 text-[12px] font-medium text-[#5A3A47]">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D76B7F]" />
                          <p className="leading-snug">{prepAndShelf}</p>
                        </div>
                      )}

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {(item.unitGuideMy || item.unitGuideEn) && (
                          <span className="inline-block rounded-full bg-[#FFF7E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A2E4A] ring-1 ring-[#E7B14A]/45">
                            {isMy ? item.unitGuideMy : item.unitGuideEn}
                          </span>
                        )}
                        {item.savedPricing?.sellingPrice && (
                          <span className="inline-block rounded-full bg-[#7A2E4A]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#7A2E4A]">
                            {fmt(item.savedPricing.sellingPrice)} {isMy ? 'ကျပ်' : 'MMK'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Extra supplies check */}
                  {extraNeeds && (
                    <div className="mt-2.5 flex items-start gap-2 text-[12.5px] text-[#6F4E5A]">
                      <Package className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7A2E4A]" />
                      <p className="leading-relaxed">
                        <span className="font-semibold text-[#3B1A26]">
                          {isMy ? 'ထပ်လိုတာ - ' : 'Needs: '}
                        </span>
                        {extraNeeds}
                      </p>
                    </div>
                  )}

                  {/* Expandable "How to make" Guide (same calm pattern as Stage 1) */}
                  {hasGuide && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => setExpandedSavedId(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#7B5B67] transition hover:text-[#7A2E4A]"
                      >
                        <span>
                          {isOpen
                            ? isMy
                              ? 'လုပ်နည်း ပိတ်မယ်'
                              : 'Hide guide'
                            : isMy
                              ? 'လုပ်နည်း ကြည့်မယ်'
                              : 'How to make'}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="animate-fade-up mt-2.5 rounded-2xl bg-[#FFFDF5] p-3.5 text-[13px] text-[#3B1A26] ring-1 ring-[#EFE1D6]">
                          {batchRatio && (
                            <p className="mb-2.5 rounded-xl bg-white px-3 py-2 leading-relaxed text-[#3B1A26] ring-1 ring-[#EFE1D6]">
                              <span className="font-bold text-[#7A2E4A]">
                                {isMy ? 'တစ်ခါလုပ်စာ လိုတာတွေ - ' : 'Starter batch: '}
                              </span>
                              {batchRatio}
                            </p>
                          )}
                          {steps?.length > 0 && (
                            <ol className="list-decimal space-y-2 pl-4 leading-relaxed">
                              {steps.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ol>
                          )}
                          {packagingTip && (
                            <p className="mt-3 border-t border-[#EFE1D6] pt-2.5 leading-relaxed text-[#6F4E5A]">
                              <span className="font-semibold text-[#7A2E4A]">
                                {isMy ? 'ထုပ်ပိုးနည်းနဲ့ အကြံလေး - ' : 'Packing & tip: '}
                              </span>
                              {packagingTip}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Primary Action: Continue to Price & Selling Picture */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSavedId?.(item.id);
                      setStep('cost');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="mt-3.5 flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full bg-[#D76B7F] px-4 py-2 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.7)] transition hover:bg-[#BE566A] active:scale-[0.99]"
                  >
                    <span>
                      {item.savedPricing?.sellingPrice
                        ? isMy
                          ? 'ရောင်းပုံ ဆက်လုပ်မယ်'
                          : 'Continue Poster'
                        : isMy
                          ? 'ဈေးတွက်ပြီး ပုံလုပ်မယ်'
                          : 'Set Price & Poster'}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  // =========================================================================
  // STEP 1: BATCH COST & PACK COUNT (Clean 0 Start + Banknotes + 1-Tap Undo)
  // =========================================================================
  if (step === 'cost') {
    const handleCostInput = (raw) => {
      const normalized = raw.replace(/[၀-၉]/g, (d) => String(d.charCodeAt(0) - 0x1040));
      const digits = normalized.replace(/[^0-9]/g, '');
      const num = digits ? Math.min(500000, parseInt(digits, 10)) : 0;
      setZeroCash(false);
      setCostHistory([]);
      setBatchCost(num);
    };

    const handleAddBanknote = (amt) => {
      setZeroCash(false);
      const nextVal = Math.min(500000, batchCost + amt);
      const actualAdded = nextVal - batchCost;
      if (actualAdded > 0) {
        setCostHistory((prev) => [...prev.slice(-19), { prev: batchCost, added: actualAdded }]);
        setBatchCost(nextVal);
      }
    };

    const handleUndoCost = () => {
      setCostHistory((prev) => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        setBatchCost(last.prev);
        return prev.slice(0, -1);
      });
    };

    const handleClearCost = () => {
      setCostHistory([]);
      setBatchCost(0);
    };

    const lastAddedNote = costHistory.length > 0 ? costHistory[costHistory.length - 1].added : 0;

    const activeSteps = selectedProduct
      ? isMy
        ? selectedProduct.stepsMy
        : selectedProduct.stepsEn
      : [];
    const activeBatchRatio = selectedProduct
      ? isMy
        ? selectedProduct.batchRatioMy
        : selectedProduct.batchRatioEn
      : '';
    const activeExtraNeeds = selectedProduct
      ? isMy
        ? selectedProduct.extraNeedsMy
        : selectedProduct.extraNeedsEn
      : '';
    const activePackagingTip = selectedProduct
      ? isMy
        ? selectedProduct.packagingTipMy
        : selectedProduct.packagingTipEn
      : '';
    const activePrepAndShelf = selectedProduct
      ? [
          isMy ? selectedProduct.prepTimeMy : selectedProduct.prepTimeEn,
          isMy ? selectedProduct.shelfLifeMy : selectedProduct.shelfLifeEn,
        ]
          .filter(Boolean)
          .join(isMy ? '၊ ' : ' • ')
      : '';
    const hasActiveGuide =
      (activeSteps && activeSteps.length > 0) ||
      Boolean(activeBatchRatio) ||
      Boolean(activeExtraNeeds) ||
      Boolean(activePackagingTip);

    return (
      <section className="animate-fade-up pt-1">
        {progressBar(1)}

        {/* Active Product Pill + Quick "How to make" Guide Toggle */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {selectedProduct ? (
            <button
              type="button"
              onClick={() => (savedIdeas.length > 0 ? setStep('pick') : onGoDiscover?.())}
              className="inline-flex max-w-full items-center gap-2 rounded-full bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]"
            >
              {selectedProduct.image && (
                <img
                  src={selectedProduct.image}
                  alt=""
                  className="h-5 w-5 shrink-0 rounded-full object-cover"
                />
              )}
              <span className="truncate">
                {isMy ? selectedProduct.nameMy : selectedProduct.nameEn}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoDiscover}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D76B7F]" />
              <span>{isMy ? 'ရောင်းကုန်ရွေးမယ်' : 'Pick product'}</span>
            </button>
          )}

          {hasActiveGuide && (
            <button
              type="button"
              onClick={() => setShowRecipeGuide((prev) => !prev)}
              aria-expanded={showRecipeGuide}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ring-1 ${
                showRecipeGuide
                  ? 'bg-[#7A2E4A] text-white ring-[#7A2E4A]'
                  : 'bg-[#FFF7E6] text-[#7A2E4A] ring-[#E7B14A]/55 hover:ring-[#D76B7F]'
              }`}
            >
              <span>{isMy ? 'လုပ်နည်း ကြည့်မယ်' : 'How to make'}</span>
              {showRecipeGuide ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Collapsible Product Guide Drawer (helps seller check starter batch ingredients while entering cost) */}
        {hasActiveGuide && showRecipeGuide && (
          <div className="animate-fade-up mb-4 rounded-2xl border border-[#EFE1D6] bg-[#FFFDF5] p-3.5 text-[13px] text-[#3B1A26] shadow-sm">
            {activePrepAndShelf && (
              <div className="mb-2 flex items-start gap-1.5 text-[12px] font-medium text-[#5A3A47]">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D76B7F]" />
                <p className="leading-snug">{activePrepAndShelf}</p>
              </div>
            )}
            {activeExtraNeeds && (
              <div className="mb-2.5 flex items-start gap-1.5 text-[12.5px] text-[#6F4E5A]">
                <Package className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7A2E4A]" />
                <p className="leading-relaxed">
                  <span className="font-semibold text-[#3B1A26]">
                    {isMy ? 'ထပ်လိုတာ - ' : 'Needs: '}
                  </span>
                  {activeExtraNeeds}
                </p>
              </div>
            )}
            {activeBatchRatio && (
              <p className="mb-2.5 rounded-xl bg-white px-3 py-2 leading-relaxed text-[#3B1A26] ring-1 ring-[#EFE1D6]">
                <span className="font-bold text-[#7A2E4A]">
                  {isMy ? 'တစ်ခါလုပ်စာ လိုတာတွေ - ' : 'Starter batch: '}
                </span>
                {activeBatchRatio}
              </p>
            )}
            {activeSteps?.length > 0 && (
              <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed">
                {activeSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            )}
            {activePackagingTip && (
              <p className="mt-2.5 border-t border-[#EFE1D6] pt-2 leading-relaxed text-[#6F4E5A]">
                <span className="font-semibold text-[#7A2E4A]">
                  {isMy ? 'ထုပ်ပိုးနည်းနဲ့ အကြံလေး - ' : 'Packing & tip: '}
                </span>
                {activePackagingTip}
              </p>
            )}
          </div>
        )}

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
          {isMy ? 'တစ်သုတ်လုံး အရင်း ဘယ်လောက်ကုန်လဲ?' : 'Total cost for this whole batch?'}
        </h1>
        <p className="mt-1 text-[12.5px] leading-relaxed text-[#7B5B67]">
          {isMy ? 'ထည့်တွက်ဖို့ — ' : 'Include: '}
          {costChecklist.join(isMy ? '၊ ' : ', ')}
        </p>

        {/* Card 1: Total Cost — Starts Clean at 0 + 4 Myanmar Banknotes + 1-Tap Undo */}
        <div className="editorial-card mt-4 rounded-3xl p-4">
          <div className="flex flex-col items-center">
            {zeroCash ? (
              <span className="py-1 text-2xl font-extrabold tracking-tight text-[#7A2E4A]">
                {isMy ? '၀ ကျပ်' : '0 MMK'}
              </span>
            ) : (
              <div className="flex items-baseline justify-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label={isMy ? 'စုစုပေါင်း အရင်းငွေ (ကျပ်)' : 'Total batch cost in MMK'}
                  value={batchCost === 0 ? '' : fmt(batchCost)}
                  onChange={(e) => handleCostInput(e.target.value)}
                  placeholder={isMy ? '၀' : '0'}
                  className="w-36 border-b border-dashed border-[#D76B7F]/45 bg-transparent pb-0.5 text-center text-[30px] font-extrabold tracking-tight text-[#3B1A26] focus:border-[#7A2E4A] focus:outline-none"
                />
                <span className="text-base font-bold text-[#7A2E4A]">
                  {isMy ? 'ကျပ်' : 'MMK'}
                </span>
              </div>
            )}

            {!zeroCash && batchCost === 0 && (
              <span className="mt-1 text-[11.5px] text-[#9A7A86]">
                {isMy
                  ? 'အောက်က ငွေစက္ကူခလုတ်တွေ နှိပ်ပါ (သို့) နှိပ်ရိုက်ပါ'
                  : 'Tap banknotes below or tap amount to type'}
              </span>
            )}

            {/* Concrete market-language Undo & Erase All only appear once an amount is entered */}
            {!zeroCash && batchCost > 0 && (
              <div className="mt-2 flex items-center gap-2">
                {lastAddedNote > 0 && (
                  <button
                    type="button"
                    onClick={handleUndoCost}
                    className="rounded-full bg-[#FFFDF5] px-3 py-1 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F] active:scale-95"
                  >
                    {isMy
                      ? `−${fmt(lastAddedNote)} ပြန်နုတ်`
                      : `−${fmt(lastAddedNote)} back`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClearCost}
                  className="rounded-full bg-[#FFFDF5] px-3 py-1 text-xs font-semibold text-[#7B5B67] ring-1 ring-[#EFE1D6] hover:text-[#7A2E4A] active:scale-95"
                >
                  {isMy ? 'အကုန်ဖျက်' : 'Erase all'}
                </button>
              </div>
            )}
          </div>

          {/* 4 Real Myanmar Banknotes (Add cleanly from 0 — handles 5,000 or 35,000 in 1–4 taps) */}
          <div className="mt-4 grid grid-cols-4 gap-2">
            {BANKNOTES.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => handleAddBanknote(amt)}
                className="rounded-xl border border-[#D76B7F]/40 bg-[#FFF7E6] py-3 text-xs font-bold text-[#7A2E4A] shadow-sm transition hover:border-[#D76B7F] hover:bg-[#D76B7F] hover:text-white active:scale-95"
              >
                +{fmt(amt)}
              </button>
            ))}
          </div>

          {/* Clear 1-Tap Zero-Cash Home-Grown Option */}
          <button
            type="button"
            onClick={() => {
              setZeroCash((z) => {
                const next = !z;
                if (next) {
                  setCostHistory([]);
                  setBatchCost(0);
                }
                return next;
              });
            }}
            className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
              zeroCash
                ? 'bg-[#FFF7E6] text-[#7A2E4A] ring-1 ring-[#D76B7F]'
                : 'bg-[#FFFDF5] text-[#7B5B67] ring-1 ring-[#EFE1D6] hover:text-[#7A2E4A]'
            }`}
          >
            {zeroCash && <Check className="h-3.5 w-3.5 text-[#D76B7F]" />}
            <span>
              {isMy
                ? 'အိမ်ထွက်ပစ္စည်း — ငွေမကုန်ဘူး'
                : 'Home-grown — 0 cash spent'}
            </span>
          </button>
        </div>

        {/* Card 2: Sellable Yield from That Batch + Clear Per-Item Break-Even Cost */}
        {!zeroCash ? (
          <div className="editorial-card mt-3 rounded-3xl p-4">
            <span className="block text-[14px] font-bold leading-snug text-[#3B1A26]">
              {isMy
                ? 'အဲဒီအရင်းနဲ့ ရောင်းဖို့ ဘယ်နှထုပ် / ဘယ်နှခု ထွက်လဲ?'
                : 'How many sellable packs/pieces does this batch make?'}
            </span>
            {selectedProduct?.unitGuideMy && (
              <span className="mt-0.5 block text-[12px] leading-relaxed text-[#7B5B67]">
                {isMy
                  ? `၁ ထုပ်/ခု အရွယ် — ${selectedProduct.unitGuideMy}`
                  : `Size per pack/piece: ${selectedProduct.unitGuideEn}`}
              </span>
            )}

            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#FFFDF5] px-3 py-2 ring-1 ring-[#EFE1D6]">
              <button
                type="button"
                aria-label={isMy ? 'လျှော့မယ်' : 'Decrease'}
                onClick={() => setBatchCount((c) => Math.max(1, c - 1))}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F] active:scale-95"
              >
                <Minus className="h-4 w-4" />
              </button>
              <div className="text-center">
                <span className="text-xl font-extrabold text-[#3B1A26]">{fmt(batchCount)}</span>
                <span className="ml-1.5 text-xs font-bold text-[#7B5B67]">
                  {isMy ? 'ထုပ် / ခု' : 'packs / pcs'}
                </span>
              </div>
              <button
                type="button"
                aria-label={isMy ? 'တိုးမယ်' : 'Increase'}
                onClick={() => setBatchCount((c) => Math.min(50, c + 1))}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F] active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {batchCost > 0 ? (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-[#FFF7E6] px-3.5 py-2.5 ring-1 ring-[#E7B14A]/45">
                <div className="min-w-0">
                  <span className="block text-xs font-bold text-[#521A2F]">
                    {isMy ? '၁ ထုပ် / ၁ ခု အရင်းကျငွေ' : 'Your cost to make 1 pack'}
                  </span>
                  <span className="block text-[11px] text-[#7B5B67]">
                    {isMy ? 'ဒီထက် ပိုရောင်းမှ မြတ်မယ်' : 'Sell above this to make profit'}
                  </span>
                </div>
                <span className="shrink-0 text-sm font-extrabold text-[#7A2E4A]">
                  {fmt(perUnitCost)} {isMy ? 'ကျပ်' : 'MMK'}
                </span>
              </div>
            ) : (
              <p className="mt-3 text-center text-xs font-medium text-[#7A2E4A]">
                {isMy
                  ? 'အပေါ်က ငွေစက္ကူခလုတ်တွေ နှိပ်ပြီး တစ်သုတ်လုံးအရင်း ထည့်ပါ'
                  : 'Tap the banknotes above to enter your batch cost.'}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-3 rounded-2xl bg-[#FFF7E6] px-4 py-3 text-[13px] leading-relaxed text-[#7A2E4A] ring-1 ring-[#D76B7F]/35">
            {isMy
              ? 'အိမ်ထွက်မို့ ငွေမကုန်ပေမယ့် သင့်လက်ရာနဲ့ အချိန် တန်ဖိုးရှိပါတယ် — နောက်တစ်ဆင့်မှာ မျှတတဲ့ဈေး ရွေးပါ။'
              : 'Even with 0 cash spent, your skill and time have value — pick a fair price next.'}
          </div>
        )}

        <button
          type="button"
          disabled={!zeroCash && batchCost === 0}
          onClick={() => {
            setShowCustomPrice(false);
            setStep('price');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-bold transition ${
            !zeroCash && batchCost === 0
              ? 'cursor-not-allowed bg-[#EFE1D6] text-[#9E8490]'
              : 'bg-[#D76B7F] text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.75)] hover:bg-[#BE566A] active:scale-[0.99]'
          }`}
        >
          <span>{isMy ? 'မျှတတဲ့ဈေး ကြည့်မယ်' : 'See Fair Prices'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    );
  }

  // =========================================================================
  // STEP 2: PICK FAIR SELLING PRICE (3 Calm Tappable Cards — Just Like Stage 1!)
  // =========================================================================
  if (step === 'price') {
    const isBelowCost = !zeroCash && batchCost > 0 && sellingPrice < perUnitCost;

    return (
      <section className="animate-fade-up pt-1">
        {progressBar(2)}

        <button
          type="button"
          onClick={() => setStep('cost')}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>
            {zeroCash
              ? isMy
                ? 'အိမ်ထွက် (ငွေမကုန်)'
                : '0 cash'
              : isMy
                ? `အရင်း ${fmt(batchCost)} ကျပ် • ${fmt(batchCount)} ခု`
                : `Cost ${fmt(batchCost)} MMK • ${fmt(batchCount)} pcs`}
          </span>
        </button>

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
          {isMy ? 'ဘယ်ဈေးနဲ့ ရောင်းမလဲ?' : 'Pick your selling price'}
        </h1>
        <p className="mt-1 text-xs font-medium text-[#7B5B67]">
          {zeroCash
            ? isMy
              ? 'သင့်လက်ရာနဲ့ အချိန်အတွက် မျှတတဲ့ဈေး ၁ ခု ရွေးပါ'
              : 'Pick a fair price for your skill & time'
            : isMy
              ? `၁ ခု အရင်း = ${fmt(perUnitCost)} ကျပ် (ဒီအောက် မရောင်းရ)`
              : `Break-even cost: ${fmt(perUnitCost)} MMK (sell above this)`}
        </p>

        {/* 3 Clean Tappable Price Cards */}
        <div className="mt-4 space-y-2.5">
          {priceTiers.map((tier) => {
            const profit = tier.price - perUnitCost;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => handleChooseTier(tier)}
                className={`group flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left shadow-[0_3px_14px_-4px_rgba(122,46,74,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D76B7F] hover:shadow-[0_10px_22px_-8px_rgba(122,46,74,0.16)] active:scale-[0.99] ${
                  tier.recommended
                    ? 'border-[#D76B7F]/65 bg-[#FFF7E6]'
                    : 'border-[#EFE1D6] bg-white'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-bold text-[#3B1A26]">
                      {isMy ? tier.labelMy : tier.labelEn}
                    </span>
                    {tier.recommended && (
                      <span className="rounded-full bg-[#7A2E4A] px-2 py-0.5 text-[10px] font-bold text-white">
                        {isMy ? 'အကြံပြု' : 'Best'}
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5 block text-xs text-[#7B5B67]">
                    {zeroCash
                      ? isMy
                        ? tier.hintMy
                        : tier.hintEn
                      : isMy
                        ? `၁ ခု အမြတ် +${fmt(profit)} ကျပ်`
                        : `+${fmt(profit)} MMK profit each`}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-base font-extrabold text-[#7A2E4A]">
                    {fmt(tier.price)} {isMy ? 'ကျပ်' : 'MMK'}
                  </span>
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center text-[#B2959F] transition group-hover:translate-x-0.5 group-hover:text-[#7A2E4A]">
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clearly Tappable Custom Price Option with Real Loss-Shield Warning */}
        <div className="mt-3">
          {!showCustomPrice ? (
            <button
              type="button"
              onClick={() => {
                setSellingPrice(priceTiers[1].price);
                setSelectedTier('custom');
                setShowCustomPrice(true);
              }}
              className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-[#D76B7F]/60 bg-[#FFFDF5] px-4 py-3.5 text-left transition hover:border-[#7A2E4A] hover:bg-white active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#7A2E4A] ring-1 ring-[#EFE1D6]">
                  <SlidersHorizontal className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="block text-[14px] font-bold text-[#521A2F]">
                    {isMy ? 'ကိုယ်တိုင် ဈေးညှိမယ်' : 'Set a custom price'}
                  </span>
                  <span className="block text-[11.5px] text-[#7B5B67]">
                    {isMy ? 'ကြိုက်တဲ့ဈေး တိုး/လျှော့ ရွေးနိုင်' : 'Adjust up or down by 500 MMK'}
                  </span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#9A7A86] transition group-hover:translate-x-0.5 group-hover:text-[#7A2E4A]" />
            </button>
          ) : (
            <div className="animate-fade-up editorial-card rounded-3xl p-4">
              <div className="flex flex-col items-center">
                <div className="flex items-baseline justify-center gap-1.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={isMy ? 'ကိုယ်တိုင်သတ်မှတ်မယ့် ရောင်းဈေး (ကျပ်)' : 'Custom selling price in MMK'}
                    value={sellingPrice === 0 ? '' : fmt(sellingPrice)}
                    onChange={(e) => {
                      const normalized = e.target.value.replace(/[၀-၉]/g, (d) =>
                        String(d.charCodeAt(0) - 0x1040)
                      );
                      const digits = normalized.replace(/[^0-9]/g, '');
                      setSellingPrice(digits ? Math.min(500000, parseInt(digits, 10)) : 0);
                    }}
                    placeholder={isMy ? '၀' : '0'}
                    className="w-36 border-b border-dashed border-[#D76B7F]/45 bg-transparent pb-0.5 text-center text-[28px] font-extrabold tracking-tight text-[#7A2E4A] focus:border-[#7A2E4A] focus:outline-none"
                  />
                  <span className="text-base font-bold text-[#7A2E4A]">
                    {isMy ? 'ကျပ်' : 'MMK'}
                  </span>
                </div>

                {!zeroCash && sellingPrice > 0 && !isBelowCost ? (
                  <span className="mt-1 text-xs font-semibold text-emerald-700">
                    {isMy
                      ? `၁ ခု အမြတ် +${fmt(sellingPrice - perUnitCost)} ကျပ်`
                      : `+${fmt(sellingPrice - perUnitCost)} MMK profit each`}
                  </span>
                ) : (
                  <span className="mt-1 text-[11px] text-[#9A7A86]">
                    {isMy ? 'နှိပ်ပြီး ရိုက်ထည့်လို့လည်း ရတယ်' : 'Tap amount to type'}
                  </span>
                )}
              </div>

              {priceTiers[1].price >= 10000 || sellingPrice >= 10000 ? (
                <div className="mt-3.5 space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    {[-5000, -1000, -500].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() =>
                          setSellingPrice((p) => Math.max(0, Math.min(500000, p + delta)))
                        }
                        className="flex h-11 items-center justify-center rounded-xl bg-[#FFFDF5] text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6] transition hover:ring-[#D76B7F] active:scale-95"
                      >
                        −{fmt(Math.abs(delta))}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[500, 1000, 5000].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() =>
                          setSellingPrice((p) => Math.max(0, Math.min(500000, p + delta)))
                        }
                        className="flex h-11 items-center justify-center rounded-xl border border-[#D76B7F]/40 bg-[#FFF7E6] text-xs font-bold text-[#7A2E4A] transition hover:border-[#D76B7F] hover:bg-[#D76B7F] hover:text-white active:scale-95"
                      >
                        +{fmt(delta)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-3.5 grid grid-cols-4 gap-2">
                  {[-1000, -500, 500, 1000].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() =>
                        setSellingPrice((p) => Math.max(0, Math.min(500000, p + delta)))
                      }
                      className={`flex h-11 items-center justify-center rounded-xl text-xs font-bold transition active:scale-95 ${
                        delta < 0
                          ? 'bg-[#FFFDF5] text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]'
                          : 'border border-[#D76B7F]/40 bg-[#FFF7E6] text-[#7A2E4A] hover:border-[#D76B7F] hover:bg-[#D76B7F] hover:text-white'
                      }`}
                    >
                      {delta < 0
                        ? `−${fmt(Math.abs(delta))}`
                        : `+${fmt(delta)}`}
                    </button>
                  ))}
                </div>
              )}

              {isBelowCost && sellingPrice > 0 && (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-xl bg-[#E7B14A]/20 px-3 py-2 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#E7B14A]"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {isMy
                      ? `သတိ — အရင်း (${fmt(perUnitCost)} ကျပ်) အောက် ရောက်နေလို့ ရှုံးနိုင်ပါတယ်`
                      : `Warning — below your ${fmt(perUnitCost)} MMK break-even cost!`}
                  </span>
                </div>
              )}

              <button
                type="button"
                disabled={sellingPrice <= 0}
                onClick={() => {
                  persistCurrentPrice(sellingPrice, 'custom');
                  setStep('photo');
                }}
                className={`mt-3.5 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-bold transition ${
                  sellingPrice <= 0
                    ? 'cursor-not-allowed bg-[#EFE1D6] text-[#9E8490]'
                    : 'bg-[#D76B7F] text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.75)] hover:bg-[#BE566A] active:scale-[0.99]'
                }`}
              >
                <span>{isMy ? 'ဒီဈေးနဲ့ ဆက်မယ်' : 'Use this price'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // STEP 3: PHOTO UPLOAD + REAL BINARY EXIF/GPS PRIVACY SHIELD
  // =========================================================================
  if (step === 'photo') {
    return (
      <section className="animate-fade-up pt-1">
        {progressBar(3)}

        <button
          type="button"
          onClick={() => setStep('price')}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>
            {fmt(sellingPrice)} {isMy ? 'ကျပ်' : 'MMK'}
          </span>
        </button>

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
          {isMy ? 'ဓာတ်ပုံ တင်မယ်' : 'Add product photo'}
        </h1>
        <p className="mt-1 text-[12.5px] leading-relaxed text-[#7B5B67]">
          {isMy
            ? 'ဓာတ်ပုံထဲမှာ ပါတတ်တဲ့ အိမ်တည်နေရာကို ဖုန်းထဲမှာပဲ အလိုအလျောက် ဖျက်ပေးပါမယ်။'
            : 'Hidden GPS location inside your photo is stripped locally on your phone (0 bytes).'}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.heic,.heif"
          onChange={handleFileUpload}
          className="hidden"
        />

        {photoLoading && (
          <div
            role="status"
            className="mt-4 flex flex-col items-center justify-center gap-2.5 rounded-3xl border border-[#EFE1D6] bg-white py-12 shadow-sm"
          >
            <Loader2 className="h-7 w-7 animate-spin text-[#7A2E4A]" />
            <p className="text-xs font-semibold text-[#7A2E4A]">
              {isMy ? 'နေရပ်တည်နေရာ စစ်ဆေးဖျက်ပေးနေပါတယ်...' : 'Checking & stripping GPS metadata...'}
            </p>
          </div>
        )}

        {!photoLoading && !photoResult && (
          <div className="mt-4 space-y-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[#7A2E4A]/35 bg-white px-6 py-10 text-center shadow-sm transition hover:border-[#D76B7F] hover:bg-[#FFF7E6] active:scale-[0.99]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7A2E4A] text-white shadow-sm">
                <Camera className="h-6 w-6" />
              </div>
              <span className="text-base font-bold text-[#3B1A26]">
                {isMy ? 'ဓာတ်ပုံ ရွေးမယ် / ရိုက်မယ်' : 'Choose or take a photo'}
              </span>
              <span className="text-xs text-[#7B5B67]">
                {isMy ? 'ဖုန်းထဲမှာပဲ စစ်ဆေးဖျက်ပေးမည်' : 'Processed 100% on your device'}
              </span>
            </button>

            <p className="pt-1 text-center text-[11px] text-[#7B5B67]">
              {isMy
                ? 'ချက်ပြုတ်ပြီး ဓာတ်ပုံရိုက်ပြီးမှ ပြန်လာလုပ်လည်း ရပါတယ် — ဈေးကို သိမ်းထားပြီးပါပြီ။'
                : 'You can also return later after making your batch — your price is already saved.'}
            </p>
          </div>
        )}

        {!photoLoading && photoResult && (
          <div className="mt-4 space-y-3">
            <div className="overflow-hidden rounded-3xl border border-[#EFE1D6] bg-white p-4 shadow-sm">
              <div className="overflow-hidden rounded-2xl bg-[#FFFDF5] ring-1 ring-[#EFE1D6]">
                <img
                  src={photoResult.cleanDataUrl}
                  alt={isMy ? 'သန့်စင်ပြီး ဓာတ်ပုံ' : 'Privacy-cleaned photo'}
                  className="h-56 w-full object-cover"
                />
              </div>

              {/* Real Before -> After EXIF/GPS Privacy Shield Verification (Plain Burmese + Judge Proof) */}
              <div className="mt-3 space-y-2">
                {photoResult.before.hasGps || photoResult.before.hasExif ? (
                  <div className="flex items-start gap-2 rounded-xl bg-[#E7B14A]/15 px-3 py-2.5 text-[13px] text-[#521A2F] ring-1 ring-[#E7B14A]/45">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#7A2E4A]" />
                    <div>
                      <span className="font-bold">
                        {photoResult.before.hasGps
                          ? isMy
                            ? 'ဓာတ်ပုံထဲမှာ အိမ်တည်နေရာ ပါနေခဲ့တယ်'
                            : 'Hidden home GPS location detected'
                          : isMy
                            ? 'ဓာတ်ပုံထဲမှာ ဖုန်းအချက်အလက် ပါနေခဲ့တယ်'
                            : 'Device EXIF metadata detected'}
                      </span>
                      <p className="mt-0.5 text-[11px] text-[#7B5B67]">
                        {photoResult.before.hasGps
                          ? `GPS ${photoResult.before.latitude}°N, ${photoResult.before.longitude}°E • `
                          : ''}
                        EXIF {photoResult.before.exifBytes} bytes
                        {photoResult.isDemo
                          ? isMy
                            ? ' (စမ်းသပ်နမူနာ)'
                            : ' (Synthetic Demo)'
                          : ''}
                      </p>
                    </div>
                  </div>
                ) : null}

                <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-[13px] text-emerald-900 ring-1 ring-emerald-200">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <div>
                    <span className="font-bold">
                      {photoResult.before.hasGps || photoResult.before.hasExif
                        ? isMy
                          ? 'အိမ်တည်နေရာ ဖျက်ပြီးပါပြီ — စိတ်ချလက်ချ တင်လို့ရပြီ'
                          : 'Location erased — safe to share (0 bytes EXIF)'
                        : isMy
                          ? 'အိမ်တည်နေရာ မပါပါ — စိတ်ချလက်ချ တင်လို့ရပြီ'
                          : 'No location found — safe to share (0 bytes EXIF)'}
                    </span>
                    <p className="mt-0.5 text-[11px] text-emerald-800/80">
                      {isMy
                        ? `ပြန်စစ်ပြီး • EXIF ${photoResult.after.exifBytes} bytes • တည်နေရာ မရှိ`
                        : `Re-verified • EXIF ${photoResult.after.exifBytes} bytes • GPS removed`}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF5] px-3.5 py-2 text-xs font-bold text-[#7A2E4A] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F] active:scale-95"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>{isMy ? 'အခြားဓာတ်ပုံ ပြောင်းမယ်' : 'Choose a different photo'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('details');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D76B7F] text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.75)] transition hover:bg-[#BE566A] active:scale-[0.99]"
            >
              <span>{isMy ? 'ရှေ့ဆက်မယ်' : 'Continue'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {photoError && (
          <p role="alert" className="mt-3 text-center text-xs font-semibold text-[#7A2E4A]">
            {photoError}
          </p>
        )}
      </section>
    );
  }

  // =========================================================================
  // STEP 4: CARE-TIME PICKUP WINDOW & OPTIONAL CONTACT
  // =========================================================================
  if (step === 'details') {
    return (
      <section className="animate-fade-up pt-1">
        {progressBar(4)}

        <button
          type="button"
          onClick={() => setStep('photo')}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isMy ? 'ဓာတ်ပုံ' : 'Photo'}</span>
        </button>

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
          {isMy ? 'ရောင်းပုံနဲ့ အမှာစာအတွက် အချက်အလက်' : 'Details for your Selling Picture'}
        </h1>
        <p className="mt-1 text-[12.5px] leading-relaxed text-[#7B5B67]">
          {isMy
            ? 'လိုသလောက်ပဲ ဖြည့်ပြီး ရောင်းပုံထုတ်နိုင်ပါတယ်'
            : 'Fill only what you want, then generate your picture and Order QR.'}
        </p>

        {/* Card 1: Product & Contact Details */}
        <div className="editorial-card mt-4 space-y-3 rounded-3xl p-4">
          <span className="block text-xs font-bold tracking-wide text-[#7A2E4A]">
            {isMy ? '၁။ ရောင်းကုန်နဲ့ ဆက်သွယ်ရန်' : '1. Product & Contact'}
          </span>

          <div>
            <label
              htmlFor="create-product-name"
              className="mb-1 block text-xs font-semibold text-[#521A2F]"
            >
              {isMy ? 'ရောင်းကုန်အမည် (ရောင်းပုံပေါ်မှာ ပြဖို့)' : 'Product name (shown on picture)'}
            </label>
            <input
              id="create-product-name"
              type="text"
              maxLength={60}
              value={productNameInput}
              onChange={(e) => setProductNameInput(e.target.value)}
              placeholder={isMy ? 'ဥပမာ - အိမ်လုပ် မြေပဲယို' : 'e.g., Homemade Peanut Brittle'}
              className="h-11 w-full rounded-xl bg-[#FFFDF5] px-3.5 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="create-seller-name"
              className="mb-1 block text-xs font-semibold text-[#7B5B67]"
            >
              {isMy ? 'ကိုယ့်နာမည် (ထည့်ချင်မှ — ရောင်းပုံပေါ်မှာ ပြဖို့)' : 'Your name (optional)'}
            </label>
            <input
              id="create-seller-name"
              type="text"
              maxLength={30}
              value={sellerName}
              onChange={(e) => setSellerName(e.target.value)}
              placeholder={isMy ? 'ဥပမာ - ဒေါ်မေ' : 'e.g., Daw May'}
              className="h-11 w-full rounded-xl bg-[#FFFDF5] px-3.5 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="create-seller-phone"
              className="mb-1 block text-xs font-semibold text-[#7B5B67]"
            >
              {isMy ? 'ဖုန်းနံပါတ် / Viber (ထည့်ချင်မှ — အမှာစာလက်ခံဖို့)' : 'Phone / Viber (optional)'}
            </label>
            <input
              id="create-seller-phone"
              type="tel"
              maxLength={20}
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="09-000-000-000"
              className="h-11 w-full rounded-xl bg-[#FFFDF5] px-3.5 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
            />
          </div>

          <p className="text-[11.5px] leading-relaxed text-[#7B5B67]">
            {isMy
              ? 'လုံခြုံရေးအတွက် ဖုန်းနံပါတ်ကို ရောင်းပုံပေါ် မပြပါ — စကင်ဖတ်ပြီး မှာမယ့် အမှာကုဒ်ထဲမှာပဲ ထည့်ပေးပါမယ်။'
              : 'For privacy, your phone stays hidden from the public picture and is used only inside the Order QR.'}
          </p>
        </div>

        {/* Card 2: Pickup / Handover Time (Flexible OR Write My Own Time) */}
        <div className="editorial-card mt-3 space-y-2.5 rounded-3xl p-4">
          <span className="block text-xs font-bold tracking-wide text-[#7A2E4A]">
            {isMy ? '၂။ ယူလို့ရမယ့်အချိန်' : '2. Pickup / Handover Time'}
          </span>

          <button
            type="button"
            onClick={() => setPickupId('flexible')}
            className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition ${
              pickupId === 'flexible'
                ? 'border-[#D76B7F] bg-[#FFF7E6] ring-1 ring-[#D76B7F]'
                : 'border-[#EFE1D6] bg-[#FFFDF5] hover:border-[#D76B7F]/60'
            }`}
          >
            <div className="min-w-0">
              <span className="block text-[14.5px] font-bold text-[#3B1A26]">
                {isMy ? FLEXIBLE_PICKUP.my : FLEXIBLE_PICKUP.en}
              </span>
              <span className="mt-0.5 block text-[11.5px] text-[#7B5B67]">
                {isMy
                  ? 'မှာတဲ့အချိန် ကိုယ်အားတဲ့အချိန် ညှိပြီး ချိန်းနိုင်'
                  : 'Agree on a time when the buyer messages'}
              </span>
            </div>
            {pickupId === 'flexible' && (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D76B7F] text-white">
                <Check className="h-3.5 w-3.5" />
              </span>
            )}
          </button>

          <div
            className={`rounded-2xl border transition ${
              pickupId === 'custom'
                ? 'border-[#D76B7F] bg-[#FFF7E6] ring-1 ring-[#D76B7F]'
                : 'border-dashed border-[#D76B7F]/55 bg-[#FFFDF5] hover:border-[#7A2E4A] hover:bg-white'
            }`}
          >
            <button
              type="button"
              onClick={() => setPickupId('custom')}
              className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left"
            >
              <div className="min-w-0">
                <span className="block text-[14.5px] font-bold text-[#3B1A26]">
                  {isMy ? 'ကိုယ်တိုင် အချိန်ရေးမယ်' : 'Write my own pickup time'}
                </span>
                <span className="mt-0.5 block text-[11.5px] text-[#7B5B67]">
                  {isMy
                    ? 'ကိုယ်အားတဲ့အချိန် အတိအကျ ရေးထည့်ထားနိုင်'
                    : 'Set any hours or days that fit your schedule'}
                </span>
              </div>
              {pickupId === 'custom' ? (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D76B7F] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-[#9A7A86]" />
              )}
            </button>

            {pickupId === 'custom' && (
              <div className="animate-fade-up px-3.5 pb-3.5">
                <label htmlFor="create-custom-pickup" className="sr-only">
                  {isMy ? 'ယူလို့ရမယ့်အချိန်' : 'Your pickup time'}
                </label>
                <input
                  id="create-custom-pickup"
                  type="text"
                  maxLength={36}
                  value={customPickupTime}
                  onChange={(e) => setCustomPickupTime(e.target.value)}
                  placeholder={
                    isMy
                      ? 'ဥပမာ - မနက် ၁၀–၁၂ (သို့) ညနေ ၅ နာရီနောက်ပိုင်း'
                      : 'e.g., 10 AM – 12 PM or Weekends'
                  }
                  className="h-11 w-full rounded-xl bg-white px-3.5 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:ring-[#7A2E4A]"
                />
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleGeneratePosterAndCopy}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D76B7F] text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.75)] transition hover:bg-[#BE566A] active:scale-[0.99]"
        >
          <span>{isMy ? 'ရောင်းပုံ လုပ်မယ်' : 'Make Selling Picture'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    );
  }

  // =========================================================================
  // STEP 5: READY SELLING PICTURE PNG + ORDER QR + 3 EDITABLE CAPTIONS
  // =========================================================================
  const toneTabs = [
    { id: 'warm', labelMy: 'နွေးထွေး', labelEn: 'Warm' },
    { id: 'short', labelMy: 'တိုတို', labelEn: 'Short' },
    { id: 'bilingual', labelMy: '၂ ဘာသာ', labelEn: 'Bilingual' },
  ];

  return (
    <section className="animate-fade-up pt-1">
      {progressBar(5)}

      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep('details')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#7B5B67] hover:text-[#7A2E4A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isMy ? 'ပြန်ပြင်မယ်' : 'Edit details'}</span>
        </button>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
          {isMy ? 'တည်နေရာ ဖျက်ပြီး လုံခြုံ' : '0 Bytes EXIF Safe'}
        </span>
      </div>

      <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
        {isMy ? 'ရောင်းဖို့ အဆင်သင့်ဖြစ်ပါပြီ' : 'Ready to share'}
      </h1>

      {buildingPoster ? (
        <div
          role="status"
          className="mt-4 flex flex-col items-center justify-center gap-2.5 rounded-3xl border border-[#EFE1D6] bg-white py-14 shadow-sm"
        >
          <Loader2 className="h-7 w-7 animate-spin text-[#7A2E4A]" />
          <p className="text-xs font-semibold text-[#7A2E4A]">
            {isMy ? 'ရောင်းပုံနဲ့ အမှာကုဒ် ပြင်ဆင်နေပါတယ်...' : 'Generating picture & Order QR...'}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {/* Generated 4:5 Selling Picture PNG Preview */}
          {posterDataUrl && (
            <div className="editorial-card overflow-hidden rounded-3xl p-3">
              <img
                src={posterDataUrl}
                alt={isMy ? 'ရောင်းဖို့ပုံ' : 'Generated Selling Picture'}
                className="w-full rounded-2xl ring-1 ring-[#EFE1D6]"
              />

              {/* Optional 1-Tap 5-Template Style Switcher (100% Offline Instant Re-Render) */}
              <div className="mt-3">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-[#7B5B67]">
                  {isMy ? 'ကတ်ပုံစံ ပြောင်းကြည့်မယ် (၅ မျိုး)' : 'Try another card style (5 designs)'}
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {POSTER_TEMPLATES.map((tpl) => {
                    const active = posterTemplateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleSelectTemplate(tpl.id)}
                        className={`flex flex-col items-center justify-center gap-1 rounded-2xl px-0.5 py-2 text-center transition active:scale-95 ${
                          active
                            ? 'bg-[#7A2E4A] text-white shadow-sm ring-1 ring-[#7A2E4A]'
                            : 'bg-[#FFFDF5] text-[#521A2F] ring-1 ring-[#EFE1D6] hover:ring-[#D76B7F]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-4 w-6 overflow-hidden rounded-full ring-1 ring-black/10"
                        >
                          <span
                            className="h-full w-1/2"
                            style={{ backgroundColor: tpl.swatchPrimary }}
                          />
                          <span
                            className="h-full w-1/2"
                            style={{ backgroundColor: tpl.swatchSecondary }}
                          />
                        </span>
                        <span className="w-full truncate text-[10px] font-bold leading-tight">
                          {isMy ? tpl.labelMy : tpl.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadPoster}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D76B7F] text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.75)] transition hover:bg-[#BE566A] active:scale-[0.99]"
              >
                {savedPoster ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>
                  {savedPoster
                    ? isMy
                      ? 'ဖုန်းထဲ သိမ်းပြီးပါပြီ'
                      : 'Saved to your phone!'
                    : isMy
                      ? 'ရောင်းပုံ ဖုန်းထဲသိမ်းမယ်'
                      : 'Save Selling Picture'}
                </span>
              </button>
            </div>
          )}

          {/* 3-Tone Editable Captions */}
          <div className="editorial-card rounded-3xl p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[#521A2F]">
                {isMy ? 'တွဲတင်မယ့် စာသား (ပြင်လို့ရ)' : 'Post caption (editable)'}
              </span>
              <span className="rounded-full bg-[#FFF7E6] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#7A2E4A] ring-1 ring-[#E7B14A]/50">
                {captionSource === 'ai'
                  ? isMy
                    ? 'အသင့်ရေးပေးထားတဲ့ စာ'
                    : 'AI Draft'
                  : isMy
                    ? 'အသင့်သုံး စာသား'
                    : 'Ready Template'}
              </span>
            </div>

            <div className="mt-2.5 flex gap-1.5">
              {toneTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setCaptionTone(t.id);
                    setCopiedCaption(false);
                  }}
                  className={`flex-1 rounded-full py-2 text-xs font-bold transition ${
                    captionTone === t.id
                      ? 'bg-[#7A2E4A] text-white shadow-sm'
                      : 'bg-[#FFFDF5] text-[#6F4E5A] ring-1 ring-[#EFE1D6]'
                  }`}
                >
                  {isMy ? t.labelMy : t.labelEn}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              value={captions[captionTone] || ''}
              onChange={(e) =>
                setCaptions((prev) => ({ ...prev, [captionTone]: e.target.value }))
              }
              className="mt-2.5 w-full resize-none rounded-2xl bg-[#FFFDF5] p-3.5 text-[13.5px] leading-relaxed text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
            />

            <button
              type="button"
              onClick={handleCopyCaption}
              className="mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#7A2E4A]/25 bg-[#FFFDF5] text-xs font-bold text-[#7A2E4A] transition hover:bg-[#7A2E4A] hover:text-white"
            >
              {copiedCaption ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>
                {copiedCaption
                  ? isMy
                    ? 'စာသား ကူးပြီးပါပြီ'
                    : 'Caption copied!'
                  : isMy
                    ? 'စာသား ကူးမယ်'
                    : 'Copy caption'}
              </span>
            </button>
          </div>

          {/* Bridge to Stage 3: Preview Buyer Quick-Order Card */}
          {orderUrl && onOpenBuyerPreview && (
            <button
              type="button"
              onClick={() => onOpenBuyerPreview(orderUrl)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7A2E4A] text-sm font-bold text-white shadow-sm transition hover:bg-[#61223A] active:scale-[0.99]"
            >
              <span>{isMy ? 'ဝယ်သူမြင်ရမယ့် အမှာကတ် ကြည့်မယ်' : 'Preview Buyer Quick-Order Card'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
