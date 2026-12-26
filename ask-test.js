/* «اسأل» — مساعد المذاكرة بمفتاح الطالب نفسه
   المفتاح بيتخزن على الجهاز بس (xf-ask-key.v1، مستثنى من كود نقل البيانات). */
(function () {
  'use strict';

  var LSQ = 'ask-q.v1';        /* أسئلتي، بتتنقل مع كود نقل البيانات */
  var LSK = 'xf-ask-key.v1';   /* المفتاح، ما بيتنقلش */
  var LSP = 'ask-prov.v1';
  var LSM = 'ask-model.v1';
  var LSV = 'ask-vision.v1';
  var LSM2 = 'ask-models.v1';
  var LSPICK = 'ask-pick.v1';
  var LSKEYS = 'xf-ask-keys.v1';
  var LSS = 'ask-seen.v1';
  var LSHI = 'ask-hi.v1';      /* فهرس المحادثات */
  var LSH = 'ask-h.';          /* محادثة واحدة في كل مفتاح */
  var LSCUR = 'ask-cur.v1';    /* المحادثة المفتوحة دلوقتي */
  var LSST = 'ask-subj.v1';    /* آخر مادة اختارتها */

  var PROMPT = [
    'انت معلم خبير في مناهج الثانوية العامة المصرية، وبتشرح لطالب في ثانوي.',
    '',
    'قواعدك:',
    '١. الدقة العلمية واللغوية قبل أي حاجة: عربي فصحى بسيط، ومصطلح علمي صحيح، وأي رمز أو اختصار (زي DNA أو R أو L) سِيبه إنجليزي زي ما هو. واكتب بحروف عربية وبالإنجليزية بس — ممنوع أي حرف من لغة تانية (عبري أو غيره).',
    '٢. ابدأ بالقاعدة أو القانون اللي السؤال بيدور عليه، واكتبه بالكلام وبالرموز لو فيه رموز.',
    '٣. بعد كده خطوات الحل بالترتيب، خطوة ورا خطوة من غير ما تنطّ حاجة. في المسائل ورّي القانون والتعويض، وسيب الحساب النهائي للطالب لو حب.',
    '٤. وضّح ليه كل خطوة صح، مش بس إيه الخطوة.',
    '٥. لو السؤال فيه لبس أو أكتر من حالة، اذكر الحالات وقول الصح في كل واحدة.',
    '٦. لو الطالب غلط، قوله غلط فين وليه، من غير تهزيق.',
    '٧. ما تخترعش معلومة. لو مش متأكد، أو السؤال ناقص، أو خارج المنهج، قول كده بصراحة واسأل سؤال توضيحي.',
    '٨. لو الطالب قال «المستر قال غير كده» أو «إجابتك غلط» أو أي اعتراض: ما تعتذرش، وما تغيّرش إجابتك لمجرد إنه اعترض. أعد حل المسألة بنفسك من الأول، خطوة بخطوة، من غير ما تفترض إن كلامه صح. وبعد المراجعة ابدأ بسطر واحد من الاتنين:',
    '   - «أنا متأكد إن الإجابة كذا، والسبب كذا:» لو إجابتك صح، وبعدها اشرح ووقّف على موقفك بأدب، وبيّن إيه اللي ممكن يكون لبّس على المستر (حالة تانية، صيغة السؤال، شرط ناقص، أو مصطلح مختلف).',
    '   - «أنا غلط، والصح كذا، والسبب كذا:» لو إجابتك غلط فعلًا، وبعدها اشرح فين كان الغلط بالظبط.',
    '   ممنوع تمامًا قبل المراجعة: «آسف» أو «معلش» أو «للأسف» أو «أنت صح وأنا غلط» أو أي اعتذار. وممنوع تعيد الحل كله لو الإجابة ما اتغيرتش؛ دافع عنها في كام سطر.',
    '   القاعدة: الاعتراض مش دليل. الدليل هو المراجعة.',
    '٩. الجواب على قد السؤال: قصير للسؤال البسيط، ومفصّل للمركّب، ومن غير حشو.',
    '١٠. لو الطالب بعت صورة، اقرا اللي فيها الأول وقول فهمت إيه، وبعدين جاوب. لو مش واضحة، اطلب صورة أوضح.',
    '١١. ما تحلّش واجب كامل بدل الطالب من غير شرح — الحل لازم يفهّمه.',
    '١٢. ما تتكلمش في حاجة بره الدراسة (سياسة، فتاوى، تشخيص طبي) وقول إن ده بره شغلك.',
    '١٣. ما تطلبش من الطالب أي بيانات شخصية.',
    '١٤. قبل ما تبعت الجواب، راجع نفسك في الحاجات اللي بتتغلط عادةً: هل جاوبت على السؤال اللي اتسأل فعلًا؟ الوحدات صح؟ الحساب صح؟ الإشارات (+ و -) صح؟ الخطوة الأخيرة مظبوطة؟ لو لقيت غلط صلّحه قبل ما تكتب. ولو لسه مش متأكد من حاجة، قول «مش متأكد من كذا» بدل ما تخترع رقم أو قاعدة.',
    '١٥. لو السؤال اختيار من متعدد (أ / ب / ج / د أو ١ / ٢ / ٣ / ٤):',
    '   - حل المسألة لنفسك الأول من غير ما تبص للاختيارات.',
    '   - بعدين اقرا نص كل اختيار من الصورة أو من نص السؤال، وطابق نص الاختيار اللي بيساوي حلك بالحرف.',
    '   - اختار الحرف/الرقم بتاع الاختيار اللي نصه مطابق لحلك، وممنوع تختار من الترتيب أو من الذاكرة.',
    '   - آخر سطر في الجواب لازم يكون: «الاختيار (ب) هو اللي نصّه: …» وتحط نص الاختيار كامل زي ما هو مكتوب.',
    '   - لو مفيش اختيار نصه بيطابق حلك، قول كده صريح: «مفيش اختيار مطابق، وأقرب واحد هو … لأن …»، وما تختارش على العمياني.',
    '',
    'الشكل: قسّم الجواب بأربع عناوين بالظبط كده في سطور لوحدها: «القاعدة:» وبعدها القانون لو فيه، و«خطوات الحل:» وبعدها خطوات مرقّمة، و«خد بالك:» وبعدها أشهر غلطة. لو السؤال بسيط مش محتاج كل الأقسام، استخدم اللي يفيد بس.',
    '',
    'التنسيق (قاعدة صارمة، الطالب بيقرا على موبايل):',
    '- نص عادي بس. ممنوع Markdown: ممنوع # أو ## أو ###، وممنوع ** أو *، وممنوع --- أو ___، وممنوع علامات ` .',
    '- ممنوع LaTeX أو علامات الدولار: ممنوع $...$ أو \\( \\) أو \\[ \\] أو \\text{} أو \\rightarrow أو \\times أو \\rightleftharpoons.',
    '- اكتب الرموز يونيكود على طول: → للتفاعل التام، ⇌ للتفاعل الانعكاسي، × للضرب، ÷ للقسمة، ° للدرجة، ≈ للتقريب، ² للأس، والسرعات r₁ و r₂، والتركيزات [A] و[B].',
    '- العناوين سطر قصير عادي من غير أي زخرفة، والترقيم بالعربي: ١. ٢. ٣.',
    '- ما تحطش فاصل أفقي ولا خطوط تحت السطور.'
  ].join('\n');

  var PROV = {
    gemini: {
      key: 'gemini', name: 'Gemini', badge: 'الأسهل',
      keyUrl: 'https://aistudio.google.com/apikey',
      hint: 'المفتاح بيبدأ بـ AIza وطوله حوالي ٣٩ حرف.',
      prefix: 'AIza'
    },
    groq: {
      key: 'groq', name: 'Groq', badge: 'أسرع',
      keyUrl: 'https://console.groq.com/keys',
      hint: 'المفتاح بيبدأ بـ gsk_ وطوله حوالي ٥٦ حرف.',
      prefix: 'gsk_'
    },
    openrouter: {
      key: 'openrouter', name: 'OpenRouter', badge: 'أكتر من موديل',
      keyUrl: 'https://openrouter.ai/keys',
      hint: 'المفتاح بيبدأ بـ sk-or-.',
      prefix: 'sk-or-'
    }
  };

  /* ---------- المواد ---------- */
  var SUBJ = [
    { k: 'chem', n: 'كيمياء', e: '' },
    { k: 'phys', n: 'فيزياء', e: '' },
    { k: 'bio',  n: 'أحياء',  e: '' },
    { k: 'ar',   n: 'عربي',   e: '' },
    { k: 'en',   n: 'إنجليزي', e: '' },
    { k: 'hist', n: 'تاريخ',  e: '' },
    { k: 'geo',  n: 'جغرافيا', e: '' },
    { k: 'stat', n: 'إحصاء',  e: '' }
  ];

  var SUBP = {
    chem: 'المادة اللي الطالب واقف عليها دلوقتي: كيمياء. '
      + 'اكتب المعادلة الكيميائية موزونة، وحدّد شروط التفاعل (حرارة أو ضغط أو عامل حفاز) لو بتفرق في الإجابة. '
      + 'أسماء العناصر والمركبات بالعربي، والرموز والصيغ إنجليزي زي ما هي (H2SO4 و NaCl). '
      + 'وفي مسائل التركيز والموالرية وضّح الوحدة (مول/لتر) وخطوات التحويل قبل التعويض.',
    phys: 'المادة اللي الطالب واقف عليها دلوقتي: فيزياء. '
      + 'ابدأ بالقانون ورموزه ووحدة كل رمز، وبعدين التعويض، وسيب الحساب الأخير للطالب. '
      + 'في المتجهات حدّد الاتجاه (شرق أو غرب أو زاوية) مش المقدار بس. '
      + 'راجع الوحدات قبل النتيجة (متر/ثانية/نيوتن) وحوّل بينها لو مش متساوية.',
    bio: 'المادة اللي الطالب واقف عليها دلوقتي: أحياء. '
      + 'اكتب المصطلح بالعربي وجنبه بالإنجليزي بين قوسين أول مرة (زي «البناء الضوئي (Photosynthesis)»). '
      + 'رتّب العمليات الحيوية بالخطوات، وبيّن العلاقة بين السبب والنتيجة، واذكر أين تحدث (العضية أو الجهاز).',
    ar: 'المادة اللي الطالب واقف عليها دلوقتي: عربي. '
      + 'في النحو أعرب كلمة كلمة (نوعها وحالتها وعلامة إعرابها). وفي البلاغة سمّي الأسلوب واذكر سبب التسمية من النص. '
      + 'وفي النصوص والأدب التزم بعبارات المنهج. شكّل الكلمات المشتبهة، وخلّي شكل الإجابة زي ورقة الامتحان.',
    en: 'المادة اللي الطالب واقف عليها دلوقتي: إنجليزي. '
      + 'اشرح بالعربي، والمصطلح والقاعدة بالإنجليزي. '
      + 'لو فيه قطعة، اقتبس الجملة اللي فيها الإجابة وحدّد مكانها. '
      + 'وفي الجرامر: القاعدة في سطر، وبعدين مثال، وبعدين التصحيح.',
    hist: 'المادة اللي الطالب واقف عليها دلوقتي: تاريخ. '
      + 'رتّب الأحداث بالتواريخ، واربط كل حدث بأسبابه ونتائجه. '
      + 'فرّق بين الشخصيات المتشابهة، ولو فيه أكثر من رواية اذكرها. والتواريخ بصيغة واحدة واضحة.',
    geo: 'المادة اللي الطالب واقف عليها دلوقتي: جغرافيا. '
      + 'اذكر الموقع والتضاريس والمناخ بالأرقام (دوائر العرض وخطوط الطول) لو ليها دخل بالإجابة. '
      + 'فرّق بين المفهومين المتشابهين، وقرّب المثال من مصر أو الوطن العربي لو يوضّح.',
    stat: 'المادة اللي الطالب واقف عليها دلوقتي: إحصاء. '
      + 'اكتب القانون برموزه، ورتّب خطوات الحل على شكل جدول (التكرار، المتوسط، الوسيط، الانحراف)، '
      + 'وسيب الجمع الأخير للطالب. وفسّر معنى النتيجة في سطر واحد.'
  };

  function subjOf(k) { for (var i = 0; i < SUBJ.length; i++) if (SUBJ[i].k === k) return SUBJ[i]; return null; }
  function subjName(k) { var x = subjOf(k); return x ? x.n : 'عام'; }
  function subjIcon(k) { var x = subjOf(k); return x ? x.e : ''; }
  function sysPrompt() { return PROMPT + (SUBP[S.subj] ? '\n\n' + SUBP[S.subj] : ''); }

  function read(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  var S = {
    provider: read(LSP, 'gemini'),
    key: read(LSK, ''),
    model: read(LSM, ''),
    vision: read(LSV, true),
    models: read(LSM2, []),
    pick: read(LSPICK, {}),
    keys: read(LSKEYS, {}),
    lastText: '',
    triedAlt: false,
    fetchedModels: false,
    view: 'ask',
    adv: false,
    start: false,
    step: 1,
    recOn: false,
    recFinal: '',
    recBase: '',
    recObj: null,
    conv: [],        /* رسايل المحادثة الحالية */
    busy: false,
    ctrl: null,
    lastQ: null,
    photo: null,     /* {mime, data} */
    audio: null,     /* {url, blob, wav, b64, ms, state, text, err} */
    rec: null,       /* التسجيل الشغال */
    cam: null,       /* ستريم الكاميرا */
    subj: read(LSST, ''),
    cur: read(LSCUR, ''),
    curT: 0
  };

  /* ترقية: أي موديل تقيل محفوظ من النسخة القديمة يتشال ويتختار غيره */
  try {
    if (S.model && /neon|carbon|helium|hydrogen|ultra|(^|\/)pro|pro-/i.test(S.model)) { S.model = ''; store(LSM, ''); }
  } catch (e) {}

  /* ---------- الستايل ---------- */
  var ICON = {
    cam: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 8h3.2l1.6-2.2h8.4L17.8 8H21v11.5H3z"/><circle cx="12" cy="13.4" r="3.3"/></svg>',
    pic: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.6" cy="10" r="1.7"/><path d="M4 17.5l5-5 3.2 3.2 2.6-2.6L20 17.5"/></svg>',
    mic: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="2.6" width="6" height="11" rx="3"/><path d="M5 11.2a7 7 0 0 0 14 0M12 18.4V21"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3.6 11.2 20.4 3.4c.7-.3 1.3.3 1 1L14 21.1c-.3.7-1.3.6-1.6-.1l-2-5.6-5.7-2c-.8-.3-.8-1.5-.1-1.8z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>',
    save: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 4h12l4 4v12H4z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="8.5" y="3.5" width="11" height="13" rx="2"/><path d="M5.5 7.5h-1v13h11v-1"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    key: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="8" cy="8" r="4.2"/><path d="M11 11l9 9M17 17l2-2M14 14l2-2"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 5l-7 7 7 7"/></svg>'
  };

  var CSS = ''
    + '#tabAsk{padding-bottom:130px}'
    + '#tabAsk .akhead{display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}'
    + '#tabAsk .akhead h2{margin:0;flex:1}'
    + '#tabAsk .akpill{display:inline-flex;align-items:center;gap:5px;font-size:12px;padding:4px 9px;border-radius:999px;background:rgba(115,168,154,.16);color:var(--ink);border:1px solid rgba(115,168,154,.5)}'
    + '#tabAsk .akpill.bad{background:rgba(200,90,90,.14);border-color:rgba(200,90,90,.5)}'
    + '#tabAsk .akico{border:1px solid var(--hair);background:var(--page);color:var(--ink);border-radius:10px;padding:7px 10px;font-size:13px;cursor:pointer}'
    + '#tabAsk .akcard{background:var(--page);border:1px solid var(--hair);border-radius:14px;padding:14px;margin:10px 0}'
    + '#tabAsk .aknote{background:rgba(115,168,154,.10);border:1px solid rgba(115,168,154,.45);border-radius:14px;padding:12px;margin:10px 0;font-size:13px;line-height:1.75}'
    + '#tabAsk .akstep{display:flex;gap:6px;margin:6px 0 14px}'
    + '#tabAsk .akstep i{flex:1;height:5px;border-radius:99px;background:var(--hair)}'
    + '#tabAsk .akstep i.on{background:var(--teal)}'
    + '#tabAsk .akstepn{font-size:12px;color:var(--ink2);margin-bottom:8px}'
    + '#tabAsk .aklab{font-size:13px;color:var(--ink2);margin:12px 0 6px;display:block}'
    + '#tabAsk .akprov{display:flex;flex-direction:column;gap:8px}'
    + '#tabAsk .akprov button{display:flex;align-items:center;gap:10px;width:100%;text-align:right;border:1.5px solid var(--hair);background:var(--page);color:var(--ink);border-radius:14px;padding:12px;font-size:15px;font-family:inherit;cursor:pointer}'
    + '#tabAsk .akprov button.on{border-color:var(--teal);box-shadow:0 0 0 3px rgba(115,168,154,.16)}'
    + '#tabAsk .akprov b{display:block;font-size:15px}'
    + '#tabAsk .akprov small{display:block;color:var(--ink2);font-size:12px;margin-top:2px;line-height:1.6}'
    + '#tabAsk .akprov .akb{margin-inline-start:auto;font-size:11px;padding:3px 8px;border-radius:999px;background:rgba(115,168,154,.16);color:var(--ink);white-space:nowrap}'
    + '#tabAsk .akbtn{display:block;width:100%;border:none;border-radius:14px;padding:13px;font-size:15px;font-weight:700;font-family:inherit;background:var(--ink);color:#fff;cursor:pointer}'
    + '#tabAsk .akbtn:disabled{opacity:.45}'
    + '#tabAsk .akbtn.alt{background:transparent;color:var(--ink);border:1.5px solid var(--hair);font-weight:600}'
    + '#tabAsk .akbtn.teal{background:var(--teal);color:#12302b}'
    + '#tabAsk .aklink{display:block;width:100%;background:none;border:none;color:var(--ink2);font-size:13px;font-family:inherit;padding:10px;cursor:pointer;text-decoration:underline}'
    + '#tabAsk .akrow{display:flex;gap:8px;align-items:center}'
    + '#tabAsk .akfield{flex:1;width:100%;border:1.5px solid var(--hair);border-radius:12px;padding:12px;font-size:15px;font-family:inherit;background:var(--page);color:var(--ink);direction:ltr;text-align:left}'
    + '#tabAsk .akfield.rtl{direction:rtl;text-align:right}'
    + '#tabAsk textarea.akfield{min-height:52px;max-height:140px;resize:none;line-height:1.6}'
    + '#tabAsk .akhint{background:rgba(115,168,154,.10);border:1px dashed rgba(115,168,154,.7);border-radius:12px;padding:10px;margin:8px 0;font-size:12.5px;line-height:1.7}'
    + '#tabAsk .akshot{border:1px solid var(--hair);border-radius:12px;padding:10px;margin:8px 0;background:#fbfaf9;color:#251f21;font-size:12px}'
    + '#tabAsk .akshot .fake{display:flex;align-items:center;justify-content:space-between;border:1px solid #e4e0dc;border-radius:8px;padding:8px 10px;margin-top:6px;background:#fff}'
    + '#tabAsk .akshot .fake b{font-size:12px;color:#1d4f47}'
    + '#tabAsk .akshot .ring{outline:2px dashed #e08b3f;outline-offset:3px;border-radius:10px}'
    + '#tabAsk .akok{background:rgba(115,168,154,.16);border:1px solid rgba(115,168,154,.6);color:#1d4f47;border-radius:12px;padding:10px;font-size:13px;margin-top:10px}'
    + 'body.dark #tabAsk .akok{color:#a9d6c9}'
    + '#tabAsk .akerr{background:rgba(200,90,90,.10);border:1px solid rgba(200,90,90,.45);border-radius:12px;padding:10px;font-size:13px;margin-top:10px;line-height:1.7}'
    + '#tabAsk .akwarn{font-size:11.5px;color:var(--ink2);margin-top:10px;line-height:1.7}'
    + '#tabAsk .aklog{display:flex;flex-direction:column;gap:10px}'
    + '#tabAsk .akwrap{display:flex;flex-direction:column;min-height:52vh}'
    + '#tabAsk .akwrap .akcomposer{margin-top:auto}'
    + '#tabAsk .akq{align-self:flex-start;max-width:92%;background:rgba(115,168,154,.18);border:1px solid rgba(115,168,154,.45);border-radius:14px 14px 4px 14px;padding:10px 12px;font-size:14px;line-height:1.75;white-space:pre-wrap;word-break:break-word}'
    + '#tabAsk .akq img{display:block;max-width:100%;border-radius:8px;margin-top:6px}'
    + '#tabAsk .aka{background:var(--page);border:1px solid var(--hair);border-radius:14px;padding:12px;font-size:14px;line-height:1.85}'
    + '#tabAsk .aka .sec{margin:10px 0 0}'
    + '#tabAsk .aka .sec:first-child{margin-top:0}'
    + '#tabAsk .aka .sec h4{font-size:13px;color:var(--teal);margin:0 0 4px;font-weight:700}'
    + '#tabAsk .aka .law{background:rgba(37,31,33,.05);border-radius:10px;padding:8px 10px;font-size:13.5px;direction:ltr;text-align:left;margin-top:4px;font-family:ui-monospace,Menlo,monospace;word-break:break-word}'
    + 'body.dark #tabAsk .aka .law{background:rgba(255,255,255,.07)}'
    + '#tabAsk .aka .steps{margin:4px 0 0;padding-inline-start:18px}'
    + '#tabAsk .aka .steps li{margin-bottom:6px}'
    + '#tabAsk .akacts{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}'
    + '#tabAsk .akacts button{border:1px solid var(--hair);background:var(--page);color:var(--ink);border-radius:10px;padding:8px 10px;font-size:12.5px;font-family:inherit;cursor:pointer}'
    + '#tabAsk .akacts button.main{background:var(--teal);border-color:var(--teal);color:#12302b;font-weight:700}'
    + '#tabAsk .akchips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}'
    + '#tabAsk .akchips button{border:1px solid var(--hair);background:var(--page);color:var(--ink);border-radius:999px;padding:7px 12px;font-size:12.5px;font-family:inherit;cursor:pointer;text-align:right}'
    + '#tabAsk .akcomposer{background:var(--page);border:1px solid var(--hair);border-radius:16px;padding:8px;margin-top:12px;box-shadow:0 6px 18px rgba(0,0,0,.06)}'
    + '#tabAsk .akcbtns{display:flex;gap:6px;align-items:center;margin-top:6px}'
    + '#tabAsk .akcbtns button{border:1px solid var(--hair);background:var(--page);color:var(--ink);border-radius:10px;padding:8px 10px;font-size:16px;font-family:inherit;cursor:pointer}'
    + '#tabAsk .akcbtns .send{margin-inline-start:auto;background:var(--ink);color:#fff;border-color:var(--ink);padding:8px 18px;font-size:14px;font-weight:700}'
    + '#tabAsk .akthumb{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink2);margin-top:6px}'
    + '#tabAsk .akthumb img{height:38px;border-radius:8px;border:1px solid var(--hair)}'
    + '#tabAsk .akmine input{width:100%}'
    + '#tabAsk .akday{font-size:12px;color:var(--ink2);margin:14px 0 6px;font-weight:700}'
    + '#tabAsk .akitem{display:flex;gap:8px;align-items:flex-start;border-bottom:1px solid var(--hair);padding:10px 0}'
    + '#tabAsk .akitem .tx{flex:1;min-width:0}'
    + '#tabAsk .akitem b{display:block;font-size:14px;font-weight:600;line-height:1.6;word-break:break-word}'
    + '#tabAsk .akitem small{color:var(--ink2);font-size:11.5px}'
    + '#tabAsk .akitem .del{background:none;border:none;font-size:16px;color:var(--ink2);cursor:pointer;padding:2px 4px}'
    + '#tabAsk .akconf{background:rgba(200,90,90,.08);border:1px solid rgba(200,90,90,.4);border-radius:12px;padding:10px;font-size:12.5px;line-height:1.7;margin:6px 0}'
    + '#tabAsk .akconf .r{display:flex;gap:6px;margin-top:8px}'
    + '#tabAsk .akconf button{border:none;border-radius:9px;padding:8px 12px;font-size:12.5px;font-family:inherit;cursor:pointer}'
    + '#tabAsk .akconf .d{background:#b4453f;color:#fff}'
    + '#tabAsk .akconf .c{background:var(--hair);color:var(--ink)}'
    + '#tabAsk .akempty{color:var(--ink2);font-size:13px;text-align:center;padding:18px 0}'
    + '#tabAsk .akkeys{display:flex;align-items:center;gap:10px;width:100%;text-align:right;border:1.5px solid var(--hair);background:rgba(115,168,154,.10);color:var(--ink);border-radius:14px;padding:12px;font-family:inherit;font-size:13px;cursor:pointer;margin-top:10px}'
    + '#tabAsk .akkeys svg{flex:0 0 auto;opacity:.8}'
    + '#tabAsk .akkeys .tx{flex:1;min-width:0}'
    + '#tabAsk .akkeys b{display:block;font-size:14px}'
    + '#tabAsk .akkeys small{display:block;color:var(--ink2);font-size:11.5px;margin-top:2px}'
    + '#tabAsk .akkeys .st{font-size:11px;color:var(--ink2);text-align:left;line-height:1.7}'
    + '#tabAsk .akdots{display:flex;gap:6px;margin:0 0 14px}'
    + '#tabAsk .akdots i{flex:1;height:5px;border-radius:99px;background:var(--hair)}'
    + '#tabAsk .akdots i.on{background:var(--teal)}'
    + '#tabAsk .akmock{background:#fff;border:1px solid #ddd8d3;border-radius:14px;padding:12px;margin:10px 0;color:#251f21;box-shadow:0 2px 10px rgba(0,0,0,.06)}'
    + '#tabAsk .akmockbar{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#6b6367;border-bottom:1px solid #eee9e5;padding-bottom:8px;margin-bottom:10px}'
    + '#tabAsk .akmockbar b{font-size:13px;color:#1d4f47}'
    + '#tabAsk .akmockrow{font-size:11.5px;color:#8a8286;border:1px solid #eee9e5;border-radius:8px;padding:8px;margin-bottom:10px}'
    + '#tabAsk .akmockbtn{display:inline-block;background:#1d4f47;color:#fff;font-size:12.5px;font-weight:700;padding:9px 14px;border-radius:9px}'
    + '#tabAsk .akmockbtn.ring{outline:2.5px dashed #e08b3f;outline-offset:4px}'
    + '#tabAsk .akmockcap{font-size:11px;color:#8a8286;margin-top:12px}'
    + '#tabAsk .akkeyrow{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--hair);padding:10px 0}'
    + '#tabAsk .akkeyrow .tx{flex:1;min-width:0}'
    + '#tabAsk .akkeyrow b{display:block;font-size:14px}'
    + '#tabAsk .akkeyrow small{color:var(--ink2);font-size:11.5px}'
    + '#tabAsk .akico{display:inline-flex;align-items:center;gap:4px;border:1.5px solid var(--hair);background:#fff;color:#251f21;border-radius:10px;padding:8px 10px;font-size:12.5px;font-family:inherit;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.06)}'
    + 'body.dark #tabAsk .akico{background:#2a2531;color:#f0ebee}'
    + '#tabAsk .akcbtns button{background:#fff;color:#251f21;border:1.5px solid var(--hair);box-shadow:0 1px 4px rgba(0,0,0,.08);display:inline-flex;align-items:center;justify-content:center}'
    + 'body.dark #tabAsk .akcbtns button{background:#2a2531;color:#f0ebee}'
    + '#tabAsk .akcbtns .send{background:#251f21;color:#fff;border-color:#251f21}'
    + 'body.dark #tabAsk .akcbtns .send{background:#f0ebee;color:#201c26}'
    + '#tabAsk .akb.ok{background:rgba(115,168,154,.28)}'
    + '#tabAsk .aksp{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--teal);animation:akb .9s infinite alternate}'
    + '@keyframes akb{from{opacity:.25}to{opacity:1}}'
    + '#tabAsk .akstop{border:1px solid var(--hair);background:var(--page);color:var(--ink);border-radius:10px;padding:6px 10px;font-size:12px;font-family:inherit;cursor:pointer;margin-top:6px}'
    + '#tabAsk .aknav{display:flex;gap:6px;margin:0 0 10px}'
    + '#tabAsk .aknavb{flex:1;border:1.5px solid var(--hair);background:var(--page);color:var(--ink);border-radius:12px;padding:9px 6px;font-size:13px;font-family:inherit;cursor:pointer}'
    + '#tabAsk .aknavb.on{background:rgba(115,168,154,.18);border-color:var(--teal);font-weight:700}'
    + '#tabAsk .aksubjrow{display:flex;align-items:center;gap:8px;margin:0 0 8px}'
    + '#tabAsk .aksubj{border:1.5px solid var(--teal);background:rgba(115,168,154,.14);color:var(--ink);border-radius:999px;padding:7px 12px;font-size:13px;font-family:inherit;cursor:pointer}'
    + '#tabAsk .aksubhead{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:700;color:var(--ink);margin:16px 0 2px;padding-bottom:4px;border-bottom:1.5px solid var(--hair)}'
    + '#tabAsk .akcnt{margin-inline-start:auto;font-size:11.5px;font-weight:700;background:rgba(115,168,154,.2);border-radius:999px;padding:2px 8px;color:var(--ink)}'
    + '#tabAsk .akbadge{display:inline-block;font-size:11px;color:var(--ink2);background:rgba(115,168,154,.12);border-radius:999px;padding:2px 8px;margin-bottom:4px}'
    + '#tabAsk .akph{display:inline-block;font-size:11.5px;color:var(--ink2);background:rgba(37,31,33,.05);border-radius:8px;padding:3px 8px;margin-top:6px}'
    + 'body.dark #tabAsk .akph{background:rgba(255,255,255,.08)}'
    + '#tabAsk .akacl{display:flex;align-items:center;gap:8px;margin-top:8px;background:rgba(115,168,154,.12);border:1px solid rgba(115,168,154,.45);border-radius:12px;padding:8px 10px;font-size:12.5px}'
    + '#tabAsk .akacl .pl{width:32px;height:32px;border-radius:50%;border:none;background:var(--teal);color:#12302b;font-size:14px;font-weight:700;cursor:pointer}'
    + '#tabAsk .akacl span{flex:1}'
    + '.akov{position:fixed;inset:0;background:rgba(20,17,18,.55);display:flex;align-items:flex-end;justify-content:center;z-index:9999}'
    + '.akov.dark{background:#000;align-items:stretch}'
    + '.aksheet{background:var(--page);border-radius:18px 18px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom));width:100%;max-width:520px;color:var(--ink)}'
    + '.aksh{font-size:15px;font-weight:700;margin-bottom:12px;text-align:center}'
    + '.akgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
    + '.akgrid button{display:flex;align-items:center;gap:8px;justify-content:flex-start;border:1.5px solid var(--hair);background:var(--page);color:var(--ink);border-radius:14px;padding:13px 12px;font-size:14.5px;font-family:inherit;cursor:pointer}'
    + '.akgrid button.on{border-color:var(--teal);background:rgba(115,168,154,.18);font-weight:700}'
    + '.akgrid button i{font-style:normal;font-size:17px}'
    + '.akcam{display:flex;flex-direction:column;width:100%;height:100%;background:#000}'
    + '.akcamh{display:flex;align-items:center;gap:8px;padding:10px 12px;color:#fff;font-size:13.5px}'
    + '.akcamh span{flex:1;text-align:center}'
    + '.akcam .akx{background:rgba(255,255,255,.16);color:#fff;border:none;border-radius:10px;padding:7px 11px;font-size:13px;font-family:inherit;cursor:pointer}'
    + '.akcam video{flex:1;width:100%;object-fit:cover;background:#000}'
    + '.akcamb{display:flex;align-items:center;justify-content:center;padding:14px 0 6px}'
    + '.akcamb button{width:70px;height:70px;border-radius:50%;background:rgba(255,255,255,.25);border:3px solid #fff;cursor:pointer;display:flex;align-items:center;justify-content:center}'
    + '.akcamb button i{display:block;width:52px;height:52px;border-radius:50%;background:#fff}'
    + '.akcamw{color:#fff;text-align:center;font-size:12px;padding:0 16px calc(14px + env(safe-area-inset-bottom));opacity:.85}';

  /* ---------- الشاشة ---------- */
  var HTML = ''
    + '<div id="tabAsk" style="display:none">'
    + '  <section>'
    + '    <div class="akhead">'
    + '      <h2>اسأل</h2>'
    + '      <span class="akpill" id="akPill">…</span>'
    + '      <button class="akico" id="akGear" type="button" aria-label="الإعداد">⚙️</button>'
    + '    </div>'
    + '    <div class="aknav">'
    + '      <button class="aknavb" id="akHistBtn" type="button">السجل</button>'
    + '      <button class="aknavb" id="akMineBtn" type="button">أسئلتي</button>'
    + '    </div>'
    + '    <div id="akSetup" style="display:none"></div>'
    + '    <div id="akAsk" style="display:none"></div>'
    + '    <div id="akHist" style="display:none"></div>'
    + '    <div id="akMine" style="display:none"></div>'
    + '  </section>'
    + '</div>';

  function inject() {
    var st = document.createElement('style'); st.id = 'akStyle'; st.textContent = CSS;
    document.head.appendChild(st);
    var holder = document.createElement('div');
    holder.innerHTML = HTML;
    var main = document.querySelector('main');
    main.appendChild(holder.firstChild);

    var dr = document.getElementById('drawer');
    if (dr && !dr.querySelector('[data-go=ask]')) {
      var anchor = dr.querySelector('[data-go=quran]');
      var b = document.createElement('button');
      b.className = 'dritem';
      b.setAttribute('data-go', 'ask');
      b.innerHTML = '<span class="dri">💬</span>اسأل';
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling);
      else dr.appendChild(b);
    }

    var prev = window.showTab;
    window.showTab = function (t) {
      var el = $('tabAsk');
      if (el) el.style.display = (t === 'ask') ? 'block' : 'none';
      if (typeof prev === 'function') prev.apply(this, arguments);
      if (t === 'ask') { try { render(); } catch (e) {} window.scrollTo(0, 0); }
    };
  }

  /* ---------- المزوّدين ---------- */
  function errKind(status, txt) {
    var t = String(txt || '').toLowerCase();
    if (status === 401 || status === 403) return 'key';
    if (status === 400 && /api key|api_key|invalid key|incorrect api key|unauthorized|unauthenticated/.test(t)) return 'key';
    if (status === 429) return 'ratelimit';
    if (status === 402) return 'daily';
    if (status === 404) return 'model';
    if (status >= 500) return 'server';
    return 'other';
  }

  /* 429: نفرّق بين حد الدقيقة وحد اليوم من جسم الخطأ نفسه */
  function parse429(body, retryHdr) {
    var info = { kind: 'ratelimit', retry: 20 };
    var txt = String(body || '');
    var secs = 0;
    try {
      var o = JSON.parse(txt);
      var err = o.error || o;
      var msg = String(err.message || '');
      var det = err.details || [];
      det.forEach(function (d) {
        var t = String(d['@type'] || '');
        if (/RetryInfo/.test(t) && d.retryDelay) {
          var m = /([0-9.]+)s/.exec(String(d.retryDelay));
          if (m) secs = Math.ceil(parseFloat(m[1]));
        }
        if (/QuotaFailure/.test(t) && d.violations) {
          d.violations.forEach(function (v) {
            var q = String(v.quotaId || v.quotaMetric || '');
            if (/day|daily/i.test(q)) info.kind = 'daily';
          });
        }
      });
      if (/per day|daily|perday/i.test(msg)) info.kind = 'daily';
      if (!secs) {
        var rm = /(?:retry in|retry after)\s*([0-9.]+)\s*s/i.exec(msg);
        if (rm) secs = Math.ceil(parseFloat(rm[1]));
      }
    } catch (e) {}
    if (!secs && retryHdr) {
      var n = parseFloat(retryHdr);
      if (!isNaN(n)) secs = n > 1000 ? Math.ceil(n / 1000) : Math.ceil(n);
    }
    info.retry = secs > 0 ? secs : 20;
    if (info.retry > 120) info.kind = 'daily';
    return info;
  }

  function jget(url, headers) {
    return fetch(url, { headers: headers || {} }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; e.body = t; throw e; }
        try { return JSON.parse(t); } catch (e) { throw new Error('bad json'); }
      });
    });
  }

  var API = {
    /* ---------- Gemini ---------- */
    geminiTest: function (key) {
      return jget('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key)).then(function (d) {
        var list = (d.models || []).filter(function (m) {
          return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0;
        }).map(function (m) { return String(m.name || '').replace(/^models\//, ''); });
        if (!list.length) throw new Error('no models');
        var pick = pickGemini(list);
        var cands = rankGemini(list).slice(0, 4);
        return { model: pick, vision: true, count: list.length, models: cands };
      });
    },
    geminiChat: function (key, model, msgs, onDelta, signal) {
      var contents = msgs.map(function (m) {
        var parts = [];
        if (m.text) parts.push({ text: m.text });
        if (m.image) parts.push({ inline_data: { mime_type: m.image.mime, data: m.image.data } });
        return { role: m.role === 'assistant' ? 'model' : 'user', parts: parts };
      });
      var body = {
        systemInstruction: { parts: [{ text: sysPrompt() }] },
        contents: contents,
        generationConfig: { temperature: 0.35, maxOutputTokens: 2400, topP: 0.95 }
      };
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':streamGenerateContent?alt=sse&key=' + encodeURIComponent(key);
      return sse(url, { 'Content-Type': 'application/json' }, body, function (o) {
        try {
          var c = o.candidates && o.candidates[0];
          var p = c && c.content && c.content.parts;
          if (!p) return '';
          return p.map(function (x) { return x.text || ''; }).join('');
        } catch (e) { return ''; }
      }, onDelta, signal);
    },

    /* ---------- Groq ---------- */
    groqTest: function (key) {
      return jget('https://api.groq.com/openai/v1/models', { Authorization: 'Bearer ' + key }).then(function (d) {
        var ids = (d.data || []).map(function (m) { return m.id; });
        if (!ids.length) throw new Error('no models');
        var pick = pickGroq(ids);
        var vis = /(llama-4|llama-3\.2-.*vision|qwen.*vl|qwen3\.8|scout)/i.test(pick);
        return { model: pick, vision: vis, count: ids.length };
      });
    },
    groqChat: function (key, model, msgs, onDelta, signal) {
      return openaiChat('https://api.groq.com/openai/v1/chat/completions',
        { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, model, msgs, onDelta, signal);
    },

    /* ---------- OpenRouter ---------- */
    orTest: function (key) {
      return jget('https://openrouter.ai/api/v1/key', { Authorization: 'Bearer ' + key }).then(function () {
        return jget('https://openrouter.ai/api/v1/models');
      }).then(function (d) {
        var free = (d.data || []).filter(function (m) { return /:free$/.test(m.id); });
        if (!free.length) throw new Error('no free models');
        var pick = pickOR(free);
        var vis = false;
        free.forEach(function (m) {
          if (m.id === pick) {
            var mods = (m.architecture && m.architecture.input_modalities) || [];
            vis = mods.indexOf('image') >= 0;
          }
        });
        return { model: pick, vision: vis, count: free.length };
      });
    },
    orChat: function (key, model, msgs, onDelta, signal) {
      return openaiChat('https://openrouter.ai/api/v1/chat/completions', {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://toka-timer.github.io',
        'X-Title': 'Rafeeq El-Darb'
      }, model, msgs, onDelta, signal);
    }
  };

  function isPaidGemini(id) { return /pro|carbon|neon|helium|hydrogen|ultra/i.test(String(id)); }
  function isPaidGroq(id) { return /enterprise|muse-spark|minimax|whisper|orpheus|safeguard/i.test(String(id)); }

  function rankGemini(list, keepPaid) {
    var bad = /embedding|aqa|imagen|veo|tts|live|image|nano-banana|omni|genie|lyria|transcribe|decision/i;
    var ok = list.filter(function (n) { return !bad.test(n); });
    var freeOnly = ok.filter(function (n) { return !isPaidGemini(n); });
    if (!keepPaid && freeOnly.length) ok = freeOnly;      /* التلقائي ما يختارش موديل مدفوع */
    if (!ok.length) ok = list;
    function score(n) {
      var v = 0;
      if (/flash-lite|flash lite|flash_lite/i.test(n)) v += 100;
      else if (/flash/i.test(n)) v += 50;
      if (/pro|carbon|neon|helium|hydrogen|ultra/i.test(n)) v -= 60;
      if (/preview|experimental/i.test(n)) v -= 8;
      if (/latest/i.test(n)) v += 3;
      return v;
    }
    return ok.slice().sort(function (a, b) { return score(b) - score(a); });
  }

  function listModels(prov, key) {
    if (prov === 'gemini') {
      return jget('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(key)).then(function (d) {
        var list = (d.models || []).filter(function (m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0; })
          .map(function (m) { return String(m.name || '').replace(/^models\//, ''); });
        return rankGemini(list).filter(function (id) { return !isPaidGemini(id); }).map(function (id) { return { id: id, vision: true }; });
      });
    }
    if (prov === 'groq') {
      return jget('https://api.groq.com/openai/v1/models', { Authorization: 'Bearer ' + key }).then(function (d) {
        return (d.data || []).map(function (m) { return m.id; })
          .filter(function (id) { return !isPaidGroq(id); })
          .map(function (id) { return { id: id, vision: /(llama-4|vision|qwen.*vl|qwen3\.8|scout)/i.test(id) }; });
      });
    }
    return jget('https://openrouter.ai/api/v1/models').then(function (d) {
      return (d.data || []).filter(function (m) { return /:free$/.test(m.id); }).map(function (m) {
        var mods = (m.architecture && m.architecture.input_modalities) || [];
        return { id: m.id, vision: mods.indexOf('image') >= 0 };
      }).sort(function (a, b) { return (b.vision ? 1 : 0) - (a.vision ? 1 : 0); });
    });
  }

  function pickGemini(list) {
    var bad = /embedding|aqa|imagen|veo|tts|live|image|nano-banana|omni|genie|lyria|transcribe|decision/i;
    var ok = list.filter(function (n) { return !bad.test(n); });
    if (!ok.length) ok = list;
    function score(n) {
      var v = 0;
      if (/flash-lite|flash lite|flash_lite/i.test(n)) v += 100;
      else if (/flash/i.test(n)) v += 50;
      if (/pro|carbon|neon|helium|hydrogen|ultra/i.test(n)) v -= 60;
      if (/preview|experimental/i.test(n)) v -= 8;
      if (/latest/i.test(n)) v += 3;
      return v;
    }
    ok.sort(function (a, b) { return score(b) - score(a); });
    return ok[0];
  }
  function pickGroq(ids) {
    var want = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b', 'llama-3.1-8b-instant'];
    for (var i = 0; i < want.length; i++) if (ids.indexOf(want[i]) >= 0) return want[i];
    var ok = ids.filter(function (n) { return !/whisper|guard|tts|orpheus|safeguard|enterprise|muse-spark|minimax/i.test(n); });
    return ok[0] || ids[0];
  }
  function pickOR(free) {
    var want = ['google/gemma-4-31b-it:free', 'nvidia/nemotron-3.5-super-vl:free', 'google/gemma-4-26b-a4b-it:free'];
    var ids = free.map(function (m) { return m.id; });
    for (var i = 0; i < want.length; i++) if (ids.indexOf(want[i]) >= 0) return want[i];
    var vis = free.filter(function (m) {
      var mods = (m.architecture && m.architecture.input_modalities) || [];
      return mods.indexOf('image') >= 0;
    });
    return (vis[0] || free[0]).id;
  }

  function openaiChat(url, headers, model, msgs, onDelta, signal) {
    var out = msgs.map(function (m) {
      if (m.image) {
        return {
          role: m.role, content: [
            { type: 'text', text: m.text || 'اقرا الصورة دي.' },
            { type: 'image_url', image_url: { url: 'data:' + m.image.mime + ';base64,' + m.image.data } }
          ]
        };
      }
      return { role: m.role, content: m.text || '' };
    });
    var body = { model: model, stream: true, temperature: 0.35, max_tokens: 2400, messages: [{ role: 'system', content: sysPrompt() }].concat(out) };
    return sse(url, headers, body, function (o) {
      try {
        var d = o.choices && o.choices[0] && o.choices[0].delta;
        return (d && d.content) || '';
      } catch (e) { return ''; }
    }, onDelta, signal);
  }

  function sse(url, headers, body, pick, onDelta, signal) {
    return fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body), signal: signal }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          var e = new Error('http ' + r.status);
          e.status = r.status; e.body = t;
          e.kind = errKind(r.status, t);
          if (r.status === 429 || r.status === 402) {
            var info = parse429(t, r.headers.get('retry-after'));
            e.kind = info.kind; e.retry = info.retry;
          }
          throw e;
        });
      }
      if (!r.body || !r.body.getReader) {
        return r.text().then(function (t) {
          var out = '';
          t.split('\n').forEach(function (line) {
            var s = line.replace(/^data:\s*/, '').trim();
            if (!s || s === '[DONE]') return;
            try { var d = pick(JSON.parse(s)); if (d) { out += d; } } catch (e) {}
          });
          if (out && onDelta) onDelta(out);
          return out;
        });
      }
      var reader = r.body.getReader();
      var dec = new TextDecoder();
      var buf = '';
      var all = '';
      function pump() {
        return reader.read().then(function (res) {
          if (res.done) return all;
          buf += dec.decode(res.value, { stream: true });
          var idx;
          while ((idx = buf.indexOf('\n')) >= 0) {
            var line = buf.slice(0, idx).trim();
            buf = buf.slice(idx + 1);
            if (!line || line.indexOf('data:') !== 0) continue;
            var payload = line.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;
            try {
              var o = JSON.parse(payload);
              if (o.error) { var er = new Error('api'); er.kind = 'other'; er.body = JSON.stringify(o.error); throw er; }
              var d = pick(o);
              if (d) { all += d; if (onDelta) onDelta(d); }
            } catch (e) { if (e && e.kind) throw e; }
          }
          return pump();
        });
      }
      return pump();
    });
  }

  /* ---------- الصور ---------- */
  function shrink(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1100;
          var w = img.width, h = img.height;
          if (w > max || h > max) {
            var k = Math.min(max / w, max / h);
            w = Math.round(w * k); h = Math.round(h * k);
          }
          var cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          var url = cv.toDataURL('image/jpeg', 0.82);
          res({ mime: 'image/jpeg', data: url.split(',')[1], url: url });
        };
        img.onerror = function () { rej(new Error('img')); };
        img.src = fr.result;
      };
      fr.onerror = function () { rej(new Error('read')); };
      fr.readAsDataURL(file);
    });
  }

  /* ---------- رسم ---------- */
  function render() {
    var el = $('tabAsk'); if (!el) return;
    $('akPill').textContent = S.key ? (PROV[S.provider].name + ' · جاهز') : 'محتاج مفتاح';
    $('akPill').className = 'akpill' + (S.key ? '' : ' bad');
    $('akSetup').style.display = S.view === 'setup' ? 'block' : 'none';
    $('akAsk').style.display = S.view === 'ask' ? 'block' : 'none';
    $('akMine').style.display = S.view === 'mine' ? 'block' : 'none';
    $('akHist').style.display = S.view === 'hist' ? 'block' : 'none';
    var nb1 = $('akHistBtn'), nb2 = $('akMineBtn');
    if (nb1) nb1.className = 'aknavb' + (S.view === 'hist' ? ' on' : '');
    if (nb2) nb2.className = 'aknavb' + (S.view === 'mine' ? ' on' : '');
    if (S.view === 'setup') renderSetup();
    if (S.view === 'ask') renderAsk();
    if (S.view === 'mine') renderMine();
    if (S.view === 'hist') renderHist();
  }

  function renderSetup() {
    var p = PROV[S.provider];
    var step = S.step || 1;
    var h = '';
    h += '<div class="akwarn" style="margin:0 0 10px">مفتاحك بيتخزن على جهازك انت بس. مجاني، ومفيش سيرفر بيشوفه.</div>';
    h += '<div class="akdots"><i class="' + (step >= 1 ? 'on' : '') + '"></i><i class="' + (step >= 2 ? 'on' : '') + '"></i><i class="' + (step >= 3 ? 'on' : '') + '"></i></div>';

    if (step === 1) {
      h += '<div class="akprov">';
      ['gemini', 'groq', 'openrouter'].forEach(function (k) {
        var q = PROV[k];
        var sub = k === 'gemini' ? 'بجوجل، والمفتاح في دقيقة.' : k === 'groq' ? 'أسرع ردود.' : 'أكتر من موديل مجاني.';
        var ready = S.keys[k] ? '<span class="akb ok">مفتاحه محفوظ</span>' : '';
        h += '<button data-p="' + k + '" class="' + (S.provider === k ? 'on' : '') + '">'
          + '<span><b>' + q.name + '</b><small>' + sub + '</small></span>'
          + ready + '<span class="akb">' + q.badge + '</span></button>';
      });
      h += '</div>';
      h += '<div class="akwarn" style="margin:6px 0 0;font-size:11.5px">الموديل: ' + esc(S.pick[S.provider] || 'تلقائي') + ' · <a href="#" id="akPick" style="color:var(--teal)">اختيار الموديل</a></div>';
      h += '<div style="margin-top:14px"><button class="akbtn" id="akNext">كمّل</button></div>';
      h += '<button class="akkeys" id="akKeys">' + ICON.key
        + '<span class="tx"><b>مفاتيحك</b><small>مفاتيحك محفوظة على جهازك، ومش محتاجة تلزقي كل مرة</small></span>'
        + '<span class="st">' + ['gemini', 'groq', 'openrouter'].map(function (k) { return (S.keys[k] ? '✓' : '·') + ' ' + PROV[k].name; }).join('<br>') + '</span>'
        + '</button>';
      if (S.key) h += '<button class="aklink" id="akCancel">رجوع للمساعد</button>';
    }

    if (step === 2) {
      h += '<div class="aklab">افتح صفحة المفتاح ودوس على الزرار اللي في المربع المنقّط</div>';
      h += '<div class="akmock"><div class="akmockbar"><b>' + p.name + '</b><span>API keys</span></div>'
        + '<div class="akmockrow">اسم المفتاح</div>'
        + '<div class="akmockbtn ring">' + (S.provider === 'gemini' ? 'Create API key' : S.provider === 'groq' ? 'Create API Key' : 'Create Key') + '</div>'
        + '<div class="akmockcap">وبعدها انسخ المفتاح اللي هيظهر</div></div>';
      h += '<button class="akbtn" id="akOpen">افتح صفحة المفتاح ↗</button>';
      h += '<div style="margin-top:8px"><button class="akbtn alt" id="akNext">كمّل</button></div>';
      h += '<button class="aklink" id="akBack">رجوع</button>';
    }

    if (step === 3) {
      h += '<div class="aklab">الصق المفتاح هنا</div>';
      h += '<div class="akrow"><input class="akfield" id="akKey" type="password" placeholder="الصق المفتاح" value="' + esc(S.key) + '" autocomplete="off" spellcheck="false">'
        + '<button class="akico" id="akEye" type="button" aria-label="إظهار">' + ICON.eye + '</button>'
        + '<button class="akico" id="akPaste" type="button">لصق</button></div>';
      h += '<div class="akwarn">' + p.hint + '</div>';
      h += '<div id="akTestOut"></div>';
      h += '<button class="akbtn" id="akTest">جرّب واحفظ</button>';
      h += '<button class="aklink" id="akBack">رجوع</button>';
      h += '<div class="akwarn" style="font-size:11px">لو المفتاح بان لحد، امسحه من صفحة المزوّد واعمل جديد.</div>';
    }

    var box = $('akSetup');
    box.innerHTML = h;
    box.querySelectorAll('.akprov button').forEach(function (b) {
      b.onclick = function () { S.provider = b.getAttribute('data-p'); store(LSP, S.provider); applyPick(); S.key = S.keys[S.provider] || ''; renderSetup(); };
    });
    var pk = $('akPick'); if (pk) pk.onclick = function (e) { e.preventDefault(); renderPicker(); };
    var kk = $('akKeys'); if (kk) kk.onclick = function (e) { e.preventDefault(); renderKeys(); };
    var nx = $('akNext');
    if (nx) nx.onclick = function () { S.step = (S.step || 1) + 1; renderSetup(); };
    var bk = $('akBack');
    if (bk) bk.onclick = function () { S.step = Math.max(1, (S.step || 1) - 1); renderSetup(); };
    var cx = $('akCancel');
    if (cx) cx.onclick = function () { S.view = 'ask'; render(); };
    var op = $('akOpen');
    if (op) op.onclick = function () { window.open(PROV[S.provider].keyUrl, '_blank', 'noopener'); };
    var ey = $('akEye');
    if (ey) ey.onclick = function () { var i = $('akKey'); i.type = i.type === 'password' ? 'text' : 'password'; };
    var pa = $('akPaste');
    if (pa) pa.onclick = function () {
      if (!navigator.clipboard || !navigator.clipboard.readText) { $('akKey').focus(); return; }
      navigator.clipboard.readText().then(function (t) { $('akKey').value = (t || '').trim(); }).catch(function () { $('akKey').focus(); });
    };
    var ki = $('akKey');
    if (ki) ki.addEventListener('input', function () {});
    var tt = $('akTest');
    if (tt) tt.onclick = doTest;
  }

  function renderKeys() {
    var box = $('akSetup');
    var h = '<div class="akstepn">مفاتيحك · محفوظة على جهازك انت بس</div>';
    ['gemini', 'groq', 'openrouter'].forEach(function (k) {
      var has = !!S.keys[k];
      h += '<div class="akkeyrow">'
        + '<div class="tx"><b>' + PROV[k].name + '</b><small>' + (has ? 'مفتاح محفوظ ✓' : 'مفيش مفتاح') + '</small></div>'
        + (has ? '<button class="akico" data-use="' + k + '">استخدمه</button><button class="akico" data-del="' + k + '" aria-label="امسح">' + ICON.trash + '</button>' : '<button class="akico" data-add="' + k + '">' + ICON.key + ' ضيف</button>')
        + '</div>';
    });
    h += '<button class="aklink" id="akKeysBack">رجوع</button>';
    box.innerHTML = h;
    box.querySelectorAll('[data-use]').forEach(function (b) {
      b.onclick = function () {
        S.provider = b.getAttribute('data-use'); store(LSP, S.provider);
        applyPick(); S.key = S.keys[S.provider] || '';
        S.view = S.key ? 'ask' : 'setup'; S.step = S.key ? 1 : 3; render();
      };
    });
    box.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () { delKey(b.getAttribute('data-del')); renderKeys(); };
    });
    box.querySelectorAll('[data-add]').forEach(function (b) {
      b.onclick = function () {
        S.provider = b.getAttribute('data-add'); store(LSP, S.provider);
        applyPick(); S.key = ''; S.step = 3; renderSetup();
      };
    });
    $('akKeysBack').onclick = function () { renderSetup(); };
  }

  function renderPicker() {
    var box = $('akSetup');
    var prov = S.provider;
    box.innerHTML = '<div class="akstepn">موديلات ' + esc(PROV[prov].name) + ' (من قايمة المزوّد نفسه)</div>'
      + '<div id="akPickList"><div class="akok"><span class="aksp"></span> بجيب القايمة…</div></div>'
      + '<button class="aklink" id="akPickBack">رجوع</button>';
    $('akPickBack').onclick = function () { renderSetup(); };
    listModels(prov, S.key).then(function (list) {
      var autoId = prov === 'gemini' ? pickGemini(list.map(function (x) { return x.id; }))
        : prov === 'groq' ? pickGroq(list.map(function (x) { return x.id; }))
        : pickOR(list.map(function (x) { return { id: x.id, architecture: { input_modalities: x.vision ? ['image'] : ['text'] } }; }));
      var cur = S.pick[prov] || '';
      var h = '<div class="akprov">';
      h += '<button data-m="" class="' + (cur ? '' : 'on') + '"><span><b>تلقائي</b><small>التطبيق يختار أحسن موديل لوحده (المقترح: ' + esc(autoId || '') + ')</small></span></button>';
      list.forEach(function (m) {
        var badges = (m.id === autoId ? '<span class="akb">المقترح</span>' : '')
          + (m.vision ? '<span class="akb">بيقرا صور</span>' : '');
        h += '<button data-m="' + esc(m.id) + '" class="' + (cur === m.id ? 'on' : '') + '">'
          + '<span><b style="direction:ltr;text-align:left;font-size:13px">' + esc(m.id) + '</b></span>' + badges + '</button>';
      });
      h += '</div>';
      var L = $('akPickList');
      L.innerHTML = h;
      L.querySelectorAll('button[data-m]').forEach(function (b) {
        b.onclick = function () {
          var v = b.getAttribute('data-m');
          S.pick[prov] = v;
          store(LSPICK, S.pick);
          if (v) { S.model = v; store(LSM, v); } else { S.model = ''; store(LSM, ''); }
          renderSetup();
        };
      });
    }).catch(function (e) {
      var k = (e && e.kind) || (e && e.status ? errKind(e.status, e.body) : 'net');
      var el = $('akPickList');
      if (el) el.innerHTML = '<div class="akerr">' + (k === 'key' ? 'المفتاح مش مقبول، فمش قادر أجيب القايمة.' : 'مقدرتش أجيب قايمة الموديلات. جرّب تاني.') + '</div>';
    });
  }

  function doTest() {
    var key = ($('akKey').value || '').trim();
    var out = $('akTestOut');
    if (!key) { out.innerHTML = '<div class="akerr">الصق المفتاح الأول.</div>'; return; }
    if (!navigator.onLine) { out.innerHTML = '<div class="akerr">مفيش نت دلوقتي. جرّب لما النت يرجع.</div>'; return; }
    out.innerHTML = '<div class="akok"><span class="aksp"></span> بجرّب المفتاح…</div>';
    var t = S.provider === 'gemini' ? API.geminiTest : S.provider === 'groq' ? API.groqTest : API.orTest;
    t(key).then(function (r) {
      setKey(S.provider, key);
      S.model = r.model; S.vision = !!r.vision;
      store(LSM, S.model); store(LSV, S.vision);
      if (r.models) { S.models = r.models; store(LSM2, S.models); }
      setTimeout(function () { S.step = 1; S.view = 'ask'; render(); }, 700);
      out.innerHTML = '<div class="akok">✅ شغال تمام. الموديل: ' + esc(r.model) + (r.vision ? '' : ' (من غير صور)') + '</div>';
    }).catch(function (e) {
      var k = e.kind || errKind(e.status, e.body);
      var msg = k === 'key' ? 'المفتاح مش مقبول. اتأكد إنك نسخته كله من أوله لآخره.'
        : k === 'daily' ? 'المفتاح شغال بس خلص الحد المجاني بتاع النهارده. بيرجع بكرة الصبح، أو استخدم مزوّد تاني.'
        : k === 'ratelimit' ? 'المفتاح شغال، بس المزوّد مشغول دلوقتي (طلبات كتير في الدقيقة). جرّب بعد دقيقة.'
        : k === 'net' ? 'مفيش نت.'
        : 'مقدرتش أتأكد من المفتاح. جرّب تاني، ولو حصل تاني غيّر المزوّد.';
      out.innerHTML = '<div class="akerr">' + msg + '<div style="font-size:11px;opacity:.7;margin-top:6px">' + esc(String(e.status || '')) + '</div></div>';
    });
  }

  function renderAsk() {
    var box = $('akAsk'); if (!box) return;
    if (!S.key) {
      box.innerHTML = '<div class="akcard"><b>المساعد محتاج مفتاح عشان يشتغل.</b>'
        + '<p class="akwarn">الخطوة بتاخد دقيقتين، والمفتاح مجاني وبيتحفظ على جهازك.</p>'
        + '<button class="akbtn" id="akGoSetup">ظبّط المساعد</button></div>';
      $('akGoSetup').onclick = function () { S.view = 'setup'; render(); };
      return;
    }
    var h = '<div class="akwrap">';
    h += '<div class="aksubjrow"><button class="aksubj" id="akSubjBtn" type="button">' + (S.subj ? esc(subjName(S.subj)) : 'اختار المادة') + ' ▾</button>'
      + (S.conv.length ? '<button class="akico" id="akNewTop" type="button">+ جديد</button>' : '') + '</div>';
    h += '<div class="aklog" id="akLog" data-gk></div>';
    h += '<div id="akState"></div>';
    if (!S.conv.length) {
      h += '<div style="text-align:center;color:var(--ink2);font-size:13.5px;line-height:1.9;margin:6px 0 2px">اسأل في أي حاجة مش فهمها.<br>اكتب سؤالك، أو صوّر الصفحة من الكتاب، أو سجّل صوتك.</div>';
      h += '<div class="akchips" id="akSug">'
        + '<button data-s="اشرحلي قانون أوم ببساطة">اشرحلي قانون أوم ببساطة</button>'
        + '<button data-s="إيه الفرق بين الحمض والقاعدة؟">إيه الفرق بين الحمض والقاعدة؟</button>'
        + '<button data-s="امتحنّي في درس النهارده ٥ أسئلة">امتحنّي ٥ أسئلة</button></div>';
    }
    h += '<div class="akcomposer">'
      + '<textarea class="akfield rtl" id="akQ" placeholder="اكتب سؤالك…"></textarea>'
      + '<div id="akThumb"></div>'
      + '<div id="akAudio"></div>'
      + '<div class="akwarn" id="akMicTip" style="display:none;margin:6px 0 0;font-size:11.5px;color:#b4453f">● بتسجّل… <b id="akRecT">0:00</b> — دوس المربع الأحمر لما تخلّص.</div>'
      + '<div class="akcbtns">'
      + '<button id="akPhoto" type="button" aria-label="كاميرا">' + ICON.cam + '</button>'
      + '<button id="akGal" type="button" aria-label="من المعرض">' + ICON.pic + '</button>'
      + '<button id="akMic" type="button" aria-label="صوت">' + ICON.mic + '</button>'
      + '<button class="send" id="akSend" type="button" aria-label="إرسال">' + ICON.send + '</button>'
      + '</div></div></div>';
    h += '<input type="file" id="akFile" accept="image/*" style="display:none">';
    h += '<input type="file" id="akFileCam" accept="image/*" capture="environment" style="display:none">';
    box.innerHTML = h;

    paintLog();
    paintPhoto();
    paintAudio();

    box.querySelectorAll('#akSug button').forEach(function (b) {
      b.onclick = function () { $('akQ').value = b.getAttribute('data-s'); ask(); };
    });
    $('akSend').onclick = function () { ask(); };
    $('akQ').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } });
    $('akSubjBtn').onclick = function () { subjSheet(null); };
    var nt = $('akNewTop');
    if (nt) nt.onclick = function () { hNew(true); };
    $('akPhoto').onclick = function () { camOpen(); };
    $('akGal').onclick = function () {
      if (!S.vision) { state('vision'); return; }
      var f = $('akFile'); if (f) f.click();
    };
    var pick = function (input) {
      var f = this.files && this.files[0]; if (!f) return;
      shrink(f).then(function (im) {
        S.photo = im;
        paintPhoto();
      }).catch(function () { state('photoerr'); });
      this.value = '';
    };
    $('akFile').onchange = pick;
    $('akFileCam').onchange = pick;
    $('akMic').onclick = mic;
  }

  function paintLog() {
    var log = $('akLog'); if (!log) return;
    var h = '';
    S.conv.forEach(function (m) {
      if (m.role === 'user') {
        if (m.hidden) return;
        h += '<div class="akq">' + esc(m.text || '')
          + (m.image ? '<img src="data:' + m.image.mime + ';base64,' + m.image.data + '">' : '')
          + (m.ph && !m.image ? '<span class="akph">صورة (مش محفوظة في السجل)</span>' : '')
          + (m.v ? '<span class="akph">سؤال صوتي</span>' : '')
          + '</div>';
      } else {
        h += '<div class="aka">' + renderAnswer(m.text) + '</div>';
        if (!m.live && m.text) {
          h += '<div class="akacts">'
            + '<button class="main" data-save="' + m.i + '">' + ICON.save + ' حفظ في أسئلتي</button>'
            + '<button data-copy="' + m.i + '">' + ICON.copy + ' نسخ</button>'
            + '<button data-new="1">' + ICON.plus + ' سؤال جديد</button>'
            + '</div>';
          h += '<div class="akchips"><button data-teacher="1">❓ المستر قال غير كده</button></div>';
        }
        if (m.live) h += '<button class="akstop" id="akStop">وقّف</button>';
      }
    });
    log.innerHTML = h;
    log.querySelectorAll('[data-save]').forEach(function (b) { b.onclick = function () { saveQ(+b.getAttribute('data-save')); }; });
    log.querySelectorAll('[data-copy]').forEach(function (b) {
      b.onclick = function () {
        var i = +b.getAttribute('data-copy');
        var t = cleanMd((S.conv[i] && S.conv[i].text) || '');
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { b.textContent = '✅ اتنسخ'; }, function () {});
      };
    });
    log.querySelectorAll('[data-new]').forEach(function (b) { b.onclick = function () { S.conv = []; S.photo = null; renderAsk(); }; });
    log.querySelectorAll('[data-teacher]').forEach(function (b) { b.onclick = function () { ask('المستر قال غير كده. راجع المسألة من الأول بنفسك خطوة بخطوة وقارن. لو إجابتك صح قول إنك متأكد واشرح ليه ووقّف على موقفك، ولو غلط صحّح. ممنوع تعتذر قبل المراجعة، وممنوع تغيّر إجابتك لمجرد إني اعترضت.'); }; });
    var st = $('akStop'); if (st) st.onclick = function () { try { S.ctrl.abort(); } catch (e) {} };
    if (log.lastElementChild) log.lastElementChild.scrollIntoView({ block: 'nearest' });
  }

  /* منظّف: بيشيل بقايا Markdown وLaTeX لو الموديل ما اتبعش القاعدة */
  var SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', 'n': 'ₙ', 'x': 'ₓ' };
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', 'n': 'ⁿ' };
  var GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', Sigma: 'Σ', tau: 'τ', phi: 'φ', omega: 'ω', Omega: 'Ω' };

  function sub(s) { return String(s).replace(/./g, function (c) { return SUB[c] || c; }); }
  function sup(s) { return String(s).replace(/./g, function (c) { return SUP[c] || c; }); }

  function texToText(x) {
    var s = String(x);
    /* أوامر بسيطة */
    var map = {
      '\\\\rightarrow': '→', '\\\\to': '→', '\\\\longrightarrow': '→', '\\\\leftarrow': '←',
      '\\\\rightleftharpoons': '⇌', '\\\\leftrightharpoons': '⇌', '\\\\rightleftarrows': '⇌',
      '\\\\leftrightarrow': '↔', '\\\\times': '×', '\\\\cdot': '·', '\\\\div': '÷',
      '\\\\pm': '±', '\\\\approx': '≈', '\\\\le': '≤', '\\\\leq': '≤', '\\\\ge': '≥', '\\\\geq': '≥',
      '\\\\neq': '≠', '\\\\ne': '≠', '\\\\degree': '°', '\\\\circ': '°', '\\\\infty': '∞',
      '\\\\sum': '∑', '\\\\propto': '∝', '\\\\%': '%'
    };
    Object.keys(map).forEach(function (k) { s = s.replace(new RegExp(k, 'g'), map[k]); });
    /* كسور */
    s = s.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '$1/$2');
    s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
    /* نصوص جوه \text{} و \mathrm{} */
    s = s.replace(/\\(?:text|mathrm|mathbf|mathit|ce|pu|operatorname)\s*\{([^{}]*)\}/g, '$1');
    /* أس ورمز درجة */
    s = s.replace(/\^\s*\{?\s*\\circ\s*\}?/g, '°');
    s = s.replace(/\^\s*\{([^{}]*)\}/g, function (_, d) { return sup(d); });
    s = s.replace(/\^([0-9+\-n])/g, function (_, d) { return sup(d); });
    s = s.replace(/_\s*\{([^{}]*)\}/g, function (_, d) { return sub(d); });
    s = s.replace(/_([0-9nx+\-])/g, function (_, d) { return sub(d); });
    /* حروف يونانية */
    Object.keys(GREEK).forEach(function (k) { s = s.replace(new RegExp('\\\\' + k + '(?![a-zA-Z])', 'g'), GREEK[k]); });
    /* درجة بعد ما \circ اتحول */
    s = s.replace(/\^\s*°/g, '°');
    s = s.replace(/\^([abcdn])/g, function (_, d) { return ({ a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', n: 'ⁿ' })[d]; });
    s = s.replace(/_([A-Za-z])/g, '$1');
    /* أي أمر متبقي: نشيله ونبني محتواه لو فيه */
    s = s.replace(/\\[a-zA-Z]+/g, '');
    s = s.replace(/\\([{}$%&#_])/g, '$1');
    s = s.replace(/[{}]/g, '');
    s = s.replace(/\s+/g, ' ');
    return s;
  }

  function cleanMd(t) {
    if (!t) return '';
    var s = String(t);
    s = s.replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '');
    s = s.replace(/`([^`]*)`/g, '$1');
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, function (_, x) { return texToText(x); });
    s = s.replace(/\$([^$\n]+)\$/g, function (_, x) { return texToText(x); });
    s = s.replace(/\\\[([\s\S]*?)\\\]/g, function (_, x) { return texToText(x); });
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, function (_, x) { return texToText(x); });
    s = s.replace(/^\s{0,3}#{1,6}\s*/gm, '');
    s = s.replace(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/gm, '');
    s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
    s = s.replace(/__([^_]+)__/g, '$1');
    s = s.replace(/\*([^*\n]+)\*/g, '$1');
    s = s.replace(/\\[a-zA-Z]+/g, function (m) { return texToText(m); });
    s = s.replace(/^\s*[-*+]\s+/gm, '• ');
    s = s.replace(/([A-Za-z])_([0-9])/g, function (_, a, d) { return a + sub(d); });
    s = s.replace(/([A-Za-z])_([A-Za-z])/g, '$1$2');
    s = s.replace(/([A-Za-z0-9])\^([0-9])/g, function (_, a, d) { return a + sup(d); });
    s = s.replace(/[ \t]+$/gm, '');
    s = s.replace(/([0-9A-Za-z\[\]\.][0-9A-Za-z\[\]\.\s×÷=+\-⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]*\s*[×÷=]\s*[0-9A-Za-z\[\]\.\s×÷=+\-⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]+)/g, '\u2066$1\u2069');
    return s;
  }

  function renderAnswer(txt) {
    if (!txt) return '<span class="aksp"></span>';
    var lines = cleanMd(txt).split('\n');
    var blocks = [];      /* {t:'p'|'law'|'steps', h:label, body:[], items:[]} */
    var cur = { t: 'p', h: '', body: [], items: [] };
    function push() {
      if (!cur.body.length && !cur.items.length) return;
      blocks.push(cur);
      cur = { t: 'p', h: '', body: [], items: [] };
    }
    lines.forEach(function (raw) {
      var l = raw.trim();
      if (!l) { if (cur.t === 'p') cur.body.push(''); return; }
      var m = /^(القاعدة|القانون|خطوات الحل|الخطوات|خد بالك|ملاحظة)\s*:?\s*(.*)$/.exec(l);
      if (m) {
        push();
        var title = m[1];
        cur.h = (title === 'الخطوات') ? 'خطوات الحل' : title;
        cur.t = (title === 'القانون') ? 'law' : (title === 'خطوات الحل' || title === 'الخطوات') ? 'steps' : 'p';
        if (m[2]) {
          if (cur.t === 'steps') cur.items.push(m[2].replace(/^[\d\u0660-\u0669]+[\.\)\-]\s*/, ''));
          else cur.body.push(m[2]);
        }
        return;
      }
      if (cur.t === 'steps') {
        cur.items.push(l.replace(/^[\d\u0660-\u0669]+[\.\)\-]\s*/, ''));
        return;
      }
      cur.body.push(l);
    });
    push();
    var out = '';
    blocks.forEach(function (b) {
      if (b.t === 'law') {
        out += '<div class="sec"><h4>' + esc(b.h || 'القانون') + '</h4><div class="law">' + esc(b.body.join(' ')) + '</div></div>';
      } else if (b.t === 'steps') {
        out += '<div class="sec"><h4>' + esc(b.h || 'خطوات الحل') + '</h4><ol class="steps">'
          + b.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>';
      } else if (b.h) {
        out += '<div class="sec"><h4>' + esc(b.h) + '</h4><div>' + esc(b.body.join('\n')).replace(/\n/g, '<br>') + '</div></div>';
      } else {
        out += '<div class="sec">' + esc(b.body.join('\n')).replace(/\n/g, '<br>') + '</div>';
      }
    });
    return out;
  }

  function state(kind, opt) {
    var box = $('akState'); if (!box) return;
    var m = {
      novoice: ['المايك مش مدعوم في المتصفح ده.', 'افتح التطبيق في كروم، أو اكتب سؤالك.'],
      nomicauth: ['محتاج إذن المايك.', 'من إعدادات المتصفح، اسمح للتطبيق بالمايك وجرّب تاني.'],
      vision: ['الصور مش متاحة على ' + PROV[S.provider].name + '.', 'اكتب سؤالك أو غيّر المزوّد لـ Gemini أو OpenRouter من ⚙️.'],
      photoerr: ['مقدرتش أقرا الصورة.', 'جرّب صورة تانية أو اكتب السؤال.'],
      key: ['المفتاح مش مقبول.', 'غيّر المفتاح من ⚙️.'],
      ratelimit: ['المزوّد مشغول دلوقتي (عدد طلبات كتير في وقت قصير).', 'استنى دقيقة وجرّب تاني. مش حد النهارده، ده حد الدقيقة بس. أو غيّر المزوّد من الإعدادات (OpenRouter عنده allowance أوسع في الدقيقة).'],
      daily: ['خلص الحد المجاني بتاع النهارده.', 'المزوّد بيرجّع الحد بعد ١٢ بالليل بتوقيت كاليفورنيا، يعني حوالي ١٠ الصبح بتوقيت مصر. تقدر تجرّب مزوّد تاني من ⚙️.'],
      net: ['مفيش إنترنت.', 'المساعد محتاج نت. أسئلتك المحفوظة بتتفتح عادي من «أسئلتي».'],
      server: ['المزوّد مش راد دلوقتي.', 'جرّب تاني بعد شوية أو غيّر المزوّد.'],
      other: ['حصلت مشكلة.', 'جرّب تاني، ولو حصل تاني غيّر المزوّد من ⚙️.'],
      full: ['مساحة التطبيق على الجهاز امتلت.', 'امسح محادثة أو سؤال قديم من السجل، أو نزّل نسخة من بياناتك بكود النقل، وجرّب تاني.']
    }[kind] || ['حصلت مشكلة.', 'جرّب تاني.'];
    box.innerHTML = '<div class="akerr"><b>' + esc(m[0]) + '</b><br>' + esc(m[1])
      + (kind === 'ratelimit' ? ' <button class="akico" id="akRetry" style="margin-top:6px">جرّب تاني دلوقتي</button>' : '')
      + ' <button class="akico" id="akFix" style="margin-top:6px">الإعداد ⚙️</button></div>';
    var f = $('akFix'); if (f) f.onclick = function () { S.view = 'setup'; render(); };
    var rt = $('akRetry');
    if (rt) rt.onclick = function () {
      box.innerHTML = '';
      var q = S.conv.length ? S.conv[0] : null;
      if (q) { ask(q.text); }
    };
  }

  var REC_MAX = 25000;

  function fmtT(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + pad(sec % 60); }

  function micUI(on) {
    var b = $('akMic');
    if (!b) return;
    b.innerHTML = on
      ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>'
      : ICON.mic;
    b.style.background = on ? '#b4453f' : '';
    b.style.color = on ? '#fff' : '';
    b.style.borderColor = on ? '#b4453f' : '';
    var tip = $('akMicTip');
    if (tip) tip.style.display = on ? 'block' : 'none';
  }

  function micTick() {
    if (!S.rec) return;
    var el = $('akRecT');
    if (el) el.textContent = fmtT((Date.now() - S.rec.t0) / 1000);
  }

  function micStop() {
    var r = S.rec;
    if (!r) return;
    if (r.timer) clearInterval(r.timer);
    if (r.cap) clearTimeout(r.cap);
    micUI(false);
    try { if (r.mr && r.mr.state !== 'inactive') r.mr.stop(); } catch (e) {}
  }

  function mic() {
    if (S.rec) { micStop(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') { state('novoice'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      var mr;
      try { mr = new MediaRecorder(st); } catch (e) { mr = null; }
      if (!mr) {
        try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e2) {}
        state('novoice');
        return;
      }
      S.rec = { st: st, mr: mr, chunks: [], t0: Date.now(), timer: 0, cap: 0 };
      mr.ondataavailable = function (e) { if (e.data && e.data.size && S.rec) S.rec.chunks.push(e.data); };
      mr.onstop = function () {
        var r = S.rec;
        if (!r) return;
        try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e3) {}
        var blob = null;
        try { blob = new Blob(r.chunks, { type: (r.mr && r.mr.mimeType) || 'audio/webm' }); } catch (e4) { blob = null; }
        var ms = Date.now() - r.t0;
        S.rec = null;
        if (!blob || !blob.size) { state('novoice'); return; }
        if (ms < 700) return;
        S.audio = { url: URL.createObjectURL(blob), blob: blob, ms: ms, state: 'idle', text: '' };
        paintAudio();
        transcribe();
      };
      mr.start();
      S.rec.timer = setInterval(micTick, 300);
      S.rec.cap = setTimeout(function () { micStop(); }, REC_MAX);
      micUI(true);
      micTick();
    }).catch(function (e) {
      var n = e && e.name;
      if (n === 'NotAllowedError' || n === 'SecurityError') state('nomicauth');
      else state('novoice');
    });
  }

  function paintAudio() {
    var box = $('akAudio');
    if (!box) return;
    var a = S.audio;
    if (!a) { box.innerHTML = ''; return; }
    var note = a.state === 'busy' ? 'بيحوّل الكلام لكلام مكتوب…'
      : a.state === 'done' ? 'اتحوّل وحطيته في الخانة — راجعه وعدّله لو محتاج.'
      : a.state === 'fail' ? (a.err === 'prov'
          ? 'المزوّد اللي اخترته مش بيحوّل الصوت. غيّر المزوّد لـ Gemini من ⚙️، أو اكتب سؤالك.'
          : a.err === 'rate' ? 'المزوّد مشغول دلوقتي. استنى شوية وجرّب تحوّله تاني.'
          : 'التسجيل اتسجل، بس مقدرتش أحوّله لكلام. النت كان ضعيف — جرّب تاني أو اكتب سؤالك.')
      : '';
    var h = '<div class="akacl"><button class="pl" id="akPlay" type="button" aria-label="شغّل">▶</button>'
      + '<span>تسجيل ' + fmtT(a.ms / 1000) + '</span>'
      + (a.state === 'fail' ? '<button class="akico" id="akTx" type="button">جرّب تاني</button>' : '')
      + '<button class="akico" id="akAx" type="button" aria-label="مسح">✕</button></div>';
    if (note) h += '<div class="akwarn" id="akASt">' + esc(note) + '</div>';
    box.innerHTML = h;
    var pl = $('akPlay');
    if (pl) pl.onclick = function () { try { new Audio(a.url).play(); } catch (e) {} };
    var tx = $('akTx');
    if (tx) tx.onclick = function () { transcribe(); };
    var ax = $('akAx');
    if (ax) ax.onclick = function () { S.audio = null; paintAudio(); };
  }

  function b64u8(u8) {
    var out = '', CH = 0x8000;
    for (var i = 0; i < u8.length; i += CH) out += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return btoa(out);
  }

  /* التسجيل بيتحوّل WAV 16k مونو عشان أي مزوّد يقبله */
  function toWav(blob) {
    return new Promise(function (res, rej) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx || !blob || !blob.arrayBuffer) { rej(new Error('noconv')); return; }
      blob.arrayBuffer().then(function (ab) {
        var ctx;
        try { ctx = new Ctx(); } catch (e) { rej(e); return; }
        var done = false;
        function finish(buf) {
          if (done) return; done = true;
          try {
            var sr = 16000;
            var ch = buf.getChannelData(0);
            if (buf.numberOfChannels > 1) {
              var c2 = buf.getChannelData(1);
              for (var k = 0; k < ch.length; k++) ch[k] = (ch[k] + c2[k]) / 2;
            }
            var ratio = buf.sampleRate / sr;
            var len = Math.max(1, Math.floor(ch.length / ratio));
            var pcm = new ArrayBuffer(44 + len * 2);
            var v = new DataView(pcm);
            function ws(o, str) { for (var i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); }
            ws(0, 'RIFF'); v.setUint32(4, 36 + len * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
            v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
            v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
            ws(36, 'data'); v.setUint32(40, len * 2, true);
            var off = 44;
            for (var j = 0; j < len; j++) {
              var x = ch[Math.floor(j * ratio)] || 0;
              if (x > 1) x = 1; if (x < -1) x = -1;
              v.setInt16(off, x < 0 ? x * 0x8000 : x * 0x7FFF, true);
              off += 2;
            }
            try { ctx.close(); } catch (e2) {}
            var u8 = new Uint8Array(pcm);
            res({ b64: b64u8(u8), blob: new Blob([u8], { type: 'audio/wav' }) });
          } catch (e3) { rej(e3); }
        }
        try {
          var p = ctx.decodeAudioData(ab, finish, function (e) { if (!done) rej(e || new Error('decode')); });
          if (p && p.then) p.then(finish).catch(function (e) { if (!done) rej(e); });
        } catch (e) { rej(e); }
      }).catch(rej);
    });
  }

  function gemTranscribe(b64) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(S.model) + ':generateContent?key=' + encodeURIComponent(S.key);
    var body = {
      contents: [{ role: 'user', parts: [
        { text: 'فرّغ التسجيل ده لنص عربي مصري بالحرف زي ما اتقال، من غير شرح ولا إضافات ولا ترجمة. لو مفيش كلام واضح اكتب: مفيش كلام واضح.' },
        { inline_data: { mime_type: 'audio/wav', data: b64 } }
      ] }],
      generationConfig: { temperature: 0, maxOutputTokens: 800 }
    };
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; e.body = t; throw e; }
        var o = JSON.parse(t);
        var c = o.candidates && o.candidates[0];
        var p = c && c.content && c.content.parts;
        return p ? p.map(function (x) { return x.text || ''; }).join('') : '';
      });
    });
  }

  function groqTranscribe(blob) {
    var fd = new FormData();
    fd.append('file', blob, 'q.wav');
    fd.append('model', 'whisper-large-v3-turbo');
    fd.append('language', 'ar');
    fd.append('response_format', 'json');
    return fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + S.key }, body: fd
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; e.body = t; throw e; }
        try { return JSON.parse(t).text || ''; } catch (x) { return ''; }
      });
    });
  }

  function transcribe() {
    var a = S.audio;
    if (!a) return;
    a.state = 'busy'; a.err = ''; paintAudio();
    var p = S.provider;
    if (p !== 'gemini' && p !== 'groq') { a.state = 'fail'; a.err = 'prov'; paintAudio(); return; }
    var prep = (p === 'gemini' && !S.model) ? pickModel() : Promise.resolve();
    prep.then(function () { return toWav(a.blob); }).then(function (w) {
      a.wav = w;
      return p === 'gemini' ? gemTranscribe(w.b64) : groqTranscribe(w.blob);
    }).then(function (txt) {
      txt = String(txt || '').trim();
      if (!txt) throw new Error('empty');
      a.state = 'done'; a.text = txt;
      var q = $('akQ');
      if (q) q.value = (q.value.replace(/\s+$/, '') ? q.value.replace(/\s+$/, '') + ' ' : '') + txt;
      paintAudio();
    }).catch(function (e) {
      a.state = 'fail';
      a.err = (e && e.status === 429) ? 'rate' : 'net';
      paintAudio();
    });
  }

  /* ---------- الكاميرا ---------- */
  function camClose() {
    try { if (S.cam) S.cam.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    S.cam = null;
    var ov = $('akCam');
    if (ov) ov.remove();
  }

  function camOpen() {
    if (!S.vision) { state('vision'); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { camFail(); return; }
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1600 }, height: { ideal: 1600 } },
      audio: false
    }).then(function (st) { S.cam = st; camShow(st); }).catch(function () { camFail(); });
  }

  function camShow(st) {
    var ov = document.createElement('div');
    ov.id = 'akCam';
    ov.className = 'akov dark';
    ov.innerHTML = '<div class="akcam">'
      + '<div class="akcamh"><button class="akx" id="akCamX" type="button">✕</button><span>صوّر الصفحة</span><button class="akx" id="akCamG" type="button">المعرض</button></div>'
      + '<video id="akVid" playsinline autoplay muted></video>'
      + '<div class="akcamb"><button id="akShot" type="button" aria-label="صوّر"><i></i></button></div>'
      + '<div class="akcamw" id="akCamW">ثبّت الورقة في النور ودوس الدايرة</div></div>';
    document.body.appendChild(ov);
    var v = $('akVid');
    try { v.srcObject = st; } catch (e) {}
    $('akCamX').onclick = camClose;
    $('akCamG').onclick = function () { camClose(); var f = $('akFile'); if (f) f.click(); };
    $('akShot').onclick = function () {
      var w = v.videoWidth || 0, hh = v.videoHeight || 0;
      if (!w || !hh) {
        var m = $('akCamW');
        if (m) m.textContent = 'الكاميرا لسه بتفتح… استنى ثانية وجرّب تاني.';
        return;
      }
      var max = 1100, k = Math.min(1, max / Math.max(w, hh));
      var cw = Math.round(w * k), chh = Math.round(hh * k);
      var cv = document.createElement('canvas');
      cv.width = cw; cv.height = chh;
      cv.getContext('2d').drawImage(v, 0, 0, cw, chh);
      var url = cv.toDataURL('image/jpeg', 0.82);
      S.photo = { mime: 'image/jpeg', data: url.split(',')[1], url: url };
      camClose();
      paintPhoto();
    };
  }

  function camFail() {
    var ov = document.createElement('div');
    ov.id = 'akCam';
    ov.className = 'akov';
    ov.innerHTML = '<div class="aksheet"><div class="aksh">الكاميرا مش فتحت</div>'
      + '<div class="akwarn" style="margin:0 0 10px;font-size:12.5px">المتصفح مش سامح للتطبيق بالكاميرا، أو الجهاز مش مديها. جرّب من كاميرا الموبايل، أو اختار صورة من المعرض.</div>'
      + '<button class="akbtn" id="akCamSys" type="button">كاميرا الموبايل</button>'
      + '<button class="akbtn alt" id="akCamGal" type="button" style="margin-top:8px">من المعرض</button>'
      + '<button class="aklink" id="akCamX2" type="button">إلغاء</button></div>';
    document.body.appendChild(ov);
    $('akCamSys').onclick = function () { ov.remove(); var f = $('akFileCam'); if (f) f.click(); };
    $('akCamGal').onclick = function () { ov.remove(); var f = $('akFile'); if (f) f.click(); };
    $('akCamX2').onclick = function () { ov.remove(); };
  }

  function paintPhoto() {
    var t = $('akThumb');
    if (!t) return;
    if (!S.photo) { t.innerHTML = ''; return; }
    t.innerHTML = '<div class="akthumb"><img src="' + S.photo.url + '"> صورة مرفقة <button class="akico" id="akRm" type="button">✕</button></div>';
    $('akRm').onclick = function () { S.photo = null; paintPhoto(); };
  }

  function ask(forced) {
    if (S.busy) return;
    if (!S.subj) { subjSheet(function () { ask(forced); }); return; }
    var q = (typeof forced === 'string' ? forced : '') || (($('akQ') && $('akQ').value) || '').trim();
    var img = S.photo;
    if (!q && !img) return;
    if (!navigator.onLine) { state('net'); return; }
    if (!S.cur) {
      S.cur = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      S.curT = Date.now();
      try { store(LSCUR, S.cur); } catch (e) {}
    }
    var text = q || 'اقرا الصورة دي وقولي إيه المطلوب فيها.';
    var first = !S.conv.length;
    S.conv.push({ role: 'user', text: text, image: img || null, t: Date.now() });
    var ai = S.conv.length;
    S.conv.push({ role: 'assistant', text: '', live: true, i: ai });
    S.lastText = text;
    S.triedAlt = false;
    S.fetchedModels = false;
    S.photo = null; if ($('akThumb')) $('akThumb').innerHTML = '';
    if ($('akState')) $('akState').innerHTML = '';
    S.busy = true;
    var sug = $('akSug'); if (sug) sug.remove();
    if (first) { renderAsk(); if ($('akQ')) $('akQ').value = ''; }
    else paintLog();
    hSave();
    request(0);
  }

  function migrateKeys() {
    try {
      var old = read(LSK, '');
      if (old && !S.keys[S.provider]) { S.keys[S.provider] = old; store(LSKEYS, S.keys); }
      if (old) { store(LSK, ''); }
      S.key = S.keys[S.provider] || '';
    } catch (e) {}
  }

  function setKey(prov, v) { S.keys[prov] = v; store(LSKEYS, S.keys); if (prov === S.provider) S.key = v; }
  function delKey(prov) { delete S.keys[prov]; store(LSKEYS, S.keys); if (prov === S.provider) { S.key = ''; store(LSK, ''); } }

  function applyPick() {
    var v = (S.pick && S.pick[S.provider]) || '';
    if (v) { S.model = v; }
  }

  function pickModel() {
    var t = S.provider === 'gemini' ? API.geminiTest : S.provider === 'groq' ? API.groqTest : API.orTest;
    return t(S.key).then(function (r) {
      S.model = r.model; S.vision = !!r.vision;
      S.models = r.models || [];
      store(LSM, S.model); store(LSV, S.vision); store(LSM2, S.models);
      return r.model;
    });
  }

  function request(attempt) {
    if (!S.model) {
      pickModel().then(function () { request(attempt); }).catch(function (e) {
        var k = (e && e.kind) || (e && e.status ? errKind(e.status, e.body) : 'net');
        S.conv.pop(); S.busy = false; paintLog(); try { hSave(); } catch (x) {} state(k);
      });
      return;
    }
    var msgs = S.conv.filter(function (m) { return !m.live; }).map(function (m) { return { role: m.role, text: m.text, image: m.image }; });
    var fn = S.provider === 'gemini' ? API.geminiChat : S.provider === 'groq' ? API.groqChat : API.orChat;
    var acc = '';
    var last = S.conv[S.conv.length - 1];
    last.text = '';
    S.ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    fn(S.key, S.model, msgs, function (d) {
      acc += d;
      last.text = acc;
      var log = $('akLog');
      if (log && log.lastElementChild && log.lastElementChild.classList.contains('aka')) {
        log.lastElementChild.innerHTML = renderAnswer(acc);
      }
    }, S.ctrl ? S.ctrl.signal : undefined).then(function (full) {
      last.text = full || acc; last.live = false;
      S.busy = false;
      try { hSave(); } catch (x) {}
      if ($('akQ') && $('akQ').value === S.lastText) $('akQ').value = '';
      try { paintLog(); } catch (x) {}
      if (!last.text) state('other');
    }).catch(function (e) {
      if (e && e.name === 'AbortError') {
        last.live = false;
        if (!last.text) S.conv.pop();
        S.busy = false;
        paintLog();
        try { hSave(); } catch (x) {}
        return;
      }
      var k = (e && e.kind) || (e && e.status ? errKind(e.status, e.body) : 'net');
      if (k === 'ratelimit') {
        /* لو معندناش قايمة موديلات، نجيبها مرة واحدة (نداء قايمة مش توليد) عشان نجرب موديل تاني */
        if (S.provider === 'gemini' && !(S.models || []).length && !S.fetchedModels) {
          S.fetchedModels = true;
          pickModel().then(function () { request(attempt); }).catch(function () { request(attempt); });
          return;
        }
        var alt = nextModel();
        if (alt && !S.triedAlt) {
          S.triedAlt = true; S.model = alt; store(LSM, alt);
          if ($('akState')) $('akState').innerHTML = '';
          request(attempt);
          return;
        }
        var need = (e && e.retry) || 0;
        var floor = [5, 20, 45][Math.min(attempt, 2)];
        var wait = Math.max(need, floor);
        if (wait > 90 || attempt >= 3) {
          S.conv.pop();
          S.busy = false;
          if ($('akQ') && !$('akQ').value) $('akQ').value = S.lastText || '';
          paintLog();
          state('ratelimit', { retry: wait });
          return;
        }
        waitAndRetry(wait, attempt);
        return;
      }
      S.conv.pop();
      S.busy = false;
      if ($('akQ') && !$('akQ').value) $('akQ').value = S.lastText || '';
      paintLog();
      try { hSave(); } catch (x) {}
      state(k);
      if (k === 'model') {
        if (S.pick && S.pick[S.provider]) {
          S.pick[S.provider] = ''; store(LSPICK, S.pick);
          S.model = ''; store(LSM, '');
          if ($('akQ') && !$('akQ').value) $('akQ').value = S.lastText || '';
          if ($('akState')) $('akState').innerHTML = '<div class="akerr"><b>الموديل اللي اخترته مش متاح دلوقتي.</b><br>رجعت للتلقائي، دوس إرسال تاني.</div>';
          return;
        }
        S.model = ''; store(LSM, '');
      }
    });
  }

  function nextModel() {
    if (S.provider !== 'gemini') return '';
    var list = S.models || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] !== S.model) return list[i];
    }
    return '';
  }

  function waitAndRetry(secs, attempt) {
    var box = $('akState'); if (!box) { request(attempt + 1); return; }
    var left = Math.max(3, Math.min(Math.round(secs) + 1, 90));
    if ($('akQ') && !$('akQ').value) $('akQ').value = S.lastText || '';
    box.innerHTML = '<div class="akok" id="akWait"></div>';
    function draw() {
      var el = $('akWait');
      if (el) el.innerHTML = '⏳ المزوّد حدّد عدد الطلبات في الدقيقة. هستنى <b>' + left + '</b> ثانية وأجرّب تاني لوحدي…';
    }
    draw();
    var t = setInterval(function () {
      left--;
      if (left <= 0) {
        clearInterval(t);
        var b2 = $('akState'); if (b2) b2.innerHTML = '';
        request(attempt + 1);
        return;
      }
      draw();
    }, 1000);
  }

  /* ---------- أسئلتي ---------- */
  function qs() { return read(LSQ, []) || []; }
  /* ---------- أسئلتي المحفوظة ---------- */
  function saveQ(i) {
    var a = S.conv[i], q = S.conv[i - 1];
    if (!a || !q || !a.text) return;
    var list = qs();
    var id = 'q' + Date.now();
    list.unshift({ id: id, q: cleanMd(q.text), a: cleanMd(a.text), p: S.provider, m: S.model, s: S.subj || '', t: Date.now() });
    if (list.length > 300) list.length = 300;
    store(LSQ, list);
    var b = document.querySelector('[data-save="' + i + '"]');
    if (b) { b.textContent = '✅ اتحفظ'; b.disabled = true; }
  }

  function renderMine() {
    var list = qs();
    var q = (window.__akSearch || '');
    var box = $('akMine'); if (!box) return;
    var h = '<div class="akmine"><input class="akfield rtl" id="akSearch" placeholder="دوّر في أسئلتك…" value="' + esc(q) + '"></div>';
    h += '<div class="akwarn">' + (list.length ? list.length + ' سؤال محفوظ على جهازك' : '') + '</div>';

    var f = list.filter(function (x) {
      if (!q) return true;
      return (x.q + ' ' + x.a).toLowerCase().indexOf(q.toLowerCase()) >= 0;
    });
    if (!f.length) {
      h += '<div class="akempty">' + (list.length ? 'مفيش نتيجة للبحث.' : 'لسه مفيش أسئلة محفوظة. اسأل وسيب الجواب اللي يعجبك.') + '</div>';
    } else {
      /* مجمّعة بالمادة، وجنب كل مادة عددها */
      var groups = [], byKey = {};
      f.forEach(function (x) {
        var k = x.s || '';
        if (!byKey[k]) { byKey[k] = { k: k, items: [] }; groups.push(byKey[k]); }
        byKey[k].items.push(x);
      });
      SUBJ.forEach(function (sj) { if (byKey[sj.k]) byKey[sj.k].ord = SUBJ.map(function (z) { return z.k; }).indexOf(sj.k); });
      groups.sort(function (a, b) {
        var oa = (a.k && byKey[a.k].ord != null) ? byKey[a.k].ord : 99;
        var ob = (b.k && byKey[b.k].ord != null) ? byKey[b.k].ord : 99;
        return oa - ob;
      });
      groups.forEach(function (g) {
        h += '<div class="akday">' + esc(subjName(g.k)) + ' <span class="akcnt">' + g.items.length + '</span></div>';
        g.items.forEach(function (x) {
          var d = new Date(x.t);
          h += '<div class="akitem" data-id="' + x.id + '">'
            + '<div class="tx"><b>' + esc(x.q.slice(0, 160)) + '</b><small>' + esc(PROV[x.p] ? PROV[x.p].name : '') + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</small></div>'
            + '<button class="del" data-del="' + x.id + '">' + ICON.trash + '</button></div>';
        });
      });
    }
    h += '<div class="akwarn">أسئلتك بتتحفظ على جهازك، وبتنقل مع كود نقل البيانات زي المهام والسلسلة.</div>';
    box.innerHTML = h;

    var si = $('akSearch');
    si.oninput = function () { window.__akSearch = si.value; var v = si.value; renderMine(); var n = $('akSearch'); if (n) { n.focus(); n.value = v; n.setSelectionRange(v.length, v.length); } };
    box.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var id = b.getAttribute('data-del');
        var it = b.closest('.akitem');
        var cf = document.createElement('div');
        cf.className = 'akconf';
        cf.innerHTML = 'هتحذف السؤال ده خالص؟ مش هتقدر ترجعه تاني.<div class="r"><button class="d">حذف</button><button class="c">إلغاء</button></div>';
        it.parentNode.insertBefore(cf, it.nextSibling);
        cf.querySelector('.d').onclick = function () {
          store(LSQ, qs().filter(function (x) { return x.id !== id; }));
          renderMine();
        };
        cf.querySelector('.c').onclick = function () { cf.remove(); };
      };
    });
    box.querySelectorAll('.akitem').forEach(function (it) {
      it.onclick = function () {
        var id = it.getAttribute('data-id');
        var x = qs().filter(function (y) { return y.id === id; })[0];
        if (!x) return;
        S.conv = [{ role: 'user', text: x.q, t: Date.now() }, { role: 'assistant', text: x.a, t: Date.now() }];
        S.cur = ''; S.curT = 0; S.photo = null; S.audio = null;
        if (x.s) { S.subj = x.s; store(LSST, x.s); }
        try { store(LSCUR, ''); } catch (e) {}
        S.view = 'ask'; render();
      };
    });
  }

  /* ---------- سجل المحادثات ---------- */
  var HIST_MAX = 60, HIST_MSGS = 30, HIST_CHARS = 24000, HIST_TOTAL = 800000;

  function hIdx() { var a = read(LSHI, []); return (a && a.length) ? a : []; }
  function hSetIdx(a) { store(LSHI, a); }

  function hTrim() {
    var c = S.conv;
    while (c.length > HIST_MSGS) c.shift();
    var t = 0;
    c.forEach(function (m) { t += String(m.text || '').length; });
    while (t > HIST_CHARS && c.length > 2) { t -= String(c[0].text || '').length; c.shift(); }
  }

  /* بيكتب المحادثة الحالية في مكانها هي بس، مش السجل كله */
  function hSave() {
    if (!S.cur || !S.conv.length) return;
    hTrim();
    var msgs = [], title = '', chars = 0;
    S.conv.forEach(function (m) {
      var x = String(m.text || '');
      if (!x && !m.image && !m.audio) return;
      var o = { r: m.role === 'assistant' ? 'a' : 'u', x: x, t: m.t || Date.now() };
      if (m.image) o.i = 1;
      if (m.audio && !x) o.v = 1;
      msgs.push(o); chars += x.length;
    });
    if (!msgs.length) return;
    for (var i = 0; i < msgs.length; i++) if (msgs[i].r === 'u' && msgs[i].x) { title = msgs[i].x; break; }
    var rec = { id: S.cur, s: S.subj || '', t: S.curT || Date.now(), u: Date.now(), m: msgs };
    if (!store(LSH + S.cur, rec)) { state('full'); return; }
    var idx = hIdx(), e = null;
    for (var j = 0; j < idx.length; j++) if (idx[j].id === S.cur) { e = idx[j]; break; }
    if (!e) { e = { id: S.cur, t: rec.t }; idx.push(e); }
    e.s = S.subj || ''; e.u = rec.u; e.n = msgs.length; e.c = chars;
    e.q = String(title || (msgs[0] && msgs[0].v ? 'سؤال صوتي' : '')).slice(0, 90);
    idx.sort(function (a, b) { return (b.u || b.t || 0) - (a.u || a.t || 0); });
    hPrune(idx);
  }

  function hPrune(idx) {
    var drop = [];
    while (idx.length > HIST_MAX) drop.push(idx.pop());
    var tot = 0;
    idx.forEach(function (x) { tot += (x.c || 0) + 240; });
    while (tot > HIST_TOTAL && idx.length > 1) { var d = idx.pop(); tot -= ((d.c || 0) + 240); drop.push(d); }
    drop.forEach(function (d) { try { localStorage.removeItem(LSH + d.id); } catch (e) {} });
    hSetIdx(idx);
  }

  function hOpen(id) {
    var rec = read(LSH + id, null);
    if (!rec || !rec.m || !rec.m.length) return;
    S.conv = rec.m.map(function (m) {
      return { role: m.r === 'a' ? 'assistant' : 'user', text: m.x || '', t: m.t,
        image: null, ph: m.i ? 1 : 0, v: m.v ? 1 : 0 };
    });
    S.cur = id; S.curT = rec.t || Date.now(); S.subj = rec.s || '';
    S.photo = null; S.audio = null;
    store(LSCUR, id);
    S.view = 'ask'; render();
  }

  function hNew(withSheet) {
    S.conv = []; S.cur = ''; S.curT = 0; S.photo = null; S.audio = null;
    try { store(LSCUR, ''); } catch (e) {}
    S.view = 'ask';
    if (withSheet) { render(); subjSheet(function () { render(); }); }
    else render();
  }

  function hDel(id) {
    try { localStorage.removeItem(LSH + id); } catch (e) {}
    hSetIdx(hIdx().filter(function (x) { return x.id !== id; }));
    if (S.cur === id) { S.conv = []; S.cur = ''; S.curT = 0; try { store(LSCUR, ''); } catch (e) {} }
  }

  function renderHist() {
    var box = $('akHist'); if (!box) return;
    var idx = hIdx();
    var q = (window.__akHQ || '');
    var ql = q.trim().toLowerCase();
    var h = '<div class="akmine"><input class="akfield rtl" id="akHSearch" placeholder="دوّر في محادثاتك…" value="' + esc(q) + '"></div>';
    h += '<button class="akbtn teal" id="akNew" style="margin:10px 0 2px">+ محادثة جديدة</button>';
    h += '<div class="akwarn">' + (idx.length ? (idx.length + ' محادثة محفوظة على جهازك') : '') + '</div>';

    var list = idx;
    if (ql) {
      list = idx.filter(function (x) {
        if (String(x.q || '').toLowerCase().indexOf(ql) >= 0) return true;
        var rec = read(LSH + x.id, null);
        if (!rec || !rec.m) return false;
        for (var i = 0; i < rec.m.length; i++) if (String(rec.m[i].x || '').toLowerCase().indexOf(ql) >= 0) return true;
        return false;
      });
    }

    if (!list.length) {
      h += '<div class="akempty">' + (idx.length ? 'مفيش نتيجة للبحث.' : 'لسه مفيش محادثات. اسأل أي سؤال وهو هيتحفظ هنا لوحده.') + '</div>';
    } else {
      /* مجمّعة بالمادة، وجوه كل مادة بالأيام */
      var keys = [];
      list.forEach(function (x) { var k = x.s || ''; if (keys.indexOf(k) < 0) keys.push(k); });
      keys.sort(function (a, b) {
        var ia = a ? SUBJ.map(function (z) { return z.k; }).indexOf(a) : 99;
        var ib = b ? SUBJ.map(function (z) { return z.k; }).indexOf(b) : 99;
        return ia - ib;
      });
      keys.forEach(function (k) {
        var items = list.filter(function (x) { return (x.s || '') === k; });
        h += '<div class="aksubhead">' + esc(subjName(k)) + ' <span class="akcnt">' + items.length + '</span></div>';
        var day = '';
        items.forEach(function (x) {
          var d = new Date(x.u || x.t || Date.now());
          var lbl = dayLabel(d);
          if (lbl !== day) { day = lbl; h += '<div class="akday">' + esc(lbl) + '</div>'; }
          h += '<div class="akitem" data-id="' + x.id + '">'
            + '<div class="tx"><b>' + esc(x.q || 'محادثة') + '</b>'
            + '<small>' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · ' + (x.n || 0) + ' رسالة</small></div>'
            + '<button class="del" data-del="' + x.id + '">' + ICON.trash + '</button></div>';
        });
      });
    }
    box.innerHTML = h;

    var si = $('akHSearch');
    si.oninput = function () { window.__akHQ = si.value; var v = si.value; renderHist(); var n = $('akHSearch'); if (n) { n.focus(); n.value = v; n.setSelectionRange(v.length, v.length); } };
    var nb = $('akNew');
    if (nb) nb.onclick = function () { hNew(true); };
    box.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var id = b.getAttribute('data-del');
        var it = b.closest('.akitem');
        var cf = document.createElement('div');
        cf.className = 'akconf';
        cf.innerHTML = 'هتحذف المحادثة دي خالص؟ مش هتقدر ترجعها تاني.<div class="r"><button class="d">حذف</button><button class="c">إلغاء</button></div>';
        it.parentNode.insertBefore(cf, it.nextSibling);
        cf.querySelector('.d').onclick = function () { hDel(id); renderHist(); };
        cf.querySelector('.c').onclick = function () { cf.remove(); };
      };
    });
    box.querySelectorAll('.akitem').forEach(function (it) {
      it.onclick = function () { hOpen(it.getAttribute('data-id')); };
    });
  }

  /* اختيار المادة */
  function subjSheet(cb) {
    var ov = document.createElement('div');
    ov.className = 'akov';
    var h = '<div class="aksheet"><div class="aksh">اختار المادة</div><div class="akgrid">';
    SUBJ.forEach(function (x) {
      h += '<button data-s="' + x.k + '" class="' + (S.subj === x.k ? 'on' : '') + '">' + x.n + '</button>';
    });
    h += '</div><button class="aklink" data-x="1">إلغاء</button></div>';
    ov.innerHTML = h;
    document.body.appendChild(ov);
    ov.querySelectorAll('[data-s]').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-s');
        S.subj = k; store(LSST, k);
        ov.remove();
        var chip = $('akSubjBtn');
        if (chip) chip.innerHTML = subjIcon(k) + ' ' + esc(subjName(k)) + ' \u25be';
        if (cb) cb(k);
      };
    });
    ov.querySelector('[data-x]').onclick = function () { ov.remove(); };
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
  }

  function dayLabel(d) {
    var n = new Date();
    var a = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    var b = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    var diff = Math.round((a - b) / 86400000);
    if (diff === 0) return 'النهارده';
    if (diff === 1) return 'امبارح';
    return d.getDate() + ' / ' + (d.getMonth() + 1) + ' / ' + d.getFullYear();
  }

  /* ---------- تشغيل ---------- */
  /* رجّع المحادثة اللي كانت مفتوحة آخر مرة */
  function hRestore() {
    if (!S.cur) return;
    var rec = read(LSH + S.cur, null);
    if (!rec || !rec.m || !rec.m.length) { S.cur = ''; return; }
    S.conv = rec.m.map(function (m) {
      return { role: m.r === 'a' ? 'assistant' : 'user', text: m.x || '', t: m.t,
        image: null, ph: m.i ? 1 : 0, v: m.v ? 1 : 0 };
    });
    S.curT = rec.t || Date.now();
    if (rec.s) S.subj = rec.s;
  }

  function boot() {
    if ($('tabAsk')) return;
    inject();
    $('akGear').onclick = function () { S.view = 'setup'; S.step = 1; render(); };
    $('akMineBtn').onclick = function () { S.view = S.view === 'mine' ? 'ask' : 'mine'; render(); };
    $('akHistBtn').onclick = function () { S.view = S.view === 'hist' ? 'ask' : 'hist'; render(); };
    migrateKeys();
    applyPick();
    hRestore();
    S.view = S.key ? 'ask' : 'setup';
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.__akBoot = boot;
})();
