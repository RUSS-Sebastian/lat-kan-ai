/**
 * Rural Myanmar resources, skills, time availability options, and deterministic
 * Offline Village Idea Bank for Stage 1 (Discover).
 *
 * WHY THIS EXISTS:
 * 1) Keeps input 100% zero-typing via large recognizable visual tiles (GSMA/LIRNEasia guidance).
 * 2) Guarantees Stage 1 always returns 3 practical bilingual product ideas even when
 *    village internet drops or no server GEMINI_API_KEY is configured.
 *
 * NOTE: All price ranges and prep times are illustrative estimates ([Assumption])
 * — the UI explicitly reminds sellers to verify local ingredient costs & food safety.
 */

export const LOCAL_RESOURCES = [
  {
    id: 'peanuts-sesame',
    tags: ['peanuts', 'sesame'],
    labelMy: 'မြေပဲ / နှမ်း',
    labelEn: 'Peanuts & Sesame',
  },
  {
    id: 'chilies-veggies',
    tags: ['chilies', 'vegetables'],
    labelMy: 'ငရုတ် / ဟင်းသီးဟင်းရွက်',
    labelEn: 'Chilies & Vegetables',
  },
  {
    id: 'coconut-jaggery',
    tags: ['coconut'],
    labelMy: 'အုန်း / ထန်းလျက်',
    labelEn: 'Coconut & Jaggery',
  },
  {
    id: 'bamboo-cotton',
    tags: ['bamboo', 'cotton'],
    labelMy: 'ဝါး / ချည်ထည်',
    labelEn: 'Bamboo & Cotton',
  },
];

export const SELLER_SKILLS = [
  { id: 'cooking', labelMy: 'မုန့်လုပ် / ချက်ပြုတ်', labelEn: 'Cooking & Snacks' },
  { id: 'preserving', labelMy: 'အချဉ် / အနှစ်လုပ်', labelEn: 'Preserving & Pastes' },
  { id: 'weaving', labelMy: 'ရက်ကန်း / လက်မှု', labelEn: 'Weaving & Crafts' },
  { id: 'sewing', labelMy: 'အပ်ချုပ် / ချုပ်လုပ်', labelEn: 'Sewing & Tailoring' },
];

export const TIME_OPTIONS = [
  { id: 'short', emoji: '🌅', labelMy: '၁–၂ နာရီ', labelEn: '1–2 hrs/day' },
  { id: 'half', emoji: '☀️', labelMy: 'တစ်ဝက်နေ့', labelEn: 'Half day' },
  { id: 'flexible', emoji: '✨', labelMy: 'အချိန်မရွေး', labelEn: 'Flexible' },
];

/**
 * Curated offline village product catalog.
 * Each idea maps to one or more resource & skill tags so any selection returns
 * 3 relevant, high-value-add home products in both Burmese and English.
 */
const VILLAGE_IDEA_BANK = [
  {
    id: 'peanut-brittle',
    resources: ['peanuts', 'coconut'],
    skills: ['cooking'],
    emoji: '🍬',
    nameMy: 'မြေပဲယို (အိမ်လုပ်)',
    nameEn: 'Homemade Peanut Brittle',
    unit: 'pack',
    suggestedPriceMmk: 5000,
    priceRangeMy: '၃,၅၀၀ – ၅,၀၀၀ ကျပ် / ထုပ်',
    priceRangeEn: '3,500 – 5,000 MMK / pack',
    prepTimeMy: '၁ နာရီခန့်',
    prepTimeEn: '~1 hour',
    whyItSellsMy: 'မြေပဲစိမ်းထက် တန်ဖိုးပိုတက်ပြီး လက်ဆောင်ပေး/သရေစာအဖြစ် မြို့ပေါ်မှာ အဝယ်လိုက်ပါတယ်။',
    whyItSellsEn: 'Earns higher margin than raw peanuts and sells well as a tea-time snack or gift.',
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
    packagingTipMy: 'အိတ်အကြည်သန့်သန့်ထဲထည့်ပြီး ပြုလုပ်ရက်စွဲလေး ရေးကပ်ပေးရင် ဝယ်သူပိုယုံကြည်ပါတယ်။',
    packagingTipEn: 'Use clear sealed pouches and label the made-on date to build buyer trust.',
  },
  {
    id: 'peanut-cookies',
    resources: ['peanuts'],
    skills: ['cooking'],
    emoji: '🍪',
    nameMy: 'မြေပဲမုန့်ကြွပ်',
    nameEn: 'Crunchy Peanut Cookies',
    unit: 'pack',
    suggestedPriceMmk: 4000,
    priceRangeMy: '၃,၀၀၀ – ၄,၅၀၀ ကျပ် / ထုပ်',
    priceRangeEn: '3,000 – 4,500 MMK / pack',
    prepTimeMy: '၁.၅ နာရီ',
    prepTimeEn: '~1.5 hours',
    whyItSellsMy: 'အကြာကြီးအထားခံပြီး လက်ဖက်ရည်တွဲစားဖို့ အိမ်တိုင်းဝယ်တတ်တဲ့ မုန့်ဖြစ်ပါတယ်။',
    whyItSellsEn: 'Stays crisp for days and is popular with families for morning tea.',
    stepsMy: [
      'လှော်ပြီးသားမြေပဲကို မညက်တညက်ထောင်းပြီး ဂျုံမှုန့်၊ ဆီအနည်းငယ်ဖြင့် ရောနယ်ပါ။',
      'အရွယ်တူ အလုံးပြားလေးများလုပ်၍ မီးအေးအေးဖြင့် ကျွတ်အောင်ဖုတ်/လှော်ပါ။',
      'လုံးဝအေးပြီးမှ လေလုံဘူး သို့မဟုတ် ဇစ်အိတ်ထဲ သပ်ရပ်စွာ ထည့်ပါ။',
    ],
    stepsEn: [
      'Crush roasted peanuts coarsely and mix with flour, sugar, and a touch of oil.',
      'Shape into even rounds and bake or pan-toast gently until golden and crisp.',
      'Cool completely before packing into airtight zip pouches or jars.',
    ],
    packagingTipMy: 'မုန့်မကျိုးအောင် အောက်ခံစက္ကူခွက် သို့မဟုတ် ဘူးအမာလေးနဲ့ ထုပ်ပိုးပါ။',
    packagingTipEn: 'Pack in a sturdy box or lined pouch so cookies stay unbroken during delivery.',
  },
  {
    id: 'peanut-butter',
    resources: ['peanuts'],
    skills: ['cooking', 'preserving'],
    emoji: '🥜',
    nameMy: 'အိမ်လုပ် မြေပဲထောပတ်',
    nameEn: 'Homemade Peanut Butter',
    unit: 'jar',
    suggestedPriceMmk: 5500,
    priceRangeMy: '၄,၅၀၀ – ၆,၀၀၀ ကျပ် / ဘူး',
    priceRangeEn: '4,500 – 6,000 MMK / jar',
    prepTimeMy: '၄၅ မိနစ်',
    prepTimeEn: '~45 mins',
    whyItSellsMy: 'ဓာတုဆေးမပါတဲ့ အိမ်လုပ်သန့်သန့်မို့ ကလေးရှိတဲ့မိသားစုတွေ ဈေးပေးဝယ်ကြပါတယ်။',
    whyItSellsEn: 'Preservative-free homemade spreads attract health-conscious town buyers.',
    stepsMy: [
      'မြေပဲလှော်ပြီးသားကို ဆားအနည်းငယ်၊ ပျားရည်/ထန်းလျက်အနည်းငယ်ထည့်၍ ညက်အောင်ကြိတ်ပါ။',
      'ဖန်ဘူးကို ရေနွေးဖြင့် ပြုတ်ဆေးပြီး လုံးဝခြောက်အောင် သုတ်ပါ။',
      'မြေပဲထောပတ်ထည့်ကာ အဖုံးလုံအောင်ပိတ်၍ အေးမြသောနေရာတွင် ထားပါ။',
    ],
    stepsEn: [
      'Blend warm roasted peanuts with a pinch of salt and honey/jaggery until creamy.',
      'Wash and air-dry clean glass jars completely before filling.',
      'Seal tightly and note “Keep cool & dry” on the jar.',
    ],
    packagingTipMy: 'ဖန်ဘူးအဖုံးပေါ်မှာ စက္ကူသန့်သန့်အုပ်ပြီး ကြိုးလေးချည်ပေးရင် လက်ဆောင်ပုံစံ လှပါတယ်။',
    packagingTipEn: 'A clean paper lid wrap with twine gives jars a neat artisanal look.',
  },
  {
    id: 'sesame-brittle',
    resources: ['sesame', 'coconut'],
    skills: ['cooking'],
    emoji: '🌾',
    nameMy: 'နှမ်းယို / နှမ်းပျစ်',
    nameEn: 'Toasted Sesame Jaggery Brittle',
    unit: 'pack',
    suggestedPriceMmk: 3500,
    priceRangeMy: '၂,၅၀၀ – ၄,၀၀၀ ကျပ် / ထုပ်',
    priceRangeEn: '2,500 – 4,000 MMK / pack',
    prepTimeMy: '၄၅ မိနစ်',
    prepTimeEn: '~45 mins',
    whyItSellsMy: 'အရင်းနည်းပြီး မွှေးကြိုင်တာကြောင့် ရွာတွင်းရော မြို့နယ်ဈေးကွက်မှာပါ ရောင်းသွက်ပါတယ်။',
    whyItSellsEn: 'Low ingredient cost with strong repeat demand as a traditional Burmese sweet.',
    stepsMy: [
      'နှမ်းကို သန့်စင်အောင်ဆေး၊ နေလှန်းပြီး မွှေးအောင်လှော်ပါ။',
      'ထန်းလျက်ရည်ပျစ်အောင်ကျိုပြီး နှမ်းရောမွှေကာ ပါးပါးဖြန့်ဖြတ်ပါ။',
      'အေးသွားမှ လေလုံအိတ်ငယ်များဖြင့် ခွဲထုပ်ပါ။',
    ],
    stepsEn: [
      'Rinse, sun-dry, and dry-toast sesame seeds until golden and fragrant.',
      'Fold into thick jaggery syrup, roll thin on a clean tray, and slice neatly.',
      'Pack into moisture-proof pouches once fully cooled.',
    ],
    packagingTipMy: 'နှမ်းယိုမပျော့အောင် အိတ်ကို လေမဝင်အောင် သေချာပိတ်ပါ။',
    packagingTipEn: 'Seal tightly right after cooling so humidity does not soften the brittle.',
  },
  {
    id: 'roasted-sesame-salt',
    resources: ['sesame', 'chilies'],
    skills: ['preserving', 'cooking'],
    emoji: '🫙',
    nameMy: 'နှမ်းထောင်းမွှေး (ထမင်းစားမြိန်)',
    nameEn: 'Fragrant Roasted Sesame Topping',
    unit: 'jar',
    suggestedPriceMmk: 3000,
    priceRangeMy: '၂,၅၀၀ – ၃,၅၀၀ ကျပ် / ဘူး',
    priceRangeEn: '2,500 – 3,500 MMK / jar',
    prepTimeMy: '၃၀ မိနစ်',
    prepTimeEn: '~30 mins',
    whyItSellsMy: 'အချိန်တိုအတွင်း လုပ်နိုင်ပြီး ရုံးသမား/ကျောင်းသားတွေ အမြဲဝယ်စားတဲ့ ထမင်းမြိန်ဖြစ်ပါတယ်။',
    whyItSellsEn: 'Fast to make with low fuel use; popular ready-to-eat rice topping.',
    stepsMy: [
      'နှမ်း၊ ကြက်သွန်ဖြူနှင့် ငရုတ်သီးအနည်းငယ်ကို သီးခြားစီ မွှေးအောင်လှော်ပါ။',
      'ဆားအနည်းငယ်ထည့်ပြီး မညက်တညက် ထောင်း/ရောမွှေပါ။',
      'ခြောက်သွေ့သန့်ရှင်းသော ဘူးငယ်များတွင် ထည့်ပိတ်ပါ။',
    ],
    stepsEn: [
      'Dry-roast sesame, garlic slices, and mild chili separately until aromatic.',
      'Pound coarsely with salt to keep a pleasant crunchy texture.',
      'Fill clean dry jars and seal tightly.',
    ],
    packagingTipMy: 'အစပ် / အချို ရွေးနိုင်ကြောင်း စာလေးတပ်ပေးရင် ဝယ်သူပိုများပါတယ်။',
    packagingTipEn: 'Offer “Mild” and “Spicy” labels so buyers can pick their preference.',
  },
  {
    id: 'balachaung-chili',
    resources: ['chilies'],
    skills: ['preserving', 'cooking'],
    emoji: '🌶️',
    nameMy: 'ငရုတ်သီးကြော် / ဘာလချောင်ကြော်',
    nameEn: 'Crispy Homemade Chili Crunch',
    unit: 'jar',
    suggestedPriceMmk: 4500,
    priceRangeMy: '၃,၅၀၀ – ၅,၅၀၀ ကျပ် / ဘူး',
    priceRangeEn: '3,500 – 5,500 MMK / jar',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    whyItSellsMy: 'အွန်လိုင်း Viber/FB မှာ အရောင်းရဆုံး အိမ်လုပ်စားသောက်ကုန်ဖြစ်ပြီး ရက်ရှည်ခံပါတယ်။',
    whyItSellsEn: 'One of the highest-demand Myanmar home-made condiments with long shelf life.',
    stepsMy: [
      'ကြက်သွန်နီ၊ ကြက်သွန်ဖြူကို ပါးပါးလှီးပြီး ရွှေအိုရောင်ရအောင် ကြွပ်ကြွပ်ကြော်၍ ဆီစစ်ပါ။',
      'ငရုတ်သီးခွဲခြမ်းနှင့် ဟင်းခတ်အမွှေးအကြိုင်များကို မီးအေးအေးဖြင့် ရောကြော်ပါ။',
      'လုံးဝအေးမှ ဘူးသန့်သန့်ထဲထည့်ပြီး ဆီမဖိတ်အောင် အဖုံးလုံအောင်ပိတ်ပါ။',
    ],
    stepsEn: [
      'Slice shallots and garlic thinly, fry golden-crisp, and drain excess oil well.',
      'Gently toast chili flakes and seasonings, then toss together off the heat.',
      'Cool completely and pack into leak-proof clean jars.',
    ],
    packagingTipMy: 'ဆီစစ်သေချာစစ်ထားရင် ပို့ဆောင်ချိန်မှာ ဘူးမပေဘဲ ကြာရှည်ကြွပ်နေပါမယ်။',
    packagingTipEn: 'Drain oil thoroughly so jars stay clean during transport and stay crunchy longer.',
  },
  {
    id: 'fermented-pickles',
    resources: ['vegetables', 'chilies'],
    skills: ['preserving'],
    emoji: '🥬',
    nameMy: 'အိမ်လုပ် မုန်ညင်းချဉ် / ဟင်းသီးဟင်းရွက်ချဉ်',
    nameEn: 'Clean Homemade Vegetable Pickles',
    unit: 'pack',
    suggestedPriceMmk: 2500,
    priceRangeMy: '၂,၀၀၀ – ၃,၀၀၀ ကျပ် / ထုပ်',
    priceRangeEn: '2,000 – 3,000 MMK / pack',
    prepTimeMy: '၁ နာရီ (ပြင်ဆင်ချိန်)',
    prepTimeEn: '~1 hr active prep',
    whyItSellsMy: 'ပိုလျှံတဲ့ ရာသီပေါ်ဟင်းရွက်တွေ မပုပ်မသိုးဘဲ ဈေးပိုရအောင် ပြောင်းလဲရောင်းနိုင်ပါတယ်။',
    whyItSellsEn: 'Prevents surplus garden produce from spoiling and doubles local selling value.',
    stepsMy: [
      'လတ်ဆတ်သော ဟင်းရွက်ကို ရေသန့်ဖြင့် အထပ်ထပ်ဆေးပြီး နေပူအနည်းငယ်လှန်းပါ။',
      'ဆားသန့်သန့်နှင့် ထမင်းရည်အနည်းငယ်ဖြင့် သန့်ရှင်းသောအိုးတွင် စိမ်ပါ။',
      'ချဉ်ရသာကိုက်ချိန်တွင် ဇစ်အိတ် ၂ ထပ် သို့မဟုတ် ဘူးလုံလုံဖြင့် ထုပ်ပိုးပါ။',
    ],
    stepsEn: [
      'Wash fresh greens thoroughly in clean water and wilt lightly in the sun.',
      'Rub with clean salt and ferment in a spotless covered container.',
      'Pack into double-sealed leak-proof pouches or jars once tangy.',
    ],
    packagingTipMy: 'အရည်မယိုအောင် အိတ် ၂ ထပ်ထည့်ပြီး "ရေခဲသေတ္တာ/အေးမြရာတွင်ထားပါ" ဟု ဖော်ပြပါ။',
    packagingTipEn: 'Double-bag to prevent leaks and add a short storage tip for buyers.',
  },
  {
    id: 'sun-dried-veggie-snacks',
    resources: ['vegetables', 'coconut'],
    skills: ['cooking', 'preserving'],
    emoji: '🍌',
    nameMy: 'ငှက်ပျောကြော် / ရာသီပေါ်အသီးကြွပ်ကြော်',
    nameEn: 'Crispy Sun-Dried Fruit / Veggie Chips',
    unit: 'pack',
    suggestedPriceMmk: 3000,
    priceRangeMy: '၂,၅၀၀ – ၃,၅၀၀ ကျပ် / ထုပ်',
    priceRangeEn: '2,500 – 3,500 MMK / pack',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    whyItSellsMy: 'ရာသီပေါ်အသီးအနှံ ပေါချိန်မှာ တန်ဖိုးမြှင့်မုန့်အဖြစ် ပြောင်းရောင်းနိုင်ပါတယ်။',
    whyItSellsEn: 'Turns abundant seasonal produce into an easy-to-ship crispy snack.',
    stepsMy: [
      'အသီးအနှံကို အပါးညီညီလှီးပြီး ဆားရည်အနည်းငယ် စိမ်ဆေးပါ။',
      'ရေစစ်ပြီး ဆီသန့်သန့်ဖြင့် ကြွပ်ရွအောင်ကြော်ကာ ဆီစုပ်စက္ကူခံပါ။',
      'အေးသွားမှ လေလုံအိတ်ဖြင့် ချက်ချင်းထုပ်ပိုးပါ။',
    ],
    stepsEn: [
      'Slice fruit or vegetables evenly thin and rinse lightly in salted water.',
      'Drain dry, fry in clean oil until crisp, and blot on clean paper.',
      'Seal promptly in airtight bags once cool to preserve crunch.',
    ],
    packagingTipMy: 'ဆီမနံအောင် ဆီသန့်သုံးကြောင်း ကြော်ငြာစာထဲ ထည့်ရေးပေးပါ။',
    packagingTipEn: 'Highlight “Fresh clean oil, no artificial coloring” in your post.',
  },
  {
    id: 'bamboo-table-mats',
    resources: ['bamboo'],
    skills: ['weaving'],
    emoji: '🧺',
    nameMy: 'ဝါးနှီး ထမင်းစားပွဲခင်း / ခွက်အောက်ခံအစုံ',
    nameEn: 'Woven Bamboo Table Mats & Coasters',
    unit: 'piece',
    suggestedPriceMmk: 6000,
    priceRangeMy: '၄,၅၀၀ – ၇,၅၀၀ ကျပ် / အစုံ',
    priceRangeEn: '4,500 – 7,500 MMK / set',
    prepTimeMy: '၂ နာရီ',
    prepTimeEn: '~2 hours',
    whyItSellsMy: 'ဝါးကုန်ကြမ်းထက် အဆများစွာ အမြတ်ပိုရပြီး မြို့ပေါ်ကော်ဖီဆိုင်/အိမ်အလှဆင်သူတွေ ကြိုက်ပါတယ်။',
    whyItSellsEn: 'Urban cafes and home-decor buyers pay far more for finished woven sets than raw bamboo.',
    stepsMy: [
      'ဝါးနှီးများကို အထူအပါးညီအောင် ဖြာပြီး မှိုမတက်အောင် နေလှန်းပါ။',
      'ခွက်အောက်ခံ ၄ ခု (သို့) စားပွဲခင်းအရွယ်တူ ယက်လုပ်ပြီး အနားသတ်သေချာချုပ်ပါ။',
      'ဝါးစူးမပါအောင် ချောမွေ့စွာစစ်ဆေးပြီး ကြိုးသန့်သန့်ဖြင့် အစုံလိုက်စည်းပါ။',
    ],
    stepsEn: [
      'Split bamboo strips evenly and sun-dry thoroughly to prevent mold.',
      'Weave neat matching coaster sets or placemats with tightly bound edges.',
      'Trim loose splinters smooth and tie sets with natural twine.',
    ],
    packagingTipMy: 'နေရောင်ခြည်အောက်မှာ ခွက်လေးတင်ပြီး ဓာတ်ပုံရိုက်ပြရင် ဝယ်ချင်စိတ်ပိုဖြစ်စေပါတယ်။',
    packagingTipEn: 'Photograph the mat in natural daylight with a teacup on top to show size and use.',
  },
  {
    id: 'bamboo-storage-basket',
    resources: ['bamboo'],
    skills: ['weaving'],
    emoji: '🎁',
    nameMy: 'ဝါးလက်ဆောင်ခြင်း / အိမ်သုံးခြင်းတောင်း',
    nameEn: 'Handwoven Bamboo Gift & Storage Basket',
    unit: 'piece',
    suggestedPriceMmk: 8000,
    priceRangeMy: '၆,၀၀၀ – ၁၀,၀၀၀ ကျပ် / လုံး',
    priceRangeEn: '6,000 – 10,000 MMK / piece',
    prepTimeMy: '၂–၃ နာရီ',
    prepTimeEn: '2–3 hours',
    whyItSellsMy: 'ပလတ်စတစ်အစားထိုး သဘာဝလက်ဆောင်ခြင်းတွေဟာ ပွဲတော်ရာသီတိုင်း အဝယ်လိုက်ပါတယ်။',
    whyItSellsEn: 'Eco-friendly baskets sell well year-round for gifts, kitchen storage, and festivals.',
    stepsMy: [
      'ခြောက်သွေ့သန့်ရှင်းသော ဝါး/ကြိမ်နှီးဖြင့် အခြေခိုင်အောင် ယက်လုပ်ပါ။',
      'လက်ကိုင်ကွင်းနှင့် အနားသတ်ကို မပြေအောင် သေချာချည်နှောင်ပါ။',
      'ဖုန်ခါသန့်စင်ပြီး ခြောက်သွေ့သောနေရာတွင် သိမ်းဆည်းပါ။',
    ],
    stepsEn: [
      'Weave a sturdy flat base using well-dried bamboo or rattan strips.',
      'Reinforce the rim and handles tightly so it carries everyday items safely.',
      'Brush clean and keep dry before handover.',
    ],
    packagingTipMy: 'ခြင်းအရွယ်အစားကို လက်မ (သို့) လက်တစ်ထွာနဲ့ နှိုင်းယှဉ်ပြောပြပေးပါ။',
    packagingTipEn: 'Include simple size measurements so buyers know what fits inside.',
  },
  {
    id: 'cotton-tote-pouch',
    resources: ['cotton'],
    skills: ['sewing', 'weaving'],
    emoji: '👜',
    nameMy: 'ချည်ထည် ဈေးခြင်းအိတ် / ပိုက်ဆံအိတ်ငယ်',
    nameEn: 'Handmade Cotton Tote & Zip Pouch',
    unit: 'piece',
    suggestedPriceMmk: 6500,
    priceRangeMy: '၅,၀၀၀ – ၈,၀၀၀ ကျပ် / အိတ်',
    priceRangeEn: '5,000 – 8,000 MMK / piece',
    prepTimeMy: '၁.၅ နာရီ',
    prepTimeEn: '~1.5 hours',
    whyItSellsMy: 'အထည်စလေးတွေကိုပါ အသုံးချနိုင်ပြီး နေ့စဉ်သုံးအိတ်အဖြစ် လူငယ်နဲ့ အမျိုးသမီးတွေ အကြိုက်တွေ့ပါတယ်။',
    whyItSellsEn: 'Upcycles local woven cloth into practical everyday bags with strong visual appeal.',
    stepsMy: [
      'ချည်ထည်ကို အရွယ်တူဖြတ်ပြီး အတွင်းခံအထည်ပါးလေး တွဲချုပ်ပါ။',
      'လက်ကိုင်ကြိုးကို ခိုင်ခံ့အောင် နှစ်ထပ်ချုပ်ပြီး ချည်စများ သပ်ရပ်အောင်ညှပ်ပါ။',
      'မီးပူတိုက် သပ်ရပ်အောင်ခေါက်၍ နေရောင်တွင် ဓာတ်ပုံရိုက်ပါ။',
    ],
    stepsEn: [
      'Cut woven cotton panels cleanly and stitch a simple inner lining for strength.',
      'Double-stitch straps and trim all loose threads neatly.',
      'Press flat and fold neatly for clear photography and delivery.',
    ],
    packagingTipMy: 'အိတ်ထဲ ဖုန်း/စာအုပ်ထည့်ပြထားတဲ့ပုံ ၁ ပုံရိုက်ရင် အရွယ်အစားတန်းသိစေပါတယ်။',
    packagingTipEn: 'Show a phone or notebook beside the bag so buyers immediately see its capacity.',
  },
  {
    id: 'cotton-scarf-wrap',
    resources: ['cotton'],
    skills: ['weaving', 'sewing'],
    emoji: '🧣',
    nameMy: 'ရက်ကန်းချည်ပဝါ / အိမ်သုံးလက်သုတ်ပဝါအစုံ',
    nameEn: 'Handloom Cotton Scarf or Kitchen Towel Set',
    unit: 'piece',
    suggestedPriceMmk: 7500,
    priceRangeMy: '၆,၀၀၀ – ၉,၅၀၀ ကျပ် / ထည်',
    priceRangeEn: '6,000 – 9,500 MMK / piece',
    prepTimeMy: '၂ နာရီ',
    prepTimeEn: '~2 hours',
    whyItSellsMy: 'မြန်မာ့ချည်ထည်စစ်စစ်ဟာ အသားအေးပြီး လက်ဆောင်ပေးဖို့ ဈေးကောင်းရပါတယ်။',
    whyItSellsEn: 'Breathable handloom cotton sells well as gifts and everyday household essentials.',
    stepsMy: [
      'ချည်ထည်အနားသတ်များ မဖွာအောင် သေချာလိပ်ချုပ်ပါ။',
      'အရောင်မကျွတ်ကြောင်း စစ်ဆေးပြီး သပ်ရပ်စွာ ခေါက်ပါ။',
      'အထည်သားအနီးကပ်ပုံ ရိုက်၍ အလျားအနံဖော်ပြပါ။',
    ],
    stepsEn: [
      'Finish hems cleanly or knot fringe evenly so edges never fray.',
      'Fold neatly and note simple cold-water wash care.',
      'Take one close-up daylight photo showing the natural woven texture.',
    ],
    packagingTipMy: '၂ ထည်တွဲ / ၃ ထည်တွဲ အစုံလိုက်ရောင်းရင် ပို့ခသက်သာပြီး ဝယ်သူပိုကြိုက်ပါတယ်။',
    packagingTipEn: 'Bundling 2 or 3 matching pieces increases order size and lowers shipping cost.',
  },
  {
    id: 'coconut-jaggery-candy',
    resources: ['coconut'],
    skills: ['cooking', 'preserving'],
    emoji: '🥥',
    nameMy: 'အုန်းယို / ထန်းလျက်အုန်းသီးလုံး',
    nameEn: 'Traditional Coconut Jaggery Bites',
    unit: 'pack',
    suggestedPriceMmk: 3500,
    priceRangeMy: '၂,၅၀၀ – ၄,၀၀၀ ကျပ် / ထုပ်',
    priceRangeEn: '2,500 – 4,000 MMK / pack',
    prepTimeMy: '၁ နာရီ',
    prepTimeEn: '~1 hour',
    whyItSellsMy: 'အုန်းသီးနဲ့ထန်းလျက် ၂ မျိုးတည်းနဲ့ လူကြိုက်များတဲ့ မြန်မာ့ရိုးရာမုန့် ဖန်တီးနိုင်ပါတယ်။',
    whyItSellsEn: 'Uses just two local village ingredients to create a beloved Myanmar sweet.',
    stepsMy: [
      'အုန်းသီးခြစ်ပြီး ထန်းလျက်ရည်ပျစ်အောင်ကျိုထားတဲ့ထဲ ထည့်မွှေပါ။',
      'မီးအေးအေးဖြင့် ရေခန်းအောင်မွှေပြီး အရွယ်တူ အလုံးလေးများ လုံးပါ။',
      'အေးသွားမှ သန့်ရှင်းသော ဘူး သို့မဟုတ် အိတ်ဖြင့် ထုပ်ပိုးပါ။',
    ],
    stepsEn: [
      'Simmer freshly grated coconut into thick melted jaggery over gentle heat.',
      'Stir until dry enough to hold shape, then roll into uniform bite-sized pieces.',
      'Cool completely and pack cleanly into sealed boxes or pouches.',
    ],
    packagingTipMy: 'တစ်ထုပ်မှာ ဘယ်နှလုံးပါကြောင်း ရေးပေးရင် ဝယ်သူဆုံးဖြတ်ရလွယ်ပါတယ်။',
    packagingTipEn: 'State exact piece count per pack (e.g., 12 pieces) so pricing feels transparent.',
  },
];

/**
 * Deterministic Offline Matcher:
 * Scores every curated village idea against the seller's tapped resources & skills
 * (plus any custom keywords) and returns the top 3 distinct bilingual ideas.
 */
export function getOfflineDiscoverIdeas({ resources = [], skills = [], customNote = '' }) {
  const noteLower = (customNote || '').toLowerCase();

  // Expand grouped resource IDs (e.g., 'peanuts-sesame') into underlying item tags
  const expandedTags = resources.flatMap((resId) => {
    const found = LOCAL_RESOURCES.find((r) => r.id === resId);
    return found?.tags ? found.tags : [resId];
  });

  const scored = VILLAGE_IDEA_BANK.map((idea) => {
    let score = 0;

    // Resource matches carry highest weight so ideas match what she actually has at home
    for (const res of expandedTags) {
      if (idea.resources.includes(res)) score += 5;
    }

    // Skill matches align the product with what she can already make confidently
    for (const sk of skills) {
      if (idea.skills.includes(sk)) score += 3;
    }

    // Light keyword boost if she spoke/typed a Burmese or English hint
    if (noteLower) {
      const hay = `${idea.nameMy} ${idea.nameEn} ${idea.whyItSellsMy}`.toLowerCase();
      if (hay.includes(noteLower)) score += 4;
    }

    return { idea, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Guarantee 3 distinct ideas even if user only entered a custom voice note
  return scored.slice(0, 3).map(({ idea }) => idea);
}
