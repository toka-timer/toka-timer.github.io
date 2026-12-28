/* ===== السبورة (نسخة التجربة) — سبورة بترسم فوق PDF + سبورة فاضية ===== */
(function () {
  'use strict';
  var W = {};
  // أيقونات مرسومة بدل الإيموجي: الإيموجي بيتطلع مربع فاضي على أجهزة مافهاش الخط
  var ICON_PATHS = {
    share: '<path d="M12 3.5v10.5"/><path d="M12 3.5 8.5 7"/><path d="M12 3.5 15.5 7"/><path d="M5 13v5.6c0 .8.6 1.4 1.4 1.4h11.2c.8 0 1.4-.6 1.4-1.4V13"/>',
    save: '<path d="M12 3.5v10"/><path d="M7.8 9.3 12 13.5l4.2-4.2"/><path d="M4.5 16.5v2.2c0 .9.7 1.6 1.6 1.6h11.8c.9 0 1.6-.7 1.6-1.6v-2.2"/>',
    open: '<path d="M6.2 3.8h7.1l4.5 4.4V20c0 .3-.2.5-.5.5H6.7c-.3 0-.5-.2-.5-.5V3.8z"/><path d="M13.3 3.8v4.4h4.5"/><path d="M9 13h6"/><path d="M9 16.5h6"/>',
    pen: '<path d="M4 20.5l.7-3.4L16.2 5.6l2.7 2.7L7.4 19.8 4 20.5z"/><path d="M14.4 7.4l2.7 2.7"/>',
    files: '<path d="M4.5 6.5c0-.6.4-1 1-1h4l1.6 1.8h7.4c.6 0 1 .4 1 1v9.2c0 .6-.4 1-1 1h-13c-.6 0-1-.4-1-1V6.5z"/><path d="M4.5 10.5h15"/>',
    paper: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14.5 3.5V8H19"/><path d="M9 12.5h6.5"/><path d="M9 16h4"/>',
    trash: '<path d="M5.5 7h13"/><path d="M9.5 7V4.8h5V7"/><path d="M7.5 7l.8 12.2c0 .5.4.8.9.8h5.6c.5 0 .9-.3.9-.8L16.5 7"/><path d="M10.5 10.5v6"/><path d="M13.5 10.5v6"/>',
    close: '<path d="M6.5 6.5l11 11"/><path d="M17.5 6.5l-11 11"/>'
  };
  function ICON(k) {
    var p = ICON_PATHS[k];
    if (!p) return '';
    return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ' +
      'style="vertical-align:-3.5px;margin-inline-end:7px">' + p + '</svg>';
  }
  window.__wb = W;

  var $ = function (id) { return document.getElementById(id); };
  // مفيش alert خالص: توست خاص بالسبورة، عشان رسايلها تبان فوق السبورة مهما كان
  var wbToastEl = null, wbToastT = null;
  var toastFn = function (m) {
    try {
      if (!wbToastEl) {
        wbToastEl = document.createElement('div');
        wbToastEl.className = 'wbToast';
        document.body.appendChild(wbToastEl);
      }
      wbToastEl.textContent = m;
      wbToastEl.style.display = 'block';
      clearTimeout(wbToastT);
      wbToastT = setTimeout(function () { wbToastEl.style.display = 'none'; }, 4500);
    } catch (e) {}
  };
  function AR(n) {
    try { if (typeof window.AR === 'function') { var v = window.AR(n); if (v !== undefined && v !== null && v !== '') return v; } } catch (e) {}
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function arNum(s) {
    s = String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    var n = parseInt(s.replace(/[^0-9]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }

  /* ---------------- state ---------------- */
  var S = {
    docId: null, docName: '', kind: 'blank', pageCount: 0, pageIndex: 0,
    refW: 800, refH: 1130, zoom: 1, panX: 0, panY: 0,
    tool: 'pen', color: '#1d1d1f', thick: 1, paper: 'dots', strokes: [], notes: [], texts: [], imgs: [], audios: [], undo: [], redo: [], dirty: false,
    pdf: null, renderTask: null, loading: false, hiResT: null, drawing: false
  };
  var TOOL_W = { pen: 0.0056, pf: 0.0056, ink: 0.0027, brush: 0.0056, marker: 0.020, eraser: 0.034, rect: 0.0042, ellipse: 0.0042, line: 0.0042, arrow: 0.0042 };
  // perfect-freehand للخطوط الجديدة بس؛ الخطوط القديمة شايلة نوعها وبترسم زي ما هي
  var PF_PEN = true;
  function shapeRecOn() { try { return localStorage.getItem('wbShape.v1') === '1'; } catch (e) { return false; } }
  var SHAPES = { rect: 1, ellipse: 1, line: 1, arrow: 1 };
  var ERASE_W = 0.040;
  // the tab she was on before the whiteboard, so «رجوع للتطبيق» takes her back there
  var wbLastTab = 'quran';

  /* ---------------- tiny IndexedDB ---------------- */
  var DB = null;
  function idb() {
    return new Promise(function (res, rej) {
      if (DB) return res(DB);
      var q = indexedDB.open('rafeeq-wb', 2);
      q.onupgradeneeded = function () {
        var d = q.result;
        if (!d.objectStoreNames.contains('docs')) d.createObjectStore('docs', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('files')) d.createObjectStore('files', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('notes')) d.createObjectStore('notes', { keyPath: 'key' });
        if (!d.objectStoreNames.contains('folders')) d.createObjectStore('folders', { keyPath: 'id' });
      };
      q.onsuccess = function () { DB = q.result; res(DB); };
      q.onerror = function () { rej(q.error); };
    });
  }
  function tx(store, mode, fn) {
    return idb().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(store, mode), s = t.objectStore(store), out;
        out = fn(s);
        t.oncomplete = function () {
          try { res(out instanceof IDBRequest ? out.result : out); } catch (e) { res(out); }
        };
        t.onerror = function () { rej(t.error); };
        t.onabort = function () { rej(t.error); };
      });
    });
  }
  function put(store, val) { return tx(store, 'readwrite', function (s) { return s.put(val); }); }
  function get(store, key) { return tx(store, 'readonly', function (s) { return s.get(key); }); }
  function del(store, key) { return tx(store, 'readwrite', function (s) { return s.delete(key); }); }
  function all(store) { return tx(store, 'readonly', function (s) { return s.getAll(); }); }

  function storageFull() {
    toastFn('ذاكرة الجهاز اتملت. امسحي ملف قديم من «ملفاتي» أو امسحي كتابة صفحات مش محتاجاها.');
  }
  function storageFullNoStore() {
    toastFn('ذاكرة الجهاز اتملت، فالملف مفتوح دلوقتي بس مش هيتحفظ في «ملفاتي». امسحي ملف قديم وافتحيه تاني.');
  }

  /* ---------------- DOM ---------------- */
  var root, stage, wrap, baseCv, inkCv, liveCv, drawCv, ctxB, ctxI, ctxL, ctxD, nameEl, pageEl, emptyEl;
  var cssW = 0, cssH = 0;

  function refs() {
    root = $('tabWb');
    stage = $('wbStage'); wrap = $('wbWrap'); baseCv = $('wbBase');
    inkCv = $('wbInk'); liveCv = $('wbLive'); drawCv = liveCv;
    // مفيش desynchronized: على كروت أندرويد كتير بيترسم أسود ومش شفاف فوق السبورة
    // والكانفس التانيين بيفضلوا عاديين عشان قراءة البكسلات والاختبارات تفضل سليمة
    ctxB = baseCv.getContext('2d'); ctxI = inkCv.getContext('2d');
    ctxL = liveCv.getContext('2d'); ctxD = ctxI;
    W.desync = false;
    nameEl = $('wbName'); pageEl = $('wbNavPages'); emptyEl = $('wbEmpty');
  }

  function build() {
    if ($('tabWb')) {
      // another copy of this file already built the UI: just re-bind our refs and leave the DOM alone
      refs();
      if (typeof window.__wbHookDraw === 'function' && !drawCv.__wbBound) { drawCv.__wbBound = 1; window.__wbHookDraw(); }
      return;
    }
    root = document.createElement('div');
    root.id = 'tabWb';
    root.style.display = 'none';
    root.innerHTML = ''
      + '<h1 style="display:none">السبورة</h1>'
      + '<div class="wbHead">'
      + '  <div class="wbTitle"><b id="wbName">سبورة فاضية</b><small id="wbSub">اكتبي أو ارسمي براحتك</small></div>'
      + '</div>'
      + '<div class="wbStage" id="wbStage">'
      + '  <div class="wbEmpty" id="wbEmpty">'
      + '    <div class="wbEmptyIc">🖊️</div>'
      + '    <b>السبورة جاهزة</b>'
      + '    <p>افتحي ملف PDF من جهازك واكتبي فوقه، أو اكتبي على سبورة فاضية. كل حاجة بتتحفظ على جهازك بس.</p>'
      + '    <div class="wbEmptyBtns"><button id="wbOpen2" class="wbBtn">' + ICON('open') + 'افتحي PDF</button><button id="wbBlank2" class="wbBtn ghost">' + ICON('pen') + 'سبورة فاضية</button></div>'
      + '  </div>'
      + '  <div class="wbWrap" id="wbWrap" style="display:none">'
      + '    <canvas id="wbBase"></canvas><canvas id="wbInk"></canvas><canvas id="wbLive"></canvas>'
      + '  </div>'
      + '  <div class="wbNav" id="wbNav" style="display:none">'
      + '    <span id="wbNavPages" style="display:none;align-items:center;gap:8px">'
      + '      <button id="wbNext" class="wbPgBtn" aria-label="الصفحة التالية">›</button>'
      + '      <span class="wbPageWrap">صفحة <input id="wbPageNo" type="text" value="١" inputmode="numeric"> من <b id="wbPageCount">1</b></span>'
      + '      <button id="wbPrev" class="wbPgBtn" aria-label="الصفحة السابقة">‹</button>'
      + '    </span>'
      + '  </div>'
      + '  <button id="wbZoomLbl" class="wbZoomPill" aria-label="التكبير">100%</button>'
      + '</div>'
      + '<div class="wbZoomPop" id="wbZoomPop" style="display:none">'
      + '  <button id="wbZoomIn" class="wbPopBtn" aria-label="تكبير">＋</button>'
      + '  <button id="wbHome" class="wbPopBtn wbPopNum" aria-label="البداية">البداية</button>'
      + '  <button id="wbZoomOut" class="wbPopBtn" aria-label="تصغير">－</button>'
      + '</div>'
      + '<div class="wbNoteEd" id="wbNoteEd" style="display:none">'
      + '  <div class="wbNoteBox"><div class="wbNoteHd">الملاحظة</div>'
      + '    <textarea id="wbNoteTxt" dir="rtl" rows="5" placeholder="اكتبي هنا…"></textarea>'
      + '    <div class="wbNoteTx"><button id="wbNoteAll" class="wbTxB">تحديد الكل</button><button id="wbNoteCopy" class="wbTxB">نسخ</button><button id="wbNoteCut" class="wbTxB">قص</button><button id="wbNotePaste" class="wbTxB">لصق</button></div>'
      + '    <div class="wbNoteCols" id="wbNoteCols"></div>'
      + '    <div class="wbNoteBtns"><button id="wbNoteOk" class="wbBtn">حفظ</button><button id="wbNoteDel" class="wbBtn ghost">حذف</button><button id="wbNoteX" class="wbBtn ghost">إلغاء</button></div>'
      + '  </div>'
      + '</div>'
      + '<div class="wbTools" id="wbTools" style="display:none">'
      + '<div class="wbRow wbP1">'
      + '<button class="wbTool on" data-tool="pen" aria-label="قلم عادي"><span class="wbIc"><svg viewBox="0 0 26 16" width="26" height="16"><path d="M2 12.5C7 12 12 6 24 4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></span><span class="wbTbLbl">عادي</span></button>'
      + '<button class="wbTool" data-tool="ink" aria-label="قلم جاف"><span class="wbIc"><svg viewBox="0 0 26 16" width="26" height="16"><path d="M2 12.5C7 12 12 6 24 4.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></span><span class="wbTbLbl">جاف</span></button>'
      + '<button class="wbTool" data-tool="brush" aria-label="فرشاة"><span class="wbIc"><svg viewBox="0 0 26 16" width="26" height="16"><path d="M2 13.2C7 12.8 9 8.6 24 3.4C21 9.4 13 14.4 2 13.2Z" fill="currentColor"/></svg></span><span class="wbTbLbl">فرشاة</span></button>'
      + '<button class="wbTool" data-tool="marker" aria-label="ماركر"><span class="wbIc"><svg viewBox="0 0 26 16" width="26" height="16"><path d="M2 9h22" stroke="currentColor" stroke-width="7" stroke-linecap="square" opacity=".45"/></svg></span><span class="wbTbLbl">ماركر</span></button>'
      + '<button class="wbTool" data-tool="note" aria-label="ملاحظة"><span class="wbIc">🗒️</span><span class="wbTbLbl">ملاحظة</span></button>'
      + '<button class="wbTool" data-tool="text" aria-label="نص"><span class="wbIc">🅣</span><span class="wbTbLbl">نص</span></button>'
      + '</div>'
      + '<div class="wbExtra" id="wbExtra">'
      + '<div class="wbRow">'
      + '<button class="wbTool" data-tool="eraser" aria-label="أستيكة"><span class="wbIc">🧽</span><span class="wbTbLbl">أستيكة</span></button>'
      + '<button class="wbTool" data-tool="select" aria-label="تحديد بصندوق"><span class="wbIc"><svg viewBox="0 0 26 16" width="26" height="16"><rect x="2.2" y="2.2" width="21.6" height="11.6" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3.6 2.6"/></svg></span><span class="wbTbLbl">صندوق</span></button>'
      + '<button class="wbTool" data-tool="lasso" aria-label="تحديد حر"><span class="wbIc"><svg viewBox="0 0 26 16" width="26" height="16"><path d="M6 13c-2.6-1-4-3-3.4-5.6C3.4 3.6 8.6 2 13 2s9 1.6 9.6 5.4c.5 3-2 5.2-5.4 5.8-2 .4-3.6.2-4.6.6-.8.3-1 1.4-.4 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3.4 2.4"/></svg></span><span class="wbTbLbl">لاسو</span></button>'
      + '<button class="wbTool" data-tool="rect" aria-label="مستطيل"><span class="wbIc">▭</span><span class="wbTbLbl">مستطيل</span></button>'
      + '<button class="wbTool" data-tool="ellipse" aria-label="دايرة"><span class="wbIc">◯</span><span class="wbTbLbl">دايرة</span></button>'
      + '<button class="wbTool" data-tool="line" aria-label="سطر"><span class="wbIc">╱</span><span class="wbTbLbl">سطر</span></button>'
      + '<button class="wbTool" data-tool="arrow" aria-label="سهم"><span class="wbIc">↗</span><span class="wbTbLbl">سهم</span></button>'
      + '<button class="wbTool" data-insert="img" aria-label="صورة"><span class="wbIc">🖼️</span><span class="wbTbLbl">صور</span></button>'
      + '<button class="wbTool" data-insert="voice" aria-label="تسجيل صوتي"><span class="wbIc">🎙️</span><span class="wbTbLbl">صوت</span></button>'
      + '<button class="wbTool" data-insert="audiofile" aria-label="ملف صوتي"><span class="wbIc">🎵</span><span class="wbTbLbl">ملف صوت</span></button>'
      + '</div>'
      + '<div class="wbRow wbThickRow">'
      + '<button class="wbThick" data-th="0.35" aria-label="شعرة"><i style="width:2px;height:2px"></i></button>'
      + '<button class="wbThick" data-th="0.7" aria-label="رقيق"><i style="width:4px;height:4px"></i></button>'
      + '<button class="wbThick on" data-th="1" aria-label="متوسط"><i style="width:7px;height:7px"></i></button>'
      + '<button class="wbThick" data-th="1.7" aria-label="عريض"><i style="width:9px;height:9px"></i></button>'
      + '<button class="wbThick" data-th="2.6" aria-label="عريض جدًا"><i style="width:13px;height:13px"></i></button>'
      + '</div>'
      + '<div class="wbRow wbColorRow">'
      + '<button class="wbColor on" data-c="#1d1d1f" style="--c:#1d1d1f" aria-label="أسود"></button>'
      + '<button class="wbColor" data-c="#c0392b" style="--c:#c0392b" aria-label="أحمر"></button>'
      + '<button class="wbColor" data-c="#e8552d" style="--c:#e8552d" aria-label="برتقالي"></button>'
      + '<button class="wbColor" data-c="#f5b301" style="--c:#f5b301" aria-label="أصفر"></button>'
      + '<button class="wbColor" data-c="#1f7a4d" style="--c:#1f7a4d" aria-label="أخضر"></button>'
      + '<button class="wbColor" data-c="#1f6feb" style="--c:#1f6feb" aria-label="أزرق"></button>'
      + '<button class="wbColor" data-c="#6c3fbf" style="--c:#6c3fbf" aria-label="بنفسجي"></button>'
      + '<button class="wbColor" data-c="#c2185b" style="--c:#c2185b" aria-label="وردي"></button>'
      + '<button class="wbColor" data-c="#8d5524" style="--c:#8d5524" aria-label="بني"></button>'
      + '</div>'
      + '<div class="wbRow"><button class="wbWide" data-act="boards">📚 سبوراتي</button><button class="wbWide" data-act="newboard">＋ سبورة جديدة</button><button class="wbWide" data-act="hide">👁 إخفاء</button></div>'
      + '<div class="wbRow wbZoomRow"><button class="wbZoomBtn" data-zoom="out" aria-label="تصغير">－</button><button class="wbZoomBtn wbZoom100" data-zoom="100">١٠٠٪</button><button class="wbZoomBtn" data-zoom="in" aria-label="تكبير">＋</button></div>'
      + '</div>'
      + '<button class="wbMoreToggle" id="wbMoreToggle" aria-label="أدوات أكتر">المزيد ⌄</button>'
      + '</div>'
      + '<div class="wbQuick" id="wbQuick">'
      + '<button class="wbQPen on" data-qpen="pen" aria-label="قلم عادي">عادي</button>'
      + '<button class="wbQPen" data-qpen="marker" aria-label="ماركر">ماركر</button>'
      + '<button class="wbQPen" data-qpen="ink" aria-label="قلم جاف">جاف</button>'
      + '<span class="wbQSep"></span>'
      + '<button class="wbQCol on" data-qc="#1d1d1f" style="--c:#1d1d1f" aria-label="أسود"></button>'
      + '<button class="wbQCol" data-qc="#1f6feb" style="--c:#1f6feb" aria-label="أزرق"></button>'
      + '<button class="wbQCol" data-qc="#c0392b" style="--c:#c0392b" aria-label="أحمر"></button>'
      + '</div>'
      + '<div class="wbBar" id="wbZoomBox">'
      + '<button id="wbBackApp" class="wbBarBtn" aria-label="رجوع للتطبيق"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/><path d="M9 12h9"/></svg></button>'
      + '<button id="wbUndo" class="wbBarBtn" aria-label="تراجع">↶</button>'
      + '<button id="wbRedo" class="wbBarBtn" aria-label="إعادة">↷</button>'
      + '<button id="wbEraserBtn" class="wbBarBtn" aria-label="أستيكة"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 20h12"/><path d="M4.5 15.5l7-7 5 5-4.5 4.5H6z"/></svg></button>'
      + '<button id="wbSelBtn" class="wbBarBtn" aria-label="تحديد بصندوق"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.4" y="3.4" width="17.2" height="17.2" rx="3.2" stroke-dasharray="4 3.2"/></svg></button>'
      + '<button id="wbLassoBtn" class="wbBarBtn" aria-label="تحديد حر"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19c-2.6-1-4-3-3.4-5.6C3.4 9.6 8.6 8 13 8s9 1.6 9.6 5.4c.5 3-2 5.2-5.4 5.8-2 .4-3.6.2-4.6.6-.8.3-1 1.4-.4 2" stroke-dasharray="3.4 2.4"/></svg></button>'
      + '<button id="wbPenBtn" class="wbBarBtn on" aria-label="الأدوات"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4 9.5-9.5 3 3L8 19z"/><path d="M14.5 6.5l3 3"/></svg></button>'
      + '<button id="wbMore" class="wbBarBtn" aria-label="المزيد">⋯</button>'
      + '</div>'
      + '<button id="wbEye" class="wbEye" aria-label="إظهار الأدوات" style="display:none">👁</button>'
      + '<div style="display:none">'
      + '  <button id="wbOpen"></button><button id="wbNew"></button><button id="wbFiles"></button><button id="wbShare"></button><button id="wbClear"></button>'
      + '</div>'
      + '<div class="wbSheet" id="wbMoreSheet" style="display:none"><div class="wbSheetIn wbMoreIn">'
      + '  <b>المزيد</b>'
      + '  <p class="wbMuted" id="wbMoreName" style="margin:2px 0 8px"></p>'
      + '  <button class="wbMoreBtn" data-more="open">' + ICON('open') + 'فتح PDF</button>'
      + '  <button class="wbMoreBtn" data-more="new">' + ICON('pen') + 'سبورة جديدة</button>'
      + '  <button class="wbMoreBtn" data-more="files">' + ICON('files') + 'سبوراتي</button>'
      + '  <button class="wbMoreBtn" data-more="paper">' + ICON('paper') + 'ورق السبورة</button>'
      + '  <button class="wbMoreBtn" data-more="share">' + ICON('share') + 'مشاركة</button>'
      + '  <button class="wbMoreBtn" data-more="shapes" id="wbShapeBtn">✏️ تحويل الخط لشكل: مقفول</button>'
      + '  <button class="wbMoreBtn" data-more="clear">' + ICON('trash') + 'امسح الكتابة على الصفحة</button>'
      + '  <button class="wbMoreBtn" data-more="back">↩ رجوع للتطبيق</button>'
      + '  <button class="wbMoreBtn ghost" data-more="close">إغلاق</button>'
      + '</div></div>'
      + '<div class="wbFiles" id="wbFilesPane" style="display:none"><div class="wbFilesIn" id="wbFilesIn"></div></div>'
      + '<input type="file" id="wbPick" accept="application/pdf" style="display:none">'
      + '<input type="file" id="wbImgPick" accept="image/*" multiple style="display:none">'
      + '<input type="file" id="wbAudioPick" accept="audio/*" style="display:none">'
      + '<div class="wbSheet" id="wbPaperPick" style="display:none"><div class="wbSheetIn">'
      + '  <b>ورق السبورة</b><p class="wbMuted">اسم السبورة ونوع الورق</p>'
      + '  <input id="wbPaperName" class="wbNameIn" type="text" placeholder="اسم السبورة" maxlength="60">'
      + '  <div class="wbPaperRow">'
      + '    <button class="wbPaper" data-paper="dots"><span class="wbPv dots"></span>منقّطة</button>'
      + '    <button class="wbPaper" data-paper="blank"><span class="wbPv blank"></span>فاضية</button>'
      + '    <button class="wbPaper" data-paper="ruled"><span class="wbPv ruled"></span>مخططة</button>'
      + '    <button class="wbPaper" data-paper="grid"><span class="wbPv grid"></span>مقلمة</button>'
      + '  </div>'
      + '  <button id="wbPaperX" class="wbBtn ghost" style="margin-top:10px">إلغاء</button>'
      + '</div></div>'
      + '<div class="wbSheet" id="wbAct" style="display:none"><div class="wbSheetIn wbActIn" id="wbActIn"></div></div>';
    var main = document.querySelector('main') || document.body;
    main.appendChild(root);
    refs();
    window.__wbHookDraw = bindDraw;
    drawCv.__wbBound = 1;

    $('wbOpen').onclick = $('wbOpen2').onclick = function () { $('wbPick').click(); };
    $('wbBlank2').onclick = function () { askPaper(); };
    $('wbNew').onclick = function () { askPaper(); };
    $('wbPaperX').onclick = function () { $('wbPaperPick').style.display = 'none'; };
    $('wbPaperPick').addEventListener('click', function (e) {
      var b = e.target.closest('[data-paper]');
      if (!b) return;
      $('wbPaperPick').style.display = 'none';
      var nm = ($('wbPaperName') && $('wbPaperName').value || '').trim();
      newBlank(b.getAttribute('data-paper'), nm);
    });
    $('wbFiles').onclick = function () { openFiles(null); };
    $('wbShare').onclick = function () { shareBoard(); };
    $('wbName').onclick = renameCurrent;
    $('wbName').style.cursor = 'pointer';
    $('wbPick').onchange = function (e) { var f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) openFile(f); };
    $('wbImgPick').onchange = function (e) {
      var fs = e.target.files ? [].slice.call(e.target.files) : [];
      e.target.value = '';
      if (fs.length) insertPictures(fs);
    };
    $('wbAudioPick').onchange = function (e) { var f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) insertAudioFile(f); };
    $('wbUndo').onclick = undo;
    $('wbRedo').onclick = redo;
    $('wbClear').onclick = clearPage;
    $('wbZoomIn').onclick = function () { setZoom(zoomPct() * zoomStepUp()); };
    $('wbZoomOut').onclick = function () { setZoom(zoomPct() / zoomStepDown()); };
    $('wbHome').onclick = function () {
      setView(homeView());
      hideTools();
      toastFn('رجعت لأول السبورة.');
    };
    // زر صغير فوق شمال السبورة: بيقولك نسبة التكبير، ودوس عليه ترجع ١٠٠٪
    $('wbZoomLbl').onclick = function () {
      hideTools();
      setView(homeView());
      toastFn('رجعت لـ١٠٠٪.');
    };
    $('wbMore').onclick = function () {
      hideTools();
      var mn = $('wbMoreName');
      if (mn) mn.textContent = S.docName ? ('السبورة: ' + S.docName) : '';
      $('wbMoreSheet').style.display = 'flex';
    };
    if ($('wbBackApp')) $('wbBackApp').onclick = function () { backToApp(); };
    $('wbMoreSheet').addEventListener('click', function (e) {
      var b = e.target.closest('[data-more]');
      if (!b) { if (e.target === $('wbMoreSheet')) $('wbMoreSheet').style.display = 'none'; return; }
      var k = b.getAttribute('data-more');
      $('wbMoreSheet').style.display = 'none';
      var sb0 = $('wbShapeBtn'); if (sb0) sb0.textContent = '✏️ تحويل الخط لشكل: ' + (shapeRecOn() ? 'مفتوح' : 'مقفول');
      if (k === 'open') $('wbOpen').click();
      else if (k === 'new') $('wbNew').click();
      else if (k === 'files') $('wbFiles').click();
      else if (k === 'paper') patternSheet();
      else if (k === 'share') $('wbShare').click();
      else if (k === 'shapes') {
        var onS = !shapeRecOn();
        try { localStorage.setItem('wbShape.v1', onS ? '1' : '0'); } catch (e) {}
        var sbS = $('wbShapeBtn'); if (sbS) sbS.textContent = '✏️ تحويل الخط لشكل: ' + (onS ? 'مفتوح' : 'مقفول');
        toastFn(onS ? 'تحويل الخط لشكل: مفتوح — امسكي إيدك ساكنة في آخر الخط.' : 'تحويل الخط لشكل: مقفول.');
      }
      else if (k === 'clear') $('wbClear').click();
      else if (k === 'back') backToApp();
    });
    var ncBox = $('wbNoteCols');
    if (ncBox) ncBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nc]');
      if (!b) return;
      if (editingKind === 'text') { if (editingNote) { editingNote.c = b.getAttribute('data-nc'); redraw(); scheduleSave(); } return; }
      if (editingNote) setNoteColour(editingNote, b.getAttribute('data-nc'));
    });
    $('wbNoteOk').onclick = function () { editorSave(); };
    $('wbNoteX').onclick = function () {
      var n0 = editingNote;
      if (n0 && editingKind === 'text' && noteWasNew && !$('wbNoteTxt').value.trim()) {
        var arr = editingKind === 'text' ? S.texts : S.notes;
        var i0 = arr.indexOf(n0);
        if (i0 >= 0) arr.splice(i0, 1);
        var at = editingKind === 'text' ? 'txtadd' : 'noteadd';
        if (hist.length && hist[hist.length - 1].type === at && hist[hist.length - 1].n === n0) hist.pop();
        syncBar(); redraw(); scheduleSave();
      }
      closeNoteEditor();
    };
    $('wbNoteDel').onclick = function () { editorDelete(); };
    // ---- تحديد / نسخ / قص / لصق داخل محرّر الملاحظة ----
    var txEl = function () { return $('wbNoteTxt'); };

    function txInsert(txt) {
      var t = txEl(); if (!t || !txt) return;
      var a = (t.selectionStart == null) ? t.value.length : t.selectionStart;
      var b = (t.selectionEnd == null) ? a : t.selectionEnd;
      t.value = t.value.slice(0, a) + txt + t.value.slice(b);
      var p2 = a + txt.length;
      try { t.focus(); t.setSelectionRange(p2, p2); } catch (e) {}
      try { t.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    }
    function txSel() {
      var t = txEl(); if (!t) return null;
      var a = t.selectionStart || 0, b = t.selectionEnd || 0;
      if (a === b) return null;
      return { a: a, b: b, s: t.value.slice(a, b) };
    }
    function txLegacyCopy(txt) {
      try {
        var ta = document.createElement('textarea'); ta.value = txt;
        ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
      } catch (e) {}
    }
    function txCopy(cut) {
      var t = txEl(); if (!t) return;
      var sel = txSel();
      var txt = sel ? sel.s : t.value;
      if (!txt) { toastFn('مفيش نص يتنسخ.'); return; }
      var done = function () {
        if (cut && sel) {
          t.value = t.value.slice(0, sel.a) + t.value.slice(sel.b);
          try { t.focus(); t.setSelectionRange(sel.a, sel.a); } catch (e) {}
          try { t.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
        }
        toastFn(cut ? 'اتقصّ.' : 'اتنسخ.');
      };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(done, function () { txLegacyCopy(txt); done(); }); return; }
      } catch (e) {}
      txLegacyCopy(txt); done();
    }
    if ($('wbNoteAll')) $('wbNoteAll').onclick = function () {
      if (Date.now() < noteTxReady) return;
      var t = txEl(); if (!t) return;
      try { t.focus(); t.setSelectionRange(0, t.value.length); } catch (e) {}
    };
    if ($('wbNoteCopy')) $('wbNoteCopy').onclick = function () { if (Date.now() < noteTxReady) return; txCopy(false); };
    if ($('wbNoteCut')) $('wbNoteCut').onclick = function () { if (Date.now() < noteTxReady) return; txCopy(true); };
    if ($('wbNotePaste')) $('wbNotePaste').onclick = function () {
      if (Date.now() < noteTxReady) return;
      try {
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then(function (txt) { txInsert(txt); }, function () {
            toastFn('الصقي من لوحة المفاتيح: اضغطي مطوّلًا في المربع واختاري «لصق».');
          });
          return;
        }
      } catch (e) {}
      toastFn('الصقي من لوحة المفاتيح: اضغطي مطوّلًا في المربع واختاري «لصق».');
    };
    $('wbPenBtn').onclick = function () { toggleTools(); };
    if ($('wbHide')) $('wbHide').onclick = function () { setChrome(false); };
    $('wbEye').onclick = function () { setChrome(true); };
    $('wbSelBtn').onclick = function () {
      var b = document.querySelector('#wbTools [data-tool="select"]');
      if (b) b.click();
      hideTools();
    };
    $('wbLassoBtn').onclick = function () {
      var b = document.querySelector('#wbTools [data-tool="lasso"]');
      if (b) b.click();
      hideTools();
    };
    // «المزيد» في لوحة الأدوات: بيفتح الصفوف الأقل استخدامًا
    $('wbMoreToggle').onclick = function () {
      var t = $('wbTools');
      var on = t.classList.toggle('open');
      this.textContent = on ? 'أقل ⌃' : 'المزيد ⌄';
      fitPanel(); requestAnimationFrame(fitPanel);
    };
    $('wbEraserBtn').onclick = function () {
      var b = document.querySelector('#wbTools [data-tool="eraser"]');
      if (b) b.click();
      hideTools();
    };
    $('wbPrev').onclick = function () { goPage(S.pageIndex - 1); };
    $('wbNext').onclick = function () { goPage(S.pageIndex + 1); };
    $('wbPageNo').onchange = function () { var n = arNum(this.value); if (n) goPage(n - 1); else this.value = AR(S.pageIndex + 1); };

    var tb = $('wbTools');
    tb.addEventListener('click', function (e) {
      setTimeout(syncBar, 0);
      var act = e.target.closest('[data-act]');
      if (act) {
        var av = act.getAttribute('data-act');
        hideTools();
        if (av === 'boards') openFiles();
        else if (av === 'newboard') askPaper();
        else if (av === 'hide') setChrome(false);
        return;
      }
      var zb = e.target.closest('[data-zoom]');
      if (zb) {
        var zv = zb.getAttribute('data-zoom');
        if (zv === 'in') setZoom(zoomPct() * zoomStepUp());
        else if (zv === 'out') setZoom(zoomPct() / zoomStepDown());
        else { setView(homeView()); toastFn('رجعت لـ١٠٠٪.'); }
        return;
      }
      var ins = e.target.closest('[data-insert]');
      if (ins) {
        if (ins.getAttribute('data-insert') === 'img') { hideTools(); pickPicture(); }
        else if (ins.getAttribute('data-insert') === 'voice') { startVoice(); }
        else if (ins.getAttribute('data-insert') === 'audiofile') { hideTools(); pickAudioFile(); }
        return;
      }
      var t = e.target.closest('[data-tool]');
      if (t) {
        S.tool = t.getAttribute('data-tool');
        var q = tb.querySelectorAll('[data-tool]');
        for (var i = 0; i < q.length; i++) q[i].classList.toggle('on', q[i] === t);
        if (S.tool !== 'select' && S.tool !== 'lasso' && (SEL.length || marq || lasso)) { selClear(); marq = null; lasso = null; redraw(); }
        syncQuick();
        if (S.tool === 'eraser') { try { toastFn('الأستيكة شغالة — اسحبي على الخط عشان يتمسح.'); } catch (eT) {} }
        return;
      }
      var th = e.target.closest('[data-th]');
      if (th) {
        S.thick = parseFloat(th.getAttribute('data-th')) || 1;
        var qt = tb.querySelectorAll('[data-th]');
        for (var m = 0; m < qt.length; m++) qt[m].classList.toggle('on', qt[m] === th);
        return;
      }
      var c = e.target.closest('[data-c]');
      if (c) {
        S.color = c.getAttribute('data-c');
        if (selectedNote) setNoteColour(selectedNote, S.color);
        if (S.tool === 'eraser') { S.tool = 'pen'; var q2 = tb.querySelectorAll('[data-tool]'); for (var j = 0; j < q2.length; j++) q2[j].classList.toggle('on', q2[j].getAttribute('data-tool') === 'pen'); }
        var q3 = tb.querySelectorAll('[data-c]');
        for (var k = 0; k < q3.length; k++) q3[k].classList.toggle('on', q3[k] === c);
        syncQuick();
      }
    });

    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (x) {}
    bindDraw();
    bindQuick();
    var resizeT = null;
    window.addEventListener('resize', function () {
      // split screen and rotation fire a burst of resize events; wait until the size settles
      if (resizeT) clearTimeout(resizeT);
      resizeT = setTimeout(function () { resizeT = null; afterResize(); }, 90);
    });
    function afterResize() {
      // the window has already changed size, so the old view was drawn for the size in S.vw/S.vh
      var ow = S.vw || viewW(), oh = S.vh || viewH();
      var cx = S.view ? S.view.x + ow / 2 / S.view.s : 0;
      var cy = S.view ? S.view.y + oh / 2 / S.view.s : 0;
      // was the whole page on screen before the change? then keep the whole page on screen
      var pw = (S.kind === 'pdf' && S.pdf) ? S.refW : 800, ph = (S.kind === 'pdf' && S.pdf) ? S.refH : 1130;
      var wasFit = S.view ? (pw * S.view.s <= ow * 1.03 && ph * S.view.s <= oh * 1.03) : true;
      fitStage();
      if (S.view) {
        if (wasFit) {
          // she was looking at the whole page: a split screen shows the whole page too
          S.view = homeView();
        } else {
          // zoomed in on purpose: keep the same zoom and the same spot in the middle
          S.view.x = cx - viewW() / 2 / S.view.s;
          S.view.y = cy - viewH() / 2 / S.view.s;
        }
      }
      // the canvas is changing size, so the rendered page bitmap no longer matches it:
      // drop the "already drawn" marker, or the board keeps a blank page forever
      S.renderedPage = -1; pagePxScale = 0; S.renderKey = null;
      if (root.style.display === 'none' || wrap.style.display === 'none') return;
      layout(true);
      if (S.kind === 'pdf' && S.pdf) scheduleHiRes();
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { flush(); stopVoice(); } });
    window.addEventListener('pagehide', flush);
  }

  /* ---------------- layout / canvases ---------------- */
  /* ---------------- layout / canvases ---------------- */
  // the board fills the screen now: no header above it and no tab bar under it,
  // so the paper runs edge to edge and the floating tools sit on top
  // a fixed strip at the very top of the page (the test-build banner on the
  // preview) must not sit on top of the paper, so the board starts under it
  function topStripH() {
    var hs = 0;
    try {
      var list = document.querySelectorAll('body > div, body > header');
      for (var i = 0; i < list.length; i++) {
        var e = list[i], cs = getComputedStyle(e);
        if (cs.position !== 'fixed' || cs.display === 'none') continue;
        var r = e.getBoundingClientRect();
        if (r.top <= 0.5 && r.height >= 8 && r.height <= 40) hs = Math.max(hs, Math.round(r.height));
      }
    } catch (err) {}
    return hs;
  }
  function soloLayout() {
    var main = document.querySelector('main');
    if (!main) return;
    if (document.body.classList.contains('wbSolo')) {
      main.style.paddingTop = topStripH() + 'px';
      main.style.paddingBottom = '0px';
    } else {
      main.style.paddingTop = '';
      main.style.paddingBottom = '';
    }
  }
  function soloOn(on) {
    try { document.body.classList.toggle('wbSolo', !!on); } catch (e) {}
    soloLayout();
  }
  function backToApp() {
    hideTools();
    try { if (typeof window.showTab === 'function') { window.showTab(wbLastTab || 'quran'); return; } } catch (e) {}
    var b = document.querySelector('.tabbtn');
    if (b) b.click();
  }
  function fitStage() {
    var st = $('wbStage');
    if (!st) return;
    st.style.touchAction = 'none';
    var r = st.getBoundingClientRect();
    var top = r.top + (window.pageYOffset || document.documentElement.scrollTop || 0);
    soloLayout();
    var gap = document.body.classList.contains('wbSolo') ? 0 : 86;
    var h = Math.max(240, Math.round(window.innerHeight - top - gap));
    st.style.height = h + 'px';
    if (window.__wbDropRect) window.__wbDropRect();
  }
  // حجم كانفس الرسم: مش أكبر من اللي الشاشة محتاجاه. فون بـ3x بيطلع كانفس
  // ٣.٥ مليون بكسل وكل فريم بيدفع التمن، فبنحط سقف وننزل لـ1.5x على الشاشات الكبيرة
  var dprCache = { w: 0, h: 0, v: 1 };
  function DPR() {
    var w = viewW(), h = viewH();
    if (dprCache.w === w && dprCache.h === h) return dprCache.v;
    var d = Math.min(window.devicePixelRatio || 1, 2);
    while (d > 1 && w * h * d * d > 2600000) d = Math.round((d - 0.25) * 100) / 100;
    if (d < 1) d = 1;
    dprCache = { w: w, h: h, v: d };
    return d;
  }
  function viewW() { return Math.max(120, stage.clientWidth); }
  function viewH() { return Math.max(120, stage.clientHeight); }

  /* the scale at which 100% is shown: a PDF page fitted to the screen, or the
     old 800x1130 board for a blank canvas (keeps every old stroke where it was) */
  function fitScaleFor(w, h) {
    if (S.kind === 'pdf' && S.pdf) return Math.min(w / S.refW, h / S.refH) * 0.97;
    return Math.min(w / 800, h / 1130);
  }
  function fitScale() { return fitScaleFor(viewW(), viewH()); }
  var ZOOM_MIN = 0.20;   // ٢٠٪ من مقاس «الصفحة كاملة» = الصفحة صغيرة وواضحة
  var ZOOM_MAX = 40;     // ٤٠٠٠٪ = ~٦٢ بيكسل جهاز لكل نقطة PDF، الحرف بيملا الشاشة
  function zoomStepUp() { return zoomPct() < 400 ? 1.4 : 1.7; }
  function zoomStepDown() { return zoomPct() > 500 ? 1.7 : 1.4; }
  function homeView() {
    var fs = fitScale();
    if (S.kind === 'pdf' && S.pdf) {
      return { x: (S.refW - viewW() / fs) / 2, y: (S.refH - viewH() / fs) / 2, s: fs };
    }
    return { x: (800 - viewW() / fs) / 2, y: (1130 - viewH() / fs) / 2, s: fs };
  }
  var zoomT = 0;
  // الرسم بعد ما الزووم يهدى: أثناء الإيماءة بنكبّر الصورة الموجودة بالـCSS (رخيص)،
  // وبعدها بنعمل رسمة واحدة. قبل كده كان بيترسم مع كل خطوة زووم.
  function scheduleZoomSettle() {
    if (zoomT) clearTimeout(zoomT);
    zoomT = setTimeout(function () {
      zoomT = 0;
      if (!S.view) return;
      if (S.kind === 'pdf' && S.pdf) renderBase(); else paint();
    }, 200);
  }
  function setView(v, paintNow) {
    S.view = { x: v.x, y: v.y, s: v.s };
    applyView();
    zoomLabel();
    if (paintNow === false) { scheduleZoomSettle(); return; }
    paint();
    // the page bitmap is tied to the zoom level: without this the PDF stays at the old
    // resolution and looks blurry the moment she zooms in
    if (S.kind === 'pdf' && S.pdf) scheduleHiRes();
  }
  function applyView() {
    var rv = S.rview, v = S.view;
    if (!rv || (Math.abs(rv.s - v.s) < 1e-6 && Math.abs(rv.x - v.x) < 1e-6 && Math.abs(rv.y - v.y) < 1e-6)) {
      wrap.style.transform = 'none';
      return;
    }
    var k = v.s / rv.s;
    var tx = (rv.x - v.x) * v.s, ty = (rv.y - v.y) * v.s;
    wrap.style.transformOrigin = '0 0';
    wrap.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')';
  }
  function sizeCanvases() {
    var d = DPR(), w = Math.round(viewW() * d), h = Math.round(viewH() * d);
    if (baseCv.width !== w || baseCv.height !== h) {
      baseCv.width = inkCv.width = liveCv.width = w;
      baseCv.height = inkCv.height = liveCv.height = h;
    }
    [baseCv, inkCv, liveCv].forEach(function (c) {
      c.style.width = viewW() + 'px';
      c.style.height = viewH() + 'px';
    });
    wrap.style.width = viewW() + 'px';
    wrap.style.height = viewH() + 'px';
  }
  /* rasterise the whole view: paper, then every stroke */
  function paint() {
    if (!stage || wrap.style.display === 'none') return;
    W.paints = (W.paints || 0) + 1;
    sizeCanvases();
    S.rview = { x: S.view.x, y: S.view.y, s: S.view.s };
    wrap.style.transform = 'none';
    drawPaper();
    redraw();
    zoomLabel();
    S.vw = viewW(); S.vh = viewH();
  }
  function layout(rerender) {
    if (!stage || wrap.style.display === 'none') return;
    if (!S.view) setView(homeView(), false);
    applyView();
    if (rerender !== false) paint();
  }
  function zoomPct() { return Math.round((S.view.s / fitScale()) * 100); }
  function setZoom(z) {   // z = fraction of 100%
    var fs = fitScale();
    var target = Math.max(fs * ZOOM_MIN, Math.min(fs * ZOOM_MAX, fs * (z / 100)));
    var v = S.view, cx = viewW() / 2, cy = viewH() / 2;
    var wx = v.x + cx / v.s, wy = v.y + cy / v.s;
    setView({ x: wx - cx / target, y: wy - cy / target, s: target }, false);
  }
  function showNav(on) {
    var n = $('wbNav');
    if (n) { n.style.display = on ? 'flex' : 'none'; n.classList.remove('wbChromeOff'); }
    if (pageEl) pageEl.style.display = on ? 'flex' : 'none';
  }
  function zoomLabel() {
    var el = $('wbZoomLbl');
    if (el) el.textContent = zoomPct() + '%';
  }
  function armZoomDim() {}
  var chromeOn = true;
  function setChrome(on) {
    chromeOn = !!on;
    var ids = ['wbZoomBox', 'wbTools', 'wbZoomPop', 'wbNav'];
    ids.forEach(function (id) {
      var el = $(id); if (!el) return;
      if (on) { el.classList.remove('wbChromeOff'); }
      else { el.classList.add('wbChromeOff'); }
    });
    var hd = root && root.querySelector('.wbHead');
    if (hd) hd.classList.toggle('wbChromeOff', !on);
    var stg = $('wbStage');
    if (stg) {
      if (on) { stg.classList.remove('wbFull'); stg.style.height = ''; }
      else { stg.classList.add('wbFull'); stg.style.height = ''; hideTools(); }
    }
    var eye = $('wbEye');
    if (eye) eye.style.display = on ? 'none' : 'flex';
    if (on && $('wbNav') && pageEl && pageEl.style.display === 'none') $('wbNav').classList.add('wbChromeOff');
    if (window.__wbDropRect) window.__wbDropRect();
    setTimeout(function () { if (wrap.style.display !== 'none') layout(true); else fitStage(); }, 40);
    fitPanel();
  }
  function hideTools() {
    var t = $('wbTools'); if (t) t.style.display = 'none';
    var qk0 = $('wbQuick'); if (qk0) qk0.style.display = 'flex';
    var mt = $('wbMoreToggle'); if (mt && t && t.classList.contains('open')) { t.classList.remove('open'); mt.textContent = 'المزيد ⌄'; }
    var p = $('wbZoomPop'); if (p) p.style.display = 'none';
  }
  // البانل بيتحشر في المساحة الفاضلة: من فوق حد الشاشة، ومن تحت قبل الشريط السفلي
  // وقبل شريط السورة لو ظاهر. لو المحتوى أكبر، بيسكرول جواه و«أقل» بتفضل لازقة في آخره
  function fitPanel() {
    var t = $('wbTools');
    if (!t || getComputedStyle(t).display === 'none') return;
    var vh = window.innerHeight || 0;
    var bar = document.querySelector('.wbBar');
    var bt = bar ? bar.getBoundingClientRect().top : vh - 58;
    var mt = vh;
    var mini = $('qMini');
    if (mini && getComputedStyle(mini).display !== 'none') {
      var mr = mini.getBoundingClientRect();
      if (mr.height > 2 && mr.width > 2) mt = Math.min(mt, mr.top);
    }
    var limit = Math.min(bt, mt) - 8;
    if (limit > vh - 8) limit = vh - 8;
    if (limit < 90) limit = Math.min(90, vh - 8);
    t.style.bottom = Math.max(6, Math.round(vh - limit)) + 'px';
    t.style.maxHeight = Math.max(70, Math.round(limit - 6)) + 'px';
  }
  function toggleTools() {
    var t = $('wbTools'); if (!t) return;
    var pop = $('wbZoomPop'); if (pop) pop.style.display = 'none';
    t.style.display = (t.style.display === 'flex') ? 'none' : 'flex';
    // الشيت لما يفتح بياخد مكان الصف السريع، ويرجع تاني لما يقفل
    var qk1 = $('wbQuick'); if (qk1) qk1.style.display = (t.style.display === 'flex') ? 'none' : 'flex';
    if (t.style.display === 'flex') { fitPanel(); requestAnimationFrame(fitPanel); }
  }
  // الصف السريع: ٣ أقلام و٣ ألوان ظاهرين دايمًا، دوسة واحدة
  function syncQuick() {
    var qk = $('wbQuick');
    if (!qk) return;
    var qp = qk.querySelectorAll('[data-qpen]'), i;
    for (i = 0; i < qp.length; i++) qp[i].classList.toggle('on', qp[i].getAttribute('data-qpen') === S.tool);
    var qc = qk.querySelectorAll('[data-qc]');
    for (i = 0; i < qc.length; i++) qc[i].classList.toggle('on', qc[i].getAttribute('data-qc') === S.color);
  }
  function bindQuick() {
    var qk = $('wbQuick');
    if (!qk) return;
    qk.addEventListener('click', function (e) {
      var pb = e.target.closest('[data-qpen]');
      if (pb) {
        S.tool = pb.getAttribute('data-qpen');
        if (SEL.length || marq || lasso) { selClear(); marq = null; lasso = null; }
        syncBar(); syncQuick(); redraw();
        return;
      }
      var cb = e.target.closest('[data-qc]');
      if (cb) {
        S.color = cb.getAttribute('data-qc');
        if (selectedNote) setNoteColour(selectedNote, S.color);
        if (S.tool === 'eraser') S.tool = 'pen';
        syncBar(); syncQuick(); redraw();
      }
    });
    syncQuick();
  }
  function syncBar() {
    var pen = $('wbPenBtn'), er = $('wbEraserBtn'), selb = $('wbSelBtn');
    var isEr = S.tool === 'eraser', isSel = S.tool === 'select';
    if (pen) pen.classList.toggle('on', !isEr && !isSel);
    if (er) er.classList.toggle('on', isEr);
    if (selb) selb.classList.toggle('on', isSel);
    var u = $('wbUndo'), r = $('wbRedo');
    if (u) u.style.opacity = hist.length ? '1' : '.4';
    if (r) r.style.opacity = rhist.length ? '1' : '.4';
  }
  function scheduleHiRes() {
    clearTimeout(S.hiResT);
    S.hiResT = setTimeout(function () {
      if (S.drawing) { scheduleHiRes(); return; }
      if (S.kind === 'pdf' && S.pdf) renderBase(); else paint();
    }, 220);
  }
  function showBoard() { fitStage(); emptyEl.style.display = 'none'; wrap.style.display = 'block'; if (!S.view) S.view = homeView(); layout(); try { loadPdfjs(); } catch (e) {} }

  /* ---------------- pdf ---------------- */
  var pdfjsP = null;
  function loadPdfjs() {
    if (!pdfjsP) {
      pdfjsP = import('./pdfjs/pdf.min.mjs').then(function (P) {
        try { P.GlobalWorkerOptions.workerSrc = './pdfjs/pdf.worker.min.mjs'; } catch (e) {}
        return P;
      });
    }
    return pdfjsP;
  }

  function sha256(buf) {
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
      return crypto.subtle.digest('SHA-256', buf).then(function (d) {
        var b = new Uint8Array(d), s = '';
        for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
        return s.slice(0, 32);
      });
    }
    var h = 5381, v = new Uint8Array(buf);
    for (var i = 0; i < v.length; i += 4096) h = ((h * 33) ^ v[i]) >>> 0;
    return Promise.resolve('h' + h.toString(16) + '_' + v.length);
  }

  function looksPdf(buf) {
    try {
      var v = new Uint8Array(buf, 0, Math.min(1024, buf.byteLength || 0));
      for (var i = 0; i + 4 < v.length; i++) if (v[i] === 0x25 && v[i + 1] === 0x50 && v[i + 2] === 0x44 && v[i + 3] === 0x46) return true;
      return false;
    } catch (e) { return true; }
  }

  function openFile(file) {
    if (!file) { toastFn('الملف مش راضي يوصل. جرّبي تختاريه تاني.'); return; }
    if (/^rafeeq-data-.*\.txt$/i.test(file.name) || /\.rafeeq$/i.test(file.name)) { toastFn('ده ملف نقل بيانات، افتحيه من شاشة «نقل البيانات».'); return; }
    var okName = /\.pdf$/i.test(String(file.name || ''));
    var okType = file.type === 'application/pdf' || file.type === 'application/octet-stream' || !file.type;
    if (!okName && !okType) { toastFn('اختاري ملف PDF.'); return; }
    if (!file.size) { toastFn('الملف اللي وصل فاضي (٠ بايت) — يمكن النقل ما كمّلش. جرّبي تبعته تاني.'); return; }
    toastFn('بفتح الملف…');
    var reader = new FileReader();
    reader.onload = function () {
      var buf = reader.result;
      sha256(buf).then(function (id) {
        return get('docs', id).then(function (doc) {
          if (doc) return doc;
          var d = { id: id, name: file.name, size: file.size, kind: 'pdf', added: Date.now(), lastPage: 0 };
          return put('files', { id: id, blob: new Blob([buf], { type: 'application/pdf' }) })
            .then(function () { return put('docs', d); })
            .then(function () { return d; })
            .catch(function (err) {
              // keep working even if the file can't be stored
              if (err && /quota/i.test(String(err.name || err.message || err))) storageFullNoStore();
              else toastFn('مش عارفة أحفظ الملف على الجهاز. الملف مفتوح دلوقتي بس.');
              d.noStore = 1;
              return d;
            });
        }).then(function (doc) { return mount(doc, buf); });
      }).catch(function (e) { toastFn('مش عارفة أقرا الملف: ' + (e && e.message ? e.message : '')); });
    };
    reader.onerror = function () { toastFn('مش عارفة أفتح الملف.'); };
    reader.readAsArrayBuffer(file);
  }

  function mount(doc, buf) {
    S.loading = true;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    return loadPdfjs().then(function (P) {
      if (S.pdf && S.pdf.destroy) { try { S.pdf.destroy(); } catch (e) {} S.pdf = null; }
      return P.getDocument({
        data: new Uint8Array(buf),
        isEvalSupported: false, disableAutoFetch: true, disableStream: true,
        cMapUrl: './pdfjs/cmaps/', cMapPacked: true,
        standardFontDataUrl: './pdfjs/standard_fonts/'
      }).promise;
    }).then(function (pdf) {
      var dname = (doc && doc.name) || 'ملف PDF';
      S.pdf = pdf; S.kind = 'pdf'; S.docId = doc.id; S.docName = dname; S.pageCount = pdf.numPages;
      S.pageIndex = Math.min(doc.lastPage || 0, pdf.numPages - 1);
      S.loading = false;
      S.view = null;
      try { doc.pages = pdf.numPages; doc.modified = Date.now(); put('docs', doc).catch(function () {}); } catch (e) {}
      nameEl.textContent = (doc.name || dname).replace(/\.pdf$/i, '');
      $('wbSub').textContent = pdf.numPages + ' صفحة · بيتحفظ على جهازك';
      showNav(true);
      var zb = $('wbZoomBox'); if (zb) zb.style.display = 'flex';
      syncBar();
      $('wbPageCount').textContent = AR(pdf.numPages);
      showBoard();
      return goPage(S.pageIndex, true);
    }).catch(function (e) {
      S.loading = false;
      W.lastErr = String(e && (e.stack || e.message || e));
      var nm = (doc && doc.name) || 'الملف';
      var sz = (buf && buf.byteLength) ? Math.round(buf.byteLength / 1024) + ' كيلو' : '';
      if (e && e.name === 'PasswordException') toastFn('«' + nm + '» متقفل بكلمة سر، فمش هينفع يفتح هنا. افتحيه في قارئ PDF وشيلي الباسورد الأول.');
      else if (buf && !looksPdf(buf)) toastFn('«' + nm + '» مش ملف PDF أصلي' + (sz ? ' (حجمه ' + sz + ')' : '') + '. جرّبي تنزّليه تاني.');
      else toastFn('الملف مش راضي يفتح' + (sz ? ' (حجمه ' + sz + ')' : '') + '. ممكن يكون تالف. جرّبي ملف تاني.');
    });
  }

  var pageCv = document.createElement('canvas');
  var pageTmp = document.createElement('canvas');
  var pagePxScale = 0;

  // الصفحة بتترسم بالحجم اللي بتتعرض بيه على الشاشة، وللمنطقة الظاهرة بس (زائد هامش).
  // قبل كده كانت بتترسم مرة واحدة بمقاس محدود وبعدين تتكبّر، فكانت بتبان مهزوزة وباهتة.
  function pdfCropRect() {
    var v = S.view || homeView();
    var ww = viewW() / v.s, hh = viewH() / v.s;
    var pad = 0.12;
    var x0 = Math.max(0, v.x - ww * pad), y0 = Math.max(0, v.y - hh * pad);
    var x1 = v.x + ww * (1 + pad), y1 = v.y + hh * (1 + pad);
    if (S.refW) x1 = Math.min(S.refW, x1);
    if (S.refH) y1 = Math.min(S.refH, y1);
    if (!(x1 > x0)) x1 = x0 + 1;
    if (!(y1 > y0)) y1 = y0 + 1;
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  function renderBase() {
    if (!S.pdf || S.kind !== 'pdf') return Promise.resolve();
    // مش بنرسم وإحنا لسه من غير مقاس (كان بيطلع صورة ٣٠٠ بكسل وبعدها رسمة تانية على الفاضي)
    if (!viewW() || !viewH()) { scheduleHiRes(); return Promise.resolve(); }
    W.renders = (W.renders || 0) + 1;
    var idx = S.pageIndex;
    var dpr = DPR();
    var crop = pdfCropRect();
    // بيكسل الجهاز الحقيقي × التكبير: الرسمة تطلع حادّة زي الخط اللي بترسمه
    // سقف الدقة لازم يغطي أقصى زووم: عند ٤٠٠٠٪ إحنا محتاجين ~٦٠ بيكسل لكل نقطة.
    // الـ6MP تحت بيتحسب على المنطقة الظاهرة بس، فالذاكرة تفضل صغيرة
    // سقف الدقة: مش بنزوّد دقة الرسم مع الزووم بلا حدود، وبنسقّف الصفحة بـ٣ مليون بكسل
    var want = Math.max(0.5, Math.min(8, (S.view ? S.view.s : 1) * dpr * 1.15));
    var cap = Math.sqrt(3000000 / Math.max(1, crop.w * crop.h));
    if (want > cap) want = Math.max(0.5, cap);
    // أول صورة للصفحة بتترسم بدقة أخف عشان تظهر بسرعة، وبعدها بنرقّيها
    var firstPass = !pageCv.width || !pageCv.height;
    if (firstPass && want > 1.5) want = 1.5;
    var needRender = !(S.renderedPage === idx && pagePxScale && pageCv.width && pageCv.height && S.pageCrop);
    if (!needRender) {
      var cr = S.pageCrop, sc = (S.view ? S.view.s : 1) || 1;
      var moved = Math.abs(cr.x - crop.x) > 4 / sc || Math.abs(cr.y - crop.y) > 4 / sc ||
                  Math.abs(cr.w - crop.w) > 8 / sc || Math.abs(cr.h - crop.h) > 8 / sc;
      var ratio = want / pagePxScale;
      needRender = moved || ratio > 1.06 || ratio < (1 / 1.6);
    }
    if (!needRender) { paint(); return Promise.resolve(); }
    var rk = idx + '@' + want.toFixed(2) + '#' + crop.x.toFixed(1) + ',' + crop.y.toFixed(1) + ',' + crop.w.toFixed(1);
    if (S.renderTask && S.renderKey === rk) return S.renderTask.promise.catch(function () {});
    if (S.renderTask) {
      try { S.renderTask.cancel(); } catch (e) {}
      S.renderTask = null;
      // الصورة القديمة بتفضل معروضة (متكبّرة بالـCSS) لحد ما الجديدة تخلص
    }
    return S.pdf.getPage(idx + 1).then(function (page) {
      if (idx !== S.pageIndex) return;
      var vp = page.getViewport({ scale: 1 });
      S.refW = vp.width; S.refH = vp.height;
      crop = pdfCropRect();          // بعد ما عرفنا مقاس الصفحة
      pageTmp.width = Math.max(1, Math.round(crop.w * want));
      pageTmp.height = Math.max(1, Math.round(crop.h * want));
      var view = page.getViewport({ scale: want });
      S.renderKey = rk;
      S.renderTask = page.render({
        canvasContext: pageTmp.getContext('2d'),
        viewport: view,
        transform: [1, 0, 0, 1, -crop.x * want, -crop.y * want]
      });
      return S.renderTask.promise.then(function () {
        S.renderTask = null;
        // بنحوّل الصورة الجديدة مكان القديمة مرة واحدة، فمفيش لحظة صفحة فاضية
        try {
          pageCv.width = pageTmp.width; pageCv.height = pageTmp.height;
          pageCv.getContext('2d').drawImage(pageTmp, 0, 0);
        } catch (x) {}
        S.renderedPage = idx; pagePxScale = want; S.pageCrop = crop;
        try { page.cleanup(); } catch (e) {}
        paint();
        if (firstPass) scheduleHiRes();   // بعد ما الصفحة بانت، نرقّي الدقة في الخلفية
      }).catch(function (e) {
        S.renderTask = null; S.renderKey = null;
        S.lastRenderErr = String(e && (e.message || e));
      });
    }).catch(function (e) {
      S.lastRenderErr = String(e && (e.message || e));
    });
  }

  /* paper is drawn in world space so it moves with the canvas when you pan */
  var DOT_STEP = 32;
  var LINE_STEP = 34;
  function drawPaper() {
    var d = DPR(), v = S.rview;
    var w = viewW(), h = viewH();
    ctxB.setTransform(d, 0, 0, d, 0, 0);
    ctxB.fillStyle = '#fbfaf7';
    ctxB.fillRect(0, 0, w, h);
    // the pattern follows the board's own paper: dots, ruled, grid or plain.
    // a PDF page keeps the stage plain, because the page itself is the paper
    var pat = (S.kind === 'pdf') ? 'blank' : (S.paper || 'dots');
    var wxMax = v.x + w / v.s, wyMax = v.y + h / v.s;
    if (pat === 'dots') {
      var step = DOT_STEP * v.s;
      if (step > 6) {
        var r = Math.max(0.7, Math.min(1.5, v.s * 1.0));
        ctxB.fillStyle = 'rgba(96,112,146,.34)';
        var wx0 = Math.ceil(v.x / DOT_STEP) * DOT_STEP;
        var wy0 = Math.ceil(v.y / DOT_STEP) * DOT_STEP;
        for (var wx = wx0; wx < wxMax; wx += DOT_STEP) {
          var sx = (wx - v.x) * v.s;
          for (var wy = wy0; wy < wyMax; wy += DOT_STEP) {
            ctxB.beginPath();
            ctxB.arc(sx, (wy - v.y) * v.s, r, 0, 6.2832);
            ctxB.fill();
          }
        }
      }
    } else if (pat === 'ruled' || pat === 'grid') {
      var gapL = LINE_STEP * v.s;
      if (gapL > 5) {
        ctxB.strokeStyle = pat === 'ruled' ? 'rgba(96,112,146,.30)' : 'rgba(96,112,146,.19)';
        ctxB.lineWidth = 1;
        ctxB.beginPath();
        var ly = Math.ceil(v.y / LINE_STEP) * LINE_STEP;
        for (; ly < wyMax; ly += LINE_STEP) {
          var syl = Math.round((ly - v.y) * v.s) + 0.5;
          ctxB.moveTo(0, syl); ctxB.lineTo(w, syl);
        }
        if (pat === 'grid') {
          var lx = Math.ceil(v.x / LINE_STEP) * LINE_STEP;
          for (; lx < wxMax; lx += LINE_STEP) {
            var sxl = Math.round((lx - v.x) * v.s) + 0.5;
            ctxB.moveTo(sxl, 0); ctxB.lineTo(sxl, h);
          }
        }
        ctxB.stroke();
      }
    }
    if (S.kind === 'pdf' && !pageCv.width && !S.renderTask) { try { scheduleHiRes(); } catch (e) {} }
    if (S.kind === 'pdf' && pageCv.width) {
      var px = (0 - v.x) * v.s, py = (0 - v.y) * v.s;
      var pw = S.refW * v.s, ph = S.refH * v.s;
      // ظل بـshadowBlur كان بيكلّف كتير على تابلت ضعيف (بيتعاد رسمه مع كل خط).
      // إطار رفيع بيدّي نفس الفصل بين الورقة والخلفية من غير التكلفة دي
      ctxB.fillStyle = '#ffffff';
      ctxB.fillRect(px, py, pw, ph);
      ctxB.strokeStyle = 'rgba(24,20,32,.16)';
      ctxB.lineWidth = 1;
      ctxB.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
      try { ctxB.imageSmoothingEnabled = true; ctxB.imageSmoothingQuality = 'high'; } catch (e) {}
      var pc = S.pageCrop;
      if (pc && pc.w > 0 && pc.h > 0) {
        ctxB.drawImage(pageCv, (pc.x - v.x) * v.s, (pc.y - v.y) * v.s, pc.w * v.s, pc.h * v.s);
      } else {
        ctxB.drawImage(pageCv, px, py, pw, ph);
      }
    }
  }

  function goPage(i, force) {
    if (S.kind !== 'pdf' || !S.pdf) return Promise.resolve();
    i = Math.max(0, Math.min(S.pageCount - 1, i | 0));
    // save the page we are leaving BEFORE the page index moves, or its strokes
    // would be written under the new page's key
    return Promise.resolve(flush()).catch(function () {}).then(function () {
      S.pageIndex = i;
      S.renderedPage = -1; S.renderKey = null;
      $('wbPageNo').value = AR(i + 1);
      $('wbSub').textContent = 'صفحة ' + AR(i + 1) + ' من ' + AR(S.pageCount) + ' · بيتحفظ على جهازك';
      return loadStrokes();
    }).then(function (rec) {
      S.strokes = rec.strokes || []; S.notes = rec.notes || []; S.texts = rec.texts || [];
      // الصور والتسجيلات بتاعة الصفحة دي كمان: من غير السطرين دول كانت صور السبورة القديمة
      // بتفضل مرسومة فوق صفحة الـPDF، فتبان الصفحة كأنها مفتحتش
      S.imgs = rec.imgs || []; S.audios = rec.audios || [];
      selectedImg = null; selectedAudio = null;
      hist = []; rhist = [];
      return renderBase();
    }).then(function () {
      if (!S.view) S.view = homeView();
      paint();
      persistDocMeta();
    });
  }

  /* ---------------- strokes ---------------- */
  function key() { return (S.docId || 'blank') + '#' + S.pageIndex; }

  function loadStrokes() {
    if (!S.docId) return Promise.resolve([]);
    return get('notes', key()).then(function (r) { return { strokes: (r && r.strokes) || [], notes: (r && r.notes) || [], texts: (r && r.texts) || [], imgs: (r && r.imgs) || [], audios: (r && r.audios) || [] }; }).catch(function () { return { strokes: [], notes: [], texts: [], imgs: [], audios: [] }; });
  }

  var saveT = null;
  function scheduleSave() {
    S.dirty = true;
    clearTimeout(saveT);
    saveT = setTimeout(flush, 900);
  }
  function flush() {
    if (!S.dirty || !S.docId) return Promise.resolve();
    clearTimeout(saveT); S.dirty = false;
    var strokes = S.strokes.slice();
    var notes = S.notes.slice();
    var texts = S.texts.slice();
    var imgs = S.imgs.slice();
    var audios = S.audios.slice();
    return put('notes', { key: key(), strokes: strokes, notes: notes, texts: texts, imgs: imgs, audios: audios, ts: Date.now() }).catch(function (e) {
      S.dirty = true;
      if (e && /quota/i.test(String(e.name || e.message || ''))) storageFull();
    });
  }
  function persistDocMeta() {
    if (!S.docId || S.kind !== 'pdf') return;
    get('docs', S.docId).then(function (d) {
      if (!d) return; d.lastPage = S.pageIndex; return put('docs', d);
    }).catch(function () {});
  }

  var NOTE_W = 320, NOTE_H = 240;
  // one clock for ink, notes and text so the draw order is the order she made
  // things, even when two of them land in the same millisecond
  var zClock = 0;
  function zNext() { var t = Date.now(); if (t <= zClock) t = zClock + 1; zClock = t; return t; }
  function noteUnit() { return S.refW / 800; }
  function noteSize() { return { w: NOTE_W * noteUnit(), h: NOTE_H * noteUnit() }; }
  function roundRectPath(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  // the writing scales with the note: shrinking a note shrinks its text so
  // more can fit, and growing it keeps the same proportions
  function noteFontPx(k, n) {
    var base = 17 * noteUnit();
    if (n && n.w && n.h) {
      var rel = Math.min(n.w / (NOTE_W * noteUnit()), n.h / (NOTE_H * noteUnit()));
      var f = Math.pow(Math.max(0.04, rel), 0.6);
      f = Math.max(0.40, Math.min(2.6, f));
      base *= f;
    }
    return Math.max(7.5 * k, base * k);
  }
  function wrapLines(g, text, maxW) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' '), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      if (!words[i]) continue;
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function drawNote(g, n, v) {
    var k = v.s;
    var x = (n.x - v.x) * k, y = (n.y - v.y) * k, w = n.w * k, h = n.h * k;
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = Math.min(10, 9 * k); g.shadowOffsetY = Math.min(4, 3 * k);
    g.fillStyle = noteFill(n.c);
    roundRectPath(g, x, y, w, h, 10 * Math.min(1.6, k));
    g.fill();
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
    var fs = noteFontPx(k, n);
    g.font = '600 ' + fs + 'px "Cairo", "Noto Naskh Arabic", system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    g.fillStyle = '#2a2a2e';
    g.textAlign = 'right'; g.textBaseline = 'top';
    try { g.direction = 'rtl'; } catch (e) {}
    var pad = Math.max(6, 11 * k);
    var lines = wrapLines(g, n.text, Math.max(10, w - pad * 2));
    var lh = fs * 1.5;
    for (var i = 0; i < lines.length; i++) {
      if (pad + i * lh + fs > h) break;
      g.fillText(lines[i], x + w - pad, y + pad + i * lh);
    }
    g.restore();
  }
  // a note keeps its paper light so the dark text stays readable: a dark
  // palette colour becomes a soft tint of itself
  function noteFill(c) {
    c = String(c || '#ffe9a8');
    var h = c.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var v = parseInt(h, 16);
    if (isNaN(v)) return c;
    var r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
    var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (lum > 0.72) return c;
    var mix = function (x) { return Math.round(x + (255 - x) * 0.85); };
    return 'rgb(' + mix(r) + ',' + mix(g) + ',' + mix(b) + ')';
  }
  function noteHit(n, x, y) { return x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h; }

  /* ---------------- pictures ---------------- */
  var IMG_MAX = 1800;          // longest edge kept when a photo comes in
  var imgCache = {};           // id -> decoded bitmap, so a photo decodes once
  var selectedImg = null;
  function imgHit(n, x, y) { return x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h; }
  function imgAt(x, y) { for (var i = S.imgs.length - 1; i >= 0; i--) if (imgHit(S.imgs[i], x, y)) return S.imgs[i]; return null; }
  function loadImgBitmap(id) {
    if (imgCache[id]) return Promise.resolve(imgCache[id]);
    return get('files', id).then(function (rec) {
      if (!rec || !rec.blob) return null;
      return createImageBitmap(rec.blob).then(function (bm) { imgCache[id] = bm; return bm; }).catch(function () { return null; });
    }).catch(function () { return null; });
  }
  function warmImages(list) {
    (list || []).forEach(function (n) {
      if (imgCache[n.id]) return;
      loadImgBitmap(n.id).then(function (bm) { if (bm) redraw(); });
    });
  }
  function drawImg(g, n, v) {
    var k = v.s, x = (n.x - v.x) * k, y = (n.y - v.y) * k, w = n.w * k, h = n.h * k;
    var bm = imgCache[n.id];
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (bm) {
      try { g.imageSmoothingQuality = 'high'; } catch (e) {}
      g.drawImage(bm, x, y, w, h);
    } else {
      g.fillStyle = 'rgba(0,0,0,.07)';
      roundRectPath(g, x, y, w, h, 6);
      g.fill();
    }
    g.restore();
  }
  function pickAudioFile() {
    var inp = $('wbAudioPick');
    if (!inp) { toastFn('اختيار ملف صوتي مش متاح هنا.'); return; }
    inp.click();
  }
  // a file from her phone lands on the board exactly like a recording: same
  // badge, same move/resize/play/delete, same export as a separate audio file
  function insertAudioFile(file) {
    if (!file) return;
    toastFn('بجهّز الملف الصوتي…');
    var type = file.type || '';
    if (!/^audio\//.test(type) && !/\.(m4a|mp3|wav|aac|ogg|opus|amr|flac|weba)$/i.test(file.name || '')) {
      toastFn('الملف ده مش صوت. اختاري ملف صوت من الجهاز.');
      return;
    }
    var url = URL.createObjectURL(file);
    var el = document.createElement('audio');
    var done = false;
    var finish = function (secs) {
      if (done) return; done = true;
      try { URL.revokeObjectURL(url); } catch (e) {}
      var d = Math.max(1, Math.round(secs || 0));
      var id = 'aud_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      put('files', { id: id, blob: file, name: (file.name || 'ملف صوتي'), kind: 'voice', mime: type || 'audio/mpeg', dur: d, added: Date.now() })
        .then(function () {
          PENDING_VOICE = { id: id, dur: d };
          hideTools();
          toastFn('الملف جاهز (' + AR(d) + ' ثانية). دوسي على المكان اللي عايزة الصوت يقف فيه.');
        })
        .catch(function () { toastFn('مش عارفة أحفظ الملف على الجهاز. يمكن حجمه كبير.'); });
    };
    el.preload = 'metadata';
    el.onloadedmetadata = function () { finish(isFinite(el.duration) ? el.duration : 0); };
    el.onerror = function () { finish(0); };
    setTimeout(function () { finish(isFinite(el.duration) ? el.duration : 0); }, 4000);
    el.src = url;
  }
  function pickPicture() {
    var inp = $('wbImgPick');
    if (!inp) { toastFn('المعرض مش متاح هنا.'); return; }
    inp.click();
  }
  var IMG_MAX_BYTES = 12 * 1024 * 1024;   // أقصى حجم للصورة الواحدة
  var IMG_MAX_COUNT = 20;                 // أقصى عدد صور في الفتحة الواحدة
  var IMG_SMALL = 1200;   // محاولة تانية بحجم أصغر: كانفس ضخم ساعات مش بيتصدّر في WebView
  function imgLog(step, file, extra) {
    try {
      console.log('[wb-img] ' + step + ' | name=' + ((file && file.name) || '?') +
        ' type=' + ((file && file.type) || '-') + ' size=' + ((file && file.size) || 0) +
        (extra ? ' | ' + extra : ''));
    } catch (e) {}
  }
  // نوع الصورة من أول بايتات الملف — مش من الاسم ولا من نوع الـmime، لأن اللي جاي من
  // content:// ساعات بيوصل من غير نوع ومن غير امتداد
  function sniffImg(file) {
    return new Promise(function (resolve) {
      try {
        if (!file || !file.size) { resolve({ kind: 'empty', head: '' }); return; }
        var fr = new FileReader();
        fr.onload = function () {
          var b = new Uint8Array(fr.result || []), h = '';
          for (var i = 0; i < Math.min(12, b.length); i++) h += (b[i] < 16 ? '0' : '') + b[i].toString(16);
          var t = 'unknown';
          if (h.indexOf('ffd8ff') === 0) t = 'jpeg';
          else if (h.indexOf('89504e47') === 0) t = 'png';
          else if (h.indexOf('47494638') === 0) t = 'gif';
          else if (h.indexOf('424d') === 0) t = 'bmp';
          else if (h.indexOf('52494646') === 0 && h.indexOf('57454250') > 0) t = 'webp';
          else if (h.indexOf('49492a00') === 0 || h.indexOf('4d4d002a') === 0) t = 'tiff';
          else if (h.indexOf('66747970') > 0 || h.indexOf('68656963') > 0 || h.indexOf('6d696631') > 0) t = 'heic';
          resolve({ kind: t, head: h.slice(0, 16) });
        };
        fr.onerror = function () { resolve({ kind: 'unknown', head: '' }); };
        fr.readAsArrayBuffer(file.slice(0, 12));
      } catch (e) { resolve({ kind: 'unknown', head: '' }); }
    });
  }
  // ١) object URL  ٢) FileReader → data URL   (لو الأول اترفض في الـWebView)
  function imgDecode(file) {
    return new Promise(function (resolve, reject) {
      var tries = [
        function (ok, bad) {
          var url = URL.createObjectURL(file);
          var im = new Image();
          im.onload = function () { ok(im, function () { try { URL.revokeObjectURL(url); } catch (e) {} }); };
          im.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} bad('objectURL'); };
          im.src = url;
        },
        function (ok, bad) {
          var fr = new FileReader();
          fr.onload = function () {
            var im = new Image();
            im.onload = function () { ok(im, function () {}); };
            im.onerror = function () { bad('dataURL'); };
            im.src = String(fr.result);
          };
          fr.onerror = function () { bad('read'); };
          fr.readAsDataURL(file);
        }
      ];
      var i = 0, why = [];
      (function next() {
        if (i >= tries.length) { reject('decode:' + why.join('+')); return; }
        tries[i++](function (im, release) { resolve({ im: im, release: release }); },
                   function (r) { why.push(r); next(); });
      })();
    });
  }
  // الكاميرا بتكتب اتجاه الصورة في EXIF، وبعض إصدارات الـWebView بتتجاهله
  // لما الصورة تتحوّل لـbitmap، فالصورة تطلع متقلوبة. بنقراه بنفسنا ونلفّها.
  function exifOrientation(file) {
    return new Promise(function (resolve) {
      var res = { orient: 1, sw: 0, sh: 0 };
      try {
        var fr = new FileReader();
        fr.onload = function () {
          try {
            var b = new DataView(fr.result);
            if (b.byteLength < 4 || b.getUint16(0) !== 0xFFD8) { resolve(res); return; }
            var off = 2, len = b.byteLength;
            while (off + 4 < len) {
              if (b.getUint8(off) !== 0xFF) { off++; continue; }
              var marker = b.getUint8(off + 1);
              var size = b.getUint16(off + 2);
              if (marker === 0xE1) {
                var p = off + 4;
                if (b.getUint32(p) === 0x45786966) {   // 'Exif'
                  var tiff = p + 6;
                  var little = b.getUint16(tiff) === 0x4949;
                  var ifd = tiff + b.getUint32(tiff + 4, little);
                  var count = b.getUint16(ifd, little);
                  for (var i = 0; i < count; i++) {
                    var e = ifd + 2 + i * 12;
                    if (b.getUint16(e, little) === 0x0112) { res.orient = b.getUint16(e + 8, little) || 1; }
                  }
                }
              }
              // أبعاد الصورة زي ما هي متخزنة (قبل أي لف)
              if ((marker >= 0xC0 && marker <= 0xC3) || (marker >= 0xC5 && marker <= 0xC7) ||
                  (marker >= 0xC9 && marker <= 0xCB) || (marker >= 0xCD && marker <= 0xCF)) {
                res.sh = b.getUint16(off + 5); res.sw = b.getUint16(off + 7);
              }
              if (marker === 0xDA) break;
              off += 2 + size;
            }
            resolve(res);
          } catch (e) { resolve(res); }
        };
        fr.onerror = function () { resolve(res); };
        fr.readAsArrayBuffer(file.slice(0, 262144));
      } catch (e) { resolve(res); }
    });
  }
  function imgEncode(im, maxEdge, orient) {
    return new Promise(function (resolve, reject) {
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      if (!iw || !ih) { reject('size'); return; }
      var sc = Math.min(1, maxEdge / Math.max(iw, ih));
      var tw = Math.max(1, Math.round(iw * sc)), th = Math.max(1, Math.round(ih * sc));
      var o = orient | 0;
      var swap = (o >= 5 && o <= 8);          // ٥–٨ معناها الصورة متخزنة بالعرض
      var c = document.createElement('canvas');
      c.width = swap ? th : tw; c.height = swap ? tw : th;
      var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.save();
      // اللف حسب اتجاه EXIF
      if (o === 2) { g.translate(tw, 0); g.scale(-1, 1); }
      else if (o === 3) { g.translate(tw, th); g.rotate(Math.PI); }
      else if (o === 4) { g.translate(0, th); g.scale(1, -1); }
      else if (o === 5) { g.translate(0, 0); g.rotate(Math.PI / 2); g.scale(1, -1); }
      else if (o === 6) { g.translate(th, 0); g.rotate(Math.PI / 2); }
      else if (o === 7) { g.translate(th, tw); g.rotate(Math.PI / 2); g.scale(-1, 1); }
      else if (o === 8) { g.translate(0, tw); g.rotate(-Math.PI / 2); }
      try { g.drawImage(im, 0, 0, tw, th); } catch (e) { g.restore(); reject('draw'); return; }
      g.restore();
      var done = false;
      var okBlob = function (blob) {
        if (done) return; done = true;
        if (blob) { resolve({ blob: blob, tw: tw, th: th }); return; }
        reject('encode');
      };
      try {
        c.toBlob(function (blob) {
          if (blob) { okBlob(blob); return; }
          // بعض إصدارات الـWebView بترجع null من toBlob لكانفس كبير: نجرب dataURL
          try {
            var d = c.toDataURL('image/jpeg', 0.85);
            var m = /^data:image\/jpeg;base64,(.+)$/.exec(d || '');
            if (m) {
              var bin = atob(m[1]), arr = new Uint8Array(bin.length);
              for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
              okBlob(new Blob([arr], { type: 'image/jpeg' }));
              return;
            }
          } catch (e) {}
          okBlob(null);
        }, 'image/jpeg', 0.85);
      } catch (e) { okBlob(null); }
    });
  }
  function prepImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.size) { reject('empty'); return; }
      imgDecode(file).then(function (d) {
        exifOrientation(file).then(function (meta) {
        // لو المتصفح لفّ الصورة بنفسه (الأبعاد بقت مقلوبة عن المتخزن) منلفّهاش تاني
        var orient = (meta.orient > 1 && d.im.naturalWidth === meta.sw && d.im.naturalHeight === meta.sh) ? meta.orient : 1;
        imgEncode(d.im, IMG_MAX, orient).then(function (r) {
          try { d.release(); } catch (e) {}
          resolve({ blob: r.blob, tw: r.tw, th: r.th, name: (file.name || 'صورة') });
        }, function (e1) {
          // فشل التصدير بالحجم الكامل: بنجرب ١٢٠٠ بكسل قبل ما نستسلم
          imgEncode(d.im, IMG_SMALL, orient).then(function (r) {
            try { d.release(); } catch (e) {}
            resolve({ blob: r.blob, tw: r.tw, th: r.th, name: (file.name || 'صورة') });
          }, function (e2) {
            try { d.release(); } catch (e) {}
            reject(e2 || e1 || 'encode');
          });
        });
        });
      }, function (e) { reject(e); });
    });
  }
  // الصورة بتتحفظ في الكاش كـbitmap؛ لو createImageBitmap مش راضي، بنحفظ <img> بدالها
  // (drawImage بيقبل الاتنين)
  function bitmapOrImage(blob) {
    return new Promise(function (resolve, reject) {
      var fallback = function () {
        try {
          var url = URL.createObjectURL(blob);
          var im = new Image();
          im.onload = function () { try { URL.revokeObjectURL(url); } catch (e) {} resolve(im); };
          im.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} reject('bitmap+img'); };
          im.src = url;
        } catch (e) { reject('bitmap+img'); }
      };
      try {
        if (typeof createImageBitmap !== 'function') { fallback(); return; }
        createImageBitmap(blob).then(resolve, function () { fallback(); });
      } catch (e) { fallback(); }
    });
  }
  function imgWhy(e) {
    var t = String(e || '');
    if (t === 'empty') return 'الملف فاضي';
    if (t.indexOf('decode') === 0) return 'فك الترميز';
    if (t === 'encode') return 'تصدير';
    if (t === 'draw') return 'رسم';
    if (t === 'size') return 'أبعاد';
    if (t === 'heic') return 'HEIC';
    if (t.indexOf('bitmap') === 0) return 'bitmap';
    if (t.indexOf('store') === 0) return 'حفظ';
    return t || 'خطأ';
  }
  // صور كتير مرة واحدة: بنجهزهم واحد ورا التاني (ترتيب ثابت وذاكرة معقولة)،
  // وبعدين بنحطهم في شبكة وسط الشاشة من غير ما يركبوا على بعض
  function insertPictures(list) {
    var files = [].slice.call(list || []).filter(function (f) {
      if (!f) return false;
      var ty = String(f.type || '').toLowerCase(), nm = String(f.name || '');
      if (/^image\//.test(ty)) return true;
      if (/\.(jpe?g|png|webp|gif|bmp|heic|heif|avif|tiff?)$/i.test(nm)) return true;
      // من content:// النوع والاسم ساعات بيوصلوا فاضيين — مش بنرفض قبل ما نشوف البايتات
      if (!ty || ty === 'application/octet-stream') return true;
      return false;
    });
    if (!files.length) { toastFn('اختاري صور.'); return; }
    var tooMany = Math.max(0, files.length - IMG_MAX_COUNT);
    var take = files.slice(0, IMG_MAX_COUNT);
    var tooBig = 0;
    take = take.filter(function (f) { if (f.size > IMG_MAX_BYTES) { tooBig++; return false; } return true; });
    if (!take.length) {
      toastFn('الصور كبيرة أوي — أقصى ١٢ ميجا للصورة الواحدة.');
      return;
    }
    toastFn(take.length > 1 ? ('بجهّز ' + AR(take.length) + ' صور…') : 'بجهّز الصورة…');
    var made = [], bad = 0, why = [], i = 0;
    function step() {
      if (i >= take.length) { done(); return; }
      var f = take[i++];
      imgLog('pick', f);
      sniffImg(f).then(function (sn) {
        imgLog('sniff', f, sn.kind + ' head=' + sn.head);
        if (sn.kind === 'heic') { bad++; why.push('HEIC'); step(); return; }
        return prepImage(f).then(function (r) {
          var id = 'img_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          return put('files', { id: id, blob: r.blob, name: r.name, kind: 'img', added: Date.now() })
            .then(function () { return bitmapOrImage(r.blob); })
            .then(function (bm) { imgCache[id] = bm; made.push({ id: id, tw: r.tw, th: r.th }); imgLog('ok', f, r.tw + 'x' + r.th); })
            .catch(function (e) { bad++; why.push('store:' + imgWhy(e)); imgLog('fail-store', f, e); });
        }).catch(function (e) { bad++; why.push(imgWhy(e)); imgLog('fail', f, e); });
      }).then(step, function () { bad++; why.push('sniff'); step(); });
    }
    function done() {
      if (!made.length) {
        var uniq = [];
        why.forEach(function (w) { if (uniq.indexOf(w) < 0) uniq.push(w); });
        imgLog('all-failed', null, uniq.join(' + '));
        toastFn('مش عارفة أفتح الصور دي' + (uniq.length ? ' (' + uniq.join(' + ') + ')' : '') + '. جرّبي JPEG أو سكرين شوت.');
        return;
      }
      var v = S.rview || S.view || homeView(), vw = viewW(), vh = viewH();
      var areaW = (vw / v.s) * 0.8, areaH = (vh / v.s) * 0.72;
      var shift = S.imgs.length ? 22 * noteUnit() : 0;   // دفعة جديدة فوق القديمة بإزاحة باينة
      var ox = v.x + ((vw / v.s) - areaW) / 2 + shift, oy = v.y + ((vh / v.s) - areaH) / 2 + shift;
      var k = made.length;
      var cols = k === 1 ? 1 : Math.min(3, Math.ceil(Math.sqrt(k)));
      var rows = Math.ceil(k / cols);
      var gap = 14 * noteUnit();
      var cw = (areaW - gap * (cols - 1)) / cols, chh = (areaH - gap * (rows - 1)) / rows;
      var items = [];
      made.forEach(function (m, idx) {
        var col = idx % cols, row = Math.floor(idx / cols);
        var sc = Math.min(cw / m.tw, chh / m.th);
        var w = Math.max(1, m.tw * sc), h = Math.max(1, m.th * sc);
        var nx = ox + col * (cw + gap) + (cw - w) / 2;
        var ny = oy + row * (chh + gap) + (chh - h) / 2;
        var n = { id: m.id, x: nx, y: ny, w: w, h: h, z: zNext(), ratio: m.tw / m.th };
        S.imgs.push(n);
        items.push(n);
      });
      if (items.length === 1) { selectedImg = items[0]; selectedNote = null; pushAct({ type: 'imgadd', n: items[0] }); }
      else { selectedImg = null; selectedNote = null; pushAct({ type: 'imgaddmany', items: items }); }
      syncBar(); redraw(); scheduleSave();
      var msg = items.length === 1
        ? 'اتضافت الصورة: اسحبيها من ⋯، وكبّريها من + و−، والحذف من ✕.'
        : ('اتضافت ' + AR(items.length) + ' صور. دوسي على أي صورة عشان شريطها يظهر (✕ حذف، ⋯ تحريك، + و− تكبير).');
      var skip = [];
      if (tooBig) skip.push(AR(tooBig) + ' أكبر من ١٢ ميجا');
      if (tooMany) skip.push(AR(tooMany) + ' فوق حد ' + AR(IMG_MAX_COUNT) + ' صورة');
      if (bad) skip.push(AR(bad) + ' مش راضية تتفتح');
      if (skip.length) msg += ' اتخطّت: ' + skip.join('، ') + '.';
      toastFn(msg);
    }
    step();
  }
  function audioR() { return 44 * noteUnit(); }
  function audioHit(n, x, y) { var r = n.r || audioR(); return Math.hypot(x - n.x, y - n.y) <= r * 1.35; }
  function audioAt(x, y) { for (var i = S.audios.length - 1; i >= 0; i--) if (audioHit(S.audios[i], x, y)) return S.audios[i]; return null; }

  // the picked recording wears a dashed ring and two round buttons above it:
  // play and delete. both live on the board, so a tap on them is a tap on the
  // board and never starts a stroke behind them
  function audioBadges(n, v) {
    var k = v.s, r = (n.r || audioR()) * k;
    var x = (n.x - v.x) * k, y = (n.y - v.y) * k;
    var bs = Math.max(22, Math.min(36, r * 0.9));
    var by = y - r * 1.5 - bs - 4;
    return { play: { x: x - bs - 4, y: by, w: bs, h: bs }, del: { x: x + 4, y: by, w: bs, h: bs } };
  }
  function inBox(px, py, b) { return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h; }
  // a knob on the ring at the lower right: drag it to make the badge bigger or
  // smaller. it is the same gesture as the note's corner knob
  function audioHandles(n, v) {
    var k = v.s, r = (n.r || audioR()) * k;
    var x = (n.x - v.x) * k, y = (n.y - v.y) * k;
    var rr = r * 1.5;
    var ks = Math.max(16, Math.min(30, rr * 0.55));
    return { size: { x: x + rr * 0.707 - ks / 2, y: y + rr * 0.707 - ks / 2, w: ks, h: ks } };
  }
  function drawAudioSel(g, n, v) {
    var k = v.s, r = (n.r || audioR()) * k;
    var x = (n.x - v.x) * k, y = (n.y - v.y) * k;
    var B = audioBadges(n, v);
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(31,122,77,.9)'; g.lineWidth = 2;
    g.setLineDash([7, 5]);
    g.beginPath(); g.arc(x, y, r * 1.5, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
    var pb = B.play, pcx = pb.x + pb.w / 2, pcy = pb.y + pb.h / 2, pr = pb.w / 2;
    g.beginPath(); g.arc(pcx, pcy, pr, 0, Math.PI * 2);
    g.fillStyle = '#1f7a4d'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, pr * 0.12); g.stroke();
    g.fillStyle = '#fff';
    if (PLAY_ID === n.id) {
      g.fillRect(pcx - pr * 0.34, pcy - pr * 0.42, pr * 0.26, pr * 0.84);
      g.fillRect(pcx + pr * 0.08, pcy - pr * 0.42, pr * 0.26, pr * 0.84);
    } else {
      g.beginPath(); g.moveTo(pcx - pr * 0.26, pcy - pr * 0.42); g.lineTo(pcx + pr * 0.46, pcy); g.lineTo(pcx - pr * 0.26, pcy + pr * 0.42); g.closePath(); g.fill();
    }
    var db = B.del, dcx = db.x + db.w / 2, dcy = db.y + db.h / 2, dr = db.w / 2;
    g.beginPath(); g.arc(dcx, dcy, dr, 0, Math.PI * 2);
    g.fillStyle = '#c0392b'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, dr * 0.12); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.4, dr * 0.15); g.lineCap = 'round';
    var lw = dr * 0.5;
    g.beginPath(); g.moveTo(dcx - lw, dcy - lw * 0.42); g.lineTo(dcx + lw, dcy - lw * 0.42); g.stroke();
    g.beginPath();
    g.moveTo(dcx - lw * 0.72, dcy - lw * 0.42); g.lineTo(dcx - lw * 0.56, dcy + lw * 0.78);
    g.lineTo(dcx + lw * 0.56, dcy + lw * 0.78); g.lineTo(dcx + lw * 0.72, dcy - lw * 0.42);
    g.stroke();
    g.beginPath(); g.moveTo(dcx - lw * 0.22, dcy - lw * 0.42); g.lineTo(dcx - lw * 0.22, dcy - lw * 0.88);
    g.lineTo(dcx + lw * 0.22, dcy - lw * 0.88); g.lineTo(dcx + lw * 0.22, dcy - lw * 0.42);
    g.stroke();
    // the resize knob, on the ring at the lower right
    var H = audioHandles(n, v);
    var scx = H.size.x + H.size.w / 2, scy = H.size.y + H.size.h / 2, sr = H.size.w / 2;
    g.beginPath(); g.arc(scx, scy, sr, 0, Math.PI * 2);
    g.fillStyle = '#fff'; g.fill();
    g.strokeStyle = 'rgba(31,122,77,.95)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#1f7a4d'; g.lineWidth = Math.max(1.4, sr * 0.16); g.lineCap = 'round';
    g.beginPath(); g.moveTo(scx - sr * 0.42, scy + sr * 0.42); g.lineTo(scx + sr * 0.42, scy - sr * 0.42); g.stroke();
    g.beginPath(); g.moveTo(scx + sr * 0.10, scy - sr * 0.44); g.lineTo(scx + sr * 0.44, scy - sr * 0.44); g.lineTo(scx + sr * 0.44, scy - sr * 0.10); g.stroke();
    g.beginPath(); g.moveTo(scx - sr * 0.10, scy + sr * 0.44); g.lineTo(scx - sr * 0.44, scy + sr * 0.44); g.lineTo(scx - sr * 0.44, scy + sr * 0.10); g.stroke();
    g.restore();
  }
  function zoomImg(n, f) {
    if (!n) return;
    var x0 = n.x, y0 = n.y, w0 = n.w, h0 = n.h;
    var nw = Math.max(40, Math.min(4000, w0 * f)), nh = h0 * (nw / w0);
    var cx = x0 + w0 / 2, cy = y0 + h0 / 2;
    n.w = nw; n.h = nh; n.x = cx - nw / 2; n.y = cy - nh / 2;
    pushAct({ type: 'imgsize', n: n, w0: w0, h0: h0, x0: x0, y0: y0, w1: n.w, h1: n.h, x1: n.x, y1: n.y });
    redraw(); scheduleSave();
  }
  function deleteImg(n) {
    var i = S.imgs.indexOf(n);
    if (i < 0) return;
    S.imgs.splice(i, 1);
    pushAct({ type: 'imgdel', items: [{ n: n, i: i }] });
    selectedImg = null;
    syncBar(); redraw(); scheduleSave();
    toastFn('اتشالت — سهم التراجع ↶ بيرجّعها.');
  }
  function deleteAudio(n) {
    if (!n) return;
    var i = S.audios.indexOf(n);
    if (i < 0) return;
    // no question here: the undo arrow in the bar brings the recording back, so
    // deleting is one tap and never a dialog on top of the board
    S.audios.splice(i, 1);
    pushAct({ type: 'audiodel', items: [{ n: n, i: i }] });
    if (selectedAudio === n) selectedAudio = null;
    if (PLAY_ID === n.id) stopPlay();
    syncBar(); redraw(); scheduleSave();
    toastFn('اتمسح التسجيل — تقدري ترجعيه بسهم التراجع ↶.');
  }
  /* ---------------- التحديد: صندوق + لاسو حر — بيشتغل على أي عنصر ---------------- */
  // الصندوق القديم زي ما هو (بيمسك اللي جواه بالكامل)، واللاسو الجديد بيمسك
  // كل اللي جوه الخط الحر: رسمة قلم، منحنى، نص، صورة، ملاحظة، تسجيل صوتي.
  // بعد التحديد: سحب للتحريك، مقبضين للتكبير، وزراير نسخ/مسح/إلغاء.
  var selSet = [], selBox = null, marq = null, lasso = null, SEL = [];
  // قفل النسبة: لما يتقفل، مقابض الحدود كمان بتحافظ على نسبة الصورة
  var LOCK_AR = false;
  var lastPT = 'mouse';   // آخر نوع إصبع لمس السبورة: قلم / صباع / ماوس

  function translateStroke(s, dx, dy) {
    var p = s.pts;
    for (var i = 0; i < p.length; i += 2) { p[i] += dx; p[i + 1] += dy; }
    s.bb = null;
  }
  function arrOf(k) {
    return k === 's' ? S.strokes : k === 'n' ? S.notes : k === 't' ? S.texts : k === 'i' ? S.imgs : S.audios;
  }
  function kindOf(o) {
    if (S.strokes.indexOf(o) >= 0) return 's';
    if (S.notes.indexOf(o) >= 0) return 'n';
    if (S.texts.indexOf(o) >= 0) return 't';
    if (S.imgs.indexOf(o) >= 0) return 'i';
    if (S.audios.indexOf(o) >= 0) return 'a';
    return null;
  }
  function itemBB(k, o) {
    if (k === 's') return o.bb || bboxOf(o);
    if (k === 'a') { var r = (o.r || audioR()) * 1.12; return [o.x - r, o.y - r, o.x + r, o.y + r]; }
    if (k === 't') return [o.x, o.y, o.x + o.w, o.y + (o.h || textRowsH(o))];
    return [o.x, o.y, o.x + o.w, o.y + o.h];
  }
  function selAdd(k, o) {
    if (!k) return;
    for (var i = 0; i < SEL.length; i++) if (SEL[i].o === o) return;
    SEL.push({ k: k, o: o });
  }
  function selClear() { SEL = []; selSet = []; selBox = null; }
  // إطار التحديد بياكل الشاشة وبيقعد بعد ما تبدأ تكتب، فبنفضيه في أول أي حركة جديدة
  function dropPicked() {
    if (!selectedNote && !selectedImg && !selectedAudio) return false;
    selectedNote = null; selectedImg = null; selectedAudio = null;
    return true;
  }
  function selSync() {
    SEL = SEL.filter(function (it) { return arrOf(it.k).indexOf(it.o) >= 0; });
    selSet = SEL.filter(function (it) { return it.k === 's'; }).map(function (it) { return it.o; });
    if (!SEL.length) { selBox = null; selSet = []; return false; }
    return true;
  }
  function selAlive() { return selSync(); }
  function selUnion() {
    if (!selSync()) { selBox = null; return null; }
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    SEL.forEach(function (it) {
      var b = itemBB(it.k, it.o);
      if (b[0] < x0) x0 = b[0]; if (b[1] < y0) y0 = b[1];
      if (b[2] > x1) x1 = b[2]; if (b[3] > y1) y1 = b[3];
    });
    selBox = { x0: x0, y0: y0, x1: x1, y1: y1 };
    return selBox;
  }
  // نقطة جوه خط حر؟ (شعاع لجوه)
  function ptInPoly(x, y, poly) {
    var inside = false, n = poly.length;
    for (var i = 0, j = n - 2; i < n; j = i, i += 2) {
      var xi = poly[i], yi = poly[i + 1], xj = poly[j], yj = poly[j + 1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi)) inside = !inside;
    }
    return inside;
  }
  // اللاسو: الرسمة بتتحدد لو نص نقطها أو أكتر جوه الخط، والباقي بمركزه
  function lassoPick(poly) {
    var out = [];
    S.strokes.forEach(function (s) {
      var p = s.pts, n = p.length / 2, ins = 0;
      if (!n) return;
      for (var i = 0; i < p.length; i += 2) if (ptInPoly(p[i], p[i + 1], poly)) ins++;
      if (ins && ins / n >= 0.5) out.push({ k: 's', o: s });
    });
    function mid(k, o) { var b = itemBB(k, o); return ptInPoly((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, poly); }
    S.notes.forEach(function (n) { if (mid('n', n)) out.push({ k: 'n', o: n }); });
    S.texts.forEach(function (n) { if (mid('t', n)) out.push({ k: 't', o: n }); });
    S.imgs.forEach(function (n) { if (mid('i', n)) out.push({ k: 'i', o: n }); });
    S.audios.forEach(function (n) { if (mid('a', n)) out.push({ k: 'a', o: n }); });
    return out;
  }
  function boxPick(bx0, by0, bx1, by1) {
    var out = [];
    function inside(b) { return b[0] >= bx0 && b[1] >= by0 && b[2] <= bx1 && b[3] <= by1; }
    function midIn(b) { var mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2; return mx >= bx0 && mx <= bx1 && my >= by0 && my <= by1; }
    S.strokes.forEach(function (s) { if (inside(itemBB('s', s))) out.push({ k: 's', o: s }); });
    S.notes.forEach(function (n) { if (midIn(itemBB('n', n))) out.push({ k: 'n', o: n }); });
    S.texts.forEach(function (n) { if (midIn(itemBB('t', n))) out.push({ k: 't', o: n }); });
    S.imgs.forEach(function (n) { if (midIn(itemBB('i', n))) out.push({ k: 'i', o: n }); });
    S.audios.forEach(function (n) { if (midIn(itemBB('a', n))) out.push({ k: 'a', o: n }); });
    return out;
  }
  function geoOf(k, o) {
    if (k === 's') return { pts: o.pts.slice(), bb: o.bb ? o.bb.slice() : null };
    if (k === 'a') return { x: o.x, y: o.y, r: o.r || audioR() };
    return { x: o.x, y: o.y, w: o.w, h: o.h || 400 };
  }
  function setGeo(k, o, g) {
    if (k === 's') { o.pts = g.pts.slice(); o.bb = g.bb ? g.bb.slice() : null; }
    else if (k === 'a') { o.x = g.x; o.y = g.y; o.r = g.r; }
    else { o.x = g.x; o.y = g.y; o.w = g.w; o.h = g.h; }
  }
  function selSnap() {
    selSync();
    return SEL.map(function (it) { return { k: it.k, o: it.o, g: geoOf(it.k, it.o) }; });
  }
  function selMoveFrom(snap, dx, dy) {
    snap.forEach(function (it) {
      var g = it.g, o = it.o;
      if (it.k === 's') {
        var p = g.pts.slice();
        for (var i = 0; i < p.length; i += 2) { p[i] += dx; p[i + 1] += dy; }
        o.pts = p; o.bb = null;
      } else { o.x = g.x + dx; o.y = g.y + dy; }
    });
    selUnion();
  }
  // مقياس على اتجاهين: kx للعرض و ky للطول (قبل كده كانوا واحد على طول)
  function scaleGeo(kind, o, g, kx, ky, ax, ay) {
    if (kind === 's') {
      var p = g.pts.slice();
      for (var i = 0; i < p.length; i += 2) { p[i] = ax + (p[i] - ax) * kx; p[i + 1] = ay + (p[i + 1] - ay) * ky; }
      o.pts = p; o.bb = null;
    } else if (kind === 'a') {
      var kk = (kx + ky) / 2;
      o.x = ax + (g.x - ax) * kx; o.y = ay + (g.y - ay) * ky; o.r = Math.max(20, g.r * kk);
    } else {
      o.x = ax + (g.x - ax) * kx; o.y = ay + (g.y - ay) * ky;
      o.w = Math.max(28, g.w * kx); o.h = Math.max(20, g.h * ky);
    }
  }
  function selScaleFrom(snap, kx, ky, ax, ay) {
    snap.forEach(function (it) { scaleGeo(it.k, it.o, it.g, kx, ky, ax, ay); });
    selUnion();
  }
  // الأركان بتاخد النسبة من المسافة (زي الأول)، والحدود بتفتل اتجاه واحد بس
  function scaleAnchor(hid, b) {
    var cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    if (hid === 'tl') return { ax: b.x1, ay: b.y1, corner: 1 };
    if (hid === 'tr') return { ax: b.x0, ay: b.y1, corner: 1 };
    if (hid === 'bl') return { ax: b.x1, ay: b.y0, corner: 1 };
    if (hid === 'br') return { ax: b.x0, ay: b.y0, corner: 1 };
    // المقبض الجانبي بيفضل على محوره هو، والقفل بيخلي النسبة تتطبّق على الاتجاهين
    if (hid === 'r') return LOCK_AR ? { ax: b.x0, ay: cy, ex: 1 } : { ax: b.x0, ay: b.y0, ex: 1 };
    if (hid === 'l') return LOCK_AR ? { ax: b.x1, ay: cy, ex: 1 } : { ax: b.x1, ay: b.y0, ex: 1 };
    if (hid === 'b') return LOCK_AR ? { ax: cx, ay: b.y0, ey: 1 } : { ax: b.x0, ay: b.y0, ey: 1 };
    return LOCK_AR ? { ax: cx, ay: b.y1, ey: 1 } : { ax: b.x0, ay: b.y1, ey: 1 };
  }
  function scaleFactor(a, p, bw, bh, d0) {
    if (a.corner) {
      var kc = Math.hypot(p[0] - a.ax, p[1] - a.ay) / Math.max(14, d0);
      kc = Math.max(0.05, Math.min(20, kc));
      return { kx: kc, ky: kc };
    }
    var k = a.ex ? Math.abs(p[0] - a.ax) / Math.max(1, bw) : Math.abs(p[1] - a.ay) / Math.max(1, bh);
    k = Math.max(0.05, Math.min(20, k));
    if (LOCK_AR) return { kx: k, ky: k };
    return a.ex ? { kx: k, ky: 1 } : { kx: 1, ky: k };
  }
  // ٨ مقابض على إطار التحديد: ٤ أركان + ٤ حدود
  function boxHandleRects(x, y, w, h, hs) {
    var hh = hs / 2, cx = x + w / 2, cy = y + h / 2;
    return {
      tl: { x: x - hh, y: y - hh, w: hs, h: hs },
      tr: { x: x + w - hh, y: y - hh, w: hs, h: hs },
      bl: { x: x - hh, y: y + h - hh, w: hs, h: hs },
      br: { x: x + w - hh, y: y + h - hh, w: hs, h: hs },
      t: { x: cx - hh, y: y - hh, w: hs, h: hs },
      b: { x: cx - hh, y: y + h - hh, w: hs, h: hs },
      l: { x: x - hh, y: cy - hh, w: hs, h: hs },
      r: { x: x + w - hh, y: cy - hh, w: hs, h: hs }
    };
  }
  var HANDLE_IDS = ['tl', 'tr', 'bl', 'br', 't', 'b', 'l', 'r'];
  function handleAt(HS, sx, sy) {
    if (!HS) return null;
    for (var i = 0; i < HANDLE_IDS.length; i++) {
      var hb = HS[HANDLE_IDS[i]];
      if (hb && inBox(sx, sy, hb)) return HANDLE_IDS[i];
    }
    return null;
  }
  function drawLockGlyph(g, cx, cy, r, col) {
    var bw2 = r * 0.62, bh2 = r * 0.52;
    g.strokeStyle = col; g.lineWidth = Math.max(1.7, r * 0.15); g.lineCap = 'round';
    g.beginPath();
    g.arc(cx, cy - bh2 * 0.42, bw2 * 0.42, Math.PI * 1.02, Math.PI * 1.98);
    g.stroke();
    roundRectPath(g, cx - bw2 / 2, cy - bh2 * 0.1, bw2, bh2, r * 0.14);
    g.stroke();
  }
  // زراير صغيرة فوق الإطار: نسخ / مسح / إلغاء
  function selBadges(v) {
    var k = v.s, b = selBox || selUnion() || { x0: 0, y0: 0, x1: 0, y1: 0 };
    var x = (b.x0 - v.x) * k, y = (b.y0 - v.y) * k, w = (b.x1 - b.x0) * k;
    var bs = 36, gap = 8, by = y - bs - 10;
    if (by < 4) by = (b.y1 - v.y) * k + 10;
    var vw = viewW() || 320;
    var xd = Math.max(4, Math.min(x + w - bs, vw - bs - 4));
    var xc = Math.max(4, Math.min(xd - bs - gap, vw - bs * 2 - gap - 4));
    var xx = Math.max(4, Math.min(xc - bs - gap, vw - bs * 3 - gap * 2 - 4));
    var xl2 = Math.max(4, Math.min(xx - bs - gap, vw - bs * 4 - gap * 3 - 4));
    return { del: { x: xd, y: by, w: bs, h: bs }, copy: { x: xc, y: by, w: bs, h: bs },
             x: { x: xx, y: by, w: bs, h: bs }, lock: { x: xl2, y: by, w: bs, h: bs } };
  }
  // ٨ مقابض على إطار التحديد: الأركان بتحافظ على النسبة، والحدود بتفتل العرض أو الطول
  function selHandles(v) {
    var k = v.s, b = selBox || selUnion() || { x0: 0, y0: 0, x1: 0, y1: 0 };
    var x0 = (b.x0 - v.x) * k - 6, y0 = (b.y0 - v.y) * k - 6;
    var w = (b.x1 - b.x0) * k + 12, h = (b.y1 - b.y0) * k + 12;
    return boxHandleRects(x0, y0, w, h, 26);
  }
  function drawSelGroup(g, v) {
    var k = v.s;
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (marq) {
      var mx0 = Math.min(marq.x0, marq.x1), mx1 = Math.max(marq.x0, marq.x1);
      var my0 = Math.min(marq.y0, marq.y1), my1 = Math.max(marq.y0, marq.y1);
      var rx = (mx0 - v.x) * k, ry = (my0 - v.y) * k, rw = (mx1 - mx0) * k, rh = (my1 - my0) * k;
      g.fillStyle = 'rgba(31,122,77,.08)'; g.fillRect(rx, ry, rw, rh);
      g.strokeStyle = 'rgba(31,122,77,.85)'; g.lineWidth = 1.5; g.setLineDash([6, 4]);
      g.strokeRect(rx, ry, rw, rh); g.setLineDash([]);
    }
    if (lasso && lasso.pts && lasso.pts.length >= 4) {
      g.strokeStyle = 'rgba(31,122,77,.95)'; g.lineWidth = 2; g.lineJoin = 'round'; g.lineCap = 'round';
      g.beginPath();
      g.moveTo((lasso.pts[0] - v.x) * k, (lasso.pts[1] - v.y) * k);
      for (var li = 2; li < lasso.pts.length; li += 2) g.lineTo((lasso.pts[li] - v.x) * k, (lasso.pts[li + 1] - v.y) * k);
      g.stroke();
    }
    if (!selAlive()) { g.restore(); return; }
    var b = selUnion();
    var bx = (b.x0 - v.x) * k - 6, by2 = (b.y0 - v.y) * k - 6;
    var bw = (b.x1 - b.x0) * k + 12, bh = (b.y1 - b.y0) * k + 12;
    g.fillStyle = 'rgba(31,122,77,.06)'; g.fillRect(bx, by2, bw, bh);
    g.strokeStyle = 'rgba(31,122,77,.9)'; g.lineWidth = 1.8; g.setLineDash([7, 5]);
    g.strokeRect(bx, by2, bw, bh); g.setLineDash([]);
    // ٨ مقابض: الأركان بتحافظ على النسبة (دايرة بيضا)، والحدود بتفتل العرض أو الطول لوحدها (دايرة خضرا)
    var H = selHandles(v);
    HANDLE_IDS.forEach(function (id) {
      var hb = H[id], corner = (id.length === 2);
      g.beginPath();
      g.arc(hb.x + hb.w / 2, hb.y + hb.h / 2, hb.w / 2 - (corner ? 1 : 2.5), 0, Math.PI * 2);
      g.fillStyle = corner ? '#fff' : '#1f7a4d'; g.fill();
      g.strokeStyle = corner ? '#1f7a4d' : '#fff'; g.lineWidth = 2.2; g.stroke();
    });
    var B = selBadges(v);
    // نسخ
    var cb = B.copy, ccx = cb.x + cb.w / 2, ccy = cb.y + cb.h / 2, cr = cb.w / 2;
    g.beginPath(); g.arc(ccx, ccy, cr, 0, Math.PI * 2);
    g.fillStyle = '#1f7a4d'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, cr * 0.12); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.4, cr * 0.13); g.lineCap = 'round';
    var cs = cr * 0.46;
    g.strokeRect(ccx - cs * 0.75, ccy - cs * 0.75, cs * 1.5, cs * 1.5);
    g.beginPath(); g.moveTo(ccx - cs * 0.35, ccy - cs * 0.35); g.lineTo(ccx - cs * 0.35, ccy - cs * 1.05);
    g.lineTo(ccx + cs * 1.05, ccy - cs * 1.05); g.lineTo(ccx + cs * 1.05, ccy - cs * 0.35); g.stroke();
    // مسح
    var db = B.del, dcx = db.x + db.w / 2, dcy = db.y + db.h / 2, dr = db.w / 2;
    g.beginPath(); g.arc(dcx, dcy, dr, 0, Math.PI * 2);
    g.fillStyle = '#c0392b'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, dr * 0.12); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.4, dr * 0.15); g.lineCap = 'round';
    var lw = dr * 0.5;
    g.beginPath(); g.moveTo(dcx - lw, dcy - lw * 0.42); g.lineTo(dcx + lw, dcy - lw * 0.42); g.stroke();
    g.beginPath();
    g.moveTo(dcx - lw * 0.72, dcy - lw * 0.42); g.lineTo(dcx - lw * 0.56, dcy + lw * 0.78);
    g.lineTo(dcx + lw * 0.56, dcy + lw * 0.78); g.lineTo(dcx + lw * 0.72, dcy - lw * 0.42);
    g.stroke();
    g.beginPath(); g.moveTo(dcx - lw * 0.22, dcy - lw * 0.42); g.lineTo(dcx - lw * 0.22, dcy - lw * 0.88);
    g.lineTo(dcx + lw * 0.22, dcy - lw * 0.88); g.lineTo(dcx + lw * 0.22, dcy - lw * 0.42);
    g.stroke();
    // إلغاء
    var xb = B.x, xcx = xb.x + xb.w / 2, xcy = xb.y + xb.h / 2, xr = xb.w / 2;
    g.beginPath(); g.arc(xcx, xcy, xr, 0, Math.PI * 2);
    g.fillStyle = 'rgba(23,22,26,.88)'; g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, xr * 0.12); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.6, xr * 0.15); g.lineCap = 'round';
    var xl = xr * 0.42;
    g.beginPath(); g.moveTo(xcx - xl, xcy - xl); g.lineTo(xcx + xl, xcy + xl);
    g.moveTo(xcx + xl, xcy - xl); g.lineTo(xcx - xl, xcy + xl); g.stroke();
    // قفل النسبة
    var lb = B.lock, lcx = lb.x + lb.w / 2, lcy = lb.y + lb.h / 2, lr = lb.w / 2;
    g.beginPath(); g.arc(lcx, lcy, lr, 0, Math.PI * 2);
    g.fillStyle = LOCK_AR ? '#1f7a4d' : '#fff'; g.fill();
    g.strokeStyle = LOCK_AR ? '#fff' : '#1f7a4d'; g.lineWidth = Math.max(1, lr * 0.12); g.stroke();
    drawLockGlyph(g, lcx, lcy, lr, LOCK_AR ? '#fff' : '#1f7a4d');
    g.restore();
  }
  function deleteSel() {
    selSync();
    if (!SEL.length) return;
    var items = SEL.map(function (it) { return { k: it.k, o: it.o, i: arrOf(it.k).indexOf(it.o) }; })
      .filter(function (it) { return it.i >= 0; });
    items.slice().sort(function (a, b) { return b.i - a.i; }).forEach(function (it) { arrOf(it.k).splice(it.i, 1); });
    items.sort(function (a, b) { return a.i - b.i; });
    if (PLAY_ID) { var still = S.audios.some(function (x) { return x.id === PLAY_ID; }); if (!still) stopPlay(); }
    pushAct({ type: 'groupdel', items: items });
    selClear();
    syncBar(); redraw(); scheduleSave();
    toastFn('اتمسح — سهم التراجع ↶ بيرجّعه.');
  }
  // حذف عنصر واحد مختار (ملاحظة/صورة) من غير ما تحتاج أداة التحديد
  function delOne(sq) {
    var k = sq.img ? 'i' : 'n', arr = arrOf(k), i = arr.indexOf(sq.o);
    if (i < 0) return false;
    arr.splice(i, 1);
    pushAct({ type: 'groupdel', items: [{ k: k, o: sq.o, i: i }] });
    if (sq.img) selectedImg = null; else selectedNote = null;
    syncBar(); redraw(); scheduleSave();
    toastFn('اتمسح — سهم التراجع ↶ بيرجّعه.');
    return true;
  }
  function cloneItem(k, o, dx, dy) {
    var rid = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    if (k === 's') {
      var c = { t: o.t, c: o.c, th: o.th, pts: o.pts.slice(), z: zNext() };
      if (o.sp) c.sp = o.sp.slice();
      for (var i = 0; i < c.pts.length; i += 2) { c.pts[i] += dx; c.pts[i + 1] += dy; }
      bboxOf(c);
      return c;
    }
    if (k === 'n') return { id: 'n' + rid, x: o.x + dx, y: o.y + dy, w: o.w, h: o.h, text: o.text, c: o.c, z: zNext() };
    if (k === 't') return { id: 't' + rid, x: o.x + dx, y: o.y + dy, w: o.w, text: o.text, size: o.size, c: o.c, z: zNext() };
    if (k === 'i') return { id: o.id, x: o.x + dx, y: o.y + dy, w: o.w, h: o.h, ratio: o.ratio, z: zNext() };
    return { id: o.id, x: o.x + dx, y: o.y + dy, r: o.r, dur: o.dur, z: zNext() };
  }
  function copySel() {
    selSync();
    if (!SEL.length) return;
    var off = 40;
    var copies = SEL.map(function (it) { return { k: it.k, o: cloneItem(it.k, it.o, off, off) }; });
    copies.forEach(function (it) { arrOf(it.k).push(it.o); });
    pushAct({ type: 'groupadd', items: copies });
    SEL = copies; selUnion();
    syncBar(); redraw(); scheduleSave();
    toastFn('اتنسخ — اسحبي النسخة من مكانها.');
  }

  // the PDF font can only encode Latin digits, so the export prints 0:05
  function fmtDurLatin(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec / 60), ss = sec % 60;
    return m + ':' + (ss < 10 ? '0' : '') + ss;
  }
  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec / 60), ss = sec % 60;
    return AR(m) + ':' + (ss < 10 ? '٠' : '') + AR(ss);
  }
  function drawAudio(g, n, v) {
    var k = v.s, r = (n.r || audioR()) * k;
    var x = (n.x - v.x) * k, y = (n.y - v.y) * k;
    var on = PLAY_ID && PLAY_ID === n.id;
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = on ? '#1f7a4d' : '#2f6f4f';
    g.fill();
    if (on) {
      g.beginPath(); g.arc(x, y, r * 1.18, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(31,122,77,.45)'; g.lineWidth = Math.max(1, r * 0.16); g.stroke();
    }
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = Math.max(1, r * 0.08); g.stroke();
    // mic: capsule + stand
    g.fillStyle = '#fff';
    roundRectPath(g, x - r * 0.16, y - r * 0.50, r * 0.32, r * 0.56, r * 0.16);
    g.fill();
    g.strokeStyle = '#fff'; g.lineCap = 'round';
    g.lineWidth = Math.max(1.2, r * 0.11);
    g.beginPath(); g.arc(x, y - r * 0.02, r * 0.34, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke();
    g.beginPath(); g.moveTo(x, y + r * 0.30); g.lineTo(x, y + r * 0.46); g.stroke();
    g.beginPath(); g.moveTo(x - r * 0.20, y + r * 0.47); g.lineTo(x + r * 0.20, y + r * 0.47); g.stroke();
    if (n.dur) {
      g.font = 'bold ' + Math.max(9, Math.round(r * 0.52)) + 'px system-ui,sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'top';
      g.fillStyle = '#2f6f4f';
      g.fillText(fmtDur(n.dur), x, y + r * 1.28);
    }
    g.restore();
  }

  var PLAY_ID = null, PLAY_EL = null, PLAY_URL = null;
  function stopPlay() {
    if (PLAY_EL) { try { PLAY_EL.pause(); } catch (e) {} PLAY_EL = null; }
    if (PLAY_URL) { try { URL.revokeObjectURL(PLAY_URL); } catch (e) {} PLAY_URL = null; }
    if (PLAY_ID) { PLAY_ID = null; redraw(); }
  }
  function togglePlay(n) {
    if (!n) return;
    if (PLAY_ID === n.id) { stopPlay(); return; }
    stopPlay();
    get('files', n.id).then(function (rec) {
      if (!rec || !rec.blob) { toastFn('التسجيل ده مش موجود على الجهاز.'); return; }
      PLAY_URL = URL.createObjectURL(rec.blob);
      PLAY_EL = new Audio(PLAY_URL);
      PLAY_ID = n.id;
      PLAY_EL.onended = function () { stopPlay(); };
      PLAY_EL.onerror = function () { stopPlay(); toastFn('مش عارفة أشغّل التسجيل ده.'); };
      redraw();
      var pr = PLAY_EL.play();
      if (pr && pr.catch) pr.catch(function () { stopPlay(); toastFn('مش عارفة أشغّل التسجيل ده.'); });
    }).catch(function () { toastFn('مش عارفة أقرأ التسجيل من الجهاز.'); });
  }

  var REC = null, REC_CHUNKS = [], REC_STREAM = null, REC_MIME = '', REC_START = 0, REC_BTN = null, PENDING_VOICE = null;
  var REC_AC = null, REC_GAIN = null, REC_MON = null;
  function micMime() {
    try {
      if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
      var cands = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
      for (var i = 0; i < cands.length; i++) if (MediaRecorder.isTypeSupported(cands[i])) return cands[i];
    } catch (e) {}
    return '';
  }
  function voiceToolBtn() { return document.querySelector('#wbTools [data-insert="voice"]'); }
  function startVoice() {
    if (REC) { stopVoice(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      toastFn('المتصفح ده مش بيسجل صوت. جرّبي من كروم أو سفاري.');
      return;
    }
    toastFn('بستأذن على المايك…');
    // الـWebView مش بياخد إذن الميكروفون من أذونات التطبيق لوحده: بنطلب الإذن من الأندرويد
    // الأول (لو لسه مش متاح)، وبعدها بنفتح المايك
    try {
      if (window.RafeeqNative && typeof window.RafeeqNative.askMic === 'function') window.RafeeqNative.askMic();
    } catch (eMic) {}
    // the browser's own processing (echo cancel, noise suppression, auto gain)
    // is what leaves the recording faint and muffled on a phone: it treats a
    // quiet voice as background noise and gates it. ask for the raw microphone.
    var cons = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } };
    var micTry = function (c) { return navigator.mediaDevices.getUserMedia(c); };
    micTry(cons).catch(function () {
      return micTry({ audio: true });
    }).catch(function (e1) {
      // لو الإذن لسه بيظهر للمستخدم، المحاولة بتفشل بسرعة: بنستنى لحظة ونجرب تاني
      return new Promise(function (res, rej) {
        setTimeout(function () { micTry({ audio: true }).then(res, rej); }, 1200);
      });
    }).then(function (rawSt) {
      var st = rawSt;
      REC_STREAM = rawSt;
      var recSt = rawSt;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          REC_AC = new AC();
          try { if (REC_AC.state === 'suspended' && REC_AC.resume) REC_AC.resume(); } catch (eR) {}
          var srcN = REC_AC.createMediaStreamSource(rawSt);
          var gainN = REC_AC.createGain();
          gainN.gain.value = 1.8;
          var compN = REC_AC.createDynamicsCompressor();
          compN.threshold.value = -10; compN.knee.value = 8; compN.ratio.value = 8;
          compN.attack.value = 0.004; compN.release.value = 0.15;
          var destN = REC_AC.createMediaStreamDestination();
          srcN.connect(gainN); gainN.connect(compN); compN.connect(destN);
          var anN = REC_AC.createAnalyser(); anN.fftSize = 1024;
          srcN.connect(anN);
          REC_GAIN = gainN;
          var bufN = new Float32Array(anN.fftSize);
          REC_MON = setInterval(function () {
            if (!REC_GAIN) return;
            try {
              anN.getFloatTimeDomainData(bufN);
              var sum = 0;
              for (var bi = 0; bi < bufN.length; bi++) sum += bufN[bi] * bufN[bi];
              var rms = Math.sqrt(sum / bufN.length);
              if (rms > 0.0025) {
                // aim for a healthy level, but never let the boost run away
                var target = Math.max(1, Math.min(6, 0.16 / rms));
                REC_GAIN.gain.value = REC_GAIN.gain.value * 0.65 + target * 0.35;
              }
            } catch (e2) {}
          }, 200);
          recSt = destN.stream;
        }
      } catch (e3) { recSt = rawSt; }
      st = recSt;
      REC_MIME = micMime();
      REC_CHUNKS = [];
      // try the exact codec first, then the plain container, then let the browser
      // decide: Chrome says it can do audio/mp4 but sometimes only without codecs
      var cands = [];
      var mm = micMime();
      if (mm) cands.push(mm);
      var mb = mm ? mm.split(';')[0] : '';
      if (mb && cands.indexOf(mb) < 0) cands.push(mb);
      REC = null;
      for (var ci = 0; ci < cands.length && !REC; ci++) {
        try { REC = new MediaRecorder(st, { mimeType: cands[ci] }); REC_MIME = REC.mimeType || cands[ci]; }
        catch (e) { REC = null; }
      }
      if (!REC) {
        try { REC = new MediaRecorder(st); REC_MIME = REC.mimeType || ''; }
        catch (e) { REC = null; }
      }
      if (!REC) {
        try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        REC_STREAM = null;
        toastFn('مش عارفة أبدأ التسجيل على الجهاز ده. جرّبي تقفلي تطبيق تاني بيستخدم المايك.');
        return;
      }
      REC.ondataavailable = function (ev) { if (ev.data && ev.data.size) REC_CHUNKS.push(ev.data); };
      REC.onstop = function () { finishVoice(); };
      REC_START = Date.now();
      try { REC.start(); }
      catch (e) { REC = null; REC_STREAM = null; toastFn('مش عارفة أبدأ التسجيل على الجهاز ده.'); return; }
      REC_BTN = voiceToolBtn();
      if (REC_BTN) REC_BTN.classList.add('rec');
      try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) {}
      toastFn('بسجّل… دوسي على مايك تاني عشان توقفي.');
    }).catch(function (err) {
      var nm = String((err && err.name) || '');
      try { console.log('[wb-mic] ' + nm + ' | ' + String((err && err.message) || '')); } catch (eL) {}
      if (nm === 'NotAllowedError' || nm === 'SecurityError') toastFn('المايك مش مسموح للتطبيق ده. لازم تسمحي للميكروفون من إعدادات الجهاز.');
      else if (nm === 'NotFoundError' || nm === 'DevicesNotFoundError' || nm === 'OverconstrainedError') toastFn('مفيش مايك متاح على الجهاز ده.');
      else if (nm === 'NotReadableError' || nm === 'TrackStartError' || nm === 'AbortError') toastFn('المايك مشغول — فيه تطبيق تاني بيستخدمه. اقفليه وجرّبي تاني.');
      else toastFn('مش عارفة أفتح المايك' + (nm ? ' (' + nm + ')' : '') + (err && err.message ? ': ' + err.message : '.'));
    });
  }
  function stopVoice() {
    if (!REC) return;
    try { REC.stop(); } catch (e) { finishVoice(); }
  }
  function finishVoice() {
    var secs = Math.max(1, Math.round((Date.now() - REC_START) / 1000));
    if (REC_MON) { clearInterval(REC_MON); REC_MON = null; }
    REC_GAIN = null;
    if (REC_AC) { try { REC_AC.close(); } catch (e0) {} REC_AC = null; }
    if (REC_STREAM) { try { REC_STREAM.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} REC_STREAM = null; }
    if (REC_BTN) { REC_BTN.classList.remove('rec'); REC_BTN = null; }
    var parts = REC_CHUNKS.slice();
    REC_CHUNKS = [];
    REC = null;
    if (!parts.length) { toastFn('التسجيل طلع فاضي، جرّبي تاني.'); return; }
    var type = REC_MIME || (parts[0] && parts[0].type) || 'audio/mp4';
    var blob = new Blob(parts, { type: type });
    var id = 'aud_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    put('files', { id: id, blob: blob, name: 'تسجيل صوتي', kind: 'voice', mime: type, dur: secs, added: Date.now() })
      .then(function () {
        PENDING_VOICE = { id: id, dur: secs };
        hideTools();
        toastFn('التسجيل جاهز (' + AR(secs) + ' ثانية). دوسي على المكان اللي عايزة التسجيل يقف فيه.');
      })
      .catch(function () { toastFn('مش عارفة أحفظ التسجيل على الجهاز.'); });
  }
  function placeVoice(p) {
    var pv = PENDING_VOICE;
    PENDING_VOICE = null;
    var an = { id: pv.id, x: p[0], y: p[1], r: audioR(), dur: pv.dur, z: zNext() };
    S.audios.push(an);
    pushAct({ type: 'audioadd', n: an });
    syncBar(); redraw(); scheduleSave();
    toastFn('اتحط المايك. دوسي عليه تحدّديه، اسحبيه عشان تحركيه، وفيه زرار تشغيل وحذف.');
  }
  // the PDF font cannot draw the badge, so the icon is rasterised from the same
  // canvas routine the board uses and embedded as a small PNG
  function renderAudioPng(n) {
    var R = n.r || audioR();
    var pad = Math.ceil(R * 1.95);
    var SS = 4;
    var c = document.createElement('canvas');
    c.width = pad * 2 * SS; c.height = pad * 2 * SS;
    var g = c.getContext('2d');
    g.scale(SS, SS);
    drawAudio(g, { id: n.id, x: 0, y: 0, r: R, dur: n.dur }, { x: -pad, y: -pad, s: 1 });
    return c.toDataURL('image/png');
  }
  function voiceFilesForDoc() {
    return all('notes').then(function (rows) {
      var ids = {};
      (rows || []).forEach(function (r) {
        if (!r || !r.key || r.key.indexOf((S.docId || 'blank') + '#') !== 0) return;
        (r.audios || []).forEach(function (a) { if (a && a.id) ids[a.id] = a; });
      });
      var list = Object.keys(ids).map(function (k) { return ids[k]; });
      return Promise.all(list.map(function (a) {
        return get('files', a.id).then(function (rec) {
          if (!rec || !rec.blob) return null;
          var mime = rec.mime || 'audio/mp4';
          var ext = /mp4|aac/.test(mime) ? 'm4a' : /webm/.test(mime) ? 'webm' : 'ogg';
          var nm = (S.docName || 'سبورة').replace(/\.pdf$/i, '') + ' - صوت ' + fmtDurLatin(a.dur || 0).replace(':', '-') + '.' + ext;
          try { return new File([rec.blob], nm, { type: mime }); } catch (e) { return null; }
        }).catch(function () { return null; });
      })).then(function (files) { return files.filter(Boolean); });
    }).catch(function () { return []; });
  }

  function noteAt(x, y) { for (var i = S.notes.length - 1; i >= 0; i--) if (noteHit(S.notes[i], x, y)) return S.notes[i]; return null; }

  // the band the note's writing actually fills, in screen px: a tap on the
  // writing opens it for typing, a tap on the paper around it picks the note
  // (that is when the move/size frame shows up)
  function noteTextBand(n, v) {
    if (!n || !String(n.text || '').trim()) return null;
    var k = v.s, w = n.w * k, h = n.h * k;
    var x = (n.x - v.x) * k, y = (n.y - v.y) * k;
    var pad = Math.max(6, 11 * k);
    var fs = noteFontPx(k, n);
    var g = ctxI; if (!g) return null;
    var lines;
    g.save();
    g.font = '600 ' + fs + 'px "Cairo", "Noto Naskh Arabic", system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    try { g.direction = 'rtl'; } catch (e) {}
    lines = wrapLines(g, n.text, Math.max(10, w - pad * 2));
    g.restore();
    var lh = fs * 1.5;
    var fits = Math.max(1, Math.floor((h - pad * 2) / lh) + 1);
    var rows = Math.min(Math.max(1, lines.length), fits);
    return { x0: x + pad - 6, y0: y + pad - 6, x1: x + w - pad + 6, y1: y + pad + rows * lh + 6 };
  }
  function inNoteText(n, sx, sy, v) {
    var b = noteTextBand(n, v);
    if (!b) return true;          // a note with nothing written yet: tap to write
    return sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1;
  }
  // writing that sits on a note travels with it, so the note and its words
  // never come apart when she moves it
  function textRowsH(t) {
    var fs = Math.max(11, (t.size || 40) * noteUnit());
    var rows = Math.max(1, Math.ceil(String(t.text || '').length / Math.max(6, Math.floor(t.w / (fs * 0.55)))));
    return fs * 1.45 * rows;
  }
  function textsOnNote(n) {
    var out = [];
    for (var i = 0; i < S.texts.length; i++) {
      var t = S.texts[i];
      if (!String(t.text || '').trim()) continue;
      var cx = t.x + t.w / 2, cy = t.y + textRowsH(t) / 2;
      if (cx >= n.x && cx <= n.x + n.w && cy >= n.y && cy <= n.y + n.h) out.push({ n: t, x0: t.x, y0: t.y });
    }
    return out;
  }

  // the selected note carries a grab bar above it and a knob at its corner.
  // both work with whatever tool is active, so moving or sizing a note never
  // depends on remembering to pick the note tool first
  function noteHandles(n, v, isImg) {
    var k = v.s;
    var x = (n.x - v.x) * k, y = (n.y - v.y) * k, w = n.w * k, h = n.h * k;
    // شريط واحد واضح فوق العنصر: ✕ حذف، ⋯ تحريك، وللصور كمان − و +
    var ds = 30, gap = 4;
    // الصورة ليها ٨ مقابض بتطلع ١٥ بكسل فوق الحد، فبنبعد الشريط شوية عشان مايتغطّاش
    var barGap = isImg ? 20 : 8;
    var ids = isImg ? ['del', 'grab', 'zout', 'zin', 'lock'] : ['del', 'grab'];
    var total = ids.length * ds + (ids.length - 1) * gap;
    var bx = x + w / 2 - total / 2;
    var by = y - ds - barGap;
    if (by < 4) by = y + h + barGap;          // مفيش مكان فوق: الشريط يروح تحت
    // لو العنصر طالع فوق الشاشة أو تحت خالص، الشريط يفضل جوه الشاشة عشان يفضل مضغوط
    var vhh = viewH();
    if (by + ds > vhh - 4) by = Math.max(4, Math.min(y - ds - barGap, vhh - ds - 4));
    if (by < 4) by = 4;
    if (bx < 4) bx = 4;
    if (bx + total > viewW() - 4) bx = Math.max(4, viewW() - 4 - total);
    var boxes = {};
    for (var i = 0; i < ids.length; i++) boxes[ids[i]] = { x: bx + i * (ds + gap), y: by, w: ds, h: ds };
    var rs = Math.min(22, Math.max(12, Math.min(w, h) * 0.45));
    // الصورة بقى ليها ٨ مقابض (تمديد من الحدود) بدل مقبض واحد
    var res = isImg ? null : { x: x + w - rs / 2, y: y + h - rs / 2, w: rs, h: rs };
    return { bar: { x: bx, y: by, w: total, h: ds }, ids: ids, del: boxes.del, grab: boxes.grab,
             zout: boxes.zout, zin: boxes.zin, lock: boxes.lock, res: res,
             handles: isImg ? boxHandleRects(x, y, w, h, 30) : null };
  }
  function selNow() {
    if (selectedNote && S.notes.indexOf(selectedNote) >= 0) return { o: selectedNote, img: false };
    if (selectedImg && S.imgs.indexOf(selectedImg) >= 0) return { o: selectedImg, img: true };
    return null;
  }
  function drawNoteHandles(g, n, v) {
    var k = v.s, x = (n.x - v.x) * k, y = (n.y - v.y) * k, w = n.w * k, h = n.h * k;
    var isImg = S.imgs.indexOf(n) >= 0;
    var H = noteHandles(n, v, isImg);
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(24,90,157,.85)'; g.lineWidth = 1.5;
    g.setLineDash([6, 4]);
    g.strokeRect(x - 2, y - 2, w + 4, h + 4);
    g.setLineDash([]);
    // خلفية الشريط
    roundRectPath(g, H.bar.x - 4, H.bar.y - 4, H.bar.w + 8, H.bar.h + 8, (H.bar.h + 8) / 2);
    g.fillStyle = 'rgba(24,90,157,.14)'; g.fill();
    function circle(b, fill, stroke) {
      var cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = b.w / 2;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = fill; g.fill();
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.6; g.stroke(); }
      return { cx: cx, cy: cy, r: r };
    }
    // ✕ حذف
    var dc = circle(H.del, 'rgba(192,57,43,.96)');
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.8, dc.r * 0.17); g.lineCap = 'round';
    var dl = dc.r * 0.42;
    g.beginPath();
    g.moveTo(dc.cx - dl, dc.cy - dl); g.lineTo(dc.cx + dl, dc.cy + dl);
    g.moveTo(dc.cx + dl, dc.cy - dl); g.lineTo(dc.cx - dl, dc.cy + dl);
    g.stroke();
    // ⋯ تحريك
    var gc = circle(H.grab, 'rgba(24,90,157,.96)');
    g.fillStyle = '#fff';
    for (var i = -1; i <= 1; i++) { g.beginPath(); g.arc(gc.cx + i * (gc.r * 0.44), gc.cy, Math.max(1.5, gc.r * 0.13), 0, 6.2832); g.fill(); }
    if (H.zout) {
      // − تصغير
      var zc = circle(H.zout, 'rgba(255,255,255,.98)', 'rgba(24,90,157,.95)');
      g.strokeStyle = 'rgba(24,90,157,.95)'; g.lineWidth = Math.max(2, zc.r * 0.18); g.lineCap = 'round';
      g.beginPath(); g.moveTo(zc.cx - zc.r * 0.44, zc.cy); g.lineTo(zc.cx + zc.r * 0.44, zc.cy); g.stroke();
      // + تكبير
      var pc = circle(H.zin, 'rgba(24,90,157,.96)');
      g.strokeStyle = '#fff';
      g.beginPath();
      g.moveTo(pc.cx - pc.r * 0.44, pc.cy); g.lineTo(pc.cx + pc.r * 0.44, pc.cy);
      g.moveTo(pc.cx, pc.cy - pc.r * 0.44); g.lineTo(pc.cx, pc.cy + pc.r * 0.44);
      g.stroke();
      // قفل النسبة
      if (H.lock) {
        var lc = circle(H.lock, LOCK_AR ? 'rgba(24,90,157,.96)' : 'rgba(255,255,255,.98)', 'rgba(24,90,157,.95)');
        drawLockGlyph(g, lc.cx, lc.cy, lc.r, LOCK_AR ? '#fff' : 'rgba(24,90,157,.95)');
      }
      // ٨ مقابض: أركان بيضا (نسبة ثابتة) وحدود زرقا (تمديد)
      if (H.handles) {
        HANDLE_IDS.forEach(function (id) {
          var hb = H.handles[id], corner = (id.length === 2);
          var hcx = hb.x + hb.w / 2, hcy = hb.y + hb.h / 2, hr = hb.w / 2 - (corner ? 1 : 2.5);
          g.beginPath(); g.arc(hcx, hcy, hr, 0, Math.PI * 2);
          g.fillStyle = corner ? '#fff' : 'rgba(24,90,157,.96)'; g.fill();
          g.strokeStyle = corner ? 'rgba(24,90,157,.95)' : '#fff'; g.lineWidth = 2; g.stroke();
        });
      }
    } else {
      var cx = H.res.x + H.res.w / 2, cy = H.res.y + H.res.h / 2, rr = H.res.w / 2;
      g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2);
      g.fillStyle = '#fff'; g.fill();
      g.strokeStyle = 'rgba(24,90,157,.95)'; g.lineWidth = 2; g.stroke();
      g.beginPath();
      g.moveTo(cx - rr * 0.45, cy + rr * 0.45); g.lineTo(cx + rr * 0.45, cy - rr * 0.45);
      g.moveTo(cx - rr * 0.45, cy + rr * 0.02); g.lineTo(cx - rr * 0.02, cy + rr * 0.45);
      g.stroke();
    }
    g.restore();
  }

  function textFont(k, n) { return Math.max(11, (n.size || 40) * noteUnit() * k); }
  function drawTextObj(g, n, v) {
    var k = v.s;
    var x = (n.x - v.x) * k, y = (n.y - v.y) * k, w = Math.max(40, n.w * k);
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    var fs = textFont(k, n);
    g.font = '600 ' + fs + 'px "Cairo", "Noto Naskh Arabic", system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    g.fillStyle = n.c || '#1d1d1f';
    g.textAlign = 'right'; g.textBaseline = 'top';
    try { g.direction = 'rtl'; } catch (e) {}
    var lines = wrapLines(g, n.text, w);
    var lh = fs * 1.45;
    for (var i = 0; i < lines.length; i++) g.fillText(lines[i], x + w, y + i * lh);
    g.restore();
  }
  function textBox(n) {
    var fs = Math.max(11, (n.size || 40) * noteUnit());
    var lines = Math.max(1, String(n.text || '').split(/\s+/).filter(Boolean).length ? String(n.text).split('\n').length : 1);
    return { w: n.w, h: Math.max(fs * 1.45, fs * 1.45 * lines) };
  }
  function textHit(n, x, y) {
    var fs = Math.max(11, (n.size || 40) * noteUnit());
    var rows = Math.max(1, Math.ceil(String(n.text || '').length / Math.max(6, Math.floor(n.w / (fs * 0.55)))));
    return x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + fs * 1.45 * rows;
  }
  function textAt(x, y) { for (var i = S.texts.length - 1; i >= 0; i--) if (textHit(S.texts[i], x, y)) return S.texts[i]; return null; }

  var editingNote = null, noteWasNew = false, editingKind = 'note', selectedNote = null, selectedAudio = null;
  var noteTxReady = 0;   // a tap that opens the editor must not also press one of its buttons
  function paintNoteColours() {
    var box = $('wbNoteCols'); if (!box) return;
    var list = ['#ffe9a8', '#ffd0d8', '#d6e9ff', '#d9f2df', '#efe0ff', '#ffe2c4', '#e8e8ee', '#fff6b8', '#c9eef0'];
    var cur = editingNote && editingNote.c;
    box.innerHTML = '';
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'wbNoteCol' + (cur === c ? ' on' : '');
      b.style.background = c;
      b.setAttribute('data-nc', c);
      box.appendChild(b);
    });
  }
  function setNoteColour(n, c) {
    if (!n || !c || n.c === c) return;
    pushAct({ type: 'notecolor', n: n, before: n.c, after: c });
    n.c = c;
    if (editingNote === n) paintNoteColours();
    syncBar(); redraw(); scheduleSave();
  }
  function openNoteEditor(n, isNew, kind) {
    editingNote = n; noteWasNew = !!isNew; editingKind = kind || 'note';
    // typing clears the picked frame, so nothing sits around the note while she writes
    selectedNote = null; selectedImg = null;
    noteTxReady = Date.now() + 500;   // a tap that opens the editor must not also press its buttons
    // على الفون، بعد ما الإصبع يشيل، المتصفح بيبعت كليك تاني على نفس النقطة. المحرّر
    // بيفتح في اللحظة دي، فالكليك كان بيقع على زرار جوه المحرّر (مرة وقع على «حذف»
    // فمسح الملاحظة اللي لسه بتتولد). هنا بنسكت أي كليك لأول نص ثانية.
    var _ed0 = $('wbNoteEd');
    if (_ed0 && !_ed0.__wbGuard) {
      _ed0.__wbGuard = 1;
      _ed0.addEventListener('click', function (ev) {
        if (Date.now() < (window.__wbNoteGuardUntil || 0)) { ev.stopPropagation(); ev.preventDefault(); }
      }, true);
    }
    redraw();                        // drop the frame that was drawn when the note was picked
    var ed = $('wbNoteEd'); if (!ed) return;
    var hd = ed.querySelector('.wbNoteHd'); if (hd) hd.textContent = editingKind === 'text' ? 'النص' : 'الملاحظة';
    var cw = ed.querySelector('#wbNoteCols');
    if (cw) cw.style.display = editingKind === 'text' ? 'none' : 'flex';
    paintNoteColours();
    $('wbNoteTxt').value = n.text || '';
    ed.style.display = 'flex';
    // نفس الحكاية: زراير المحرّر تفضل مقفولة نص ثانية، عشان الكليك اللي بييجي
    // بعد رفع الإصبع ما يقعش على «حذف» أو «حفظ» قبل ما تقرا حاجة
    window.__wbNoteGuardUntil = Date.now() + 1200;
    // على اللمس، المتصفح بيبعت كليك زيادة بعد ما الإصبع يشيل. بنبلع الكليك ده مرة
    // واحدة بدل ما نستنى، عشان ما يوقعش على زرار جوه المحرّر
    if (lastPT === 'touch' || lastPT === 'pen') {
      var _once = function (ev) { ev.stopPropagation(); ev.preventDefault(); document.removeEventListener('click', _once, true); };
      document.addEventListener('click', _once, true);
      setTimeout(function () { document.removeEventListener('click', _once, true); }, 1500);
    }
    var _gb = ['wbNoteOk', 'wbNoteDel', 'wbNoteX'];
    _gb.forEach(function (id) { var b = $(id); if (b) b.disabled = true; });
    setTimeout(function () {
      _gb.forEach(function (id) { var b = $(id); if (b) b.disabled = false; });
    }, 1200);
    setTimeout(function () { try { $('wbNoteTxt').focus(); } catch (e) {} }, 60);
  }
  
  function closeNoteEditor() { var ed = $('wbNoteEd'); if (ed) ed.style.display = 'none'; editingNote = null; }
  function noteSave() {
    var n = editingNote; if (!n) return closeNoteEditor();
    var txt = $('wbNoteTxt').value.trim();
    if (txt !== (n.text || '')) { pushAct({ type: 'noteedit', n: n, before: n.text || '', after: txt }); }
    n.text = txt;
    syncBar(); redraw(); scheduleSave(); closeNoteEditor();
  }
  function textSave() {
    var n = editingNote; if (!n) return closeNoteEditor();
    var txt = $('wbNoteTxt').value.trim();
    if (!txt && noteWasNew) {
      var i = S.texts.indexOf(n);
      if (i >= 0) S.texts.splice(i, 1);
      if (hist.length && hist[hist.length - 1].type === 'txtadd' && hist[hist.length - 1].n === n) hist.pop();
      syncBar(); redraw(); scheduleSave(); closeNoteEditor(); return;
    }
    if (txt !== (n.text || '')) pushAct({ type: 'txtedit', n: n, before: n.text || '', after: txt });
    n.text = txt;
    syncBar(); redraw(); scheduleSave(); closeNoteEditor();
  }
  function textDelete(n) {
    var i = S.texts.indexOf(n);
    if (i < 0) return;
    S.texts.splice(i, 1);
    pushAct({ type: 'txtdel', items: [{ n: n, i: i }] });
    syncBar(); redraw(); scheduleSave(); closeNoteEditor();
  }
  function editorSave() { return editingKind === 'text' ? textSave() : noteSave(); }
  function editorDelete() {
    if (!editingNote) return;
    return editingKind === 'text' ? textDelete(editingNote) : noteDelete(editingNote);
  }

  
  function noteDelete(n) {
    var i = S.notes.indexOf(n);
    if (i < 0) return;
    S.notes.splice(i, 1);
    pushAct({ type: 'notedel', items: [{ n: n, i: i }] });
    syncBar(); redraw(); scheduleSave(); closeNoteEditor();
  }

  function bboxOf(s) {
    var p = s.pts, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (var i = 0; i < p.length; i += 2) {
      if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i];
      if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1];
    }
    var pad = strokeW(s) * 1.5;
    s.bb = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
    return s.bb;
  }

  // على ورقة PDF فيها كتابة مطبوعة، نفس المقاس بيبان تخين؛ فبنخفّفه شوية في وضع الـPDF بس
  var PDF_PEN_SCALE = 1;
  function strokeW(s) {
    var pk = (S.kind === 'pdf') ? PDF_PEN_SCALE : 1;
    return (TOOL_W[s.t] || TOOL_W.pen) * (s.th || 1) * S.refW * pk;
  }

  // على ورقة PDF فيها كتابة مطبوعة، نفس المقاس بيبان تخين؛ فبنخفّفه شوية في وضع الـPDF بس
  var PDF_PEN_SCALE = 1;
  function strokeW(s) {
    var pk = (S.kind === 'pdf') ? PDF_PEN_SCALE : 1;
    return (TOOL_W[s.t] || TOOL_W.pen) * (s.th || 1) * S.refW * pk;
  }

  // a real brush thins out at both ends. the ramp is proportional to the
  // stroke length so a long stroke does not end in a sudden blunt tip
  function taperF(s, q, n) {
    if (s.t !== 'brush') return 1;
    var L = Math.min(14, Math.max(2.5, n * 0.18));
    var e = Math.min(q - 1, n - q);
    if (e >= L) return 1;
    var t = e / L;
    return 0.16 + 0.84 * (t * t * (3 - 2 * t));
  }

  // the brush is drawn as one filled ribbon whose two edges follow the width
  // curve, so the stroke swells and thins like a real brush instead of reading
  // as a thicker copy of the pen
  function brushRibbon(g, s, v) {
    var p = s.pts, n = p.length / 2, k = v.s, ox = v.x, oy = v.y;
    if (n < 2) return;
    var w = Math.max(0.6, strokeW(s) * k);
    var xs = [], ys = [], hw = [], i;
    for (i = 0; i < n; i++) {
      xs[i] = (p[i * 2] - ox) * k;
      ys[i] = (p[i * 2 + 1] - oy) * k;
      var f = ((s.sp && s.sp[i]) ? s.sp[i] : 1) * taperF(s, i, n);
      hw[i] = Math.max(0.35, w * f / 2);
    }
    var h2 = [];
    for (i = 0; i < n; i++) {
      var a = hw[Math.max(0, i - 1)], b = hw[i], c = hw[Math.min(n - 1, i + 1)];
      h2[i] = (a + 2 * b + c) / 4;
    }
    var L = [], R = [];
    for (i = 0; i < n; i++) {
      var i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1);
      var tx = xs[i1] - xs[i0], ty = ys[i1] - ys[i0];
      var len = Math.sqrt(tx * tx + ty * ty) || 1;
      var nx = -ty / len, ny = tx / len;
      L.push([xs[i] + nx * h2[i], ys[i] + ny * h2[i]]);
      R.push([xs[i] - nx * h2[i], ys[i] - ny * h2[i]]);
    }
    g.beginPath();
    g.moveTo(L[0][0], L[0][1]);
    for (i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]);
    for (i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(xs[0], ys[0], Math.max(0.35, h2[0]), 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(xs[n - 1], ys[n - 1], Math.max(0.35, h2[n - 1]), 0, Math.PI * 2);
    g.fill();
  }

  function drawShapeStroke(g, s, v) {
    var k = v.s, p = s.pts;
    var x0 = (p[0] - v.x) * k, y0 = (p[1] - v.y) * k, x1 = (p[2] - v.x) * k, y1 = (p[3] - v.y) * k;
    var w = Math.max(0.8, strokeW(s) * k);
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.strokeStyle = s.c; g.fillStyle = s.c;
    g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    if (s.t === 'rect') {
      g.beginPath();
      g.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
      g.stroke();
    } else if (s.t === 'ellipse') {
      g.beginPath();
      g.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.max(0.5, Math.abs(x1 - x0) / 2), Math.max(0.5, Math.abs(y1 - y0) / 2), 0, 0, Math.PI * 2);
      g.stroke();
    } else {
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      if (s.t === 'arrow') {
        var a = Math.atan2(y1 - y0, x1 - x0), hl = Math.max(9, w * 3.4);
        g.beginPath();
        g.moveTo(x1, y1); g.lineTo(x1 - hl * Math.cos(a - 0.42), y1 - hl * Math.sin(a - 0.42));
        g.moveTo(x1, y1); g.lineTo(x1 - hl * Math.cos(a + 0.42), y1 - hl * Math.sin(a + 0.42));
        g.stroke();
      }
    }
    g.restore();
  }

  // مضلّع الخط (world coords) بيتحسب مرة ويتخزن — بيتغير بس لما نقاط الخط تتغير
  var PF_CACHE = (typeof WeakMap === 'function') ? new WeakMap() : null;
  function pfOutline(s) {
    if (!PF_CACHE) return null;
    var c = PF_CACHE.get(s);
    if (c && c.n === s.pts.length) return c.out;
    var PF = (typeof window !== 'undefined') ? window.PerfectFreehand : null;
    var out = null;
    if (PF && PF.getStroke) {
      var n = s.pts.length / 2, sp = s.sp || [], pts = [];
      var lo = 1, hi = 0;
      for (var i = 0; i < n; i++) {
        var pr = sp[i];
        if (typeof pr !== 'number' || !(pr > 0)) pr = 0.5;
        if (pr < lo) lo = pr; if (pr > hi) hi = pr;
        pts.push([s.pts[i * 2], s.pts[i * 2 + 1], pr]);
      }
      // قلم حقيقي بيرسل ضغط متغير؛ لو الضغط ثابت (لمس بإصبع) بنخلي المكتبة تحسب العرض من السرعة
      // المكتبة بتفترض إن النقاط متقاربة؛ لو الإصبع اتحرك بسرعة النقط بتبقى متباعدة
      // والخط بيتقطّع لخربشة رفيعة. فبنعيد توزيع النقاط على مسافات ≤ نص العرض قبل الحساب.
      var wid = Math.max(1, strokeW(s));
      var stepP = Math.max(0.6, wid * 0.3), dense = [], capN = 8000;
      for (var q2 = 0; q2 < pts.length && dense.length < capN; q2++) {
        var pA2 = pts[q2];
        if (!q2) { dense.push(pA2); continue; }
        var pB2 = dense[dense.length - 1], pC2 = pA2;
        var segL = Math.hypot(pC2[0] - pB2[0], pC2[1] - pB2[1]);
        var k2 = Math.max(1, Math.ceil(segL / stepP));
        for (var j2 = 1; j2 <= k2 && dense.length < capN; j2++) {
          var u2 = j2 / k2;
          dense.push([pB2[0] + (pC2[0] - pB2[0]) * u2, pB2[1] + (pC2[1] - pB2[1]) * u2,
                      pB2[2] + (pC2[2] - pB2[2]) * u2]);
        }
      }
      var realPressure = (hi - lo) > 0.02;
      try {
        out = PF.getStroke(dense, {
          size: Math.max(1, strokeW(s)), thinning: realPressure ? 0.62 : 0,
          smoothing: 0.35, streamline: 0.35, simulatePressure: false, last: true
        });
      } catch (e) { out = null; }
    }
    PF_CACHE.set(s, { n: s.pts.length, out: out, path: null });
    return out;
  }
  function pfPath(s) {
    if (!PF_CACHE) return null;
    var c = PF_CACHE.get(s);
    // الكاش بيتغير مع كل نقطة جديدة أثناء الرسم، فلازم نتأكد إنه مش قديم
    if (!c || c.n !== s.pts.length) { pfOutline(s); c = PF_CACHE.get(s); }
    if (!c || !c.out || c.out.length < 3) return null;
    if (c.path) return c.path;
    // منحنى تربيعي عبر منتصفات نقط المخطط: المضلع القديم كان بيدّي أركان
    // باينة عند الزووم (متوسط دوران ٢١°، وأركان فوق ٣٠°). المنحنى بينزّل
    // المتوسط لـ٣.٦° ومن غير أي تكلفة على الفريم (المسار بيتبني مرة وبيتكاش).
    var o = c.out, q = new Path2D(), m = o.length;
    var mx0 = (o[m - 1][0] + o[0][0]) / 2, my0 = (o[m - 1][1] + o[0][1]) / 2;
    q.moveTo(mx0, my0);
    for (var i = 0; i < m; i++) {
      var p1 = o[i], p2 = o[(i + 1) % m];
      q.quadraticCurveTo(p1[0], p1[1], (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
    }
    q.closePath();
    c.path = q;
    return q;
  }
  function drawPF(g, s, v) {
    var q = pfPath(s);
    if (!q) { return; }
    var dd = DPR();
    g.save();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = s.c;
    g.setTransform(v.s * dd, 0, 0, v.s * dd, -v.x * v.s * dd, -v.y * v.s * dd);
    g.fill(q);
    g.restore();
  }
  function drawStroke(g, s, v) {
    var k = v.s, ox = v.x, oy = v.y;
    if (SHAPES[s.t]) { drawShapeStroke(g, s, v); return; }
    if (s.t === 'pf') { drawPF(g, s, v); return; }
    var p = s.pts, n = p.length / 2;
    var w = Math.max(0.6, strokeW(s) * k);
    // only the brush varies its width. the dry pen goes down as one path so it
    // can never break into dashes the way per-segment strokes do
    var variable = (s.t === 'brush') && s.sp && s.sp.length >= n;
    g.globalAlpha = s.t === 'marker' ? 0.33 : (s.t === 'ink' ? 0.95 : 1);
    g.globalCompositeOperation = s.t === 'marker' ? 'multiply' : 'source-over';
    g.fillStyle = s.c; g.strokeStyle = s.c;
    // the dry pen ends flat and stays a hair thin; the brush rounds off and
    // swells, so the three pens read differently even at the same thickness
    g.lineJoin = s.t === 'ink' ? 'bevel' : 'round'; g.lineCap = s.t === 'ink' ? 'butt' : 'round';
    var X = function (i) { return (p[i] - ox) * k; };
    var Y = function (i) { return (p[i + 1] - oy) * k; };
    if (p.length <= 2) {
      g.beginPath(); g.arc(X(0), Y(0), Math.max(1, w / 2), 0, 7); g.fill();
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      return;
    }
    if (variable) {
      brushRibbon(g, s, v);
    } else {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(X(0), Y(0));
      for (var i = 2; i < p.length; i += 2) {
        var mx = ((p[i - 2] + p[i]) / 2 - ox) * k, my = ((p[i - 1] + p[i + 1]) / 2 - oy) * k;
        g.quadraticCurveTo(X(i - 2), Y(i - 2), mx, my);
      }
      g.lineTo(X(p.length - 2), Y(p.length - 2));
      g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  // بترسم بس الديل الجديد من الرسمة (من غير ما تعيد رسم اللي ات رسم)
  // ده اللي خلّى القلم يبقى سلس: كل فريم بيرسم ٢-٣ نقاط جديدة بس
  function drawTail(g, s, from, v, opaque) {
    var p = s.pts, n = p.length / 2, k = v.s, ox = v.x, oy = v.y;
    var X = function (i) { return (p[i * 2] - ox) * k; }, Y = function (i) { return (p[i * 2 + 1] - oy) * k; };
    var st = Math.max(1, from);
    if (n <= st) return;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = s.c; g.fillStyle = s.c;
    g.globalAlpha = opaque ? 1 : (s.t === 'marker' ? 0.33 : (s.t === 'ink' ? 0.95 : 1));
    g.globalCompositeOperation = (s.t === 'marker' && !opaque) ? 'multiply' : 'source-over';
    var w = Math.max(0.6, strokeW(s) * k);
    if (s.t === 'brush') {
      for (var i = st; i < n; i++) {
        var fa = Math.max(0.3, ((s.sp && s.sp[i - 1]) || 1) * taperF(s, i - 1, n));
        var fb = Math.max(0.3, ((s.sp && s.sp[i]) || 1) * taperF(s, i, n));
        var x0 = X(i - 1), y0 = Y(i - 1), x1 = X(i), y1 = Y(i);
        var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / L, ny = dx / L;
        var ha = Math.max(0.35, w * fa / 2), hb = Math.max(0.35, w * fb / 2);
        g.beginPath();
        g.moveTo(x0 + nx * ha, y0 + ny * ha);
        g.lineTo(x1 + nx * hb, y1 + ny * hb);
        g.lineTo(x1 - nx * hb, y1 - ny * hb);
        g.lineTo(x0 - nx * ha, y0 - ny * ha);
        g.closePath(); g.fill();
        g.beginPath(); g.arc(x1, y1, hb, 0, 6.2832); g.fill();
      }
    } else {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(X(st - 1), Y(st - 1));
      for (var j = st; j < n; j++) g.lineTo(X(j), Y(j));
      g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  function redraw() {
    if (!ctxI) return;
    var d = DPR(), v = S.rview;
    ctxI.setTransform(d, 0, 0, d, 0, 0);
    ctxI.clearRect(0, 0, viewW(), viewH());
    var vx1 = v.x + viewW() / v.s, vy1 = v.y + viewH() / v.s;
    // ink, notes and texts all draw in the order they were made, so a stroke
    // written over a note sits on top of it
    var zItems = [];
    for (var i = 0; i < S.strokes.length; i++) {
      var st = S.strokes[i];
      var bb = st.bb || bboxOf(st);
      if (bb[2] < v.x || bb[0] > vx1 || bb[3] < v.y || bb[1] > vy1) continue;
      zItems.push({ k: 's', o: st, z: st.z || 0 });
    }
    for (var zi = 0; zi < S.notes.length; zi++) {
      var zn = S.notes[zi];
      if (zn.x > vx1 || zn.x + zn.w < v.x || zn.y > vy1 || zn.y + zn.h < v.y) continue;
      zItems.push({ k: 'n', o: zn, z: zn.z || 0 });
    }
    for (var zi2 = 0; zi2 < S.imgs.length; zi2++) {
      var zn2 = S.imgs[zi2];
      if (zn2.x > vx1 || zn2.x + zn2.w < v.x || zn2.y > vy1 || zn2.y + zn2.h < v.y) continue;
      zItems.push({ k: 'i', o: zn2, z: zn2.z || 0 });
    }
    for (var za = 0; za < S.audios.length; za++) {
      var znA = S.audios[za];
      var rrA = znA.r || audioR();
      if (znA.x + rrA < v.x || znA.x - rrA > vx1 || znA.y + rrA < v.y || znA.y - rrA > vy1) continue;
      zItems.push({ k: 'a', o: znA, z: znA.z || 0 });
    }
    for (var zj = 0; zj < S.texts.length; zj++) {
      var zt = S.texts[zj];
      if (zt.x > vx1 || zt.x + zt.w < v.x || zt.y > vy1 || zt.y + (zt.h || 400) < v.y) continue;
      zItems.push({ k: 't', o: zt, z: zt.z || 0 });
    }
    zItems.sort(function (a, b) { return a.z - b.z; });
    for (var zk = 0; zk < zItems.length; zk++) {
      if (zItems[zk].k === 's') drawStroke(ctxI, zItems[zk].o, v);
      else if (zItems[zk].k === 'i') drawImg(ctxI, zItems[zk].o, v);
      else if (zItems[zk].k === 'n') drawNote(ctxI, zItems[zk].o, v);
      else if (zItems[zk].k === 'a') drawAudio(ctxI, zItems[zk].o, v);
      else drawTextObj(ctxI, zItems[zk].o, v);
    }
    var sq = selNow();
    // no frame around a note while she is writing in it: the frame is only
    // for a note she picked from outside its writing
    if (sq && sq.o !== editingNote) drawNoteHandles(ctxI, sq.o, v);
    if (selectedAudio && S.audios.indexOf(selectedAudio) >= 0) drawAudioSel(ctxI, selectedAudio, v);
    if (SEL.length || marq || lasso) drawSelGroup(ctxI, v);
    if (ctxL) { ctxL.setTransform(d, 0, 0, d, 0, 0); ctxL.clearRect(0, 0, viewW(), viewH()); }
  }

  var hist = [], rhist = [];
  // ---- تحويل الخط لشكل: مقفول افتراضيًا، وبيشتغل بس لما تمسك إيدك ساكنة في آخر الخط ----
  function rdp(pts, eps) {
    var n = pts.length / 2;
    if (n < 3) return pts.slice();
    var keep = new Uint8Array(n); keep[0] = 1; keep[n - 1] = 1;
    var stack = [[0, n - 1]];
    while (stack.length) {
      var seg = stack.pop(), i0 = seg[0], i1 = seg[1];
      if (i1 - i0 < 2) continue;
      var x0 = pts[i0 * 2], y0 = pts[i0 * 2 + 1], x1 = pts[i1 * 2], y1 = pts[i1 * 2 + 1];
      var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1e-6, best = -1, bi = -1;
      for (var i = i0 + 1; i < i1; i++) {
        var d = Math.abs((pts[i * 2] - x0) * dy - (pts[i * 2 + 1] - y0) * dx) / L;
        if (d > best) { best = d; bi = i; }
      }
      if (best > eps && bi > 0) { keep[bi] = 1; stack.push([i0, bi], [bi, i1]); }
    }
    var out = [];
    for (var j = 0; j < n; j++) if (keep[j]) out.push(pts[j * 2], pts[j * 2 + 1]);
    return out;
  }
  // بيقول لنا الشكل إيه من النقاط: خط / مستطيل / بيضاوي / مثلث — أو null لو مش واضح
  function recognizeShape(pts) {
    var n = pts.length / 2;
    if (n < 8) return null;
    var minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
    for (var i = 0; i < n; i++) {
      var x = pts[i * 2], y = pts[i * 2 + 1];
      if (x < minx) minx = x; if (x > maxx) maxx = x;
      if (y < miny) miny = y; if (y > maxy) maxy = y;
    }
    var bw = maxx - minx, bh = maxy - miny, diag = Math.hypot(bw, bh);
    if (diag < 24) return null;
    var x0 = pts[0], y0 = pts[1], x1 = pts[(n - 1) * 2], y1 = pts[(n - 1) * 2 + 1];
    var len = Math.hypot(x1 - x0, y1 - y0);
    // خط: أقرب لمستقيم، ومش قافل على نفسه
    var maxDev = 0;
    for (i = 0; i < n; i++) {
      var d = len > 1 ? Math.abs((pts[i * 2] - x0) * (y1 - y0) - (pts[i * 2 + 1] - y0) * (x1 - x0)) / len : 0;
      if (d > maxDev) maxDev = d;
    }
    var closed = len < diag * 0.32;
    if (!closed) {
      if (maxDev < Math.max(3, diag * 0.06)) return { kind: 'line', pts: [x0, y0, x1, y1] };
      return null;
    }
    var cx = (minx + maxx) / 2, cy = (miny + maxy) / 2, rx = bw / 2, ry = bh / 2;
    // بيضاوي: المسافة من المركز ثابتة
    if (rx > 6 && ry > 6) {
      var err = 0;
      for (i = 0; i < n; i++) {
        var ux = (pts[i * 2] - cx) / rx, uy = (pts[i * 2 + 1] - cy) / ry;
        var rr = Math.hypot(ux, uy), e = rr - 1;
        err += e * e;
      }
      if (Math.sqrt(err / n) < 0.17) return { kind: 'ellipse', pts: [minx, miny, maxx, maxy] };
    }
    // مستطيل: معظم النقاط ماشية على حواف الصندوق
    var on = 0, tol = Math.max(3, diag * 0.055);
    for (i = 0; i < n; i++) {
      var px = pts[i * 2], py = pts[i * 2 + 1];
      var de = Math.min(Math.abs(px - minx), Math.abs(px - maxx), Math.abs(py - miny), Math.abs(py - maxy));
      if (de < tol) on++;
    }
    if (on / n > 0.82) return { kind: 'rect', pts: [minx, miny, maxx, maxy] };
    // مثلث: ٣ رؤوس بتبعد عن بعضها، وكل النقاط ماشية على أضلاعهم
    function segD(px, py, x1, y1, x2, y2) {
      var dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
      var t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0;
      t = Math.max(0, Math.min(1, t));
      return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
    }
    var step = Math.max(1, Math.floor(n / 16)), bi = null, bestA = 0;
    for (var i1 = 0; i1 < n; i1 += step) {
      for (var i2 = i1 + 1; i2 < n; i2 += step) {
        for (var i3 = i2 + 1; i3 < n; i3 += step) {
          var A2 = Math.abs((pts[i2 * 2] - pts[i1 * 2]) * (pts[i3 * 2 + 1] - pts[i1 * 2 + 1]) -
                            (pts[i3 * 2] - pts[i1 * 2]) * (pts[i2 * 2 + 1] - pts[i1 * 2 + 1])) / 2;
          if (A2 > bestA) { bestA = A2; bi = [i1, i2, i3]; }
        }
      }
    }
    if (bi && bestA > bw * bh * 0.10) {
      var v1 = bi[0], v2 = bi[1], v3 = bi[2], tol2 = Math.max(4, diag * 0.07), onT = 0;
      for (i = 0; i < n; i++) {
        var qx = pts[i * 2], qy = pts[i * 2 + 1];
        var dmin = Math.min(
          segD(qx, qy, pts[v1 * 2], pts[v1 * 2 + 1], pts[v2 * 2], pts[v2 * 2 + 1]),
          segD(qx, qy, pts[v2 * 2], pts[v2 * 2 + 1], pts[v3 * 2], pts[v3 * 2 + 1]),
          segD(qx, qy, pts[v3 * 2], pts[v3 * 2 + 1], pts[v1 * 2], pts[v1 * 2 + 1]));
        if (dmin < tol2) onT++;
      }
      if (onT / n > 0.90) {
        return { kind: 'tri', pts: [pts[v1 * 2], pts[v1 * 2 + 1], pts[v2 * 2], pts[v2 * 2 + 1],
                                    pts[v3 * 2], pts[v3 * 2 + 1], pts[v1 * 2], pts[v1 * 2 + 1]] };
      }
    }
    return null;
  }
  function pushAct(a) { hist.push(a); if (hist.length > 300) hist.shift(); rhist = []; }
  function undo() {
    var a = hist.pop();
    if (!a) { toastFn('مفيش حاجة أتراجع عنها.'); return; }
    if (a.type === 'add') {
      var i = S.strokes.indexOf(a.s); if (i >= 0) S.strokes.splice(i, 1);
    } else if (a.type === 'erase') {
      a.items.slice().sort(function (x, y) { return x.i - y.i; }).forEach(function (it) {
        S.strokes.splice(Math.min(it.i, S.strokes.length), 0, it.s);
      });
    } else if (a.type === 'clear') {
      S.strokes = a.items.map(function (it) { return it.s; });
    } else if (a.type === 'noteadd') {
      var ni2 = S.notes.indexOf(a.n); if (ni2 >= 0) S.notes.splice(ni2, 1);
    } else if (a.type === 'notedel') {
      a.items.slice().sort(function (x, y) { return x.i - y.i; }).forEach(function (it) { S.notes.splice(Math.min(it.i, S.notes.length), 0, it.n); });
    } else if (a.type === 'noteedit') {
      a.n.text = a.before;
    } else if (a.type === 'notemove' || a.type === 'txtmove') {
      a.n.x = a.x0; a.n.y = a.y0;
      if (a.kids) a.kids.forEach(function (kd) { kd.n.x = kd.x0; kd.n.y = kd.y0; });
    } else if (a.type === 'noteresize') {
      a.n.w = a.w0; a.n.h = a.h0; a.n.x = a.x0; a.n.y = a.y0;
    } else if (a.type === 'notecolor') {
      a.n.c = a.before;
    } else if (a.type === 'imgadd') {
      var ii3 = S.imgs.indexOf(a.n); if (ii3 >= 0) S.imgs.splice(ii3, 1);
    } else if (a.type === 'imgaddmany') {
      a.items.forEach(function (it) { var k5 = S.imgs.indexOf(it); if (k5 >= 0) S.imgs.splice(k5, 1); });
    } else if (a.type === 'imgdel') {
      a.items.slice().sort(function (x, y) { return x.i - y.i; }).forEach(function (it) { S.imgs.splice(Math.min(it.i, S.imgs.length), 0, it.n); });
    } else if (a.type === 'imgmove') {
      a.n.x = a.x0; a.n.y = a.y0;
    } else if (a.type === 'imgsize') {
      a.n.w = a.w0; a.n.h = a.h0; a.n.x = a.x0; a.n.y = a.y0;
    } else if (a.type === 'txtadd') {
      var ti2 = S.texts.indexOf(a.n); if (ti2 >= 0) S.texts.splice(ti2, 1);
    } else if (a.type === 'txtdel') {
      a.items.slice().sort(function (x, y) { return x.i - y.i; }).forEach(function (it) { S.texts.splice(Math.min(it.i, S.texts.length), 0, it.n); });
    } else if (a.type === 'txtedit') {
      a.n.text = a.before;
    } else if (a.type === 'audioadd') {
      var ai = S.audios.indexOf(a.n); if (ai >= 0) S.audios.splice(ai, 1);
    } else if (a.type === 'audiodel') {
      a.items.slice().sort(function (x, y) { return x.i - y.i; }).forEach(function (it) { S.audios.splice(Math.min(it.i, S.audios.length), 0, it.n); });
    } else if (a.type === 'audiomove') {
      a.n.x = a.x0; a.n.y = a.y0;
    } else if (a.type === 'audiosize') {
      a.n.r = a.r0;
    } else if (a.type === 'strokesmove') {
      a.items.forEach(function (it) { translateStroke(it.s, -it.dx, -it.dy); });
      selAlive(); if (selSet.length) selUnion();
    } else if (a.type === 'addmany') {
      a.items.forEach(function (x) { var i5 = S.strokes.indexOf(x); if (i5 >= 0) S.strokes.splice(i5, 1); });
    } else if (a.type === 'groupdel') {
      a.items.slice().sort(function (x, y) { return x.i - y.i; }).forEach(function (it) {
        var arr = arrOf(it.k); arr.splice(Math.min(it.i, arr.length), 0, it.o);
      });
    } else if (a.type === 'groupadd') {
      a.items.forEach(function (it) { var arr = arrOf(it.k), ix = arr.indexOf(it.o); if (ix >= 0) arr.splice(ix, 1); });
    } else if (a.type === 'groupgeo') {
      a.items.forEach(function (it) { setGeo(it.k, it.o, it.before); });
    } else if (a.type === 'shapereplace') {
      var si0 = S.strokes.indexOf(a.n); if (si0 >= 0) S.strokes.splice(si0, 1, a.o);
    }
    if (PLAY_ID && !S.audios.some(function (x) { return x.id === PLAY_ID; })) stopPlay();
    rhist.push(a); syncBar(); redraw(); scheduleSave();
  }
  function redo() {
    var a = rhist.pop();
    if (!a) { toastFn('مفيش حاجة ترجع تاني.'); return; }
    if (a.type === 'add') {
      S.strokes.push(a.s);
    } else if (a.type === 'erase') {
      a.items.forEach(function (it) { var i = S.strokes.indexOf(it.s); if (i >= 0) S.strokes.splice(i, 1); });
    } else if (a.type === 'clear') {
      S.strokes = [];
    } else if (a.type === 'noteadd') {
      if (S.notes.indexOf(a.n) < 0) S.notes.push(a.n);
    } else if (a.type === 'notedel') {
      a.items.forEach(function (it) { var k2 = S.notes.indexOf(it.n); if (k2 >= 0) S.notes.splice(k2, 1); });
    } else if (a.type === 'noteedit') {
      a.n.text = a.after;
    } else if (a.type === 'notemove' || a.type === 'txtmove') {
      a.n.x = a.x1; a.n.y = a.y1;
      if (a.kids) a.kids.forEach(function (kd) { kd.n.x = kd.x1; kd.n.y = kd.y1; });
    } else if (a.type === 'noteresize') {
      a.n.w = a.w1; a.n.h = a.h1; a.n.x = a.x1; a.n.y = a.y1;
    } else if (a.type === 'notecolor') {
      a.n.c = a.after;
    } else if (a.type === 'imgadd') {
      if (S.imgs.indexOf(a.n) < 0) S.imgs.push(a.n);
    } else if (a.type === 'imgaddmany') {
      a.items.forEach(function (it) { if (S.imgs.indexOf(it) < 0) S.imgs.push(it); });
    } else if (a.type === 'imgdel') {
      a.items.forEach(function (it) { var k4 = S.imgs.indexOf(it.n); if (k4 >= 0) S.imgs.splice(k4, 1); });
    } else if (a.type === 'imgmove') {
      a.n.x = a.x1; a.n.y = a.y1;
    } else if (a.type === 'imgsize') {
      a.n.w = a.w1; a.n.h = a.h1; a.n.x = a.x1; a.n.y = a.y1;
    } else if (a.type === 'txtadd') {
      if (S.texts.indexOf(a.n) < 0) S.texts.push(a.n);
    } else if (a.type === 'txtdel') {
      a.items.forEach(function (it) { var k3 = S.texts.indexOf(it.n); if (k3 >= 0) S.texts.splice(k3, 1); });
    } else if (a.type === 'txtedit') {
      a.n.text = a.after;
    } else if (a.type === 'audioadd') {
      if (S.audios.indexOf(a.n) < 0) S.audios.push(a.n);
    } else if (a.type === 'audiodel') {
      a.items.forEach(function (it) { var ka = S.audios.indexOf(it.n); if (ka >= 0) S.audios.splice(ka, 1); });
    } else if (a.type === 'audiomove') {
      a.n.x = a.x1; a.n.y = a.y1;
    } else if (a.type === 'audiosize') {
      a.n.r = a.r1;
    } else if (a.type === 'strokesmove') {
      a.items.forEach(function (it) { translateStroke(it.s, it.dx, it.dy); });
      selAlive(); if (selSet.length) selUnion();
    } else if (a.type === 'addmany') {
      a.items.forEach(function (x) { if (S.strokes.indexOf(x) < 0) S.strokes.push(x); });
    } else if (a.type === 'groupdel') {
      a.items.forEach(function (it) { var arr = arrOf(it.k), ix = arr.indexOf(it.o); if (ix >= 0) arr.splice(ix, 1); });
    } else if (a.type === 'groupadd') {
      a.items.forEach(function (it) { var arr = arrOf(it.k); if (arr.indexOf(it.o) < 0) arr.push(it.o); });
    } else if (a.type === 'groupgeo') {
      a.items.forEach(function (it) { setGeo(it.k, it.o, it.after); });
    } else if (a.type === 'shapereplace') {
      var sj0 = S.strokes.indexOf(a.o); if (sj0 >= 0) S.strokes.splice(sj0, 1, a.n);
    }
    hist.push(a); syncBar(); redraw(); scheduleSave();
  }

  function clearPage() {
    if (!S.strokes.length) return;
    if (!confirm('هيتشال كل الخطوط اللي على الصفحة دي. الصور والملاحظات والنصوص والتسجيلات هتفضل زي ما هي. تمام؟')) return;
    pushAct({ type: 'clear', items: S.strokes.map(function (s) { return { s: s }; }) });
    S.strokes = []; syncBar(); redraw(); scheduleSave(); toastFn('اتمسحت.');
  }

  /* ---------------- pointer drawing ---------------- */
  function bindDraw() {
    var drawing = null, penSeen = 0, penDown = false, ptrs = {}, pinch = null, rc = null;
    var holdT = null, holdPt = null;
    // كل حاجة بترسم في فريم واحد: الحركة بتجمع النقط، والـrAF هو اللي بيرسم
    var redrawRaf = 0, inkRaf = 0;
    function queueRedraw() {
      if (redrawRaf) return;
      redrawRaf = requestAnimationFrame(function () { redrawRaf = 0; redraw(); });
    }
    function cancelRaf() {
      if (redrawRaf) { cancelAnimationFrame(redrawRaf); redrawRaf = 0; }
      if (inkRaf) { cancelAnimationFrame(inkRaf); inkRaf = 0; }
    }
    var mkCv = null, mkCtx = null;
    function mkInit() {
      if (!mkCv) { mkCv = document.createElement('canvas'); mkCtx = mkCv.getContext('2d'); }
      var d = DPR(), w = Math.round(viewW() * d), h = Math.round(viewH() * d);
      if (mkCv.width !== w || mkCv.height !== h) { mkCv.width = w; mkCv.height = h; }
      mkCtx.setTransform(1, 0, 0, 1, 0, 0);
      mkCtx.clearRect(0, 0, w, h);
    }
    // الماركر بيتجمع فوق كانفس لوحده وبعدين يتلزق مرة واحدة بشفافية،
    // عشان مايبقاش في نقط غامقة عند كل وصلة
    function mkBlit() {
      ctxL.setTransform(1, 0, 0, 1, 0, 0);
      ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
      ctxL.globalAlpha = 0.33;
      ctxL.globalCompositeOperation = 'multiply';
      ctxL.drawImage(mkCv, 0, 0);
      ctxL.globalAlpha = 1;
      ctxL.globalCompositeOperation = 'source-over';
    }
    function flushInk() {
      var d = drawing;
      if (!d || d.mode !== 'draw' || !ctxL) return;
      var st = d.s, v = S.rview, dn = d.drawn || 0, n = st.pts.length / 2;
      if (n <= dn) return;
      var dd = DPR();
      if (st.t === 'marker') {
        if (!d.mk) { d.mk = 1; mkInit(); }
        mkCtx.setTransform(dd, 0, 0, dd, 0, 0);
        drawTail(mkCtx, st, Math.max(0, dn - 1), v, true);
        mkBlit();
      } else if (st.t === 'pf') {
        // الخط ده بيتغيّر شكله كله مع كل نقطة، فبنمسح ونعيد رسمه بدل الديل
        ctxL.setTransform(1, 0, 0, 1, 0, 0);
        ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
        drawPF(ctxL, st, v);
      } else {
        ctxL.setTransform(dd, 0, 0, dd, 0, 0);
        drawTail(ctxL, st, Math.max(0, dn - 1), v, false);
      }
      d.drawn = n;
    }
    function queueInk() {
      if (inkRaf) return;
      inkRaf = requestAnimationFrame(function () { inkRaf = 0; flushInk(); });
    }
    // تحويل الخط لشكل: بيشتغل بس لو هي ماسكة إيدها ساكنة في آخر الخط
    var shapeT = null;
    var shapeHoldFires = 0, shapeHoldHits = 0;
    W.dbgHoldFires = function () { return { fires: shapeHoldFires, hits: shapeHoldHits }; };
    function disarmShapeHold() { if (shapeT) { clearTimeout(shapeT); shapeT = null; } }
    function armShapeHold() {
      if (!shapeRecOn()) return;
      disarmShapeHold();
      shapeT = setTimeout(function () {
        shapeT = null;
        shapeHoldFires++;
        if (!drawing || drawing.mode !== 'draw' || !drawing.s) return;
        if (tryShape(drawing.s)) shapeHoldHits++;
      }, 460);
    }
    function tryShape(st) {
      if (!st || !st.pts || st.pts.length < 24) return false;
      var r = recognizeShape(st.pts);
      if (!r) return false;
      var idx = S.strokes.indexOf(st);
      var item;
      if (r.kind === 'line') item = { t: 'line', c: st.c, th: st.th, pts: r.pts, z: st.z };
      else if (r.kind === 'rect') item = { t: 'rect', c: st.c, th: st.th, pts: r.pts, z: st.z };
      else if (r.kind === 'ellipse') item = { t: 'ellipse', c: st.c, th: st.th, pts: r.pts, z: st.z };
      else {
        var sp = [];
        for (var i = 0; i < r.pts.length / 2; i++) sp.push(1);
        item = { t: 'pen', c: st.c, th: st.th, pts: r.pts, sp: sp, z: st.z };
      }
      if (idx < 0) {
        // لسه بنرسم: الخط ما اتسجلش، فبنحط الشكل مكانه وبنقفل الرسم
        S.strokes.push(item);
        pushAct({ type: 'add', s: item });
      } else {
        S.strokes.splice(idx, 1, item);
        pushAct({ type: 'shapereplace', o: st, n: item });
      }
      drawing = null; S.drawing = false;
      if (ctxL) { ctxL.setTransform(1, 0, 0, 1, 0, 0); ctxL.clearRect(0, 0, liveCv.width, liveCv.height); }
      redraw(); scheduleSave();
      toastFn('اتحوّل لشكل — سهم التراجع ↶ بيرجّع الخط.');
      return true;
    }
    // while a finger is on the board the page behind it must never scroll
    var pageY0 = 0, scrollLocked = false;
    function stopTouchMove(ev) { if (ev.cancelable) ev.preventDefault(); }
    function lockPage() {
      if (scrollLocked) return;
      scrollLocked = true;
      pageY0 = window.pageYOffset || 0;
      document.addEventListener('touchmove', stopTouchMove, { passive: false });
    }
    function unlockPage() {
      if (!scrollLocked) return;
      scrollLocked = false;
      document.removeEventListener('touchmove', stopTouchMove);
      if ((window.pageYOffset || 0) !== pageY0) window.scrollTo(0, pageY0);
    }
    function beginHoldMove(n, p) {
      if (!n) return;
      if (drawing && (drawing.mode === 'draw' || drawing.mode === 'shape')) {
        if (ctxL) ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
        liveCv.style.opacity = '1';
      }
      selectedNote = n;
      drawing = { mode: 'notemove', n: n, dx: p[0] - n.x, dy: p[1] - n.y, x0: n.x, y0: n.y, moved: false, kind: 'note' };
      S.drawing = true;
      redraw();
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) {}
    }

    function rect() { if (!rc) rc = drawCv.getBoundingClientRect(); return rc; }
    function dropRect() { rc = null; }
    window.__wbDropRect = dropRect;
    window.addEventListener('resize', dropRect);
    window.addEventListener('resize', function () { fitPanel(); });
    window.addEventListener('orientationchange', function () { setTimeout(fitPanel, 120); });
    window.addEventListener('scroll', dropRect, true);

    function toRefPt(e) {
      var r = rect(), v = S.view;
      return [v.x + (e.clientX - r.left) / v.s, v.y + (e.clientY - r.top) / v.s];
    }

    drawCv.style.touchAction = 'none';
    drawCv.style.msTouchAction = 'none';

    drawCv.addEventListener('pointerdown', function (e) {
      if (S.kind === 'pdf' && !S.pdf) return;
      dropRect();
      lockPage();
      if (e.pointerType === 'pen') { penSeen = Date.now(); penDown = true; }
      lastPT = e.pointerType || 'mouse';
      hideTools();
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };

      // كف الإيد اللي بيلمس وقت الكتابة بالقلم مايعملش pinch ولا يلغي الخط
      if (e.pointerType === 'touch' && (Date.now() - penSeen < 2500 || penDown)) {
        delete ptrs[e.pointerId];
        return;
      }
      if (Object.keys(ptrs).length === 2) {
        if (drawing) {
          drawing = null; S.drawing = false;
          if (lasso) { lasso = null; }
          if (marq) { marq = null; }
          if (ctxL) { ctxL.setTransform(1, 0, 0, 1, 0, 0); ctxL.clearRect(0, 0, liveCv.width, liveCv.height); }
          liveCv.style.opacity = '1';
        }
        pinchStart(e);
        return;
      }
      if (Object.keys(ptrs).length > 2) return;

      if (e.pointerType === 'touch' && Date.now() - penSeen < 1500) return;

      try { drawCv.setPointerCapture(e.pointerId); } catch (x) {}

      if (PENDING_VOICE) {
        placeVoice(toRefPt(e));
        drawing = null; S.drawing = false;
        dropRect();
        return;
      }

      var pA = toRefPt(e);
      // شريط ✕/⋯ بيترسم على أي عنصر مختار، فلازم يبقى قابل للضغط بأي أداة.
      // ملفوف في try: أي غلط هنا مايقفلش باقي المعالجة (الأستيكة والقلم).
      try {
        var sqAny = selNow();
        if (sqAny) {
          var rrAny = rect(), sxAny = e.clientX - rrAny.left, syAny = e.clientY - rrAny.top;
          var HAny = noteHandles(sqAny.o, S.rview, sqAny.img);
          if (inBox(sxAny, syAny, HAny.del)) { delOne(sqAny); dropRect(); return; }
        }
      } catch (xDel) {}
      if (S.tool === 'select' || S.tool === 'lasso') {
        var rrSel = rect(), sxSel = e.clientX - rrSel.left, sySel = e.clientY - rrSel.top;
        if (selAlive()) {
          var BBs = selBadges(S.rview);
          if (inBox(sxSel, sySel, BBs.del)) { deleteSel(); dropRect(); return; }
          if (inBox(sxSel, sySel, BBs.copy)) { copySel(); dropRect(); return; }
          if (inBox(sxSel, sySel, BBs.x)) { selClear(); redraw(); dropRect(); return; }
          if (inBox(sxSel, sySel, BBs.lock)) { LOCK_AR = !LOCK_AR; redraw(); dropRect(); return; }
          var bs0 = selBox || selUnion(), spad = 12 / S.rview.s;
          var HS = selHandles(S.rview);
          var hid0 = handleAt(HS, sxSel, sySel);
          if (hid0) {
            var an0 = scaleAnchor(hid0, bs0);
            drawing = { mode: 'selscale', snap: selSnap(), moved: false, hid: hid0, a: an0,
                        bw: Math.max(1, bs0.x1 - bs0.x0), bh: Math.max(1, bs0.y1 - bs0.y0),
                        d0: Math.max(14, Math.hypot(pA[0] - an0.ax, pA[1] - an0.ay)) };
            S.drawing = true;
            return;
          }
          if (pA[0] >= bs0.x0 - spad && pA[0] <= bs0.x1 + spad && pA[1] >= bs0.y0 - spad && pA[1] <= bs0.y1 + spad) {
            drawing = { mode: 'selmove', ax: pA[0], ay: pA[1], moved: false, snap: selSnap() };
            S.drawing = true;
            return;
          }
        }
        if (SEL.length) selClear();
        if (S.tool === 'lasso') {
          lasso = { pts: [pA[0], pA[1]] };
          drawing = { mode: 'lasso' };
          S.drawing = true;
          redraw();
          return;
        }
        marq = { x0: pA[0], y0: pA[1], x1: pA[0], y1: pA[1] };
        drawing = { mode: 'marquee' };
        S.drawing = true;
        redraw();
        return;
      }
      if (selectedAudio && S.audios.indexOf(selectedAudio) >= 0) {
        var rrB = rect(), sbx = e.clientX - rrB.left, sby = e.clientY - rrB.top;
        var BB = audioBadges(selectedAudio, S.rview);
        if (inBox(sbx, sby, BB.play)) { togglePlay(selectedAudio); drawing = null; S.drawing = false; dropRect(); return; }
        if (inBox(sbx, sby, BB.del)) { deleteAudio(selectedAudio); drawing = null; S.drawing = false; dropRect(); return; }
        var HS = audioHandles(selectedAudio, S.rview);
        if (inBox(sbx, sby, HS.size)) {
          drawing = { mode: 'audiosize', n: selectedAudio, r0: selectedAudio.r || audioR(), cx: selectedAudio.x, cy: selectedAudio.y };
          S.drawing = true;
          return;
        }
      }
      var hitA0 = audioAt(pA[0], pA[1]);
      if (!hitA0 && selectedAudio) { selectedAudio = null; redraw(); }

      // شريط التحديد: زراير الحذف/التكبير شغالة في كل الأدوات (حتى الأستيكة)
      var selH = selNow();
      if (selH) {
        var rrH = rect(), sxh = e.clientX - rrH.left, syh = e.clientY - rrH.top;
        var HH = noteHandles(selH.o, S.rview, selH.img);
        if (inBox(sxh, syh, HH.del)) {
          if (selH.img) deleteImg(selH.o); else noteDelete(selH.o);
          drawing = null; S.drawing = false; dropRect(); return;
        }
        if (selH.img && HH.zin && inBox(sxh, syh, HH.zin)) { zoomImg(selH.o, 1.25); drawing = null; S.drawing = false; dropRect(); return; }
        if (selH.img && HH.zout && inBox(sxh, syh, HH.zout)) { zoomImg(selH.o, 0.8); drawing = null; S.drawing = false; dropRect(); return; }
        if (selH.img && HH.lock && inBox(sxh, syh, HH.lock)) { LOCK_AR = !LOCK_AR; redraw(); drawing = null; S.drawing = false; dropRect(); return; }
        if (selH.img && HH.handles) {
          var hidI = handleAt(HH.handles, sxh, syh);
          if (hidI) {
            var bxI = selH.o.x, byI = selH.o.y;
            var bwI = Math.max(1, selH.o.w), bhI = Math.max(1, selH.o.h || 400);
            var anI = scaleAnchor(hidI, { x0: bxI, y0: byI, x1: bxI + bwI, y1: byI + bhI });
            drawing = { mode: 'imgscale', n: selH.o, g: geoOf('i', selH.o), moved: false, hid: hidI, a: anI,
                        bw: bwI, bh: bhI, d0: Math.max(14, Math.hypot(toRefPt(e)[0] - anI.ax, toRefPt(e)[1] - anI.ay)) };
            S.drawing = true;
            return;
          }
        }
        // الأستيكة بتمسح شخبطة بس: مش بتحرك ومش بتكبّر
        if (S.tool === 'eraser') selH = null;
      }
      if (selH) {
        var rcx = HH.res ? HH.res.x + HH.res.w / 2 : -999, rcy = HH.res ? HH.res.y + HH.res.h / 2 : -999;
        if (HH.res && Math.hypot(sxh - rcx, syh - rcy) <= HH.res.w / 2 + 5) {
          drawing = { mode: 'noteresize', n: selH.o, img: selH.img, w0: selH.o.w, h0: selH.o.h, x0: selH.o.x, y0: selH.o.y, sx: sxh, sy: syh, moved: false };
          S.drawing = true;
          return;
        }
        if (sxh >= HH.grab.x - 5 && sxh <= HH.grab.x + HH.grab.w + 5 && syh >= HH.grab.y - 5 && syh <= HH.grab.y + HH.grab.h + 5) {
          var pgH = toRefPt(e);
          drawing = { mode: 'notemove', n: selH.o, dx: pgH[0] - selH.o.x, dy: pgH[1] - selH.o.y, x0: selH.o.x, y0: selH.o.y, moved: false, kind: selH.img ? 'img' : 'note' };
          S.drawing = true;
          return;
        }
      }

      if (S.tool === 'eraser') {
        // الشخبطة بتتمسح بالسحب. دوسة واحدة (من غير سحب) بتمسح النص أو الملاحظة اللي تحتها
        drawing = { mode: 'erase', x0: e.clientX, y0: e.clientY, moved: false };
        S.drawing = true; eraseAt(e); return;
      }
      var p = toRefPt(e);
      if (hitA0) {
        selectedNote = null; selectedImg = null;
        // the first tap picks the recording. once it is picked, a drag moves it
        // and a tap on it plays, so dragging never needs a second gesture
        var wasSel = selectedAudio === hitA0;
        selectedAudio = hitA0;
        drawing = { mode: 'audiomove', n: hitA0, dx: p[0] - hitA0.x, dy: p[1] - hitA0.y, x0: hitA0.x, y0: hitA0.y, moved: false, tapPlay: wasSel };
        S.drawing = true;
        redraw();
        return;
      }
      if (S.tool === 'text') {
        var hitT = textAt(p[0], p[1]);
        if (!hitT) {
          var hitNT = noteAt(p[0], p[1]);
          if (hitNT) {
            selectedNote = hitNT;
            drawing = { mode: 'notemove', n: hitNT, dx: p[0] - hitNT.x, dy: p[1] - hitNT.y, x0: hitNT.x, y0: hitNT.y, moved: false, kind: 'note', openOnTap: false };
            S.drawing = true;
            return;
          }
        }
        if (hitT) {
          drawing = { mode: 'notemove', n: hitT, dx: p[0] - hitT.x, dy: p[1] - hitT.y, x0: hitT.x, y0: hitT.y, moved: false, kind: 'text', openOnTap: true, quiet: true };
          S.drawing = true;
          return;
        }
        var tx0 = { id: 't' + Date.now().toString(36), x: p[0], y: p[1], w: 560 * noteUnit(), text: '', size: 40, c: S.color === '#1d1d1f' ? '#1d1d1f' : S.color, z: zNext() };
        S.texts.push(tx0);
        pushAct({ type: 'txtadd', n: tx0 });
        syncBar(); redraw(); scheduleSave();
        if (dropPicked()) redraw();
        openNoteEditor(tx0, true, 'text');
        return;
      }
      if (S.tool === 'note') {
        var hitI = imgAt(p[0], p[1]);
        if (hitI) {
          // الصورة بتتحدد بس. مش بتتحرك باللمس — التحرير من ⋯
          // دوسة تانية على نفس الصورة بتشيل الإطار عشان تقدر تشيله من غير ما تلمس حاجة
          var wasPicked = (selectedImg === hitI);
          selectedImg = wasPicked ? null : hitI;
          selectedNote = null;
          drawing = null; S.drawing = false;
          redraw();
          return;
        }
        var hitN = noteAt(p[0], p[1]);
        if (hitN) {
          var rrN0 = rect(), sxN0 = e.clientX - rrN0.left, syN0 = e.clientY - rrN0.top;
          var onWords = inNoteText(hitN, sxN0, syN0, S.rview);
          if (!onWords) { selectedNote = hitN; redraw(); }
          drawing = { mode: 'notemove', n: hitN, dx: p[0] - hitN.x, dy: p[1] - hitN.y, x0: hitN.x, y0: hitN.y, moved: false, kind: 'note', openOnTap: onWords, quiet: onWords, kids: textsOnNote(hitN) };
          S.drawing = true;
          return;
        }
        // a new note is only made when the finger lifts without moving and
        // without a second finger arriving (that one is a pinch)
        if (dropPicked()) redraw();
        drawing = { mode: 'notetap', wx: p[0], wy: p[1], moved: false };
        S.drawing = true;
        return;
      }
      if (SHAPES[S.tool]) {
        if (dropPicked()) redraw();
        var s0 = { t: S.tool, c: S.color, th: S.thick, pts: [p[0], p[1], p[0], p[1]], z: zNext() };
        drawing = { mode: 'shape', s: s0 };
        S.drawing = true;
        liveCv.style.opacity = '1';
        ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
        drawShapeStroke(ctxL, s0, S.rview);
        return;
      }
      if (dropPicked()) redraw();
      var s = { t: (S.tool === 'pen' && PF_PEN) ? 'pf' : S.tool, c: S.color, th: S.thick, pts: [p[0], p[1]], sp: [1], z: zNext() };
      drawing = { mode: 'draw', s: s, n: 1, drawn: 1 };
      S.drawing = true;
      armShapeHold();
      liveCv.style.opacity = '1';
      ctxL.setTransform(1, 0, 0, 1, 0, 0);
      ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
      if (s.t === 'marker') {
        // الماركر: نقطة واحدة على كانفس الماركر ثم لزقة بشفافية
        drawing.mk = 1; mkInit();
        var dd0 = DPR();
        mkCtx.setTransform(dd0, 0, 0, dd0, 0, 0);
        mkCtx.fillStyle = s.c;
        mkCtx.beginPath();
        mkCtx.arc((s.pts[0] - S.rview.x) * S.rview.s, (s.pts[1] - S.rview.y) * S.rview.s, Math.max(1, strokeW(s) * S.rview.s / 2), 0, 6.2832);
        mkCtx.fill();
        mkBlit();
      } else {
        ctxL.setTransform(DPR(), 0, 0, DPR(), 0, 0);
        drawStroke(ctxL, s, S.rview);   // a single tap leaves a dot right away
      }
    });

    drawCv.addEventListener('pointermove', function (e) {
      if (holdT && holdPt && Math.hypot(e.clientX - holdPt.x, e.clientY - holdPt.y) > 9) { clearTimeout(holdT); holdT = null; }
      if (!drawing) return;
      if (e.pointerType === 'pen') penSeen = Date.now();
      if (drawing.mode === 'erase') {
        if (Math.hypot(e.clientX - drawing.x0, e.clientY - drawing.y0) > 6) drawing.moved = true;
        eraseAt(e); return;
      }
      if (drawing.mode === 'marquee') {
        var pmq = toRefPt(e);
        marq.x1 = pmq[0]; marq.y1 = pmq[1];
        queueRedraw();
        return;
      }
      if (drawing.mode === 'lasso') {
        var pls = toRefPt(e), lp = lasso.pts, ln = lp.length;
        if (Math.hypot(pls[0] - lp[ln - 2], pls[1] - lp[ln - 1]) * S.rview.s > 2.5) {
          lp.push(pls[0], pls[1]);
          queueRedraw();
        }
        return;
      }
      if (drawing.mode === 'selmove') {
        var psm = toRefPt(e);
        var dxm = psm[0] - drawing.ax, dym = psm[1] - drawing.ay;
        if (Math.abs(dxm) * S.rview.s > 2 || Math.abs(dym) * S.rview.s > 2) drawing.moved = true;
        selMoveFrom(drawing.snap, dxm, dym);
        queueRedraw();
        return;
      }
      if (drawing.mode === 'selscale') {
        var psc = toRefPt(e);
        var fsc = scaleFactor(drawing.a, psc, drawing.bw, drawing.bh, drawing.d0);
        if (Math.abs(fsc.kx - 1) > 0.02 || Math.abs(fsc.ky - 1) > 0.02) drawing.moved = true;
        drawing.kx = fsc.kx; drawing.ky = fsc.ky;
        selScaleFrom(drawing.snap, fsc.kx, fsc.ky, drawing.a.ax, drawing.a.ay);
        queueRedraw();
        return;
      }
      if (drawing.mode === 'imgscale') {
        var pim = toRefPt(e);
        var fim = scaleFactor(drawing.a, pim, drawing.bw, drawing.bh, drawing.d0);
        if (Math.abs(fim.kx - 1) > 0.02 || Math.abs(fim.ky - 1) > 0.02) drawing.moved = true;
        scaleGeo('i', drawing.n, drawing.g, fim.kx, fim.ky, drawing.a.ax, drawing.a.ay);
        redraw();
        return;
      }
      if (drawing.mode === 'notetap') {
        var rrT = rect(), kkT = S.rview.s;
        var wxT = S.rview.x + (e.clientX - rrT.left) / kkT;
        var wyT = S.rview.y + (e.clientY - rrT.top) / kkT;
        if (Math.hypot(wxT - drawing.wx, wyT - drawing.wy) * kkT > 6) drawing.moved = true;
        return;
      }
      if (drawing.mode === 'noteresize') {
        var rz = drawing, rr3 = rect(), kk3 = S.rview.s;
        var dw = (e.clientX - rr3.left - rz.sx) / kk3, dh = (e.clientY - rr3.top - rz.sy) / kk3;
        if (rz.img) {
          var ratio = rz.n.ratio || (rz.w0 / rz.h0);
          var iw3 = Math.max(90 * noteUnit(), Math.min(2600 * noteUnit(), rz.w0 + dw));
          rz.n.w = iw3; rz.n.h = iw3 / ratio;
        } else {
          rz.n.w = Math.max(60 * noteUnit(), Math.min(900 * noteUnit(), rz.w0 + dw));
          rz.n.h = Math.max(45 * noteUnit(), Math.min(700 * noteUnit(), rz.h0 + dh));
        }
        if (Math.abs(rz.n.w - rz.w0) > 2 || Math.abs(rz.n.h - rz.h0) > 2) rz.moved = true;
        redraw();
        return;
      }
      if (drawing.mode === 'audiosize') {
        var az = drawing, rrA3 = rect(), kkA2 = S.rview.s;
        var awx = S.rview.x + (e.clientX - rrA3.left) / kkA2, awy = S.rview.y + (e.clientY - rrA3.top) / kkA2;
        az.n.r = Math.max(28, Math.min(190, Math.hypot(awx - az.cx, awy - az.cy) / 1.5));
        redraw();
        return;
      }
      if (drawing.mode === 'audiomove') {
        var av = drawing, rrA2 = rect(), kkA = S.rview.s;
        var nax = S.rview.x + (e.clientX - rrA2.left) / kkA - av.dx;
        var nay = S.rview.y + (e.clientY - rrA2.top) / kkA - av.dy;
        if (Math.abs(nax - av.x0) > 3 || Math.abs(nay - av.y0) > 3) av.moved = true;
        av.n.x = nax; av.n.y = nay;
        redraw();
        return;
      }
      if (drawing.mode === 'notemove') {
        var mv = drawing, rr2 = rect(), kk2 = S.rview.s;
        var nx2 = S.rview.x + (e.clientX - rr2.left) / kk2 - mv.dx;
        var ny2 = S.rview.y + (e.clientY - rr2.top) / kk2 - mv.dy;
        if (Math.abs(nx2 - mv.x0) > 3 || Math.abs(ny2 - mv.y0) > 3) {
          mv.moved = true;
          if (mv.quiet) { mv.quiet = false; selectedNote = mv.n; }
        }
        mv.n.x = nx2; mv.n.y = ny2;
        if (mv.kids && mv.kids.length) {
          var ddx = mv.n.x - mv.x0, ddy = mv.n.y - mv.y0;
          for (var ki = 0; ki < mv.kids.length; ki++) { mv.kids[ki].n.x = mv.kids[ki].x0 + ddx; mv.kids[ki].n.y = mv.kids[ki].y0 + ddy; }
        }
        redraw();
        return;
      }
      if (drawing.mode === 'shape') {
        var sh = drawing.s, kk = S.rview.s, rr0 = rect();
        sh.pts[2] = S.rview.x + (e.clientX - rr0.left) / kk;
        sh.pts[3] = S.rview.y + (e.clientY - rr0.top) / kk;
        ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
        drawShapeStroke(ctxL, sh, S.rview);
        return;
      }
      var s = drawing.s, k = S.rview.s;
      var evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || null;
      if (!evs || !evs.length) evs = [e];
      // مقاس الكانفس مابيتغيّرش وسط الخط: بنقيسه مرة واحدة بدل ما نعمله layout مع كل حركة
      var r = drawing.rect || (drawing.rect = rect());
      for (var i = 0; i < evs.length; i++) {
        var x = S.rview.x + (evs[i].clientX - r.left) / k;
        var y = S.rview.y + (evs[i].clientY - r.top) / k;
        var lastN = s.pts.length;
        var dd = Math.hypot(x - s.pts[lastN - 2], y - s.pts[lastN - 1]);
        var pr = evs[i].pressure;
        if (!(typeof pr === 'number' && pr > 0 && pr < 1)) pr = 0.5;
        var f = 1;
        if (s.t === 'brush') {
          // width follows how fast the finger is moving: slow presses swell,
          // quick sweeps thin out. speed is smoothed so the edge is a curve,
          // not a staircase of single-event jumps
          var ts = evs[i].timeStamp || 0;
          var dt = (drawing.ts && ts) ? Math.max(1, ts - drawing.ts) : 16;
          if (ts) drawing.ts = ts;
          var vpx = dd / dt;
          drawing.sv = (drawing.sv == null) ? vpx : (drawing.sv * 0.70 + vpx * 0.30);
          f = Math.max(0.30, Math.min(1.90, 1.90 * Math.pow(1 + drawing.sv * 4.0, -0.60))) * (0.62 + pr * 0.76);
        }
        else if (s.t === 'ink') f = Math.max(0.94, Math.min(1.06, 1.03 - dd * 0.004)) * (0.98 + pr * 0.05);
        else if (s.t === 'pf') f = (pr > 0 && pr < 1) ? pr : 0.5;
        s.sp.push(f);
        s.pts.push(x, y);
      }
      drawing.n = s.pts.length / 2;
      queueInk();   // الفريم بيرسم الديل الجديد بس
      armShapeHold();
    });

    function endPointer(e) {
      disarmShapeHold();
      if (holdT) { clearTimeout(holdT); holdT = null; }
      if (inkRaf) { cancelAnimationFrame(inkRaf); inkRaf = 0; }
      if (redrawRaf) { cancelAnimationFrame(redrawRaf); redrawRaf = 0; }
      unlockPage();
      delete ptrs[e.pointerId];
      if (e.pointerType === 'pen') penDown = false;
      if (pinch && Object.keys(ptrs).length < 2) { commitPinch(); pinch = null; }
      S.drawing = false;
      if (!drawing) return;
      if (drawing.mode === 'erase') {
        drawing = null;
        // مسحة ساكنة = مسح خط تحتها بس، ومش بتلمس أي عنصر
        eraseAt(e);
        return;
      }
      if (drawing.mode === 'notetap') {
        var tapd = drawing;
        drawing = null; dropRect();
        if (!tapd.moved) {
          var sz0 = noteSize();
          var nn0 = { id: 'n' + Date.now().toString(36), x: tapd.wx, y: tapd.wy, w: sz0.w, h: sz0.h, text: '', c: '#ffe9a8', z: zNext() };
          S.notes.push(nn0);
          selectedNote = nn0;
          pushAct({ type: 'noteadd', n: nn0 });
          syncBar(); redraw(); scheduleSave();
          openNoteEditor(nn0, true);
        }
        return;
      }
      if (drawing.mode === 'marquee') {
        var mq = marq; marq = null; drawing = null; dropRect();
        if (mq) {
          var mx0 = Math.min(mq.x0, mq.x1), mx1 = Math.max(mq.x0, mq.x1);
          var my0 = Math.min(mq.y0, mq.y1), my1 = Math.max(mq.y0, mq.y1);
          if ((mx1 - mx0) * S.rview.s > 8 && (my1 - my0) * S.rview.s > 8) {
            SEL = boxPick(mx0, my0, mx1, my1);
            if (SEL.length) selUnion(); else { SEL = []; selSet = []; selBox = null; }
          } else {
            // دوسة واحدة من غير سحب: بنحدد العنصر اللي تحت الصباع على طول
            var cxT = (mx0 + mx1) / 2, cyT = (my0 + my1) / 2, cand = [];
            var tAt = textAt(cxT, cyT); if (tAt) cand.push({ k: 't', o: tAt, z: tAt.z || 0 });
            var nAt = noteAt(cxT, cyT); if (nAt) cand.push({ k: 'n', o: nAt, z: nAt.z || 0 });
            var iAt = imgAt(cxT, cyT); if (iAt) cand.push({ k: 'i', o: iAt, z: iAt.z || 0 });
            var aAt = audioAt(cxT, cyT); if (aAt) cand.push({ k: 'a', o: aAt, z: aAt.z || 0 });
            cand.sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
            SEL = cand.length ? [{ k: cand[0].k, o: cand[0].o }] : [];
            if (SEL.length) selUnion(); else { SEL = []; selSet = []; selBox = null; }
          }
          redraw();
        }
        return;
      }
      if (drawing.mode === 'imgscale') {
        var isz = drawing; drawing = null; dropRect();
        if (isz.moved) {
          pushAct({ type: 'imgsize', n: isz.n, w0: isz.g.w, h0: isz.g.h, x0: isz.g.x, y0: isz.g.y,
                    w1: isz.n.w, h1: isz.n.h, x1: isz.n.x, y1: isz.n.y });
          scheduleSave();
        }
        redraw();
        return;
      }
      if (drawing.mode === 'selmove' || drawing.mode === 'selscale') {
        var smv = drawing; drawing = null; dropRect();
        if (smv.moved && smv.snap.length) {
          pushAct({ type: 'groupgeo', items: smv.snap.map(function (it) { return { k: it.k, o: it.o, before: it.g, after: geoOf(it.k, it.o) }; }) });
          scheduleSave();
        }
        redraw();
        return;
      }
      if (drawing.mode === 'lasso') {
        var lz = lasso; lasso = null; drawing = null; dropRect();
        if (lz && lz.pts.length >= 6) {
          var picked = lassoPick(lz.pts);
          SEL = [];
          picked.forEach(function (it) { selAdd(it.k, it.o); });
          if (SEL.length) {
            selUnion();
            toastFn('اتحدد ' + AR(SEL.length) + ' عنصر — اسحبي تنقلّيهم، والمقابض بتكبّر، والحدود بتفتل.');
          } else toastFn('مفيش حاجة جوه الخط. جرّبي تحوطيها تاني.');
        }
        syncBar(); redraw();
        return;
      }
      if (drawing.mode === 'audiosize') {
        var az2 = drawing;
        drawing = null; dropRect();
        if (Math.abs(az2.n.r - az2.r0) > 0.5) pushAct({ type: 'audiosize', n: az2.n, r0: az2.r0, r1: az2.n.r });
        scheduleSave();
        return;
      }
      if (drawing.mode === 'audiomove') {
        var av2 = drawing;
        drawing = null; dropRect();
        if (av2.moved) { pushAct({ type: 'audiomove', n: av2.n, x0: av2.x0, y0: av2.y0, x1: av2.n.x, y1: av2.n.y }); scheduleSave(); }
        else if (av2.tapPlay) togglePlay(av2.n);
        return;
      }
      if (drawing.mode === 'noteresize') {
        var rz2 = drawing;
        if (rz2.moved) pushAct({ type: rz2.img ? 'imgsize' : 'noteresize', n: rz2.n, w0: rz2.w0, h0: rz2.h0, x0: rz2.x0, y0: rz2.y0, w1: rz2.n.w, h1: rz2.n.h, x1: rz2.n.x, y1: rz2.n.y });
        scheduleSave();
        drawing = null; dropRect();
        return;
      }
      if (drawing.mode === 'notemove') {
        var mv2 = drawing;
        if (mv2.moved) {
          var mdx = mv2.n.x - mv2.x0, mdy = mv2.n.y - mv2.y0;
          var kk3 = (mv2.kids || []).map(function (kd) { return { n: kd.n, x0: kd.x0, y0: kd.y0, x1: kd.x0 + mdx, y1: kd.y0 + mdy }; });
          pushAct({ type: mv2.kind === 'text' ? 'txtmove' : (mv2.kind === 'img' ? 'imgmove' : 'notemove'), n: mv2.n, x0: mv2.x0, y0: mv2.y0, x1: mv2.n.x, y1: mv2.n.y, kids: kk3.length ? kk3 : null });
          scheduleSave();
        } else if (mv2.openOnTap) {
          openNoteEditor(mv2.n, false, mv2.kind === 'text' ? 'text' : 'note');
        }
        drawing = null; dropRect();
        return;
      }
      if (drawing.mode === 'shape') {
        var sh2 = drawing.s;
        if (ctxL) ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
        liveCv.style.opacity = '1';
        var dxs = sh2.pts[2] - sh2.pts[0], dys = sh2.pts[3] - sh2.pts[1];
        var dist = Math.hypot(dxs, dys) * S.rview.s;
        if (dist < 6) {
          if (sh2.t === 'rect' || sh2.t === 'ellipse') {
            var hw = 100, hh = 70;
            sh2.pts = [sh2.pts[0] - hw, sh2.pts[1] - hh, sh2.pts[0] + hw, sh2.pts[1] + hh];
          } else { sh2 = null; }
        }
        if (sh2) { S.strokes.push(sh2); sh2.bb = null; bboxOf(sh2); pushAct({ type: 'add', s: sh2 }); syncBar(); drawStroke(ctxI, sh2, S.rview); scheduleSave(); }
        drawing = null;
        dropRect();
        return;
      }
      if (drawing.mode === 'draw') {
        var s = drawing.s;
        if (s.pts.length >= 2) {
          // نهاية الخط: بنمسح بس المنطقة اللي اتخطّت وبنسقط فيها الخط على كانفس
          // الحبر مقصوص على نفس المنطقة، بدل ما نمسح ونرسم الكانفس كله من جديد
          var bbS = bboxOf(s);
          var dd2 = DPR(), vv2 = S.rview;
          // منطقة الخط بـCSS بكسل: كانفس الحبر شغال بترانسفورم DPR، فالقص لازم
          // يكون في نفس الفضاء اللي drawStroke بيرسم بيه، وإلا الخط بيتقص بره الشاشة
          var cX = (bbS[0] - vv2.x) * vv2.s - 10, cY = (bbS[1] - vv2.y) * vv2.s - 10;
          var cW = (bbS[2] - bbS[0]) * vv2.s + 20, cH = (bbS[3] - bbS[1]) * vv2.s + 20;
          if (ctxL) {
            // الطبقة الحية شغالة بترانسفورم الهوية، فالمسح بيكسل جهاز
            ctxL.setTransform(1, 0, 0, 1, 0, 0);
            // خط perfect-freehand بيتعاد رسمه كله على الطبقة الحية، فمسح منطقته
            // بيسيب بقايا من المضلّع (بتطلع كخطين متوازيين) — فبنمسح الطبقة كلها
            if (s.t === 'pf') ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
            else ctxL.clearRect(Math.floor(cX * dd2), Math.floor(cY * dd2), Math.ceil(cW * dd2), Math.ceil(cH * dd2));
          }
          liveCv.style.opacity = '1';
          S.strokes.push(s); s.bb = bbS;
          pushAct({ type: 'add', s: s }); syncBar();
          // نفس ترانسفورم redraw بالظبط قبل القص
          ctxI.setTransform(dd2, 0, 0, dd2, 0, 0);
          ctxI.save();
          try { ctxI.beginPath(); ctxI.rect(cX, cY, cW, cH); ctxI.clip(); } catch (e2) {}
          drawStroke(ctxI, s, S.rview);
          ctxI.restore();
          scheduleSave();
        } else if (ctxL) {
          ctxL.clearRect(0, 0, liveCv.width, liveCv.height);
          liveCv.style.opacity = '1';
        }
      } else { scheduleSave(); }
      drawing = null;
      dropRect();
    }
    drawCv.addEventListener('pointerup', endPointer);
    drawCv.addEventListener('pointercancel', endPointer);
    // a touch drag keeps running even when the finger leaves the canvas bounds,
    // otherwise the page takes over the rest of the gesture

    var pts = {};
    var rafId = 0;
    function track(e) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; }
    drawCv.addEventListener('pointerdown', track, true);
    function flushPan() {
      if (rafId) return;
      rafId = requestAnimationFrame(function () { rafId = 0; applyView(); zoomLabel(); });
    }
    function pinchStart(e) {
      if (holdT) { clearTimeout(holdT); holdT = null; }
      // إصبعين = زووم السبورة. لو كان فيه مسح شغال بإصبع واحد نقفله، عشان الزووم ما يمسحش حاجة
      if (drawing && (drawing.mode === 'erase' || drawing.mode === 'draw')) { drawing = null; S.drawing = false; if (ctxL) { ctxL.setTransform(1, 0, 0, 1, 0, 0); ctxL.clearRect(0, 0, liveCv.width, liveCv.height); } }
      var sr = stage.getBoundingClientRect();
      var v0 = { x: S.view.x, y: S.view.y, s: S.view.s };
      pinch = { left: sr.left, top: sr.top, fs: fitScale(), v0: v0, d0: 0, w0: null };
      var pids = Object.keys(ptrs);
      if (pids.length !== 2) return;
      var pa = ptrs[pids[0]], pb = ptrs[pids[1]];
      if (!pa || !pb || typeof pa.x !== 'number' || typeof pb.x !== 'number') return;
      pinch.d0 = Math.hypot(pa.x - pb.x, pa.y - pb.y);
      var mid0x = (pa.x + pb.x) / 2, mid0y = (pa.y + pb.y) / 2;
      // النقطة اللي تحت صوابعها دلوقتي هي اللي تفضل تحتهم بعد الزووم
      pinch.w0 = { x: v0.x + (mid0x - sr.left) / v0.s, y: v0.y + (mid0y - sr.top) / v0.s };
      // إصبعين جوه نفس الملاحظة/الصورة = تكبيرها، بس لما أداة الملاحظة أو التحديد شغالة.
      // مع القلم إصبعين معناهم زووم السبورة، مش تكبير ملاحظة تحت الصوابع
      // الصورة بتتكبر وتتصغر بأزرار الشريط بس — الزووم بإصبعين للسبورة دايماً
      if (!(S.tool === 'note' || S.tool === 'select') || !S.notes.length) return;
      var wax = v0.x + (pa.x - sr.left) / v0.s, way = v0.y + (pa.y - sr.top) / v0.s;
      var wbx = v0.x + (pb.x - sr.left) / v0.s, wby = v0.y + (pb.y - sr.top) / v0.s;
      var ia = imgAt(wax, way), ib = imgAt(wbx, wby);
      if (ia && ia === ib) {
        var cxw2 = (wax + wbx) / 2, cyw2 = (way + wby) / 2;
        pinch.img = ia;
        pinch.n0 = { w: ia.w, h: ia.h, x: ia.x, y: ia.y };
        pinch.d0 = Math.hypot(pa.x - pb.x, pa.y - pb.y);
        pinch.ax = cxw2; pinch.ay = cyw2;
        pinch.rx = (cxw2 - ia.x) / ia.w; pinch.ry = (cyw2 - ia.y) / ia.h;
        selectedImg = ia; selectedNote = null;
        return;
      }
      var na = noteAt(wax, way), nb = noteAt(wbx, wby);
      if (na && na === nb) {
        var cxw = (wax + wbx) / 2, cyw = (way + wby) / 2;
        pinch.note = na;
        pinch.n0 = { w: na.w, h: na.h, x: na.x, y: na.y };
        pinch.d0 = Math.hypot(pa.x - pb.x, pa.y - pb.y);
        pinch.ax = cxw; pinch.ay = cyw;
        pinch.rx = (cxw - na.x) / na.w; pinch.ry = (cyw - na.y) / na.h;
        selectedNote = na;
      }
    }
    drawCv.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId].x = e.clientX; pts[e.pointerId].y = e.clientY;
      if (!pinch) return;
      var ids = Object.keys(pts);
      if (ids.length !== 2) return;
      var a = pts[ids[0]], b = pts[ids[1]];
      var nd = Math.hypot(a.x - b.x, a.y - b.y);
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (pinch.img) {
        if (pinch.d0 > 8) {
          var iz = pinch.img, kkI = nd / pinch.d0;
          var ratioI = iz.ratio || (pinch.n0.w / pinch.n0.h);
          var iw2 = Math.max(90 * noteUnit(), Math.min(2600 * noteUnit(), pinch.n0.w * kkI));
          iz.w = iw2; iz.h = iw2 / ratioI;
          iz.x = pinch.ax - pinch.rx * iz.w;
          iz.y = pinch.ay - pinch.ry * iz.h;
          queueRedraw();
        }
        return;
      }
      if (pinch.note) {
        if (pinch.d0 > 8) {
          var nz = pinch.note;
          var kk = nd / pinch.d0;
          var nw2 = Math.max(60 * noteUnit(), Math.min(900 * noteUnit(), pinch.n0.w * kk));
          var nh2 = Math.max(45 * noteUnit(), Math.min(700 * noteUnit(), pinch.n0.h * kk));
          nz.w = nw2; nz.h = nh2;
          nz.x = pinch.ax - pinch.rx * nw2;
          nz.y = pinch.ay - pinch.ry * nh2;
          queueRedraw();
        }
        return;
      }
      if (!pinch.w0 || !pinch.d0) return;
      var ns = pinch.v0.s;
      if (pinch.d0 > 12) ns = pinch.v0.s * (nd / pinch.d0);
      ns = Math.max(pinch.fs * ZOOM_MIN, Math.min(pinch.fs * ZOOM_MAX, ns));
      // نفس النقطة العالمية تفضل تحت نص المسافة بين الصوابع: الزووم والتحريك في خطوة واحدة
      S.view = { x: pinch.w0.x - (mx - pinch.left) / ns, y: pinch.w0.y - (my - pinch.top) / ns, s: ns };
      flushPan();
    }, true);
    function commitPinch() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (pinch && pinch.img) {
        var pi2 = pinch.img, po2 = pinch.n0;
        if (Math.abs(pi2.w - po2.w) > 1 || Math.abs(pi2.h - po2.h) > 1) {
          pushAct({ type: 'imgsize', n: pi2, w0: po2.w, h0: po2.h, x0: po2.x, y0: po2.y, w1: pi2.w, h1: pi2.h, x1: pi2.x, y1: pi2.y });
          scheduleSave();
        }
        dropRect();
        return;
      }
      if (pinch && pinch.note) {
        var pn = pinch.note, o0 = pinch.n0;
        if (Math.abs(pn.w - o0.w) > 1 || Math.abs(pn.h - o0.h) > 1) {
          pushAct({ type: 'noteresize', n: pn, w0: o0.w, h0: o0.h, x0: o0.x, y0: o0.y, w1: pn.w, h1: pn.h, x1: pn.x, y1: pn.y });
          scheduleSave();
        }
        dropRect();
        return;
      }
      dropRect();
      // إعادة الرسم مرة واحدة بعد ما الصوابع تشيل، مش في كل حركة
      requestAnimationFrame(function () { paint(); zoomLabel(); });
      if (S.kind === 'pdf' && S.pdf) scheduleHiRes();
    }
    drawCv.addEventListener('pointerup', function (e) { delete pts[e.pointerId]; }, true);
    drawCv.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; }, true);

    // على الكمبيوتر: Ctrl + عجلة الماوس بتزوّم حوالين المؤشر نفسه
    drawCv.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      var r = rect(), v = S.view, fs = fitScale();
      var f = e.deltaY < 0 ? 1.12 : 0.9;
      var ns = Math.max(fs * ZOOM_MIN, Math.min(fs * ZOOM_MAX, v.s * f));
      var px = e.clientX - r.left, py = e.clientY - r.top;
      var wx = v.x + px / v.s, wy = v.y + py / v.s;
      setView({ x: wx - px / ns, y: wy - py / ns, s: ns }, false);
    }, { passive: false });
  }

  function shapeHit(s, x, y, rad) {
    var p = s.pts, x0 = p[0], y0 = p[1], x1 = p[2], y1 = p[3];
    var pts = [];
    if (s.t === 'line' || s.t === 'arrow') {
      pts = [[x0, y0], [x1, y1]];
    } else if (s.t === 'rect') {
      pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
    } else {
      for (var a = 0; a <= 24; a++) {
        var t = a / 24 * Math.PI * 2;
        pts.push([(x0 + x1) / 2 + Math.cos(t) * (x1 - x0) / 2, (y0 + y1) / 2 + Math.sin(t) * (y1 - y0) / 2]);
      }
    }
    for (var i = 0; i < pts.length; i++) {
      if (Math.abs(pts[i][0] - x) < rad && Math.abs(pts[i][1] - y) < rad) return true;
      if (i && segDist(pts[i - 1], pts[i], x, y) < rad) return true;
    }
    return false;
  }
  function segDist(a, b, x, y) {
    var vx = b[0] - a[0], vy = b[1] - a[1];
    var L = vx * vx + vy * vy;
    var t = L ? ((x - a[0]) * vx + (y - a[1]) * vy) / L : 0;
    t = Math.max(0, Math.min(1, t));
    var dx = a[0] + t * vx - x, dy = a[1] + t * vy - y;
    return Math.hypot(dx, dy);
  }

  // the eraser takes the topmost ink it touches and nothing else: a picture or
  // a note under the ink survives, and only goes when the eraser lands on it
  // with no ink on top. Paper and pictures are only removed on the first touch
  // of a gesture, so dragging over them while rubbing out ink is safe.
  // الأستيكة بتمسح الخطوط بس. مش مسموح لها تلمس صورة ولا ملاحظة ولا نص ولا تسجيل
  // في أي حالة — حتى لو كانت واقفة فوقهم أو رفعت إيدها فوقهم.
  function eraseAt(e) {
    var r = drawCv.getBoundingClientRect(), v = S.view;
    var x = v.x + (e.clientX - r.left) / v.s;
    var y = v.y + (e.clientY - r.top) / v.s;
    var rad = ERASE_W * S.refW;
    var removed = [];
    S.strokes = S.strokes.filter(function (s, idx) {
      if (SHAPES[s.t]) { if (shapeHit(s, x, y, rad)) { removed.push({ s: s, i: idx }); return false; } return true; }
      for (var i = 0; i < s.pts.length; i += 2) {
        if (Math.abs(s.pts[i] - x) < rad && Math.abs(s.pts[i + 1] - y) < rad) { removed.push({ s: s, i: idx }); return false; }
      }
      return true;
    });
    if (!removed.length) {
      // دوسة/سحبة الأستيكة اللي مالمستش خط بالظبط: بنوسّع نصف القطر شوية
      // عشان الخطوط الرفيعة ما تحتاجش دقة زيادة من غير داعي
      var rad2 = rad * 2.2;
      S.strokes = S.strokes.filter(function (s2, idx2) {
        if (SHAPES[s2.t]) { if (shapeHit(s2, x, y, rad2)) { removed.push({ s: s2, i: idx2 }); return false; } return true; }
        for (var j = 0; j < s2.pts.length; j += 2) {
          if (Math.abs(s2.pts[j] - x) < rad2 && Math.abs(s2.pts[j + 1] - y) < rad2) { removed.push({ s: s2, i: idx2 }); return false; }
        }
        return true;
      });
    }
    if (removed.length) {
      pushAct({ type: 'erase', items: removed });
      syncBar(); redraw();
    }
    // مفيش أي مسار تاني هنا: الأستيكة مش بتشيل صور ولا ملاحظات ولا نصوص ولا تسجيلات
  }

  /* ---------------- blank board ---------------- */
  function askPaper() {
    var inp = $('wbPaperName');
    if (inp) inp.value = 'سبورة ' + AR(new Date().getDate()) + '/' + AR(new Date().getMonth() + 1);
    var qp = $('wbPaperPick').querySelectorAll('[data-paper]');
    for (var i = 0; i < qp.length; i++) qp[i].classList.toggle('on', qp[i].getAttribute('data-paper') === 'dots');
    $('wbPaperPick').style.display = 'flex';
  }

  // the paper of the board that is open now, not just of a new one
  function patternSheet() {
    if (S.kind === 'pdf') { toastFn('ورق السبورة بيتغيّر في السبورات الفاضية بس.'); return; }
    var cur = S.paper || 'dots';
    var mk = function (v, lbl) {
      return '<button class="wbPaper' + (cur === v ? ' on' : '') + '" data-a="p:' + v + '"><span class="wbPv ' + v + '"></span>' + lbl + '</button>';
    };
    sheetShow('<b>ورق السبورة</b><p class="wbMuted" style="margin:0">بيتغيّر على طول وبيتحفظ مع السبورة</p>'
      + '<div class="wbPaperRow">' + mk('dots', 'منقّطة') + mk('ruled', 'مخططة') + '</div>'
      + '<div class="wbPaperRow">' + mk('grid', 'مقلمة') + mk('blank', 'فاضية') + '</div>'
      + '<button class="wbBtn ghost" data-a="x" style="margin-top:10px">إغلاق</button>', function (a) {
      if (a.indexOf('p:') !== 0) return;
      var pv = a.slice(2);
      S.paper = pv;
      if (S.docId) {
        get('docs', S.docId).then(function (d) { if (!d) return; d.paper = pv; d.modified = Date.now(); return put('docs', d); }).catch(function () {});
      }
      paint();
      toastFn('الورق بقى ' + (pv === 'ruled' ? 'مخطّط' : pv === 'grid' ? 'مقلمة' : pv === 'dots' ? 'منقّطة' : 'فاضي') + '.');
      patternSheet();
    });
  }

  function newBlank(paper, name) {
    paper = paper || 'dots';
    var id = 'blank_' + Date.now().toString(36);
    var defName = paper === 'ruled' ? 'سبورة مخططة' : paper === 'grid' ? 'سبورة مقلمة' : paper === 'dots' ? 'سبورة منقّطة' : 'سبورة فاضية';
    var d = { id: id, name: (name && name.trim()) || defName, size: 0, kind: 'blank', paper: paper, added: Date.now(), modified: Date.now(), lastPage: 0 };
    put('docs', d).catch(function () {});
    if (S.pdf && S.pdf.destroy) { try { S.pdf.destroy(); } catch (e) {} S.pdf = null; }
    S.kind = 'blank'; S.pdf = null; S.docId = id; S.docName = d.name; S.pageCount = 1; S.pageIndex = 0;
    S.refW = 800; S.refH = 1130; S.view = null; S.paper = paper;
    S.docName = d.name;
    nameEl.textContent = d.name;
    $('wbSub').textContent = 'بتتحفظ على جهازك';
    showNav(false);
    showBoard();
    loadStrokes().then(function (rec) { S.strokes = rec.strokes || []; S.notes = rec.notes || []; S.texts = rec.texts || []; S.imgs = rec.imgs || []; S.audios = rec.audios || []; selectedNote = null; selectedImg = null; hist = []; rhist = []; warmImages(S.imgs); layout(true); });
  }

  /* ---------------- export + share ---------------- */
  var APP_LINK = 'rafeeq-el-darb.pages.dev';
  var APP_URL = 'https://rafeeq-el-darb.pages.dev';
  var pdfLibP = null;
  function loadPdfLib() {
    if (!pdfLibP) {
      pdfLibP = import('./vendor/pdf-lib.esm.min.js').catch(function (e) {
        pdfLibP = null; // النت قطع وسط التحميل؟ نحاول تاني في المرة الجاية
        throw e;
      });
    }
    return pdfLibP;
  }
  function renderNotePng(n) {
    return new Promise(function (resolve) {
      var sc = 3;
      var c = document.createElement('canvas');
      c.width = Math.max(4, Math.round(n.w * sc));
      c.height = Math.max(4, Math.round(n.h * sc));
      var g = c.getContext('2d');
      try { drawNote(g, n, { x: n.x, y: n.y, s: sc }); } catch (e) {}
      var u = c.toDataURL('image/png');
      resolve(String(u).split(',')[1]);
    });
  }

  function textRowCount(n) {
    var fs = Math.max(11, (n.size || 40) * noteUnit());
    var m = document.createElement('canvas').getContext('2d');
    m.font = '600 ' + fs + 'px "Cairo", "Noto Naskh Arabic", system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif';
    var rows = 0;
    String(n.text || '').split('\n').forEach(function (part) {
      rows += Math.max(1, wrapLines(m, part, n.w).length);
    });
    return Math.max(1, rows);
  }
  function renderTextPng(n) {
    return new Promise(function (resolve) {
      var sc = 3;
      var fs = Math.max(11, (n.size || 40) * noteUnit());
      var rows = textRowCount(n);
      var c = document.createElement('canvas');
      c.width = Math.max(4, Math.round(n.w * sc));
      c.height = Math.max(4, Math.round(fs * 1.45 * rows * sc));
      var g = c.getContext('2d');
      g.scale(sc, sc);
      try { drawTextObj(g, { x: n.x, y: n.y, w: n.w, text: n.text, size: n.size, c: n.c }, { x: n.x, y: n.y, s: 1 }); } catch (e) {}
      resolve(String(c.toDataURL('image/png')).split(',')[1]);
    });
  }

  function hexRgb(L, h) {
    h = String(h || '#1d1d1f').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return L.rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }

  function buildExport() {
    return loadPdfLib().then(function (L) {
      var base;
      if (S.kind === 'pdf' && S.docId) {
        base = get('files', S.docId).then(function (f) {
          if (!f || !f.blob) throw new Error('الملف الأصلي مش متخزن على الجهاز.');
          return f.blob.arrayBuffer().then(function (b) {
            return L.PDFDocument.load(b, { ignoreEncryption: true }).catch(function () {
              throw new Error('الملف الأصلي متقفل بكلمة سر أو تالف، فمش هينفع يتحفظ كملف جديد.');
            });
          });
        });
      } else {
        base = L.PDFDocument.create().then(function (d) {
          d.addPage([595.28, 841.89]);
          return d;
        });
      }
      return Promise.all([base, all('notes')]).then(function (res) {
        var doc = res[0], notes = res[1] || [];
        var byPage = {}, byNotes = {}, byTexts = {}, byImgs = {}, byAudios = {};
        notes.forEach(function (n) {
          if (!n || !n.key || n.key.indexOf((S.docId || 'blank') + '#') !== 0) return;
          var pi = parseInt(n.key.split('#')[1], 10);
          if (!isNaN(pi)) { byPage[pi] = n.strokes || []; byNotes[pi] = n.notes || []; byTexts[pi] = n.texts || []; byImgs[pi] = n.imgs || []; byAudios[pi] = n.audios || []; }
        });
        var pages = doc.getPages();
        var font = doc.embedFont(L.StandardFonts.Helvetica);
        return Promise.resolve(font).then(function (F) {
          var noteImgs = {}, jobs = [];
          Object.keys(byTexts).forEach(function (pi) {
            (byTexts[pi] || []).forEach(function (nt) {
              jobs.push(renderTextPng(nt).then(function (u) {
                return doc.embedPng(u);
              }).then(function (img) {
                noteImgs['T' + pi + '|' + nt.id] = img;
              }).catch(function () {}));
            });
          });
          Object.keys(byImgs).forEach(function (pi) {
            (byImgs[pi] || []).forEach(function (nt) {
              jobs.push(get('files', nt.id).then(function (rec) {
                if (!rec || !rec.blob) throw new Error('no blob');
                return rec.blob.arrayBuffer();
              }).then(function (buf) {
                return doc.embedJpg(new Uint8Array(buf));
              }).then(function (img) {
                noteImgs['I' + pi + '|' + nt.id] = img;
              }).catch(function () {}));
            });
          });
          Object.keys(byAudios).forEach(function (pi) {
            (byAudios[pi] || []).forEach(function (nt) {
              jobs.push(Promise.resolve().then(function () { return renderAudioPng(nt); }).then(function (u) {
                return doc.embedPng(u);
              }).then(function (img) {
                noteImgs['A' + pi + '|' + nt.id] = img;
              }).catch(function () {}));
            });
          });
          Object.keys(byNotes).forEach(function (pi) {
            (byNotes[pi] || []).forEach(function (nt) {
              jobs.push(renderNotePng(nt).then(function (u) {
                return doc.embedPng(u);
              }).then(function (img) {
                noteImgs[pi + '|' + nt.id] = img;
              }).catch(function () {}));
            });
          });
          return Promise.all(jobs).then(function () {
          var linkW = 0, linkSize = 7.5;
          pages.forEach(function (page, i) {
            var strokes = byPage[i] || [];
            var pw = page.getWidth(), ph = page.getHeight();
            // PDF pages: strokes are stored in the page's own point coordinates.
            // A blank canvas is infinite, so the export frames whatever she drew
            // (never smaller than the old 800x1130 board) onto one A4 page.
            var sx = 1, sy = 1, mx, my;
            if (S.kind !== 'pdf') {
              var bx0 = 0, by0 = 0, bx1 = 800, by1 = 1130;
              strokes.forEach(function (st) {
                var pp = st.pts;
                for (var ii = 0; ii < pp.length; ii += 2) {
                  if (pp[ii] < bx0) bx0 = pp[ii];
                  if (pp[ii] > bx1) bx1 = pp[ii];
                  if (pp[ii + 1] < by0) by0 = pp[ii + 1];
                  if (pp[ii + 1] > by1) by1 = pp[ii + 1];
                }
              });
              (byNotes[i] || []).forEach(function (nt) {
                if (nt.x < bx0) bx0 = nt.x;
                if (nt.x + nt.w > bx1) bx1 = nt.x + nt.w;
                if (nt.y < by0) by0 = nt.y;
                if (nt.y + nt.h > by1) by1 = nt.y + nt.h;
              });
              (byImgs[i] || []).forEach(function (nt) {
                if (nt.x < bx0) bx0 = nt.x;
                if (nt.x + nt.w > bx1) bx1 = nt.x + nt.w;
                if (nt.y < by0) by0 = nt.y;
                if (nt.y + nt.h > by1) by1 = nt.y + nt.h;
              });
              (byAudios[i] || []).forEach(function (nt) {
                var ar = nt.r || 46 * (S.refW / 800);
                if (nt.x - ar < bx0) bx0 = nt.x - ar;
                if (nt.x + ar > bx1) bx1 = nt.x + ar;
                if (nt.y - ar < by0) by0 = nt.y - ar;
                if (nt.y + ar + 20 < by1) by1 = Math.max(by1, nt.y + ar + 20);
              });
              (byTexts[i] || []).forEach(function (nt) {
                var th = Math.max(1, (nt.size || 40) * 1.45 * textRowCount(nt));
                if (nt.x < bx0) bx0 = nt.x;
                if (nt.x + nt.w > bx1) bx1 = nt.x + nt.w;
                if (nt.y < by0) by0 = nt.y;
                if (nt.y + th > by1) by1 = nt.y + th;
              });
              var pad = 40;
              bx0 -= pad; by0 -= pad; bx1 += pad; by1 += pad;
              var bw = Math.max(1, bx1 - bx0), bh = Math.max(1, by1 - by0);
              var sc = Math.min(pw / bw, ph / bh);
              var ox = (pw - bw * sc) / 2, oy = (ph - bh * sc) / 2;
              mx = function (x) { return (x - bx0) * sc + ox; };
              my = function (y) { return (y - by0) * sc + oy; };
              sx = sc;
            } else {
              mx = function (x) { return x; };
              my = function (y) { return y; };
            }
            if (S.kind !== 'pdf' && S.paper === 'dots') {
              // one filled path for every dot keeps the exported page small
              var stepD = pw / 40, sq = 1.15, dpath = '';
              for (var dy = stepD * 0.6; dy < ph - 10; dy += stepD) {
                for (var dx = stepD * 0.6; dx < pw - 10; dx += stepD) {
                  dpath += 'M ' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ' h ' + sq + ' v ' + sq + ' h -' + sq + ' Z ';
                }
              }
              if (dpath) page.drawSvgPath(dpath, { x: 0, y: ph, color: L.rgb(0.62, 0.67, 0.76), opacity: 0.55 });
            } else if (S.kind !== 'pdf' && S.paper !== 'blank') {
              var light = L.rgb(0.72, 0.78, 0.88);
              if (S.paper === 'ruled') {
                for (var yy = ph / 30; yy < ph - 20; yy += ph / 30) page.drawLine({ start: { x: 24, y: yy }, end: { x: pw - 24, y: yy }, thickness: 0.6, color: light });
              } else {
                var g = pw / 16;
                for (var x1 = g; x1 < pw - 10; x1 += g) page.drawLine({ start: { x: x1, y: 20 }, end: { x: x1, y: ph - 20 }, thickness: 0.4, color: light });
                for (var y1 = 20; y1 < ph - 20; y1 += g) page.drawLine({ start: { x: 10, y: y1 }, end: { x: pw - 10, y: y1 }, thickness: 0.4, color: light });
              }
            }
            function drawStrokePdf(st) {
              if (st.t === 'pf') {
                var po = pfOutline(st);
                if (po && po.length > 2) {
                  var pd = 'M ' + mx(po[0][0]).toFixed(2) + ' ' + my(po[0][1]).toFixed(2);
                  for (var pi2 = 1; pi2 < po.length; pi2++) pd += ' L ' + mx(po[pi2][0]).toFixed(2) + ' ' + my(po[pi2][1]).toFixed(2);
                  pd += ' Z';
                  page.drawSvgPath(pd, { x: 0, y: ph, color: hexRgb(L, st.c) });
                  return;
                }
              }
              var wRef = (TOOL_W[st.t] || TOOL_W.pen) * (st.th || 1) * S.refW;
              var thick = Math.max(0.4, wRef * sx);
              var col = hexRgb(L, st.c);
              var op = st.t === 'marker' ? 0.33 : (st.t === 'ink' ? 0.93 : 1);
              var p = st.pts;
              if (SHAPES[st.t]) {
                var sx0 = mx(p[0]), sy0 = my(p[1]), sx1 = mx(p[2]), sy1 = my(p[3]);
                var rx = Math.min(sx0, sx1), ry = Math.min(sy0, sy1);
                var rw = Math.abs(sx1 - sx0), rh = Math.abs(sy1 - sy0);
                if (st.t === 'rect') {
                  page.drawRectangle({ x: rx, y: ph - ry - rh, width: rw, height: rh, borderColor: col, borderWidth: thick, borderOpacity: op, opacity: 0 });
                } else if (st.t === 'ellipse') {
                  page.drawEllipse({ x: rx + rw / 2, y: ph - (ry + rh / 2), xScale: Math.max(0.5, rw / 2), yScale: Math.max(0.5, rh / 2), borderColor: col, borderWidth: thick, borderOpacity: op, opacity: 0 });
                } else {
                  page.drawLine({ start: { x: sx0, y: ph - sy0 }, end: { x: sx1, y: ph - sy1 }, thickness: thick, color: col, opacity: op, lineCap: L.LineCapStyle.Round });
                  if (st.t === 'arrow') {
                    var aa = Math.atan2(sy1 - sy0, sx1 - sx0), hh2 = Math.max(6, thick * 3.4);
                    [-0.42, 0.42].forEach(function (d) {
                      page.drawLine({
                        start: { x: sx1, y: ph - sy1 },
                        end: { x: sx1 - hh2 * Math.cos(aa - d), y: ph - (sy1 - hh2 * Math.sin(aa - d)) },
                        thickness: thick, color: col, opacity: op, lineCap: L.LineCapStyle.Round
                      });
                    });
                  }
                }
                return;
              }
              if (p.length <= 2) {
                page.drawCircle({ x: mx(p[0]), y: ph - my(p[1]), size: Math.max(0.6, thick / 2), color: col, opacity: op });
                return;
              }
              if (st.t !== 'brush' && st.t !== 'ink') {
                // constant-width tools go down as one path, otherwise every segment
                // adds its own 33% of marker and the joints turn into dark blobs
                var dd = 'M ' + mx(p[0]).toFixed(2) + ' ' + my(p[1]).toFixed(2);
                for (var qq = 2; qq < p.length; qq += 2) dd += ' L ' + mx(p[qq]).toFixed(2) + ' ' + my(p[qq + 1]).toFixed(2);
                page.drawSvgPath(dd, {
                  x: 0, y: ph, borderColor: col, borderWidth: thick,
                  borderOpacity: op, borderLineCap: L.LineCapStyle.Round
                });
                return;
              }
              for (var q = 2; q < p.length; q += 2) {
                var qf = 1;
                if (st.t === 'brush') qf = ((st.sp && st.sp[q / 2]) ? st.sp[q / 2] : 1) * taperF(st, q / 2, p.length / 2);
                page.drawLine({
                  start: { x: mx(p[q - 2]), y: ph - my(p[q - 1]) },
                  end: { x: mx(p[q]), y: ph - my(p[q + 1]) },
                  thickness: Math.max(0.4, thick * qf), color: col, opacity: op, lineCap: L.LineCapStyle.Round
                });
              }
            }
            var ns = (S.kind === 'pdf') ? 1 : sx;
            var expItems = [];
            strokes.forEach(function (st) { expItems.push({ k: 's', o: st, z: st.z || 0 }); });
            (byNotes[i] || []).forEach(function (nt) { expItems.push({ k: 'n', o: nt, z: nt.z || 0 }); });
            (byTexts[i] || []).forEach(function (nt) { expItems.push({ k: 't', o: nt, z: nt.z || 0 }); });
            (byImgs[i] || []).forEach(function (nt) { expItems.push({ k: 'i', o: nt, z: nt.z || 0 }); });
            (byAudios[i] || []).forEach(function (nt) { expItems.push({ k: 'a', o: nt, z: nt.z || 0 }); });
            expItems.sort(function (a, b) { return a.z - b.z; });
            expItems.forEach(function (it) {
              if (it.k === 's') { drawStrokePdf(it.o); return; }
              if (it.k === 'i') {
                var ntI = it.o, imgI = noteImgs['I' + i + '|' + ntI.id];
                if (!imgI) return;
                var iw4 = ntI.w * ns, ih4 = ntI.h * ns;
                page.drawImage(imgI, { x: mx(ntI.x), y: ph - my(ntI.y) - ih4, width: iw4, height: ih4 });
                return;
              }
              if (it.k === 'a') {
                var an1 = it.o, imgA = noteImgs['A' + i + '|' + an1.id];
                if (!imgA) return;
                var rrA = (an1.r || 46 * (S.refW / 800));
                var padA = Math.ceil(rrA * 1.95) * ns;
                page.drawImage(imgA, { x: mx(an1.x) - padA, y: ph - my(an1.y) - padA, width: padA * 2, height: padA * 2 });
                return;
              }
              if (it.k === 't') {
                var nt = it.o, imgT = noteImgs['T' + i + '|' + nt.id];
                if (!imgT) return;
                var fs0 = Math.max(11, (nt.size || 40) * noteUnit());
                var tw0 = nt.w * ns, th0 = fs0 * 1.45 * textRowCount(nt) * ns;
                page.drawImage(imgT, { x: mx(nt.x), y: ph - my(nt.y) - th0, width: tw0, height: th0 });
              } else {
                var nn2 = it.o, img = noteImgs[i + '|' + nn2.id];
                if (!img) return;
                var nw = nn2.w * ns, nh = nn2.h * ns;
                page.drawImage(img, { x: mx(nn2.x), y: ph - my(nn2.y) - nh, width: nw, height: nh });
              }
            });
            // app link in the bottom margin, with a real link annotation
            if (F) {
              var tw = F.widthOfTextAtSize(APP_LINK, linkSize);
              var lx = (pw - tw) / 2, ly = 10;
              page.drawText(APP_LINK, { x: lx, y: ly, size: linkSize, font: F, color: L.rgb(0.45, 0.45, 0.5) });
              var annot = doc.context.obj({
                Type: 'Annot', Subtype: 'Link',
                Rect: [lx - 2, ly - 2, lx + tw + 2, ly + linkSize + 2],
                Border: [0, 0, 0],
                A: { Type: 'Action', S: 'URI', URI: L.PDFString.of(APP_URL) }
              });
              try { page.node.addAnnot(doc.context.register(annot)); } catch (e) {}
            }
          });
          return doc.save();
          });
        });
      });
    });
  }

  function safeName(n) {
    return String(n == null ? '' : n).replace(/\.pdf$/i, '')
      .replace(/[\\/:*?"<>|]/g, '-')   // أندرويد مش بيقبل / أو : في اسم الملف
      .replace(/\s+/g, ' ').trim().slice(0, 60) || 'سبورة';
  }

  function shareBoard() {
    if (!S.docId) { toastFn('افتحي سبورة أو ملف الأول.'); return; }
    var nm = safeName(S.docName);
    toastFn('بجهّز الملف…');
    // save anything still pending so the export includes the newest strokes
    Promise.resolve(flush()).catch(function () {}).then(function () {
      return Promise.all([buildExport(), voiceFilesForDoc()]);
    }).then(function (res) {
      var bytes = res[0], audios = res[1] || [];
      var blob = new Blob([bytes], { type: 'application/pdf' });
      var fname = nm + '.pdf';
      var file = null;
      try { file = new File([blob], fname, { type: 'application/pdf' }); } catch (e) {}
      var canPdf = false, canAll = false;
      try { canPdf = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) {}
      try { canAll = !!(audios.length && file && navigator.share && navigator.canShare && navigator.canShare({ files: [file].concat(audios) })); } catch (e) {}
      openShareSheet({ blob: blob, fname: fname, nm: nm, file: file, audios: audios, canPdf: canPdf, canAll: canAll,
        b64: function () { return bytesToB64(bytes); } });
    }).catch(function (e) {
      toastFn('مش عارفة أجهز الملف: ' + (e && e.message ? e.message : 'حاولي تاني'));
    });
  }

  // الملف بيتجهز الأول، وبعدها بنعرض شيت فيه زرار مشاركة: المشاركة لازم تتنادى
  // بدوسة جديدة، لأن أندرويد بيرفض navigator.share لو اتأخر بعد الدوسة الأصلية
  function openShareSheet(o) {
    // «بجهّز الملف…» لازم تختفي أول ما الشيت يفتح، مش تفضل فوقه
    try {
      clearTimeout(wbToastT);
      if (wbToastEl) { wbToastEl.textContent = ''; wbToastEl.style.display = 'none'; }
    } catch (e) {}
    var old = $('wbShareSheet');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var sheet = document.createElement('div');
    sheet.id = 'wbShareSheet';
    sheet.className = 'wbSheet';
    var inner = document.createElement('div');
    inner.className = 'wbSheetIn';
    var head = document.createElement('b');
    head.textContent = 'الملف جاهز';
    var cap = document.createElement('p');
    cap.className = 'wbMuted';
    cap.style.margin = '6px 0 12px';
    cap.textContent = o.fname;
    inner.appendChild(head); inner.appendChild(cap);
    function close() { if (sheet.parentNode) sheet.parentNode.removeChild(sheet); }
    // أيقونات مرسومة (SVG) بدل الإيموجي: الإيموجي بيتطلع مربع فاضي على أجهزة
    // مافهاش الخط بتاعه، وده اللي حصل في شيت المشاركة
    function sheetIcon(k) { return ICON(k); }
    function mk(label, ghost, fn, icon) {
      var b = document.createElement('button');
      b.className = 'wbBtn' + (ghost ? ' ghost' : '');
      b.style.cssText = 'display:block;width:100%;margin-top:8px';
      b.innerHTML = sheetIcon(icon) + '<span></span>';
      var sp = b.querySelector('span'); if (sp) sp.textContent = label;
      b.onclick = fn;
      inner.appendChild(b);
    }
    var bridge = nativeBridge();
    var canNativeShare = !!(bridge && typeof bridge.sharePdf === 'function');
    var canNativeSave = !!(bridge && typeof bridge.savePdf === 'function');
    var canWebShare = !!(o.canPdf || o.canAll);

    if (canNativeShare) {
      // التطبيق: شيت المشاركة الأصلي بتاع أندرويد (واتساب، درايف، أي قارئ PDF)
      mk('مشاركة', false, function () {
        close();
        try {
          var r = bridge.sharePdf(o.b64(), o.fname);
          if (r === false) toastFn('قائمة المشاركة مش راضية تفتح. جرّب «حفظ في التنزيلات».');
        } catch (e) {
          toastFn('قائمة المشاركة مش راضية تفتح. جرّب «حفظ في التنزيلات».');
        }
      });
    } else if (canWebShare) {
      mk('مشاركة', false, function () {
        var files = o.canAll ? [o.file].concat(o.audios) : [o.file];
        var msg = 'السبورة دي من تطبيق رفيق الدرب: ' + APP_URL;
        var p = null;
        try { p = navigator.share({ files: files, title: o.nm, text: msg }); } catch (e) { p = null; }
        if (!p || !p.then) { close(); downloadBlob(o.blob, o.fname); return; }
        p.then(function () { close(); }).catch(function (e) {
          close();
          if (e && e.name === 'AbortError') return;   // قفلت الشيت بنفسها
          toastFn('قائمة المشاركة مش راضية تفتح. نزّلنا الملف بدالها.');
          downloadBlob(o.blob, o.fname);
        });
      }, 'share');
    }

    if (canNativeSave) {
      mk('حفظ في التنزيلات', canNativeShare, function () {
        close();
        var path = null;
        try { path = bridge.savePdf(o.b64(), o.fname); } catch (e) { path = null; }
        if (path && typeof path === 'string') toastFn('اتحفظ في: ' + path);
        else toastFn('بيتحفظ في التنزيلات — مجلد رفيق الدرب.');
      }, 'save');
    } else {
      mk('تنزيل الملف', canNativeShare || canWebShare, function () {
        close();
        downloadBlob(o.blob, o.fname);
        o.audios.forEach(function (f) { downloadBlob(f, f.name); });
      }, 'save');
      // في المتصفح: نفتح الـPDF في تاب جديد، ومن هناك المشاركة والطباعة والحفظ
      mk('افتح الملف', true, function () {
        close();
        try {
          var u = URL.createObjectURL(o.blob);
          var w = window.open(u, '_blank');
          setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
          if (!w) toastFn('المتصفح منع فتح تاب جديد. جرّب «تنزيل الملف».');
        } catch (e) { toastFn('مش عارفة أفتح الملف هنا.'); }
      }, 'open');
      var hint = document.createElement('p');
      hint.className = 'wbMuted';
      hint.style.margin = '8px 0 0';
      hint.textContent = 'لو نزّلت الملف ومش لاقيه، افتح «التنزيلات» في كروم.';
      inner.appendChild(hint);
    }
    mk('إغلاق', true, close, 'close');
    sheet.appendChild(inner);
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
    (document.querySelector('main') || document.body).appendChild(sheet);
  }

  // جسر التطبيق (أندرويد): لو موجود بنشارك/بنحفظ من خلاله. في المتصفح مفيش جسر.
  function nativeBridge() {
    try { return (window.RafeeqShare && typeof window.RafeeqShare === 'object') ? window.RafeeqShare : null; } catch (e) { return null; }
  }
  function bytesToB64(bytes) {
    var CH = 0x8000, out = '';
    for (var i = 0; i < bytes.length; i += CH) {
      out += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(bytes.length, i + CH)));
    }
    return btoa(out);
  }
  // التنزيل في المتصفح بس. في التطبيق (WebView) ده مش بيحفظ حاجة، فمابنوعدش بحاجة
  // إحنا مش متأكدين إنها حصلت: بنقول «بدأ التنزيل» واسم الملف، وبنسيب الباقي على الله.
  function downloadBlob(blob, fname) {
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = fname;
      document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 6000);
      toastFn('بدأ تنزيل «' + fname + '». لو مش لاقيه، افتح التنزيلات في كروم.');
    } catch (e) {
      toastFn('مقدرتش أنزّل الملف هنا.');
    }
  }

  /* ---------------- files pane ---------------- */
  function sizeTxt(b) {
    if (!b) return '';
    if (b < 1048576) return AR(Math.max(1, Math.round(b / 1024))) + ' كيلو';
    return AR((b / 1048576).toFixed(1)) + ' ميجا';
  }

  function docMeta(d) {
    var bits = [];
    if (d.kind === 'blank') bits.push(d.paper === 'ruled' ? 'مخططة' : d.paper === 'grid' ? 'مقلمة' : d.paper === 'dots' ? 'منقّطة' : 'سبورة');
    else bits.push(d.pages ? AR(d.pages) + ' صفحة' : 'PDF');
    if (d.size) bits.push(sizeTxt(d.size));
    if (d.modified || d.added) {
      try {
        var dt = new Date(d.modified || d.added);
        var day = dt.getDate(), mon = dt.getMonth() + 1;
        var hh = dt.getHours(), mm = dt.getMinutes();
        bits.push(AR(day) + '/' + AR(mon) + ' · ' + AR((hh % 12) || 12) + ':' + AR(mm < 10 ? '0' + mm : mm) + (hh < 12 ? ' ص' : ' م'));
      } catch (e) {}
    }
    return bits.join(' · ');
  }

  function mkFolder(folderId) {
    var n = prompt('اسم المجلد الجديد؟', 'مجلد جديد');
    if (!n || !n.trim()) return;
    put('folders', { id: 'f_' + Date.now().toString(36), name: n.trim(), added: Date.now() })
      .then(function () { openFiles(folderId); }).catch(function () { toastFn('مش عارفة أعمل المجلد.'); });
  }

  // one place for every board: the board that is open sits on top with its name,
  // then the boards she saved and the PDFs she opened
  function openFiles(folderId) {
    var pane = $('wbFilesPane'), box = $('wbFilesIn');
    box.innerHTML = '<div class="wbFilesHead"><b>سبوراتي</b><span class="wbFilesHeadBtns">'
      + '<button id="wbNewBoard" class="wbBtn">+ سبورة جديدة</button>'
      + '<button id="wbFilesX" class="wbBtn ghost">إغلاق</button></span></div><div class="wbFilesList">بحمّل…</div>';
    pane.style.display = 'block';
    $('wbFilesX').onclick = function () { pane.style.display = 'none'; };
    $('wbNewBoard').onclick = function () { pane.style.display = 'none'; askPaper(); };
    Promise.all([all('docs'), all('folders')]).then(function (res) {
      var list = res[0] || [], folders = (res[1] || []).sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); });
      var l = box.querySelector('.wbFilesList');
      var head = '';
      if (folderId) {
        var cur = folders.filter(function (f) { return f.id === folderId; })[0];
        head = '<button class="wbBack" data-back="1">‹ كل الملفات</button>'
          + '<p class="wbMuted" style="margin:2px 0 6px">مجلد: ' + esc((cur && cur.name) || '') + '</p>';
        list = list.filter(function (d) { return d.folderId === folderId; });
      } else {
        list = list.filter(function (d) { return !d.folderId; });
      }
      list.sort(function (a, b) { return ((b.modified || b.added) || 0) - ((a.modified || a.added) || 0); });
      var total = 0; for (var z = 0; z < list.length; z++) total += (list[z].size || 0);
      var others = list.filter(function (d) { return !(S.docId && d.id === S.docId); });
      var boards = others.filter(function (d) { return d.kind === 'blank'; });
      var pdfs = others.filter(function (d) { return d.kind !== 'blank'; });
      var rowOf = function (d) {
        return '<div class="wbFileRow"><div class="wbFileTxt"><b>' + (d.kind === 'blank' ? ICON('pen') : ICON('open')) + esc(d.name || 'بدون اسم') + '</b><small>' + docMeta(d) + '</small></div>'
          + '<button class="wbBtn" data-open="' + d.id + '">افتحي</button>'
          + '<button class="wbTool" data-menu="' + d.id + '">⋯</button></div>';
      };
      var rows = '';
      if (S.docId) {
        rows += '<div class="wbFileRow cur"><div class="wbFileTxt"><b>' + ICON('pen') + esc(S.docName || 'السبورة الحالية') + '</b>'
          + '<small>السبورة المفتوحة · بتتحفظ على جهازك لوحدها</small></div>'
          + '<button class="wbBtn ghost" data-rename="1">تغيير الاسم</button></div>';
      }
      if (!folderId && folders.length) {
        rows += folders.map(function (f) {
          return '<div class="wbFileRow folder"><div class="wbFileTxt"><b>📁 ' + esc(f.name) + '</b><small>مجلد</small></div>'
            + '<button class="wbBtn" data-fopen="' + f.id + '">افتحي</button>'
            + '<button class="wbTool" data-fmenu="' + f.id + '">⋯</button></div>';
        }).join('');
      }
      rows += '<p class="wbSec">السبورات (' + AR(boards.length) + ')</p>';
      rows += boards.length ? boards.map(rowOf).join('') : '<p class="wbMuted">مفيش سبورات تانية — دوسي «+ سبورة جديدة» عشان تعملي واحدة.</p>';
      if (pdfs.length) rows += '<p class="wbSec">ملفات PDF (' + AR(pdfs.length) + ')</p>' + pdfs.map(rowOf).join('');
      l.innerHTML = head + '<p class="wbMuted" style="margin:0 0 4px">' + AR(list.length) + ' ملف · ' + sizeTxt(total) + ' على جهازك'
        + (folderId ? '' : ' <button class="wbBack" id="wbNewFolder" style="float:left">+ مجلد</button>') + '</p>' + rows;
      if ($('wbNewFolder')) $('wbNewFolder').onclick = function () { mkFolder(folderId); };
      l.onclick = function (e) {
        var o = e.target.closest('[data-open]'), dd = e.target.closest('[data-menu]');
        var fo = e.target.closest('[data-fopen]'), fm = e.target.closest('[data-fmenu]');
        var bk = e.target.closest('[data-back]'), rn = e.target.closest('[data-rename]');
        if (bk) { openFiles(null); return; }
        if (rn) { pane.style.display = 'none'; renameCurrent(function () { openFiles(null); }); return; }
        if (o) { pane.style.display = 'none'; openDoc(o.getAttribute('data-open')); return; }
        if (dd) { fileSheet(dd.getAttribute('data-menu'), folderId); return; }
        if (fo) { openFiles(fo.getAttribute('data-fopen')); return; }
        if (fm) { folderSheet(fm.getAttribute('data-fmenu'), folderId); return; }
      };
    }).catch(function () { box.querySelector('.wbFilesList').innerHTML = '<p class="wbMuted">مش عارفة أقرا الملفات.</p>'; });
  }

  function sheetShow(html, onClick) {
    var el = $('wbAct'), box = $('wbActIn');
    box.innerHTML = html;
    el.style.display = 'flex';
    box.onclick = function (e) {
      if (e.target === box) return;
      var b = e.target.closest('[data-a]');
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'x') { el.style.display = 'none'; return; }
      onClick(a, b);
    };
  }
  function sheetHide() { var el = $('wbAct'); if (el) el.style.display = 'none'; }

  function fileSheet(id, folderId) {
    get('docs', id).then(function (d) {
      if (!d) return;
      sheetShow('<b>' + esc(d.name || 'بدون اسم') + '</b>'
        + '<button class="wbBtn" data-a="rename">تغيير الاسم</button>'
        + '<button class="wbBtn ghost" data-a="move">نقل لمجلد</button>'
        + '<button class="wbBtn ghost" data-a="del">حذف</button>'
        + '<button class="wbBtn ghost" data-a="x">إلغاء</button>', function (a) {
        if (a === 'rename') {
          var n = prompt('الاسم الجديد؟', d.name || '');
          if (n && n.trim()) {
            d.name = n.trim(); d.modified = Date.now();
            put('docs', d).then(function () {
              if (d.id === S.docId) { S.docName = d.name; nameEl.textContent = d.kind === 'pdf' ? d.name.replace(/\.pdf$/i, '') : d.name; }
              sheetHide(); openFiles(folderId);
            });
          }
          return;
        }
        if (a === 'move') {
          all('folders').then(function (fs) {
            var opts = (fs || []).map(function (f) { return '<button class="wbBtn ghost" data-a="to:' + f.id + '">📁 ' + esc(f.name) + '</button>'; }).join('');
            sheetShow('<b>تنقل لمجلد إيه؟</b>' + opts + '<button class="wbBtn ghost" data-a="to:">بدون مجلد</button>'
              + '<button class="wbBtn ghost" data-a="x">إلغاء</button>', function (a2) {
              if (a2.indexOf('to:') !== 0) return;
              var fid = a2.slice(3) || null;
              d.folderId = fid; d.modified = Date.now();
              put('docs', d).then(function () { sheetHide(); openFiles(folderId); });
            });
          });
          return;
        }
        if (a === 'del') { sheetHide(); removeDoc(id); }
      });
    });
  }

  function folderSheet(id, folderId) {
    get('folders', id).then(function (f) {
      if (!f) return;
      sheetShow('<b>📁 ' + esc(f.name) + '</b>'
        + '<button class="wbBtn" data-a="rename">تغيير الاسم</button>'
        + '<button class="wbBtn ghost" data-a="del">حذف المجلد</button>'
        + '<button class="wbBtn ghost" data-a="x">إلغاء</button>', function (a) {
        if (a === 'rename') {
          var n = prompt('الاسم الجديد؟', f.name);
          if (n && n.trim()) { f.name = n.trim(); put('folders', f).then(function () { sheetHide(); openFiles(folderId); }); }
          return;
        }
        if (a === 'del') {
          if (!confirm('تحذف المجلد؟ الملفات اللي جواه هتفضل موجودة في «ملفاتي».')) return;
          del('folders', id).then(function () {
            return all('docs').then(function (ds) {
              return Promise.all((ds || []).filter(function (d) { return d.folderId === id; }).map(function (d) { d.folderId = null; return put('docs', d); }));
            });
          }).then(function () { sheetHide(); openFiles(folderId); }).catch(function () { toastFn('مش عارفة أحذف المجلد.'); });
        }
      });
    });
  }

  function renameCurrent(cb) {
    if (!S.docId) return;
    get('docs', S.docId).then(function (d) {
      if (!d) return;
      var n = prompt('اسم السبورة؟', d.name || '');
      if (!n || !n.trim()) return;
      d.name = n.trim(); d.modified = Date.now();
      put('docs', d).then(function () {
        S.docName = d.name;
        nameEl.textContent = d.kind === 'pdf' ? d.name.replace(/\.pdf$/i, '') : d.name;
        toastFn('اتغيّر الاسم.');
        if (typeof cb === 'function') cb();
      });
    });
  }

  function openDoc(id) {
    get('docs', id).then(function (d) {
      if (!d) return;
      selectedNote = null; selectedImg = null; selectedAudio = null;
      selClear();
      if (d.kind === 'blank') {
        if (S.pdf && S.pdf.destroy) { try { S.pdf.destroy(); } catch (e) {} S.pdf = null; }
        S.kind = 'blank'; S.pdf = null; S.docId = d.id; S.docName = d.name; S.pageCount = 1; S.pageIndex = 0;
        S.refW = 800; S.refH = 1130; S.view = null; S.paper = d.paper || 'dots';
        nameEl.textContent = d.name || 'سبورة فاضية'; $('wbSub').textContent = 'بتتحفظ على جهازك';
        showNav(false); showBoard();
        loadStrokes().then(function (rec) { S.strokes = rec.strokes || []; S.notes = rec.notes || []; S.texts = rec.texts || []; S.imgs = rec.imgs || []; S.audios = rec.audios || []; selectedNote = null; selectedImg = null; hist = []; rhist = []; warmImages(S.imgs); layout(true); });
        return;
      }
      return get('files', id).then(function (f) {
        if (!f || !f.blob) { toastFn('الملف ده مش متخزن على الجهاز، افتحيه من جديد.'); return; }
        f.blob.arrayBuffer().then(function (buf) { mount(d, buf); });
      });
    });
  }

  function removeDoc(id) {
    if (!confirm('تمسحي الملف ده وكل الكتابة اللي عليه من الجهاز؟')) return;
    var jobs = [del('docs', id), del('files', id)];
    // drop notes for every page of that doc
    all('notes').then(function (ns) {
      (ns || []).forEach(function (n) { if (n.key.indexOf(id + '#') === 0) del('notes', n.key).catch(function () {}); });
    }).catch(function () {});
    Promise.all(jobs).then(function () {
      toastFn('اتمسح.');
      if (S.docId === id) { S.docId = null; S.strokes = []; S.pdf = null; S.kind = 'blank'; wrap.style.display = 'none'; emptyEl.style.display = 'flex'; nameEl.textContent = 'سبورة فاضية'; showNav(false); }
      openFiles();
    }).catch(function () { toastFn('مش عارفة أمسح الملف.'); });
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------------- drawer + tab ---------------- */
  function addDrawer() {
    var dr = $('drawer'); if (!dr) return false;
    if (dr.querySelector('[data-go=wb]')) return true;
    var anchor = dr.querySelector('[data-go=mk]');
    if (!anchor) return false;
    var b = document.createElement('button');
    b.className = 'dritem'; b.setAttribute('data-go', 'wb');
    b.innerHTML = '<span class="dri">🖊️</span>السبورة';
    anchor.parentNode.insertBefore(b, anchor.nextSibling);
    return true;
  }
  function hookShowTab() {
    if (window.__wbHooked) return;
    var _s = window.showTab;
    if (typeof _s !== 'function') return;
    window.showTab = function (t) {
      if (t !== 'wb') wbLastTab = t;
      _s(t);
      var el = $('tabWb'); if (el) el.style.display = (t === 'wb') ? 'block' : 'none';
      soloOn(t === 'wb');
      if (t === 'wb') { window.scrollTo(0, 0); fitStage(); setTimeout(function () { if (wrap.style.display !== 'none') layout(true); }, 30); }
      else { flush(); }
      try { var di = document.querySelectorAll('.dritem'); for (var k = 0; k < di.length; k++) di[k].classList.toggle('sel', di[k].getAttribute('data-go') === t); } catch (e) {}
    };
    window.__wbHooked = 1;
  }

  function style() {
    if ($('wbCss')) return;
    var st = document.createElement('style'); st.id = 'wbCss';
    st.textContent = ''
      + '#tabWb{padding:0 0 74px;direction:rtl}'
      + '.wbHead{display:none}'
      + '.wbTitle{flex:1;min-width:120px}.wbTitle b{display:block;font-size:14px;color:var(--ink,#1d1d1f);font-weight:800;letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:56vw}'
      + '.wbTitle small{display:block;font-size:11px;color:var(--ink2,#6b6b70);margin-top:2px;letter-spacing:0}'
      + '.wbHeadBtns{display:flex;gap:6px}'
      + '.wbBtn{border:none;border-radius:12px;padding:10px 13px;background:var(--teal,#1d4f47);color:#fff;font-size:13px;font-weight:800;font-family:inherit;letter-spacing:0}'
      + '.wbBtn.ghost{background:#e7f0ee;color:#1d4f47}'
      + 'body.dark .wbBtn.ghost{background:#2a3b37;color:#cfe9e2}'
      + '.wbTools{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(66px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:6px;justify-content:flex-start;width:max-content;max-width:96vw;box-sizing:border-box;max-height:calc(100vh - 76px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:rgba(23,22,26,.98);border-radius:20px;padding:8px 9px;box-shadow:0 10px 30px rgba(0,0,0,.34);z-index:61}'
+ '.wbP1{display:flex;flex-wrap:nowrap;gap:6px;justify-content:center;width:100%;overflow-x:auto;overflow-y:hidden;padding-bottom:1px}'
+ '.wbP1::-webkit-scrollbar{display:none}'
+ '.wbExtra{display:none;flex-direction:column;align-items:center;gap:6px;width:100%}'
+ '.wbTools.open .wbExtra{display:flex}'
+ '.wbMoreToggle{width:100%;height:30px;border:0;border-radius:11px;background:#2f2c38;color:#e9e7f0;font-family:inherit;font-size:12px;font-weight:800;letter-spacing:0;position:sticky;bottom:-2px;z-index:3;flex:none;box-shadow:0 -10px 14px rgba(23,22,26,.92)}'
+ '.wbMoreToggle:active{background:rgba(255,255,255,.22)}'
+ '.wbZoomRow{gap:8px}'
+ '.wbZoomBtn{min-width:56px;height:40px;border:0;border-radius:12px;background:rgba(255,255,255,.13);color:#fff;font-family:inherit;font-size:17px;font-weight:700;display:flex;align-items:center;justify-content:center}'
+ '.wbZoomBtn:active{background:rgba(255,255,255,.24)}'
+ '.wbZoom100{font-size:12px;font-weight:800}'
      + '.wbNav{position:absolute;top:10px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:5px;flex-wrap:nowrap;background:rgba(23,22,26,.94);border-radius:18px;padding:5px 8px;box-shadow:0 6px 18px rgba(0,0,0,.25);z-index:8}'
      + '.wbTools::-webkit-scrollbar,.wbNav::-webkit-scrollbar{display:none}'
      + '.wbThick{width:40px;height:34px;border-radius:11px;border:1px solid transparent;background:rgba(255,255,255,.10);display:flex;align-items:center;justify-content:center;padding:0;flex:0 0 auto}'
      + '.wbThick i{display:block;border-radius:50%;background:#f4f2f7}'
      + '.wbThick.on{background:#f4f2f7}'
      + '.wbThick.on i{background:#17161a}'

      + '.wbQuick{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(64px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:22px;background:rgba(23,22,26,.94);box-shadow:0 6px 18px rgba(0,0,0,.26);z-index:62}'
      + '.wbQPen{min-width:50px;height:34px;padding:0 10px;border:0;border-radius:15px;background:rgba(255,255,255,.10);color:#fbfaff;font-size:13px;font-weight:600;font-family:inherit}'
      + '.wbQPen.on{background:#1f7a4d;color:#fff}'
      + '.wbQSep{width:1px;height:22px;background:rgba(255,255,255,.18);margin:0 2px}'
      + '.wbQCol{width:30px;height:30px;border-radius:50%;border:0;background:var(--c);padding:0;box-shadow:0 0 0 1px #ffffff55}'
      + '.wbQCol.on{box-shadow:0 0 0 1px #ffffff55, 0 0 0 3px #fff inset}'
      + '.wbBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:1px;padding:4px;border-radius:26px;background:rgba(23,22,26,.96);box-shadow:0 8px 26px rgba(0,0,0,.32);z-index:62;max-width:98vw}'
+ '.wbZoomPill{position:absolute;top:8px;left:8px;min-width:52px;height:30px;padding:0 8px;border:0;border-radius:15px;background:rgba(23,22,26,.82);color:#fff;font-family:inherit;font-size:12.5px;font-weight:700;direction:ltr;unicode-bidi:isolate;font-variant-numeric:tabular-nums;z-index:9;display:flex;align-items:center;justify-content:center}'
+ '.wbZoomPill:active{background:rgba(23,22,26,1)}'
      + '.wbBarBtn{min-width:44px;height:46px;padding:0 4px;border:0;border-radius:21px;background:transparent;color:#fbfaff;font-size:19px;font-weight:500;font-family:inherit;display:flex;align-items:center;justify-content:center;letter-spacing:0}'
      + '.wbBarNum{direction:ltr;unicode-bidi:isolate;font-variant-numeric:tabular-nums;font-size:16px;font-weight:600;min-width:54px;color:#fff}'
      + '.wbBarBtn:active{background:rgba(255,255,255,.14)}'
      + '.wbBarBtn.on{background:rgba(255,255,255,.18)}'
      + '.wbBarNum{font-size:13px;font-weight:700;min-width:52px}'
      + '.wbEye{position:fixed;left:0;top:50%;transform:translateY(-50%);width:34px;height:52px;border:0;border-radius:0 14px 14px 0;background:rgba(23,22,26,.72);color:#fff;font-size:16px;display:flex;align-items:center;justify-content:center;z-index:70;padding:0;opacity:.75}'
      + '.wbEye:active{opacity:1}'
      + '.wbFull{position:fixed !important;inset:0 !important;width:100vw !important;height:100vh !important;margin:0 !important;border-radius:0 !important;z-index:40}'
      + '.wbChromeOff{display:none !important}'
      + 'body.wbSolo .tabbar{display:none !important}'
      + 'body.wbSolo main{padding-left:0 !important;padding-right:0 !important}'
      + 'body.wbSolo .wbStage{width:100%;margin:0}'
      + 'body.wbSolo #tabWb{padding-bottom:0}'
      + 'body.wbSolo .wbBar{bottom:calc(10px + env(safe-area-inset-bottom,0px))}'
      + 'body.wbSolo .wbTools{bottom:calc(66px + env(safe-area-inset-bottom,0px))}'
      + 'body.wbSolo .wbEye{top:40%}'
      + '.wbZoomPop{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(118px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:6px;padding:6px;border-radius:18px;background:rgba(23,22,26,.97);box-shadow:0 8px 26px rgba(0,0,0,.3);z-index:63}'
      + '.wbPopBtn{width:46px;height:42px;border:0;border-radius:14px;background:rgba(255,255,255,.1);color:#fff;font-size:19px;font-family:inherit;display:flex;align-items:center;justify-content:center;letter-spacing:0}'
      + '.wbPopNum{font-size:12px;font-weight:700;width:54px}'
      + '.wbPopBtn:active{background:rgba(255,255,255,.2)}'
      + '.wbFilesHeadBtns{display:flex;gap:6px}'
      + '.wbBack{border:0;background:none;font:inherit;font-size:13px;color:#6c3fbf;padding:2px 0 6px;cursor:pointer}'
      + '.wbFileRow.folder{background:#f7f4fd}'
      + 'body.dark .wbFileRow.folder{background:#2a2434}'
      + '.wbNameIn{width:100%;box-sizing:border-box;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid #e2e2e6;font:inherit;font-size:15px;text-align:center;background:#fafafa;color:inherit}'
      + 'body.dark .wbNameIn{background:#2a2531;border-color:#3a3344}'
      + '.wbActIn{display:flex;flex-direction:column;gap:8px}'
      + '.wbActIn b{margin-bottom:4px}'
      + '.wbSheet{position:fixed;inset:0;background:rgba(20,16,28,.45);display:flex;align-items:center;justify-content:center;z-index:9999;padding:18px}'
      + '.wbToast{position:fixed;left:50%;bottom:calc(170px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);max-width:88vw;background:rgba(23,22,26,.96);color:#fff;font-family:inherit;font-size:13.5px;font-weight:700;padding:10px 14px;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.35);z-index:100000;display:none;text-align:center;line-height:1.5}'
      + '.wbSheetIn{background:#fff;border-radius:18px;padding:16px 16px 14px;width:100%;max-width:360px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.25)}'
      + 'body.dark .wbSheetIn{background:#221d29;color:#f2eef8}'
      + '.wbPaperRow{display:flex;gap:8px;margin-top:10px}'
      + '.wbPaper{flex:1;border:1px solid #e2e2e6;background:#fff;border-radius:12px;padding:8px 4px;font:inherit;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:6px;color:inherit}'
      + '.wbPaper:active{border-color:#6c3fbf}'
      + '.wbPv{width:100%;height:64px;border-radius:8px;background:#fff;border:1px solid #e8e8ec;display:block}'
      + '.wbPv.ruled{background-image:repeating-linear-gradient(#fff 0 9px,#cfd9ea 9px 10px)}'
      + '.wbPv.grid{background-image:linear-gradient(#dfe6f2 1px,transparent 1px),linear-gradient(90deg,#dfe6f2 1px,transparent 1px);background-size:10px 10px}'
      + '.wbPv.dots{background-image:radial-gradient(#c3cddd 1.2px,transparent 1.3px);background-size:10px 10px}'
      + '.wbMoreIn{display:flex;flex-direction:column;gap:8px;text-align:right}'
      + '.wbMoreIn b{font-size:16px;margin-bottom:2px}'
      + '.wbMoreBtn{border:0;border-radius:14px;padding:13px 14px;background:#f2f0f6;color:#1d1d1f;font:inherit;font-size:14.5px;font-weight:700;text-align:right;letter-spacing:0}'
      + '.wbMoreBtn.ghost{background:transparent;color:#6b6b70;font-weight:600}'
      + 'body.dark .wbMoreBtn{background:#2a2531;color:#f2eef8}'
      + 'body.dark .wbMoreIn b{color:#f2eef8}'
      + 'body.dark .wbPaper{background:#2a2531;border-color:#3a3344}'
      + 'body.dark .wbPv{background:#fff}'

      + '.wbTool,.wbColor,.wbSep{flex:0 0 auto}'
      + 'body.dark .wbTools,body.dark .wbNav{background:#201c26}'
      + '.wbTool{width:46px;height:46px;min-width:46px;border:none;border-radius:14px;background:rgba(255,255,255,.10);color:#f4f2f7;font-size:19px;line-height:1;font-family:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}'
      + '.wbIc{font-size:18px;line-height:1}'
      + '.wbRow{display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;max-width:100%}'
      + '.wbBarBtn svg{display:block}'
      + '.wbNoteEd{position:fixed;inset:0;background:rgba(12,12,16,.45);display:flex;align-items:center;justify-content:center;z-index:80;padding:16px}'
      + '.wbNoteBox{background:#fff;border-radius:20px;padding:14px;width:min(88vw,430px);box-shadow:0 18px 50px rgba(0,0,0,.3)}'
      + '.wbNoteHd{font-weight:700;font-size:15px;color:#1d1d1f;margin:2px 4px 10px;letter-spacing:0}'
      + '.wbNoteBox textarea{width:100%;box-sizing:border-box;border:1px solid #e2e0e6;border-radius:14px;padding:11px;font-family:inherit;font-size:16px;line-height:1.5;color:#1d1d1f;resize:none;letter-spacing:0;background:#faf9fb}'
      + '.wbNoteCols{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;justify-content:center}'
      + '.wbNoteCol{width:26px;height:26px;border-radius:50%;border:2px solid #e2e0e6;padding:0;cursor:pointer}'
      + '.wbNoteCol.on{border-color:#1d1d1f;box-shadow:0 0 0 2px rgba(29,29,31,.15)}'
      + '.wbNoteTx{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}'
      + '.wbTxB{flex:1;min-width:64px;border:1px solid #e2e0e6;background:#f4f2f6;color:#1d1d1f;font-family:inherit;font-size:12.5px;font-weight:700;letter-spacing:0;border-radius:11px;padding:8px 6px;cursor:pointer}'
      + '.wbTxB:active{background:#e9e6ee}'
      + '.wbNoteBtns{display:flex;gap:8px;margin-top:10px}'
      + '.wbNoteBtns .wbBtn{flex:1}'
      + '.wbTbLbl{font-size:9.5px;font-weight:700;letter-spacing:0;opacity:.9}'
      + 'body.dark .wbTool{background:#2a2a30;color:#f2f2f2}'
      + '.wbTool.rec{background:#c0392b!important;box-shadow:0 0 0 3px rgba(192,57,43,.35)}'
      + '@keyframes wbRecPulse{0%,100%{box-shadow:0 0 0 3px rgba(192,57,43,.35)}50%{box-shadow:0 0 0 8px rgba(192,57,43,.18)}}'
      + '.wbTool.rec{animation:wbRecPulse 1.1s ease-in-out infinite}'
      + '.wbTool.on{background:#f4f2f7;color:#17161a}'
      + '.wbSep{width:1px;height:26px;background:rgba(255,255,255,.18);margin:0 3px}'
      + 'body.dark .wbSep{background:#3a3a42}'
      + '.wbColor{width:27px;height:27px;border-radius:50%;border:2px solid transparent;background:var(--c);box-shadow:0 0 0 1px #ffffff55}'
      + '.wbColor.on{box-shadow:0 0 0 1px #ffffff55, 0 0 0 3px #fff}'
      + '.wbPgBtn{width:34px;height:34px;border:0;border-radius:11px;background:rgba(255,255,255,.12);color:#fff;font-size:17px;font-family:inherit}'
      + '.wbNav .wbPageWrap{color:#f4f2f7;font-size:12.5px}'
      + '.wbNav .wbPageWrap input{background:rgba(255,255,255,.12);border-color:transparent;color:#fff;width:44px;padding:5px 2px}'
      + '.wbPageWrap{font-size:13px;font-weight:700;color:var(--ink,#1d1d1f);letter-spacing:0;display:flex;align-items:center;gap:5px;white-space:nowrap}'
      + '.wbPageWrap input{width:56px;padding:7px 4px;border:1px solid #d8dcda;border-radius:9px;text-align:center;font-family:inherit;font-size:13px;background:#fbfdfc;color:#1d1d1f}'
      + '.wbStage{position:relative;background:#fbfaf7;height:calc(100vh - 200px);min-height:300px;display:flex;align-items:center;justify-content:center;overflow:hidden;width:calc(100% + 32px);margin:0 -16px}'
      + '.wbStage::before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(96,112,146,.30) 1.1px,transparent 1.2px);background-size:16px 16px;pointer-events:none}'
      + 'body.dark .wbStage{background:#15131a}'
      + '.wbWrap{position:absolute;top:0;left:0;overflow:hidden;z-index:1}'
      + '.wbWrap canvas{position:absolute;top:0;left:0;display:block;touch-action:none}'
      + '#wbDraw{cursor:crosshair}'
      + '.wbEmpty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px;gap:6px}'
      + '.wbEmptyIc{font-size:44px}.wbEmpty b{font-size:16px;color:var(--ink,#1d1d1f);letter-spacing:0}'
      + '.wbEmpty p{font-size:12.5px;color:var(--ink2,#6b6b70);max-width:300px;line-height:1.7;margin:0;letter-spacing:0}'
      + '.wbEmptyBtns{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;justify-content:center}'
      + '.wbFiles{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:120;display:flex;align-items:flex-end}'
      + '.wbFilesIn{background:#fff;width:100%;max-height:76vh;overflow:auto;border-radius:18px 18px 0 0;padding:14px 14px 22px;direction:rtl}'
      + 'body.dark .wbFilesIn{background:#201c26}'
      + '.wbFilesHead{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}'
      + '.wbFilesHead b{font-size:16px;letter-spacing:0}'
      + '.wbFileRow{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid #eef1ef}'
      + 'body.dark .wbFileRow{border-color:#2c2c34}'
      + '.wbFileTxt{flex:1;min-width:0}.wbFileTxt b{display:block;font-size:13.5px;letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.wbFileTxt small{font-size:11px;color:#6b6b70;letter-spacing:0}'
      + '.wbMuted{font-size:13px;color:#6b6b70;letter-spacing:0}'
      + '.wbWide{flex:1 1 0;min-width:0;border:0;border-radius:14px;padding:11px 8px;background:rgba(255,255,255,.14);color:#f4f2f7;font:inherit;font-size:13px;font-weight:800;letter-spacing:0}'
      + '.wbWide:active{background:rgba(255,255,255,.26)}'
      + '.wbSec{font-size:12px;font-weight:800;color:#6b6b70;margin:10px 0 2px;letter-spacing:0}'
      + '.wbPaper.on{border-color:#6c3fbf;box-shadow:0 0 0 2px rgba(108,63,191,.18)}'
      + '.wbFileRow.cur{background:#f2f8f4;border-radius:12px;padding:9px 8px}'
      + 'body.dark .wbFileRow.cur{background:#233029}'
      + '.wbIc svg{display:block}'
      + '@media(min-width:768px){#tabWb{max-width:100%;margin:0}.wbStage{height:calc(100vh - 210px)}}'
+ '@media(max-height:720px){.wbTool{width:40px;height:40px;min-width:40px;border-radius:12px}.wbIc{font-size:16px}.wbTbLbl{font-size:8.5px}.wbThick{width:36px;height:30px}.wbColor{width:24px;height:24px}.wbTools{gap:4px;padding:6px 7px;max-height:calc(100vh - 72px)}.wbMoreToggle{height:26px;font-size:11px}.wbZoomBtn{min-width:48px;height:34px}}'
+ '@media(max-height:560px){.wbTool{width:36px;height:36px;min-width:36px}.wbTbLbl{font-size:8px}.wbTools{max-height:calc(100vh - 68px)}.wbBarBtn{min-width:40px;height:42px}}';
    document.head.appendChild(st);
  }

  // قياس الأداء: نفس الرسمة الطويلة، مرة بالطريقة القديمة (مسح + إعادة رسم
  // الرسمة كلها مع كل حركة) ومرة بالطريقة الجديدة (الديل الجديد بس)
  W.bench = function () {
    var d = 2, W2 = 390, H2 = 844;
    var c = document.createElement('canvas');
    c.width = W2 * d; c.height = H2 * d;
    var g = c.getContext('2d');
    var v = { x: 0, y: 0, s: 1 };
    var s = { t: 'pen', c: '#111', th: 1, pts: [], sp: [], z: 1 };
    var N = 600;
    for (var i = 0; i < N; i++) {
      s.pts.push(40 + (i % 300) * 1.1, 300 + Math.sin(i / 6) * 60 + (i > 299 ? 40 : 0));
      s.sp.push(1);
    }
    var moves = 200;
    function paintFull() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
      g.setTransform(d, 0, 0, d, 0, 0);
    }
    function flushPix() { try { g.getImageData(0, 0, 1, 1); } catch (e) {} }
    var t0 = performance.now();
    for (var m = 0; m < moves; m++) {
      var upto = Math.max(2, Math.floor((m + 1) * N / moves) * 2);
      var part = { t: s.t, c: s.c, th: s.th, pts: s.pts.slice(0, upto), sp: s.sp.slice(0, upto / 2) };
      paintFull();
      drawStroke(g, part, v);
      flushPix();
    }
    var oldMs = performance.now() - t0;
    paintFull();
    var drawn = 1;
    var t1 = performance.now();
    for (var m2 = 0; m2 < moves; m2++) {
      var upto2 = Math.floor((m2 + 1) * N / moves);
      if (upto2 <= drawn) continue;
      drawTail(g, s, Math.max(0, drawn - 1), v, false);
      drawn = upto2;
      flushPix();
    }
    var newMs = performance.now() - t1;
    // إعادة رسم صفحة كاملة فيها ٢٠٠ رسمة (بتحصل مرة عند نهاية الزووم)
    var saved = S.strokes;
    var tmp = [];
    for (var k = 0; k < 200; k++) {
      var st = { t: 'pen', c: '#111', th: 1, pts: [], sp: [], z: k };
      for (var q = 0; q < 40; q++) { st.pts.push(20 + q * 4 + (k % 20) * 15, 40 + (k % 10) * 60 + Math.sin(q) * 20); st.sp.push(1); }
      bboxOf(st); tmp.push(st);
    }
    S.strokes = tmp;
    var t2 = performance.now();
    for (var r = 0; r < 3; r++) { redraw(); try { ctxI.getImageData(0, 0, 1, 1); } catch (e) {} }
    var redrawMs = (performance.now() - t2) / 3;
    S.strokes = saved;
    redraw();
    return {
      points: N, moves: moves,
      oldFullRedrawPerMoveMs: +(oldMs / moves).toFixed(2),
      newTailPerMoveMs: +(newMs / moves).toFixed(2),
      oldTotalMs: +oldMs.toFixed(1),
      newTotalMs: +newMs.toFixed(1),
      speedup: +(oldMs / Math.max(0.001, newMs)).toFixed(1),
      fullPageRedraw200StrokesMs: +redrawMs.toFixed(1)
    };
  };

  W.open = openFile; W.state = S; W.goPage = goPage; W.flush = flush; W.mount = mount;
  W.fitPanel = fitPanel;
  W.ver = 'v200';
  W.paint = paint; W.redraw = redraw; W.setView = setView; W.homeView = homeView; W.fitScale = fitScale;
  W.dbg = function () { return { name: !!nameEl, stage: !!stage, wrap: !!wrap, root: !!root }; };
  W.dbgRect = function () { var r = drawCv.getBoundingClientRect(); return { left: r.left, top: r.top, w: r.width, h: r.height }; };
  W.dbgHandles = function () { var s = selNow(); return s ? noteHandles(s.o, S.rview, s.img) : null; };
  W.dbgHit = function (sx, sy) {
    var r = drawCv.getBoundingClientRect(), v = S.view;
    var x = v.x + (sx - r.left) / v.s, y = v.y + (sy - r.top) / v.s;
    var t = textAt(x, y), n = noteAt(x, y), i = imgAt(x, y), a = audioAt(x, y);
    return { wx: +x.toFixed(1), wy: +y.toFixed(1), s: +v.s.toFixed(3), text: !!t, note: !!n, img: !!i, audio: !!a,
             texts: S.texts.map(function (o) { return { x: +o.x.toFixed(1), y: +o.y.toFixed(1), w: +o.w.toFixed(1), rows: +textRowsH(o).toFixed(1), txt: (o.text || '').slice(0, 12) }; }) };
  };
  W.dbgView = function () { var v = S.view; return { x: v.x, y: v.y, s: v.s, kind: S.kind, tool: S.tool, refW: S.refW }; };
  W.dbgRedraw = function () { redraw(); };
  W.dbgSetZoom = function (pct) { setZoom(pct); };
  W.dbgCenter = function (wx, wy) { var v = S.view, k = v.s; setView({ x: wx - (viewW() / 2) / k, y: wy - (viewH() / 2) / k, s: k }); };
  W.dbgPick = function () { return { img: !!selectedImg && S.imgs.indexOf(selectedImg) >= 0, note: !!selectedNote, audio: !!selectedAudio, editing: !!editingNote }; };
  W.dbgExif = exifOrientation; W.dbgEncode = imgEncode;
  W.dbgImgs = function () {
    return S.imgs.map(function (n) { return { id: n.id, w: Math.round(n.w), h: Math.round(n.h), ratio: +(n.w / n.h).toFixed(3), src: String(n.src || '').slice(0, 24) }; });
  };
  W.dbgAr = {
    lock: function (v) { if (v === undefined) return LOCK_AR; LOCK_AR = !!v; redraw(); return LOCK_AR; },
    selHandles: function () { return selHandles(S.rview); },
    imgHandles: function () { var s = selNow(); return s && s.img ? noteHandles(s.o, S.rview, true).handles : null; },
    img: function (i) { var o = S.imgs[i || 0]; return o ? { x: o.x, y: o.y, w: o.w, h: o.h, ratio: o.ratio } : null; }
  };
  W.dbgBench = function (kind, count, ptsPer, amp, reps) {
    function mk(t, n, a, seed) {
      var pts = [], sp = [];
      for (var i = 0; i < n; i++) {
        var u = i / (n - 1);
        pts.push(40 + u * 720, 140 + seed * 5 + Math.sin(u * 14) * a);
        sp.push(0.45 + 0.45 * Math.abs(Math.sin(u * 7)));
      }
      return { t: t, c: '#1d1d1f', th: 1, pts: pts, sp: sp, z: 1 };
    }
    function med(a) { a.sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; }
    var out = {}, a0 = (amp === undefined) ? 30 : amp, R = reps || 5;
    // ١) حساب المضلّع من الأول (كولد) — خط جديد كل مرة
    var ol = [];
    for (var r = 0; r < R; r++) { var one = mk(kind, ptsPer || 200, a0, r); var t0 = performance.now(); pfOutline(one); ol.push(performance.now() - t0); }
    out.outline_ms = +med(ol).toFixed(2);
    // ٢) إعادة رسم الصفحة كلها
    S.strokes = [];
    for (var i = 0; i < (count || 40); i++) S.strokes.push(mk(kind, ptsPer || 200, a0, i));
    setView({ x: 0, y: 0, s: Math.min(viewW() / 800, viewH() / ((count || 40) * 5 + 220)) });
    redraw();
    var rt = [];
    for (r = 0; r < R; r++) { var t2 = performance.now(); redraw(); rt.push(performance.now() - t2); }
    out.redraw_ms = +med(rt).toFixed(2);
    out.n = S.strokes.length;
    try {
      var im = ctxI.getImageData(0, 0, inkCv.width, inkCv.height).data, ink = 0;
      for (var q = 3; q < im.length; q += 4 * 37) if (im[q] > 20) ink++;
      out.inkSamples = ink;
    } catch (e) { out.inkSamples = -1; }
    return out;
  };
  W.dbgAddStroke = function (t, x0, y0, x1, y1, n, amp) {
    var pts = [], sp = [];
    n = n || 200; amp = (amp === undefined) ? 26 : amp;
    for (var i = 0; i < n; i++) {
      var u = i / (n - 1);
      pts.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * 18) * amp);
      sp.push(0.45 + 0.45 * Math.abs(Math.sin(u * 9)));
    }
    var st = { t: t, c: '#1d1d1f', th: 1, pts: pts, sp: sp, z: zNext() };
    S.strokes.push(st); redraw(); scheduleSave();
    return S.strokes.length;
  };
  W.dbgPF = function (i) {
    var st = S.strokes[i || 0];
    if (!st) return null;
    var o = pfOutline(st);
    return { t: st.t, pts: st.pts.length / 2, outline: o ? o.length : 0, path: !!(PF_CACHE && PF_CACHE.get(st) && PF_CACHE.get(st).path) };
  };
  W.dbgPts = function (i) { var st = S.strokes[i]; return st ? st.pts.slice() : null; };
  W.dbgColor = function () { return S.color; };
  W.dbgTypes = function () { return S.strokes.map(function (x) { return x.t + ':' + (x.pts.length / 2); }); };
  W.dbgRec = function (pts) { return recognizeShape(pts); };
  W.dbgRdp = function (pts, eps) { return rdp(pts, eps).length / 2; };
  W.dbgShape = function (v) { if (v === undefined) return shapeRecOn(); try { localStorage.setItem('wbShape.v1', v ? '1' : '0'); } catch (e) {} return shapeRecOn(); };
  W.dbgHold = function () { if (!drawing || drawing.mode !== 'draw') return false; return tryShape(drawing.s); };
  W.dbgPickImg = function (i) { var o = S.imgs[i || 0]; if (!o) return false; selectedImg = o; selectedNote = null; selectedAudio = null; redraw(); return true; };
  // تصدير الـPDF من غير ما نلمس الواجهة — للاختبار بس
  W.dbgExportPdf = function () {
    return Promise.resolve(flush()).catch(function () {}).then(function () { return buildExport(); }).then(function (bytes) {
      var out = '', CH = 0x8000;
      for (var i = 0; i < bytes.length; i += CH) out += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
      return btoa(out);
    });
  };
  W.dbgSel = function () { return { n: SEL.length, box: selBox, tool: S.tool, zoom: zoomPct(), strokes: S.strokes.length, texts: S.texts.length, notes: S.notes.length, imgs: S.imgs.length, selKinds: SEL.map(function (x) { return x.k; }), pdfScale: (typeof pagePxScale!=='undefined'?pagePxScale:0), pageCvW: (typeof pageCv!=='undefined'?pageCv.width:0), pageCvH: (typeof pageCv!=='undefined'?pageCv.height:0), crop: S.pageCrop || null, dpr: (typeof DPR==='function'?DPR():0), badges: (function () { try { return selBadges(S.rview); } catch (e) { return null; } })(), marq: marq ? { x0: marq.x0, y0: marq.y0, x1: marq.x1, y1: marq.y1 } : null, lasso: lasso ? lasso.pts.length : 0 }; };

  function boot() {
    style();
    build();
    var tries = 0;
    (function again() {
      var ok = addDrawer(); hookShowTab();
      if ((!ok || !window.__wbHooked) && tries++ < 25) setTimeout(again, 200);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
