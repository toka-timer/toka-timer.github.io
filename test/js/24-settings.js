/* 24-settings — مستخرج من index_v372.html سطر 6505. وظايف: allOf, applyPack, b64, blobToDataURL, btn, close, counts, dataURLtoBlob, dbVersion, doRecv, doSend, esc, expandPts, fin … */
(function(){
  var layer = document.getElementById('xfLayer');
  if (!layer) return;
  var T = document.getElementById('xfTitle');
  var B = document.getElementById('xfBody');
  var A = document.getElementById('xfActs');
  var CODE_MAX = 200000;   /* فوق كده الكود مش عملي: بنحوّل على الملف */
  var PACK_MAX = 12000000; /* سقف الحجم اللي بنجمعه أصلًا */

  function open(t){ T.textContent = t; B.innerHTML = ''; A.innerHTML = ''; layer.classList.add('on'); }
  function close(){ layer.classList.remove('on'); }
  function btn(label, kind, fn){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'xfbtn' + (kind ? ' ' + kind : '');
    b.textContent = label; b.onclick = fn; A.appendChild(b); return b;
  }
  function msg(h){ B.innerHTML = h; }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function kb(n){ return n >= 1048576 ? (Math.round(n/104857.6)/10) + ' ميجا' : Math.max(1, Math.round(n/1024)) + ' كيلوبايت'; }
  function localName(){ try { var v = localStorage.getItem('user-name.v1'); return v ? JSON.parse(v) : ''; } catch(e){ return ''; } }
  function hasLocal(){
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('xf-') !== 0 && k !== 'persist-asked.v1') return true;
      }
    } catch(e){}
    return false;
  }

  /* ---------- compression ---------- */
  var CAN_ZIP = (typeof CompressionStream === 'function') && (typeof DecompressionStream === 'function');
  function zip(str){
    if (!CAN_ZIP) return Promise.resolve(null);
    try {
      var cs = new CompressionStream('gzip');
      var stream = new Blob([str]).stream().pipeThrough(cs);
      return new Response(stream).arrayBuffer().then(function(buf){ return new Uint8Array(buf); });
    } catch(e){ return Promise.resolve(null); }
  }
  function unzip(u8){
    var ds = new DecompressionStream('gzip');
    var stream = new Blob([u8]).stream().pipeThrough(ds);
    return new Response(stream).arrayBuffer().then(function(buf){ return new TextDecoder().decode(buf); });
  }
  function b64(u8){
    var out = '', CH = 0x8000;
    for (var i = 0; i < u8.length; i += CH) out += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return btoa(out);
  }
  function unb64(str){
    var bin = atob(str), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }

  /* ---------- board strokes: round to 1px and store as steps ---------- */
  function squeezePts(pts){
    if (!Array.isArray(pts) || pts.length < 4) return pts;
    var r = Math.round;
    var out = [r(pts[0]), r(pts[1])];
    for (var i = 2; i + 1 < pts.length; i += 2) out.push(r(pts[i] - pts[i-2]), r(pts[i+1] - pts[i-1]));
    if (pts.length % 2) out.push(pts[pts.length - 1]);
    return out;
  }
  function expandPts(d){
    if (!Array.isArray(d) || d.length < 4) return d;
    var r = Math.round;
    var out = [d[0], d[1]];
    for (var i = 2; i + 1 < d.length; i += 2) out.push(r(out[i-2] + d[i]), r(out[i-1] + d[i+1]));
    if (d.length % 2) out.push(d[d.length - 1]);
    return out;
  }

  /* ---------- IndexedDB helpers ---------- */
  function dbVersion(name, fallback){
    return new Promise(function(res){
      if (!indexedDB.databases) return res(fallback);
      try {
        indexedDB.databases().then(function(list){
          var d = (list || []).filter(function(x){ return x && x.name === name; })[0];
          res(d && d.version ? d.version : fallback);
        }, function(){ res(fallback); });
      } catch(e){ res(fallback); }
    });
  }
  function openDB(name, version, stores){
    return new Promise(function(res, rej){
      var q = indexedDB.open(name, version);
      q.onupgradeneeded = function(){
        var d = q.result;
        stores.forEach(function(s){
          if (!d.objectStoreNames.contains(s.name)) d.createObjectStore(s.name, s.opts || {});
        });
      };
      q.onsuccess = function(){ res(q.result); };
      q.onerror = function(){ rej(q.error || new Error('idb')); };
    });
  }
  function allOf(db, store){
    return new Promise(function(res){
      if (!db.objectStoreNames.contains(store)) return res([]);
      try {
        var t = db.transaction(store, 'readonly');
        var rq = t.objectStore(store).getAll();
        rq.onsuccess = function(){ res(rq.result || []); };
        rq.onerror = function(){ res([]); };
      } catch(e){ res([]); }
    });
  }
  function blobToDataURL(b){
    return new Promise(function(res){
      try {
        var fr = new FileReader();
        fr.onload = function(){ res(fr.result); };
        fr.onerror = function(){ res(null); };
        fr.readAsDataURL(b);
      } catch(e){ res(null); }
    });
  }
  function dataURLtoBlob(durl){
    try {
      var parts = String(durl).split(',');
      var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'application/octet-stream';
      var bin = atob(parts[1]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: mime });
    } catch(e){ return null; }
  }

  function readWB(){
    return dbVersion('rafeeq-wb', 2).then(function(ver){
    return openDB('rafeeq-wb', ver, [
      {name:'docs', opts:{keyPath:'id'}},
      {name:'files', opts:{keyPath:'id'}},
      {name:'notes', opts:{keyPath:'key'}},
      {name:'folders', opts:{keyPath:'id'}}
    ]).then(function(db){
      return Promise.all([allOf(db,'docs'), allOf(db,'notes'), allOf(db,'folders'), allOf(db,'files')]).then(function(r){
        var docs = r[0], notes = r[1], folders = r[2], files = r[3];
        db.close();
        var jobs = files.map(function(f){
          if (f && f.blob && f.blob instanceof Blob) {
            return blobToDataURL(f.blob).then(function(durl){
              var rec = {};
              Object.keys(f).forEach(function(k){ if (k !== 'blob') rec[k] = f[k]; });
              if (durl) rec.__blob = durl;
              return rec;
            });
          }
          return f;
        });
        return Promise.all(jobs).then(function(filesOut){
          return {
            docs: docs,
            notes: notes.map(function(rec){
              var c = {};
              Object.keys(rec).forEach(function(k){ c[k] = rec[k]; });
              if (Array.isArray(c.strokes)) {
                c.strokes = c.strokes.map(function(st){
                  if (!st || !Array.isArray(st.pts)) return st;
                  var s = {};
                  Object.keys(st).forEach(function(k){ s[k] = st[k]; });
                  s.pts = squeezePts(st.pts);
                  return s;
                });
                c.__dq = 1;
              }
              return c;
            }),
            folders: folders,
            files: filesOut
          };
        });
      });
    });
    }).catch(function(){ return null; });
  }

  function writeWB(wb){
    if (!wb) return Promise.resolve();
    return dbVersion('rafeeq-wb', 2).then(function(ver){
    return openDB('rafeeq-wb', ver, [
      {name:'docs', opts:{keyPath:'id'}},
      {name:'files', opts:{keyPath:'id'}},
      {name:'notes', opts:{keyPath:'key'}},
      {name:'folders', opts:{keyPath:'id'}}
    ]).then(function(db){
      var notes = (wb.notes || []).map(function(rec){
        var c = {};
        Object.keys(rec).forEach(function(k){ if (k !== '__dq') c[k] = rec[k]; });
        if (rec.__dq && Array.isArray(rec.strokes)) {
          c.strokes = rec.strokes.map(function(st){
            if (!st || !Array.isArray(st.pts)) return st;
            var s = {};
            Object.keys(st).forEach(function(k){ if (k !== 'pts') s[k] = st[k]; });
            s.pts = expandPts(st.pts);
            return s;
          });
        }
        return c;
      });
      var files = (wb.files || []).map(function(rec){
        var r = {};
        Object.keys(rec).forEach(function(k){ if (k !== '__blob') r[k] = rec[k]; });
        if (rec.__blob) { var bl = dataURLtoBlob(rec.__blob); if (bl) r.blob = bl; }
        return r;
      });
      var plan = [['docs', wb.docs || []], ['notes', notes], ['folders', wb.folders || []], ['files', files]];
      return new Promise(function(res){
        var left = plan.length;
        function fin(){ if (--left <= 0) { db.close(); res(); } }
        plan.forEach(function(pair){
          try {
            var t = db.transaction(pair[0], 'readwrite');
            var st = t.objectStore(pair[0]);
            st.clear();
            pair[1].forEach(function(rec){ try { st.put(rec); } catch(e){} });
            t.oncomplete = fin; t.onerror = fin;
          } catch(e){ fin(); }
        });
      });
    });
    }).catch(function(){});
  }

  function readRem(){
    return dbVersion('rafeeq-rem', 1).then(function(ver){
    return openDB('rafeeq-rem', ver, [{name:'k'}]).then(function(db){
      return new Promise(function(res){
        try {
          var t = db.transaction('k', 'readonly');
          var rq = t.objectStore('k').get('list');
          rq.onsuccess = function(){ db.close(); res(rq.result || null); };
          rq.onerror = function(){ db.close(); res(null); };
        } catch(e){ db.close(); res(null); }
      });
    });
    }).catch(function(){ return null; });
  }
  function writeRem(list){
    if (!list) return Promise.resolve();
    return dbVersion('rafeeq-rem', 1).then(function(ver){
    return openDB('rafeeq-rem', ver, [{name:'k'}]).then(function(db){
      return new Promise(function(res){
        try {
          var t = db.transaction('k', 'readwrite');
          t.objectStore('k').put(list, 'list');
          t.oncomplete = function(){ db.close(); res(); };
          t.onerror = function(){ db.close(); res(); };
        } catch(e){ db.close(); res(); }
      });
    });
    }).catch(function(){});
  }

  /* ---------- pack ---------- */
  function pack(){
    var ls = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('xf-') === 0) continue;
        if (k === 'timer-run.v1' || k === 'break-run.v1') continue;
        var _v = localStorage.getItem(k); if (_v !== null) ls[k] = _v;
      }
    } catch(e){}
    return Promise.all([readWB(), readRem()]).then(function(r){
      return { v: 2, at: new Date().toISOString(), app: 'rafeeq', ls: ls, wb: r[0], rem: r[1] };
    });
  }

  function makeCode(p){
    var json = JSON.stringify(p);
    return zip(json).then(function(u8){
      if (u8 && u8.length && u8.length < json.length) return { code: 'RD1G' + b64(u8), raw: json.length, packed: u8.length };
      return { code: 'RD1U' + b64(new TextEncoder().encode(json)), raw: json.length, packed: json.length };
    });
  }

  function parseCode(text){
    var t = String(text || '').replace(/\s+/g, '');
    if (!t) throw new Error('empty');
    if (t.slice(0, 3) !== 'RD1') throw new Error('prefix');
    var mode = t.charAt(3), body = t.slice(4);
    if (!body) throw new Error('short');
    if (mode !== 'G' && mode !== 'U') throw new Error('prefix');
    if (mode === 'U') {
      try { return Promise.resolve(JSON.parse(new TextDecoder().decode(unb64(body)))); }
      catch(e){ throw new Error('bad'); }
    }
    var u8;
    try { u8 = unb64(body); } catch(e){ throw new Error('bad'); }
    return unzip(u8).then(function(json){
      var p;
      try { p = JSON.parse(json); } catch(e){ throw new Error('bad'); }
      return p;
    });
  }

  /* ---------- send ---------- */
  function sendFlow(){
    open('انقل بياناتي');
    msg('<p>هجمع كل اللي على الجهاز ده: الاسم والمهام والسلسلة والسجل والإعدادات، والتذكيرات، والسبورات بكل اللي جواها (الرسم والملاحظات والصور وملفات PDF).</p><p>الكود ده هو بياناتك: خزّنيه في ملاحظة، أو ابعتيها لنفسك، وبعدين الزقيه على الجهاز التاني.</p><p class="cap">من غير نت ومن غير سيرفر. القرآن المنزّل وصور المصحف مش جوه الكود — بيتنزّلوا تاني على الجهاز الجديد.</p>');
    btn('طلّعي الكود', 'main', doSend);
    btn('إلغاء', '', close);
  }

  function counts(p){
    var wb = p.wb || {};
    var docs = wb.docs || [], notes = wb.notes || [], files = wb.files || [];
    var strokes = 0;
    notes.forEach(function(n){ strokes += (n.strokes || []).length; });
    return { boards: docs.length, pages: notes.length, strokes: strokes, files: files.length, noWb: !p.wb };
  }

  function doSend(){
    A.innerHTML = '';
    msg('<p>بجهّز البيانات…</p>');
    pack().then(function(p){
      var json = JSON.stringify(p);
      if (json.length > PACK_MAX) { var e = new Error('huge'); e.size = json.length; throw e; }
      return makeCode(p).then(function(r){
        var c = counts(p);
        r.boards = c.boards; r.pages = c.pages; r.strokes = c.strokes; r.files = c.files; r.noWb = c.noWb;
        return r;
      });
    }).then(function(r){
      var tooLong = r.code.length > CODE_MAX;
      var info = 'السبورات: ' + r.boards + ' · صفحات: ' + r.pages + ' · خطوط: ' + r.strokes + (r.files ? ' · ملفات: ' + r.files : '');
      if (r.noWb) info += ' · <b>مش عارف أقرا سبورات الجهاز ده</b>';
      if (tooLong) {
        msg('<p>البيانات دي كبيرة على كود يتلزق (فيها ملفات أو صور كبيرة في السبورات).</p><p>أحسن طريقة: احفظيها كملف، وابعتي الملف لنفسك، وعلى الجهاز التاني افتحيه من «استقبل بيانات».</p>'
          + '<div id="xfSize">البيانات بعد الضغط: ' + kb(r.packed) + ' · ' + info + '</div>');
        A.innerHTML = '';
        btn('احفظيها كملف', 'main', function(){ saveFile(r.code); });
        btn('تمّ', '', close);
        return;
      }
      msg('<p>الكود جاهز. انسخيه، وخزّنيه في ملاحظة أو ابعتيها لنفسك، وبعدين الزقيه على الجهاز التاني.</p>'
        + '<textarea id="xfCodeBox" readonly spellcheck="false">' + r.code + '</textarea>'
        + '<div id="xfSize">الكود: ' + r.code.length.toLocaleString('en-US') + ' حرف · البيانات بعد الضغط: ' + kb(r.packed) + ' · ' + info + '</div>');
      A.innerHTML = '';
      btn('انسخي الكود', 'main', function(ev){
        var b = ev.currentTarget;
        try {
          navigator.clipboard.writeText(r.code).then(function(){ b.textContent = 'اتنسخ ✓'; }, function(){ selectBox(); b.textContent = 'علّميه بإيدك'; });
        } catch(e){ selectBox(); b.textContent = 'علّميه بإيدك'; }
      });
      btn('احفظيها كملف', '', function(){ saveFile(r.code); });
      btn('تمّ', '', close);
    }).catch(function(e){
      A.innerHTML = '';
      if (String(e.message) === 'huge') {
        msg('<p>بياناتك أكبر من إنها تتنقل (أكتر من ١٢ ميجا). غالبًا فيه ملفات كبيرة قوي جوه السبورات.</p>');
      } else {
        msg('<p>حصلت مشكلة وأنا بجهّز البيانات. جرّبي تاني.</p>');
      }
      btn('جرّبي تاني', 'main', doSend);
      btn('إغلاق', '', close);
    });
  }

  function selectBox(){
    var t = document.getElementById('xfCodeBox');
    if (!t) return;
    try { t.focus(); t.select(); } catch(e){}
  }

  function saveFile(code){
    try {
      var d = new Date();
      var name = 'rafeeq-data-' + d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') + '.txt';
      var blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function(){ try { URL.revokeObjectURL(a.href); a.remove(); } catch(e){} }, 2000);
    } catch(e){}
  }

  /* ---------- receive ---------- */
  function recvFlow(){
    open('استقبل بيانات');
    msg('<p>الصقي الكود اللي طلع على الجهاز التاني، أو افتحي الملف اللي حفظتيه.</p>'
      + '<textarea id="xfIn" spellcheck="false" placeholder="RD1G…" style="height:110px"></textarea>'
      + '<p class="cap">لو الكود ناقص، هيقولك. اتأكدي إنك نسختيه كله من أوله لآخره.</p>');
    btn('استرجعي بياناتي', 'main', function(){ doRecv(document.getElementById('xfIn').value); });
    var lab = document.createElement('label');
    lab.className = 'xfbtn'; lab.setAttribute('for', 'xfFile'); lab.textContent = 'اختاري ملف فيه الكود';
    A.appendChild(lab);
    var fi = document.createElement('input');
    fi.type = 'file'; fi.id = 'xfFile'; fi.accept = '.txt,text/plain'; fi.style.display = 'none';
    fi.onchange = function(){
      var f = fi.files && fi.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function(){ doRecv(String(fr.result || '')); };
      fr.onerror = function(){ msg('<p>مش عارفة أقرا الملف ده. جرّبي ملف تاني.</p>'); };
      fr.readAsText(f);
    };
    A.appendChild(fi);
    btn('إلغاء', '', close);
  }

  function doRecv(text){
    var t = String(text || '').trim();
    if (!t) { msg('<p>مفيش كود. الزقي الكود الأول أو اختاري الملف.</p>'); return; }
    A.innerHTML = '';
    msg('<p>بفكّ الكود…</p>');
    Promise.resolve().then(function(){ return parseCode(t); }).then(function(p){
      if (!p || !p.ls) throw new Error('bad');
      if (p.v && p.v > 2) throw new Error('newer');
      var name = localName();
      if (hasLocal()) {
        msg('<p><b>الجهاز ده فيه بيانات بالفعل' + (name ? ' (الاسم: ' + esc(name) + ')' : '') + '.</b></p><p>لو كمّلتِ، البيانات اللي فيه هتتبدّل باللي جاية من الكود، ومش هينفع ترجعيها.</p><p class="cap">تحبي تكمّلي؟</p>');
        A.innerHTML = '';
        btn('كمّلي واستبدلي', 'danger', function(){ applyPack(p); });
        btn('إلغاء', '', close);
      } else {
        applyPack(p);
      }
    }).catch(function(e){
      A.innerHTML = '';
      var m = String(e && e.message || '');
      if (m === 'newer') msg('<p>الملف ده من نسخة أحدث من التطبيق. دوّري على تحديث في الإعدادات (أو اقفلي التطبيق وافتحيه) وبعدين استورديه تاني.</p>');
      else if (m === 'prefix') msg('<p>الكود ده مش من رفيق الدرب. الكود الصح بيبدأ بـ RD1.</p>');
      else if (m === 'empty') msg('<p>مفيش كود. الزقي الكود الأول أو اختاري الملف.</p>');
      else if (m === 'short') msg('<p>الكود ناقص. اتأكدي إنك نسختيه كله من أوله لآخره.</p>');
      else msg('<p>الكود ناقص أو فيه حاجة غلط، فمقدرتش أرجّع البيانات. جرّبي تنسخيه تاني كله، أو استخدمي الملف.</p>');
      btn('جرّبي تاني', 'main', recvFlow);
      btn('إغلاق', '', close);
    });
  }

  function applyPack(p){
    msg('<p>بسترجع البيانات…</p>');
    A.innerHTML = '';
    var keys = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('xf-') !== 0) keys.push(k);
      }
    } catch(e){}
    keys.forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} });
    var ls = p.ls || {};
    Object.keys(ls).forEach(function(k){ try { localStorage.setItem(k, ls[k]); } catch(e){} });
    var want = counts(p);
    Promise.all([writeWB(p.wb), writeRem(p.rem)]).then(function(){
      return readWB().then(function(back){
        var got = back ? counts({ wb: back }) : { boards: 0, pages: 0, strokes: 0, files: 0 };
        A.innerHTML = '';
        if (want.boards > 0 && got.boards === 0) {
          msg('<p><b>البيانات وصلت بس السبورات مش اتكتبت على الجهاز.</b></p><p>جرّبي تاني، ولو حصل تاني اقفلي التطبيق وافتحيه وبعدين استوردي الملف من جديد.</p>'
            + '<p class="cap">المطلوب: ' + want.boards + ' سبورة · ' + want.pages + ' صفحة · ' + want.strokes + ' خط. اللي اتكتب: ' + got.boards + ' سبورة.</p>');
          btn('جرّبي تاني', 'main', recvFlow);
          btn('إغلاق', '', close);
          return;
        }
        msg('<p><b>تمّ النقل ✓</b></p><p>وصل الاسم والمهام والسلسلة والسجل والإعدادات والتذكيرات.</p>'
          + (want.boards ? '<p>السبورات: ' + got.boards + ' سبورة · ' + got.pages + ' صفحة · ' + got.strokes + ' خط' + (got.files ? ' · ' + got.files + ' ملف' : '') + '.</p>' : '')
          + '<p class="cap">القرآن اللي منزّلته وصور المصحف مش جوه الكود — بيتنزّلوا تاني على الجهاز ده من نفس الأزرار.</p>'
          + '<p>اقفلي التطبيق وافتحيه تاني عشان تظهر بالشكل الجديد.</p>');
        btn('افتحيه من جديد', 'main', function(){ location.reload(); });
      });
    });
  }

  var sb = document.getElementById('xfSendBtn');
  var rb = document.getElementById('xfRecvBtn');
  if (sb) sb.onclick = sendFlow;
  if (rb) rb.onclick = recvFlow;
})();
