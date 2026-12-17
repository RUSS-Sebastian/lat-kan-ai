import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Leaf,
  Loader2,
  Mic,
  MicOff,
  Package,
  RefreshCw,
  Scissors,
  Sparkles,
  Trees,
  Wheat,
} from 'lucide-react';
import { LOCAL_RESOURCES, SELLER_SKILLS } from '../../data/discoverCatalog.js';
import { fetchDiscoverIdeas } from '../../services/aiClient.js';
import { useSpeechInput } from '../../hooks/useSpeechInput.js';

const RESOURCE_ICONS = {
  'peanuts-sesame': Wheat,
  'chilies-veggies': Leaf,
  'coconut-jaggery': Package,
  'bamboo-cotton': Trees,
};

const SKILL_ICONS = {
  cooking: ChefHat,
  preserving: Package,
  weaving: Sparkles,
  sewing: Scissors,
};

/**
 * Stage 1 (Discover) — Minimal 2-Tap Guided Flow.
 *
 * Step 1: Tap 1 of 4 clean resource options (auto-advances -> zero extra Next button!)
 * Step 2: Tap 1 of 4 clean skill options (auto-loads 3 ideas immediately!)
 * Step 3: 3 crisp product cards with 1-tap handoff to Create Poster.
 */
export default function DiscoverFlow({ lang, isOnline, onSelectProduct }) {
  const isMy = lang === 'my';

  const [step, setStep] = useState('resource'); // 'resource' | 'skill' | 'results'
  const [chosenResource, setChosenResource] = useState(null);
  const [chosenSkill, setChosenSkill] = useState(null);
  const [showOther, setShowOther] = useState(false);
  const [customNote, setCustomNote] = useState('');

  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState([]);
  const [resultSource, setResultSource] = useState('offline');
  const [expandedId, setExpandedId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const speech = useSpeechInput({
    lang,
    onResult: (transcript) => setCustomNote(transcript),
  });

  const runSearch = async ({ resourceId, skillId, note }) => {
    setStep('results');
    setErrorMsg('');
    setExpandedId(null);
    setLoading(true);
    try {
      const result = await fetchDiscoverIdeas({
        resources: resourceId ? [resourceId] : [],
        skills: skillId ? [skillId] : [],
        customNote: (note || '').trim(),
        isOnline,
      });
      setIdeas(result.ideas || []);
      setResultSource(result.source || 'offline');
    } catch {
      setErrorMsg(isMy ? 'ထပ်မံကြိုးစားကြည့်ပါ' : 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePickResource = (resourceId) => {
    setChosenResource(resourceId);
    setShowOther(false);
    setStep('skill');
  };

  const handlePickSkill = (skillId) => {
    setChosenSkill(skillId);
    runSearch({
      resourceId: chosenResource,
      skillId,
      note: customNote,
    });
  };

  // =========================================================================
  // STEP 1: 4 CLEAN RESOURCE OPTIONS (1 TAP -> NEXT)
  // =========================================================================
  if (step === 'resource') {
    return (
      <section className="pt-2">
        <p className="text-xs font-semibold text-stone-400">
          {isMy ? 'အဆင့် ၁ / ၂' : 'Step 1 of 2'}
        </p>
        <h1 className="mt-1 text-xl font-bold text-stone-900">
          {isMy ? 'အိမ်မှာ ဘာရှိလဲ?' : 'What do you have at home?'}
        </h1>

        <div className="mt-5 space-y-2.5">
          {LOCAL_RESOURCES.map((item) => {
            const Icon = RESOURCE_ICONS[item.id] || Leaf;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePickResource(item.id)}
                className="flex w-full items-center gap-3.5 rounded-2xl border border-stone-200/90 bg-white px-4 py-4 text-left shadow-sm transition hover:border-brand-maroon active:scale-[0.99]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="flex-1 text-base font-semibold text-stone-900">
                  {isMy ? item.labelMy : item.labelEn}
                </span>
                <ChevronRight className="h-5 w-5 text-stone-400" />
              </button>
            );
          })}
        </div>

        {/* Quiet Optional Voice / Other Trigger */}
        <div className="mt-5">
          {!showOther ? (
            <button
              type="button"
              onClick={() => setShowOther(true)}
              className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-brand-maroon"
            >
              <Mic className="h-4 w-4" />
              <span>{isMy ? 'အခြားပစ္စည်း (အသံနဲ့ပြော)' : 'Other item (speak or type)'}</span>
            </button>
          ) : (
            <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={speech.isListening ? speech.stopListening : speech.startListening}
                  aria-label={isMy ? 'အသံနဲ့ပြောမယ်' : 'Speak'}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${
                    speech.isListening ? 'animate-pulse bg-rose-600' : 'bg-brand-maroon'
                  }`}
                >
                  {speech.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  maxLength={80}
                  placeholder={isMy ? 'ဥပမာ - မန်ကျည်းသီး' : 'e.g., Tamarind'}
                  className="h-11 flex-1 rounded-xl bg-stone-50 px-3 text-sm text-stone-900 ring-1 ring-stone-200"
                />
                <button
                  type="button"
                  disabled={!customNote.trim()}
                  onClick={() => {
                    setChosenResource(null);
                    setStep('skill');
                  }}
                  className={`flex h-11 items-center rounded-xl px-3.5 text-sm font-semibold ${
                    customNote.trim()
                      ? 'bg-stone-900 text-white'
                      : 'cursor-not-allowed bg-stone-200 text-stone-400'
                  }`}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {speech.error && (
                <p role="alert" className="mt-2 text-xs text-amber-700">
                  {speech.error}
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // STEP 2: 4 CLEAN SKILL OPTIONS (1 TAP -> INSTANT IDEAS)
  // =========================================================================
  if (step === 'skill') {
    const pickedResourceObj = LOCAL_RESOURCES.find((r) => r.id === chosenResource);
    const pickedLabel = pickedResourceObj
      ? isMy
        ? pickedResourceObj.labelMy
        : pickedResourceObj.labelEn
      : customNote;

    return (
      <section className="pt-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-stone-400">
            {isMy ? 'အဆင့် ၂ / ၂' : 'Step 2 of 2'}
          </p>
          <button
            type="button"
            onClick={() => setStep('resource')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-brand-maroon"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{pickedLabel}</span>
          </button>
        </div>

        <h1 className="mt-1 text-xl font-bold text-stone-900">
          {isMy ? 'ဘာလုပ်တတ်လဲ?' : 'What can you make?'}
        </h1>

        <div className="mt-5 space-y-2.5">
          {SELLER_SKILLS.map((skill) => {
            const Icon = SKILL_ICONS[skill.id] || Sparkles;
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => handlePickSkill(skill.id)}
                className="flex w-full items-center gap-3.5 rounded-2xl border border-stone-200/90 bg-white px-4 py-4 text-left shadow-sm transition hover:border-brand-maroon active:scale-[0.99]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="flex-1 text-base font-semibold text-stone-900">
                  {isMy ? skill.labelMy : skill.labelEn}
                </span>
                <ChevronRight className="h-5 w-5 text-stone-400" />
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // STEP 3: 3 CLEAN PRODUCT CARDS
  // =========================================================================
  return (
    <section className="pt-2">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep('resource')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-brand-maroon"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isMy ? 'ပြန်ရွေးမယ်' : 'Start over'}</span>
        </button>

        {!loading && (
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-stone-200/80 px-2 py-0.5 text-[11px] font-semibold text-stone-600">
              {resultSource === 'ai'
                ? isMy
                  ? 'AI အကြံပြုချက်'
                  : 'AI Live'
                : isMy
                  ? 'အင်တာနက်မလို လမ်းညွှန်'
                  : 'Offline Guide'}
            </span>
            <button
              type="button"
              onClick={() =>
                runSearch({
                  resourceId: chosenResource,
                  skillId: chosenSkill,
                  note: customNote,
                })
              }
              aria-label={isMy ? 'ပြန်ရှာမယ်' : 'Refresh'}
              className="rounded-md p-1 text-stone-400 hover:text-stone-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      <h1 className="mb-4 text-xl font-bold text-stone-900">
        {isMy ? 'ရောင်းဖို့ ၁ ခု ရွေးပါ' : 'Choose 1 product'}
      </h1>

      {loading && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-stone-200 bg-white py-14 text-center"
        >
          <Loader2 className="h-7 w-7 animate-spin text-brand-maroon" />
          <p className="text-sm font-medium text-stone-600">
            {isMy ? 'ရှာပေးနေပါတယ်...' : 'Finding ideas...'}
          </p>
        </div>
      )}

      {!loading && errorMsg && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-white p-6 text-center">
          <p className="text-sm font-medium text-rose-700">{errorMsg}</p>
        </div>
      )}

      {!loading && ideas.length > 0 && (
        <div className="space-y-3">
          {ideas.map((idea, idx) => {
            const key = idea.id || String(idx);
            const isOpen = expandedId === key;
            const steps = isMy ? idea.stepsMy : idea.stepsEn;

            return (
              <article
                key={key}
                className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-bold text-stone-900">
                    {isMy ? idea.nameMy : idea.nameEn}
                  </h2>
                  <span className="shrink-0 text-xs font-bold text-emerald-700">
                    {isMy ? idea.priceRangeMy : idea.priceRangeEn}
                  </span>
                </div>

                <p className="mt-1.5 text-sm text-stone-600">
                  {isMy ? idea.whyItSellsMy : idea.whyItSellsEn}
                </p>

                {steps?.length > 0 && (
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : key)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-brand-maroon"
                    >
                      <span>{isMy ? 'ပြုလုပ်နည်း' : 'How to make'}</span>
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="mt-2 rounded-xl bg-stone-50 p-3 text-xs text-stone-700">
                        <ol className="list-decimal space-y-1 pl-4">
                          {steps.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ol>
                        {(idea.packagingTipMy || idea.packagingTipEn) && (
                          <p className="mt-2 border-t border-stone-200 pt-2 text-stone-600">
                            {isMy ? idea.packagingTipMy : idea.packagingTipEn}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onSelectProduct(idea)}
                  className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-maroon text-sm font-semibold text-white transition hover:bg-brand-maroon-dark active:scale-[0.99]"
                >
                  <span>{isMy ? 'ဒါကို ရွေးမယ်' : 'Choose This'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            );
          })}

          <p className="pt-1 text-center text-[11px] text-stone-400">
            {isMy
              ? '* ခန့်မှန်းဈေးနှုန်းသာဖြစ်သည် — ဒေသပေါက်ဈေးနှင့် သန့်ရှင်းမှုကို ကိုယ်တိုင်စစ်ဆေးပါ။'
              : '* Prices are estimates — verify local costs & food safety before selling.'}
          </p>
        </div>
      )}
    </section>
  );
}
