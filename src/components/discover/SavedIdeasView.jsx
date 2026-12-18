import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Package,
  Plus,
  X,
} from 'lucide-react';

const MYANMAR_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

function formatDisplayNumber(val, isMy) {
  const str = Number(val || 0).toLocaleString();
  if (!isMy) return str;
  return str.replace(/[0-9]/g, (d) => MYANMAR_DIGITS[Number(d)]);
}

/**
 * Dedicated Saved Ideas Library (part of the Discover / Ideas journey).
 *
 * WHY THIS EXISTS:
 * Rural women often save a product idea in Stage 1 to review the recipe,
 * ingredients, and making steps later when they have free time — BEFORE they
 * are ready to make a selling poster. Keeping Saved Ideas in its own calm view
 * (separate from "Selling Picture") matches that real-world mental model.
 */
export default function SavedIdeasView({
  lang = 'my',
  savedIdeas = [],
  onRemoveSavedId,
  onStartCreate,
  onGoDiscover,
}) {
  const isMy = lang === 'my';
  const fmt = (n) => formatDisplayNumber(n, isMy);
  const [expandedId, setExpandedId] = useState(null);

  return (
    <section className="animate-fade-up pt-1">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-[#7A2E4A]">
          {isMy ? 'သိမ်းထားတဲ့ စိတ်ကူးများ' : 'Saved Ideas'}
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
          ? 'လုပ်နည်းနဲ့ လိုအပ်ပစ္စည်းတွေကို အချိန်မရွေး ပြန်ဖတ်နိုင်ပြီး အဆင်သင့်ဖြစ်တဲ့အခါ ဈေးတွက်နိုင်ပါတယ်။'
          : 'Review how to make any saved idea anytime, and set your price when ready.'}
      </p>

      {savedIdeas.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-[#EFE1D6] bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-semibold text-[#521A2F]">
            {isMy ? 'သိမ်းထားတဲ့ စိတ်ကူး မရှိသေးပါ' : 'No saved ideas yet'}
          </p>
          <p className="mt-1 text-xs text-[#7B5B67]">
            {isMy
              ? 'အိမ်မှာရှိတဲ့ ပစ္စည်းနဲ့ ရောင်းလို့ကောင်းမယ့် စိတ်ကူးအသစ် ရှာကြည့်ရအောင်။'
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
            const isOpen = expandedId === item.id;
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

                {/* Expandable "How to make" Guide (matches Stage 1's familiar pattern) */}
                {hasGuide && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : item.id)}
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

                {/* Ready-to-sell CTA: transitions cleanly into Stage 2 (Create) */}
                <button
                  type="button"
                  onClick={() => onStartCreate?.(item.id)}
                  className="mt-3.5 flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full bg-[#D76B7F] px-4 py-2 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(215,107,127,0.7)] transition hover:bg-[#BE566A] active:scale-[0.99]"
                >
                  <span>
                    {item.savedPricing?.sellingPrice
                      ? isMy
                        ? 'ရောင်းပုံ ဆက်လုပ်မယ်'
                        : 'Continue Poster'
                      : isMy
                        ? 'ရွေးပြီး ဈေးတွက်မယ်'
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
