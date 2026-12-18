import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  ChevronRight,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from './hooks/useOnlineStatus.js';
import DiscoverFlow from './components/discover/DiscoverFlow.jsx';
import SavedIdeasView from './components/discover/SavedIdeasView.jsx';
import CreateFlow from './components/create/CreateFlow.jsx';
import BuyerOrderView from './components/sell/BuyerOrderView.jsx';
import SellLedgerFlow from './components/sell/SellLedgerFlow.jsx';
import { parseOrderFromHash } from './services/orderQr.js';
import { findCatalogProductById } from './data/discoverCatalog.js';

const SAVED_IDEAS_KEY = 'latkan_saved_ideas_v1';
const LEGACY_PRODUCT_KEY = 'latkan_selected_product_v1';
const MAX_SAVED_IDEAS = 6;

function normalizeIdeaForStorage(idea) {
  const id =
    idea.id ||
    `saved-${(idea.nameEn || idea.nameMy || 'item').toLowerCase().replace(/\s+/g, '-').slice(0, 32)}`;
  return {
    id,
    image: idea.image || '',
    nameMy: idea.nameMy || idea.nameEn || 'အိမ်လုပ်ထုတ်ကုန်',
    nameEn: idea.nameEn || idea.nameMy || 'Homemade Product',
    unit: idea.unit || 'pack',
    capitalTier: idea.capitalTier || 'low',
    unitGuideMy: idea.unitGuideMy || '',
    unitGuideEn: idea.unitGuideEn || '',
    prepTimeMy: idea.prepTimeMy || '',
    prepTimeEn: idea.prepTimeEn || '',
    shelfLifeMy: idea.shelfLifeMy || '',
    shelfLifeEn: idea.shelfLifeEn || '',
    extraNeedsMy: idea.extraNeedsMy || '',
    extraNeedsEn: idea.extraNeedsEn || '',
    batchRatioMy: idea.batchRatioMy || '',
    batchRatioEn: idea.batchRatioEn || '',
    stepsMy: Array.isArray(idea.stepsMy) ? idea.stepsMy : [],
    stepsEn: Array.isArray(idea.stepsEn) ? idea.stepsEn : [],
    costChecklistMy: Array.isArray(idea.costChecklistMy) ? idea.costChecklistMy : [],
    costChecklistEn: Array.isArray(idea.costChecklistEn) ? idea.costChecklistEn : [],
    typicalBatchCount: idea.typicalBatchCount || 5,
    zeroCashFriendly: Boolean(idea.zeroCashFriendly),
    prepMinutes: idea.prepMinutes || 60,
    packagingTipMy: idea.packagingTipMy || '',
    packagingTipEn: idea.packagingTipEn || '',
    savedPricing: idea.savedPricing || null,
    savedAt: idea.savedAt || Date.now(),
  };
}

function hydrateSavedIdea(item) {
  const catalogMatch = item?.id ? findCatalogProductById(item.id) : null;
  if (!catalogMatch) return normalizeIdeaForStorage(item);
  // Backfill any card details (e.g. shelfLife, extraNeeds) for ideas saved before this update
  return normalizeIdeaForStorage({
    ...catalogMatch,
    ...item,
    shelfLifeMy: item.shelfLifeMy || catalogMatch.shelfLifeMy || '',
    shelfLifeEn: item.shelfLifeEn || catalogMatch.shelfLifeEn || '',
    extraNeedsMy: item.extraNeedsMy || catalogMatch.extraNeedsMy || '',
    extraNeedsEn: item.extraNeedsEn || catalogMatch.extraNeedsEn || '',
  });
}

/**
 * Safely loads the seller's saved product ideas from localStorage
 * (automatically migrating any earlier single saved product).
 */
function loadSavedIdeas() {
  try {
    const raw = window.localStorage.getItem(SAVED_IDEAS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((x) => x && (x.nameMy || x.nameEn))
          .slice(0, MAX_SAVED_IDEAS)
          .map(hydrateSavedIdea);
      }
    }
    const legacyRaw = window.localStorage.getItem(LEGACY_PRODUCT_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      if (legacy && (legacy.nameMy || legacy.nameEn)) {
        return [hydrateSavedIdea(legacy)];
      }
    }
    return [];
  } catch {
    return [];
  }
}

function persistSavedIdeas(list) {
  try {
    window.localStorage.setItem(SAVED_IDEAS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota / private browsing errors gracefully
  }
}

/**
 * Root Shell for Lat-Kan AI (လက်ကမ်း AI).
 * Theme strictly follows the locked 6-color Burmese Plum palette:
 * - Primary / Brand: #62183A (Royal Burmese Plum)
 * - Secondary / CTA: #D9822B (Sunlit Golden Amber)
 * - Accent / Highlights: #E27D86 (Soft Rose Blush)
 * - Base / Background: #FDF7F4 (Blush Cream)
 * - Typography / Text: #2A141F (Plum Charcoal)
 * - Borders & Cards: #E8DCD5 (Almond Rose)
 */
export default function App() {
  const [lang, setLang] = useState('my');
  const [screen, setScreen] = useState(() =>
    typeof window !== 'undefined' && parseOrderFromHash(window.location.hash)
      ? 'buyer'
      : 'home'
  ); // 'home' | 'discover' | 'create' | 'buyer' | 'sell'
  const [savedIdeas, setSavedIdeas] = useState(() => loadSavedIdeas());
  const [activeProductId, setActiveProductId] = useState(() => loadSavedIdeas()[0]?.id || null);
  const [createFromHome, setCreateFromHome] = useState(false);
  const [buyerPreviewOrder, setBuyerPreviewOrder] = useState(() =>
    typeof window !== 'undefined' ? parseOrderFromHash(window.location.hash) : null
  );
  const [isBuyerSellerPreview, setIsBuyerSellerPreview] = useState(false);
  const { isOnline } = useOnlineStatus();

  const isMy = lang === 'my';

  useEffect(() => {
    persistSavedIdeas(savedIdeas);
  }, [savedIdeas]);

  // Listen for live #order=... URL hash (when a buyer scans the QR code on the poster)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseOrderFromHash(window.location.hash);
      if (parsed) {
        setBuyerPreviewOrder(parsed);
        setIsBuyerSellerPreview(false);
        setScreen('buyer');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectedProduct =
    savedIdeas.find((item) => item.id === activeProductId) || savedIdeas[0] || null;

  const savedIdeaIds = savedIdeas.map((item) => item.id);

  // Save/unsave an idea in Stage 1 without leaving the results screen
  const handleToggleSaveIdea = (idea) => {
    const normalized = normalizeIdeaForStorage(idea);
    setSavedIdeas((prev) => {
      const exists = prev.some((item) => item.id === normalized.id);
      if (exists) {
        const next = prev.filter((item) => item.id !== normalized.id);
        if (activeProductId === normalized.id) {
          setActiveProductId(next[0]?.id || null);
        }
        return next;
      }
      const next = [normalized, ...prev].slice(0, MAX_SAVED_IDEAS);
      if (!activeProductId) {
        setActiveProductId(normalized.id);
      }
      return next;
    });
  };

  // Auto-save chosen idea (preserving any earlier pricing) and open Stage 2 Price Builder
  const handleSelectProduct = (idea) => {
    const normalized = normalizeIdeaForStorage(idea);
    setSavedIdeas((prev) => {
      const existing = prev.find((item) => item.id === normalized.id);
      const merged = existing
        ? { ...normalized, savedPricing: existing.savedPricing || null, savedAt: Date.now() }
        : { ...normalized, savedAt: Date.now() };
      const rest = prev.filter((item) => item.id !== normalized.id);
      return [merged, ...rest].slice(0, MAX_SAVED_IDEAS);
    });
    setActiveProductId(normalized.id);
    setCreateFromHome(false);
    setScreen('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBuyerPreview = (url) => {
    const hashIdx = url.indexOf('#');
    const parsed = hashIdx !== -1 ? parseOrderFromHash(url.slice(hashIdx)) : null;
    if (parsed) {
      setBuyerPreviewOrder(parsed);
      setIsBuyerSellerPreview(true);
      setScreen('buyer');
    } else {
      setScreen('sell');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveSavedIdea = (idToRemove) => {
    setSavedIdeas((prev) => {
      const next = prev.filter((item) => item.id !== idToRemove);
      if (activeProductId === idToRemove) {
        setActiveProductId(next[0]?.id || null);
      }
      return next;
    });
  };

  // Remember each saved product's own batch cost & fair selling price independently
  const handlePricingUpdate = useCallback(
    (pricing) => {
      if (!selectedProduct?.id) return;
      setSavedIdeas((prev) =>
        prev.map((item) => {
          if (item.id !== selectedProduct.id) return item;
          const prevP = item.savedPricing;
          if (
            prevP &&
            prevP.sellingPrice === pricing.sellingPrice &&
            prevP.batchCost === pricing.batchCost &&
            prevP.batchCount === pricing.batchCount &&
            prevP.zeroCash === pricing.zeroCash &&
            prevP.selectedTier === pricing.selectedTier
          ) {
            return item;
          }
          return { ...item, savedPricing: pricing };
        })
      );
    },
    [selectedProduct?.id]
  );

  return (
    <div className="latkan-stage min-h-screen sm:flex sm:items-start sm:justify-center sm:px-4 sm:py-6">
      {/* Realistic Mobile App Canvas (Full-bleed on phones, dignified framed sheet on desktop/projector) */}
      <div className="latkan-paper relative flex min-h-screen w-full flex-col overflow-x-clip text-[#3B1A26] sm:min-h-[820px] sm:max-w-[430px] sm:overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_70px_-22px_rgba(92,38,56,0.34)] sm:ring-1 sm:ring-[#7A2E4A]/15">
        {/* Seamless Soft Plum App Header */}
        <header className="relative z-30 flex items-center justify-between bg-[#7A2E4A] px-5 py-3.5 text-[#FFFDF7]">
          {screen === 'home' || (screen === 'buyer' && !isBuyerSellerPreview) ? (
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF7] p-1 shadow-sm">
                <img
                  src="/images/logo/မဒီလက်ကမ်းlogo.svg"
                  alt={isMy ? 'လက်ကမ်း AI' : 'Lat-Kan AI'}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="leading-none">
                <span className="block text-[15px] font-bold tracking-wide text-[#FFFDF7]">
                  {isMy ? 'လက်ကမ်း AI' : 'Lat-Kan AI'}
                </span>
                <span className="mt-1 block text-[10px] font-medium tracking-wide text-[#F3D6DD]">
                  {screen === 'buyer'
                    ? isMy
                      ? 'အမြန်မှာယူရန် ဝန်ဆောင်မှု'
                      : 'Quick Local Order'
                    : isMy
                      ? 'အိမ်တွင်းလက်ရာမှ ဈေးကွက်ဆီသို့'
                      : 'Her Skills. Her Income.'}
                </span>
              </div>
            </div>
          ) : screen === 'buyer' && isBuyerSellerPreview ? (
            <button
              type="button"
              onClick={() => {
                setScreen('create');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-[13px] font-semibold text-[#FFFDF7] transition hover:bg-white/22"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isMy ? 'ရောင်းပုံဆီ ပြန်မယ်' : 'Back to Poster'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setScreen('home')}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-[13px] font-semibold text-[#FFFDF7] transition hover:bg-white/22"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isMy ? 'မူလစာမျက်နှာ' : 'Home'}</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span
                title={isMy ? 'အင်တာနက်မရှိပါ' : 'Offline'}
                className="inline-flex items-center gap-1 rounded-full bg-[#E7B14A]/25 px-2.5 py-1 text-[11px] font-semibold text-[#FFFDF7]"
              >
                <WifiOff className="h-3 w-3" />
                <span>{isMy ? 'လိုင်းမရှိ' : 'Offline'}</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setLang(isMy ? 'en' : 'my')}
              aria-label="Switch language"
              className="rounded-full bg-[#FFFDF7]/95 px-3 py-1 text-[11px] font-bold tracking-wide text-[#7A2E4A] transition hover:bg-white"
            >
              {isMy ? 'EN' : 'မြန်မာ'}
            </button>
          </div>
        </header>

        {/* HOME SCREEN — Editorial Boutique Composition (Zero AI List Clutter) */}
        {screen === 'home' && (
          <main className="animate-fade-up flex flex-1 flex-col">
            {/* Full-Bleed Sunlit Greeting Scene Flowing Straight Out of the Plum Header */}
            <section className="relative overflow-hidden bg-gradient-to-r from-[#FDF2E6] via-[#FCF0E2] to-[#FBE3CB]">
              <div className="relative flex min-h-[214px] items-center">
                {/* Left Editorial Typography */}
                <div className="relative z-20 w-[59%] pb-10 pl-5 pr-2 pt-7">
                  <h1
                    className={`font-bold leading-[1.2] tracking-tight text-[#521A2F] ${
                      isMy ? 'text-[27px]' : 'font-editorial text-[30px]'
                    }`}
                  >
                    {isMy ? 'မင်္ဂလာပါရှင်!' : 'Welcome!'}
                  </h1>
                  <p className="mt-3 text-[13.5px] font-medium leading-[1.65] text-[#6A3949]">
                    {isMy
                      ? 'သင့်ရဲ့အိမ်မက်တွေကို အကောင်အထည်ဖော်ပါစို့။'
                      : 'Turn everyday home skills into safe, independent income.'}
                  </p>
                </div>

                {/* Right Myanmar Woman Editorial Portrait (Full-bleed, seamlessly blended) */}
                <div className="pointer-events-none absolute bottom-0 right-0 top-0 w-[49%]">
                  <img
                    src="/images/hero-woman.jpg"
                    alt={isMy ? 'မြန်မာအမျိုးသမီး ဖုန်းအသုံးပြုနေပုံ' : 'Myanmar woman entrepreneur'}
                    className="h-full w-full object-cover object-bottom"
                  />
                  <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#FCF0E2] to-transparent" />
                </div>
              </div>

              {/* Gentle Organic Curved Horizon Separating Banner from Ivory Paper Canvas */}
              <svg
                viewBox="0 0 430 26"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="relative z-20 -mt-5 block h-6 w-full"
              >
                <path
                  d="M0 26 L0 16 Q215 -4 430 16 L430 26 Z"
                  fill="#FFFDF7"
                />
              </svg>
            </section>

            {/* Asymmetric Handcrafted Bento Actions */}
            <section className="flex flex-1 flex-col px-5 pb-7 pt-2">
              {/* Primary Spotlight Card: Discover */}
              <button
                type="button"
                onClick={() => setScreen('discover')}
                className="editorial-card group relative flex w-full items-center justify-between overflow-hidden rounded-[26px] px-5 py-5 text-left transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
              >
                {/* Warm sunlit glow tucked subtly behind artwork */}
                <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-[#E7B14A]/18 blur-2xl" />

                <div className="relative z-10 min-w-0 flex-1 pr-2">
                  <span className="block text-[18px] font-bold leading-snug text-[#521A2F]">
                    {isMy ? 'ဘာရောင်းမလဲ ရှာမယ်' : 'Find What to Sell'}
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-relaxed text-[#7B5B67]">
                    {isMy
                      ? 'အိမ်ရှိပစ္စည်းနဲ့ လက်ရာကို ရောင်းကုန်အဖြစ် ပြောင်းမယ်'
                      : 'Match home ingredients & crafts into real products'}
                  </span>
                  <span className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#D76B7F] px-4 py-1.5 text-xs font-bold text-white shadow-[0_6px_14px_-6px_rgba(215,107,127,0.7)] transition group-hover:bg-[#BE566A]">
                    <span>{isMy ? 'စတင်ရှာမယ်' : 'Start Now'}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>

                {/* Floating Watercolor Basket Artwork (No boxy border — painted directly on paper!) */}
                <div className="relative z-10 h-24 w-24 shrink-0">
                  <img
                    src="/images/home-discover.jpg"
                    alt=""
                    width="96"
                    height="96"
                    loading="eager"
                    className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </button>

              {/* Calm Saved Ideas Strip (Only shown once user has saved ≥1 idea — keeps ideas separate from Selling Picture) */}
              {savedIdeas.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setScreen('saved');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mt-3 flex w-full items-center justify-between gap-2.5 rounded-2xl border border-[#E7B14A]/55 bg-[#FFF7E6] px-4 py-2.5 text-left shadow-[0_4px_14px_-8px_rgba(122,46,74,0.2)] transition hover:border-[#D76B7F] active:scale-[0.99]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#D76B7F] ring-1 ring-[#E7B14A]/50">
                      <BookmarkCheck className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-bold leading-snug text-[#521A2F]">
                        {isMy
                          ? `သိမ်းထားတဲ့ စိတ်ကူးများ (${savedIdeas.length})`
                          : `Saved Ideas (${savedIdeas.length})`}
                      </span>
                      <span className="block truncate text-[11px] text-[#7B5B67]">
                        {isMy ? 'လုပ်နည်းပြန်ကြည့် • ဈေးတွက်မယ်' : 'View making guides & recipes'}
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#7A2E4A]" />
                </button>
              )}

              {/* Secondary 2-Column Editorial Tiles: Create & Sell */}
              <div className="mt-3.5 grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setCreateFromHome(true);
                    setScreen('create');
                  }}
                  className="editorial-card group relative flex flex-col items-center rounded-[26px] px-3.5 pb-4 pt-4 text-center transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <div className="h-20 w-20">
                    <img
                      src="/images/home-create.jpg"
                      alt=""
                      width="80"
                      height="80"
                      loading="eager"
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-2.5 block text-[14.5px] font-bold leading-snug text-[#521A2F]">
                    {isMy ? 'ရောင်းဖို့ပုံ လုပ်မယ်' : 'Selling Picture'}
                  </span>
                  <span className="mt-1 block text-[11px] leading-snug text-[#7B5B67]">
                    {isMy ? 'ဓာတ်ပုံ • ဈေး • အမှာကုဒ်' : 'Safe photo & Order QR'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('sell')}
                  className="editorial-card group relative flex flex-col items-center rounded-[26px] px-3.5 pb-4 pt-4 text-center transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <div className="h-20 w-20">
                    <img
                      src="/images/home-sell.jpg"
                      alt=""
                      width="80"
                      height="80"
                      loading="eager"
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-2.5 block text-[14.5px] font-bold leading-snug text-[#521A2F]">
                    {isMy ? 'အရောင်း မှတ်မယ်' : 'Sales Record'}
                  </span>
                  <span className="mt-1 block text-[11px] leading-snug text-[#7B5B67]">
                    {isMy ? 'ကိုယ်ပိုင်ဝင်ငွေ • လျှို့ဝှက်နံပါတ်' : 'Private PIN ledger'}
                  </span>
                </button>
              </div>

              {/* Quiet Handcrafted Burmese Jasmine Signature Footer */}
              <div className="mt-auto flex flex-col items-center pt-7 text-center">
                <img
                  src="/images/home-floral.jpg"
                  alt=""
                  width="56"
                  height="56"
                  aria-hidden="true"
                  className="h-14 w-14 object-contain opacity-90 mix-blend-multiply"
                />
                <p className="mt-1 text-[11px] font-medium tracking-wide text-[#8C6B77]">
                  {isMy
                    ? 'လက်ကမ်း AI • ကိုယ်ပိုင်လက်ရာမှ ကိုယ်ပိုင်ဝင်ငွေသို့'
                    : 'Lat-Kan AI • Her Skills. Her Safety. Her Income.'}
                </p>
              </div>
            </section>
          </main>
        )}

        {/* INNER SCREENS (Discover / Create / Buyer / Sell) */}
        {screen !== 'home' && (
          <main className="flex-1 px-5 pb-10 pt-5">
            {screen === 'discover' && (
              <DiscoverFlow
                lang={lang}
                isOnline={isOnline}
                savedIdeaIds={savedIdeaIds}
                onToggleSaveIdea={handleToggleSaveIdea}
                onSelectProduct={handleSelectProduct}
                onOpenSavedIdeas={() => {
                  setScreen('saved');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {screen === 'saved' && (
              <SavedIdeasView
                lang={lang}
                savedIdeas={savedIdeas}
                onRemoveSavedId={handleRemoveSavedIdea}
                onStartCreate={(id) => {
                  setActiveProductId(id);
                  setCreateFromHome(false);
                  setScreen('create');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onGoDiscover={() => {
                  setScreen('discover');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {(screen === 'create' || (screen === 'buyer' && isBuyerSellerPreview)) && (
              <div className={screen === 'create' ? '' : 'hidden'}>
                <CreateFlow
                  lang={lang}
                  isOnline={isOnline}
                  savedIdeas={savedIdeas}
                  selectedProduct={selectedProduct}
                  startAtPick={createFromHome}
                  onSelectSavedId={(id) => setActiveProductId(id)}
                  onRemoveSavedId={handleRemoveSavedIdea}
                  onPricingUpdate={handlePricingUpdate}
                  onGoDiscover={() => setScreen('discover')}
                  onOpenBuyerPreview={handleOpenBuyerPreview}
                />
              </div>
            )}

            {screen === 'buyer' && (
              <BuyerOrderView
                lang={lang}
                order={buyerPreviewOrder}
                isSellerPreview={isBuyerSellerPreview}
                onOpenSellerLedger={
                  isBuyerSellerPreview
                    ? () => {
                        if (window.location.hash.startsWith('#o')) {
                          window.history.replaceState(null, '', window.location.pathname);
                        }
                        setIsBuyerSellerPreview(false);
                        setScreen('sell');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    : undefined
                }
              />
            )}

            {screen === 'sell' && (
              <SellLedgerFlow
                lang={lang}
                isOnline={isOnline}
                savedIdeas={savedIdeas}
                selectedProduct={selectedProduct}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
}
