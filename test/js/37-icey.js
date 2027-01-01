/* 37-icey — ركن Icey: مكعب تلج بيتنفس وبيسيح بالراحة مع التايمر.
   SVG + CSS بس، مفيش أي صورة ولا ملف خارجي. */
(function(){
  if (document.getElementById('tabIcey')) return;

  var KEY = 'icey.v1';
  var MIN = 30, MAX = 360, STEP = 30;
  var BASE_Y = 250, FULL_H = 168, FULL_W = 118;

  var AR = function(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  function rd(k, d){ try{ var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } }
  function wr(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }

  function fmt(mins){
    var h = mins / 60;
    if (h === 0.5) return 'نص ساعة';
    if (h === 1) return 'ساعة';
    if (h === 1.5) return 'ساعة ونص';
    if (h === 2) return 'ساعتين';
    if (h === 2.5) return 'ساعتين ونص';
    if (h % 1 === 0) return AR(h) + ' ساعات';
    return AR(Math.floor(h)) + ' ساعات ونص';
  }
  function mmss(sec){
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return AR(m) + ':' + AR((s < 10 ? '0' : '') + s);
  }

  var S = rd(KEY, null) || { min: 90, start: 0, elapsed: 0, running: false, sound: false };
  if (typeof S.min !== 'number' || S.min < MIN || S.min > MAX) S.min = 90;
  S.elapsed = S.elapsed || 0; S.start = S.start || 0; S.running = !!S.running;

  /* ---------- الشاشة ---------- */
  var panel = document.createElement('div');
  panel.id = 'tabIcey';
  panel.style.display = 'none';
  panel.innerHTML =
    '<div class="iceywrap">'
  +   '<h1>Icey <span class="iceyflake">❄</span></h1>'
  +   '<p class="cap">حرّكي الشريط تختاري قد إيه هتذاكري، والمكعب هيطول ويقصر معاك. أول ما تبدئي، المكعب يسيح بالراحة مع الوقت — مش بينقص فجأة. دوسي عليه بين كل شوية، هيتنفس ويجيب مية.</p>'
  +   '<div class="iceycard">'
  +     '<div class="iceyrow"><b>كام ساعة؟</b><span id="icVal" class="iceyval">ساعة ونص</span></div>'
  +     '<input id="icRange" class="iceyrange" type="range" min="' + MIN + '" max="' + MAX + '" step="' + STEP + '" value="' + S.min + '" aria-label="عدد ساعات المذاكرة">'
  +     '<div class="iceyscale"><span>نص ساعة</span><span>٦ ساعات</span></div>'
  +   '</div>'
  +   '<div class="iceystage" id="icStage">'
  +     '<svg id="icSvg" viewBox="0 0 220 300" width="100%" height="100%" role="img" aria-label="مكعب تلج بيسيح">'
  +       '<defs>'
  +         '<linearGradient id="icGrad" x1="0" y1="0" x2="0" y2="1">'
  +           '<stop offset="0" stop-color="#f4fdff"/><stop offset="0.45" stop-color="#d7f2fb"/><stop offset="1" stop-color="#a9dff2"/>'
  +         '</linearGradient>'
  +         '<linearGradient id="icTop" x1="0" y1="0" x2="1" y2="1">'
  +           '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3f7ff"/>'
  +         '</linearGradient>'
  +         '<radialGradient id="icShine" cx="0.3" cy="0.2" r="0.7">'
  +           '<stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>'
  +         '</radialGradient>'
  +       '</defs>'
  +       '<ellipse id="icPuddle" cx="110" cy="256" rx="34" ry="7" fill="#bfe9f7" opacity="0.75"></ellipse>'
  +       '<ellipse id="icPuddle2" cx="110" cy="256" rx="22" ry="4" fill="#8fd6ee" opacity="0.55"></ellipse>'
  +       '<g id="icBreath">'
  +         '<polygon id="icTopFace" points="" fill="url(#icTop)" stroke="#bfe6f5" stroke-width="1.5"></polygon>'
  +         '<rect id="icBody" x="51" y="82" width="118" height="168" rx="12" fill="url(#icGrad)" stroke="#bfe6f5" stroke-width="1.5"></rect>'
  +         '<rect id="icShine" x="64" y="96" width="26" height="110" rx="12" fill="url(#icShine)"></rect>'
  +         '<circle id="icB1" cx="112" cy="200" r="3" fill="#ffffff" opacity="0.8"></circle>'
  +         '<circle id="icB2" cx="96" cy="150" r="2" fill="#ffffff" opacity="0.65"></circle>'
  +       '</g>'
  +       '<g id="icDrops"></g>'
  +     '</svg>'
  +   '</div>'
  +   '<div class="iceytime"><b id="icLeft">ساعة ونص</b><span id="icState">جاهز</span></div>'
  +   '<div class="iceybtns">'
  +     '<button id="icGo" type="button" class="iceygo">ابدأ</button>'
  +     '<button id="icReset" type="button" class="iceyghost">صفّر</button>'
  +     '<button id="icSound" type="button" class="iceyghost" aria-pressed="false">🔇 صوت</button>'
  +   '</div>'
  +   '<p class="cap iceyhint">نصيحة: خليها على التاب أو الموبايل جانبك، ولمّا تحسي إنك هتسيبي المذاكرة دوسي على المكعب مرة.</p>'
  + '</div>';
  var main = document.querySelector('main') || document.body;
  main.appendChild(panel);

  /* ---------- ستايل ---------- */
  (function(){
    if (document.getElementById('iceyStyle')) return;
    var st = document.createElement('style');
    st.id = 'iceyStyle';
    st.textContent = [
      '.iceywrap{max-width:520px;margin:0 auto;padding:6px 2px 40px;text-align:right}',
      '.iceywrap h1{font-size:26px;margin:6px 0 4px}',
      '.iceyflake{color:#7fd0ea}',
      '.iceycard{background:#fff;border:1px solid #e2eef4;border-radius:16px;padding:12px 14px;margin-top:10px;box-shadow:0 1px 2px rgba(16,54,72,.05)}',
      '.iceyrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}',
      '.iceyval{background:#eaf8fd;color:#166b86;border-radius:999px;padding:3px 12px;font-size:13px}',
      '.iceyrange{width:100%;-webkit-appearance:none;appearance:none;height:6px;border-radius:99px;background:linear-gradient(90deg,#bfe9f7,#7fd0ea);outline:none}',
      '.iceyrange::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid #48b6d8;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15)}',
      '.iceyrange::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#fff;border:3px solid #48b6d8;cursor:pointer}',
      '.iceyscale{display:flex;justify-content:space-between;font-size:11px;color:#8aa4b1;margin-top:4px}',
      '.iceystage{position:relative;height:300px;margin:6px 0 0;display:flex;align-items:center;justify-content:center}',
      '.iceystage svg{max-height:300px;cursor:pointer;-webkit-tap-highlight-color:transparent}',
      '#icBreath{transform-origin:110px 250px;animation:icb 3.6s ease-in-out infinite alternate}',
      '@keyframes icb{from{transform:translateY(0) scale(1,1)}to{transform:translateY(-3px) scale(1.015,1.03)}}',
      '.iceystage.touch #icBreath{animation:ict .55s ease-out}',
      '@keyframes ict{0%{transform:translateY(0) rotate(0)}25%{transform:translateY(-7px) rotate(-2.4deg) scale(1.03,0.97)}55%{transform:translateY(2px) rotate(1.8deg) scale(0.98,1.03)}100%{transform:translateY(0) rotate(0)}}',
      '.iceytime{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:4px}',
      '.iceytime b{font-size:24px;color:#166b86}',
      '.iceytime span{font-size:12px;color:#8aa4b1}',
      '.iceybtns{display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap}',
      '.iceygo{background:#166b86;color:#fff;border:none;border-radius:12px;padding:11px 26px;font-size:15px;cursor:pointer}',
      '.iceyghost{background:#f2f9fc;color:#166b86;border:1px solid #d7ebf3;border-radius:12px;padding:11px 16px;font-size:14px;cursor:pointer}',
      '.iceyhint{margin-top:14px;font-size:11px;color:#9db3be;text-align:center}',
      '@media (max-width:420px){.iceystage{height:260px}.iceywrap h1{font-size:22px}}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  var svg = panel.querySelector('#icSvg');
  var stage = panel.querySelector('#icStage');
  var bodyEl = panel.querySelector('#icBody');
  var topEl = panel.querySelector('#icTopFace');
  var shineEl = panel.querySelector('#icShine');
  var pud = panel.querySelector('#icPuddle');
  var pud2 = panel.querySelector('#icPuddle2');
  var drops = panel.querySelector('#icDrops');
  var range = panel.querySelector('#icRange');
  var valEl = panel.querySelector('#icVal');
  var leftEl = panel.querySelector('#icLeft');
  var stateEl = panel.querySelector('#icState');
  var goBtn = panel.querySelector('#icGo');
  var resetBtn = panel.querySelector('#icReset');
  var soundBtn = panel.querySelector('#icSound');

  function totalMs(){ return S.min * 60000; }
  function melted(){ return Math.max(0, Math.min(1, S.elapsed / totalMs())); }

  /* ---------- الرسم ---------- */
  function draw(){
    var f = melted();
    /* حجم المكعب الأساسي بيعتمد على عدد الساعات المختار، وبعدين بيسيح منه */
    var sel = (S.min - MIN) / (MAX - MIN);
    var baseH = FULL_H * (0.34 + 0.66 * sel);
    var baseW = FULL_W * (0.84 + 0.16 * sel);
    var h = baseH * (1 - 0.86 * f);
    var w = baseW * (1 + 0.34 * f);
    var y = BASE_Y - h;
    var x = 110 - w / 2;
    var rx = 12 + 10 * f;
    bodyEl.setAttribute('x', x.toFixed(1));
    bodyEl.setAttribute('y', y.toFixed(1));
    bodyEl.setAttribute('width', w.toFixed(1));
    bodyEl.setAttribute('height', h.toFixed(1));
    bodyEl.setAttribute('rx', rx.toFixed(1));
    var ox = 10 * (1 - 0.6 * f), oy = 14 * (1 - 0.75 * f);
    topEl.setAttribute('points',
      (x + ox).toFixed(1) + ',' + (y - oy).toFixed(1) + ' ' +
      (x + w + ox).toFixed(1) + ',' + (y - oy).toFixed(1) + ' ' +
      (x + w).toFixed(1) + ',' + y.toFixed(1) + ' ' +
      x.toFixed(1) + ',' + y.toFixed(1));
    shineEl.setAttribute('x', (x + 13).toFixed(1));
    shineEl.setAttribute('y', (y + 14).toFixed(1));
    shineEl.setAttribute('height', Math.max(6, h * 0.62).toFixed(1));
    shineEl.setAttribute('opacity', (0.85 - 0.5 * f).toFixed(2));
    var prx = 30 + 62 * f, pry = 6 + 8 * f;
    pud.setAttribute('rx', prx.toFixed(1)); pud.setAttribute('ry', pry.toFixed(1));
    pud2.setAttribute('rx', (prx * 0.6).toFixed(1)); pud2.setAttribute('ry', (pry * 0.55).toFixed(1));
    pud.setAttribute('opacity', (0.6 + 0.3 * f).toFixed(2));
  }

  function paintText(){
    valEl.textContent = fmt(S.min);
    var left = Math.max(0, totalMs() - S.elapsed);
    leftEl.textContent = S.running ? mmss(left / 1000) : fmt(S.min);
    stateEl.textContent = S.running ? 'بيسيح…' : (S.elapsed > 0 ? 'متوقّف' : 'جاهز');
    goBtn.textContent = S.running ? 'وقّف' : (S.elapsed > 0 ? 'كمّل' : 'ابدأ');
  }

  function paint(){ draw(); paintText(); }

  /* ---------- التايمر ---------- */
  var tmr = null;
  function tick(){
    if (!S.running) return;
    S.elapsed = Math.min(totalMs(), Date.now() - S.start);
    if (S.elapsed >= totalMs()){
      S.running = false; S.elapsed = totalMs(); S.start = 0;
      wr(KEY, S); paint(); stateEl.textContent = 'خلصت ✓'; return;
    }
    wr(KEY, S);
    paint();
  }
  function startTimer(){
    if (S.running){ S.running = false; wr(KEY, S); stopTicker(); paint(); return; }
    if (S.elapsed >= totalMs()) S.elapsed = 0;
    S.start = Date.now() - S.elapsed;
    S.running = true; wr(KEY, S); startTicker(); paint();
  }
  function startTicker(){ stopTicker(); tmr = setInterval(tick, 500); }
  function stopTicker(){ if (tmr){ clearInterval(tmr); tmr = null; } }

  /* ---------- صوت خفيف (اختياري) ---------- */
  var actx = null;
  function plink(){
    if (!S.sound) return;
    try{
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
      o.type = 'sine'; o.frequency.value = 1180 + Math.random() * 260;
      f.type = 'lowpass'; f.frequency.value = 2600;
      g.gain.setValueAtTime(0.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.05, actx.currentTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.32);
      o.connect(f); f.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.34);
    }catch(e){}
  }

  /* ---------- لمسة: تنفّس + قطرة ---------- */
  function drop(){
    for (var k = 0; k < 3; k++) setTimeout(oneDrop, k * 90);
    pudPulse();
    plink();
  }
  function pudPulse(){
    var rx0 = parseFloat(pud.getAttribute('rx')) || 30;
    var t0 = Date.now();
    (function anim(){
      var p = Math.min(1, (Date.now() - t0) / 520);
      var k2 = Math.sin(p * Math.PI) * 6;
      pud.setAttribute('rx', (rx0 + k2).toFixed(1));
      if (p < 1) requestAnimationFrame(anim);
      else pud.setAttribute('rx', rx0.toFixed(1));
    })();
  }
  function oneDrop(){
    var f = melted();
    var w = FULL_W * (1 + 0.34 * f);
    var cx = 110 + (Math.random() - 0.5) * w * 0.6;
    var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', cx.toFixed(1));
    c.setAttribute('cy', (BASE_Y - 6).toFixed(1));
    c.setAttribute('r', '3.2');
    c.setAttribute('fill', '#9fdcf0');
    c.setAttribute('opacity', '0.95');
    drops.appendChild(c);
    var t0 = Date.now();
    (function anim(){
      var p = Math.min(1, (Date.now() - t0) / 620);
      c.setAttribute('cy', (BASE_Y - 6 + p * 12).toFixed(1));
      c.setAttribute('r', (3.2 - 1.4 * p).toFixed(1));
      c.setAttribute('opacity', (0.95 * (1 - p)).toFixed(2));
      if (p < 1) requestAnimationFrame(anim);
      else if (c.parentNode) c.parentNode.removeChild(c);
    })();
    stage.classList.remove('touch');
    void stage.offsetWidth;
    stage.classList.add('touch');
    setTimeout(function(){ stage.classList.remove('touch'); }, 620);
  }
  svg.addEventListener('click', drop);
  svg.addEventListener('touchstart', function(e){ e.preventDefault(); drop(); }, { passive: false });

  /* ---------- الشريط ---------- */
  range.addEventListener('input', function(){
    S.min = parseInt(range.value, 10) || 90;
    if (S.elapsed > totalMs()) S.elapsed = 0;
    if (S.running){ S.start = Date.now() - S.elapsed; }
    wr(KEY, S); paint();
  });

  goBtn.addEventListener('click', startTimer);
  resetBtn.addEventListener('click', function(){
    S.running = false; S.elapsed = 0; S.start = 0; stopTicker(); wr(KEY, S); paint();
  });
  soundBtn.addEventListener('click', function(){
    S.sound = !S.sound; wr(KEY, S);
    soundBtn.textContent = S.sound ? '🔊 صوت' : '🔇 صوت';
    soundBtn.setAttribute('aria-pressed', S.sound ? 'true' : 'false');
    if (S.sound) plink();
  });

  /* ---------- القايمة الجانبية ---------- */
  function addDrawer(){
    var d = document.getElementById('drawer');
    if (!d || d.querySelector('[data-go="icey"]')) return true;
    var b = document.createElement('button');
    b.className = 'dritem';
    b.setAttribute('data-go', 'icey');
    b.innerHTML = '<span class="dri">🧊</span>Icey';
    var anchor = d.querySelector('[data-go="dream"]') || d.querySelector('[data-go="camps"]');
    if (anchor && anchor.parentNode === d) d.insertBefore(b, anchor.nextSibling);
    else d.appendChild(b);
    return true;
  }
  var tries = 0;
  (function again(){ if (!addDrawer() && tries++ < 40) setTimeout(again, 150); })();

  /* ---------- التبويب ---------- */
  var prevShow = window.showTab;
  window.showTab = function(k){
    try{
      if (k === 'icey'){ panel.style.display = 'block'; window.scrollTo(0, 0); }
      else panel.style.display = 'none';
    }catch(e){}
    if (typeof prevShow === 'function') return prevShow.apply(this, arguments);
  };

  /* ---------- الإقلاع ---------- */
  range.value = S.min;
  soundBtn.textContent = S.sound ? '🔊 صوت' : '🔇 صوت';
  soundBtn.setAttribute('aria-pressed', S.sound ? 'true' : 'false');
  if (S.running){
    if (!S.start) S.start = Date.now() - S.elapsed;
    S.elapsed = Math.min(totalMs(), Date.now() - S.start);
    if (S.elapsed >= totalMs()){ S.running = false; S.start = 0; wr(KEY, S); }
  }
  paint();
  if (S.running) startTicker();
})();
