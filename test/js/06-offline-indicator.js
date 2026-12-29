/* 06-offline-indicator — مستخرج من index_v372.html سطر 3417. وظايف: check, say */
/* offline-ready indicator: true only if the service worker controls the page and every core + media file is in the app cache */
(function(){
  var FILES = ['./','./index.html','./rb.js','./manifest.webmanifest','./icon-192.png','./ypt1.p0','./ypt1.p1','./ypt1.p2','./ypt1.p3','./ypt1.p4','./ypt1.p5','./ypt2.p0','./ypt2.p1','./rain.p0','./rain.p1','./rain.p2'];
  var el = document.getElementById('offState');
  function say(t, ok){ if (!el) return; el.textContent = t; el.style.color = ok ? '#1d5a4e' : '#8f2d42'; el.style.background = ok ? '#e0f2ec' : '#fbe4e8'; el.style.borderColor = ok ? '#8fc9b9' : '#e3a4b2'; }
  function check(){
    try {
      if (!el) return;
      if (!('serviceWorker' in navigator) || !window.caches) { say('المتصفح ده مش بيدعم الشغل بدون نت.', false); return; }
      if (!navigator.serviceWorker.controller) { say('لسه مش جاهز للشغل بدون نت. افتح التطبيق مرة على نت كويس وسيبه حوالي ١٠ ثواني، وبعدين اقفله وافتحه.', false); return; }
      caches.keys().then(function(keys){
        var names = keys.filter(function(k){ return k.indexOf('toka-timer-v') === 0; });
        if (!names.length) return false;
        names.sort(function(a,b){ return parseInt(a.split('-v')[1],10) - parseInt(b.split('-v')[1],10); });
        return caches.open(names[names.length-1]).then(function(c){
          return Promise.all(FILES.map(function(f){ return c.match(f); }));
        }).then(function(r){ return r.every(function(x){ return !!x; }); });
      }).then(function(ok){
        if (ok) {
          say('جاهز للعمل بدون نت ✓', true);
          try { if (!localStorage.getItem('persist-asked.v1') && navigator.storage && navigator.storage.persist) { navigator.storage.persist(); localStorage.setItem('persist-asked.v1', '1'); } } catch(e) {}
        } else say('لسه مش جاهز للشغل بدون نت. افتح التطبيق مرة على نت كويس وسيبه حوالي ١٠ ثواني، وبعدين اقفله وافتحه.', false);
      }).catch(function(){ say('مقدرتش أتأكد دلوقتي.', false); });
    } catch(e) {}
  }
  window.addEventListener('load', function(){ setTimeout(check, 2500); setTimeout(check, 12000); });
  window.addEventListener('online', function(){ setTimeout(check, 4000); });
  try { navigator.serviceWorker.addEventListener('controllerchange', function(){ setTimeout(check, 3000); }); } catch(e) {}
})();
