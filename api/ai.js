/**
 * Vercel Serverless Function: POST /api/ai
 *
 * SECURITY:
 * - Reads GEMINI_API_KEY strictly from server environment variables (never exposed to browser/GitHub).
 * - Validates and bounds incoming payload sizes to prevent abuse.
 * - Returns clean { ok: false, fallback: true } on missing key or upstream failure so the
 *   client seamlessly activates its Offline Fallback Engine with zero user-facing crash.
 */

const MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
].filter((v, i, arr) => v && arr.indexOf(v) === i);

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Malformed JSON from Gemini');
  }
}

async function callSingleGeminiModel(apiKey, modelName, promptText) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelName
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const generationConfig = {
    temperature: 0.5,
    responseMimeType: 'application/json',
  };

  // Disable thinking tokens on 2.5 models for faster, clean JSON responses
  if (modelName.startsWith('gemini-2.5')) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: promptText }] }],
      generationConfig,
    }),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message || errJson?.error?.status || '';
    } catch {
      // Ignore non-JSON error bodies
    }
    throw new Error(
      `Gemini ${modelName} HTTP ${response.status}${detail ? `: ${detail.slice(0, 140)}` : ''}`
    );
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const rawText = parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();

  if (!rawText) {
    throw new Error(`Empty response from ${modelName}`);
  }

  return { parsed: extractJsonObject(rawText), modelUsed: modelName };
}

async function callGeminiJson(apiKey, promptText) {
  const errors = [];
  for (const modelName of MODEL_CANDIDATES) {
    try {
      return await callSingleGeminiModel(apiKey, modelName, promptText);
    } catch (err) {
      errors.push(err?.message || String(err));
    }
  }
  throw new Error(errors.join(' | '));
}

function buildDiscoverPrompt({
  resources,
  skills,
  timeAvailable,
  customNote,
  customSkill,
  skillLevel,
}) {
  const resText = (resources || []).slice(0, 5).join(', ') || 'local rural produce';
  const combinedSkills = [
    ...(Array.isArray(skills) ? skills.slice(0, 3) : []),
    ...(customSkill ? [String(customSkill).slice(0, 240)] : []),
  ];
  const skillText = [...new Set(combinedSkills)].join(', ') || 'home cooking or crafts';
  const timeText = timeAvailable || 'flexible';
  const noteText = (customNote || '').slice(0, 240);
  const levelGuide =
    skillLevel === 'starter'
      ? 'Beginner / wants simple, low-capital starter items that need no expensive machines'
      : skillLevel === 'experienced'
        ? 'Experienced / comfortable making neatly finished, higher-value, gift-ready items'
        : 'Mixed comfort level';

  return `You are Lat-Kan AI, a respectful livelihood assistant for rural Myanmar women micro-sellers.
Suggest 3 realistic, safe, concrete home products she can make and sell locally or online.

Seller Inputs:
- Local resources: ${resText}
- Skills: ${skillText}
- Comfort / experience level: ${levelGuide}
- Daily available time (around household care): ${timeText}
- Extra note: ${noteText || 'none'}

Rules:
- Keep Burmese (Myanmar Unicode) natural, warm, plain, and short (NO English words like FB/Viber/ml/MMK inside Burmese strings; use ကျပ်သား / ဘူးသေး / ထုပ်).
- ONE concrete product per card (avoid slash combos like "A / B").
- DO NOT invent fixed MMK selling prices! Local ingredient & fuel costs fluctuate — instead provide "capitalTier" ("low" or "medium"), honest "extraNeedsMy" (mention if no machine is needed or if a grinder/oven is required), honest "prepTimeMy" (include curing/soaking days if any), "shelfLifeMy", "unitGuideMy" (local Myanmar weight/portion), and "costChecklistMy" (3–5 items to include in her batch cost).
- Never invent fake statistics or make medical/health claims.
- "unit" MUST be one of: "pack", "jar", "viss", "piece".

Return STRICT JSON matching this exact shape:
{
  "ideas": [
    {
      "id": "short-slug",
      "nameMy": "Single concrete Burmese product name",
      "nameEn": "Single concrete English product name",
      "unit": "pack",
      "capitalTier": "low",
      "unitGuideMy": "၁ ထုပ် (၁၀ ကျပ်သားခန့်)",
      "unitGuideEn": "1 pack (~10 ticals)",
      "prepTimeMy": "၁ နာရီ",
      "prepTimeEn": "~1 hour",
      "shelfLifeMy": "၂ ပတ်ခံ",
      "shelfLifeEn": "Keeps 2 wks",
      "extraNeedsMy": "ထန်းလျက်၊ လေလုံအိတ် (စက်မလို)",
      "extraNeedsEn": "Jaggery, sealed bags (no machine)",
      "costChecklistMy": ["မြေပဲ", "ထန်းလျက်", "ထင်း/မီး", "လေလုံအိတ်"],
      "costChecklistEn": ["Peanuts", "Jaggery", "Fuel", "Sealed bags"],
      "typicalBatchCount": 5,
      "zeroCashFriendly": false,
      "prepMinutes": 60,
      "batchRatioMy": "၅ ထုပ်စာ — မြေပဲ ၃၀ ကျပ်သား • ထန်းလျက် ၂၀ ကျပ်သား • အိတ် ၅ အိတ်",
      "batchRatioEn": "For 5 packs — 30 ticals peanuts • 20 ticals jaggery • 5 bags",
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
      const { parsed, modelUsed } = await callGeminiJson(apiKey, prompt);
      const ideas = Array.isArray(parsed?.ideas) ? parsed.ideas.slice(0, 3) : [];

      if (ideas.length === 0) {
        return res.status(502).json({
          ok: false,
          fallback: true,
          error: 'Invalid AI schema',
          reason: `Model ${modelUsed} returned 0 ideas`,
        });
      }

      // Normalize fields so UI never crashes on missing optional properties
      const sanitized = ideas.map((item, idx) => ({
        id: String(item.id || `ai-idea-${idx + 1}`),
        nameMy: String(item.nameMy || item.nameEn || 'အိမ်လုပ်ထုတ်ကုန်'),
        nameEn: String(item.nameEn || item.nameMy || 'Homemade Product'),
        unit: ['pack', 'jar', 'viss', 'piece'].includes(item.unit) ? item.unit : 'pack',
        capitalTier: item.capitalTier === 'medium' ? 'medium' : 'low',
        unitGuideMy: String(item.unitGuideMy || '၁ ထုပ် (၁၀ ကျပ်သားခန့်)'),
        unitGuideEn: String(item.unitGuideEn || '1 pack'),
        prepTimeMy: String(item.prepTimeMy || '၁ နာရီ'),
        prepTimeEn: String(item.prepTimeEn || '~1 hour'),
        shelfLifeMy: String(item.shelfLifeMy || 'ရက်ရှည်ခံ'),
        shelfLifeEn: String(item.shelfLifeEn || 'Keeps well'),
        extraNeedsMy: String(item.extraNeedsMy || 'သန့်ရှင်းသော အိတ်/ဘူး'),
        extraNeedsEn: String(item.extraNeedsEn || 'Clean bags or jars'),
        costChecklistMy: Array.isArray(item.costChecklistMy)
          ? item.costChecklistMy.slice(0, 5).map(String)
          : ['ကုန်ကြမ်း', 'ထင်း/ဆီ', 'ထုပ်ပိုးအိတ်'],
        costChecklistEn: Array.isArray(item.costChecklistEn)
          ? item.costChecklistEn.slice(0, 5).map(String)
          : ['Ingredients', 'Fuel/oil', 'Packaging'],
        typicalBatchCount:
          Number.isFinite(Number(item.typicalBatchCount)) && Number(item.typicalBatchCount) > 0
            ? Math.min(20, Math.max(1, Math.round(Number(item.typicalBatchCount))))
            : 5,
        zeroCashFriendly: Boolean(item.zeroCashFriendly),
        prepMinutes:
          Number.isFinite(Number(item.prepMinutes)) && Number(item.prepMinutes) > 0
            ? Math.round(Number(item.prepMinutes))
            : 60,
        batchRatioMy: String(item.batchRatioMy || ''),
        batchRatioEn: String(item.batchRatioEn || ''),
        stepsMy: Array.isArray(item.stepsMy) ? item.stepsMy.slice(0, 3).map(String) : [],
        stepsEn: Array.isArray(item.stepsEn) ? item.stepsEn.slice(0, 3).map(String) : [],
        packagingTipMy: String(item.packagingTipMy || ''),
        packagingTipEn: String(item.packagingTipEn || ''),
      }));

      return res.status(200).json({ ok: true, mode: 'ai', model: modelUsed, ideas: sanitized });
    }

    return res.status(400).json({ ok: false, fallback: true, error: 'Unsupported action' });
  } catch (err) {
    // Strip any accidental key fragments before returning safe diagnostic text
    const safeReason = String(err?.message || 'Unknown upstream error')
      .replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED]')
      .slice(0, 300);
    console.error('[api/ai] Upstream error:', safeReason);
    return res.status(502).json({
      ok: false,
      fallback: true,
      error: 'AI request failed; client should use offline fallback.',
      reason: safeReason,
    });
  }
}
