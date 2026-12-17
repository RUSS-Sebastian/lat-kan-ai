/**
 * Vercel Serverless Function: POST /api/ai
 *
 * SECURITY & PERFORMANCE:
 * - Reads GEMINI_API_KEY strictly from server environment variables (never exposed to browser/GitHub).
 * - Uses `gemini-3.5-flash-lite` with `thinkingLevel: "MINIMAL"` and single-language compact JSON
 *   so responses finish in ~2-4 seconds even for Myanmar Unicode.
 * - Returns clean { ok: false, fallback: true } on failure so client seamlessly uses Offline Guide.
 */

const PRIMARY_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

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

async function callGeminiJson(apiKey, promptText) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    PRIMARY_MODEL
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const generationConfig = {
    temperature: 0.4,
    maxOutputTokens: 1200,
    responseMimeType: 'application/json',
    thinkingConfig: { thinkingLevel: 'MINIMAL' },
  };

  // Auto-retry once after 1.2s on transient HTTP 503 demand spikes
  let response;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        generationConfig,
      }),
    });
    if (response.status !== 503 || attempt === 1) break;
    await new Promise((r) => setTimeout(r, 1200));
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message || errJson?.error?.status || '';
    } catch {
      // Ignore non-JSON error bodies
    }
    throw new Error(
      `Gemini ${PRIMARY_MODEL} HTTP ${response.status}${detail ? `: ${detail.slice(0, 160)}` : ''}`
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
    throw new Error(`Empty response from ${PRIMARY_MODEL}`);
  }

  return { parsed: extractJsonObject(rawText), modelUsed: PRIMARY_MODEL };
}

function buildDiscoverPrompt({
  lang = 'my',
  resources,
  skills,
  customNote,
  customSkill,
  skillLevel,
}) {
  const isMy = lang !== 'en';
  const resText = (resources || []).slice(0, 5).join(', ') || 'local rural produce';
  const combinedSkills = [
    ...(Array.isArray(skills) ? skills.slice(0, 3) : []),
    ...(customSkill ? [String(customSkill).slice(0, 200)] : []),
  ];
  const skillText = [...new Set(combinedSkills)].join(', ') || 'home cooking or crafts';
  const noteText = (customNote || '').slice(0, 200);
  const levelGuide =
    skillLevel === 'starter'
      ? 'Beginner (simple, low-capital, no expensive machines)'
      : skillLevel === 'experienced'
        ? 'Experienced (neatly finished, higher-value gift quality)'
        : 'Practical starter';

  const langRule = isMy
    ? 'Write ALL text strictly in warm, everyday spoken village Burmese (ပြောစကား — use နဲ့, ပြီး, တဲ့, နည်းနည်း, လောက်; NEVER literary ဖြင့်, ၍, ကာ, သော, အနည်းငယ်, ခန့်, အစိုဓာတ်, သုတေသန). NEVER use English words (no FB, Viber, ml, g, kg, cm, oven, microwave, soap base), NEVER use %, decimals (write ၁ ဇွန်းခွဲ not 1.5), or colon ratios (2:1). Use real Myanmar village units: ကျပ်သား, လက်ဖက်ရည်ဇွန်း, ထမင်းစားဇွန်း, ဘူးသေး, ထုပ်, ၁ ပေလောက်. Recommend ONLY tools available in a rural village home (pan, charcoal/wood stove, mortar, knife, sun-drying).'
    : 'Write ALL text fields strictly in plain, concise English using Myanmar local portions (ticals, small jar, pack) and village-accessible home tools only (no oven/microwave/urban bases).';

  const example = isMy
    ? `{
  "ideas": [
    {
      "id": "tamarind-candy",
      "name": "အိမ်လုပ် မန်ကျည်းယို (ထန်းလျက်)",
      "unit": "pack",
      "capitalTier": "low",
      "unitGuide": "၁ ထုပ် (၁၀ ကျပ်သားလောက်)",
      "prepTime": "၁ နာရီ",
      "shelfLife": "၁ လ အထားခံ",
      "extraNeeds": "ထန်းလျက်၊ ဆား၊ လေလုံအိတ် (စက်မလို)",
      "costChecklist": ["မန်ကျည်းမှည့်", "ထန်းလျက်/သကြား", "ထင်း/မီး", "လေလုံအိတ်"],
      "typicalBatchCount": 5,
      "zeroCashFriendly": false,
      "prepMinutes": 60,
      "batchRatio": "၅ ထုပ်စာ — မန်ကျည်းမှည့် ၃၀ ကျပ်သား၊ ထန်းလျက် ၂၀ ကျပ်သား၊ ဆား လက်ဖက်ရည်ဇွန်း ၁ ဇွန်း၊ အိတ် ၅ အိတ်",
      "steps": [
        "မန်ကျည်းမှည့်ကို အစေ့နဲ့ အမျှင်သန့်အောင် ဖယ်ထားပါ။",
        "ထန်းလျက်နဲ့ ဆားနည်းနည်းထည့်ပြီး မီးအေးအေးနဲ့ အိုးမကပ်အောင် ထိုးပါ။",
        "အေးသွားမှ အလုံးလေးတွေလုံးပြီး လေလုံအိတ်ထဲ ထည့်ပိတ်ပါ။"
      ],
      "packagingTip": "အလုံးချင်းမကပ်အောင် သကြားမှုန့်ပါးပါးလူးပြီး အိတ်အကြည်ထဲ ထုပ်ပေးပါ။"
    }
  ]
}`
    : `{
  "ideas": [
    {
      "id": "tamarind-candy",
      "name": "Homemade Jaggery Tamarind Bites",
      "unit": "pack",
      "capitalTier": "low",
      "unitGuide": "1 pack (~10 ticals)",
      "prepTime": "~1 hour",
      "shelfLife": "Keeps 1 month",
      "extraNeeds": "Jaggery, salt, airtight bags (no machine)",
      "costChecklist": ["Ripe tamarind", "Jaggery", "Fuel", "Airtight bags"],
      "typicalBatchCount": 5,
      "zeroCashFriendly": false,
      "prepMinutes": 60,
      "batchRatio": "For 5 packs — 30 ticals tamarind, 20 ticals jaggery, 1 tsp salt, 5 bags",
      "steps": ["Remove seeds and fibers cleanly.", "Simmer slowly with jaggery and salt until thick.", "Cool, roll bite-sized pieces, and seal in clean bags."],
      "packagingTip": "Dust lightly so pieces stay separate inside clear pouches."
    }
  ]
}`;

  return `You are Lat-Kan AI, a livelihood helper for rural Myanmar women micro-sellers.
Suggest 3 realistic, safe, concrete home products tailored directly to these inputs:
- Resources: ${resText}
- Skill / voice request: ${skillText}
- Level: ${levelGuide}
- Extra item note: ${noteText || 'none'}

Rules:
- ${langRule}
- ONE concrete product per card (no "A / B" combos). Keep every line ultra-short and scannable.
- NEVER include fixed MMK prices.
- "unit" must be one of: "pack", "jar", "viss", "piece". "capitalTier" must be "low" or "medium".
- Always honor the seller's specific voice/skill request directly.

Return STRICT JSON matching this exact shape (3 items in "ideas"):
${example}`;
}

function buildCopyPrompt({
  lang = 'my',
  productName,
  unitGuide,
  priceMmk,
  pickupWindow,
  sellerName,
}) {
  const isMy = lang !== 'en';
  const pName = String(productName || 'အိမ်လုပ်ထုတ်ကုန်').slice(0, 80);
  const unit = String(unitGuide || '၁ ထုပ်').slice(0, 40);
  const price = Math.max(500, Number(priceMmk) || 3000).toLocaleString();
  const pickup = String(pickupWindow || 'ညနေ ၅–၇').slice(0, 40);
  const seller = String(sellerName || '').slice(0, 40);

  return `You are Lat-Kan AI, helping a rural Myanmar woman write 3 warm, respectful social-selling captions for Facebook/Viber.

Product details:
- Product: ${pName}
- Portion: ${unit}
- Price: ${price} ${isMy ? 'ကျပ်' : 'MMK'}
- Pickup / order window: ${pickup}
- Seller name: ${seller || 'homemade village seller'}

Rules:
- Keep every caption short, natural, polite, and easy to read on a phone (2-4 short lines each).
- Mention the exact price and pickup window clearly, plus invite buyers to scan the QR code on the picture to order quickly.
- Never make medical claims or invent discounts.
- Provide 3 styles:
  1) "warm": Warm, friendly everyday Burmese village tone
  2) "short": Crisp, quick-scan Burmese sales post
  3) "bilingual": Short Burmese + English caption for town/city buyers

Return STRICT JSON matching:
{
  "captions": {
    "warm": "...",
    "short": "...",
    "bilingual": "..."
  }
}`;
}

function buildInsightPrompt({ lang = 'my', topProductName, topQty, totalSales, totalOrders }) {
  const isMy = lang !== 'en';
  return `You are Lat-Kan AI, an encouraging micro-business assistant for a rural Myanmar woman seller.
Sales summary:
- Top seller: ${String(topProductName || 'homemade product').slice(0, 60)} (${Number(topQty) || 1} sold)
- Total sales: ${Number(totalSales) || 0} MMK across ${Number(totalOrders) || 1} orders.

Write ONE warm, practical 1-sentence restock or bundling tip in ${
    isMy ? 'plain everyday Burmese (Myanmar Unicode, no English words)' : 'plain concise English'
  }.
Return STRICT JSON: { "tip": "..." }`;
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

    if (action === 'insight') {
      const prompt = buildInsightPrompt(body);
      const { parsed, modelUsed } = await callGeminiJson(apiKey, prompt);
      const tip = String(parsed?.tip || '').trim();
      if (!tip) {
        return res.status(502).json({ ok: false, fallback: true, error: 'Invalid AI insight' });
      }
      return res.status(200).json({ ok: true, mode: 'ai', model: modelUsed, tip });
    }

    if (action === 'copy') {
      const prompt = buildCopyPrompt(body);
      const { parsed, modelUsed } = await callGeminiJson(apiKey, prompt);
      const c = parsed?.captions;
      if (!c || (!c.warm && !c.short && !c.bilingual)) {
        return res.status(502).json({
          ok: false,
          fallback: true,
          error: 'Invalid AI copy schema',
        });
      }

      return res.status(200).json({
        ok: true,
        mode: 'ai',
        model: modelUsed,
        captions: {
          warm: String(c.warm || ''),
          short: String(c.short || ''),
          bilingual: String(c.bilingual || ''),
        },
      });
    }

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

      // Mirror single-language AI fields onto *My and *En so UI renders safely in either toggle
      const sanitized = ideas.map((item, idx) => {
        const name = String(item.name || item.nameMy || item.nameEn || 'အိမ်လုပ်ထုတ်ကုန်');
        const unitGuide = String(item.unitGuide || item.unitGuideMy || '၁ ထုပ်');
        const prepTime = String(item.prepTime || item.prepTimeMy || '၁ နာရီ');
        const shelfLife = String(item.shelfLife || item.shelfLifeMy || 'ရက်ရှည်ခံ');
        const extraNeeds = String(item.extraNeeds || item.extraNeedsMy || 'သန့်ရှင်းသော အိတ်/ဘူး');
        const batchRatio = String(item.batchRatio || item.batchRatioMy || '');
        const packagingTip = String(item.packagingTip || item.packagingTipMy || '');
        const costChecklist = Array.isArray(item.costChecklist || item.costChecklistMy)
          ? (item.costChecklist || item.costChecklistMy).slice(0, 5).map(String)
          : ['ကုန်ကြမ်း', 'ထင်း/ဆီ', 'ထုပ်ပိုးအိတ်'];
        const steps = Array.isArray(item.steps || item.stepsMy)
          ? (item.steps || item.stepsMy).slice(0, 3).map(String)
          : [];

        return {
          id: String(item.id || `ai-idea-${idx + 1}`),
          nameMy: name,
          nameEn: name,
          unit: ['pack', 'jar', 'viss', 'piece'].includes(item.unit) ? item.unit : 'pack',
          capitalTier: item.capitalTier === 'medium' ? 'medium' : 'low',
          unitGuideMy: unitGuide,
          unitGuideEn: unitGuide,
          prepTimeMy: prepTime,
          prepTimeEn: prepTime,
          shelfLifeMy: shelfLife,
          shelfLifeEn: shelfLife,
          extraNeedsMy: extraNeeds,
          extraNeedsEn: extraNeeds,
          costChecklistMy: costChecklist,
          costChecklistEn: costChecklist,
          typicalBatchCount:
            Number.isFinite(Number(item.typicalBatchCount)) && Number(item.typicalBatchCount) > 0
              ? Math.min(20, Math.max(1, Math.round(Number(item.typicalBatchCount))))
              : 5,
          zeroCashFriendly: Boolean(item.zeroCashFriendly),
          prepMinutes:
            Number.isFinite(Number(item.prepMinutes)) && Number(item.prepMinutes) > 0
              ? Math.round(Number(item.prepMinutes))
              : 60,
          batchRatioMy: batchRatio,
          batchRatioEn: batchRatio,
          stepsMy: steps,
          stepsEn: steps,
          packagingTipMy: packagingTip,
          packagingTipEn: packagingTip,
        };
      });

      return res.status(200).json({ ok: true, mode: 'ai', model: modelUsed, ideas: sanitized });
    }

    return res.status(400).json({ ok: false, fallback: true, error: 'Unsupported action' });
  } catch (err) {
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
