/* 04-notes-bridge — مستخرج من index_v372.html سطر 3321. وظايف: curVer, say, showUpdate */
(function(){
  try {
  if (!('serviceWorker' in navigator)) return;
  var refreshing = false;
  // reload once per cache version, never within 3s of load (a surprise reload mid-study is worse than a stale page)
  navigator.serviceWorker.addEventListener('controllerchange', function(){
    if (refreshing) return;
    if (!window.__swAccepted) return;   // reload only after an update the user accepted
    try{ if((Date.now()-(window.__t0||0))<3000) return; }catch(e){}
    var k='sw-reloaded:'+(window.__swVer||'v');
    try{ if(localStorage.getItem(k)) return; localStorage.setItem(k,'1'); }catch(e){}
    refreshing = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js?v=125', { updateViaCache: 'none' }).catch(function(){ return null; }).then(function(reg){
  if (!reg) return;
    window.__swReg = reg;
    reg.update();
    setInterval(function(){ reg.update(); }, 15*60*1000);
    document.addEventListener('visibilitychange', function(){
      if (!document.hidden) reg.update();
    });
    if (reg.waiting) showUpdate(reg.waiting);
    reg.addEventListener('updatefound', function(){
      var sw = reg.installing;
      if (!sw) return;
      sw.addEventListener('statechange', function(){
        if (sw.state === 'installed' && navigator.serviceWorker.controller) showUpdate(sw);
      });
    });
  }).catch(function(){});
  window.__swCheck = function(msgId){
    var m = document.getElementById(msgId);
    function say(t){ if (m) m.textContent = t; }
    function curVer(){
      try {
        return caches.keys().then(function(keys){
          var cur = keys.filter(function(k){ return k.indexOf('toka-timer-') === 0 || k.indexOf('rafeeq-test-') === 0 || k.indexOf('rafeeq-preview-') === 0; }).sort(function(x, y){ return parseInt(x.split('-v')[1] || 0, 10) - parseInt(y.split('-v')[1] || 0, 10); }).pop();
          return cur ? cur.replace(/^toka-timer-v/,'').replace(/^rafeeq-test-v/,'').replace(/^rafeeq-preview-v/,'') : '؟';
        }).catch(function(){ return '؟'; });
      } catch(e) { return Promise.resolve('؟'); }
    }
    if (!window.__swReg) { say('المتصفح مش بيدعم التحديث من هنا، أو التسجيل فشل. افتحي التطبيق من الأول.'); return; }
    if (!navigator.onLine) { say('مفيش نت دلوقتي، مقدرش أدوّر على تحديث. وصّلي نت وجرّبي تاني.'); return; }
    say('بندوّر على نسخة جديدة...');
    var reg = window.__swReg;
    var done = false;
    var guard = setTimeout(function(){ if (!done) { done = true; say('التحقق أخد وقت طويل. النت ضعيف غالبًا. جرّبي تاني.'); } }, 20000);
    reg.update().then(function(){
      if (done) return;
      var w = reg.installing || reg.waiting;
      if (w) {
        done = true; clearTimeout(guard);
        say('لقيت نسخة جديدة، بتتثبّت دلوقتي. التطبيق هيعيد التشغيل لوحده...');
        try { window.__swAccepted = true; w.postMessage({type:'SKIP_WAITING'}); } catch(e) {}
        return;
      }
      setTimeout(function(){
        if (done) return;
        var w2 = reg.installing || reg.waiting;
        if (w2) { done = true; clearTimeout(guard); say('لقيت نسخة جديدة، بتتثبّت دلوقتي...'); try { window.__swAccepted = true; w2.postMessage({type:'SKIP_WAITING'}); } catch(e) {} return; }
        done = true; clearTimeout(guard);
        say('إنتي على آخر نسخة ✓ (الإصدار ' + (window.__swVer || '؟') + ')');
      }, 1500);
    }).catch(function(){
      if (done) return;
      done = true; clearTimeout(guard);
      say('معرفتش أتحقق من التحديث (النت أو الموقع مش متاح). جرّبي تاني بعد شوية.');
    });
  };
  function showUpdate(worker){
    var banner = document.getElementById('update-banner');
    if (!banner) return;
    banner.style.display = 'block';
    var apply = function(){ window.__swAccepted = true; worker.postMessage({type:'SKIP_WAITING'}); };
    document.getElementById('update-btn').onclick = apply;
    setTimeout(apply, 5000);
  }
  } catch(swErr) {}
})();
