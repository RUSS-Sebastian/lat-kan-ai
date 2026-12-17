import { useState } from 'react';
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
import FairPriceBuilder from './components/create/FairPriceBuilder.jsx';
import {
  AcheikWaveBorder,
  PagodaSilhouette,
} from './components/layout/BurmeseMotifs.jsx';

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
  const [screen, setScreen] = useState('home'); // 'home' | 'discover' | 'create' | 'sell'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { isOnline, forceOffline, setForceOffline } = useOnlineStatus();

  const isMy = lang === 'my';

  const handleSelectProduct = (idea) => {
    setSelectedProduct({
      nameMy: idea.nameMy,
      nameEn: idea.nameEn,
      unit: idea.unit || 'pack',
      capitalTier: idea.capitalTier || 'low',
      unitGuideMy: idea.unitGuideMy || '',
      unitGuideEn: idea.unitGuideEn || '',
      prepTimeMy: idea.prepTimeMy || '',
      prepTimeEn: idea.prepTimeEn || '',
      costChecklistMy: idea.costChecklistMy || [],
      costChecklistEn: idea.costChecklistEn || [],
      typicalBatchCount: idea.typicalBatchCount || 5,
      zeroCashFriendly: Boolean(idea.zeroCashFriendly),
      prepMinutes: idea.prepMinutes || 60,
      packagingTipMy: idea.packagingTipMy || '',
      packagingTipEn: idea.packagingTipEn || '',
    });
    setScreen('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
      subMy: 'ဓာတ်ပုံ + ဈေး + အမှာကုဒ်',
      subEn: 'Safe photo, price & Order QR',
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
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-sm font-semibold text-[#62183A] shadow-sm ring-1 ring-[#E8DCD5] transition hover:ring-[#D9822B]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isMy ? 'မူလစာမျက်နှာ' : 'Home'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setLang((prev) => (prev === 'my' ? 'en' : 'my'))}
          className="h-9 rounded-xl bg-white px-3.5 text-xs font-bold text-[#62183A] shadow-sm ring-1 ring-[#E8DCD5] transition hover:ring-[#D9822B]"
        >
          {isMy ? 'EN' : 'မြန်မာ'}
        </button>
      </header>

      {/* Main Centered Canvas */}
      <main className="mx-auto max-w-md px-5 pb-12 pt-1">
        {/* HOME SCREEN: Royal Burmese Plum Hero + 3 Calm Actions */}
        {screen === 'home' && (
          <section className="animate-fade-up pt-1">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#62183A] via-[#731F46] to-[#49102A] p-6 pb-7 text-white shadow-lg shadow-[#62183A]/20 ring-1 ring-[#E8DCD5]/30">
              <div className="latkan-weave pointer-events-none absolute inset-0" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full bg-[#E27D86]/20 blur-2xl"
              />
              <div className="pointer-events-none absolute bottom-1 right-0">
                <PagodaSilhouette className="h-28 w-40" />
              </div>

              <div className="relative">
                <div className="mb-3 inline-flex items-center gap-2">
                  <span className="h-0.5 w-8 rounded-full bg-gradient-to-r from-[#D9822B] to-[#E27D86]" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#E27D86]" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-[#FDF7F4]">
                  {isMy ? 'မင်္ဂလာပါ' : 'Mingalaba'}
                </h1>
                <p className="mt-1 text-sm text-[#F5DFE3]">
                  {isMy ? 'ဒီနေ့ ဘာလုပ်ချင်လဲ?' : 'What would you like to do today?'}
                </p>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 opacity-85">
                <AcheikWaveBorder className="h-3.5 w-full" color="#E27D86" />
              </div>
            </div>

            {/* 3 Elevated Almond-Rose Bordered Action Cards */}
            <div className="mt-5 space-y-3">
              {homeActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => setScreen(action.id)}
                    className="group flex w-full items-center gap-4 rounded-2xl border border-[#E8DCD5] bg-white p-4 text-left shadow-[0_3px_14px_-4px_rgba(98,24,58,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D9822B]/70 hover:shadow-[0_10px_24px_-8px_rgba(98,24,58,0.16)] active:translate-y-0 active:scale-[0.99]"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${action.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-base font-bold text-[#2A141F]">
                        {isMy ? action.titleMy : action.titleEn}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#7D626E]">
                        {isMy ? action.subMy : action.subEn}
                      </span>
                    </div>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FDF7F4] text-[#9E7F8C] ring-1 ring-[#E8DCD5] transition group-hover:bg-[#62183A] group-hover:text-white group-hover:ring-[#62183A]">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quiet Offline Status & Demo Switch (Home bottom only) */}
            <div className="mt-8 flex items-center justify-between px-1 text-xs text-[#8A707B]">
              <span className="inline-flex items-center gap-1.5">
                {isOnline ? (
                  <span className="h-2 w-2 rounded-full bg-[#D9822B]" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-[#D9822B]" />
                )}
                <span>
                  {isOnline
                    ? isMy
                      ? 'အင်တာနက်ရှိ — AI အသင့်'
                      : 'Online — AI Ready'
                    : isMy
                      ? 'အင်တာနက်မရှိ — အခြေခံသုံးနိုင်'
                      : 'Offline — Basic Tools Ready'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setForceOffline((prev) => !prev)}
                className="underline underline-offset-2 transition hover:text-[#62183A]"
              >
                {forceOffline
                  ? isMy
                    ? 'အင်တာနက်ပြန်ဖွင့်'
                    : 'Go online'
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
            onSelectProduct={handleSelectProduct}
          />
        )}

        {/* STAGE 2: CREATE (Dynamic Fair Price Builder live + Photo Privacy Shield & Poster next) */}
        {screen === 'create' && (
          <section className="animate-fade-up space-y-4">
            <div className="rounded-3xl border border-[#E8DCD5] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(98,24,58,0.1)]">
              <h1 className="text-xl font-bold text-[#62183A]">
                {isMy ? 'ရောင်းဖို့ပုံ လုပ်မယ်' : 'Make Selling Picture'}
              </h1>
              {selectedProduct ? (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#E27D86]/40 bg-[#FDF7F4] px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#62183A]">
                      {isMy ? 'ရွေးထားသော ထုတ်ကုန်' : 'Selected product'}
                    </p>
                    <p className="text-sm font-bold text-[#2A141F]">
                      {isMy ? selectedProduct.nameMy : selectedProduct.nameEn}
                    </p>
                  </div>
                  {selectedProduct.unitGuideMy && (
                    <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#62183A] shadow-sm ring-1 ring-[#E8DCD5]">
                      {isMy ? selectedProduct.unitGuideMy : selectedProduct.unitGuideEn}
                    </span>
                  )}
                </div>
              ) : (
                <p className="mt-1 text-xs text-[#7D626E]">
                  {isMy
                    ? 'အောက်မှာ အရင်းနဲ့ မျှတတဲ့ဈေး စမ်းတွက်ကြည့်နိုင်ပါတယ်'
                    : 'Calculate your local batch cost and profit-safe price below.'}
                </p>
              )}
            </div>

            <FairPriceBuilder lang={lang} product={selectedProduct} />
          </section>
        )}

        {/* STAGE 3: SELL (Next Step) */}
        {screen === 'sell' && (
          <section className="animate-fade-up rounded-3xl border border-[#E8DCD5] bg-white p-6 shadow-[0_4px_20px_-6px_rgba(98,24,58,0.1)]">
            <h1 className="text-lg font-bold text-[#62183A]">
              {isMy ? 'အရောင်း မှတ်မယ်' : 'My Sales Record'}
            </h1>
            <p className="mt-1.5 text-sm text-[#7D626E]">
              {isMy
                ? 'နောက်တစ်ဆင့် တည်ဆောက်ပါမည် (ဝယ်သူအမှာကတ် + လျှို့ဝှက်နံပါတ်ပါ ကိုယ်ပိုင်အရောင်းစာရင်း)။'
                : 'Next step to build (Buyer Order QR Card + PIN Private Sales Ledger).'}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
