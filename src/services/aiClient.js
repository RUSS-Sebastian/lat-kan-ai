import {
  ALL_RESOURCE_ITEMS,
  getOfflineDiscoverIdeas,
  RESOURCE_CATEGORIES,
  SELLER_SKILLS,
} from '../data/discoverCatalog.js';

const AI_TIMEOUT_MS = 20000;

/**
 * Smart Tap-vs-Voice Router for Stage 1 (Discover):
 *
 * 1. PREDEFINED TAP-ONLY PATH (no custom voice/text in Step 1 or Step 3):
 *    -> Always returns our researched, photo-backed catalog instantly (both Online & Offline).
 *    -> Zero latency, zero 503 failures, zero wasted API quota on common selections.
 *
 * 2. VOICE / CUSTOM TEXT PATH (customNote in Step 1 OR customSkill in Step 3):
 *    -> ONLINE: Calls live Gemini 3.5 Flash-Lite via /api/ai so unique crafts are never limited.
 *    -> OFFLINE (or API timeout/503): Automatically falls back to the closest researched cards
 *       with an honest offline notice.
 */
export async function fetchDiscoverIdeas({
  lang = 'my',
  categoryId = '',
  resources = [],
  skills = [],
  customNote = '',
  customSkill = '',
  skillLevel = '',
  isOnline = true,
}) {
  const trimmedNote = (customNote || '').trim();
  const trimmedSkill = (customSkill || '').trim();
  const hasCustomInput = Boolean(trimmedNote || trimmedSkill);

  // Path 1: Predefined taps only -> Instant researched cards (Online & Offline)
  if (!hasCustomInput) {
    return {
      source: 'curated',
      ideas: getOfflineDiscoverIdeas({
        categoryId,
        resources,
        skills,
        skillLevel,
      }),
    };
  }

  const offlineFallback = () => ({
    source: 'offline',
    ideas: getOfflineDiscoverIdeas({
      categoryId,
      resources,
      skills,
      customNote: trimmedNote,
      customSkill: trimmedSkill,
      skillLevel,
    }),
  });

  // Path 2a: Custom voice/text while offline -> Researched fallback + honest offline note
  if (!isOnline) {
    return offlineFallback();
  }

  // Path 2b: Custom voice/text while online -> Live Gemini AI
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const categoryName =
      RESOURCE_CATEGORIES.find((c) => c.id === categoryId)?.labelEn || '';
    const resourceNames = resources.map(
      (id) => ALL_RESOURCE_ITEMS.find((r) => r.id === id)?.labelEn || id
    );
    const skillNames = skills.map(
      (id) => SELLER_SKILLS.find((s) => s.id === id)?.labelEn || id
    );
    if (trimmedSkill) {
      skillNames.push(trimmedSkill);
    }

    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        action: 'discover',
        lang,
        resources: categoryName ? [categoryName, ...resourceNames] : resourceNames,
        skills: skillNames,
        customNote: trimmedNote,
        customSkill: trimmedSkill,
        skillLevel,
      }),
    });

    if (!response.ok) {
      return offlineFallback();
    }

    const data = await response.json();
    if (data?.ok && Array.isArray(data.ideas) && data.ideas.length > 0) {
      return { source: 'ai', ideas: data.ideas };
    }

    return offlineFallback();
  } catch {
    return offlineFallback();
  } finally {
    clearTimeout(timeoutId);
  }
}
