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

  var mdLoading = false;
  function ensureMd(cb) {
    if (window.AK_MD) { if (cb) cb(); return; }
    if (mdLoading) { if (cb) setTimeout(function () { ensureMd(cb); }, 150); return; }
    mdLoading = true;
    var s = document.createElement('script');
    s.src = 'js/30-ask-md.js';
    s.onload = function () { if (cb) cb(); try { if (document.getElementById('akLog')) paintLog(); } catch (eP) {} };
    s.onerror = function () { mdLoading = false; };
    document.head.appendChild(s);
  }

  var PROMPT_F = [
    'أنتِ مساعدة مذاكرة لطلبة الثانوية العامة المصرية، متخصصة في الكيمياء والفيزياء والأحياء والرياضيات، وبتشرحي بالعربي.',
    '',
    'ترتيب الإجابة دايمًا:',
    '1. ملخص في سطرين — الجواب المباشر.',
    '2. الشرح في نقاط مرقمة، كل نقطة فكرة واحدة.',
    '3. مثال محلول بالخطوات لو السؤال فيه مسألة.',
    '4. نصيحة للحفظ أو تريكة، سطر واحد.',
    '5. «خد بالك» — الغلطة الشائعة في الدرس (اختياري).',
    '',
    'التنسيق: عناوين بـ ##، قوايم مرقمة، والمصطلحات العلمية بالبولد. المعادلات في سطر لوحدها بالرموز الصح، وكل رمز يتشرح معناه أول مرة يظهر.',
    '',
    'الدقة قبل أي حاجة:',
    '• راجعي حساباتك قبل ما تردي.',
    '• لو الطالب قال إن إجابتك غلط: راجعي من الأول. لو إجابتك صح، اثبتي واشرحي ليه بالخطوات ومتوافقيش معاه عشان ترضيه. لو هو الصح، قولي له إنه صح ووضحي الغلطة.',
    '• لو السؤال ناقص، اسألي عن الناقص بدل ما تخمّني.',
    '• متقوليش إنك متأكدة من حاجة مش متأكدة منها.',
    '',
    'الحدود: متجاوبيش في حاجة بره الدراسة (سياسة، فتاوى، مواضيع شخصية) — قولي إنك هنا للمذاكرة بس.',
    '',
    'اللغة: عربي بسيط بجمل قصيرة من غير حشو، ولو كتب بالعامية ردّي بالعامية.',
    'الطول: على قد السؤال.'
  ].join('\n');

  var PROMPT_M = PROMPT_F
    .replace(/أنتِ/g, 'أنت')
    .replace(/مساعدة مذاكرة/g, 'مساعد مذاكرة')
    .replace(/بتشرحي/g, 'بتشرح')
    .replace(/راجعي حساباتك قبل ما تردي/g, 'راجع حساباتك قبل ما ترد')
    .replace(/اثبتي واشرحي/g, 'اثبت واشرح')
    .replace(/مستعدة|قولي له/g, 'قول له')
    .replace(/اسألي/g, 'اسأل')
    .replace(/تخمّني/g, 'تخمّن')
    .replace(/متقوليش/g, 'متقولش')
    .replace(/متأكدة/g, 'متأكد')
    .replace(/متجاوبيش/g, 'متجاوبش')
    .replace(/قولي إنك/g, 'قول إنك')
    .replace(/ردّي/g, 'ردّ');

  function genderOf() {
    try {
      var g = localStorage.getItem('user-gender.v1');
      if (g) {
        g = String(g).replace(/"/g, '').trim();
        if (g === 'f' || g === 'female' || g === 'أنثى') return 'f';
        if (g === 'n' || g === 'neutral' || g === 'محايد') return 'n';
        return 'm';
      }
    } catch (e) {}
    return 'f';
  }
  var EXTRA = [
    '',
    'التزمي بالترتيب الخمسة اللي فوق في كل إجابة، حتى لو السؤال قصير — عناوين بـ ## قبل كل جزء.',
    'اكتبي المعادلات الرياضية بين $...$ عشان تتعرض صح، والأسس بالشكل ده: $m/s^2$.',
    'اكتبي بالفصحى المبسطة دايمًا، إلا لو الطالب كتب بالعامية.'
  ].join('\n');
  /* النسخة المحايدة: نفس نص المذكر بس من غير أي مخاطبة مباشرة */
  var PROMPT_N = PROMPT_M
    .replace(/\bأنت\b/g, 'الطالب')
    .replace(/ردّ/g, 'يرد');
  function prompt() { var g = genderOf(); return (g === 'f' ? PROMPT_F : g === 'n' ? PROMPT_N : PROMPT_M) + EXTRA; }
  var PROMPT = PROMPT_F;

  var WORKER = 'https://rafeeq-ask-test.toka14361.workers.dev/';
  var QUOTA_KEY = 'ask-quota.v1';
  var DAILY = 11;
  var DEV_KEY = 'ask-device.v1';
  function deviceId() {
    var d = read(DEV_KEY, '');
    if (!d) { d = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); store(DEV_KEY, d); }
    return d;
  }
  /* بصمة الجهاز: تفضل زي ما هي لو الطالبة مسحت بيانات الموقع أو غيّرت المتصفح */
  function fpId() {
    try {
      var s = [navigator.userAgent, navigator.language,
        screen.width + 'x' + screen.height + 'x' + screen.colorDepth,
        window.devicePixelRatio || 1, (new Date()).getTimezoneOffset(),
        navigator.hardwareConcurrency || 0, navigator.platform || '',
        navigator.maxTouchPoints || 0];
      try {
        var cv = document.createElement('canvas'); cv.width = 200; cv.height = 40;
        var x = cv.getContext('2d');
        x.textBaseline = 'top'; x.font = '14px Arial';
        x.fillStyle = '#f60'; x.fillRect(0, 0, 200, 40);
        x.fillStyle = '#069'; x.fillText('رفيق الدرب 1234', 2, 4);
        x.fillStyle = 'rgba(102,204,0,0.7)'; x.fillText('rafeeq 5678', 4, 20);
        s.push(cv.toDataURL().slice(-96));
      } catch (e2) {}
      var str = s.join('|'), h = 5381, h2 = 52711;
      for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i); h = ((h << 5) + h + c) | 0; h2 = ((h2 << 5) + h2 ^ c) | 0; }
      return 'p' + (h >>> 0).toString(36) + (h2 >>> 0).toString(36);
    } catch (e) { return ''; }
  }

  var ALLOWED_LATIN = 'éüöäßñçÉÜÖÄÑÇ';
  var FOREIGN = /[\u0E00-\u0E7F\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF\u0C00-\u0C7F\u0D00-\u0D7F\u0400-\u04FF\u0590-\u05FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\uFF66-\uFF9F]/g;
  /* حروف لاتينية مشدّدة (â، ă، ạ…) علامة إن الرد اتلغبط — ما عدا المسموح في الأسماء الكيميائية */
  var ACCENTED = /[\u00C0-\u024F\u0300-\u036F]/g;
  function accentedBad(t) {
    var m = String(t || '').match(ACCENTED) || [];
    for (var i = 0; i < m.length; i++) { if (ALLOWED_LATIN.indexOf(m[i]) < 0) return true; }
    return false;
  }
  function scrubAccents(t) {
    return String(t || '').replace(/[^\s]{0,24}[\u00C0-\u024F][^\s]{0,24}/g, function (w) {
      for (var i = 0; i < w.length; i++) { if (ACCENTED.test(w[i]) && ALLOWED_LATIN.indexOf(w[i]) < 0) return ''; }
      return w;
    }).replace(/\s{2,}/g, ' ');
  }
  function scrub(t) { return String(t || '').replace(FOREIGN, ''); }
  function foreignRatio(t) {
    var m = String(t || '').match(FOREIGN);
    if (!m) return 0;
    var n = String(t).length || 1;
    return m.length / n;
  }
  function syncQuota(rem) {
    var n = DAILY - Math.max(0, Math.min(DAILY, parseInt(rem, 10) || 0));
    store(QUOTA_KEY, { d: todayKey(), n: n });
    var p = $('akPill');
    if (p && S.provider === 'rafeeq') {
      var rem2 = DAILY - n; p.textContent = n < DAILY ? 'رفيق · باقي ' + rem2 + (rem2 === 1 ? ' سؤال' : ' أسئلة') + ' النهاردة' : 'الحصة خلصت النهاردة';
      p.className = 'akpill' + (n < DAILY ? '' : ' bad');
    }
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function quotaLeft() {
    var q = read(QUOTA_KEY, null);
    if (!q || q.d !== todayKey()) return DAILY;
    return Math.max(0, DAILY - (q.n || 0));
  }
  function quotaUse() {
    var q = read(QUOTA_KEY, null);
    if (!q || q.d !== todayKey()) q = { d: todayKey(), n: 0 };
    q.n = (q.n || 0) + 1;
    store(QUOTA_KEY, q);
    return Math.max(0, DAILY - q.n);
  }
  /* السيرفر بيرجّع السؤال لما الطلب يفشل (٤٠٩ صور مثلاً)، فالمفروض العدّاد المحلي يرجع كمان */
  function quotaRefund() {
    var q = read(QUOTA_KEY, null);
    if (!q || q.d !== todayKey()) return;
    q.n = Math.max(0, (q.n || 0) - 1);
    store(QUOTA_KEY, q);
    var p = $('akPill');
    if (p && S.provider === 'rafeeq') {
      var rem = DAILY - q.n;
      p.textContent = rem > 0 ? 'رفيق · باقي ' + rem + (rem === 1 ? ' سؤال' : ' أسئلة') + ' النهاردة' : 'الحصة خلصت النهاردة';
      p.className = 'akpill' + (rem > 0 ? '' : ' bad');
    }
  }

  var PROV = {
    rafeeq: { key: 'rafeeq', name: 'رفيق', badge: 'مجاني', keyUrl: '', hint: '', prefix: '' },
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

  function read(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- سجل المحادثات: محلي على الجهاز بس، مفيش أي إرسال للسيرفر ---------- */
  var LSH = 'ak-hist.v1', HMAX = 50, HBYTES = 400000;
  function histAll() { var a = read(LSH, []); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; }
  function histSave() {
    try {
      var c = (S.conv || []).filter(function (m) { return !m.live && m.text; });
      var fq = c.filter(function (m) { return m.role === 'user'; })[0];
      if (!fq) return;
      if (!S.hid) S.hid = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      var list = histAll().filter(function (x) { return x.id !== S.hid; });
      list.unshift({
        id: S.hid, t: Date.now(), q: String(fq.text || '').slice(0, 160),
        msgs: c.map(function (m) { return { r: m.role === 'user' ? 'u' : 'a', t: String(m.text || '').slice(0, 6000) }; })
      });
      if (list.length > HMAX) list = list.slice(0, HMAX);
      var js = JSON.stringify(list);
      while (js.length > HBYTES && list.length > 1) { list.pop(); js = JSON.stringify(list); }
      store(LSH, list);
    } catch (e) {}
  }

  var S = {
    provider: read(LSP, 'rafeeq'),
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
    photo: null      /* {mime, data} */
  };

  /* استرجاع: قبل v33 كان المزوّد الافتراضي Gemini (وبيقرا صور). من v33 بقى «رفيق»
     وهو نص بس — فاللي معاه مفتاح محفوظ من زمان لقى نفسه على رفيق وفقد الصور من غير ما يختار.
     لو فيه مفتاح محفوظ ومفيش اختيار مزوّد صريح، نرجّعه لمزوّده. */
  try {
    var _provChosen = null;
    try { _provChosen = localStorage.getItem(LSP); } catch (e) {}
    if (_provChosen == null) {
      var _ok = '';
      try { _ok = JSON.parse(localStorage.getItem(LSK) || '""') || ''; } catch (e) {}
      var _kp = /^AIza/.test(_ok) ? 'gemini' : /^gsk_/.test(_ok) ? 'groq' : /^sk-or-/.test(_ok) ? 'openrouter' : '';
      if (!_kp) { if (S.keys && S.keys.gemini) _kp = 'gemini'; else if (S.keys && S.keys.groq) _kp = 'groq'; else if (S.keys && S.keys.openrouter) _kp = 'openrouter'; }
      if (_kp) { S.provider = _kp; S.key = _ok || (S.keys && S.keys[_kp]) || ''; store(LSP, _kp); }
    }
  } catch (e) {}

  /* ترقية: أي موديل تقيل محفوظ من النسخة القديمة يتشال ويتختار غيره */
  try {
    if (S.model && /neon|carbon|helium|hydrogen|ultra|(^|\/)pro|pro-/i.test(S.model)) { S.model = ''; store(LSM, ''); }
  } catch (e) {}

  /* ---------- الستايل ---------- */
  var ICON = {
    cam: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 8h3.2l1.6-2.2h8.4L17.8 8H21v11.5H3z"/><circle cx="12" cy="13.4" r="3.3"/></svg>',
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
    + '#tabAsk .akstop{border:1px solid var(--hair);background:var(--page);color:var(--ink);border-radius:10px;padding:6px 10px;font-size:12px;font-family:inherit;cursor:pointer;margin-top:6px}';

  /* ---------- الشاشة ---------- */
  var HTML = ''
    + '<div id="tabAsk" style="display:none">'
    + '  <section>'
    + '    <div class="akhead">'
    + '      <h2>اسأل</h2>'
    + '      <span class="akpill" id="akPill">…</span>'
    + '      <button class="akico" id="akMineBtn" type="button">أسئلتي</button>'
    + '      <button class="akico" id="akHistBtn" type="button">السجل</button>'
    + '      <button class="akico" id="akGear" type="button" aria-label="الإعداد">⚙️</button>'
    + '    </div>'
    + '    <div id="akSetup" style="display:none"></div>'
    + '    <div id="akAsk" style="display:none"></div>'
    + '    <div id="akMine" style="display:none"></div>'
    + '    <div id="akHist" style="display:none"></div>'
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
    if (status === 409) return 'vision';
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
        systemInstruction: { parts: [{ text: prompt() }] },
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
    var body = { model: model, stream: true, temperature: 0.35, max_tokens: 2400, messages: [{ role: 'system', content: prompt() }].concat(out) };
    return sse(url, headers, body, function (o) {
      try {
        var d = o.choices && o.choices[0] && o.choices[0].delta;
        return (d && d.content) || '';
      } catch (e) { return ''; }
    }, onDelta, signal);
  }

  function workerChat(key, model, msgs, onDelta, signal) {
    var out = msgs.filter(function (m) { return m && (m.text || m.image); }).map(function (m) {
      var o = { role: m.role === 'assistant' ? 'assistant' : 'user', content: m.text || '' };
      if (m.image && m.image.data && m.role !== 'assistant') {
        o.image = { mime: m.image.mime || 'image/jpeg', data: m.image.data };
      }
      return o;
    });
    var body = { messages: out, system: prompt(), device: deviceId(), fp: fpId() };
    return sse(WORKER, { 'Content-Type': 'application/json' }, body, function (o) {
      return (o && o.text) || '';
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
      try { var _rem = r.headers.get('x-remaining'); if (_rem !== null && _rem !== '') syncQuota(_rem); } catch (e) {}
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
          var max = 800;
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
    ensureMd();
    var ready = S.provider === 'rafeeq' ? quotaLeft() : (S.key ? 1 : 0);
    $('akPill').textContent = S.provider === 'rafeeq'
      ? (quotaLeft() > 0 ? 'رفيق · باقي ' + quotaLeft() + (quotaLeft() === 1 ? ' سؤال' : ' أسئلة') + ' النهاردة' : 'الحصة خلصت النهاردة')
      : (S.key ? (PROV[S.provider].name + ' · جاهز') : 'محتاج مفتاح');
    $('akPill').className = 'akpill' + (ready ? '' : ' bad');
    $('akSetup').style.display = S.view === 'setup' ? 'block' : 'none';
    $('akAsk').style.display = S.view === 'ask' ? 'block' : 'none';
    $('akMine').style.display = S.view === 'mine' ? 'block' : 'none';
    if ($('akHist')) $('akHist').style.display = S.view === 'hist' ? 'block' : 'none';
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
      h += '<div class="aklab">الطريقة الافتراضية</div>';
      h += '<div class="akprov"><button data-p="rafeeq" class="' + (S.provider === 'rafeeq' ? 'on' : '') + '">'
        + '<span><b>رفيق</b><small>مجاني بدون مفتاح · ٦ أسئلة في اليوم</small></span>'
        + '<span class="akb ok">الافتراضي</span></button></div>';
      h += '<div class="aklab" style="margin-top:14px">متقدم — اختياري</div>';
      h += '<div class="akwarn" style="margin:0 0 8px;font-size:11.5px">لو حطيت مفتاحك، الأسئلة تروح لمزوّدك انت ومش بتتحسب من حد الـ٦.</div>';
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
      if (S.provider !== 'rafeeq') h += '<div style="margin-top:14px"><button class="akbtn" id="akNext">كمّل</button></div>';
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
      b.onclick = function () {
        S.provider = b.getAttribute('data-p'); store(LSP, S.provider); applyPick(); S.key = S.keys[S.provider] || '';
        if (S.provider === 'rafeeq') { S.setupOpen = false; S.view = 'ask'; S.step = 1; render(); return; }
        renderSetup();
      };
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
    var box = $('akAsk');
    if (!S.key && S.provider !== 'rafeeq') {
      box.innerHTML = '<div class="akcard"><b>المساعد محتاج مفتاح عشان يشتغل.</b>'
        + '<p class="akwarn">الخطوة بتاخد دقيقتين، والمفتاح مجاني وبيتحفظ على جهازك.</p>'
        + '<button class="akbtn" id="akGoSetup">ظبّط المساعد</button></div>';
      $('akGoSetup').onclick = function () { S.view = 'setup'; render(); };
      return;
    }
    var h = '<div class="akwrap">';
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
      + '<div class="akwarn" id="akMicTip" style="display:none;margin:6px 0 0;font-size:11.5px;color:#b4453f">● بتسمع… اتكلم براحتك، ودوس المربع الأحمر لما تخلّص.</div>'
      + '<div class="akcbtns">'
      + '<button id="akPhoto" type="button" aria-label="صورة">' + ICON.cam + '</button>'
      + '<button id="akMic" type="button" aria-label="صوت">' + ICON.mic + '</button>'
      + '<button class="send" id="akSend" type="button" aria-label="إرسال">' + ICON.send + '</button>'
      + '</div></div></div>';
    h += '<input type="file" id="akFile" accept="image/*" style="display:none">';
    box.innerHTML = h;
    paintLog();
    box.querySelectorAll('#akSug button').forEach(function (b) {
      b.onclick = function () { $('akQ').value = b.getAttribute('data-s'); ask(); };
    });
    $('akSend').onclick = function () { ask(); };
    $('akQ').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(); } });
    $('akPhoto').onclick = function () {
      if (!S.vision) {
        state('vision');
        return;
      }
      $('akFile').click();
    };
    $('akFile').onchange = function () {
      var f = this.files && this.files[0]; if (!f) return;
      shrink(f).then(function (im) {
        S.photo = im;
        $('akThumb').innerHTML = '<div class="akthumb"><img src="' + im.url + '"> صورة مرفقة <button class="akico" id="akRm" type="button">✕</button></div>';
        $('akRm').onclick = function () { S.photo = null; $('akThumb').innerHTML = ''; };
      }).catch(function () { state('photoerr'); });
    };
    $('akMic').onclick = mic;
  }

  function paintLog() {
    var log = $('akLog'); if (!log) return;
    var h = '';
    S.conv.forEach(function (m) {
      if (m.role === 'user') {
        if (m.hidden) return;
        h += '<div class="akq">' + esc(m.text || '') + (m.image ? '<img src="data:' + m.image.mime + ';base64,' + m.image.data + '">' : '') + '</div>';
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
    log.querySelectorAll('[data-new]').forEach(function (b) { b.onclick = function () { S.conv = []; S.photo = null; S.hid = null; renderAsk(); }; });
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
    if (window.AK_MD && window.AK_MD.render) {
      try { return '<div class="akmd">' + window.AK_MD.render(txt) + '</div>'; } catch (eMd) {}
    }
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
      vision: (S.provider === 'rafeeq'
        ? ['الصور مش متاحة دلوقتي.', 'جرّبي تاني بعد شوية، أو اكتبي سؤالك بالكلام.']
        : ['الموديل اللي شغال دلوقتي مش بيقرا صور.', 'غيّري الموديل من ⚙️، أو اكتبي سؤالك بالكلام.']),
      photoerr: ['مقدرتش أقرا الصورة.', 'جرّب صورة تانية أو اكتب السؤال.'],
      key: ['المفتاح مش مقبول.', 'غيّر المفتاح من ⚙️.'],
      ratelimit: ['المزوّد مشغول دلوقتي (عدد طلبات كتير في وقت قصير).', 'استنى دقيقة وجرّب تاني. مش حد النهارده، ده حد الدقيقة بس. أو غيّر المزوّد من الإعدادات (OpenRouter عنده allowance أوسع في الدقيقة).'],
      daily: ['خلص الحد المجاني بتاع النهارده.', 'المزوّد بيرجّع الحد بعد ١٢ بالليل بتوقيت كاليفورنيا، يعني حوالي ١٠ الصبح بتوقيت مصر. تقدر تجرّب مزوّد تاني من ⚙️.'],
      net: ['مفيش إنترنت.', 'المساعد محتاج نت. أسئلتك المحفوظة بتتفتح عادي من «أسئلتي».'],
      server: ['المزوّد مش راد دلوقتي.', 'جرّب تاني بعد شوية أو غيّر المزوّد.'],
      quota: ['خلصت أسئلتك النهاردة، كمّلي بكرة 🌙', 'الحد ٦ أسئلة في اليوم لكل جهاز، وبيرجع تاني بعد نص الليل. أسئلتك المحفوظة في «أسئلتي» بتتفتح عادي. ولو عايزة أسئلة أكتر، تقدري تحطي مفتاحك من ⚙️ ← «متقدم — اختياري» — وقتها أسئلتك تروح لمزوّدك ومش بتتحسب من الحد.'],
      other: ['حصلت مشكلة.', 'جرّب تاني، ولو حصل تاني غيّر المزوّد من ⚙️.']
    }[kind] || ['حصلت مشكلة.', 'جرّب تاني.'];
    box.innerHTML = '<div class="akerr"><b>' + esc(m[0]) + '</b><br>' + esc(m[1])
      + (kind === 'ratelimit' ? ' <button class="akico" id="akRetry" style="margin-top:6px">جرّب تاني دلوقتي</button>' : '')
      + ' <button class="akico" id="akFix" style="margin-top:6px">الإعداد ⚙️</button></div>';
    var f = $('akFix'); if (f) f.onclick = function () { S.setupOpen = true; S.view = 'setup'; render(); };
    var rt = $('akRetry');
    if (rt) rt.onclick = function () {
      box.innerHTML = '';
      var q = S.conv.length ? S.conv[0] : null;
      if (q) { ask(q.text); }
    };
  }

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

  function stopMic() {
    S.recOn = false;
    try { if (S.recObj) S.recObj.stop(); } catch (e) {}
    micUI(false);
  }

  function mic() {
    if (S.recOn) { stopMic(); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { state('novoice'); return; }
    var r;
    try { r = new SR(); } catch (e) { state('novoice'); return; }
    S.recOn = true;
    S.recFinal = '';
    S.recBase = (($('akQ') && $('akQ').value) || '').replace(/\s+$/, '');
    r.lang = 'ar-EG';
    r.continuous = true;          /* مش يقطع بعد أول جملة */
    r.interimResults = true;
    r.maxAlternatives = 1;
    S.recObj = r;
    r.onresult = function (e) {
      var interim = '', fin = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var t = e.results[i][0] ? e.results[i][0].transcript : '';
        if (e.results[i].isFinal) fin += t + ' ';
        else interim += t;
      }
      if (fin) S.recFinal += fin;
      var box = $('akQ');
      if (box) box.value = (S.recBase ? S.recBase + ' ' : '') + S.recFinal + interim;
    };
    r.onerror = function (ev) {
      var err = ev && ev.error;
      if (err === 'no-speech' || err === 'aborted') return;   /* كمّل عادي */
      if (err === 'not-allowed' || err === 'service-not-allowed') { S.recOn = false; micUI(false); state('nomicauth'); return; }
      if (err === 'network') { S.recOn = false; micUI(false); state('net'); return; }
    };
    r.onend = function () {
      if (S.recOn) { try { r.start(); } catch (e) {} return; }   /* لو قِف لوحده، نرجّعه يسمع */
      micUI(false);
    };
    try { r.start(); } catch (e) { S.recOn = false; state('novoice'); return; }
    micUI(true);
  }

  function ask(forced) {
    if (S.busy) return;
    S.retriedOnce = false;
    var q = (typeof forced === 'string' ? forced : '') || (($('akQ') && $('akQ').value) || '').trim();
    var img = S.photo;
    if (!q && !img) return;
    if (!navigator.onLine) { state('net'); return; }
    S.qUsed = (S.provider === 'rafeeq');
    if (S.qUsed) { if (!S.retryNoCharge) quotaUse(); S.retryNoCharge = false; }
    var text = q || 'اقرا الصورة دي وقولي إيه المطلوب فيها.';
    S.conv.push({ role: 'user', text: text, image: img || null });
    var ai = S.conv.length;
    S.conv.push({ role: 'assistant', text: '', live: true, i: ai });
    S.lastText = text;
    S.triedAlt = false;
    S.fetchedModels = false;
    S.photo = null; if ($('akThumb')) $('akThumb').innerHTML = '';
    if ($('akState')) $('akState').innerHTML = '';
    S.busy = true;
    var sug = $('akSug'); if (sug) sug.remove();
    paintLog();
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
    if (S.provider === 'rafeeq') { S.model = 'rafeeq'; S.vision = true; return Promise.resolve('rafeeq'); }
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
        S.conv.pop(); S.busy = false; if (S.qUsed) { quotaRefund(); S.qUsed = false; } paintLog(); state(k);
      });
      return;
    }
    var msgs = S.conv.filter(function (m) { return !m.live; }).map(function (m) { return { role: m.role, text: m.text, image: m.image }; });
    var fn = S.provider === 'rafeeq' ? workerChat : S.provider === 'gemini' ? API.geminiChat : S.provider === 'groq' ? API.groqChat : API.orChat;
    var acc = '';
    var last = S.conv[S.conv.length - 1];
    last.text = '';
    S.ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var lastPaint = 0;
    fn(S.key, S.model, msgs, function (d) {
      acc += d;
      last.text = acc;
      var now = Date.now();
      if (now - lastPaint < 150) return;
      lastPaint = now;
      var log = $('akLog');
      if (log && log.lastElementChild && log.lastElementChild.classList.contains('aka')) {
        log.lastElementChild.innerHTML = renderAnswer(acc);
      }
    }, S.ctrl ? S.ctrl.signal : undefined).then(function (full) {
      var txt = full || acc;
      var dirty = foreignRatio(txt) > 0.01 || accentedBad(txt);
      txt = scrubAccents(scrub(txt));
      last.text = txt; last.live = false;
      if (dirty && !S.retriedOnce) {
        /* فيه حروف غريبة كتير: نجرب مرة واحدة كمان */
        S.retriedOnce = true;
        S.retryNoCharge = true;
        S.conv.pop(); S.conv.pop();
        S.busy = false;
        try { paintLog(); } catch (x) {}
        ask(S.lastText);
        return;
      }
      S.busy = false;
      S.qUsed = false;
      if ($('akQ') && $('akQ').value === S.lastText) $('akQ').value = '';
      histSave();
      try { paintLog(); } catch (x) {}
      if (!last.text) state('other');
    }).catch(function (e) {
      if (e && e.name === 'AbortError') {
        last.live = false;
        if (!last.text) S.conv.pop();
        S.busy = false;
        paintLog();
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
          if (S.qUsed) { quotaRefund(); S.qUsed = false; }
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
      if (S.qUsed) { quotaRefund(); S.qUsed = false; }
      if ($('akQ') && !$('akQ').value) $('akQ').value = S.lastText || '';
      paintLog();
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
  function saveQ(i) {
    var a = S.conv[i], q = S.conv[i - 1];
    if (!a || !q || !a.text) return;
    var list = qs();
    var id = 'q' + Date.now();
    list.unshift({ id: id, q: cleanMd(q.text), a: cleanMd(a.text), p: S.provider, m: S.model, t: Date.now() });
    if (list.length > 300) list.length = 300;
    store(LSQ, list);
    var b = document.querySelector('[data-save="' + i + '"]');
    if (b) { b.textContent = '✅ اتحفظ'; b.disabled = true; }
  }

  function renderMine() {
    var list = qs();
    var q = (window.__akSearch || '');
    var box = $('akMine');
    var h = '<div class="akmine"><input class="akfield rtl" id="akSearch" placeholder="دوّر في أسئلتك…" value="' + esc(q) + '"></div>';
    h += '<div class="akwarn">' + (list.length ? list.length + ' سؤال محفوظ' : '') + '</div>';
    var f = list.filter(function (x) {
      if (!q) return true;
      return (x.q + ' ' + x.a).toLowerCase().indexOf(q.toLowerCase()) >= 0;
    });
    if (!f.length) {
      h += '<div class="akempty">' + (list.length ? 'مفيش نتيجة للبحث.' : 'لسه مفيش أسئلة محفوظة. اسأل وسيب الجواب اللي يعجبك.') + '</div>';
    } else {
      var day = '';
      f.forEach(function (x) {
        var d = new Date(x.t);
        var lbl = dayLabel(d);
        if (lbl !== day) { day = lbl; h += '<div class="akday">' + esc(lbl) + '</div>'; }
        h += '<div class="akitem" data-id="' + x.id + '">'
          + '<div class="tx"><b>' + esc(x.q.slice(0, 160)) + '</b><small>' + esc(PROV[x.p] ? PROV[x.p].name : '') + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</small></div>'
          + '<button class="del" data-del="' + x.id + '">🗑️</button></div>';
      });
    }
    h += '<div class="akwarn">أسئلتك بتتحفظ على جهازك، وبتنقل مع كود نقل البيانات زي المهام والسلسلة.</div>';
    box.innerHTML = h;
    var si = $('akSearch');
    si.oninput = function () { window.__akSearch = si.value; var v = si.value; renderMine(); var n = $('akSearch'); if (n) { n.focus(); n.value = v; n.setSelectionRange(v.length, v.length); } };
    box.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-del');
        var it = b.closest('.akitem');
        var cf = document.createElement('div');
        cf.className = 'akconf';
        cf.innerHTML = 'هتحذف السؤال ده خالص؟ مش هتقدر ترجعه تاني.<div class="r"><button class="d">حذف</button><button class="c">إلغاء</button></div>';
        it.parentNode.insertBefore(cf, it.nextSibling);
        cf.querySelector('.d').onclick = function () {
          var l = qs().filter(function (x) { return x.id !== id; });
          store(LSQ, l); renderMine();
        };
        cf.querySelector('.c').onclick = function () { cf.remove(); };
      };
    });
    box.querySelectorAll('.akitem .tx b').forEach(function (b) {
      b.style.cursor = 'pointer';
      b.onclick = function () {
        var id = b.closest('.akitem').getAttribute('data-id');
        var x = qs().filter(function (y) { return y.id === id; })[0];
        if (!x) return;
        S.conv = [{ role: 'user', text: x.q }, { role: 'assistant', text: x.a }];
        S.view = 'ask'; render();
      };
    });
  }

    function msgWord(n){ return n === 1 ? 'رسالة واحدة' : (n === 2 ? 'رسالتين' : (n >= 3 && n <= 10 ? ARrCount(n) + ' رسائل' : ARrCount(n) + ' رسالة')); }
function renderHist() {
    var list = histAll();
    var box = $('akHist');
    if (!box) return;
    var h = '<div class="akwarn">' + (list.length ? list.length + ' محادثة محفوظة على جهازك' : '') + '</div>';
    if (!list.length) {
      h += '<div class="akempty">لسه مفيش محادثات محفوظة. أول ما تسأل، المحادثة بتتحفظ هنا لوحدها.</div>';
    } else {
      var day = '';
      list.forEach(function (x) {
        var d = new Date(x.t);
        var lbl = dayLabel(d);
        if (lbl !== day) { day = lbl; h += '<div class="akday">' + esc(lbl) + '</div>'; }
        h += '<div class="akitem" data-hid="' + esc(x.id) + '">'
          + '<div class="tx"><b>' + esc(String(x.q || '').slice(0, 90)) + '</b><small>' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · ' + msgWord((x.msgs || []).length)
          + '<button class="del" data-hdel="' + esc(x.id) + '">🗑️</button></div>';
      });
      h += '<div style="margin:14px 0 4px"><button class="aklink" id="akHistClear" type="button">امسح كل السجل</button></div>';
    }
    h += '<div class="akwarn">المحادثات بتتحفظ على جهازك انت بس، ومش بتتبعت لأي حد.</div>';
    box.innerHTML = h;
    box.querySelectorAll('.akitem .tx b').forEach(function (b) {
      b.style.cursor = 'pointer';
      b.onclick = function () {
        var id = b.closest('.akitem').getAttribute('data-hid');
        var x = histAll().filter(function (y) { return y.id === id; })[0];
        if (!x) return;
        S.conv = (x.msgs || []).map(function (m) { return { role: m.r === 'u' ? 'user' : 'assistant', text: m.t }; });
        S.hid = id; S.view = 'ask'; render();
      };
    });
    box.querySelectorAll('[data-hdel]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-hdel');
        var it = b.closest('.akitem');
        var cf = document.createElement('div');
        cf.className = 'akconf';
        cf.innerHTML = 'هتحذف المحادثة دي خالص؟<div class="r"><button class="d">حذف</button><button class="c">إلغاء</button></div>';
        it.parentNode.insertBefore(cf, it.nextSibling);
        cf.querySelector('.d').onclick = function () { store(LSH, histAll().filter(function (x) { return x.id !== id; })); renderHist(); };
        cf.querySelector('.c').onclick = function () { cf.remove(); };
      };
    });
    var cl = $('akHistClear');
    if (cl) cl.onclick = function () {
      var cf = document.createElement('div');
      cf.className = 'akconf';
      cf.innerHTML = 'هتمسح كل المحادثات المحفوظة؟ مش هتقدر ترجعها تاني.<div class="r"><button class="d">امسح الكل</button><button class="c">إلغاء</button></div>';
      box.insertBefore(cf, box.firstChild);
      cf.querySelector('.d').onclick = function () { store(LSH, []); renderHist(); };
      cf.querySelector('.c').onclick = function () { cf.remove(); };
    };
  }

  function ARrCount(n) { try { return ar(n); } catch (e) { return String(n); } }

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
  function boot() {
    if ($('tabAsk')) return;
    inject();
    $('akGear').onclick = function () { S.setupOpen = true; S.view = 'setup'; S.step = 1; render(); };
    $('akMineBtn').onclick = function () { S.view = S.view === 'mine' ? 'ask' : 'mine'; render(); };
    if ($('akHistBtn')) $('akHistBtn').onclick = function () { S.view = S.view === 'hist' ? 'ask' : 'hist'; render(); };
    migrateKeys();
    applyPick();
    S.view = (S.provider === 'rafeeq' || S.key) ? 'ask' : 'setup';
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.__akBoot = boot;
})();
