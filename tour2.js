/* شرح التطبيق أول مرة — بيمشي على القائمة وكل قسم ويفتحهم قدام المستخدم */
(function () {
  'use strict';
  var KEY = 'app-tour.v1';
  // وصف كل بند في القائمة الجانبية بجملة واحدة
  var DR = {
    timer: 'تبدأ جلسة مذاكرة وتحسب وقتك.',
    tasks: 'مهامك، ولكل مهمة تايمر يبدأ من عندها.',
    quran: '١١٤ سورة بصوت الحصري، تنزّل اللي تحبه وتسمعه من غير نت.',
    mushaf: 'مصحف المدينة صفحات، تقرأ منه وتحدد وردك.',
    setup: 'الاسم والحلم، المظهر والصوت، الأذكار والإشعارات.',
    xfer: 'تنقل بياناتك من جهاز لجهاز.',
    review: 'ساعاتك ومهامك يوم بيوم.',
    cal: 'أيام مذاكرتك في تقويم.',
    himma: 'خطة مراجعة قبل الامتحان.',
    exam: 'عداد الأيام الفاضلة للامتحان.',
    hudoo: 'سؤال يومي ترد عليه ويرجع لك بعدين.',
    deen: 'سلسلة السيرة وقصص القرآن.',
    adhkar: 'أذكار من الصحيح وأصوات تذكير.',
    wb: 'سبورة وPDF وصور تكتب عليهم.',
    remind: 'تذكيرات وإشعارات.',
    prayer: 'مواقيت الصلاة والأذان.',
    ask: 'مساعد يشرح لك خطوة بخطوة بمفتاحك.',
    guide: 'خطوات تشغيل الإشعارات على جهازك.',
    mk: 'كراسة تجمع فيها أخطاءك عشان تراجعها.',
    feedback: 'ابعت شكوى أو اقتراح.',
    app: 'تحميل نسخة الأندرويد.'
  };
  var STEPS = [
    { id: '__drawer', ic: '☰', t: 'القائمة', p: 'القائمة دي فيها كل حاجة في التطبيق. البنود اللي جواها:' },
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
  var at = 0, running = false, el = null, mini = false;

  function AR(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function readFlag() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } }
  function setFlag() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function $(id) { return document.getElementById(id); }

  function css() {
    if ($('tourCss')) return;
    var st = document.createElement('style');
    st.id = 'tourCss';
    st.textContent =
      '.tourCard{position:fixed;left:10px;right:10px;bottom:72px;z-index:150;direction:rtl;'
      + 'background:#fff;border-radius:20px;box-shadow:0 14px 44px rgba(0,0,0,.26);'
      + 'padding:12px 14px 10px;max-width:520px;margin:0 auto;font-family:inherit}'
      + 'body.dark .tourCard{background:#241f2c;color:#f3f1f6}'
      + '.tourTop{display:flex;align-items:center;gap:8px;margin-bottom:6px}'
      + '.tourIc{font-size:20px;line-height:1}'
      + '.tourName{font-size:15px;font-weight:800;letter-spacing:0;flex:1}'
      + '.tourNum{font-size:11.5px;font-weight:800;color:#6b6b70}'
      + '.tourMin{border:0;background:rgba(0,0,0,.06);color:#4a4a52;font:inherit;font-size:11px;'
      + 'font-weight:800;border-radius:9px;padding:5px 8px;letter-spacing:0}'
      + 'body.dark .tourMin{background:rgba(255,255,255,.10);color:#d8d5de}'
      + '.tourP{font-size:13.5px;line-height:1.8;color:#4a4a52;letter-spacing:0;margin:0 0 10px;'
      + 'max-height:34vh;overflow:auto}'
      + 'body.dark .tourP{color:#c9c7d0}'
      + '.tourList{list-style:none;margin:0;padding:0}'
      + '.tourList li{padding:5px 0;border-bottom:1px solid #f0eef3;font-size:13px;line-height:1.6}'
      + '.tourList li:last-child{border-bottom:0}'
      + '.tourList b{font-weight:800;color:#1d1d1f}'
      + 'body.dark .tourList b{color:#fff}'
      + 'body.dark .tourList li{border-color:#332d3d}'
      + '.tourRow{display:flex;gap:8px;align-items:center}'
      + '.tourNext{flex:1;border:0;border-radius:14px;padding:12px 10px;font:inherit;font-size:14px;'
      + 'font-weight:800;letter-spacing:0;background:#2f6f4f;color:#fff}'
      + '.tourNext:active{opacity:.85}'
      + '.tourSkip{border:0;background:none;font:inherit;font-size:12.5px;color:#6b6b70;padding:10px 6px;letter-spacing:0}'
      + '.tourDots{display:flex;gap:4px;margin:0 0 8px}'
      + '.tourDot{height:4px;flex:1;border-radius:99px;background:#e6e4ea}'
      + '.tourDot.on{background:#2f6f4f}'
      + 'body.dark .tourDot{background:#3a3444}'
      // مصغّر: شريط صغير تحت، عشان تقدر تستخدم الشاشة كلها
      + '.tourCard.tourMini{padding:8px 10px;border-radius:16px}'
      + '.tourCard.tourMini .tourP,.tourCard.tourMini .tourDots{display:none}'
      + '.tourCard.tourMini .tourTop{margin:0 0 6px}'
      + '.tourCard.tourNarrow{max-width:430px;left:10px;right:auto;margin:0}';
    document.head.appendChild(st);
  }

  function build() {
    if (el) return el;
    el = document.createElement('div');
    el.className = 'tourCard';
    el.id = 'tourCard';
    el.innerHTML =
      '<div class="tourTop"><span class="tourIc" id="tourIc"></span>'
      + '<span class="tourName" id="tourName"></span><span class="tourNum" id="tourNum"></span>'
      + '<button class="tourMin" id="tourMin">قلّل</button></div>'
      + '<div class="tourDots" id="tourDots"></div>'
      + '<div class="tourP" id="tourP"></div>'
      + '<div class="tourRow"><button class="tourNext" id="tourNext">التالي</button>'
      + '<button class="tourSkip" id="tourSkip">تخطي</button></div>';
    document.body.appendChild(el);
    $('tourNext').onclick = function (e) { e.stopPropagation(); next(); };
    $('tourSkip').onclick = function (e) { e.stopPropagation(); stop(); };
    $('tourMin').onclick = function (e) {
      e.stopPropagation();
      mini = !mini;
      el.classList.toggle('tourMini', mini);
      this.textContent = mini ? 'كبّر' : 'قلّل';
    };
    return el;
  }

  // القائمة الجانبية: بنقرا بنودها من الصفحة نفسها ونكتب وظيفة كل بند
  function drawerList() {
    var dr = document.getElementById('drawer');
    if (!dr) return '';
    var items = dr.querySelectorAll('.dritem');
    var h = '<ul class="tourList">';
    for (var i = 0; i < items.length; i++) {
      var go = items[i].getAttribute('data-go') || '';
      var label = (items[i].textContent || '').trim()
        .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '')
        .replace(/جديد$/, '').trim();
      if (!label) continue;
      var d = DR[go] || (/تطبيق/.test(label) ? DR.app : '');
      h += '<li><b>' + label + '</b>' + (d ? ' — ' + d : '') + '</li>';
    }
    h += '</ul>';
    return h;
  }

  function paint() {
    var st = STEPS[at];
    if (!st) return;
    $('tourIc').textContent = st.ic;
    $('tourName').textContent = st.t;
    $('tourNum').textContent = AR(at + 1) + ' من ' + AR(STEPS.length);
    el.classList.toggle('tourNarrow', st.id === '__drawer');
    if (st.id === '__drawer') {
      $('tourP').innerHTML = '<p style="margin:0 0 6px">' + st.p + '</p>' + drawerList();
    } else {
      $('tourP').textContent = st.p;
    }
    $('tourNext').textContent = (at >= STEPS.length - 1) ? 'يلا نبدأ' : 'التالي';
    var d = $('tourDots');
    d.innerHTML = '';
    for (var i = 0; i < STEPS.length; i++) {
      var s = document.createElement('span');
      s.className = 'tourDot' + (i <= at ? ' on' : '');
      d.appendChild(s);
    }
  }

  function openDrawerSafe() {
    try { if (typeof window.openDrawer === 'function') window.openDrawer(); } catch (e) {}
  }
  function closeDrawerSafe() {
    try { if (typeof window.closeDrawer === 'function') window.closeDrawer(); } catch (e) {}
  }

  // بيفتح القسم الحقيقي قدام المستخدم؛ ولو قسم مش راضي يفتح الخطوة بتتعدى
  function go(i) {
    var st = STEPS[i];
    if (!st) return;
    if (st.id === '__drawer') { openDrawerSafe(); return; }
    closeDrawerSafe();
    try { if (typeof window.showTab === 'function') window.showTab(st.id); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function show(i) {
    at = Math.max(0, Math.min(STEPS.length - 1, i));
    build(); css();
    el.style.display = 'block';
    paint();
    go(at);
  }

  function next() {
    if (at >= STEPS.length - 1) { stop(); return; }
    show(at + 1);
  }

  function stop() {
    running = false;
    window.__appTourActive = false;
    if (el) el.style.display = 'none';
    closeDrawerSafe();
    setFlag();
    try { if (window.showTab) window.showTab('timer'); } catch (e) {}
  }

  function start() {
    if (running) return;
    running = true;
    mini = false;
    if (el) { el.classList.remove('tourMini'); var b = $('tourMin'); if (b) b.textContent = 'قلّل'; }
    window.__appTourActive = true;   // يمنع شرح السبورة من إنه يطلع في وسط ده
    css();
    show(0);
  }

  function watchFirstRun() {
    if (readFlag()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (tries > 90) { clearInterval(t); return; }
      if (running) { clearInterval(t); return; }
      var ov = document.getElementById('overlay');
      if (ov && getComputedStyle(ov).display !== 'none') return;
      var nm = '';
      try { nm = localStorage.getItem('user-name.v1') || ''; } catch (e) {}
      if (!nm) return;
      clearInterval(t);
      setTimeout(function () { if (!running && !readFlag()) start(); }, 900);
    }, 400);
  }

  function addSettingsButton() {
    var tries = 0;
    (function again() {
      var tab = document.getElementById('tabSetup');
      if (!tab) { if (tries++ < 40) setTimeout(again, 300); return; }
      if (document.getElementById('tourAgain')) return;
      var sec = document.createElement('section');
      sec.innerHTML = '<h3>شرح التطبيق</h3>'
        + '<p class="cap">جولة سريعة تفتح القائمة وكل قسم وتقول وظيفته في سطر.</p>'
        + '<button class="outline" id="tourAgain">▶ شغّل الشرح من الأول</button>';
      tab.appendChild(sec);
      document.getElementById('tourAgain').onclick = function () { start(); };
    })();
  }

  window.__appTour = { start: start, stop: stop, go: show };

  function boot() { addSettingsButton(); watchFirstRun(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
