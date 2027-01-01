/* 37-icey — ركن Icey: مكعب تلج كارتوني بيتنفس وبيسيح على طبق مع التايمر.
   SVG + CSS بس، مفيش أي صورة ولا ملف خارجي. */
(function(){
  if (document.getElementById('tabIcey')) return;

  var KEY = 'icey.v1';
  var MIN = 30, MAX = 360, STEP = 30;
  var BASE_Y = 246, FULL_H = 168, FULL_W = 118;
  var FABY_SCALE = 1.25;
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
  /* v228: لو الجلسة اللي فاتت خلصت واتخزنت، الشخصية ترجع لحجمها الكامل أول ما الصفحة تفتح */
  if (!S.running && S.min > 0 && S.elapsed >= S.min * 60000) { S.elapsed = 0; S.start = 0; wr(KEY, S); }

  /* كلام Icey وفابي — نفس الجُمل، والصياغة بتتبع اختيار بنت/ولد/محايد (user-gender.v1) */
  var LINES_M = {
    ready:   ['يلا بينا، أنا مستنيك.', 'أنا مستعد، ابدأ لمّا تحب.'],
    early:   ['كمّل، أنا معاك.', 'خطوة خطوة، إحنا كويسين.'],
    halfway: ['شغل حلو، فضل شوية.', 'فضل شوية وخلصنا، كمّل.'],
    low:     ['أنا بسيح، متسيبنيش أسيح على الفاضي.', 'لسه في وقت، خلّص اللي في إيدك.'],
    lowFaby: ['أنا بدوب، متسيبنيش أدوب على الفاضي.', 'لسه في وقت، خلّص اللي في إيدك.'],
    done:    ['خلصنا! برافو عليك.'],
    tap:     ['أيوه كده، كمّل.', 'أهلاً بيك، كمّل بقى.']
  };
  var LINES_F = {
    ready:   ['يلا بينا، أنا مستنياكي.', 'أنا مستعدة، ابدأي لمّا تحبي.'],
    early:   ['كمّلي، أنا معاكي.', 'خطوة خطوة، إحنا كويسين.'],
    halfway: ['شغل حلو، فضل شوية.', 'فضل شوية وخلصنا، كمّلي.'],
    low:     ['أنا بسيح، متسيبهنيش أسيح على الفاضي.', 'لسه في وقت، خلّصي اللي في إيدك.'],
    lowFaby: ['أنا بدوب، متسيبهنيش أدوب على الفاضي.', 'لسه في وقت، خلّصي اللي في إيدك.'],
    done:    ['خلصنا! برافو عليكي.'],
    tap:     ['أيوه كده، كمّلي.', 'أهلاً بيكي، كمّلي بقى.']
  };
  var LINES_N = {
    ready:   ['يلا بينا، مستني أبدأ معاك.', 'جاهز، ابدأ في الوقت اللي يناسبك.'],
    early:   ['كمّل خطوة كمان، إحنا مع بعض.', 'خطوة خطوة، إحنا كويسين.'],
    halfway: ['شغل حلو، فضل شوية.', 'فضل شوية وخلصنا، كمّل لحد الآخر.'],
    low:     ['أنا بسيح، متسيبنيش أسيح على الفاضي.', 'لسه في وقت، خلّي اللي في إيدك يخلص.'],
    lowFaby: ['أنا بدوب، متسيبنيش أدوب على الفاضي.', 'لسه في وقت، خلّي اللي في إيدك يخلص.'],
    done:    ['خلصنا! برافو، شغل تمام.'],
    tap:     ['أيوه كده، كمّل كمان.', 'أهلاً بيك، كمّل بقى.']
  };
  var gPick = '', gAt = 0;
  function gender(){
    var now = Date.now();
    if (now - gAt < 3000 && gPick) return gPick;
    gAt = now;
    var g = '';
    try { g = localStorage.getItem('user-gender.v1') || ''; } catch(e){}
    if (!g){ try { if (window.parent && window.parent !== window) g = window.parent.localStorage.getItem('user-gender.v1') || ''; } catch(e){} }
    g = String(g).replace(/"/g, '').trim();
    gPick = (g === 'f' || g === 'm' || g === 'n') ? g : 'n';
    return gPick;
  }
  function lines(){ var g = gender(); return g === 'f' ? LINES_F : (g === 'n' ? LINES_N : LINES_M); }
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
  +   '<h1 id="icTitle">Icey <span class="iceyflake">❄</span></h1>'
  +   '<div class="iceypick" id="icPick">'
  +     '<button type="button" class="icpick" data-c="icey">🧊 Icey</button>'
  +     '<button type="button" class="icpick" data-c="faby">⛄ Faby</button>'
  +   '</div>'
  +   '<p class="cap" id="icCap">حرّكي الشريط تختاري قد إيه هتذاكري، والمكعب هيطول ويقصر معاك. أول ما تبدئي يسيح بالراحة على الطبق — ودوسي عليه بين كل شوية.</p>'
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
  +           '<stop offset="0" stop-color="#ffffff"/><stop offset="0.12" stop-color="#f0fdff"/><stop offset="0.36" stop-color="#bdecfc"/>'
  +           '<stop offset="0.62" stop-color="#8bd8f3"/><stop offset="0.84" stop-color="#5fc3e6"/><stop offset="1" stop-color="#3fa3ca"/>'
  +         '</linearGradient>'
  +         '<linearGradient id="icTop" x1="0" y1="0" x2="1" y2="1">'
  +           '<stop offset="0" stop-color="#f2fdff"/><stop offset="1" stop-color="#b6e4f6"/>'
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
  +       '<g id="icSag">'
  +       '<g id="icIcey">'
  +         '<g id="icArmL">' + ARM('L') + '</g>'
  +         '<g id="icArmR">' + ARM('R') + '</g>'
  +         '<polygon id="icTopFace" points="" fill="url(#icTop)" stroke="#bfe6f5" stroke-width="1.5" stroke-linejoin="round"></polygon>'
  +         '<rect id="icBody" x="51" y="78" width="118" height="168" rx="18" fill="url(#icGrad)" fill-opacity="0.97" stroke="#57bde0" stroke-width="1.8"></rect>'
  +         '<ellipse id="icGlossTop" cx="90" cy="110" rx="26" ry="18" fill="url(#icShine)" opacity="0.42"></ellipse>'
  +         '<rect id="icShineBar" x="64" y="96" width="22" height="110" rx="11" fill="url(#icShine)" opacity="0.6"></rect>'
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
  +         '</g>'
  +       '<g id="icFaby" style="display:none">'
  +         '<g id="fbArmL"><g class="icsway icswayL"><g id="fbArmLb"><path d="M 0 0 L -15 -6 M -10 -3.6 L -13.5 -11" stroke="#8a6a4b" stroke-width="2.4" fill="none" stroke-linecap="round"></path></g></g></g>'
  +         '<g id="fbArmR"><g class="icsway icswayR"><g id="fbArmRb"><path d="M 0 0 L 15 -6 M 10 -3.6 L 13.5 -11" stroke="#8a6a4b" stroke-width="2.4" fill="none" stroke-linecap="round"></path></g></g></g>'
  +         '<ellipse id="fbBot" cx="110" cy="220" rx="40" ry="26" fill="url(#icGrad)" stroke="#c8e6f3" stroke-width="1.5"></ellipse>'
  +         '<ellipse id="fbMid" cx="110" cy="180" rx="30" ry="24" fill="url(#icGrad)" stroke="#c8e6f3" stroke-width="1.5"></ellipse>'
  +         '<ellipse id="fbHead" cx="110" cy="140" rx="23" ry="22" fill="url(#icGrad)" stroke="#c8e6f3" stroke-width="1.5"></ellipse>'
  +         '<g id="fbScarfG" transform="translate(110,160)"><rect x="-15" y="-4.5" width="30" height="9" rx="4.5" fill="#e0605f"></rect><path d="M -8 3 L -11 13 L -4 13 L -4 3 Z" fill="#c94f4e"></path></g>'
  +         '<g id="fbFace" transform="translate(110,140) scale(1)">'
  +           '<g class="icmood"><g class="icblink">'
  +             '<circle cx="-5.4" cy="-1.6" r="2.6" fill="#22333b"></circle><circle cx="5.4" cy="-1.6" r="2.6" fill="#22333b"></circle>'
  +             '<circle cx="-6.2" cy="-2.6" r="1" fill="#ffffff" opacity="0.9"></circle><circle cx="4.6" cy="-2.6" r="1" fill="#ffffff" opacity="0.9"></circle>'
  +           '</g></g>'
  +           '<ellipse cx="-10" cy="4.6" rx="4.6" ry="2.8" fill="url(#icBlush)"></ellipse>'
  +           '<ellipse cx="10" cy="4.6" rx="4.6" ry="2.8" fill="url(#icBlush)"></ellipse>'
  +           '<path d="M 0 0.4 L 8.4 2 L 0 3.6 Z" fill="#f0913f" stroke="#d9742b" stroke-width="0.7"></path>'
  +           '<path id="fbSmile" d="M -4.6 6 Q 0 9.8 4.6 6" fill="none" stroke="#22333b" stroke-width="1.7" stroke-linecap="round"></path>'
  +           '<ellipse id="fbO" cx="0" cy="7.4" rx="2.2" ry="2.6" fill="none" stroke="#22333b" stroke-width="1.5" style="display:none"></ellipse>'
  +         '</g>'
  +       '</g>'
  +         '<g id="icTrickles" style="opacity:0">'
  +           '<g id="icTrL" transform="translate(0,0)"><g class="ictr ictr1"><rect x="-2.4" y="0" width="4.8" height="16" rx="2.4" fill="#a9e2f5"></rect></g></g>'
  +           '<g id="icTrR" transform="translate(0,0)"><g class="ictr ictr2"><rect x="-2.4" y="0" width="4.8" height="16" rx="2.4" fill="#a9e2f5"></rect></g></g>'
  +           '<g id="icTrC" transform="translate(0,0)"><g class="ictr ictr3"><rect x="-2" y="0" width="4" height="13" rx="2" fill="#b6e6f7"></rect></g></g>'
  +           '<g id="icSpL" transform="translate(0,0)"><g class="icspl icspl1"><ellipse rx="6" ry="2" fill="none" stroke="#8fd6ee" stroke-width="1.8"></ellipse></g></g>'
  +           '<g id="icSpR" transform="translate(0,0)"><g class="icspl icspl2"><ellipse rx="6" ry="2" fill="none" stroke="#8fd6ee" stroke-width="1.8"></ellipse></g></g>'
  +           '<g id="icSpC" transform="translate(0,0)"><g class="icspl icspl3"><ellipse rx="5" ry="1.7" fill="none" stroke="#8fd6ee" stroke-width="1.6"></ellipse></g></g>'
  +         '</g>'
  +       '</g>'
  +       '</g>'
  +       '<g id="icWaterFront" clip-path="url(#icPlateClip)">'
  +         '<ellipse id="icWaterF" cx="110" cy="250" rx="14" ry="3" fill="url(#icWaterG)" opacity="0.7"></ellipse>'
  +         '<ellipse id="icLevel" cx="110" cy="249" rx="14" ry="3" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.9"></ellipse>'
  +         '<ellipse id="icRipple" cx="110" cy="249" rx="14" ry="3" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.55"></ellipse>'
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
      '.iceypick{display:inline-flex;gap:6px;background:#eef7fb;border:1px solid #dceaf2;border-radius:999px;padding:3px;margin:2px 0 6px}',
      '.icpick{border:0;background:transparent;color:#3f6d80;font-size:13px;font-family:inherit;padding:6px 14px;border-radius:999px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:rgba(0,0,0,0)}',
      '.icpick.on{background:#166b86;color:#fff;box-shadow:0 1px 3px rgba(16,54,72,.25)}',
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
      '.iceystage .ictr{animation:icdrip 3.4s linear infinite}',
      '.iceystage .ictr2{animation-duration:4.2s;animation-delay:.8s}',
      '.iceystage .ictr3{animation-duration:3s;animation-delay:1.6s}',
      '@keyframes icdrip{0%{transform:translateY(-2px);opacity:0}8%{opacity:1}80%{opacity:1}86%{opacity:0}100%{transform:translateY(var(--dh,40px));opacity:0}}',
      '.iceystage .icspl{transform-box:fill-box;transform-origin:center;animation:icspl 3.4s linear infinite}',
      '.iceystage .icspl2{animation-duration:4.2s;animation-delay:.8s}',
      '.iceystage .icspl3{animation-duration:3s;animation-delay:1.6s}',
      '@keyframes icspl{0%,78%{transform:scale(.2);opacity:0}86%{transform:scale(1);opacity:.95}100%{transform:scale(1.7);opacity:0}}',
      '#icRipple{transform-box:fill-box;transform-origin:center;animation:icrip 4.4s ease-out infinite}',
      '@keyframes icrip{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.14);opacity:0}}',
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
  var spL = panel.querySelector('#icSpL'), spR = panel.querySelector('#icSpR'), spC = panel.querySelector('#icSpC');
  var sagEl = panel.querySelector('#icSag');
  var waterF = panel.querySelector('#icWaterF'), levelEl = panel.querySelector('#icLevel'), rippleEl = panel.querySelector('#icRipple');
  var iceyG = panel.querySelector('#icIcey'), fabyG = panel.querySelector('#icFaby');
  var fbBot = panel.querySelector('#fbBot'), fbMid = panel.querySelector('#fbMid'), fbHead = panel.querySelector('#fbHead');
  var fbFace = panel.querySelector('#fbFace'), fbScarf = panel.querySelector('#fbScarfG');
  var fbArmL = panel.querySelector('#fbArmL'), fbArmR = panel.querySelector('#fbArmR');
  var fbArmLb = panel.querySelector('#fbArmLb'), fbArmRb = panel.querySelector('#fbArmRb');
  var fbSmile = panel.querySelector('#fbSmile'), fbO = panel.querySelector('#fbO');
  var titleEl = panel.querySelector('#icTitle'), capEl = panel.querySelector('#icCap');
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
  function mkRig(root){
    function q(s){ return root.querySelector(s); }
    return { stage: q('#icStage') || root, bodyEl: q('#icBody'), topEl: q('#icTopFace'), shineEl: q('#icShineBar'),
      glossEl: q('#icGlossTop'), sparkEl: q('#icSpark'), b1: q('#icB1'), b2: q('#icB2'),
      water: q('#icWater'), water2: q('#icWater2'), plateWrap: q('#icPlateWrap'),
      trickles: q('#icTrickles'), trL: q('#icTrL'), trR: q('#icTrR'), trC: q('#icTrC'),
      spL: q('#icSpL'), spR: q('#icSpR'), spC: q('#icSpC'), sag: q('#icSag'),
      waterF: q('#icWaterF'), level: q('#icLevel'), ripple: q('#icRipple'),
      face: q('#icFace'), smile: q('#icSmile'), mouth: q('#icO'),
      icey: q('#icIcey'), faby: q('#icFaby') };
  }
  var rigCorner = { stage: stage, bodyEl: bodyEl, topEl: topEl, shineEl: shineEl, glossEl: glossEl, sparkEl: sparkEl,
    b1: b1, b2: b2, water: water, water2: water2, plateWrap: plateWrap, trickles: tricklesEl,
    trL: trL, trR: trR, trC: trC, spL: spL, spR: spR, spC: spC, sag: sagEl, waterF: waterF,
    level: levelEl, ripple: rippleEl, face: faceEl, smile: smileEl, mouth: mouthO, icey: iceyG, faby: fabyG };

  function isFaby(){ return S.char === 'faby'; }
  function totalMs(){ return S.min * 60000; }
  function melted(){ return Math.max(0, Math.min(1, S.elapsed / totalMs())); }

  /* ---------- الرسم ---------- */
  function drawRig(R, f, o){
    
    /* حجم المكعب الأساسي بيعتمد على عدد الساعات المختار، وبعدين بيسيح منه */
    var sel = (o.min - MIN) / (MAX - MIN);
    var baseH = FULL_H * (0.42 + 0.58 * sel);
    var baseW = FULL_W * (0.74 + 0.26 * sel);
    var fEff = o.cel ? Math.min(f, 0.5) : f;
    var sink = 11 * fEff;
    var bottom = BASE_Y + sink;
    var h = baseH * (1 - 0.9 * fEff) + 5 * fEff;
    var w = baseW * (1 - 0.16 * fEff);
    var y = bottom - h;
    var x = 110 - w / 2;
    var rx = Math.min(w * 0.5, 16 + (h * 0.5 - 16) * f);
    R.bodyEl.setAttribute('x', x.toFixed(1));
    R.bodyEl.setAttribute('y', y.toFixed(1));
    R.bodyEl.setAttribute('width', w.toFixed(1));
    R.bodyEl.setAttribute('height', h.toFixed(1));
    R.bodyEl.setAttribute('rx', rx.toFixed(1));
    var ox = 9 * (1 - 0.6 * f), oy = 11 * (1 - 0.75 * f);
    R.topEl.setAttribute('opacity', Math.max(0, 1 - 1.7 * f).toFixed(2));
    R.topEl.setAttribute('points',
      (x + ox + rx * 0.9).toFixed(1) + ',' + (y - oy).toFixed(1) + ' ' +
      (x + w + ox - rx * 0.9).toFixed(1) + ',' + (y - oy).toFixed(1) + ' ' +
      (x + w - rx * 0.9).toFixed(1) + ',' + y.toFixed(1) + ' ' +
      (x + rx * 0.9).toFixed(1) + ',' + y.toFixed(1));
    R.shineEl.setAttribute('x', (x + 13).toFixed(1));
    R.shineEl.setAttribute('y', (y + 14).toFixed(1));
    R.shineEl.setAttribute('height', Math.max(6, h * 0.62).toFixed(1));
    R.shineEl.setAttribute('opacity', (0.85 - 0.5 * f).toFixed(2));
    R.glossEl.setAttribute('cx', (x + w * 0.32).toFixed(1));
    R.glossEl.setAttribute('cy', (y + h * 0.2).toFixed(1));
    R.glossEl.setAttribute('rx', (w * 0.26).toFixed(1));
    R.glossEl.setAttribute('ry', (h * 0.16).toFixed(1));
    R.sparkEl.setAttribute('transform', 'translate(' + (x + w - 16).toFixed(1) + ',' + (y + 16).toFixed(1) + ')');
    R.b1.setAttribute('cx', (x + w * 0.52).toFixed(1)); R.b1.setAttribute('cy', (y + h * 0.82).toFixed(1));
    R.b2.setAttribute('cx', (x + w * 0.36).toFixed(1)); R.b2.setAttribute('cy', (y + h * 0.44).toFixed(1));

    /* المية بتتجمّع في الطبق وبتعلى كل ما المكعب يسيح */
    var wrx = 14 + 42 * f, wry = 2.8 + 6.6 * f, wcy = PLATE_Y - 1 - 5.5 * f;
    var pkx = Math.max(1.0, Math.min(2.0, w / 72));
    R.plateWrap.setAttribute('transform', 'translate(110,' + PLATE_Y + ') scale(' + pkx.toFixed(3) + ',1) translate(-110,-' + PLATE_Y + ')');
    R.water.setAttribute('cx', '110'); R.water.setAttribute('cy', wcy.toFixed(1));
    R.water.setAttribute('rx', wrx.toFixed(1)); R.water.setAttribute('ry', wry.toFixed(1));
    R.water.setAttribute('opacity', (0.55 + 0.45 * f).toFixed(2));
    R.water2.setAttribute('cy', (wcy - 1.6).toFixed(1));
    R.water2.setAttribute('rx', (wrx * 0.55).toFixed(1)); R.water2.setAttribute('ry', (wry * 0.5).toFixed(1));

    if (R.trickles){
      var trOn = f > 0.03;
      R.trickles.style.opacity = trOn ? (0.75 + 0.25 * f).toFixed(2) : '0';
      R.trickles.style.setProperty('--dh', Math.max(12, h * 0.72).toFixed(1) + 'px');
      var yL = y + h * 0.08, yR = y + h * 0.18, yC = y + h * 0.28;
      R.trL.setAttribute('transform', 'translate(' + (x + w * 0.2).toFixed(1) + ',' + yL.toFixed(1) + ')');
      R.trR.setAttribute('transform', 'translate(' + (x + w * 0.8).toFixed(1) + ',' + yR.toFixed(1) + ')');
      R.trC.setAttribute('transform', 'translate(' + (x + w * 0.52).toFixed(1) + ',' + yC.toFixed(1) + ')');
      var yb = (bottom - 2).toFixed(1);
      R.spL.setAttribute('transform', 'translate(' + (x + w * 0.2).toFixed(1) + ',' + yb + ')');
      R.spR.setAttribute('transform', 'translate(' + (x + w * 0.8).toFixed(1) + ',' + yb + ')');
      R.spC.setAttribute('transform', 'translate(' + (x + w * 0.52).toFixed(1) + ',' + yb + ')');
    }
    if (R.sag) R.sag.setAttribute('transform', 'rotate(' + (3.6 * fEff).toFixed(2) + ',110,' + bottom.toFixed(1) + ')');
    if (R.waterF){
      R.waterF.setAttribute('cy', (PLATE_Y - 1 - 5.5 * f).toFixed(1));
      R.waterF.setAttribute('rx', (14 + 42 * f).toFixed(1));
      R.waterF.setAttribute('ry', (2.8 + 6.6 * f).toFixed(1));
      R.level.setAttribute('cy', (PLATE_Y - 2 - 5.5 * f).toFixed(1));
      R.level.setAttribute('rx', (13 + 42 * f).toFixed(1));
      R.level.setAttribute('ry', (2.4 + 6.2 * f).toFixed(1));
      R.ripple.setAttribute('cy', R.level.getAttribute('cy'));
      R.ripple.setAttribute('rx', R.level.getAttribute('rx'));
      R.ripple.setAttribute('ry', R.level.getAttribute('ry'));
    }

    var rem = 1 - f;
    var finished = o.finished;
    var mood = 'happy';
    if (!o.cel && !finished){
      if (rem <= 0.15) mood = 'sleepy';
      else if (rem <= 0.5) mood = 'mid';
    }
    R.stage.classList.remove('m-mid', 'm-sleepy');
    if (mood === 'mid') R.stage.classList.add('m-mid');
    else if (mood === 'sleepy') R.stage.classList.add('m-sleepy');

    var fs = Math.min(1.05, Math.max(0.34, Math.min(w / 100, h / 46)));
    R.face.setAttribute('transform', 'translate(110,' + (y + h * 0.4).toFixed(1) + ') scale(' + fs.toFixed(3) + ')');
    if (mood === 'sleepy'){
      R.smile.style.display = 'none'; R.mouth.style.display = '';
    } else {
      R.smile.style.display = ''; R.mouth.style.display = 'none';
      R.smile.setAttribute('d', o.cel ? 'M -14 11 Q 0 29 14 11'
        : (mood === 'happy' ? 'M -12 14 Q 0 26 12 14' : 'M -10 17 Q 0 21 10 17'));
    }

    /* ---- Faby: راجل تلج من تلات كور ---- */
    var faby = isFaby();
    iceyG.style.display = faby ? 'none' : '';
    fabyG.style.display = faby ? '' : 'none';
    if (faby){
      /* فابي بيتكبر شوية عن المكعب عشان يبان بنفس الوزن البصري على الشاشة */
      var fh = Math.min(h * FABY_SCALE, bottom - 34);
      var fw = w * FABY_SCALE;
      var botRy = Math.max(3.2, fh * 0.19), botRx = fw * 0.5 * (1 + 0.10 * f);
      var midRy = Math.max(2.8, fh * 0.18), midRx = fw * 0.38 * (1 + 0.06 * f);
      var headRy = Math.max(2.6, fh * 0.17), headRx = fw * 0.29;
      var botCy = bottom - botRy;
      var midCy = bottom - fh * 0.47;
      var headCy = bottom - fh + fh * 0.16;
      fbBot.setAttribute('cx','110'); fbBot.setAttribute('cy', botCy.toFixed(1));
      fbBot.setAttribute('rx', botRx.toFixed(1)); fbBot.setAttribute('ry', botRy.toFixed(1));
      fbMid.setAttribute('cx','110'); fbMid.setAttribute('cy', midCy.toFixed(1));
      fbMid.setAttribute('rx', midRx.toFixed(1)); fbMid.setAttribute('ry', midRy.toFixed(1));
      fbHead.setAttribute('cx','110'); fbHead.setAttribute('cy', headCy.toFixed(1));
      fbHead.setAttribute('rx', headRx.toFixed(1)); fbHead.setAttribute('ry', headRy.toFixed(1));
      var hfs = Math.max(0.4, Math.min(1.15, headRy / 22));
      fbFace.setAttribute('transform', 'translate(110,' + headCy.toFixed(1) + ') scale(' + hfs.toFixed(3) + ')');
      fbScarf.setAttribute('transform', 'translate(110,' + (headCy + headRy * 0.92).toFixed(1) + ') scale(' + Math.max(0.45, Math.min(1, headRx / 23)).toFixed(3) + ')');
      fbArmL.setAttribute('transform', 'translate(' + (110 - midRx + 2).toFixed(1) + ',' + midCy.toFixed(1) + ')');
      fbArmR.setAttribute('transform', 'translate(' + (110 + midRx - 2).toFixed(1) + ',' + midCy.toFixed(1) + ')');
      var fbRot = mood === 'sleepy' ? 18 : (mood === 'mid' ? 30 : 42);
      var fbs = Math.max(0.6, Math.min(1.15, fh / (FULL_H * 0.75)));
      fbArmLb.setAttribute('transform', 'rotate(' + fbRot + ') scale(' + fbs.toFixed(3) + ')');
      fbArmRb.setAttribute('transform', 'rotate(-' + fbRot + ') scale(' + fbs.toFixed(3) + ')');
      if (mood === 'sleepy'){ fbSmile.style.display='none'; fbO.style.display=''; }
      else { fbSmile.style.display=''; fbO.style.display='none';
        fbSmile.setAttribute('d', o.cel ? 'M -5.6 5.6 Q 0 11 5.6 5.6' : (mood === 'happy' ? 'M -4.6 6 Q 0 9.8 4.6 6' : 'M -4 7.6 Q 0 9.2 4 7.6')); }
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
      var stageH = R.stage.clientHeight || 240;
      var headPx = (y - VB_TOP) * (stageH / VB_H);
      var top = Math.max(2, Math.min(stageH - 70, headPx - 46));
      sayBox.style.top = top.toFixed(0) + 'px';
    }catch(e){}
  }
  function draw(){ try { drawRig(rigCorner, melted(), { min: S.min, cel: celebrating, finished: totalMs() > 0 && S.elapsed >= totalMs() && !S.running }); } catch(e){} }


  var celebrating = false, celT = null;
  function celebrate(){
    celebrating = true;
    stage.classList.add('cel');
    draw();
    clearTimeout(celT);
    celT = setTimeout(function(){ celebrating = false; stage.classList.remove('cel'); draw(); }, 1700);
  }

  function paintChar(){
    var faby = isFaby();
    if (titleEl) titleEl.innerHTML = faby ? 'Faby <span class="iceyflake">⛄</span>' : 'Icey <span class="iceyflake">❄</span>';
    if (capEl) capEl.textContent = faby
      ? 'حرّكي الشريط تختاري قد إيه هتذاكري، وراجل التلج هيطول ويقصر معاك. أول ما تبدئي يدوب بالراحة على الطبق — ودوسي عليه بين كل شوية.'
      : 'حرّكي الشريط تختاري قد إيه هتذاكري، والمكعب هيطول ويقصر معاك. أول ما تبدئي يسيح بالراحة على الطبق — ودوسي عليه بين كل شوية.';
    var bs = panel.querySelectorAll('.icpick');
    for (var i = 0; i < bs.length; i++){
      var on = bs[i].getAttribute('data-c') === (faby ? 'faby' : 'icey');
      bs[i].classList.toggle('on', on);
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (svg) svg.setAttribute('aria-label', faby ? 'راجل تلج بيدوب على طبق' : 'مكعب تلج بيسيح على طبق');
  }
  (function(){
    var bs = panel.querySelectorAll('.icpick');
    for (var i = 0; i < bs.length; i++){
      bs[i].addEventListener('click', function(){
        var c = this.getAttribute('data-c');
        if (c !== 'faby') c = 'icey';
        if (S.char === c) return;
        S.char = c; wr(KEY, S);
        paintChar(); sayKey = null; paint(); sayTick();
      });
      bs[i].addEventListener('touchend', function(e){
        e.preventDefault();
        var c = this.getAttribute('data-c');
        if (c !== 'faby') c = 'icey';
        if (S.char === c) return;
        S.char = c; wr(KEY, S);
        paintChar(); sayKey = null; paint(); sayTick();
      }, { passive: false });
    }
  })();

  function paintText(){
    valEl.textContent = fmt(S.min);
    var left = Math.max(0, totalMs() - S.elapsed);
    leftEl.textContent = S.running ? mmss(left / 1000) : fmt(S.min);
    stateEl.textContent = S.running ? 'بيسيح…' : (S.elapsed > 0 ? 'متوقّف' : 'جاهز');
    goBtn.textContent = S.running ? 'وقّف' : (S.elapsed > 0 ? 'كمّل' : 'ابدأ');
  }

  function paint(){ draw(); paintText(); }

  /* ---------- كلام Icey ---------- */
  var sayKey = null, sayIdx = 0, sayAt = 0, tapUntil = 0, sayFadeT = null, sayG = null;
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
    if (k === 'low' && isFaby()) k = 'lowFaby';
    var gNow = gender();
    if (gNow !== sayG){ sayG = gNow; sayKey = null; }
    var list = lines()[k] || lines().ready;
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
    tapUntil = Date.now() + 3200; sayKey = null; sayShow(pick(lines().tap));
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

  /* ---------- الشخصية جوه التايمر العادي ---------- */
  var tsRig = null, tsSlot = null, tsBubble = null, tsSayKey = null, tsSayAt = 0, tsDone = false;
  function tsMount(){
    var p = document.getElementById('panel');
    if (!p) return false;
    if (document.getElementById('tsCharSlot')) return true;
    if (!svg) return false;
    var slot = document.createElement('div');
    slot.id = 'tsCharSlot';
    slot.style.cssText = 'position:relative;margin:4px auto 0;width:144px;'
      + 'display:flex;flex-direction:column;align-items:center;justify-content:flex-end;'
      + 'pointer-events:none;z-index:2;';
    var bub = document.createElement('div');
    bub.id = 'tsCharSay';
    bub.style.cssText = 'font-family:inherit;font-size:12px;line-height:1.5;background:#fff;'
      + 'border:1px solid #d7ebf3;border-radius:10px;padding:3px 8px;color:#166b86;margin-bottom:3px;'
      + 'max-width:140px;text-align:center;opacity:0;transition:opacity .25s;';
    var clone = svg.cloneNode(true);
    clone.removeAttribute('id');
    /* v231: نسخة الرسم جوه التايمر بتشيل defs بتاعتها — تكرار نفس الـ id كان بيمنع تدرّج اللون من إنه يترسم فالشخصية كانت بتبان باهتة */
    var cdefs = clone.querySelector('defs');
    if (cdefs) cdefs.parentNode.removeChild(cdefs);
    clone.style.width = '128px';
    clone.style.height = 'auto';
    clone.style.maxHeight = '158px';
    slot.appendChild(bub); slot.appendChild(clone);
    var boxes = p.querySelector('#tsBoxes');
    if (boxes && boxes.parentNode) boxes.parentNode.insertBefore(slot, boxes.nextSibling);
    else p.appendChild(slot);
    tsSlot = slot; tsBubble = bub;
    tsRig = mkRig(clone);
    if (!tsRig.bodyEl) tsRig = null;
    return true;
  }
  function tsMood(frac){
    if (frac >= 1) return 'done';
    if (frac <= 0) return 'ready';
    var rem = 1 - frac;
    if (rem <= 0.15) return 'low';
    if (rem <= 0.5) return 'halfway';
    return 'early';
  }
  function drawTimer(){
    var tabT = document.getElementById('tabTimer');
    if (!tabT || tabT.style.display === 'none') return;
    if (!tsSlot && !tsMount()) return;
    if (!tsRig) return;
    var mins = (typeof minutes === 'number' && minutes > 0) ? minutes : 25;
    var total = mins * 60;
    var left = (typeof remaining === 'number') ? remaining : total;
    var frac = Math.max(0, Math.min(1, (total - left) / total));
    var done = (typeof finished !== 'undefined' && finished) || left <= 0;
    var f = done ? 1 : frac;
    drawRig(tsRig, f, { min: Math.max(MIN, Math.min(MAX, mins)), cel: false, finished: done });
    var faby = S.char === 'faby';
    if (tsRig.icey) tsRig.icey.style.display = faby ? 'none' : '';
    if (tsRig.faby) tsRig.faby.style.display = faby ? '' : 'none';
    var k = tsMood(f);
    if (k === 'low' && faby) k = 'lowFaby';
    var now = Date.now();
    if (k !== tsSayKey || now - tsSayAt > 9000){
      var list = lines()[k] || lines().ready;
      var idx = (k === tsSayKey) ? (Math.floor(Math.random() * list.length)) : 0;
      tsSayKey = k; tsSayAt = now;
      if (tsBubble){ tsBubble.textContent = list[idx]; tsBubble.style.opacity = '1'; }
    }
    if (done && !tsDone){ tsDone = true; if (tsSlot) tsSlot.classList.add('cel'); }
    else if (!done && tsDone){ tsDone = false; if (tsSlot) tsSlot.classList.remove('cel'); }
  }
  setInterval(function(){ try { drawTimer(); } catch(e){} }, 700);

  /* ---------- الإقلاع ---------- */
  range.value = S.min;
  soundBtn.textContent = S.sound ? '🔊 صوت' : '🔇 صوت';
  soundBtn.setAttribute('aria-pressed', S.sound ? 'true' : 'false');
  if (S.running){
    if (!S.start) S.start = Date.now() - S.elapsed;
    S.elapsed = Math.min(totalMs(), Date.now() - S.start);
    if (S.elapsed >= totalMs()){ S.running = false; S.start = 0; wr(KEY, S); }
  }
  paintChar();
  paint();
  sayTick();
  if (S.running) startTicker();
})();
