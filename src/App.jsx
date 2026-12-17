import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ImagePlus,
  Sparkles,
  Sprout,
  WifiOff,
} from 'lucide-react';
import { useOnlineStatus } from './hooks/useOnlineStatus.js';
import DiscoverFlow from './components/discover/DiscoverFlow.jsx';

/**
 * Root Shell for Lat-Kan AI (လက်ကမ်း AI).
 * Preserves the exact calm Home-first UX (3 actions on Home, minimal inner header)
 * elevated with warm Myanmar-inspired maroon, gold, and jade visual craftsmanship.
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
      priceMmk: idea.suggestedPriceMmk || 4000,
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
      iconBg: 'bg-gradient-to-br from-[#6B1D45] to-[#8F2B5D] text-white shadow-sm shadow-brand-maroon/25',
    },
    {
      id: 'create',
      icon: ImagePlus,
      titleMy: 'ရောင်းဖို့ပုံ လုပ်မယ်',
      titleEn: 'Make Selling Picture',
      subMy: 'ဓာတ်ပုံ + ဈေး + အမှာကုဒ်',
      subEn: 'Safe photo, price & Order QR',
      iconBg: 'bg-gradient-to-br from-[#0F766E] to-[#149187] text-white shadow-sm shadow-brand-teal/25',
    },
    {
      id: 'sell',
      icon: BookOpen,
      titleMy: 'အရောင်း မှတ်မယ်',
      titleEn: 'My Sales Record',
      subMy: 'ကိုယ်ပိုင်ဝင်ငွေစာရင်း (လျှို့ဝှက်နံပါတ်)',
      subEn: 'Private income record (PIN)',
      iconBg: 'bg-gradient-to-br from-[#B87D14] to-[#D99B26] text-white shadow-sm shadow-amber-600/25',
    },
  ];

  return (
    <div className="latkan-canvas min-h-screen text-stone-900">
      {/* Ultra-Minimal Top Bar */}
      <header className="mx-auto flex max-w-md items-center justify-between px-5 py-4">
        {screen === 'home' ? (
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6B1D45] to-[#4E1331] text-amber-200 shadow-sm shadow-brand-maroon/25">
              <Sprout className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-stone-900">
              {isMy ? 'လက်ကမ်း AI' : 'Lat-Kan AI'}
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/80 px-3 text-sm font-semibold text-stone-700 shadow-sm ring-1 ring-stone-200/80 transition hover:bg-white hover:text-brand-maroon"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isMy ? 'မူလစာမျက်နှာ' : 'Home'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setLang((prev) => (prev === 'my' ? 'en' : 'my'))}
          className="h-9 rounded-xl bg-white/90 px-3.5 text-xs font-bold text-stone-700 shadow-sm ring-1 ring-stone-200/80 transition hover:text-brand-maroon hover:ring-brand-maroon/40"
        >
          {isMy ? 'EN' : 'မြန်မာ'}
        </button>
      </header>

      {/* Main Centered Canvas */}
      <main className="mx-auto max-w-md px-5 pb-12 pt-1">
        {/* HOME SCREEN: Rich Brand Greeting + 3 Calm Actions */}
        {screen === 'home' && (
          <section className="animate-fade-up pt-1">
            {/* Editorial Burgundy-Gold Welcome Card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5B1539] via-[#6B1D45] to-[#440F2B] p-6 text-white shadow-lg shadow-brand-maroon/20">
              <div className="latkan-weave pointer-events-none absolute inset-0" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-amber-400/15 blur-2xl"
              />
              <div className="relative">
                <div className="mb-3 h-1 w-10 rounded-full bg-gradient-to-r from-amber-300 to-amber-500" />
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  {isMy ? 'မင်္ဂလာပါ' : 'Welcome'}
                </h1>
                <p className="mt-1 text-sm text-rose-100/90">
                  {isMy ? 'ဒီနေ့ ဘာလုပ်ချင်လဲ?' : 'What would you like to do today?'}
                </p>
              </div>
            </div>

            {/* 3 Elevated Tactile Action Cards */}
            <div className="mt-5 space-y-3">
              {homeActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => setScreen(action.id)}
                    className="group flex w-full items-center gap-4 rounded-2xl border border-stone-200/80 bg-white/95 p-4 text-left shadow-[0_2px_12px_-4px_rgba(107,29,69,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-maroon/30 hover:shadow-[0_10px_24px_-8px_rgba(107,29,69,0.16)] active:translate-y-0 active:scale-[0.99]"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${action.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-base font-bold text-stone-900">
                        {isMy ? action.titleMy : action.titleEn}
                      </span>
                      <span className="mt-0.5 block text-xs text-stone-500">
                        {isMy ? action.subMy : action.subEn}
                      </span>
                    </div>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-400 transition group-hover:bg-brand-maroon/10 group-hover:text-brand-maroon">
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quiet Offline Status & Demo Switch (Home bottom only) */}
            <div className="mt-8 flex items-center justify-between px-1 text-xs text-stone-400">
              <span className="inline-flex items-center gap-1.5">
                {isOnline ? (
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-amber-600" />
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
                className="underline underline-offset-2 transition hover:text-stone-700"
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

        {/* STAGE 2: CREATE (Receives selectedProduct — Next Step) */}
        {screen === 'create' && (
          <section className="animate-fade-up rounded-3xl border border-stone-200/80 bg-white p-6 shadow-[0_4px_20px_-6px_rgba(107,29,69,0.1)]">
            {selectedProduct && (
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-emerald-200/70 bg-emerald-50/80 px-4 py-3">
                <div>
                  <p className="text-[11px] font-semibold text-emerald-700">
                    {isMy ? 'ရွေးထားသော ထုတ်ကုန်' : 'Selected product'}
                  </p>
                  <p className="text-sm font-bold text-stone-900">
                    {isMy ? selectedProduct.nameMy : selectedProduct.nameEn}
                  </p>
                </div>
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-emerald-800 shadow-sm">
                  {selectedProduct.priceMmk.toLocaleString()} MMK
                </span>
              </div>
            )}
            <h1 className="text-lg font-bold text-stone-900">
              {isMy ? 'ရောင်းဖို့ပုံ လုပ်မယ်' : 'Make Selling Picture'}
            </h1>
            <p className="mt-1.5 text-sm text-stone-500">
              {isMy
                ? 'နောက်တစ်ဆင့် တည်ဆောက်ပါမည် (ဓာတ်ပုံ နေရပ်ဖျက်ပေးခြင်း + ဈေးနှုန်း + ရောင်းဖို့ပုံနှင့် အမှာကုဒ်)။'
                : 'Next step to build (Photo GPS Privacy Shield + pricing + Poster & Order QR).'}
            </p>
          </section>
        )}

        {/* STAGE 3: SELL (Next Step) */}
        {screen === 'sell' && (
          <section className="animate-fade-up rounded-3xl border border-stone-200/80 bg-white p-6 shadow-[0_4px_20px_-6px_rgba(107,29,69,0.1)]">
            <h1 className="text-lg font-bold text-stone-900">
              {isMy ? 'အရောင်း မှတ်မယ်' : 'My Sales Record'}
            </h1>
            <p className="mt-1.5 text-sm text-stone-500">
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
