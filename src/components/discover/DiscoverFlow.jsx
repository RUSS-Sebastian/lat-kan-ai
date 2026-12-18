import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Loader2,
  Mic,
  MicOff,
  Package,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import {
  RESOURCE_CATEGORIES,
  SELLER_SKILLS,
} from '../../data/discoverCatalog.js';
import { fetchDiscoverIdeas } from '../../services/aiClient.js';
import { speakLabel, stopSpeaking } from '../../services/speechPlayer.js';
import { useSpeechInput } from '../../hooks/useSpeechInput.js';

/**
 * Stage 1 (Discover) — 5-Category Photo-First + Tap-to-Speak Flow.
 *
 * ACCESSIBILITY & CLARITY FOR RURAL WOMEN:
 * - Every category (5) AND every sub-item (18) displays a crisp, locally bundled
 *   Myanmar photograph (~14-21 KB each, works 100% offline).
 * - Tapping any category or item immediately pronounces its name in Burmese
 *   (bundled offline MP3 clips) or English (Web Speech API).
 * - Each card also includes a clean speaker button so users can listen before choosing.
 */
export default function DiscoverFlow({
  lang,
  isOnline,
  savedIdeaIds = [],
  onToggleSaveIdea,
  onSelectProduct,
  onOpenSavedIdeas,
}) {
  const isMy = lang === 'my';

  const [step, setStep] = useState('category'); // 'category' | 'item' | 'skill' | 'level' | 'results'
  const [chosenCategoryId, setChosenCategoryId] = useState(null);
  const [chosenItemId, setChosenItemId] = useState(null);
  const [chosenSkillId, setChosenSkillId] = useState(null);
  const [chosenLevel, setChosenLevel] = useState(''); // 'starter' | 'experienced'
  const [showOther, setShowOther] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [showOtherSkill, setShowOtherSkill] = useState(false);
  const [customSkill, setCustomSkill] = useState('');
  const [speakingId, setSpeakingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState([]);
  const [resultSource, setResultSource] = useState('offline');
  const [expandedId, setExpandedId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const speech = useSpeechInput({
    lang,
    onResult: (transcript) => setCustomNote(transcript),
  });

  // Separate voice hook for Step 3 so custom item & custom skill never overwrite each other
  const skillSpeech = useSpeechInput({
    lang,
    onResult: (transcript) => setCustomSkill(transcript),
  });

  const chosenCategory = RESOURCE_CATEGORIES.find((c) => c.id === chosenCategoryId);
  const chosenItem = chosenCategory?.items.find((i) => i.id === chosenItemId);

  const triggerSpeak = (obj) => {
    if (!obj) return;
    setSpeakingId(obj.id);
    speakLabel({
      id: obj.id,
      textMy: obj.labelMy,
      textEn: obj.labelEn,
      lang,
    });
    setTimeout(() => {
      setSpeakingId((curr) => (curr === obj.id ? null : curr));
    }, 1500);
  };

  const runSearch = async ({
    categoryId,
    itemId,
    skillId,
    note,
    skillText,
    level,
  }) => {
    setStep('results');
    setErrorMsg('');
    setExpandedId(null);
    setLoading(true);
    try {
      const result = await fetchDiscoverIdeas({
        lang,
        categoryId: categoryId || '',
        resources: itemId ? [itemId] : [],
        skills: skillId ? [skillId] : [],
        customNote: (note || '').trim(),
        customSkill: (skillText || '').trim(),
        skillLevel: level || '',
        isOnline,
      });
      setIdeas(result.ideas || []);
      setResultSource(result.source || 'offline');
    } catch {
      setErrorMsg(
        isMy ? 'နောက်တစ်ခါ ပြန်နှိပ်ကြည့်ပါနော်' : 'Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePickCategory = (cat) => {
    triggerSpeak(cat);
    setChosenCategoryId(cat.id);
    setChosenItemId(null);
    setShowOther(false);
    setShowOtherSkill(false);
    setStep('item');
  };

  const handlePickItem = (item) => {
    triggerSpeak(item);
    setChosenItemId(item.id);
    setShowOtherSkill(false);
    setStep('skill');
  };

  const handlePickSkill = (skillId) => {
    setChosenSkillId(skillId);
    setCustomSkill('');
    setStep('level');
  };

  const handleSubmitCustomSkill = (e) => {
    if (e) e.preventDefault();
    skillSpeech.stopListening();
    const cleaned = customSkill.trim();
    if (!cleaned) return;
    setChosenSkillId(null);
    setStep('level');
  };

  const handlePickLevel = (levelId) => {
    setChosenLevel(levelId);
    runSearch({
      categoryId: chosenCategoryId,
      itemId: chosenItemId,
      skillId: chosenSkillId,
      note: customNote,
      skillText: customSkill,
      level: levelId,
    });
  };

  const progressBar = (activeCount) => (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#7B5B67]">
        <span>{isMy ? `အဆင့် ${activeCount} / ၄` : `Step ${activeCount} of 4`}</span>
      </div>
      <div className="flex items-center gap-2" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              n < activeCount
                ? 'bg-[#7A2E4A]'
                : n === activeCount
                  ? 'bg-gradient-to-r from-[#7A2E4A] via-[#E7B14A] to-[#D76B7F]'
                  : 'bg-[#EFE1D6]'
            }`}
          />
        ))}
      </div>
    </div>
  );

  // =========================================================================
  // STEP 1: 5 PHOTO-FIRST VILLAGE CATEGORIES + TAP-TO-SPEAK
  // =========================================================================
  if (step === 'category') {
    return (
      <section className="animate-fade-up pt-1">
        {progressBar(1)}

        {/* Calm 1-tap shortcut to view already-saved ideas & their full making guides */}
        {savedIdeaIds.length > 0 && onOpenSavedIdeas && (
          <button
            type="button"
            onClick={onOpenSavedIdeas}
            className="mb-3.5 flex w-full items-center justify-between gap-2 rounded-2xl border border-[#E7B14A]/55 bg-[#FFF7E6] px-3.5 py-2.5 text-left transition hover:border-[#D76B7F] active:scale-[0.99]"
          >
            <span className="inline-flex min-w-0 items-center gap-2 text-[13px] font-bold text-[#7A2E4A]">
              <BookmarkCheck className="h-4 w-4 shrink-0 text-[#D76B7F]" />
              <span className="truncate">
                {isMy
                  ? `သိမ်းထားပြီး (${savedIdeaIds.length}) ခု ပြန်ကြည့်မယ်`
                  : `View ${savedIdeaIds.length} saved ${savedIdeaIds.length === 1 ? 'idea' : 'ideas'}`}
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#7A2E4A]" />
          </button>
        )}

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
          {isMy ? 'အိမ်မှာ ဘာအမျိုးအစား ရှိလဲ?' : 'What category do you have?'}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#7B5B67]">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#D76B7F]" />
          <span>
            {isMy
              ? 'စပီကာပုံ နှိပ်ပြီး အသံနားထောင်နိုင်ပါတယ်'
              : 'Tap the speaker icon to hear each option read aloud'}
          </span>
        </p>

        <div className="mt-4 space-y-2.5">
          {RESOURCE_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="editorial-card group flex w-full items-center gap-2 rounded-2xl p-2.5 pr-3 transition-all duration-200 hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => handlePickCategory(cat)}
                className="flex min-w-0 flex-1 items-center gap-3.5 text-left active:scale-[0.99]"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FFFDF5] ring-1 ring-[#EFE1D6]">
                  <img
                    src={cat.image}
                    alt={isMy ? cat.labelMy : cat.labelEn}
                    width="56"
                    height="56"
                    loading="eager"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold leading-snug text-[#3B1A26]">
                    {isMy ? cat.labelMy : cat.labelEn}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-[#7B5B67]">
                    {isMy ? cat.examplesMy : cat.examplesEn}
                  </span>
                </div>
              </button>

              {/* Dedicated Listen Button (lets low-literacy users hear before selecting) */}
              <button
                type="button"
                onClick={() => triggerSpeak(cat)}
                aria-label={
                  isMy
                    ? `${cat.labelMy} အသံနားထောင်ရန်`
                    : `Listen to ${cat.labelEn}`
                }
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 transition ${
                  speakingId === cat.id
                    ? 'bg-[#D76B7F] text-white ring-[#D76B7F]'
                    : 'bg-[#FFFDF5] text-[#7A2E4A] ring-[#EFE1D6] hover:bg-[#D76B7F]/15 hover:text-[#D76B7F]'
                }`}
              >
                <Volume2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => handlePickCategory(cat)}
                aria-label={isMy ? 'ရွေးချယ်ရန်' : 'Select'}
                className="flex h-7 w-7 shrink-0 items-center justify-center text-[#B2959F] transition group-hover:translate-x-0.5 group-hover:text-[#7A2E4A]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Prominent Spacious Voice / Text Card (360px Comfortable Layout) */}
        <div className="mt-4">
          {!showOther ? (
            <button
              type="button"
              onClick={() => setShowOther(true)}
              className="group flex w-full items-center gap-3.5 rounded-2xl border border-[#D76B7F]/45 bg-[#FFF7E6] p-3.5 text-left shadow-[0_4px_16px_-6px_rgba(215,107,127,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D76B7F] active:scale-[0.99]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D76B7F] text-white shadow-sm">
                <Mic className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold leading-snug text-[#521A2F]">
                  {isMy
                    ? 'အခြားပစ္စည်း (အသံနဲ့ပြော / ရေးမယ်)'
                    : 'Other item (speak or type)'}
                </span>
                <span className="mt-0.5 block text-xs text-[#7B5B67]">
                  {isMy
                    ? 'တိုတိုနဲ့ ရှင်းရှင်း ပြောပေးပါ'
                    : 'Keep it short and clear'}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#D76B7F] transition group-hover:translate-x-0.5" />
            </button>
          ) : (
            <div className="animate-fade-up rounded-2xl border border-[#D76B7F]/45 bg-white p-4 shadow-sm">
              <label
                htmlFor="custom-item-input"
                className="mb-2 block text-[12.5px] font-semibold leading-relaxed text-[#521A2F]"
              >
                {isMy
                  ? 'အိမ်မှာရှိတဲ့ ပစ္စည်းကို တိုတိုနဲ့ ရှင်းရှင်း ပြော သို့မဟုတ် ရေးပေးပါ'
                  : 'Speak or type your item briefly (e.g., Tamarind, soybeans)'}
              </label>
              <input
                id="custom-item-input"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                maxLength={160}
                placeholder={isMy ? 'ဥပမာ - မန်ကျည်းသီး၊ ငှက်ပျောသီး' : 'e.g., Tamarind, banana'}
                className="h-11 w-full rounded-xl bg-[#FFFDF5] px-3.5 text-sm text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
              />
              <div className="mt-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={speech.isListening ? speech.stopListening : speech.startListening}
                  aria-label={isMy ? 'အသံနဲ့ပြောမယ်' : 'Speak'}
                  className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold text-white shadow-sm transition ${
                    speech.isListening
                      ? 'animate-pulse bg-[#E7B14A] text-[#3B1A26]'
                      : 'bg-[#D76B7F] hover:bg-[#BE566A]'
                  }`}
                >
                  {speech.isListening ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                  <span>
                    {speech.isListening
                      ? isMy
                        ? 'ရပ်မယ်'
                        : 'Stop'
                      : isMy
                        ? 'အသံနဲ့ပြောမယ်'
                        : 'Tap to speak'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!customNote.trim()}
                  onClick={() => {
                    speech.stopListening();
                    setChosenCategoryId(null);
                    setChosenItemId(null);
                    setStep('skill');
                  }}
                  className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-bold transition ${
                    customNote.trim()
                      ? 'bg-[#7A2E4A] text-white shadow-sm hover:bg-[#61223A]'
                      : 'cursor-not-allowed bg-[#EFE1D6] text-[#9E8490]'
                  }`}
                >
                  <span>{isMy ? 'ရှေ့ဆက်' : 'Next'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {speech.isListening && (
                <p role="status" className="mt-2.5 text-xs font-medium text-[#7A2E4A]">
                  {isMy
                    ? 'နားထောင်နေပါတယ်... တိုတိုလေး ပြောပေးပါ (ပြောပြီးရင် ခဏစောင့်ပါ သို့မဟုတ် ရပ်မယ် နှိပ်ပါ)'
                    : 'Listening... keep it short (pause when done or tap Stop)'}
                </p>
              )}
              {speech.error && (
                <p role="alert" className="mt-2 text-xs text-[#D76B7F]">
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
  // STEP 2: SPECIFIC ITEMS WITH RESPECTIVE PHOTOS + TAP-TO-SPEAK
  // =========================================================================
  if (step === 'item' && chosenCategory) {
    return (
      <section className="animate-fade-up pt-1">
        {progressBar(2)}

        <button
          type="button"
          onClick={() => setStep('category')}
          className="mb-3 inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] transition hover:ring-[#D76B7F]"
        >
          <img
            src={chosenCategory.image}
            alt=""
            className="h-5 w-5 rounded-full object-cover"
          />
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isMy ? chosenCategory.labelMy : chosenCategory.labelEn}</span>
        </button>

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
          {isMy ? 'ဘယ်ပစ္စည်း အဓိကရှိလဲ?' : 'Which item do you have?'}
        </h1>

        <div className="mt-4 space-y-2.5">
          {chosenCategory.items.map((item) => (
            <div
              key={item.id}
              className="editorial-card group flex w-full items-center gap-2 rounded-2xl p-2.5 pr-3 transition-all duration-200 hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => handlePickItem(item)}
                className="flex min-w-0 flex-1 items-center gap-3.5 text-left active:scale-[0.99]"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FFFDF5] ring-1 ring-[#EFE1D6]">
                  <img
                    src={item.image}
                    alt={isMy ? item.labelMy : item.labelEn}
                    width="56"
                    height="56"
                    loading="eager"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="flex-1 text-base font-bold text-[#3B1A26]">
                  {isMy ? item.labelMy : item.labelEn}
                </span>
              </button>

              <button
                type="button"
                onClick={() => triggerSpeak(item)}
                aria-label={
                  isMy
                    ? `${item.labelMy} အသံနားထောင်ရန်`
                    : `Listen to ${item.labelEn}`
                }
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 transition ${
                  speakingId === item.id
                    ? 'bg-[#D76B7F] text-white ring-[#D76B7F]'
                    : 'bg-[#FFFDF5] text-[#7A2E4A] ring-[#EFE1D6] hover:bg-[#D76B7F]/15 hover:text-[#D76B7F]'
                }`}
              >
                <Volume2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => handlePickItem(item)}
                aria-label={isMy ? 'ရွေးချယ်ရန်' : 'Select'}
                className="flex h-7 w-7 shrink-0 items-center justify-center text-[#B2959F] transition group-hover:translate-x-0.5 group-hover:text-[#7A2E4A]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // =========================================================================
  // STEP 3: SMART-FILTERED SKILLS (2–3 RELEVANT OPTIONS -> INSTANT 3 IDEAS)
  // =========================================================================
  if (step === 'skill') {
    const allowedSkillIds = chosenCategory?.skillIds || [
      'cooking',
      'preserving',
      'weaving',
      'sewing',
    ];
    const filteredSkills = SELLER_SKILLS.filter((s) => allowedSkillIds.includes(s.id));
    const backLabel = chosenItem
      ? isMy
        ? chosenItem.labelMy
        : chosenItem.labelEn
      : customNote;

    return (
      <section className="animate-fade-up pt-1">
        {progressBar(3)}

        <button
          type="button"
          onClick={() => setStep(chosenCategory ? 'item' : 'category')}
          className="mb-3 inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] transition hover:ring-[#D76B7F]"
        >
          {chosenItem?.image && (
            <img
              src={chosenItem.image}
              alt=""
              className="h-5 w-5 rounded-full object-cover"
            />
          )}
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </button>

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
          {isMy ? 'ဘာလုပ်တတ်လဲ?' : 'What can you make?'}
        </h1>

        <div className="mt-4 space-y-2.5">
          {filteredSkills.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => handlePickSkill(skill.id)}
              className="editorial-card group flex w-full items-center justify-between rounded-2xl px-4 py-4 text-left transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
            >
              <span className="text-base font-bold text-[#3B1A26]">
                {isMy ? skill.labelMy : skill.labelEn}
              </span>
              <div className="flex h-7 w-7 shrink-0 items-center justify-center text-[#B2959F] transition group-hover:translate-x-0.5 group-hover:text-[#7A2E4A]">
                <ChevronRight className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>

        {/* Prominent Voice / Text Card so users immediately notice they can speak or type */}
        <div className="mt-4">
          {!showOtherSkill ? (
            <button
              type="button"
              onClick={() => setShowOtherSkill(true)}
              className="group flex w-full items-center gap-3.5 rounded-2xl border border-[#D76B7F]/45 bg-[#FFF7E6] p-3.5 text-left shadow-[0_4px_16px_-6px_rgba(215,107,127,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D76B7F] active:scale-[0.99]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D76B7F] text-white shadow-sm">
                <Mic className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold leading-snug text-[#521A2F]">
                  {isMy
                    ? 'အခြားလုပ်တတ်တာ (အသံနဲ့ပြော / ရေးမယ်)'
                    : 'Other skill (speak or type)'}
                </span>
                <span className="mt-0.5 block text-xs text-[#7B5B67]">
                  {isMy
                    ? 'တိုတိုနဲ့ ရှင်းရှင်း ပြောပေးပါ'
                    : 'Keep it short and clear'}
                </span>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#D76B7F] transition group-hover:translate-x-0.5" />
            </button>
          ) : (
            <form
              onSubmit={handleSubmitCustomSkill}
              className="animate-fade-up rounded-2xl border border-[#D76B7F]/45 bg-white p-4 shadow-sm"
            >
              <label
                htmlFor="custom-skill-input"
                className="mb-2 block text-[12.5px] font-semibold leading-relaxed text-[#521A2F]"
              >
                {isMy
                  ? 'တိုတိုနဲ့ ရှင်းရှင်း ပြောပြ သို့မဟုတ် ရေးပေးပါ (ဥပမာ - ပန်းထိုး၊ မန်ကျည်းယိုလုပ်)'
                  : 'Keep it short & clear — speak or type your skill (e.g., embroidery, homemade snacks)'}
              </label>

              <textarea
                id="custom-skill-input"
                rows={2}
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmitCustomSkill();
                  }
                }}
                maxLength={220}
                placeholder={
                  isMy
                    ? 'ဥပမာ - ပန်းထိုး၊ မန်ကျည်းယို၊ ကလေးအင်္ကျီချုပ်'
                    : 'e.g., Embroidery, tamarind candy, baby clothes'
                }
                className="w-full resize-none rounded-xl bg-[#FFFDF5] px-3.5 py-2.5 text-sm leading-relaxed text-[#3B1A26] ring-1 ring-[#EFE1D6] focus:bg-white"
              />

              <div className="mt-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={
                    skillSpeech.isListening
                      ? skillSpeech.stopListening
                      : skillSpeech.startListening
                  }
                  aria-label={
                    skillSpeech.isListening
                      ? isMy
                        ? 'အသံဖမ်းတာ ရပ်မယ်'
                        : 'Stop listening'
                      : isMy
                        ? 'အသံနဲ့ပြောမယ်'
                        : 'Speak skill'
                  }
                  className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold text-white shadow-sm transition ${
                    skillSpeech.isListening
                      ? 'animate-pulse bg-[#E7B14A] text-[#3B1A26]'
                      : 'bg-[#D76B7F] hover:bg-[#BE566A]'
                  }`}
                >
                  {skillSpeech.isListening ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                  <span>
                    {skillSpeech.isListening
                      ? isMy
                        ? 'ရပ်မယ်'
                        : 'Stop'
                      : isMy
                        ? 'အသံနဲ့ပြောမယ်'
                        : 'Tap to speak'}
                  </span>
                </button>

                <button
                  type="submit"
                  disabled={!customSkill.trim()}
                  className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-bold transition ${
                    customSkill.trim()
                      ? 'bg-[#7A2E4A] text-white shadow-sm hover:bg-[#61223A]'
                      : 'cursor-not-allowed bg-[#EFE1D6] text-[#9E8490]'
                  }`}
                >
                  <span>{isMy ? 'ရှာမယ်' : 'Find'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {skillSpeech.isListening && (
                <p role="status" className="mt-2.5 text-xs font-medium text-[#7A2E4A]">
                  {isMy
                    ? 'နားထောင်နေပါတယ်... တိုတိုလေး ပြောပေးပါ (ပြောပြီးရင် ခဏစောင့်ပါ သို့မဟုတ် ရပ်မယ် နှိပ်ပါ)'
                    : 'Listening... keep it short (pause when done or tap Stop)'}
                </p>
              )}
              {skillSpeech.error && (
                <p role="alert" className="mt-2 text-xs text-[#D76B7F]">
                  {skillSpeech.error}
                </p>
              )}
            </form>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // STEP 4: COMFORT LEVEL (2 WARM CHOICES -> INSTANT 3 TAILORED IDEAS)
  // =========================================================================
  if (step === 'level') {
    const chosenSkillObj = SELLER_SKILLS.find((s) => s.id === chosenSkillId);
    const skillBackLabel = chosenSkillObj
      ? isMy
        ? chosenSkillObj.labelMy
        : chosenSkillObj.labelEn
      : customSkill.trim();

    const levels = [
      {
        id: 'starter',
        titleMy: 'အလွယ်လေး စလုပ်ချင်တယ်',
        titleEn: 'Start with something easy',
        hintMy: 'အချိန်တိုတိုနဲ့ အရင်းနည်းနည်း စမ်းလုပ်ဖို့',
        hintEn: 'Quick, simple, and low-risk for a first batch',
      },
      {
        id: 'experienced',
        titleMy: 'ပုံမှန် / သေသေသပ်သပ် လုပ်တတ်တယ်',
        titleEn: 'Experienced & detail-ready',
        hintMy: 'အမြတ်ပိုရတဲ့ လက်ဆောင်အဆင့် ရောင်းကုန်လုပ်ဖို့',
        hintEn: 'Higher-value, neatly finished products',
      },
    ];

    return (
      <section className="animate-fade-up pt-1">
        {progressBar(4)}

        <button
          type="button"
          onClick={() => setStep('skill')}
          className="mb-3 inline-flex max-w-full items-center gap-2 rounded-full bg-white py-1.5 pl-2.5 pr-3 text-xs font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] transition hover:ring-[#D76B7F]"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{skillBackLabel}</span>
        </button>

        <h1 className="text-[22px] font-bold leading-snug tracking-tight text-[#521A2F]">
          {isMy ? 'ဘယ်လိုပုံစံ လုပ်ချင်လဲ?' : 'How comfortable do you feel?'}
        </h1>

        <div className="mt-4 space-y-3">
          {levels.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => handlePickLevel(lvl.id)}
              className="editorial-card group flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-4 text-left transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
            >
              <div className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold leading-snug text-[#3B1A26]">
                  {isMy ? lvl.titleMy : lvl.titleEn}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[#7B5B67]">
                  {isMy ? lvl.hintMy : lvl.hintEn}
                </span>
              </div>
              <div className="flex h-7 w-7 shrink-0 items-center justify-center text-[#B2959F] transition group-hover:translate-x-0.5 group-hover:text-[#7A2E4A]">
                <ChevronRight className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  }

  // =========================================================================
  // STEP 5: 3 REFINED PRODUCT CARDS (Plum Headings + Sunlit Amber CTA)
  // =========================================================================
  return (
    <section className="animate-fade-up pt-1">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStep('category')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#7B5B67] transition hover:text-[#7A2E4A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{isMy ? 'အစက ပြန်ရွေးမယ်' : 'Start over'}</span>
        </button>

        {!loading && (
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                resultSource === 'ai'
                  ? 'bg-[#E7B14A] text-[#3B1A26] ring-[#E7B14A]'
                  : resultSource === 'curated'
                    ? 'bg-[#FFF7E6] text-[#7A2E4A] ring-[#E7B14A]/65'
                    : 'bg-[#EFE1D6]/60 text-[#7A2E4A] ring-[#D76B7F]/40'
              }`}
            >
              {resultSource === 'ai'
                ? isMy
                  ? 'ပြောတဲ့အတိုင်း ရှာပေးထားတာ'
                  : 'AI Match'
                : resultSource === 'curated'
                  ? isMy
                    ? 'စိတ်ချရတဲ့ ရွာသုံးနည်း'
                    : 'Village Guide'
                  : isMy
                    ? 'လိုင်းမရှိလည်း ကြည့်လို့ရ'
                    : 'Offline Guide'}
            </span>
            {resultSource !== 'curated' && (
              <button
                type="button"
                onClick={() =>
                  runSearch({
                    categoryId: chosenCategoryId,
                    itemId: chosenItemId,
                    skillId: chosenSkillId,
                    note: customNote,
                    skillText: customSkill,
                    level: chosenLevel,
                  })
                }
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#7A2E4A] shadow-sm ring-1 ring-[#EFE1D6] transition hover:border-[#D76B7F]"
              >
                <RefreshCw className="h-3 w-3" />
                <span>{isMy ? 'ထပ်ရှာ' : 'Retry'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <h1 className="mb-4 text-2xl font-bold tracking-tight text-[#7A2E4A]">
        {isMy ? 'ရောင်းလို့ကောင်းမယ့် ပစ္စည်းတွေ' : 'Products you can make'}
      </h1>

      {loading && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-[#EFE1D6] bg-white py-14 text-center shadow-sm"
        >
          <Loader2 className="h-7 w-7 animate-spin text-[#7A2E4A]" />
          <p className="text-sm font-medium text-[#7B5B67]">
            {isMy ? 'ရှာပေးနေပါတယ်...' : 'Finding ideas...'}
          </p>
        </div>
      )}

      {!loading && errorMsg && (
        <div
          role="alert"
          className="rounded-3xl border border-[#E7B14A] bg-white p-6 text-center shadow-sm"
        >
          <p className="text-sm font-medium text-[#7A2E4A]">{errorMsg}</p>
        </div>
      )}

      {!loading && ideas.length > 0 && (
        <div className="space-y-3.5">
          {resultSource === 'offline' && (customSkill.trim() || customNote.trim()) && (
            <p className="rounded-2xl border border-[#D76B7F]/35 bg-[#FFF7E6] px-4 py-2.5 text-[13px] leading-relaxed text-[#7A2E4A]">
              {isMy
                ? 'လိုင်းမရှိသေးလို့ ဖုန်းထဲမှာ ရှိပြီးသား အနီးစပ်ဆုံး နည်းလမ်းတွေ ပြထားပေးတယ်နော်။ လိုင်းမိတဲ့အခါ ပြောထားတဲ့အတိုင်း အတိအကျ ပြန်ရှာလို့ရပါတယ်။'
                : 'Offline right now — showing closest saved village guides. When online, tap Retry for custom ideas.'}
            </p>
          )}
          {ideas.map((idea, idx) => {
            const key = idea.id || String(idx);
            const isOpen = expandedId === key;
            const steps = isMy ? idea.stepsMy : idea.stepsEn;
            const isSaved = savedIdeaIds.includes(idea.id);

            return (
              <article
                key={key}
                className="overflow-hidden rounded-3xl border border-[#EFE1D6] bg-white p-4 shadow-[0_4px_20px_-6px_rgba(122,46,74,0.1)] transition hover:border-[#E7B14A]"
              >
                {/* Top block: Finished-product photo + Title + Clean 2-line Time & Portion */}
                <div className="flex items-start gap-3.5">
                  {idea.image && (
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#FFFDF5] ring-1 ring-[#EFE1D6]">
                      <img
                        src={idea.image}
                        alt={isMy ? idea.nameMy : idea.nameEn}
                        width="80"
                        height="80"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[16px] font-bold leading-snug text-[#3B1A26]">
                      {isMy ? idea.nameMy : idea.nameEn}
                    </h2>

                    {/* Line 1: Prep time + Shelf life */}
                    <div className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium text-[#5A3A47]">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D76B7F]" />
                      <p className="leading-snug">
                        {[
                          isMy ? idea.prepTimeMy : idea.prepTimeEn,
                          isMy ? idea.shelfLifeMy : idea.shelfLifeEn,
                        ]
                          .filter(Boolean)
                          .join('၊ ')}
                      </p>
                    </div>

                    {/* Line 2: Clear local portion / unit */}
                    {(idea.unitGuideMy || idea.unitGuideEn) && (
                      <p className="mt-1 inline-block rounded-full bg-[#FFF7E6] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#7A2E4A] ring-1 ring-[#E7B14A]/45">
                        {isMy ? idea.unitGuideMy : idea.unitGuideEn}
                      </p>
                    )}
                  </div>
                </div>

                {/* Extra supplies & equipment check (plain spoken Burmese) */}
                {(idea.extraNeedsMy || idea.extraNeedsEn) && (
                  <div className="mt-2.5 flex items-start gap-2 text-[13px] text-[#6F4E5A]">
                    <Package className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7A2E4A]" />
                    <p className="leading-relaxed">
                      <span className="font-semibold text-[#3B1A26]">
                        {isMy ? 'ထပ်လိုတာ - ' : 'Needs: '}
                      </span>
                      {isMy ? idea.extraNeedsMy : idea.extraNeedsEn}
                    </p>
                  </div>
                )}

                {/* Collapsed 3-step guide + readable 13px batch list & tip */}
                {steps?.length > 0 && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : key)}
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#7B5B67] transition hover:text-[#7A2E4A]"
                    >
                      <span>{isMy ? 'လုပ်နည်း ကြည့်မယ်' : 'How to make'}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="animate-fade-up mt-2.5 rounded-2xl bg-[#FFFDF5] p-3.5 text-[13px] text-[#3B1A26] ring-1 ring-[#EFE1D6]">
                        {(idea.batchRatioMy || idea.batchRatioEn) && (
                          <p className="mb-2.5 rounded-xl bg-white px-3 py-2 leading-relaxed text-[#3B1A26] ring-1 ring-[#EFE1D6]">
                            <span className="font-bold text-[#7A2E4A]">
                              {isMy ? 'တစ်ခါလုပ်စာ လိုတာတွေ - ' : 'Starter batch: '}
                            </span>
                            {isMy ? idea.batchRatioMy : idea.batchRatioEn}
                          </p>
                        )}
                        <ol className="list-decimal space-y-2 pl-4 leading-relaxed">
                          {steps.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ol>
                        {(idea.packagingTipMy || idea.packagingTipEn) && (
                          <p className="mt-3 border-t border-[#EFE1D6] pt-2.5 leading-relaxed text-[#6F4E5A]">
                            <span className="font-semibold text-[#7A2E4A]">
                              {isMy ? 'ထုပ်ပိုးနည်းနဲ့ အကြံလေး - ' : 'Packing & tip: '}
                            </span>
                            {isMy ? idea.packagingTipMy : idea.packagingTipEn}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Actions: Compact Save + Full-Readability Price CTA (360px safe) */}
                <div className="mt-4 flex items-center gap-2">
                  {onToggleSaveIdea && (
                    <button
                      type="button"
                      onClick={() => onToggleSaveIdea(idea)}
                      className={`inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1 rounded-full border px-3.5 py-2 text-xs font-bold transition active:scale-[0.99] ${
                        isSaved
                          ? 'border-[#7A2E4A] bg-[#7A2E4A]/10 text-[#7A2E4A]'
                          : 'border-[#EFE1D6] bg-[#FFFDF5] text-[#7A2E4A] hover:border-[#D76B7F]'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-4 w-4 text-[#7A2E4A]" />
                      ) : (
                        <Bookmark className="h-4 w-4 text-[#D76B7F]" />
                      )}
                      <span>
                        {isSaved
                          ? isMy
                            ? 'သိမ်းပြီး'
                            : 'Saved'
                          : isMy
                            ? 'သိမ်း'
                            : 'Save'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectProduct(idea)}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#D76B7F] px-4 py-2 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.75)] transition hover:bg-[#BE566A] active:scale-[0.99]"
                  >
                    <span>{isMy ? 'ရွေးပြီး ဈေးတွက်မယ်' : 'Set Price Now'}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                </div>

                {/* Clear feedback showing WHERE saved items can be found later */}
                {isSaved && (
                  <p className="mt-2 text-center text-[11.5px] font-medium text-[#7A2E4A]">
                    {isMy
                      ? 'သိမ်းပြီးပါပြီ — မူလစာမျက်နှာ "သိမ်းထားတဲ့ စိတ်ကူးများ" ထဲမှာ အချိန်မရွေး ပြန်ကြည့်နိုင်ပါတယ်။'
                      : 'Saved — view anytime in "Saved Ideas" on Home.'}
                  </p>
                )}
              </article>
            );
          })}

          <p className="pt-1 text-center text-xs leading-relaxed text-[#7B5B67]">
            {isMy
              ? 'ကိုယ်ကုန်ကျတဲ့ စရိတ်နဲ့ မရှုံးဘဲ အမြတ်ကျန်မယ့် ရောင်းဈေးကို နောက်တစ်ဆင့်မှာ တွက်ပေးပါမယ်။'
              : 'Next, enter your own batch cost to calculate a fair, profit-safe price.'}
          </p>
        </div>
      )}
    </section>
  );
}
