import {
  ALL_RESOURCE_ITEMS,
  getOfflineDiscoverIdeas,
  RESOURCE_CATEGORIES,
  SELLER_SKILLS,
} from '../data/discoverCatalog.js';

const AI_TIMEOUT_MS = 12000;

/**
 * Stage 1 AI Client with guaranteed Offline Fallback.
 * Online (Vercel /api/ai + GEMINI_API_KEY) -> live Gemini 2.5 Flash.
 * Offline, slow village network (>8.5s), or no API key -> deterministic Offline Village Guide.
 */
export async function fetchDiscoverIdeas({
  categoryId = '',
  resources = [],
  skills = [],
  customNote = '',
  customSkill = '',
  skillLevel = '',
  isOnline = true,
}) {
  const offlineFallback = () => ({
    source: 'offline',
    ideas: getOfflineDiscoverIdeas({
      categoryId,
      resources,
      skills,
      customNote,
      customSkill,
      skillLevel,
    }),
  });

  if (!isOnline) {
    return offlineFallback();
  }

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
    const trimmedCustomSkill = (customSkill || '').trim();
    if (trimmedCustomSkill) {
      skillNames.push(trimmedCustomSkill);
    }

    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        action: 'discover',
        resources: categoryName ? [categoryName, ...resourceNames] : resourceNames,
        skills: skillNames,
        customNote,
        customSkill: trimmedCustomSkill,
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
