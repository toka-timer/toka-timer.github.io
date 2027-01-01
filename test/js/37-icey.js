/* 37-icey — ركن Icey: مكعب تلج كارتوني بيتنفس وبيسيح على طبق مع التايمر.
   SVG + CSS بس، مفيش أي صورة ولا ملف خارجي. */
(function(){
  if (document.getElementById('tabIcey')) return;

  var KEY = 'icey.v1';
  var MIN = 30, MAX = 360, STEP = 30;
  var BASE_Y = 246, FULL_H = 168, FULL_W = 118;
  var VB_TOP = 30, VB_H = 260;
  var PLATE_Y = 256;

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
    var hh = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (hh > 0) return AR(hh) + ':' + AR((m < 10 ? '0' : '') + m) + ':' + AR((s < 10 ? '0' : '') + s);
    return AR(m) + ':' + AR((s < 10 ? '0' : '') + s);
  }

  var S = rd(KEY, null) || { min: 90, start: 0, elapsed: 0, running: false, sound: false };
  if (typeof S.min !== 'number' || S.min < MIN || S.min > MAX) S.min = 90;
  S.elapsed = S.elapsed || 0; S.start = S.start || 0; S.running = !!S.running;

  /* كلام Icey — مصري بسيط يصلح لأي طالب (مذكر) */
  var LINES = {
    ready:   ['يلا بينا، أنا مستنيك.', 'أنا مستعد، ابدأ لمّا تحب.'],
    early:   ['كمّل، أنا معاك.', 'خطوة خطوة، إحنا كويسين.'],
    halfway: ['شغل حلو، فضل شوية.', 'فضل شوية وخلصنا، كمّل.'],
    low:     ['أنا بسيح، متسيبنيش أسيح على الفاضي.', 'لسه في وقت، خلّص اللي في إيدك.'],
    done:    ['خلصنا! برافو عليك.'],
    tap:     ['أيوه كده، كمّل.', 'أهلاً بيك، كمّل بقى.']
  };
  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- الشاشة ---------- */
  var EYE = '<g class="icmood"><g class="icblink">'
    + '<ellipse rx="13" ry="15" fill="#ffffff" stroke="#a9dcee" stroke-width="1.6"></ellipse>'
    + '<circle cy="1.4" r="6.6" fill="#16394a"></circle>'
    + '<circle cx="-2.8" cy="-2.6" r="2.6" fill="#ffffff" opacity="0.96"></circle>'
    + '<circle cx="3.1" cy="3.4" r="1.3" fill="#ffffff" opacity="0.6"></circle>'
    + '</g></g>';
  var ARM = function(s){ return '<g class="icsway icsway' + s + '"><g id="icArm' + s + 'b">'
    + '<rect x="-6" y="-3" width="12" height="24" rx="6" fill="url(#icGrad)" stroke="#bfe6f5" stroke-width="1.4"></rect>'
    + '<circle cy="-2" r="5.4" fill="#f2fcff" stroke="#bfe6f5" stroke-width="1.2"></circle>'
    + '</g></g>'; };
  var panel = document.createElement('div');
  panel.id = 'tabIcey';
  panel.style.display = 'none';
  panel.innerHTML =
    '<div class="iceywrap">'
  +   '<h1>Icey <span class="iceyflake">❄</span></h1>'
  +   '<p class="cap">حرّكي الشريط تختاري قد إيه هتذاكري، والمكعب هيطول ويقصر معاك. أول ما تبدئي يسيح بالراحة على الطبق — ودوسي عليه بين كل شوية.</p>'
  +   '<div class="iceycard">'
  +     '<div class="iceyrow"><b>كام ساعة؟</b><span id="icVal" class="iceyval">ساعة ونص</span></div>'
  +     '<input id="icRange" class="iceyrange" type="range" min="' + MIN + '" max="' + MAX + '" step="' + STEP + '" value="' + S.min + '" aria-label="عدد ساعات المذاكرة">'
  +     '<div class="iceyscale"><span>نص ساعة</span><span>٦ ساعات</span></div>'
  +   '</div>'
  +   '<div class="iceybtns">'
  +     '<button id="icGo" type="button" class="iceygo">ابدأ</button>'
  +     '<button id="icReset" type="button" class="iceyghost">صفّر</button>'
  +     '<button id="icSound" type="button" class="iceyghost" aria-pressed="false">🔇 صوت</button>'
  +   '</div>'
  +   '<div class="iceystage" id="icStage">'
  +     '<div class="iceysay" id="icSay"><span id="icSayTxt">يلا بينا، أنا مستنيك.</span></div>'
  +     '<svg id="icSvg" viewBox="-30 30 280 260" width="100%" height="100%" role="img" aria-label="مكعب تلج بيسيح على طبق">'
  +       '<defs>'
  +         '<linearGradient id="icGrad" x1="0" y1="0" x2="0.2" y2="1">'
  +           '<stop offset="0" stop-color="#ffffff"/><stop offset="0.4" stop-color="#e9faff"/>'
  +           '<stop offset="0.78" stop-color="#c7ecf9"/><stop offset="1" stop-color="#a9dff2"/>'
  +         '</linearGradient>'
  +         '<linearGradient id="icTop" x1="0" y1="0" x2="1" y2="1">'
  +           '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3f7ff"/>'
  +         '</linearGradient>'
  +         '<radialGradient id="icShine" cx="0.32" cy="0.18" r="0.75">'
  +           '<stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>'
  +         '</radialGradient>'
  +         '<radialGradient id="icBlush">'
  +           '<stop offset="0" stop-color="#ff9db4" stop-opacity="0.8"/><stop offset="1" stop-color="#ff9db4" stop-opacity="0"/>'
  +         '</radialGradient>'
  +         '<linearGradient id="icPlateG" x1="0" y1="0" x2="0" y2="1">'
  +           '<stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dceff8"/>'
  +         '</linearGradient>'
  +         '<linearGradient id="icWaterG" x1="0" y1="0" x2="0" y2="1">'
  +           '<stop offset="0" stop-color="#a9e6f8"/><stop offset="1" stop-color="#6cc8e6"/>'
  +         '</linearGradient>'
  +         '<clipPath id="icPlateClip"><ellipse cx="110" cy="' + (PLATE_Y - 1) + '" rx="56" ry="9"></ellipse></clipPath>'
  +       '</defs>'
  +       '<g id="icPlateWrap"><g id="icPlate">'
  +         '<ellipse cx="110" cy="' + (PLATE_Y + 16) + '" rx="58" ry="8" fill="#a9cfdf" opacity="0.42"></ellipse>'
  +         '<ellipse id="icPlateOuter" cx="110" cy="' + PLATE_Y + '" rx="61" ry="15" fill="url(#icPlateG)" stroke="#9bcede" stroke-width="1.9"></ellipse>'
  +         '<ellipse id="icPlateIn" cx="110" cy="' + (PLATE_Y - 1) + '" rx="56" ry="9" fill="#bfe4f4"></ellipse>'
  +         '<g clip-path="url(#icPlateClip)"><g id="icWaterG">'
  +           '<ellipse id="icWater" cx="110" cy="' + (PLATE_Y + 1) + '" rx="12" ry="2.6" fill="url(#icWaterG)"></ellipse>'
  +           '<ellipse id="icWater2" cx="110" cy="' + (PLATE_Y - 1) + '" rx="7" ry="1.6" fill="#e6f8ff" opacity="0.9"></ellipse>'
  +         '</g></g>'
  +         '<path id="icPlateFront" d="M 54 258 Q 110 279 166 258" fill="#fdfeff" stroke="#9bcede" stroke-width="1.7"></path>'
  +         '<path d="M 62 250 Q 110 245 158 250" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.9"></path>'
  +       '</g></g>'
  +       '<g id="icBreath">'
  +         '<g id="icArmL">' + ARM('L') + '</g>'
  +         '<g id="icArmR">' + ARM('R') + '</g>'
  +         '<polygon id="icTopFace" points="" fill="url(#icTop)" stroke="#bfe6f5" stroke-width="1.5" stroke-linejoin="round"></polygon>'
  +         '<rect id="icBody" x="51" y="78" width="118" height="168" rx="18" fill="url(#icGrad)" stroke="#b9e2f2" stroke-width="1.6"></rect>'
  +         '<ellipse id="icGlossTop" cx="90" cy="110" rx="26" ry="18" fill="url(#icShine)" opacity="0.55"></ellipse>'
  +         '<rect id="icShineBar" x="64" y="96" width="22" height="110" rx="11" fill="url(#icShine)"></rect>'
  +         '<circle id="icB1" cx="112" cy="200" r="3" fill="#ffffff" opacity="0.8"></circle>'
  +         '<circle id="icB2" cx="96" cy="150" r="2" fill="#ffffff" opacity="0.65"></circle>'
  +         '<path id="icSpark" d="M 0 -7 L 1.8 -1.8 L 7 0 L 1.8 1.8 L 0 7 L -1.8 1.8 L -7 0 L -1.8 -1.8 Z" fill="#ffffff" opacity="0.9"></path>'
  +         '<g id="icFace">'
  +           '<ellipse cx="-33" cy="11" rx="9.5" ry="6" fill="url(#icBlush)"></ellipse>'
  +           '<ellipse cx="33" cy="11" rx="9.5" ry="6" fill="url(#icBlush)"></ellipse>'
  +           '<g id="icEyeL" transform="translate(-18,0)">' + EYE + '</g>'
  +           '<g id="icEyeR" transform="translate(18,0)">' + EYE + '</g>'
  +           '<path id="icSmile" d="M -11 15 Q 0 25 11 15" fill="none" stroke="#16394a" stroke-width="2.8" stroke-linecap="round"></path>'
  +           '<ellipse id="icO" cx="0" cy="19" rx="4.6" ry="5.2" fill="none" stroke="#16394a" stroke-width="2.4" style="display:none"></ellipse>'
  +         '</g>'
  +         '<g id="icTrickles" style="opacity:0">'
  +           '<g id="icTrL" transform="translate(0,0)"><g class="ictr ictr1"><rect x="-1.5" y="0" width="3" height="11" rx="1.5" fill="#bfe9f7"></rect></g></g>'
  +           '<g id="icTrR" transform="translate(0,0)"><g class="ictr ictr2"><rect x="-1.5" y="0" width="3" height="11" rx="1.5" fill="#bfe9f7"></rect></g></g>'
  +           '<g id="icTrC" transform="translate(0,0)"><g class="ictr ictr3"><rect x="-1.5" y="0" width="2.6" height="9" rx="1.3" fill="#cdeefb"></rect></g></g>'
  +         '</g>'
  +       '</g>'
  +       '<g id="icDrops"></g>'
  +     '</svg>'
  +   '</div>'
  +   '<div class="iceytime"><b id="icLeft">ساعة ونص</b><span id="icState">جاهز</span></div>'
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
      '.iceywrap{max-width:520px;margin:0 auto;padding:6px 2px calc(96px + env(safe-area-inset-bottom));text-align:right}',
      '.iceywrap h1{font-size:26px;margin:4px 0 2px}',
      '.iceyflake{color:#7fd0ea}',
      '.iceycard{background:#fff;border:1px solid #e2eef4;border-radius:16px;padding:10px 14px;margin-top:8px;box-shadow:0 1px 2px rgba(16,54,72,.05)}',
      '.iceyrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}',
      '.iceyval{background:#eaf8fd;color:#166b86;border-radius:999px;padding:3px 12px;font-size:13px}',
      '.iceyrange{width:100%;-webkit-appearance:none;appearance:none;height:6px;border-radius:99px;background:linear-gradient(90deg,#bfe9f7,#7fd0ea);outline:none}',
      '.iceyrange::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;border:3px solid #48b6d8;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15)}',
      '.iceyrange::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#fff;border:3px solid #48b6d8;cursor:pointer}',
      '.iceyscale{display:flex;justify-content:space-between;font-size:11px;color:#8aa4b1;margin-top:4px}',
      '.iceystage{position:relative;height:280px;margin:2px 0 0;display:flex;align-items:center;justify-content:center}',
      '.iceystage svg{max-height:280px;cursor:pointer;-webkit-tap-highlight-color:transparent}',
      '.iceysay{position:absolute;left:50%;top:2px;transform:translateX(-50%);max-width:86%;background:#fff;border:1.5px solid #cfe9f3;border-radius:14px;padding:6px 12px;font-size:12.5px;line-height:1.5;color:#14556b;box-shadow:0 2px 8px rgba(22,84,107,.10);text-align:center;pointer-events:none;transition:opacity .22s ease,top .3s ease;z-index:2}',
      '.iceysay:after{content:"";position:absolute;left:50%;bottom:-6px;width:11px;height:11px;margin-left:-5.5px;background:#fff;border-right:1.5px solid #cfe9f3;border-bottom:1.5px solid #cfe9f3;transform:rotate(45deg);border-bottom-right-radius:3px}',
      '.iceysay.fade{opacity:0}',
      '#icBreath{transform-origin:110px 246px;animation:icb 3.6s ease-in-out infinite alternate}',
      '@keyframes icb{from{transform:translateY(0) scale(1,1)}to{transform:translateY(-3px) scale(1.015,1.03)}}',
      '.iceystage.touch #icBreath{animation:ict .55s ease-out}',
      '#icWaterG{animation:icwv 3.4s ease-in-out infinite alternate}',
      '@keyframes icwv{from{transform:translateY(0)}to{transform:translateY(-0.7px)}}',
      '#icSpark{transform-box:fill-box;transform-origin:center;animation:icsp 2.8s ease-in-out infinite}',
      '@keyframes icsp{0%,100%{opacity:.15;transform:scale(.65)}50%{opacity:.95;transform:scale(1)}}',
      '.iceystage .icsway{transform-box:fill-box;transform-origin:50% 8%;transition:transform .32s ease;animation:icsw 4.6s ease-in-out infinite alternate}',
      '.iceystage .icswayR{animation-name:icswR}',
      '@keyframes icsw{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}',
      '@keyframes icswR{from{transform:rotate(5deg)}to{transform:rotate(-5deg)}}',
      '.iceystage .ictr{animation:icdrip 3.6s linear infinite}',
      '.iceystage .ictr2{animation-duration:4.4s;animation-delay:.9s}',
      '.iceystage .ictr3{animation-duration:3.1s;animation-delay:1.7s}',
      '@keyframes icdrip{0%{transform:translateY(-3px);opacity:0}10%{opacity:.95}85%{opacity:.9}100%{transform:translateY(var(--dh,40px));opacity:0}}',
      '.iceystage .icmood{transform-box:fill-box;transform-origin:center;transition:transform .45s ease}',
      '.iceystage .icblink{transform-box:fill-box;transform-origin:center;animation:icbl 5.6s infinite}',
      '@keyframes icbl{0%,92%{transform:scaleY(1)}95%{transform:scaleY(.08)}100%{transform:scaleY(1)}}',
      '.iceystage.m-mid .icmood{transform:scaleY(.52)}',
      '.iceystage.m-sleepy .icmood{transform:scaleY(.13)}',
      '.iceystage.cel .icblink{animation:none;transform:scaleY(1.12)}',
      '.iceystage.cel .icsway{animation:none}',
      '.iceystage.cel .icswayL{transform:rotate(148deg)}',
      '.iceystage.cel .icswayR{transform:rotate(-148deg)}',
      '.iceystage.cel #icBreath{animation:ichop 1.5s ease-in-out}',
      '@keyframes ichop{0%{transform:translateY(0)}22%{transform:translateY(-16px) scale(1.02,1.02)}45%{transform:translateY(0)}64%{transform:translateY(-7px)}100%{transform:translateY(0)}}',
      '@keyframes ict{0%{transform:translateY(0) rotate(0)}25%{transform:translateY(-7px) rotate(-2.4deg) scale(1.03,0.97)}55%{transform:translateY(2px) rotate(1.8deg) scale(0.98,1.03)}100%{transform:translateY(0) rotate(0)}}',
      '.iceytime{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:2px}',
      '.iceytime b{font-size:24px;color:#166b86}',
      '.iceytime span{font-size:12px;color:#8aa4b1}',
      '.iceybtns{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}',
      '.iceygo{background:#166b86;color:#fff;border:none;border-radius:12px;padding:11px 26px;font-size:15px;cursor:pointer;touch-action:manipulation;position:relative;z-index:6;-webkit-tap-highlight-color:rgba(0,0,0,0)}',
      '.iceyghost{background:#f2f9fc;color:#166b86;border:1px solid #d7ebf3;border-radius:12px;padding:11px 16px;font-size:14px;cursor:pointer;touch-action:manipulation;position:relative;z-index:6;-webkit-tap-highlight-color:rgba(0,0,0,0)}',
      '.iceyhint{margin-top:12px;font-size:11px;color:#9db3be;text-align:center}',
      '@media (max-width:420px){.iceystage{height:232px}.iceystage svg{max-height:232px}.iceywrap h1{font-size:22px}.iceysay{font-size:12px;padding:5px 10px}}',
      '@media (max-width:420px) and (max-height:660px){.iceystage{height:200px}.iceystage svg{max-height:200px}}'
    ].join('\n');
    document.head.appendChild(st);
  })();

  var svg = panel.querySelector('#icSvg');
  var stage = panel.querySelector('#icStage');
  var bodyEl = panel.querySelector('#icBody');
  var topEl = panel.querySelector('#icTopFace');
  var shineEl = panel.querySelector('#icShineBar');
  var glossEl = panel.querySelector('#icGlossTop');
  var sparkEl = panel.querySelector('#icSpark');
  var b1 = panel.querySelector('#icB1'), b2 = panel.querySelector('#icB2');
  var water = panel.querySelector('#icWater'), water2 = panel.querySelector('#icWater2');
  var plateWrap = panel.querySelector('#icPlateWrap');
  var tricklesEl = panel.querySelector('#icTrickles');
  var trL = panel.querySelector('#icTrL'), trR = panel.querySelector('#icTrR'), trC = panel.querySelector('#icTrC');
  var drops = panel.querySelector('#icDrops');
  var faceEl = panel.querySelector('#icFace');
  var smileEl = panel.querySelector('#icSmile');
  var mouthO = panel.querySelector('#icO');
  var armL = panel.querySelector('#icArmL'), armR = panel.querySelector('#icArmR');
  var armLb = panel.querySelector('#icArmLb'), armRb = panel.querySelector('#icArmRb');
  var range = panel.querySelector('#icRange');
  var valEl = panel.querySelector('#icVal');
  var leftEl = panel.querySelector('#icLeft');
  var stateEl = panel.querySelector('#icState');
  var goBtn = panel.querySelector('#icGo');
  var resetBtn = panel.querySelector('#icReset');
  var soundBtn = panel.querySelector('#icSound');
  var sayBox = panel.querySelector('#icSay');
  var sayTxt = panel.querySelector('#icSayTxt');

  function totalMs(){ return S.min * 60000; }
  function melted(){ return Math.max(0, Math.min(1, S.elapsed / totalMs())); }

  /* ---------- الرسم ---------- */
  function draw(){
    var f = melted();
    /* حجم المكعب الأساسي بيعتمد على عدد الساعات المختار، وبعدين بيسيح منه */
    var sel = (S.min - MIN) / (MAX - MIN);
    var baseH = FULL_H * (0.42 + 0.58 * sel);
    var baseW = FULL_W * (0.74 + 0.26 * sel);
    var fEff = celebrating ? Math.min(f, 0.5) : f;
    var h = baseH * (1 - 0.88 * fEff) + 4 * fEff;
    var w = baseW * (1 - 0.16 * fEff);
    var y = BASE_Y - h;
    var x = 110 - w / 2;
    var rx = Math.min(w * 0.5, 16 + (h * 0.5 - 16) * f);
    bodyEl.setAttribute('x', x.toFixed(1));
    bodyEl.setAttribute('y', y.toFixed(1));
    bodyEl.setAttribute('width', w.toFixed(1));
    bodyEl.setAttribute('height', h.toFixed(1));
    bodyEl.setAttribute('rx', rx.toFixed(1));
    var ox = 9 * (1 - 0.6 * f), oy = 11 * (1 - 0.75 * f);
    topEl.setAttribute('opacity', Math.max(0, 1 - 1.7 * f).toFixed(2));
    topEl.setAttribute('points',
      (x + ox + rx * 0.9).toFixed(1) + ',' + (y - oy).toFixed(1) + ' ' +
      (x + w + ox - rx * 0.9).toFixed(1) + ',' + (y - oy).toFixed(1) + ' ' +
      (x + w - rx * 0.9).toFixed(1) + ',' + y.toFixed(1) + ' ' +
      (x + rx * 0.9).toFixed(1) + ',' + y.toFixed(1));
    shineEl.setAttribute('x', (x + 13).toFixed(1));
    shineEl.setAttribute('y', (y + 14).toFixed(1));
    shineEl.setAttribute('height', Math.max(6, h * 0.62).toFixed(1));
    shineEl.setAttribute('opacity', (0.85 - 0.5 * f).toFixed(2));
    glossEl.setAttribute('cx', (x + w * 0.32).toFixed(1));
    glossEl.setAttribute('cy', (y + h * 0.2).toFixed(1));
    glossEl.setAttribute('rx', (w * 0.26).toFixed(1));
    glossEl.setAttribute('ry', (h * 0.16).toFixed(1));
    sparkEl.setAttribute('transform', 'translate(' + (x + w - 16).toFixed(1) + ',' + (y + 16).toFixed(1) + ')');
    b1.setAttribute('cx', (x + w * 0.52).toFixed(1)); b1.setAttribute('cy', (y + h * 0.82).toFixed(1));
    b2.setAttribute('cx', (x + w * 0.36).toFixed(1)); b2.setAttribute('cy', (y + h * 0.44).toFixed(1));

    /* المية بتتجمّع في الطبق وبتعلى كل ما المكعب يسيح */
    var wrx = 14 + 42 * f, wry = 2.8 + 6.6 * f, wcy = PLATE_Y - 1 - 5.5 * f;
    var pkx = Math.max(1.0, Math.min(2.0, w / 72));
    plateWrap.setAttribute('transform', 'translate(110,' + PLATE_Y + ') scale(' + pkx.toFixed(3) + ',1) translate(-110,-' + PLATE_Y + ')');
    water.setAttribute('cx', '110'); water.setAttribute('cy', wcy.toFixed(1));
    water.setAttribute('rx', wrx.toFixed(1)); water.setAttribute('ry', wry.toFixed(1));
    water.setAttribute('opacity', (0.55 + 0.45 * f).toFixed(2));
    water2.setAttribute('cy', (wcy - 1.6).toFixed(1));
    water2.setAttribute('rx', (wrx * 0.55).toFixed(1)); water2.setAttribute('ry', (wry * 0.5).toFixed(1));

    if (tricklesEl){
      var trOn = f > 0.03;
      tricklesEl.style.opacity = trOn ? (0.55 + 0.45 * f).toFixed(2) : '0';
      tricklesEl.style.setProperty('--dh', Math.max(10, h * 0.82).toFixed(1) + 'px');
      trL.setAttribute('transform', 'translate(' + (x + w * 0.2).toFixed(1) + ',' + (y + h * 0.16).toFixed(1) + ')');
      trR.setAttribute('transform', 'translate(' + (x + w * 0.78).toFixed(1) + ',' + (y + h * 0.26).toFixed(1) + ')');
      trC.setAttribute('transform', 'translate(' + (x + w * 0.52).toFixed(1) + ',' + (y + h * 0.34).toFixed(1) + ')');
    }

    var rem = 1 - f;
    var finished = totalMs() > 0 && S.elapsed >= totalMs() && !S.running;
    var mood = 'happy';
    if (!celebrating && !finished){
      if (rem <= 0.15) mood = 'sleepy';
      else if (rem <= 0.5) mood = 'mid';
    }
    stage.classList.remove('m-mid', 'm-sleepy');
    if (mood === 'mid') stage.classList.add('m-mid');
    else if (mood === 'sleepy') stage.classList.add('m-sleepy');

    var fs = Math.min(1.05, Math.max(0.34, Math.min(w / 100, h / 46)));
    faceEl.setAttribute('transform', 'translate(110,' + (y + h * 0.4).toFixed(1) + ') scale(' + fs.toFixed(3) + ')');
    if (mood === 'sleepy'){
      smileEl.style.display = 'none'; mouthO.style.display = '';
    } else {
      smileEl.style.display = ''; mouthO.style.display = 'none';
      smileEl.setAttribute('d', celebrating ? 'M -14 11 Q 0 29 14 11'
        : (mood === 'happy' ? 'M -12 14 Q 0 26 12 14' : 'M -10 17 Q 0 21 10 17'));
    }

    var as = Math.max(0.7, Math.min(1.05, h / (FULL_H * 0.8)));
    var baseRot = mood === 'sleepy' ? 28 : (mood === 'mid' ? 44 : 58);
    var shY = (y + h * 0.42).toFixed(1);
    armL.setAttribute('transform', 'translate(' + (x + 1).toFixed(1) + ',' + shY + ')');
    armR.setAttribute('transform', 'translate(' + (x + w - 1).toFixed(1) + ',' + shY + ')');
    armLb.setAttribute('transform', 'rotate(' + baseRot + ') scale(' + as.toFixed(3) + ')');
    armRb.setAttribute('transform', 'rotate(-' + baseRot + ') scale(' + as.toFixed(3) + ')');

    /* كلام Icey يفضل قريب من دماغه */
    try{
      var stageH = stage.clientHeight || 240;
      var headPx = (y - VB_TOP) * (stageH / VB_H);
      var top = Math.max(2, Math.min(stageH - 70, headPx - 46));
      sayBox.style.top = top.toFixed(0) + 'px';
    }catch(e){}
  }

  var celebrating = false, celT = null;
  function celebrate(){
    celebrating = true;
    stage.classList.add('cel');
    draw();
    clearTimeout(celT);
    celT = setTimeout(function(){ celebrating = false; stage.classList.remove('cel'); draw(); }, 1700);
  }

  function paintText(){
    valEl.textContent = fmt(S.min);
    var left = Math.max(0, totalMs() - S.elapsed);
    leftEl.textContent = S.running ? mmss(left / 1000) : fmt(S.min);
    stateEl.textContent = S.running ? 'بيسيح…' : (S.elapsed > 0 ? 'متوقّف' : 'جاهز');
    goBtn.textContent = S.running ? 'وقّف' : (S.elapsed > 0 ? 'كمّل' : 'ابدأ');
  }

  function paint(){ draw(); paintText(); }

  /* ---------- كلام Icey ---------- */
  var sayKey = null, sayIdx = 0, sayAt = 0, tapUntil = 0, sayFadeT = null;
  function moodKey(){
    var f = melted(), rem = 1 - f;
    if (totalMs() > 0 && S.elapsed >= totalMs() && !S.running) return 'done';
    if (S.elapsed <= 0) return 'ready';
    if (rem <= 0.15) return 'low';
    if (rem <= 0.5) return 'halfway';
    return 'early';
  }
  function sayShow(txt){
    if (!sayTxt || sayTxt.textContent === txt) return;
    sayBox.classList.add('fade');
    clearTimeout(sayFadeT);
    sayFadeT = setTimeout(function(){
      sayTxt.textContent = txt;
      sayBox.classList.remove('fade');
    }, 200);
  }
  function sayTick(){
    var now = Date.now();
    if (now < tapUntil) return;
    var k = moodKey();
    var list = LINES[k] || LINES.ready;
    if (k !== sayKey){ sayKey = k; sayIdx = 0; sayAt = now; sayShow(list[0]); return; }
    if (now - sayAt > 9000){
      sayIdx = (sayIdx + 1) % list.length; sayAt = now; sayShow(list[sayIdx]);
    }
  }
  setInterval(sayTick, 700);

  /* ---------- التايمر ---------- */
  var tmr = null;
  function tick(){
    if (!S.running) return;
    S.elapsed = Math.min(totalMs(), Date.now() - S.start);
    if (S.elapsed >= totalMs()){
      S.running = false; S.elapsed = totalMs(); S.start = 0;
      wr(KEY, S); paint(); stateEl.textContent = 'خلصت ✓'; celebrate(); sayKey = null; sayTick(); return;
    }
    wr(KEY, S);
    paint();
  }
  function startTimer(){
    if (S.running){ S.running = false; wr(KEY, S); stopTicker(); paint(); return; }
    if (S.elapsed >= totalMs()) S.elapsed = 0;
    S.start = Date.now() - S.elapsed;
    S.running = true; wr(KEY, S); startTicker(); paint();
    sayKey = null; sayTick();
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

  /* ---------- لمسة: تنفّس + قطرات في الطبق ---------- */
  function drop(){
    for (var k = 0; k < 3; k++) setTimeout(oneDrop, k * 90);
    plink();
    tapUntil = Date.now() + 3200; sayKey = null; sayShow(pick(LINES.tap));
  }
  function oneDrop(){
    var f = melted();
    var sel = (S.min - MIN) / (MAX - MIN);
    var h = FULL_H * (0.42 + 0.58 * sel) * (1 - 0.72 * f);
    var w = FULL_W * (0.74 + 0.26 * sel) * (1 + 0.34 * f);
    var y0 = BASE_Y - h * 0.85;
    var cx = 110 + (Math.random() - 0.5) * w * 0.5;
    var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', cx.toFixed(1));
    c.setAttribute('cy', y0.toFixed(1));
    c.setAttribute('r', '3.2');
    c.setAttribute('fill', '#9fdcf0');
    c.setAttribute('opacity', '0.95');
    drops.appendChild(c);
    var t0 = Date.now(), dur = 560;
    (function anim(){
      var p = Math.min(1, (Date.now() - t0) / dur);
      c.setAttribute('cy', (y0 + p * (PLATE_Y - 2 - y0)).toFixed(1));
      c.setAttribute('r', (3.2 - 1.4 * p).toFixed(1));
      c.setAttribute('opacity', (0.95 * (1 - p * 0.9)).toFixed(2));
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
    wr(KEY, S); paint(); sayKey = null; sayTick();
  });

  goBtn.addEventListener('click', startTimer);
  var resetT = null;
  var lastReset = 0;
  function doReset(){
    if (Date.now() - lastReset < 350) return;
    lastReset = Date.now();
    S.running = false; S.elapsed = 0; S.start = 0; stopTicker(); wr(KEY, S);
    celebrating = false; clearTimeout(celT); stage.classList.remove('cel');
    tapUntil = 0; sayKey = null;
    paint();
    sayTick();
    stateEl.textContent = 'اتصفّر ✓';
    stage.classList.remove('touch'); void stage.offsetWidth; stage.classList.add('touch');
    clearTimeout(resetT);
    resetT = setTimeout(function(){ paintText(); }, 1500);
  }
  resetBtn.addEventListener('click', doReset);
  resetBtn.addEventListener('pointerup', function(e){ if (e.pointerType && e.pointerType !== 'mouse') doReset(); });
  resetBtn.addEventListener('touchend', function(e){ e.preventDefault(); doReset(); }, { passive: false });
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
  sayTick();
  if (S.running) startTicker();
})();
