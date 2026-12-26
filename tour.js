/* شرح التطبيق أول مرة — بيمشي على كل قسم ويفتحه قدام المستخدم */
(function () {
  'use strict';
  var KEY = 'app-tour.v1';
  var STEPS = [
    { id: 'setup',  ic: '⚙️', t: 'الإعدادات', p: 'من هنا تظبط كل حاجة: الاسم والحلم، المظهر والصوت، الأذكار، والإشعارات.' },
    { id: 'timer',  ic: '⏱️', t: 'التايمر', p: 'اختار وقت المذاكرة واضغط ابدأ. لو قفلت بدري، الوقت اللي ذاكرته فعلًا هو اللي بيتحسب.' },
    { id: 'tasks',  ic: '📚', t: 'مهامي', p: 'حط مهامك واحدة واحدة، وكل مهمة ليها زرار يبدأ التايمر من عندها.' },
    { id: 'review', ic: '📈', t: 'المراجعة', p: 'هنا بتشوف مهامك وساعات مذاكرتك يوم بيوم، وتعرف إنت ماشي إزاي.' },
    { id: 'wb',     ic: '🖊️', t: 'السبورة', p: 'سبورة تكتب وترسم عليها، وتفتح PDF وتكتب فوقه، وتحط صور.' },
    { id: 'ask',    ic: '🤖', t: 'اسأل', p: 'مساعد للمذاكرة: يسألك ويشرح خطوة بخطوة، بمفتاحك إنت.' },
    { id: 'rooms',  ic: '👥', t: 'الغرف', p: 'اعمل غرفة وكود، وادخل مع أصحابك، وتشوفوا مين بذاكر ومين في استراحة.' },
    { id: 'quran',  ic: '📖', t: 'القرآن', p: '١١٤ سورة بصوت الحصري، تنزّل اللي تحبه وتسمعه من غير نت.' },
    { id: 'adhkar', ic: '📿', t: 'الأذكار', p: 'أذكار من الصحيح تظهر وإنت بتذاكر، وأذكار الصباح والمساء كاملة.' }
  ];
  var at = 0, running = false, el = null, started = false;

  function AR(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function readFlag() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } }
  function setFlag() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function $(id) { return document.getElementById(id); }

  function css() {
    if ($('tourCss')) return;
    var st = document.createElement('style');
    st.id = 'tourCss';
    st.textContent =
      '.tourCard{position:fixed;left:10px;right:10px;bottom:74px;z-index:150;direction:rtl;'
      + 'background:#fff;border-radius:20px;box-shadow:0 14px 44px rgba(0,0,0,.26);'
      + 'padding:14px 16px 10px;max-width:520px;margin:0 auto;font-family:inherit}'
      + 'body.dark .tourCard{background:#241f2c;color:#f3f1f6}'
      + '.tourTop{display:flex;align-items:center;gap:8px;margin-bottom:6px}'
      + '.tourIc{font-size:22px;line-height:1}'
      + '.tourName{font-size:15.5px;font-weight:800;letter-spacing:0;flex:1}'
      + '.tourNum{font-size:11.5px;font-weight:800;color:#6b6b70}'
      + '.tourP{font-size:13.5px;line-height:1.85;color:#4a4a52;letter-spacing:0;margin:0 0 10px}'
      + 'body.dark .tourP{color:#c9c7d0}'
      + '.tourRow{display:flex;gap:8px;align-items:center}'
      + '.tourNext{flex:1;border:0;border-radius:14px;padding:12px 10px;font:inherit;font-size:14px;'
      + 'font-weight:800;letter-spacing:0;background:#2f6f4f;color:#fff}'
      + '.tourNext:active{opacity:.85}'
      + '.tourSkip{border:0;background:none;font:inherit;font-size:12.5px;color:#6b6b70;padding:10px 6px;letter-spacing:0}'
      + '.tourDots{display:flex;gap:4px;margin:0 0 10px}'
      + '.tourDot{height:4px;flex:1;border-radius:99px;background:#e6e4ea}'
      + '.tourDot.on{background:#2f6f4f}'
      + 'body.dark .tourDot{background:#3a3444}';
    document.head.appendChild(st);
  }

  function build() {
    if (el) return el;
    el = document.createElement('div');
    el.className = 'tourCard';
    el.id = 'tourCard';
    el.innerHTML =
      '<div class="tourTop"><span class="tourIc" id="tourIc"></span>'
      + '<span class="tourName" id="tourName"></span><span class="tourNum" id="tourNum"></span></div>'
      + '<div class="tourDots" id="tourDots"></div>'
      + '<p class="tourP" id="tourP"></p>'
      + '<div class="tourRow"><button class="tourNext" id="tourNext">التالي</button>'
      + '<button class="tourSkip" id="tourSkip">تخطي</button></div>';
    document.body.appendChild(el);
    $('tourNext').onclick = function (e) { e.stopPropagation(); next(); };
    $('tourSkip').onclick = function (e) { e.stopPropagation(); stop(true); };
    return el;
  }

  function paint() {
    var st = STEPS[at];
    if (!st) return;
    $('tourIc').textContent = st.ic;
    $('tourName').textContent = st.t;
    $('tourNum').textContent = AR(at + 1) + ' من ' + AR(STEPS.length);
    $('tourP').textContent = st.p;
    $('tourNext').textContent = (at >= STEPS.length - 1) ? 'يلا نبدأ' : 'التالي';
    var d = $('tourDots');
    d.innerHTML = '';
    for (var i = 0; i < STEPS.length; i++) {
      var s = document.createElement('span');
      s.className = 'tourDot' + (i <= at ? ' on' : '');
      d.appendChild(s);
    }
  }

  // opens the real section in front of the user; a section that fails is skipped
  function go(i) {
    var st = STEPS[i];
    if (!st) return false;
    var ok = false;
    try {
      if (typeof window.showTab === 'function') { window.showTab(st.id); ok = true; }
    } catch (e) { ok = false; }
    try { window.scrollTo(0, 0); } catch (e) {}
    // if the section's own element never appears, drop this step
    var tab = document.getElementById('tab' + st.id.charAt(0).toUpperCase() + st.id.slice(1));
    if (tab && getComputedStyle(tab).display === 'none' && st.id !== 'wb' && st.id !== 'ask') {
      try { if (window.showTab) window.showTab(st.id); } catch (e) {}
    }
    return ok;
  }

  function show(i) {
    at = Math.max(0, Math.min(STEPS.length - 1, i));
    build(); css();
    el.style.display = 'block';
    paint();
    go(at);
  }

  function next() {
    if (at >= STEPS.length - 1) { stop(false); return; }
    var i = at + 1;
    show(i);
  }

  function stop(skipped) {
    running = false;
    window.__appTourActive = false;
    if (el) el.style.display = 'none';
    setFlag();
    try { if (window.showTab) window.showTab('timer'); } catch (e) {}
  }

  function start() {
    if (running) return;
    running = true;
    started = true;
    window.__appTourActive = true;   // يمنع شرح السبورة من إنه يطلع في وسط ده
    css();
    show(0);
  }

  // أول فتح للتطبيق: بعد ما تخلص شاشة الاسم
  function watchFirstRun() {
    if (readFlag()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (tries > 90) { clearInterval(t); return; }
      if (running) { clearInterval(t); return; }
      var ov = document.getElementById('overlay');
      var ovOpen = ov && getComputedStyle(ov).display !== 'none';
      if (ovOpen) return;
      var nm = '';
      try { nm = localStorage.getItem('user-name.v1') || ''; } catch (e) {}
      if (!nm) return;
      clearInterval(t);
      setTimeout(function () { if (!running && !readFlag()) start(); }, 900);
    }, 400);
  }

  // زرار في الإعدادات يعيد الشرح في أي وقت
  function addSettingsButton() {
    var tries = 0;
    (function again() {
      var tab = document.getElementById('tabSetup');
      if (!tab) { if (tries++ < 40) setTimeout(again, 300); return; }
      if (document.getElementById('tourAgain')) return;
      var sec = document.createElement('section');
      sec.innerHTML = '<h3>شرح التطبيق</h3>'
        + '<p class="cap">جولة سريعة تفتح كل قسم وتقول وظيفته في سطرين.</p>'
        + '<button class="outline" id="tourAgain">▶ شغّل الشرح من الأول</button>';
      tab.appendChild(sec);
      document.getElementById('tourAgain').onclick = function () { start(); };
    })();
  }

  window.__appTour = { start: start, stop: stop, go: show };

  function boot() {
    addSettingsButton();
    watchFirstRun();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
