/**
 * All-Myanmar Rural Women Resource Categories (5 zero-overlap categories),
 * sub-items, smart-filtered skills, and deterministic Offline Village Idea Bank.
 *
 * Covers Dry Zone, Ayeyarwady Delta, Shan/Hills, and Coastal rural livelihoods
 * using plain everyday Myanmar wording.
 *
 * DYNAMIC PRICING PRINCIPLE:
 * - Never display hardcoded MMK selling prices in Stage 1 (raw material & fuel
 *   prices vary widely across Myanmar townships and seasons, risking seller loss).
 * - Instead, provide transparent capital tier (`low` / `medium`), local portion
 *   units (`ကျပ်သား`, `ဘူးသေး`, `ခြင်း`), honest prep/curing time & shelf life,
 *   extra supplies/tools needed, and a batch cost checklist for Stage 2's
 *   Profit-Safe Fair Price Builder.
 */

export const RESOURCE_CATEGORIES = [
  {
    id: 'crops-sweets',
    image: '/images/cat-crops-sweets.jpg',
    labelMy: 'သီးနှံနှင့် မုန့်လုပ်စရာ',
    labelEn: 'Crops & Sweets',
    examplesMy: 'မြေပဲ၊ နှမ်း၊ အုန်း၊ ထန်းလျက်',
    examplesEn: 'Peanuts, sesame, coconut, jaggery',
    items: [
      { id: 'peanuts', image: '/images/item-peanuts.jpg', labelMy: 'မြေပဲ', labelEn: 'Peanuts' },
      { id: 'sesame', image: '/images/item-sesame.jpg', labelMy: 'နှမ်း', labelEn: 'Sesame' },
      { id: 'coconut', image: '/images/item-coconut.jpg', labelMy: 'အုန်း / ထန်းလျက်', labelEn: 'Coconut & Jaggery' },
      { id: 'beans-rice', image: '/images/item-beans-rice.jpg', labelMy: 'ပဲမျိုးစုံ / ဆန်မုန့်', labelEn: 'Beans & Rice Flour' },
    ],
    skillIds: ['cooking', 'preserving'],
  },
  {
    id: 'savory-delta',
    image: '/images/cat-savory-delta.jpg',
    labelMy: 'ဟင်းရွက်၊ ငရုတ်နှင့် ငါး/ဘဲဥ',
    labelEn: 'Savory, Garden & Delta Foods',
    examplesMy: 'ငရုတ်၊ ဟင်းရွက်၊ ငါးခြောက်၊ ဘဲဥ',
    examplesEn: 'Chilies, veggies, dried fish, duck eggs',
    items: [
      { id: 'chilies', image: '/images/item-chilies.jpg', labelMy: 'ငရုတ် / ဟင်းခတ်', labelEn: 'Chilies & Spices' },
      { id: 'vegetables', image: '/images/item-vegetables.jpg', labelMy: 'ဟင်းသီးဟင်းရွက် / သစ်သီး', labelEn: 'Vegetables & Fruits' },
      { id: 'fish-ngapi', image: '/images/item-fish-ngapi.jpg', labelMy: 'ငါးခြောက် / ငါးပိ / ပုစွန်', labelEn: 'Dried Fish, Shrimp & Ngapi' },
      { id: 'eggs', image: '/images/item-eggs.jpg', labelMy: 'ကြက်ဥ / ဘဲဥ', labelEn: 'Chicken & Duck Eggs' },
    ],
    skillIds: ['preserving', 'cooking'],
  },
  {
    id: 'bamboo-crafts',
    image: '/images/cat-bamboo-crafts.jpg',
    labelMy: 'ဝါး၊ ကြိမ်နှင့် လက်မှု',
    labelEn: 'Bamboo & Natural Crafts',
    examplesMy: 'ဝါး၊ ကြိမ်၊ ဗေဒါ၊ ထန်းရွက်',
    examplesEn: 'Bamboo, rattan, water hyacinth, palm leaf',
    items: [
      { id: 'bamboo', image: '/images/item-bamboo.jpg', labelMy: 'ဝါး', labelEn: 'Bamboo' },
      { id: 'rattan-hyacinth', image: '/images/item-rattan-hyacinth.jpg', labelMy: 'ကြိမ် / ဗေဒါ', labelEn: 'Rattan & Water Hyacinth' },
      { id: 'palm-fiber', image: '/images/item-palm-fiber.jpg', labelMy: 'ထန်းရွက် / သဘာဝအမျှင်', labelEn: 'Palm Leaf & Natural Fibers' },
    ],
    skillIds: ['weaving', 'decor-craft'],
  },
  {
    id: 'yarn-fabric',
    image: '/images/cat-yarn-fabric.jpg',
    labelMy: 'ချည်နှင့် အထည်',
    labelEn: 'Yarn & Fabric',
    examplesMy: 'ရက်ကန်းချည်၊ အထည်စ၊ ဇာထိုး',
    examplesEn: 'Handloom yarn, cotton cloth, crochet',
    items: [
      { id: 'handloom', image: '/images/item-handloom.jpg', labelMy: 'ရက်ကန်းချည်', labelEn: 'Handloom Yarn' },
      { id: 'cotton', image: '/images/item-cotton.jpg', labelMy: 'ချည်ထည် / အထည်စ', labelEn: 'Cotton Cloth & Scraps' },
      { id: 'crochet-yarn', image: '/images/item-crochet-yarn.jpg', labelMy: 'ဇာထိုးချည် / သိုးမွှေး', labelEn: 'Crochet & Knitting Yarn' },
    ],
    skillIds: ['weaving', 'sewing', 'crochet'],
  },
  {
    id: 'village-specialties',
    image: '/images/cat-village-specialties.jpg',
    labelMy: 'သနပ်ခါး၊ လက်ဖက်နှင့် ပျားရည်',
    labelEn: 'Village Specialties',
    examplesMy: 'သနပ်ခါး၊ လက်ဖက်၊ ပျားရည်၊ သဘာဝဆီ',
    examplesEn: 'Thanaka, tea leaves, honey, natural oil',
    items: [
      { id: 'thanaka', image: '/images/item-thanaka.jpg', labelMy: 'သနပ်ခါး', labelEn: 'Thanaka Bark' },
      { id: 'tea-leaves', image: '/images/item-tea-leaves.jpg', labelMy: 'လက်ဖက် / ဆေးဖက်ဝင်အရွက်', labelEn: 'Tea & Herbal Leaves' },
      { id: 'honey', image: '/images/item-honey.jpg', labelMy: 'ပျားရည်', labelEn: 'Natural Honey' },
      { id: 'natural-oil', image: '/images/item-natural-oil.jpg', labelMy: 'အုန်းဆီ / နှမ်းဆီ', labelEn: 'Coconut & Sesame Oil' },
    ],
    skillIds: ['natural-craft', 'packaging'],
  },
];

export const SELLER_SKILLS = [
  { id: 'cooking', labelMy: 'မုန့်လုပ် / ချက်ပြုတ်', labelEn: 'Cooking & Snacks' },
  { id: 'preserving', labelMy: 'အချဉ် / အနှစ် / ဆားစိမ်လုပ်', labelEn: 'Preserving, Pastes & Curing' },
  { id: 'weaving', labelMy: 'ရက်ကန်း / ခြင်းဖျာ ယက်လုပ်', labelEn: 'Weaving (Loom / Basket)' },
  { id: 'decor-craft', labelMy: 'အိမ်အလှဆင် / လက်ဆောင်လုပ်', labelEn: 'Home Decor & Gift Crafts' },
  { id: 'sewing', labelMy: 'အပ်ချုပ် / အိတ်ချုပ်', labelEn: 'Sewing & Bag Making' },
  { id: 'crochet', labelMy: 'ဇာထိုး / ပန်းထိုး', labelEn: 'Crochet & Embroidery' },
  { id: 'natural-craft', labelMy: 'သဘာဝပစ္စည်း ပြုလုပ်', labelEn: 'Natural Home Crafting' },
  { id: 'packaging', labelMy: 'အခြောက်လှန်း / သန့်ရှင်းထုပ်ပိုး', labelEn: 'Drying & Clean Packaging' },
];

// Flat lookup helpers used by AI client and UI
export const ALL_RESOURCE_ITEMS = RESOURCE_CATEGORIES.flatMap((cat) =>
  cat.items.map((item) => ({ ...item, categoryId: cat.id }))
);

const VILLAGE_IDEA_BANK = [
  // --- CROPS & SWEETS ---
  {
    id: 'peanut-brittle',
    resources: ['peanuts', 'coconut'],
    skills: ['cooking'],
    nameMy: 'အိမ်လုပ် မြေပဲယို',
    nameEn: 'Homemade Peanut Brittle',
    unit: 'pack',
    capitalTier: 'low',
    unitGuideMy: '၁ ထုပ် (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 pack (~10 ticals)',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    shelfLifeMy: '၂–၃ ပတ်ခံ',
    shelfLifeEn: 'Keeps 2–3 wks',
    extraNeedsMy: 'ထန်းလျက်၊ လေလုံအိတ် (စက်မလို)',
    extraNeedsEn: 'Jaggery, sealed bags (no machine)',
    costChecklistMy: ['မြေပဲ', 'ထန်းလျက်/သကြား', 'ထင်း/မီး', 'လေလုံအိတ်'],
    costChecklistEn: ['Peanuts', 'Jaggery/sugar', 'Fuel/firewood', 'Sealed pouches'],
    typicalBatchCount: 5,
    zeroCashFriendly: false,
    prepMinutes: 60,
    batchRatioMy: '၅ ထုပ်စာ — မြေပဲ ၃၀ ကျပ်သား • ထန်းလျက် ၂၀ ကျပ်သား • ဆား ၁ ဇွန်းငယ် • အိတ် ၅ အိတ်',
    batchRatioEn: 'For 5 packs — 30 ticals peanuts • 20 ticals jaggery • pinch of salt • 5 bags',
    stepsMy: [
      'မြေပဲကို မီးအေးအေးဖြင့် မွှေးအောင်လှော်ပြီး အခွံချွတ်ပါ။',
      'ထန်းလျက် သို့မဟုတ် သကြားရည်ပျစ်အောင် ကျိုပြီး မြေပဲရောမွှေကာ ဖြတ်ပါ။',
      'အေးသွားမှ လေလုံအိတ်သန့်သန့်ဖြင့် အလေးချိန်တူ ထုပ်ပိုးပါ။',
    ],
    stepsEn: [
      'Slow-roast peanuts until fragrant and rub off loose skins.',
      'Simmer jaggery or sugar syrup until thick, fold in peanuts, press flat, and cut.',
      'Cool completely and seal in clean airtight pouches with clear pack weight.',
    ],
    packagingTipMy: 'အိတ်အကြည်သန့်သန့်ထဲထည့်ပြီး ပြုလုပ်ရက်စွဲလေး ရေးကပ်ပေးပါ။',
    packagingTipEn: 'Use clear sealed pouches and label the made-on date to build buyer trust.',
  },
  {
    id: 'roasted-peanut-garlic',
    resources: ['peanuts'],
    skills: ['cooking', 'preserving'],
    nameMy: 'မြေပဲထောင်းမွှေး (ကြက်သွန်ဖြူကြော်)',
    nameEn: 'Fragrant Pounded Peanut Topping',
    unit: 'jar',
    capitalTier: 'low',
    unitGuideMy: '၁ ဘူးသေး (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 small jar (~10 ticals)',
    prepTimeMy: '၃၀ မိနစ်',
    prepTimeEn: '~30 mins',
    shelfLifeMy: '၂ ပတ်ခံ',
    shelfLifeEn: 'Keeps 2 wks',
    extraNeedsMy: 'ကြက်သွန်ဖြူ၊ ဆား၊ ဘူးသန့် (ငရုတ်ဆုံသာလို)',
    extraNeedsEn: 'Garlic, salt, clean jar (mortar only)',
    costChecklistMy: ['မြေပဲ', 'ကြက်သွန်ဖြူ/ဆီ', 'ဆား', 'လေလုံဘူး'],
    costChecklistEn: ['Peanuts', 'Garlic & oil', 'Salt', 'Airtight jars'],
    typicalBatchCount: 5,
    zeroCashFriendly: false,
    prepMinutes: 30,
    batchRatioMy: '၅ ဘူးစာ — မြေပဲ ၄၀ ကျပ်သား • ကြက်သွန်ဖြူ ၁၀ ကျပ်သား • ဆား ၂ ဇွန်းငယ် • ဘူး ၅ ဘူး',
    batchRatioEn: 'For 5 jars — 40 ticals peanuts • 10 ticals garlic • 2 tsp salt • 5 jars',
    stepsMy: [
      'မြေပဲကို မွှေးအောင်လှော်ပြီး အခွံချွတ်ကာ ငရုတ်ဆုံဖြင့် မညက်တညက် ထောင်းပါ။',
      'ကြက်သွန်ဖြူကို ကြွပ်အောင်ကြော်ပြီး ဆီစစ်၍ မြေပဲနှင့် ဆားအနည်းငယ် ရောမွှေပါ။',
      'လုံးဝအေးမှ ခြောက်သွေ့သန့်ရှင်းသော ဘူးထဲထည့်၍ အဖုံးလုံအောင်ပိတ်ပါ။',
    ],
    stepsEn: [
      'Roast peanuts until fragrant, peel skins, and pound coarsely in a mortar.',
      'Fry sliced garlic crisp, drain oil well, and toss with peanuts and a pinch of salt.',
      'Cool fully before packing tightly into clean, dry jars.',
    ],
    packagingTipMy: 'ဆီမစိမ့်အောင် အဖုံးအတွင်းမှာ အလုံပိတ်စက္ကူ သို့မဟုတ် ပလတ်စတစ်ပါး ခံပေးပါ။',
    packagingTipEn: 'Line jar lids cleanly so oil never leaks during transport.',
  },
  {
    id: 'peanut-butter',
    resources: ['peanuts'],
    skills: ['preserving', 'cooking'],
    nameMy: 'သဘာဝ မြေပဲထောပတ်',
    nameEn: 'Pure Homemade Peanut Butter',
    unit: 'jar',
    capitalTier: 'medium',
    unitGuideMy: '၁ ဖန်ဘူးသေး (၁၅ ကျပ်သားခန့်)',
    unitGuideEn: '1 small glass jar (~15 ticals)',
    prepTimeMy: '၄၅ မိနစ်',
    prepTimeEn: '~45 mins',
    shelfLifeMy: '၁ လခံ',
    shelfLifeEn: 'Keeps 1 month',
    extraNeedsMy: 'ဖန်ဘူးသန့်၊ ကြိတ်စက်လို',
    extraNeedsEn: 'Glass jars, electric grinder needed',
    costChecklistMy: ['မြေပဲ', 'ဆား/ထန်းလျက်အနည်းငယ်', 'ဖန်ဘူးသန့်', 'မီး/လျှပ်စစ်'],
    costChecklistEn: ['Peanuts', 'Pinch of salt/jaggery', 'Glass jars', 'Electricity/fuel'],
    typicalBatchCount: 4,
    zeroCashFriendly: false,
    prepMinutes: 45,
    batchRatioMy: '၄ ဘူးစာ — မြေပဲ ၆၀ ကျပ်သား • ဆား ၁ ဇွန်းငယ် • ထန်းလျက်မှုန့် ၂ ဇွန်း • ဖန်ဘူး ၄ ဘူး',
    batchRatioEn: 'For 4 jars — 60 ticals peanuts • 1 tsp salt • 2 tbsp jaggery • 4 glass jars',
    stepsMy: [
      'မြေပဲသန့်သန့်ကို ကြွပ်အောင်လှော်ပြီး အခွံအကုန်ချွတ်ပါ။',
      'ဆားအနည်းငယ် (သို့) ထန်းလျက်အနည်းငယ်ထည့်၍ စက်ဖြင့် ညက်အောင်ကြိတ်ပါ။',
      'ရေနွေးဆေးပြီး ခြောက်အောင်သုတ်ထားသော ဖန်ဘူးသန့်ထဲ ထည့်ပိတ်ပါ။',
    ],
    stepsEn: [
      'Roast fresh peanuts cleanly and remove all skins.',
      'Blend until creamy with a pinch of salt (no artificial oils or preservatives).',
      'Fill clean, sterilized dry glass jars and wipe rims spotless.',
    ],
    packagingTipMy: 'အဖုံးလုံအောင်ပိတ်ပြီး ဘူးမှာ "သဘာဝ ၁၀၀% — ဆီမရော" လို့ ရေးကပ်ပါ။',
    packagingTipEn: 'Label clearly "100% Natural — No Added Oil" to justify a higher price.',
  },
  {
    id: 'roasted-sesame-salt',
    resources: ['sesame'],
    skills: ['cooking', 'preserving'],
    nameMy: 'နှမ်းလှော်မွှေး (ဆားနှမ်းထောင်း)',
    nameEn: 'Aromatic Roasted Sesame-Salt',
    unit: 'jar',
    capitalTier: 'low',
    unitGuideMy: '၁ ဘူးသေး (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 small jar (~10 ticals)',
    prepTimeMy: '၃၀ မိနစ်',
    prepTimeEn: '~30 mins',
    shelfLifeMy: '၁ လခံ',
    shelfLifeEn: 'Keeps 1 month',
    extraNeedsMy: 'ဆား၊ ဘူးသန့် (စက်မလို)',
    extraNeedsEn: 'Salt, clean jar (no machine)',
    costChecklistMy: ['နှမ်း', 'ဆား', 'ထင်း/မီး', 'လေလုံဘူး/အိတ်'],
    costChecklistEn: ['Sesame', 'Salt', 'Fuel', 'Airtight jars/pouches'],
    typicalBatchCount: 6,
    zeroCashFriendly: false,
    prepMinutes: 30,
    batchRatioMy: '၆ ဘူးစာ — နှမ်း ၅၅ ကျပ်သား • ဆား ၅ ကျပ်သားခန့် • လေလုံဘူး ၆ ဘူး',
    batchRatioEn: 'For 6 jars — 55 ticals sesame • ~5 ticals salt • 6 airtight jars',
    stepsMy: [
      'နှမ်းကို ဖုန်သဲမပါအောင် ရေဆေးစစ်ပြီး ခြောက်အောင်လှန်းပါ။',
      'မီးအေးအေးဖြင့် မွှေးအောင်လှော်ကာ ဆားအနည်းငယ်ဖြင့် ရောထောင်းပါ။',
      'အနံ့မပြယ်အောင် လေလုံဘူးသေးများဖြင့် သပ်ရပ်စွာ ထုပ်ပိုးပါ။',
    ],
    stepsEn: [
      'Wash, sift, and dry sesame seeds completely to remove all grit.',
      'Toast gently on low heat until fragrant and lightly pound with sea salt.',
      'Pack immediately into clean, dry airtight jars to lock in aroma.',
    ],
    packagingTipMy: 'နှမ်းနက်နှင့် နှမ်းဖြူ ၂ မျိုးတွဲရောင်းရင် ဝယ်သူပိုကြိုက်ပါတယ်။',
    packagingTipEn: 'Offering black and white sesame together boosts order size.',
  },
  {
    id: 'coconut-jaggery-candy',
    resources: ['coconut', 'sesame'],
    skills: ['cooking'],
    nameMy: 'အုန်းယို ထန်းလျက်မုန့်',
    nameEn: 'Coconut & Jaggery Sweet Bites',
    unit: 'pack',
    capitalTier: 'low',
    unitGuideMy: '၁ ထုပ် (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 pack (~10 ticals)',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    shelfLifeMy: '၁ ပတ်ခံ',
    shelfLifeEn: 'Keeps 1 week',
    extraNeedsMy: 'လေလုံအိတ် (စက်မလို)',
    extraNeedsEn: 'Clean sealed bags (no machine)',
    costChecklistMy: ['အုန်းသီး', 'ထန်းလျက်', 'ထင်း/မီး', 'အိတ်သန့်'],
    costChecklistEn: ['Coconut', 'Jaggery', 'Fuel', 'Clean pouches'],
    typicalBatchCount: 5,
    zeroCashFriendly: false,
    prepMinutes: 60,
    batchRatioMy: '၅ ထုပ်စာ — အုန်းသီးခြစ် ၁ လုံးခွဲ • ထန်းလျက် ၂၅ ကျပ်သား • နှမ်းလှော် ၃ ဇွန်း • အိတ် ၅ အိတ်',
    batchRatioEn: 'For 5 packs — 1.5 grated coconuts • 25 ticals jaggery • 3 tbsp sesame • 5 bags',
    stepsMy: [
      'အုန်းသီးခြစ်ကို ထန်းလျက်ရည်ပျစ်ပျစ်နှင့် မီးအေးအေး ခြောက်အောင်ထိုးပါ။',
      'နှမ်းလှော်အနည်းငယ်ဖြူး၍ တစ်ကိုက်စာ အလုံး သို့မဟုတ် အတုံးလေးများ ပုံသွင်းပါ။',
      'အေးသွားမှ လေလုံအိတ်သန့်ထဲ အရေအတွက်တူ စီထည့်ပါ။',
    ],
    stepsEn: [
      'Cook grated coconut slowly with melted jaggery until glossy and firm.',
      'Sprinkle toasted sesame and shape into tidy bite-sized squares.',
      'Cool completely and pack equal counts in sealed clear bags.',
    ],
    packagingTipMy: 'တစ်ထုပ်ထဲ ဘယ်နှတုံးပါကြောင်း အတိအကျ ဖော်ပြပေးပါ။',
    packagingTipEn: 'State the exact piece count per pack so buyers know the value clearly.',
  },
  {
    id: 'crispy-bean-snacks',
    resources: ['beans-rice'],
    skills: ['cooking', 'preserving'],
    nameMy: 'ပဲကြော်ကြွပ် (အိမ်လုပ်)',
    nameEn: 'Homemade Crispy Bean Snack',
    unit: 'pack',
    capitalTier: 'medium',
    unitGuideMy: '၁ ထုပ် (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 pack (~10 ticals)',
    prepTimeMy: '၁ နာရီ (ပဲစိမ်ချိန်မပါ)',
    prepTimeEn: '~1 hr (after soaking)',
    shelfLifeMy: '၁–၂ ပတ်ခံ',
    shelfLifeEn: 'Keeps 1–2 wks',
    extraNeedsMy: 'ဆီသန့်၊ လေလုံအိတ် (စက်မလို)',
    extraNeedsEn: 'Fresh oil, sealed bags (no machine)',
    costChecklistMy: ['ပဲ', 'ကြော်ဆီသန့်', 'ဆား/ဟင်းခတ်', 'ထင်း/မီး', 'လေလုံအိတ်'],
    costChecklistEn: ['Beans', 'Fresh cooking oil', 'Salt/spices', 'Fuel', 'Sealed pouches'],
    typicalBatchCount: 6,
    zeroCashFriendly: false,
    prepMinutes: 60,
    batchRatioMy: '၆ ထုပ်စာ — ပဲ ၅၀ ကျပ်သား • ကြော်ဆီ ၃၀ ကျပ်သား • ဆား ၂ ဇွန်းငယ် • ဇစ်အိတ် ၆ အိတ်',
    batchRatioEn: 'For 6 packs — 50 ticals beans • 30 ticals fresh oil • 2 tsp salt • 6 zip bags',
    stepsMy: [
      'ပဲကို ရေစိမ်အခွံချွတ်ပြီး နေလှန်း/ရေစစ်၍ ခြောက်သွေ့အောင်ထားပါ။',
      'ဆီသန့်သန့်ဖြင့် ကြွပ်အောင်ကြော်ပြီး ဆီစစ်စက္ကူဖြင့် ဆီကုန်အောင်စစ်ပါ။',
      'လုံးဝအေးမှ လေလုံဇစ်အိတ်ထဲထည့်၍ ကြွပ်ရွမှုမပျက်အောင် ပိတ်ပါ။',
    ],
    stepsEn: [
      'Soak, hull, and drain beans thoroughly before frying.',
      'Fry in fresh oil until crisp and drain excess oil completely.',
      'Cool fully and seal airtight so crunch lasts for days.',
    ],
    packagingTipMy: '"ဆီသန့်ဖြင့် နေ့စဉ်အသစ်ကြော်" ဆိုတာလေး ရေးပေးရင် ဝယ်သူပိုစိတ်ချပါတယ်။',
    packagingTipEn: 'Note "Fried fresh in clean oil" to build buyer confidence.',
  },

  // --- SAVORY, GARDEN & DELTA FOODS ---
  {
    id: 'balachaung-chili',
    resources: ['chilies', 'fish-ngapi'],
    skills: ['cooking', 'preserving'],
    nameMy: 'ငရုတ်သီး ဘာလချောင်ကြော်',
    nameEn: 'Crispy Homemade Balachaung',
    unit: 'jar',
    capitalTier: 'medium',
    unitGuideMy: '၁ ဘူးသေး (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 small jar (~10 ticals)',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    shelfLifeMy: '၃–၄ ပတ်ခံ',
    shelfLifeEn: 'Keeps 3–4 wks',
    extraNeedsMy: 'ကြက်သွန်နီ/ဖြူ၊ ဆီ၊ လေလုံဘူး (စက်မလို)',
    extraNeedsEn: 'Onions, garlic, oil, jars (no machine)',
    costChecklistMy: ['ငရုတ်/ပုစွန်ခြောက်', 'ကြက်သွန်နီ/ဖြူ', 'ဆီသန့်', 'ထင်း/မီး', 'လေလုံဘူး'],
    costChecklistEn: ['Chilies/dried shrimp', 'Onion & garlic', 'Cooking oil', 'Fuel', 'Airtight jars'],
    typicalBatchCount: 5,
    zeroCashFriendly: false,
    prepMinutes: 60,
    batchRatioMy: '၅ ဘူးစာ — ကြက်သွန်နီ/ဖြူ ၃၀ ကျပ်သား • ပုစွန်ခြောက် ၁၅ ကျပ်သား • ငရုတ်ခွဲ ၁၀ ကျပ်သား • ဆီ ၂၅ ကျပ်သား • ဘူး ၅ ဘူး',
    batchRatioEn: 'For 5 jars — 30 ticals onion/garlic • 15 ticals dried shrimp • 10 ticals chili • 25 ticals oil • 5 jars',
    stepsMy: [
      'ကြက်သွန်နီ၊ ကြက်သွန်ဖြူနှင့် ငရုတ်သီးခြောက်ကို ကြွပ်အောင်ခွဲကြော်ပြီး ဆီစစ်ပါ။',
      'ပုစွန်ခြောက်/ငါးခြောက်အသန့်နှင့် ရောမွှေကာ အရသာညှိပါ။',
      'လုံးဝအေးမှ ခြောက်သွေ့သော လေလုံဘူးထဲ ထည့်ပိတ်ပါ။',
    ],
    stepsEn: [
      'Fry shallots, garlic, and dried chilies separately until golden and drain oil well.',
      'Toss cleanly with dried shrimp or fish flakes and balanced seasoning.',
      'Cool completely before packing into clean airtight jars.',
    ],
    packagingTipMy: 'အစပ်ပေါ့ / အစပ်ပြင်း ခွဲရေးပေးရင် အိမ်တိုင်းဝယ်ရလွယ်ပါတယ်။',
    packagingTipEn: 'Label Mild or Spicy clearly so every household can order easily.',
  },
  {
    id: 'fermented-pickles',
    resources: ['vegetables', 'chilies'],
    skills: ['preserving'],
    nameMy: 'အိမ်လုပ် သနပ် / ချဉ်ဖတ်သန့်',
    nameEn: 'Homemade Village Pickles',
    unit: 'jar',
    capitalTier: 'low',
    unitGuideMy: '၁ ဘူးသေး (၁၅ ကျပ်သားခန့်)',
    unitGuideEn: '1 small jar (~15 ticals)',
    prepTimeMy: '၁ နာရီ • နှပ်ရန် ၃–၅ ရက်',
    prepTimeEn: '~1 hr + 3–5 days cure',
    shelfLifeMy: '၂–၃ ပတ်ခံ',
    shelfLifeEn: 'Keeps 2–3 wks',
    extraNeedsMy: 'ဆား၊ ဆီ/ဟင်းခတ်၊ ဘူးသန့် (စက်မလို)',
    extraNeedsEn: 'Salt, oil/spices, clean jars (no machine)',
    costChecklistMy: ['သစ်သီး/ဟင်းရွက်', 'ဆား/ဟင်းခတ်', 'ဆီသန့်', 'လေလုံဘူး'],
    costChecklistEn: ['Produce', 'Salt & spices', 'Oil', 'Airtight jars'],
    typicalBatchCount: 5,
    zeroCashFriendly: false,
    prepMinutes: 60,
    batchRatioMy: '၅ ဘူးစာ — သစ်သီး/ဟင်းရွက် ၇၀ ကျပ်သား • ဆား ၅ ကျပ်သား • ဟင်းခတ်/ဆီ ၁၅ ကျပ်သား • ဘူး ၅ ဘူး',
    batchRatioEn: 'For 5 jars — 70 ticals produce • 5 ticals salt • 15 ticals oil/spices • 5 jars',
    stepsMy: [
      'လတ်ဆတ်သော သစ်သီး/ဟင်းရွက်ကို ရေသန့်စင်အောင်ဆေးပြီး ရေစစ်အခြောက်ခံပါ။',
      'ဆား၊ နနွင်းနှင့် သဘာဝဟင်းခတ်များဖြင့် ဓာတုဆေးမပါဘဲ သန့်သန့်ရှင်းရှင်း နှပ်ပါ။',
      '၃–၅ ရက်နှပ်ပြီးမှ အရည်မစိမ့်သော ဘူးသန့်ထဲ ထည့်ပိတ်ပါ။',
    ],
    stepsEn: [
      'Wash fresh produce thoroughly and air-dry completely.',
      'Cure cleanly with salt, turmeric, and local spices — zero chemical preservatives.',
      'Allow 3–5 days to cure before sealing into leak-proof clean jars.',
    ],
    packagingTipMy: 'ဘူးအဖုံးကို ပလတ်စတစ်ထပ်ပတ်ပြီး "ဆိုးဆေးမပါ" ကြောင်း ဖော်ပြပါ။',
    packagingTipEn: 'Double-seal lids against leaks and highlight "No artificial colors".',
  },
  {
    id: 'fried-ngapi-fish',
    resources: ['fish-ngapi', 'chilies'],
    skills: ['cooking', 'preserving'],
    nameMy: 'ငါးပိကြော် / ငါးခြောက်ဖုတ်ဆီစိမ်',
    nameEn: 'Ready-to-Eat Fried Ngapi & Fish Jar',
    unit: 'jar',
    capitalTier: 'medium',
    unitGuideMy: '၁ ဘူးသေး (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 small jar (~10 ticals)',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    shelfLifeMy: '၂–၃ ပတ်ခံ',
    shelfLifeEn: 'Keeps 2–3 wks',
    extraNeedsMy: 'ကြက်သွန်၊ ဆီသန့်၊ ဘူးသန့် (စက်မလို)',
    extraNeedsEn: 'Onion, oil, airtight jar (no machine)',
    costChecklistMy: ['ငါးခြောက်/ငါးပိ', 'ကြက်သွန်/ငရုတ်', 'ဆီသန့်', 'ထင်း/မီး', 'လေလုံဘူး'],
    costChecklistEn: ['Fish/ngapi', 'Onion & chili', 'Cooking oil', 'Fuel', 'Airtight jars'],
    typicalBatchCount: 5,
    zeroCashFriendly: false,
    prepMinutes: 60,
    batchRatioMy: '၅ ဘူးစာ — ငါးခြောက်/ငါးပိ ၂၅ ကျပ်သား • ကြက်သွန်နီ/ဖြူ ၂၅ ကျပ်သား • ဆီ ၂၀ ကျပ်သား • ဘူး ၅ ဘူး',
    batchRatioEn: 'For 5 jars — 25 ticals fish/ngapi • 25 ticals onion/garlic • 20 ticals oil • 5 jars',
    stepsMy: [
      'ငါးခြောက် သို့မဟုတ် ငါးပိအသန့်ကို အရိုးဖယ်၍ သန့်စင်အောင် ပြင်ဆင်ပါ။',
      'ကြက်သွန်နီ၊ ကြက်သွန်ဖြူ၊ ငရုတ်သီးတို့ဖြင့် မွှေးအောင် မီးအေးအေး ကြော်ပါ။',
      'အေးသွားမှ အနံ့လုံသော ဘူးသန့်ထဲထည့်၍ အဖုံးတင်းတင်းပိတ်ပါ။',
    ],
    stepsEn: [
      'Clean dried fish or pure ngapi thoroughly and remove fine bones.',
      'Simmer slowly with shallots, garlic, and chili until rich and fragrant.',
      'Cool completely and seal tightly in odor-proof clean jars.',
    ],
    packagingTipMy: 'အနံ့မထွက်အောင် အဖုံးလုံလုံပိတ်ပြီး အပြင်အိတ်တစ်ထပ် ထပ်စွပ်ပေးပါ။',
    packagingTipEn: 'Use odor-tight lids plus a clean outer wrap for tidy delivery.',
  },
  {
    id: 'salted-duck-eggs',
    resources: ['eggs'],
    skills: ['preserving'],
    nameMy: 'အိမ်လုပ် ဘဲဥဆားစိမ် (အနှစ်နီ)',
    nameEn: 'Homemade Salted Duck Eggs',
    unit: 'pack',
    capitalTier: 'low',
    unitGuideMy: '၆ လုံးတွဲ (၁ ထုပ်)',
    unitGuideEn: 'Pack of 6 eggs',
    prepTimeMy: '၃၀ မိနစ် • စိမ်ရန် ၂–၃ ပတ်',
    prepTimeEn: '30m prep + 2–3 wks cure',
    shelfLifeMy: '၁ လခံ',
    shelfLifeEn: 'Keeps 1 month',
    extraNeedsMy: 'ဆားကြမ်း၊ ဘူး/အိုး၊ ကြက်ဥကတ် (စက်မလို)',
    extraNeedsEn: 'Coarse salt, curing jar, egg tray (no machine)',
    costChecklistMy: ['ဘဲဥလတ်', 'ဆားကြမ်း', 'ထုပ်ပိုးကတ်/ခြင်း'],
    costChecklistEn: ['Fresh duck eggs', 'Coarse salt', 'Egg tray/pack'],
    typicalBatchCount: 4,
    zeroCashFriendly: false,
    prepMinutes: 30,
    batchRatioMy: '၄ ထုပ် (၂၄ လုံးစာ) — ဘဲဥ ၂၄ လုံး • ဆားကြမ်း ၃၅ ကျပ်သား • ရေသန့် ၂ လီတာ • ၆ လုံးတွဲကတ် ၄ ခု',
    batchRatioEn: 'For 4 packs (24 eggs) — 24 duck eggs • 35 ticals coarse salt • 2L clean water • 4 six-egg trays',
    stepsMy: [
      'ဘဲဥလတ်လတ်များကို မအက်အောင် ဂရုတစိုက် ရေဆေးအခြောက်သုတ်ပါ။',
      'ဆားရည်ပျစ်ပျစ် (သို့) ဆားရွှံ့ဖြင့် သန့်ရှင်းစွာ စိမ်ပြီး ၂–၃ ပတ် ထားပါ။',
      'အဆင်သင့်ဖြစ်မှ ၆ လုံးတွဲ ကတ်/ခြင်းသေးဖြင့် မကွဲအောင် ထုပ်ပိုးပါ။',
    ],
    stepsEn: [
      'Wash fresh, uncracked duck eggs gently and dry completely.',
      'Cure cleanly in saturated brine or salted clay for 2–3 weeks until yolk oils.',
      'Pack neatly in sturdy 6-egg trays to prevent cracks in transit.',
    ],
    packagingTipMy: 'စားရန် အဆင်သင့်ဖြစ်မည့် ရက်စွဲလေး တွဲရေးပေးရင် ဝယ်သူအရမ်းကြိုက်ပါတယ်။',
    packagingTipEn: 'Add a small note showing the exact ready-to-boil date.',
  },

  // --- BAMBOO & NATURAL CRAFTS ---
  {
    id: 'bamboo-utility-basket',
    resources: ['bamboo'],
    skills: ['weaving', 'decor-craft'],
    nameMy: 'ဝါးနှီး အိမ်သုံးခြင်း / ဗန်းသေး',
    nameEn: 'Handwoven Bamboo Basket & Tray',
    unit: 'piece',
    capitalTier: 'low',
    unitGuideMy: '၁ ခြင်း / ၁ ဗန်း',
    unitGuideEn: '1 basket or tray',
    prepTimeMy: '၂ နာရီ',
    prepTimeEn: '~2 hours',
    shelfLifeMy: 'နှစ်ရှည်သုံး',
    shelfLifeEn: 'Long-lasting',
    extraNeedsMy: 'ဓားသေးသာလို (အိမ်ထွက်ဝါးဆို ငွေမကုန်)',
    extraNeedsEn: 'Simple knife only (0 cash if home bamboo)',
    costChecklistMy: ['ဝါး (ဝယ်ရပါက)', 'ကြိုး/အနားကွပ်'],
    costChecklistEn: ['Bamboo (if purchased)', 'Binding twine'],
    typicalBatchCount: 2,
    zeroCashFriendly: true,
    prepMinutes: 120,
    batchRatioMy: '၂ ခြင်းစာ — ဝါးရင့် ၁ လုံး • အနားကွပ်ကြိမ်/နှီးကြိုး',
    batchRatioEn: 'For 2 baskets — 1 mature bamboo culm • rim binding strips',
    stepsMy: [
      'ဝါးနှီးများကို ညီညာချောမွေ့အောင် ဖျာပြီး အစွန်းအမွေးများ ရှင်းပါ။',
      'အောက်ခြေခိုင်ခံ့အောင် ယက်လုပ်၍ အနားသတ်ကို ကျစ်လျစ်စွာ ချည်ပါ။',
      'မှိုမတက်အောင် နေရောင်တွင် ကောင်းစွာအခြောက်လှန်းပြီး ဖုန်သုတ်ပါ။',
    ],
    stepsEn: [
      'Split and smooth bamboo strips evenly so edges feel gentle to touch.',
      'Weave tightly with a reinforced rim so the basket holds daily weight.',
      'Sun-dry thoroughly to prevent mold before photographing.',
    ],
    packagingTipMy: 'အရွယ်အစား (လက်မ/ထွာ) ကို ရှင်းရှင်းရေးပြရင် ဝယ်သူတန်းဆုံးဖြတ်နိုင်ပါတယ်။',
    packagingTipEn: 'State approximate width/height so buyers immediately picture its size.',
  },
  {
    id: 'hyacinth-rattan-basket',
    resources: ['rattan-hyacinth', 'bamboo'],
    skills: ['weaving', 'decor-craft'],
    nameMy: 'ဗေဒါ / ကြိမ် လက်ကိုင်ခြင်း',
    nameEn: 'Water Hyacinth & Rattan Tote',
    unit: 'piece',
    capitalTier: 'low',
    unitGuideMy: '၁ ခြင်း',
    unitGuideEn: '1 woven tote',
    prepTimeMy: '၂.၅ နာရီ',
    prepTimeEn: '~2.5 hours',
    shelfLifeMy: 'နှစ်ရှည်သုံး',
    shelfLifeEn: 'Long-lasting',
    extraNeedsMy: 'ချည်စအတွင်းခံ (ထည့်လိုပါက)',
    extraNeedsEn: 'Optional cotton lining (0 cash if foraged)',
    costChecklistMy: ['ကြိမ်/ဗေဒါ', 'အတွင်းခံအထည်စ (ထည့်ပါက)', 'အပ်ချည်'],
    costChecklistEn: ['Rattan/hyacinth', 'Optional cloth lining', 'Thread'],
    typicalBatchCount: 2,
    zeroCashFriendly: true,
    prepMinutes: 150,
    batchRatioMy: '၂ ခြင်းစာ — ဗေဒါရိုးခြောက် ၂ စည်း (သို့) ကြိမ် ၁ စည်း • အတွင်းခံချည်စ ၁ တောင် (ထည့်လိုပါက)',
    batchRatioEn: 'For 2 totes — 2 bundles dried hyacinth/rattan • optional 0.5 yd cotton lining',
    stepsMy: [
      'ဗေဒါရိုး သို့မဟုတ် ကြိမ်ကို နေပူတွင် လုံးဝခြောက်သွေ့အောင် လှန်းပါ။',
      'လက်ကိုင်ကြိုးခိုင်ခံ့အောင် ကျစ်လျစ်စွာ ယက်လုပ်ပါ။',
      'အတွင်းမှာ ချည်ထည်စလေး တွဲချုပ်ထည့်ပေးရင် တန်ဖိုးပိုတက်ပါတယ်။',
    ],
    stepsEn: [
      'Sun-dry water hyacinth stems or rattan fully until crisp and mold-free.',
      'Weave evenly with sturdy braided handles.',
      'Optional: stitch a simple cotton inner cloth to boost value.',
    ],
    packagingTipMy: 'အစိုဓာတ်မထိအောင် ခြောက်သွေ့ရာတွင်ထားရန် စာတိုလေး ထည့်ပေးပါ။',
    packagingTipEn: 'Include a short "Keep dry & air occasionally" care note.',
  },
  {
    id: 'palm-leaf-decor',
    resources: ['palm-fiber'],
    skills: ['weaving', 'decor-craft'],
    nameMy: 'ထန်းရွက် ယပ်တောင် / ခွက်အောက်ခံ',
    nameEn: 'Palm Leaf Hand Fan & Coaster Set',
    unit: 'piece',
    capitalTier: 'low',
    unitGuideMy: '၁ ချောင်း / ၄ ခုတွဲ',
    unitGuideEn: '1 fan or set of 4 coasters',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    shelfLifeMy: 'နှစ်ရှည်သုံး',
    shelfLifeEn: 'Long-lasting',
    extraNeedsMy: 'ကတ်ကြေး၊ ချည်ကြိုး (ငွေအကုန်နည်း)',
    extraNeedsEn: 'Scissors, thread (very low/0 cash)',
    costChecklistMy: ['ထန်းရွက်/သဘာဝအမျှင်', 'အနားကွပ်ချည်ကြိုး'],
    costChecklistEn: ['Palm leaf/fiber', 'Edge binding thread'],
    typicalBatchCount: 4,
    zeroCashFriendly: true,
    prepMinutes: 60,
    batchRatioMy: '၄ ခုစာ — ထန်းရွက်ခြောက် ၄–၆ လက် • အနားကွပ်ချည်ကြိုး ၁ လုံး',
    batchRatioEn: 'For 4 pieces — 4–6 dried palm fronds • 1 spool cotton binding thread',
    stepsMy: [
      'ထန်းရွက်သန့်သန့်ကို နေလှန်း၍ အရွယ်တူ ညီညာစွာ ဖြတ်ပါ။',
      'အနားသတ်များ မဖွာအောင် ချည်ကြိုးလှလှဖြင့် ကျစ်လျစ်စွာ ကွပ်ပါ။',
      'အစုံလိုက် (ဥပမာ - ၄ ခုတွဲ) စည်း၍ သပ်ရပ်စွာ ထုပ်ပိုးပါ။',
    ],
    stepsEn: [
      'Dry clean palm leaves and trim evenly to matching shapes.',
      'Bind edges neatly with cotton thread so fibers never fray.',
      'Bundle into tidy sets of 4 for easy gifting.',
    ],
    packagingTipMy: '၄ ခုတွဲ အစုံလိုက်ရောင်းရင် ပို့ခသက်သာပြီး ဝယ်သူပိုကြိုက်ပါတယ်။',
    packagingTipEn: 'Selling in sets of 4 gives buyers better value per delivery.',
  },

  // --- YARN & FABRIC ---
  {
    id: 'cotton-tote-pouch',
    resources: ['cotton', 'handloom'],
    skills: ['sewing', 'weaving'],
    nameMy: 'ချည်ထည် ဈေးခြင်းအိတ်',
    nameEn: 'Handmade Cotton Tote Bag',
    unit: 'piece',
    capitalTier: 'low',
    unitGuideMy: '၁ အိတ်',
    unitGuideEn: '1 tote bag',
    prepTimeMy: '၁.၅ နာရီ',
    prepTimeEn: '~1.5 hours',
    shelfLifeMy: 'နှစ်ရှည်သုံး',
    shelfLifeEn: 'Long-lasting',
    extraNeedsMy: 'အပ်ချည်၊ အတွင်းခံအထည်စ (အပ်ချုပ်စက်/လက်ချုပ်)',
    extraNeedsEn: 'Thread, lining cloth (sewing machine or hand)',
    costChecklistMy: ['ချည်ထည်စ', 'အတွင်းခံအထည်', 'အပ်ချည်/ကြယ်သီး'],
    costChecklistEn: ['Cotton cloth', 'Inner lining', 'Thread & button'],
    typicalBatchCount: 3,
    zeroCashFriendly: false,
    prepMinutes: 90,
    batchRatioMy: '၃ အိတ်စာ — ချည်ထည် ၁ ကိုက်ခွဲ • အတွင်းခံအထည် ၁ ကိုက်ခွဲ • အပ်ချည် ၁ လုံး',
    batchRatioEn: 'For 3 totes — 1.5 yds woven cotton • 1.5 yds lining cloth • 1 spool thread',
    stepsMy: [
      'ချည်ထည်ကို အရွယ်တူဖြတ်ပြီး အတွင်းခံအထည်ပါးလေး တွဲချုပ်ပါ။',
      'လက်ကိုင်ကြိုးကို ခိုင်ခံ့အောင် နှစ်ထပ်ချုပ်ပြီး ချည်စများ သပ်ရပ်အောင်ညှပ်ပါ။',
      'မီးပူတိုက် သပ်ရပ်အောင်ခေါက်၍ နေရောင်တွင် ဓာတ်ပုံရိုက်ပါ။',
    ],
    stepsEn: [
      'Cut woven cotton panels cleanly and stitch a simple inner lining for strength.',
      'Double-stitch straps and trim all loose threads neatly.',
      'Press flat and fold neatly for clear daylight photography.',
    ],
    packagingTipMy: 'အိတ်ဘေးမှာ ဖုန်း သို့မဟုတ် စာအုပ်ချပြပြီး ရိုက်ရင် အရွယ်အစားတန်းသိစေပါတယ်။',
    packagingTipEn: 'Place a phone or notebook beside the bag so buyers see its capacity.',
  },
  {
    id: 'cotton-scarf-wrap',
    resources: ['handloom', 'cotton'],
    skills: ['weaving', 'sewing'],
    nameMy: 'ရက်ကန်းချည်ပဝါ',
    nameEn: 'Handloom Cotton Scarf',
    unit: 'piece',
    capitalTier: 'medium',
    unitGuideMy: '၁ ထည်',
    unitGuideEn: '1 scarf',
    prepTimeMy: '၂ နာရီ',
    prepTimeEn: '~2 hours',
    shelfLifeMy: 'နှစ်ရှည်သုံး',
    shelfLifeEn: 'Long-lasting',
    extraNeedsMy: 'ရက်ကန်းချည်၊ အနားသတ်အပ်ချည်',
    extraNeedsEn: 'Handloom yarn & hem thread',
    costChecklistMy: ['ရက်ကန်းချည်', 'ဆိုးဆေး (သုံးပါက)', 'ထုပ်ပိုးအိတ်'],
    costChecklistEn: ['Handloom yarn', 'Dye (if used)', 'Clean wrap'],
    typicalBatchCount: 2,
    zeroCashFriendly: false,
    prepMinutes: 120,
    batchRatioMy: '၂ ထည်စာ — ရက်ကန်းချည် ၂ ထုပ် (အရောင်လိုက်) • အနားသတ်အပ်ချည် ၁ လုံး',
    batchRatioEn: 'For 2 scarves — 2 bundles handloom cotton yarn • matching hem thread',
    stepsMy: [
      'ချည်ထည်အနားသတ်များ မဖွာအောင် သေချာလိပ်ချုပ် သို့မဟုတ် ပန်းဖွားကျစ်ပါ။',
      'အရောင်မကျွတ်ကြောင်း စစ်ဆေးပြီး သပ်ရပ်စွာ ခေါက်ပါ။',
      'အထည်သားအနီးကပ်ပုံ ရိုက်၍ အလျားအနံဖော်ပြပါ။',
    ],
    stepsEn: [
      'Finish hems cleanly or knot fringe evenly so edges never fray.',
      'Fold neatly and include a simple cold-water wash note.',
      'Take one close-up daylight photo showing the natural woven texture.',
    ],
    packagingTipMy: '၂ ထည်တွဲ အစုံလိုက်ရောင်းရင် လက်ဆောင်ဝယ်သူ ပိုကြိုက်ပါတယ်။',
    packagingTipEn: 'Bundling 2 matching scarves appeals strongly to gift buyers.',
  },
  {
    id: 'crochet-pouch-flowers',
    resources: ['crochet-yarn', 'handloom'],
    skills: ['crochet', 'sewing'],
    nameMy: 'ဇာထိုး ပိုက်ဆံအိတ်ငယ်',
    nameEn: 'Handmade Crochet Coin Pouch',
    unit: 'piece',
    capitalTier: 'low',
    unitGuideMy: '၁ အိတ်',
    unitGuideEn: '1 pouch',
    prepTimeMy: '၁.၅ နာရီ',
    prepTimeEn: '~1.5 hours',
    shelfLifeMy: 'နှစ်ရှည်သုံး',
    shelfLifeEn: 'Long-lasting',
    extraNeedsMy: 'ဇာထိုးအပ်၊ ကြယ်သီး သို့မဟုတ် ဇစ် (စက်မလို)',
    extraNeedsEn: 'Crochet hook, button/zip (no machine)',
    costChecklistMy: ['ဇာထိုးချည်လုံး', 'ကြယ်သီး/ဇစ်'],
    costChecklistEn: ['Crochet yarn', 'Button or zipper'],
    typicalBatchCount: 3,
    zeroCashFriendly: false,
    prepMinutes: 90,
    batchRatioMy: '၃ အိတ်စာ — ဇာထိုးချည် ၂ လုံး • ကြယ်သီး/ဇစ် ၃ ခု',
    batchRatioEn: 'For 3 pouches — 2 balls crochet yarn • 3 buttons or small zippers',
    stepsMy: [
      'အရောင်လိုက်ဖက်သော ဇာထိုးချည်ဖြင့် ခိုင်ခံ့ညီညာအောင် ထိုးပါ။',
      'ချည်စများကို အတွင်းဘက်တွင် သေချာဖွက်ချုပ်ပြီး ကြယ်သီး/ဇစ်တပ်ပါ။',
      'အလင်းရောင်ကောင်းသော နေရာတွင် အနီးကပ် ဓာတ်ပုံရိုက်ပါ။',
    ],
    stepsEn: [
      'Crochet neat, tight stitches in harmonious color combinations.',
      'Weave in all loose ends securely and attach a simple button or zip.',
      'Photograph on a clean light surface to highlight stitch detail.',
    ],
    packagingTipMy: 'အရောင်ရွေးချယ် မှာယူနိုင်ကြောင်း ရေးပေးရင် အော်ဒါပိုတက်ပါတယ်။',
    packagingTipEn: 'Mention custom color options to encourage gift orders.',
  },

  // --- VILLAGE SPECIALTIES (THANAKA, TEA, HONEY, OIL) ---
  {
    id: 'thanaka-paste-powder',
    resources: ['thanaka'],
    skills: ['natural-craft', 'packaging'],
    nameMy: 'သနပ်ခါးစစ်စစ် အမှုန့်သန့်',
    nameEn: 'Pure Village Thanaka Powder',
    unit: 'jar',
    capitalTier: 'low',
    unitGuideMy: '၁ ဘူးသေး (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 small jar (~10 ticals)',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    shelfLifeMy: '၆ လခံ',
    shelfLifeEn: 'Keeps 6 months',
    extraNeedsMy: 'ဇကာစိပ်၊ လေလုံဘူးသန့်',
    extraNeedsEn: 'Fine sieve, airtight clean jar',
    costChecklistMy: ['သနပ်ခါးတုံး', 'လေလုံဘူးသန့်'],
    costChecklistEn: ['Thanaka bark', 'Airtight clean jars'],
    typicalBatchCount: 5,
    zeroCashFriendly: false,
    prepMinutes: 60,
    batchRatioMy: '၅ ဘူးစာ — သနပ်ခါးအခေါက်သန့် ၅၅ ကျပ်သား • လေလုံဘူးသန့် ၅ ဘူး',
    batchRatioEn: 'For 5 jars — 55 ticals clean Thanaka bark • 5 airtight jars',
    stepsMy: [
      'သနပ်ခါးတုံးကို ရေသန့်ဖြင့်ဆေး၍ ခြောက်သွေ့အောင်ထားပြီး အခေါက်သန့်သန့် ရယူပါ။',
      'ဓာတုအမွှေးနံ့မရောဘဲ ညက်အောင်ကြိတ်/စစ်ပြီး ဘူးသန့်သန့်ထဲ ထည့်ပါ။',
      'ဒေသအမည်နှင့် "သဘာဝစစ်စစ်" ဖြစ်ကြောင်း ရှင်းရှင်းလင်းလင်း ဖော်ပြပါ။',
    ],
    stepsEn: [
      'Wash and dry authentic Thanaka bark thoroughly before grinding clean outer bark.',
      'Keep 100% pure without artificial fragrance and sift smoothly into dry jars.',
      'Label your region of origin clearly to highlight authenticity.',
    ],
    packagingTipMy: 'လေလုံဘူးလေးထဲထည့်ပြီး အမွှေးနံ့မပြယ်အောင် သေချာပိတ်ပါ။',
    packagingTipEn: 'Pack in airtight jars so natural fragrance stays fresh.',
  },
  {
    id: 'village-tea-leaves',
    resources: ['tea-leaves'],
    skills: ['packaging', 'natural-craft'],
    nameMy: 'ရွာထွက် လက်ဖက်ခြောက်မွှေး',
    nameEn: 'Artisanal Sun-Dried Village Tea',
    unit: 'pack',
    capitalTier: 'low',
    unitGuideMy: '၁ ထုပ် (၁၀ ကျပ်သားခန့်)',
    unitGuideEn: '1 pack (~10 ticals)',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    shelfLifeMy: '၆ လခံ',
    shelfLifeEn: 'Keeps 6 months',
    extraNeedsMy: 'ဇစ်အိတ်အထူ (စက်မလို)',
    extraNeedsEn: 'Thick resealable pouches (no machine)',
    costChecklistMy: ['လက်ဖက်အညွန့်', 'ထင်း/မီး', 'ဇစ်အိတ်အထူ'],
    costChecklistEn: ['Tea leaves', 'Fuel', 'Resealable pouches'],
    typicalBatchCount: 6,
    zeroCashFriendly: false,
    prepMinutes: 60,
    batchRatioMy: '၆ ထုပ်စာ — လက်ဖက်ခြောက်သန့် ၆၀ ကျပ်သား • ဇစ်အိတ်အထူ ၆ အိတ်',
    batchRatioEn: 'For 6 packs — 60 ticals sorted dry tea leaves • 6 thick resealable pouches',
    stepsMy: [
      'လက်ဖက်အညွန့်သန့်သန့်များကို အရွက်ကြမ်းဖယ်၍ သန့်စင်အောင် ရွေးပါ။',
      'နေရိပ် သို့မဟုတ် မီးအေးအေးဖြင့် မွှေးအောင်လှော်၍ အအေးခံပါ။',
      'အနံ့မပြယ်အောင် ဇစ်အိတ်အထူဖြင့် အလေးချိန်တူ ခွဲထုပ်ပါ။',
    ],
    stepsEn: [
      'Sort tender tea leaves carefully and remove coarse stems.',
      'Dry or pan-toast gently for rich aroma and cool completely.',
      'Weigh evenly into thick resealable pouches to lock in fragrance.',
    ],
    packagingTipMy: 'တစ်ထုပ်အလေးချိန် (ဥပမာ - ၁၀ ကျပ်သား) ကို ရောင်းပုံမှာ ရှင်းရှင်းရေးပြပါ။',
    packagingTipEn: 'Clearly state pack weight (e.g., 10 ticals) so buyers compare value easily.',
  },
  {
    id: 'pure-village-honey',
    resources: ['honey'],
    skills: ['packaging', 'natural-craft'],
    nameMy: 'ရွာထွက် ပျားရည်စစ် ပုလင်းငယ်',
    nameEn: 'Pure Village Honey (Small Bottle)',
    unit: 'jar',
    capitalTier: 'medium',
    unitGuideMy: '၁ ပုလင်းသေး (၁၅ ကျပ်သားခန့်)',
    unitGuideEn: '1 small bottle (~15 ticals)',
    prepTimeMy: '၄၅ မိနစ်',
    prepTimeEn: '~45 mins',
    shelfLifeMy: '၁ နှစ်ခံ',
    shelfLifeEn: 'Keeps 1 year',
    extraNeedsMy: 'အဝတ်စစ်သန့်၊ ပုလင်းသန့် (စက်မလို)',
    extraNeedsEn: 'Clean cloth strainer, bottles (no machine)',
    costChecklistMy: ['ပျားရည်စစ်', 'ပုလင်းသန့်/အဖုံး'],
    costChecklistEn: ['Pure honey', 'Clean bottles & caps'],
    typicalBatchCount: 4,
    zeroCashFriendly: false,
    prepMinutes: 45,
    batchRatioMy: '၄ ပုလင်းစာ — ပျားရည်စစ် ၆၀ ကျပ်သား • ပုလင်းသန့် ၄ လုံး',
    batchRatioEn: 'For 4 bottles — 60 ticals strained pure honey • 4 dry clean bottles',
    stepsMy: [
      'ပျားရည်ကို အဝတ်သန့်ဖြင့် အနည်မပါအောင် ညင်သာစွာ စစ်ပါ။',
      'ပုလင်းသန့်သန့်ကို ရေနွေးဆေးပြီး လုံးဝခြောက်အောင် သုတ်ပါ။',
      'အဖုံးလုံအောင်ပိတ်၍ ယိုစိမ့်မှုမရှိကြောင်း စစ်ဆေးပါ။',
    ],
    stepsEn: [
      'Strain honey gently through clean cloth so it looks crystal clear.',
      'Wash and fully dry small glass or food-grade bottles before filling.',
      'Cap tightly and wipe clean so bottles arrive spotless.',
    ],
    packagingTipMy: 'အစမ်းဝယ်ချင်သူတွေအတွက် ပုလင်းသေး (၁၅ ကျပ်သားခန့်) ခွဲထည့်ရောင်းပါ။',
    packagingTipEn: 'Smaller starter bottles help first-time buyers try your honey easily.',
  },
  {
    id: 'pure-natural-oil',
    resources: ['natural-oil', 'coconut', 'sesame'],
    skills: ['packaging', 'natural-craft'],
    nameMy: 'သဘာဝ အုန်းဆီ / နှမ်းဆီသန့် ပုလင်းငယ်',
    nameEn: 'Pure Village Coconut or Sesame Oil',
    unit: 'jar',
    capitalTier: 'medium',
    unitGuideMy: '၁ ပုလင်းသေး (၁၅ ကျပ်သားခန့်)',
    unitGuideEn: '1 small bottle (~15 ticals)',
    prepTimeMy: '၄၅ မိနစ်',
    prepTimeEn: '~45 mins',
    shelfLifeMy: '၆ လခံ',
    shelfLifeEn: 'Keeps 6 months',
    extraNeedsMy: 'အဝတ်စစ်သန့်၊ ပုလင်းသန့် (စက်မလို)',
    extraNeedsEn: 'Clean strainer, dry bottles (no machine)',
    costChecklistMy: ['အုန်းဆီ/နှမ်းဆီ', 'ပုလင်းသန့်/အဖုံး'],
    costChecklistEn: ['Natural oil', 'Clean bottles & caps'],
    typicalBatchCount: 4,
    zeroCashFriendly: false,
    prepMinutes: 45,
    batchRatioMy: '၄ ပုလင်းစာ — သဘာဝဆီသန့် ၆၀ ကျပ်သား • ပုလင်းသန့် ၄ လုံး',
    batchRatioEn: 'For 4 bottles — 60 ticals pure strained oil • 4 dry clean bottles',
    stepsMy: [
      'သဘာဝဆီကို အနည်မပါအောင် အဝတ်သန့်ဖြင့် သေချာစစ်ပါ။',
      'ရေတစ်စက်မျှမပါအောင် ခြောက်သွေ့သည့် ပုလင်းသန့်ထဲ ထည့်ပါ။',
      'ဆီမစိမ့်အောင် အဖုံးတင်းတင်းပိတ်၍ အပြင်ဘက် သန့်အောင်သုတ်ပါ။',
    ],
    stepsEn: [
      'Strain pure oil cleanly through dry cloth until clear.',
      'Fill completely dry bottles (zero moisture keeps oil fresh longer).',
      'Seal caps tightly and wipe exterior clean before delivery.',
    ],
    packagingTipMy: '"အရောအနှောမပါ — ဆီသန့်စစ်စစ်" ဖြစ်ကြောင်း ရှင်းရှင်းဖော်ပြပါ။',
    packagingTipEn: 'Clearly state "100% Pure — Unblended" to earn repeat orders.',
  },
];

/**
 * Deterministic Offline Matcher:
 * Scores every curated village idea against the chosen resource item, category,
 * skill, comfort level, and optional voice/text note — always returning 3 distinct ideas.
 */
export function getOfflineDiscoverIdeas({
  categoryId = '',
  resources = [],
  skills = [],
  customNote = '',
  customSkill = '',
  skillLevel = '',
}) {
  const noteLower = (customNote || '').trim().toLowerCase();
  const skillLower = (customSkill || '').trim().toLowerCase();
  const categoryObj = RESOURCE_CATEGORIES.find((c) => c.id === categoryId);
  const categoryItemIds = categoryObj ? categoryObj.items.map((i) => i.id) : [];

  // Map common Burmese/English words in a spoken/typed custom skill to offline skill tags
  const inferredSkillIds = [];
  if (skillLower) {
    if (/ချက်|ကြော်|လှော်|မုန့်|ယို|cook|snack|roast|fry|sweet/.test(skillLower)) {
      inferredSkillIds.push('cooking');
    }
    if (/အခြောက်|သနပ်|ဆား|ထုပ်|dry|preserv|pickle|pack/.test(skillLower)) {
      inferredSkillIds.push('preserving', 'packaging');
    }
    if (/ယက်|ခြင်း|ဖျာ|ဝါး|ကြိမ်|weav|basket|mat/.test(skillLower)) {
      inferredSkillIds.push('weaving');
    }
    if (/ချုပ်|အိတ်|ပန်းထိုး|sew|stitch|embroider|bag|cloth/.test(skillLower)) {
      inferredSkillIds.push('sewing');
    }
    if (/ဇာ|ထိုး|crochet|knit/.test(skillLower)) {
      inferredSkillIds.push('crochet');
    }
    if (/ဆပ်ပြာ|သနပ်ခါး|ဆီ|သဘာဝ|soap|oil|natural|herbal/.test(skillLower)) {
      inferredSkillIds.push('natural-craft');
    }
  }

  const effectiveSkills = [...new Set([...skills, ...inferredSkillIds])];

  const scored = VILLAGE_IDEA_BANK.map((idea) => {
    let score = 0;

    // Exact resource item match gets highest priority
    for (const res of resources) {
      if (idea.resources.includes(res)) score += 8;
    }

    // Same-category match keeps all 3 cards relevant to her chosen village domain
    if (categoryItemIds.some((id) => idea.resources.includes(id))) {
      score += 3;
    }

    // Skill match aligns ideas with what she can make confidently
    for (const sk of effectiveSkills) {
      if (idea.skills.includes(sk)) score += 4;
    }

    // Comfort-level tiebreaker: starter prefers low-capital, no-machine items;
    // experienced surfaces moderate-capital / higher-value items first.
    if (skillLevel === 'starter' && idea.capitalTier === 'low') {
      score += 2;
    } else if (skillLevel === 'experienced' && idea.capitalTier === 'medium') {
      score += 2;
    }

    // Keyword boost for spoken/typed Burmese or English notes and custom skills
    const hay = `${idea.nameMy} ${idea.nameEn} ${idea.extraNeedsMy}`.toLowerCase();
    if (noteLower && hay.includes(noteLower)) {
      score += 6;
    }
    if (skillLower && hay.includes(skillLower)) {
      score += 5;
    }

    return { idea, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map(({ idea }) => idea);
}
