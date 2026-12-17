import { getOfflineDiscoverIdeas, LOCAL_RESOURCES, SELLER_SKILLS } from '../data/discoverCatalog.js';

const AI_TIMEOUT_MS = 8500;

/**
 * Stage 1 AI Client with guaranteed Offline Fallback.
 *
 * WHY THIS MATTERS:
 * - Online (with Vercel /api/ai + GEMINI_API_KEY): calls live Gemini 2.5 Flash.
 * - Offline, slow village network (>8.5s timeout), or local dev without API key:
 *   automatically returns curated offline village ideas with transparent `source: 'offline'`.
 */
export async function fetchDiscoverIdeas({
  resources = [],
  skills = [],
  timeAvailable = 'flexible',
  customNote = '',
  isOnline = true,
}) {
  const offlineFallback = () => ({
    source: 'offline',
    ideas: getOfflineDiscoverIdeas({ resources, skills, customNote }),
  });

  if (!isOnline) {
    return offlineFallback();
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const resourceNames = resources.map(
      (id) => LOCAL_RESOURCES.find((r) => r.id === id)?.labelEn || id
    );
    const skillNames = skills.map(
      (id) => SELLER_SKILLS.find((s) => s.id === id)?.labelEn || id
    );

    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        action: 'discover',
        resources: resourceNames,
        skills: skillNames,
        timeAvailable,
        customNote,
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
