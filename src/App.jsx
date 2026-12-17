import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ImagePlus,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from './hooks/useOnlineStatus.js';
import DiscoverFlow from './components/discover/DiscoverFlow.jsx';
import CreateFlow from './components/create/CreateFlow.jsx';
import BuyerOrderView from './components/sell/BuyerOrderView.jsx';
import SellLedgerFlow from './components/sell/SellLedgerFlow.jsx';
import { parseOrderFromHash } from './services/orderQr.js';
import {
  AcheikWaveBorder,
  PagodaSilhouette,
} from './components/layout/BurmeseMotifs.jsx';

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
        return parsed.filter((x) => x && (x.nameMy || x.nameEn)).slice(0, MAX_SAVED_IDEAS);
      }
    }
    const legacyRaw = window.localStorage.getItem(LEGACY_PRODUCT_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      if (legacy && (legacy.nameMy || legacy.nameEn)) {
        return [normalizeIdeaForStorage(legacy)];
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
  const { isOnline, forceOffline, setForceOffline } = useOnlineStatus();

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

  const createSubMy =
    savedIdeas.length > 1
      ? `သိမ်းထားပြီး ${savedIdeas.length} ခု • ${selectedProduct?.nameMy || ''}`
      : selectedProduct
        ? `သိမ်းထားပြီး • ${selectedProduct.nameMy}`
        : 'ဓာတ်ပုံ + ဈေး + အမှာကုဒ်';

  const createSubEn =
    savedIdeas.length > 1
      ? `${savedIdeas.length} saved • ${selectedProduct?.nameEn || ''}`
      : selectedProduct
        ? `Saved • ${selectedProduct.nameEn}`
        : 'Safe photo, price & Order QR';

  const homeActions = [
    {
      id: 'discover',
      icon: Sparkles,
      titleMy: 'ဘာရောင်းမလဲ ရှာမယ်',
      titleEn: 'Find What to Sell',
      subMy: 'အိမ်ရှိပစ္စည်းနဲ့ ရောင်းစရာရွေး',
      subEn: 'Turn local items into products',
      iconBg:
        'bg-gradient-to-br from-[#62183A] to-[#82244F] text-[#FDF7F4] shadow-sm shadow-[#62183A]/25',
    },
    {
      id: 'create',
      icon: ImagePlus,
      titleMy: 'ရောင်းဖို့ပုံ လုပ်မယ်',
      titleEn: 'Make Selling Picture',
      subMy: createSubMy,
      subEn: createSubEn,
      iconBg:
        'bg-gradient-to-br from-[#D9822B] to-[#E59745] text-white shadow-sm shadow-[#D9822B]/25',
    },
    {
      id: 'sell',
      icon: BookOpen,
      titleMy: 'အရောင်း မှတ်မယ်',
      titleEn: 'My Sales Record',
      subMy: 'ကိုယ်ပိုင်ဝင်ငွေစာရင်း (လျှို့ဝှက်နံပါတ်)',
      subEn: 'Private income record (PIN)',
      iconBg:
        'bg-gradient-to-br from-[#E27D86] to-[#CF626D] text-white shadow-sm shadow-[#E27D86]/30',
    },
  ];

  return (
    <div className="latkan-canvas min-h-screen text-[#2A141F]">
      {/* Brand Accent Top Hairline */}
      <div className="latkan-gold-bar h-1 w-full" />

      {/* Ultra-Minimal Top Bar */}
      <header className="mx-auto flex max-w-md items-center justify-between px-5 py-4">
        {screen === 'home' ? (
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-[#E8DCD5]">
              <img
                src="/images/logo/မဒီလက်ကမ်းlogo.svg"
                alt={isMy ? 'လက်ကမ်း AI' : 'Lat-Kan AI'}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <span className="block text-base font-bold leading-tight tracking-tight text-[#62183A]">
                {isMy ? 'လက်ကမ်း AI' : 'Lat-Kan AI'}
              </span>
              <span className="block text-[11px] font-medium text-[#7D626E]">
                {isMy ? 'အိမ်တွင်းလက်ရာမှ ဈေးကွက်ဆီသို့' : 'From Local Skills to Digital Markets'}
              </span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-sm font-semibold text-[#62183A] shadow-sm ring-1 ring-[#E8DCD5] transition hover:border-[#D9822B]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isMy ? 'မူလစာမျက်နှာ' : 'Home'}</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          {!isOnline && (
            <span
              title={isMy ? 'အင်တာနက်မရှိပါ' : 'Offline'}
              className="inline-flex items-center gap-1 rounded-full bg-[#E27D86]/15 px-2.5 py-1 text-[11px] font-semibold text-[#62183A] ring-1 ring-[#E27D86]/40"
            >
              <WifiOff className="h-3 w-3" />
              <span>{isMy ? 'လိုင်းမရှိ' : 'Offline'}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setLang(isMy ? 'en' : 'my')}
            aria-label="Switch language"
            className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#62183A] shadow-sm ring-1 ring-[#E8DCD5] transition hover:bg-[#FDF7F4]"
          >
            {isMy ? 'EN' : 'မြန်မာ'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md px-5 pb-12 pt-1">
        {/* HOME SCREEN */}
        {screen === 'home' && (
          <section className="animate-fade-up">
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#62183A] via-[#741E46] to-[#4A112B] px-6 pb-7 pt-6 text-white shadow-[0_14px_34px_-12px_rgba(98,24,58,0.45)]">
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#D9822B]/20 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 left-0 h-28 w-44 rounded-full bg-[#E27D86]/20 blur-2xl" />

              <PagodaSilhouette className="pointer-events-none absolute bottom-0 right-1 h-24 w-48 text-[#FDF7F4]/[0.11]" />

              <div className="relative z-10">
                <p className="text-xs font-semibold tracking-wide text-[#F3D29B]">
                  {isMy ? 'မင်္ဂလာပါ' : 'Welcome'}
                </p>
                <h1 className="mt-1.5 text-[24px] font-bold leading-snug tracking-tight text-white">
                  {isMy ? 'ဒီနေ့ ဘာလုပ်မလဲ?' : 'What would you like to do?'}
                </h1>
                <p className="mt-2 max-w-[85%] text-xs leading-relaxed text-[#FDF7F4]/80">
                  {isMy
                    ? 'အိမ်ရှိပစ္စည်းနဲ့ လက်ရာကို လုံခြုံစွာ ရောင်းချပြီး ဝင်ငွေရှာပါ'
                    : 'Turn home skills into safe digital sales and private income'}
                </p>
              </div>

              <AcheikWaveBorder className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-full text-[#D9822B]/50" />
            </div>

            <div className="mt-5 space-y-3">
              {homeActions.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'create') setCreateFromHome(true);
                      setScreen(item.id);
                    }}
                    className="group flex w-full items-center gap-4 rounded-2xl border border-[#E8DCD5] bg-white p-4 text-left shadow-[0_3px_14px_-4px_rgba(98,24,58,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9822B]/70 hover:shadow-[0_10px_24px_-8px_rgba(98,24,58,0.16)] active:translate-y-0 active:scale-[0.99]"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[15px] font-bold leading-snug text-[#2A141F]">
                        {isMy ? item.titleMy : item.titleEn}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#7D626E]">
                        {isMy ? item.subMy : item.subEn}
                      </span>
                    </div>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FDF7F4] text-[#9E7F8C] ring-1 ring-[#E8DCD5] transition group-hover:bg-[#62183A] group-hover:text-white group-hover:ring-[#62183A]">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-9 text-center">
              <button
                type="button"
                onClick={() => setForceOffline(!forceOffline)}
                className="text-xs font-medium text-[#9A808B] underline decoration-[#E8DCD5] underline-offset-4 transition hover:text-[#62183A]"
              >
                {forceOffline
                  ? isMy
                    ? 'အင်တာနက်ပုံမှန် ပြန်ဖွင့်ရန်'
                    : 'Switch back to online'
                  : isMy
                    ? 'လိုင်းမရှိပုံစံ စမ်းရန်'
                    : 'Test offline'}
              </button>
            </div>
          </section>
        )}

        {/* STAGE 1: DISCOVER */}
        {screen === 'discover' && (
          <DiscoverFlow
            lang={lang}
            isOnline={isOnline}
            savedIdeaIds={savedIdeaIds}
            onToggleSaveIdea={handleToggleSaveIdea}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {/* STAGE 2: CREATE (Calm 1-Question-Per-Screen Flow) */}
        {screen === 'create' && (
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
        )}

        {/* STAGE 3A: STATELESS BUYER QUICK-ORDER VIEW (#order=... QR Scan or Preview) */}
        {screen === 'buyer' && (
          <BuyerOrderView
            lang={lang}
            order={buyerPreviewOrder}
            onOpenSellerLedger={() => {
              if (window.location.hash.includes('order=')) {
                window.history.replaceState(null, '', window.location.pathname);
              }
              setScreen('sell');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* STAGE 3B: 4-DIGIT PIN PRIVATE SALES LEDGER */}
        {screen === 'sell' && (
          <SellLedgerFlow
            lang={lang}
            isOnline={isOnline}
            selectedProduct={selectedProduct}
          />
        )}
      </main>
    </div>
  );
}
