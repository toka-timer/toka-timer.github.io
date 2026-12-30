/* 08-reminder-sounds — مستخرج من index_v372.html سطر 3580. وظايف: arEvery, hide, paint, play, sayEvery, start, stop, tick, toast */
/* أصوات تذكير: ذكر بصوت كل شوية والتطبيق مفتوح + بطاقة صغيرة. ملفات الصوت محفوظة في الكاش بتاع الـservice worker. */
(function(){
var SOUNDS = [
  { k:'salawat', l:'الصلاة على النبي', f:'sfx/zikr-salawat.m4a',
    t:'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ' },
  { k:'tasbih', l:'التسبيح', f:'sfx/zikr-tasbih.m4a', t:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ' }
];
var SRC = 'مشاري راشد العفاسي — أذكار الصباح والمساء';
var EVERY = [10, 15, 30, 60];
var on = read('zikr-on.v1', false), every = read('zikr-every.v1', 15), idx = read('zikr-idx.v1', 0);
if (EVERY.indexOf(every) < 0) every = 15;
var timer = null, el = null, toastT = null;
var box = document.getElementById('zkToast'), btn = document.getElementById('zkBtn'),
    everyBox = document.getElementById('zkEvery'), sndBox = document.getElementById('zkSounds'), msg = document.getElementById('zkMsg');

function play(s){
  try { ambDuck('zikr', true); } catch(e) {}
  try {
    if (!el) {
      el = new Audio(); el.preload = 'auto';
      el.addEventListener('ended', function(){ try { ambDuck('zikr', false); } catch(e) {} });
    }
    el.src = s.f;
    try { el.currentTime = 0; } catch(e) {}
    var r = el.play();
    if (r && r.catch) r.catch(function(){ try { ambDuck('zikr', false); } catch(e) {} if (msg) msg.textContent = 'المتصفح منع الصوت — دوس على الصوت تاني.'; });
  } catch(e) {}
}

function hide(){
  if (toastT) { clearTimeout(toastT); toastT = null; }
  if (!box || !box.firstChild) return;
  var c = box.firstChild; c.classList.add('out');
  setTimeout(function(){ if (box) box.innerHTML = ''; }, 240);
}

function toast(s){
  if (!box) return;
  if (toastT) { clearTimeout(toastT); toastT = null; }
  box.innerHTML = '';
  var c = document.createElement('div'); c.className = 'zkCard';
  var b = document.createElement('div'); b.className = 'dkrBody';
  var t = document.createElement('div'); t.className = 'dkrTxt'; t.textContent = s.t;
  var src = document.createElement('div'); src.className = 'dkrSrc'; src.textContent = 'المصدر: ' + SRC;
  b.appendChild(t); b.appendChild(src);
  var k = document.createElement('button'); k.className = 'dkrTick'; k.setAttribute('aria-label', 'تم'); k.textContent = '✓';
  k.onclick = hide;
  c.appendChild(b); c.appendChild(k); box.appendChild(c);
  toastT = setTimeout(hide, 15000);
}

function tick(){
  if (!on || document.hidden) return;
  var s = SOUNDS[idx % SOUNDS.length];
  idx = (idx + 1) % SOUNDS.length; store('zikr-idx.v1', idx);
  play(s); toast(s);
}
function start(){ stop(); if (on) timer = setInterval(tick, every * 60000); }
var MSG_IDLE = 'الأصوات بتتحمّل مرة واحدة وبتشتغل من غير نت بعد كده.';
function arEvery(n){ return String(n).replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
function sayEvery(){
  if (!msg) return;
  msg.textContent = on
    ? 'التذكير هيشتغل كل ' + arEvery(every) + ' دقيقة والتطبيق مفتوح.'
    : 'الاختيار محفوظ: كل ' + arEvery(every) + ' دقيقة. التذكير بيشتغل لما «أصوات التذكير» تكون شغّالة.';
}
function stop(){ if (timer) { clearInterval(timer); timer = null; } }

function paint(){
  if (btn) btn.textContent = on ? 'أصوات التذكير: شغّالة ✓' : 'أصوات التذكير: مقفولة';
  if (everyBox) {
    var h = '';
    for (var i = 0; i < EVERY.length; i++) h += '<button type="button" data-e="' + EVERY[i] + '"' + (EVERY[i] === every ? ' class="sel"' : '') + '>كل ' + arEvery(EVERY[i]) + ' دقيقة</button>';
    everyBox.innerHTML = h;
    var bs = everyBox.getElementsByTagName('button');
    for (var j = 0; j < bs.length; j++) bs[j].onclick = function(){ every = +this.getAttribute('data-e'); store('zikr-every.v1', every); paint(); start(); sayEvery(); };
  }
  if (sndBox) {
    var g = '';
    for (var a = 0; a < SOUNDS.length; a++) g += '<button type="button" data-s="' + a + '">اسمع · ' + SOUNDS[a].l + '</button>';
    sndBox.innerHTML = g;
    var sb = sndBox.getElementsByTagName('button');
    for (var b2 = 0; b2 < sb.length; b2++) sb[b2].onclick = function(){ var s = SOUNDS[+this.getAttribute('data-s')]; play(s); toast(s); };
  }
}

if (btn) btn.onclick = function(){ on = !on; store('zikr-on.v1', on); paint(); if (on) { start(); tick(); sayEvery(); } else { stop(); hide(); if (msg) msg.textContent = MSG_IDLE; } };
document.addEventListener('visibilitychange', function(){ if (!document.hidden && on) start(); });
paint(); start();
window.__zkPlay = function(i){ play(SOUNDS[i]); toast(SOUNDS[i]); };
})();
