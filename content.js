/* AVIO landing page - ALL editable content lives in this file.
   Anything marked TODO is a placeholder waiting for Hany's real data.
   Prices below come from the AVIO OS catalog and are NOT confirmed for public use yet (priceConfirmed:false). */
window.AVIO_CONTENT = {
  /* ---- connection to AVIO OS (Apps Script web app). Use the DEV endpoint until Hany approves going live. ---- */
  backend: {
    endpoint: 'https://avio-os-v2.avioevent12.workers.dev/api/intake',
    key: 'avl_d2025d8babba0dc94123c39f', /* AVIO OS v2 > الإعدادات > صفحات الاستقبال: «اللاندنج — avioos.github.io». Public by design, rate-limited, can be revoked there. */
    pageName: 'اللاندنج — avioos.github.io',
    deferReceipt: true /* true = booking defers the receipt and it uploads in its own background call. Flip when the DEV deployment accepts defer_receipt. */
  },
  whatsapp: '201041232303', /* AVIO business WhatsApp in international format, e.g. 20xxxxxxxxxx. Empty = click-to-chat button hidden. */
  vodafone: ['01041232303', '01042423793'],
  /* post-payment WhatsApp handoff: one config value. numbers = company WhatsApp numbers (confirmed by Hany). */
  handoff: { numbers: ['01041232303', '01042423793'], autoSeconds: 3 },
  paymentOpen: true,         /* the pay-now option shows only for packages with priceConfirmed:true */
  depositMinPct: 30, depositStdPct: 50, /* from Hany's booking policy */
  brand: { name: 'AVIO Events', tag: 'More Than Just An Event.', line: 'مش بنجهز مناسبة.. بنصنع إحساس.' },
  seo: { title: 'AVIO | افيو · تجهيز خطوبة في كافيه أو شقة أو مكان مفتوح | المنصورة والدقهلية',
         desc: 'من AVIO | افيو: بنجهز خطوبتك في كافيه أو شقة أو مكان مفتوح، في المنصورة والدقهلية. الباقات من 4,999 ج.م. احجزي باقتك أونلاين.' },
  hero: {
    eyebrow: 'تجهيز خطوبات · المنصورة والدقهلية',
    h1: 'خطوبتك مش لازم تكون في قاعة',
    h1b: 'عشان تبقى الليلة اللي متتنسيش.',
    sub: 'كافيه، شقة، أو مكان مفتوح. بناخد المكان اللي اختارتيه ونحوّله لتجهيز خطوبة بتفاصيل شبهك.',
    cta1: 'احجزي باقتك الآن', cta2: 'شوفي الباقات',
    media: { type: 'image', name: 'cover-1', widths: [960], priority: true, sizes: '100vw', ratio: '1152/1366', alt: 'تجهيز خطوبة في قاعة ببيت زهور أبيض وكوشة وستائر - من شغل AVIO', publish: true } /* الغلاف اللي اختاره Hany (بيت الزهور) - ١١٥٢×١٣٦٦، مش بيتكبّر أكتر من كده */
  },
  /* الاتجاه ب: حكاية على فصلين. كل فصل شاشة كاملة، والنص هو اللي بيتحرك. */
  story: {
    items: [
      { no: 'ACT I — THE ROOM', h: ['أول ما تدخلي،', 'المكان يكون اتغيّر.'],
        p: 'قماش، إضاءة، وحروف باسمكم. نفس المكان، بس بإحساس تاني خالص.',
        slot: 'صورة من شغل AVIO',
        media: { type: 'image', name: 'home-1', widths: [480,519], ratio: '519/762', sizes: '(min-width:760px) 50vw, 90vw', alt: 'تجهيز خطوبة في شقة: ستائر بيضاء وورد أحمر ومراية', publish: true } },
      { no: 'ACT II — THE DETAIL', h: ['كل تفصيلة', 'ليها مكان.'],
        p: 'الكرسي، الحروف، حبل اللمبات، ومكان الكوشة — كله بيتظبط على مساحتك.',
        slot: 'صورة من شغل AVIO',
        media: { type: 'image', name: 'cafe-2', widths: [480,960], ratio: '1/1', sizes: '(min-width:760px) 50vw, 90vw', alt: 'ثلاث لقطات لنفس التجهيز الأبيض في الكافيه', publish: true } }
    ]
  },
  problem: {
    h2: 'المكان مش هو اللي بيحدد جمال خطوبتك… التفاصيل هي اللي بتصنع الفرق.',
    points: ['مش محتاجة قاعة كبيرة.', 'المساحة الصغيرة مش عائق.', 'الكافيه أو الشقة ممكن يتحولوا لمساحة احتفالية أنيقة.', 'الإضاءة والقماش والحروف هي اللي بتغيّر شكل المكان.']
  },
  /* Media manifest. Every item has publish:false until Hany says the page is ready. ?preview=1 shows them for review only.
     To replace a photo: drop new files named <name>-480.webp, <name>-960.webp, <name>-960.jpg in assets/gallery/ (or change name). */
  gallery: {
    h2: 'شغل AVIO',
    note: 'لمحة من شغل AVIO.',
    /* التابات بالمكان، بالترتيب اللي Hany حدده: كافيه / شقة / روف / أوت دور / قاعة.
       أي تاب مفيهوش صور ظاهرة بيتخفي لوحده، ولو مفيش ولا تاب ظاهر القسم كله بيتخفي.
       الصور بتظهر لما publish تبقى true (أو ?preview=1 للمعاينة بس). */
    tabs: [
 { id: 'cafe', label: 'كافيه', items: [
   { type: 'image', name: 'cafe-2', widths: [480,960], ratio: '1/1', publish: true, sizes: '(min-width:760px) 33vw, 70vw',
     alt: 'ثلاث لقطات لنفس التجهيز الأبيض في الكافيه' },
   { type: 'image', name: 'cafe-1', widths: [480,960], ratio: '960/1080', publish: true, sizes: '(min-width:760px) 33vw, 70vw',
     alt: 'تجهيز خطوبة في كافيه: ستائر بيضاء وفوانيس ورقية وكراسي دهبي وشمعدانات' }
 ] },
 { id: 'home', label: 'شقة', items: [
   { type: 'image', name: 'home-2', widths: [480,960], ratio: '1152/1366', publish: true, sizes: '(min-width:760px) 33vw, 70vw',
     alt: 'تجهيز خطوبة في شقة: ستائر بيضاء وأشجار ورد وكراسي دهبي وأرضية رخام ونيون بالاسم' },
   { type: 'image', name: 'home-1', widths: [480,519], ratio: '519/762', publish: true, sizes: '(min-width:760px) 33vw, 70vw',
     alt: 'تجهيز خطوبة في شقة: ستائر بيضاء وورد أحمر ومراية' }
 ] },
 { id: 'roof', label: 'روف', items: [
   /* الكوشة الزيتي (monogram AD) - ملفاتها محفوظة باسم outdoor-2-* على السيرفر */
   { type: 'image', name: 'outdoor-2', widths: [480,960], ratio: '1086/1448', publish: true, sizes: '(min-width:760px) 33vw, 70vw',
     alt: 'تجهيز خطوبة على الروف: ستائر زيتي وحروف دهبي وفوانيس ورقية تحت السما' }
 ] },
 { id: 'outdoor', label: 'أوت دور', items: [
   { type: 'image', name: 'outdoor-1', widths: [480,600], ratio: '3/4', publish: true, sizes: '(min-width:760px) 33vw, 70vw',
     alt: 'تجهيز خطوبة أوت دور: ستائر حمراء مخملية وحروف دهبي على عشب' },
   { type: 'image', name: 'outdoor-3', widths: [480,928], ratio: '928/830', publish: true, sizes: '(min-width:760px) 33vw, 70vw',
     alt: 'تجهيز خطوبة أوت دور: ممر عشب وكراسي دهبي وستائر بيضاء وفوانيس' }
 ] },
 { id: 'hall', label: 'قاعة', items: [
   { type: 'image', name: 'hall-1', widths: [480,901], ratio: '901/1600', publish: true, sizes: '(min-width:760px) 33vw, 70vw',
     alt: 'تجهيز خطوبة في قاعة: خلفية مخمل حمراء وحروف دهبي وورد أبيض' }
 ] }
 ],
 /* صور محفوظة مش على الصفحة: محتاجة إذن أو نسخة نضيفة */
    hold: [
      { type: 'video', name: 'reel-promo', ratio: '9/16', alt: 'فيديو تجهيز خطوبة بشجر زهور أبيض', publish: false,
        flag: 'HOLD: burned-in promo text. Use only if Hany sends a clean cut.' },
      { type: 'image', name: 'client-sign', ratio: '3/4', alt: 'لوحة ترحيب في خطوبة', publish: false,
        flag: 'HOLD: shows a real client name and date (Hisham & Nouran, 10-2026). Needs the clients OK or a cropped version.' }
    ],
    emptyText: 'مكان صورة حقيقية من شغل AVIO'
  },
  /* ---- العرض الحالي + العداد (offer bar) ----
     mode: 'daily' = نافذة عرض يومية بتقفل الساعة resetHour بتوقيت tz (أفريقيا/القاهرة) وتتجدد كل يوم.
                     'fixed' = تاريخ نهاية ثابت في endsAt.
                     'visitor' = visitorMinutes من أول فتح للزائر.
                     'placeholder' = مفيش موعد لسه (للمعاينة بس — لا تنشر).
     الشرط قبل النشر (من main): يا إما تاريخ نهاية حقيقي وبيختفي بعد انتهائه، يا إما يفضل
     مكتوب صريح إنه عرض بيتجدد يوميًا — ممنوع أي إيحاء إن السعر هيضيع الليلة. */
  offerBar: {
    enabled: true,
    mode: 'daily',
    resetHour: 0,
    tz: 'Africa/Cairo',
    endsAt: '',
    visitorMinutes: 60,
    headline: 'العرض الحالي',
    note: 'بيتجدد يوميًا',
    cta: 'احجزي الآن'
  },
  offer: {
    h2: 'باقتك الأولى', packageId: 'essential',
    suitable: 'كافيه · بيت أو شقة · مكان مفتوح',   /* TODO confirm */
    extras: 'النقل بيتحسب لوحده برا سعر الباقة حسب مكان المناسبة.', /* from Hany's policy: transport is a separate line */
    conditions: 'الحجز بيتأكد بعد ما فريق AVIO يراجع التحويل. العربون من ٣٠٪ وبشكل قياسي ٥٠٪، والباقي قبل المناسبة بيومين على الأقل.',
    cta: 'احجزي الباقة دي'
  },
  /* Package names and contents are from the AVIO OS catalog. priceConfirmed:false = Hany has not approved public use. */
  catalog: { endpoint: 'https://avio-os-v2.avioevent12.workers.dev/api/public/packages', timeoutMs: 2500 },
  /* Package names, prices and item lists mirror AVIO OS (public packages endpoint).
     These are the fallback the page shows when the live call fails or is slow. */
  packages: [
    { id: 'essential', name: 'Essential', ar: 'الباقة الأساسية', price: 4999, priceConfirmed: true, was: 5449,
      features: ['كوشة مفرد مع الشازلونج', '٢٠ × 4G Modern chair', 'Couple CNC letters', 'Light rope 25m', 'Backdrop light net'],
      image: null, diff: 'نقطة البداية: كل الأساسيات لخطوبة أنيقة.' },
    { id: 'signature', name: 'Signature', ar: 'الباقة المتوسطة', price: 6650, priceConfirmed: true, was: 7666,
      features: ['Full kosha (2 chaises + frame)', '٣٠ × 4G Modern chair', 'Congrats board 50x60 (printed, framed)', 'Couple CNC letters', 'Grass 2x2m piece', 'Light rope 25m', 'Backdrop light net'],
      image: null, diff: 'كوشة كاملة وعدد كراسي أكبر ولوحة تهنئة وعشب.' },
    { id: 'grand', name: 'Grand', ar: 'الباقة الكبرى', price: 8500, priceConfirmed: true, was: 9984,
      features: ['Full kosha (2 chaises + frame)', '٥٠ × 4G Modern chair', 'Light rope 25m', 'Backdrop light net', 'Grass 2x2m piece', 'Sides pack (butterfly sides and curtains, 2 sides x 5m)', 'Mini sound (2 big speakers)', 'Couple CNC letters'],
      image: null, diff: 'أكبر عدد كراسي وستائر جانبية وساوند صغير.' },
    { id: 'openair', name: 'AVIO OPEN AIR', ar: '', price: 13700, priceConfirmed: true,
      features: ['Full kosha (2 chaises + frame)', 'Full DJ', '٢ × Sides pack (butterfly sides and curtains, 2 sides x 5m)', '٢ × Light rope 25m', '٦ × Grass 2x2m piece', 'Backdrop light net', '٥٠ × 4G Modern chair', '٩ × Stage tile 70x70', 'Couple CNC letters', '٥٠ × Standard chair'],
      image: null, diff: 'الباقة الكبيرة للأماكن المفتوحة.' },
  ],
  addons: [
    { id: 'dj', name: 'دي جي كامل', price: 1900, priceConfirmed: true },  /* catalog: DJ as add-on 1,900 */
    /* mini sound: two large speakers - Hany's own price list, sell 800 (cost 700) */
    { id: 'mini', name: 'دي جي ميني سوند — سماعتين كبار، صوت نقي يغطي المكان', price: 800, priceConfirmed: true }
  ],
  why: [
    ['تصميم شخصي', 'كل تجهيز بيتصمم على ذوقك ومكانك.'],
    ['اهتمام بالتفاصيل', 'من الإضاءة للحروف للكراسي، التفاصيل بتتظبط قبل اليوم.'],
    ['حلول لأي مكان', 'كافيه، شقة، أو شارع. بنظبط التجهيز على المساحة.'],
    ['شكل متناسق', 'ألوان وعناصر متناسقة تطلع حلوة في الصور والفيديو.'],
    ['حجز واضح', 'تعرفي إيه اللي في الباقة وإمتى الحجز بيتأكد.'],
    ['تواصل محترم', 'فريق بيرد عليكي ويتابع معاكي لحد يوم المناسبة.']
  ],
  steps: [
    ['اختاري الباقة المناسبة', 'قارني الباقات واختاري اللي تناسبك.'],
    ['ابعتي بيانات المناسبة والمكان', 'التاريخ والمكان وعدد الضيوف.'],
    ['اختاري طريقة تأكيد الحجز', 'نتواصل معاكي الأول، أو تحجزي وتدفعي العربون.'],
    ['نتواصل معاكي لتأكيد التفاصيل', 'الحجز بيتأكد بعد مراجعة فريق AVIO للتحويل.']
  ],
  upgrade: { h2: 'قارني الباقات وطوري باقتك', sub: 'الترقية مش إلزامية. الفرق بين الباقات واضح قدامك.', pick: 'اختاري الباقة', up: 'طوري باقتك', addon: 'أضيفي خدمات إضافية' },
  faq: [
    ['هل AVIO بتجهز الخطوبة في الكافيهات؟', 'أيوه. الكافيه من أكتر الأماكن اللي بنجهزها.'],
    ['هل ممكن تجهيز شقة أو مساحة صغيرة؟', 'أيوه. بنظبط التجهيز على حجم المساحة المتاحة.'],
    ['هل بتقدموا تجهيزات في الشارع؟', 'أيوه، في مناسبات الشارع والأماكن المفتوحة. اكتبي لنا المكان وهنتأكد من التفاصيل.'],
    ['هل يمكن تعديل الباقة؟', 'أيوه. تقدري تطوري الباقة أو تضيفي خدمات قبل الدفع النهائي. التعديل متاح لحد ٧ أيام قبل المناسبة.'], /* policy: Mod_Cutoff_Days 7 */
    ['هل يوجد خدمات إضافية؟', 'أيوه، زي الدي جي. هتلاقيها في خطوة اختيار الباقة.'],
    ['إزاي أأكد الحجز؟', 'بتختاري "احجز وادفع"، تحوّلي العربون على فودافون كاش وترفعي صورة الإيصال. الحجز بيتأكد بعد ما فريق AVIO يراجع التحويل.'],
    ['هل إرسال إيصال التحويل يؤكد الحجز تلقائيًا؟', 'لأ. رفع الإيصال بيوصلنا للمراجعة بس. الحجز بيتأكد بعد ما فريق AVIO يتأكد من التحويل ويتواصل معاكي.'],
    ['هل يمكن تغيير موعد المناسبة؟', 'التفاصيل بتتحدد مع الفريق وقت تأكيد الحجز. اكتبي لنا طلبك وهنرد عليكي.'], /* TODO confirm reschedule policy with Hany */
    ['لو لغيتي الحجز؟', 'الإلغاء خلال يومين من الحجز: استرداد كامل. بعد كده بيتخصم ٢٠٪ من قيمة المناسبة. أي استرداد بيتراجع من الإدارة.'] /* from Hany's cancellation policy */
  ],
  final: { h2: 'خلي يوم خطوبتك يبدأ بتفاصيل شبهك.', sub: 'ابعتيلنا تفاصيل مناسبتك واختاري الباقة اللي تناسب حلمك.', cta: 'ابدئي حجزك مع AVIO' },
  msgs: {
    received: 'وصلنا طلبك بنجاح ❤️\n\nفريق AVIO هيراجع بيانات الحجز ويتواصل معاكي لتأكيد التفاصيل.\n\nرقم الطلب: [REF]\n\nMore Than Just An Event.',
    payment: 'تم استلام بيانات التحويل والإيصال بنجاح.\n\nحالة الدفع: في انتظار المراجعة.\n\nسيتم تأكيد الحجز بعد مراجعة التحويل من فريق AVIO.'
  }
};

