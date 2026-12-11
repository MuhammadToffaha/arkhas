// خطة ٣ شهور لتطوير المحادثة باللغة الألمانية — the user's own guide (A1 → B1).
var GUIDE = {
  title: "خطة ٣ شهور لتطوير المحادثة باللغة الألمانية",
  intro: "لو هدفك إنك خلال 90 يوم تنتقل من إنك بتفهم الألماني لكن بتتردد في الكلام إلى إنك تقدر تتكلم بثقة، تكوّن جمل من نفسك، وتدخل في محادثات أطول؛ فأنا أقترح نمشي بنظام تدريجي.",
  level: "الخطة مناسبة لمتعلم من A1 إلى B1، وممكن نرفع مستواها حسب مستواك الحالي.",
  // B1 exam topic areas (Themenbereiche), each with 3 questions to talk about
  topics: [
    { de: "Person", ar: "الشخص", qs: ["Stell dich bitte kurz vor.", "Wie würdest du deinen Charakter beschreiben?", "Wer ist eine wichtige Person in deinem Leben und warum?"] },
    { de: "Menschlicher Körper / Gesundheit", ar: "جسم الإنسان والصحة", qs: ["Was machst du, um gesund zu bleiben?", "Wann warst du das letzte Mal beim Arzt? Was ist passiert?", "Was ist ungesund, und warum machen es viele Menschen trotzdem?"] },
    { de: "Wohnen", ar: "السكن", qs: ["Beschreib bitte deine Wohnung.", "Wohnst du lieber in der Stadt oder auf dem Land? Warum?", "Wie findet man in Deutschland eine Wohnung?"] },
    { de: "Umwelt", ar: "البيئة", qs: ["Was machst du für die Umwelt?", "Wie trennst du zu Hause den Müll?", "Welche Umweltprobleme gibt es in deinem Heimatland?"] },
    { de: "Reisen / Verkehr", ar: "السفر والمواصلات", qs: ["Erzähl von deiner letzten Reise.", "Fährst du lieber mit dem Auto oder mit Bus und Bahn? Warum?", "Was muss man vor einer Reise organisieren?"] },
    { de: "Essen / Trinken", ar: "الأكل والشرب", qs: ["Was isst du normalerweise zum Frühstück?", "Was ist ein typisches Gericht aus deinem Land?", "Kochst du lieber selbst oder gehst du ins Restaurant?"] },
    { de: "Einkaufen / Gebrauchsartikel", ar: "التسوق والأدوات اليومية", qs: ["Kaufst du lieber im Geschäft oder online ein?", "Was hast du zuletzt gekauft und warum?", "Was machst du, wenn ein Produkt kaputt ist?"] },
    { de: "Dienstleistungen", ar: "الخدمات: البنك، البريد، الصيانة", qs: ["Wie eröffnet man ein Konto bei der Bank?", "Du brauchst einen Termin beim Bürgeramt. Was sagst du am Telefon?", "Welche Erfahrung hast du mit einem Kundenservice gemacht?"] },
    { de: "Erziehung / Ausbildung / Lernen", ar: "التربية والتعليم والتعلّم", qs: ["Wie lernst du Deutsch?", "Wie ist das Schulsystem in deinem Heimatland?", "Sollen Kinder schon früh eine Fremdsprache lernen?"] },
    { de: "Arbeit / Beruf", ar: "العمل والمهنة", qs: ["Was ist dein Beruf und was machst du bei der Arbeit?", "Was ist dir bei einem Job wichtig?", "Ist Homeoffice besser als die Arbeit im Büro?"] },
    { de: "Freizeit / Unterhaltung", ar: "وقت الفراغ والترفيه", qs: ["Was machst du am Wochenende?", "Welche Filme oder Serien siehst du gern?", "Wie viel Zeit verbringst du am Handy?"] }
  ],
  months: [
    {
      name: "الشهر الأول: بناء أساس الكلام",
      goal: "تتخلص من الترجمة في دماغك وتبدأ تكوّن جمل ألماني بشكل أسرع.",
      weeks: [
        "التعريف بالنفس، العائلة، الروتين اليومي، والهوايات.",
        "الأكل، التسوق، السكن، والعمل.",
        "الماضي Perfekt، عطلة نهاية الأسبوع، والتجارب الشخصية.",
        "وصف الأشخاص والأماكن، الطقس، السفر، والمواعيد."
      ],
      daily: [
        [10, "مراجعة كلمات وأفعال"],
        [15, "تكوين جمل باستخدام الكلمات"],
        [15, "تحدث عن موضوع يومي"],
        [10, "تسجيل صوتك والاستماع للأخطاء"]
      ]
    },
    {
      name: "الشهر الثاني: تطوير الطلاقة",
      goal: "تتكلم لفترة أطول وتعرف تناقش وتشرح رأيك.",
      weeks: [
        "التعبير عن الرأي والموافقة والرفض.",
        "المميزات والعيوب والمقارنة.",
        "حل المشكلات والمواقف اليومية.",
        "النقاش في موضوعات مثل العمل، التعليم، الصحة، والسوشيال ميديا."
      ],
      daily: [
        [10, "استماع لمحادثة ألمانية"],
        [15, "تقليد المتحدث Shadowing"],
        [20, "تحدث بدون قراءة"],
        [15, "محادثة مع شخص أو محاكاة محادثة"]
      ]
    },
    {
      name: "الشهر الثالث: الثقة والمحادثات الحقيقية",
      goal: "تتكلم بثقة في مواقف حقيقية، تحكي قصص، وتدخل في نقاش طويل من غير تحضير.",
      weeks: [
        "حكي القصص والمواقف بالترتيب: zuerst – dann – danach – am Ende، والماضي Präteritum للأفعال المهمة.",
        "المواقف الرسمية: الدكتور، البلدية Bürgeramt، البنك، والمكالمات التليفون.",
        "الخطط والمستقبل والأحلام، الجمل الشرطية mit wenn، وتقديم اقتراحات.",
        "محادثات حرة طويلة ومحاكاة امتحان الكلام B1: عرض موضوع، التخطيط مع شخص، وأسئلة وأجوبة."
      ],
      daily: [
        [10, "مراجعة أخطائك وتعبيرات جديدة"],
        [15, "تحكي قصة أو موقف من غير تحضير"],
        [20, "نقاش أو محادثة حقيقية مع شخص (Tandem أو أونلاين)"],
        [15, "تسجيل عرض قصير 2–3 دقائق وتقييمه"]
      ]
    }
  ]
};
