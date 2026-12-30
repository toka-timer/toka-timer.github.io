/* 09-adhkar-schedule — مستخرج من index_v372.html سطر 3673. وظايف: adhkarList, load, mins, nativeAdhkar, nowHM, paint, paintBar, play, prefetch, pushAdhkar, say, statusLine, stop, tick … */
/* أذكار الصباح والمساء: تسجيل كامل، وقت يحدده المستخدم، وتحميل مرة واحدة في كاش خاص */
(function(){
var TRACKS = {
  sabah: { l:'أذكار الصباح', f:'sfx/azkar-sabah.m4a' },
  masaa: { l:'أذكار المساء', f:'sfx/azkar-masaa.m4a' }
};
var CACHE = 'azkar-audio-v1', WIN = 20;
var on = read('azkar-on.v1', false);
var times = read('azkar-times.v1', null) || {};
if (!/^\d\d:\d\d$/.test(times.sabah || '')) times.sabah = '05:30';
if (!/^\d\d:\d\d$/.test(times.masaa || '')) times.masaa = '17:30';
var last = read('azkar-last.v1', null) || {};
var el = null, urls = {}, busy = {}, playing = null, natPlaying = null;

var btn = document.getElementById('azBtn'),
    tSab = document.getElementById('azSabahT'), tMas = document.getElementById('azMasaaT'),
    pSab = document.getElementById('azSabahP'), pMas = document.getElementById('azMasaaP'),
    msgEl = document.getElementById('azMsg'), bar = document.getElementById('azNow'),
    barT = document.getElementById('azNowT'), barS = document.getElementById('azNowStop');

function say(t){ if (msgEl) msgEl.textContent = t; }
function todayKey(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate(); }
function nowHM(){ var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
function mins(hm){ var p = String(hm).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }

function load(k){
  if (urls[k]) return Promise.resolve(urls[k]);
  if (busy[k]) return busy[k];
  var f = TRACKS[k].f, p;
  if (typeof caches !== 'undefined' && caches.open) {
    p = caches.open(CACHE).then(function(c){
      return c.match(f).then(function(r){
        if (r) return r;
        return fetch(f, { cache:'reload' }).then(function(res){
          if (!res || !res.ok) throw new Error('fetch');
          try { c.put(f, res.clone()); } catch(e) {}
          return res;
        });
      });
    }).then(function(r){ return r.blob(); });
  } else {
    p = fetch(f).then(function(r){ return r.blob(); });
  }
  busy[k] = p.then(function(b){ urls[k] = URL.createObjectURL(b); delete busy[k]; return urls[k]; })
             .catch(function(){ delete busy[k]; return null; });
  return busy[k];
}

function paintBar(){
  if (!bar) return;
  document.body.classList.toggle('azplaying', !!playing);
  if (!playing) { bar.classList.remove('on'); return; }
  bar.classList.add('on');
  if (barT) barT.textContent = TRACKS[playing].l + ' شغّالة';
}
function stop(){
  if (el) { try { el.pause(); el.currentTime = 0; } catch(e) {} }
  playing = null;
  try { ambDuck('azkar', false); } catch(e) {}
  paintBar();
}
function play(k, ok){
  load(k).then(function(u){
    if (!u) { say('مش قادر ينزّل الصوت دلوقتي — اتأكد من النت وجرب تاني.'); return; }
    if (!el) { el = new Audio(); el.preload = 'auto'; el.addEventListener('ended', stop); }
    el.src = u;
    playing = k;
    try { ambDuck('azkar', true); } catch(e) {}
    var r = el.play();
    var done = function(){ if (ok) { try { ok(); } catch(e) {} } };
    if (r && r.then) r.then(done, function(){ try { ambDuck('azkar', false); } catch(e) {} playing = null; paintBar(); say('المتصفح منع الصوت — دوس «اسمع» تاني.'); });
    else done();
    paintBar();
  });
}
function toggle(k){
  /* in the app the test button plays the same track the alarm plays, through the native service */
  if (nativeAdhkar()) {
    var N = window.RafeeqNative;
    try {
      if (natPlaying === k) { if (typeof N.stopAdhkar === 'function') N.stopAdhkar(); natPlaying = null; }
      else {
        if (natPlaying && typeof N.stopAdhkar === 'function') { try { N.stopAdhkar(); } catch(e) {} }
        N.testAdhkar(k); natPlaying = k;
      }
      return;
    } catch(e) { natPlaying = null; }
  }
  if (playing === k) stop(); else play(k);
}

/* app copy only: hand the adhkar times to the Android alarm scheduler, so they ring with the app closed.
   Same shape as the adhan push: the page owns the times, Android owns the waking up. */
function nativeAdhkar(){ return !!(window.RafeeqNative && typeof window.RafeeqNative.scheduleAdhkarAlarms === 'function'); }
function adhkarList(){
  var out = [], now = Date.now();
  ['sabah', 'masaa'].forEach(function(n){
    var p = String(times[n] || '').split(':'), hh = +p[0] || 0, mm = +p[1] || 0;
    for (var k = 0; k < 30; k++) {
      var d = new Date(); d.setDate(d.getDate() + k);
      var t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm, 0, 0).getTime();
      if (t > now + 60000) out.push({ n: n, t: t });
    }
  });
  out.sort(function(a, b){ return a.t - b.t; });
  return out;
}
function pushAdhkar(){
  try {
    if (!nativeAdhkar()) return;
    window.RafeeqNative.scheduleAdhkarAlarms(JSON.stringify({ on: !!on, list: on ? adhkarList() : [] }));
  } catch(e) {}
}

function prefetch(){
  say('بيتحمّل…');
  Promise.all([load('sabah'), load('masaa')]).then(function(r){
    if (r[0] && r[1]) say('جاهزة بدون نت ✓');
    else say('التحميل ما كملش — هيحاول تاني لما تتشغّل.');
    try { setTimeout(function(){ try { statusLine(); } catch(e){} }, 1800); } catch(e){}
  });
}

function tick(){
  if (nativeAdhkar()) return; /* the app's alarms fire it, so it never plays twice */
  if (!on || document.hidden) return;
  var n = mins(nowHM()), tk = todayKey();
  ['sabah', 'masaa'].forEach(function(k){
    var t = mins(times[k]);
    if (n >= t && n <= t + WIN && last[k] !== tk) {
      play(k, function(){ last[k] = tk; store('azkar-last.v1', last); });
    }
  });
}

function statusLine(){
  if (!on) return;
  var blocked = false;
  try { blocked = !!(window.RafeeqNative && typeof window.RafeeqNative.notifAllowed === 'function' && !window.RafeeqNative.notifAllowed()); } catch (eN) {}
  if (blocked) {
    say('⚠️ الإشعارات مقفولة للتطبيق — من إعدادات التليفون فعّلي إشعارات «رفيق الدرب» عشان الأذكار تسمعك.');
    return;
  }
  var lk = read('azkar-last.v1', null) || {}, parts = [];
  if (lk.sabah) parts.push('صباح ' + lk.sabah);
  if (lk.masaa) parts.push('مساء ' + lk.masaa);
  say((parts.length ? ('آخر مرة اشتغلت: ' + parts.join(' — ')) : 'لسه ما اشتغلتش ولا مرة') + ' • محجوزة ٣٠ يوم جدام.');
}
function paint(){
  if (btn) btn.textContent = on ? 'أذكار الصباح والمساء: شغّالة ✓' : 'أذكار الصباح والمساء: مقفولة';
  try { statusLine(); } catch (eP) {}
  if (tSab) tSab.value = times.sabah;
  if (tMas) tMas.value = times.masaa;
}
if (btn) btn.onclick = function(){
  on = !on; store('azkar-on.v1', on); paint();
  if (on) prefetch(); else { stop(); say('أول ما تتشغّل بتنزّل مرة واحدة، وبعد كده بتشتغل من غير نت.'); }
  pushAdhkar();
};
if (tSab) tSab.onchange = function(){ times.sabah = this.value || '05:30'; store('azkar-times.v1', times); paint(); pushAdhkar(); };
if (tMas) tMas.onchange = function(){ times.masaa = this.value || '17:30'; store('azkar-times.v1', times); paint(); pushAdhkar(); };
if (pSab) pSab.onclick = function(){ toggle('sabah'); };
if (pMas) pMas.onclick = function(){ toggle('masaa'); };
if (barS) barS.onclick = stop;
document.addEventListener('visibilitychange', function(){ if (!document.hidden) { pushAdhkar(); if (on) tick(); } });
paint(); paintBar();
if (on) pushAdhkar();
setTimeout(pushAdhkar, 1500);
setInterval(tick, 20000);
window.__azPlay = play;
})();
