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
 *
 * ULTRA-SIMPLE HOME-FIRST ARCHITECTURE:
 * - Home screen displays ONLY 3 calm, dignified actions (Find Idea / Make Poster / Sales).
 * - Inner screens have zero tab bars or footers — just a clean "<- Home" button + language switch.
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
      accent: 'bg-brand-maroon/10 text-brand-maroon',
    },
    {
      id: 'create',
      icon: ImagePlus,
      titleMy: 'ရောင်းဖို့ပုံ လုပ်မယ်',
      titleEn: 'Make Selling Picture',
      subMy: 'ဓာတ်ပုံ + ဈေး + အမှာကုဒ်',
      subEn: 'Safe photo, price & Order QR',
      accent: 'bg-brand-teal/10 text-brand-teal',
    },
    {
      id: 'sell',
      icon: BookOpen,
      titleMy: 'အရောင်း မှတ်မယ်',
      titleEn: 'My Sales Record',
      subMy: 'ကိုယ်ပိုင်ဝင်ငွေစာရင်း (လျှို့ဝှက်နံပါတ်)',
      subEn: 'Private income record (PIN)',
      accent: 'bg-stone-200/80 text-stone-700',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-stone-900">
      {/* Ultra-Minimal Top Bar */}
      <header className="mx-auto flex max-w-md items-center justify-between px-5 py-4">
        {screen === 'home' ? (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-maroon text-white">
              <Sprout className="h-4 w-4" />
            </div>
            <span className="text-base font-bold text-stone-900">
              {isMy ? 'လက်ကမ်း AI' : 'Lat-Kan AI'}
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-stone-600 hover:bg-stone-200/60 hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isMy ? 'မူလစာမျက်နှာ' : 'Home'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setLang((prev) => (prev === 'my' ? 'en' : 'my'))}
          className="h-8 rounded-lg border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-700 hover:border-brand-maroon hover:text-brand-maroon"
        >
          {isMy ? 'EN' : 'မြန်မာ'}
        </button>
      </header>

      {/* Main Centered Canvas */}
      <main className="mx-auto max-w-md px-5 pb-12 pt-2">
        {/* HOME SCREEN: Only 3 Calm Actions */}
        {screen === 'home' && (
          <section className="pt-4">
            <h1 className="text-2xl font-bold text-stone-900">
              {isMy ? 'မင်္ဂလာပါ' : 'Welcome'}
            </h1>
            <p className="mt-1 text-sm text-stone-500">
              {isMy ? 'ဒီနေ့ ဘာလုပ်ချင်လဲ?' : 'What would you like to do today?'}
            </p>

            <div className="mt-6 space-y-3">
              {homeActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => setScreen(action.id)}
                    className="flex w-full items-center gap-4 rounded-2xl border border-stone-200/90 bg-white p-4 text-left shadow-sm transition hover:border-brand-maroon/40 active:scale-[0.99]"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${action.accent}`}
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
                    <ChevronRight className="h-5 w-5 shrink-0 text-stone-400" />
                  </button>
                );
              })}
            </div>

            {/* Quiet Offline Status & Demo Switch (Home bottom only) */}
            <div className="mt-10 flex items-center justify-between text-xs text-stone-400">
              <span className="inline-flex items-center gap-1.5">
                {!isOnline && <WifiOff className="h-3.5 w-3.5 text-amber-600" />}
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
                className="underline underline-offset-2 hover:text-stone-700"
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
          <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            {selectedProduct && (
              <div className="mb-4 rounded-xl bg-emerald-50 px-3.5 py-2.5">
                <p className="text-xs font-medium text-emerald-700">
                  {isMy ? 'ရွေးထားသော ထုတ်ကုန်' : 'Selected product'}
                </p>
                <p className="text-sm font-bold text-stone-900">
                  {isMy ? selectedProduct.nameMy : selectedProduct.nameEn} ·{' '}
                  {selectedProduct.priceMmk.toLocaleString()} MMK
                </p>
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
          <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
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
