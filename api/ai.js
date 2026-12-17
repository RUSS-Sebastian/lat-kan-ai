/**
 * Vercel Serverless Function: POST /api/ai
 *
 * SECURITY:
 * - Reads GEMINI_API_KEY strictly from server environment variables (never exposed to browser/GitHub).
 * - Validates and bounds incoming payload sizes to prevent abuse.
 * - Returns clean { ok: false, fallback: true } on missing key or upstream failure so the
 *   client seamlessly activates its Offline Fallback Engine with zero user-facing crash.
 */

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

async function callGeminiJson(apiKey, promptText) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    DEFAULT_MODEL
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig: {
        temperature: 0.5,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Empty Gemini response');
  }

  return JSON.parse(rawText);
}

function buildDiscoverPrompt({ resources, skills, timeAvailable, customNote }) {
  const resText = (resources || []).slice(0, 5).join(', ') || 'local rural produce';
  const skillText = (skills || []).slice(0, 3).join(', ') || 'home cooking or crafts';
  const timeText = timeAvailable || 'flexible';
  const noteText = (customNote || '').slice(0, 160);

  return `You are Lat-Kan AI, a respectful livelihood assistant for rural Myanmar women micro-sellers.
Suggest 3 realistic, safe, low-capital value-added home products she can make and sell on Facebook/Viber.

Seller Inputs:
- Local resources: ${resText}
- Skills: ${skillText}
- Daily available time (around household care): ${timeText}
- Extra note: ${noteText || 'none'}

Rules:
- Keep Burmese (Myanmar Unicode) natural, warm, plain, and short (suitable for limited digital literacy).
- Realistic MMK starting prices for Myanmar villages/townships (e.g., 2500 to 10000).
- Never invent fake statistics or make medical/health claims.
- Include practical hygiene/packaging advice.
- "unit" MUST be one of: "pack", "jar", "viss", "piece".

Return STRICT JSON matching this exact shape:
{
  "ideas": [
    {
      "id": "short-slug",
      "emoji": "single relevant emoji",
      "nameMy": "Burmese product name",
      "nameEn": "English product name",
      "unit": "pack",
      "suggestedPriceMmk": 4000,
      "priceRangeMy": "၃,၀၀၀ – ၅,၀၀၀ ကျပ် / ထုပ်",
      "priceRangeEn": "3,000 – 5,000 MMK / pack",
      "prepTimeMy": "၁ နာရီခန့်",
      "prepTimeEn": "~1 hour",
      "whyItSellsMy": "1 short plain Burmese sentence",
      "whyItSellsEn": "1 short plain English sentence",
      "stepsMy": ["Step 1 Burmese", "Step 2 Burmese", "Step 3 Burmese"],
      "stepsEn": ["Step 1 English", "Step 2 English", "Step 3 English"],
      "packagingTipMy": "1 short Burmese packaging/hygiene tip",
      "packagingTipEn": "1 short English packaging/hygiene tip"
    }
  ]
}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      fallback: true,
      error: 'GEMINI_API_KEY is not configured; using client offline fallback.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { action } = body;

    if (action === 'discover') {
      const prompt = buildDiscoverPrompt(body);
      const parsed = await callGeminiJson(apiKey, prompt);
      const ideas = Array.isArray(parsed?.ideas) ? parsed.ideas.slice(0, 3) : [];

      if (ideas.length === 0) {
        return res.status(502).json({ ok: false, fallback: true, error: 'Invalid AI schema' });
      }

      // Normalize fields so UI never crashes on missing optional properties
      const sanitized = ideas.map((item, idx) => ({
        id: String(item.id || `ai-idea-${idx + 1}`),
        emoji: String(item.emoji || '✨'),
        nameMy: String(item.nameMy || item.nameEn || 'အိမ်လုပ်ထုတ်ကုန်'),
        nameEn: String(item.nameEn || item.nameMy || 'Homemade Product'),
        unit: ['pack', 'jar', 'viss', 'piece'].includes(item.unit) ? item.unit : 'pack',
        suggestedPriceMmk:
          Number.isFinite(Number(item.suggestedPriceMmk)) && Number(item.suggestedPriceMmk) > 0
            ? Math.round(Number(item.suggestedPriceMmk) / 500) * 500
            : 4000,
        priceRangeMy: String(item.priceRangeMy || '၃,၀၀၀ – ၅,၀၀၀ ကျပ်'),
        priceRangeEn: String(item.priceRangeEn || '3,000 – 5,000 MMK'),
        prepTimeMy: String(item.prepTimeMy || '၁ နာရီခန့်'),
        prepTimeEn: String(item.prepTimeEn || '~1 hour'),
        whyItSellsMy: String(item.whyItSellsMy || ''),
        whyItSellsEn: String(item.whyItSellsEn || ''),
        stepsMy: Array.isArray(item.stepsMy) ? item.stepsMy.slice(0, 3).map(String) : [],
        stepsEn: Array.isArray(item.stepsEn) ? item.stepsEn.slice(0, 3).map(String) : [],
        packagingTipMy: String(item.packagingTipMy || ''),
        packagingTipEn: String(item.packagingTipEn || ''),
      }));

      return res.status(200).json({ ok: true, mode: 'ai', ideas: sanitized });
    }

    return res.status(400).json({ ok: false, fallback: true, error: 'Unsupported action' });
  } catch (err) {
    console.error('[api/ai] Upstream error:', err?.message || err);
    return res.status(502).json({
      ok: false,
      fallback: true,
      error: 'AI request failed; client should use offline fallback.',
    });
  }
}
