// Copyright (c) 2026 Dr. Khadija (دكتورة خديجة), owner of "رفيق الدرب". All rights reserved. Owner: https://t.me/+F166KQqr9IU1YjVk . No copying, redistribution or claiming as your own without written permission.
// مؤقّت المذاكرة التحفيزي - service worker
// IMPORTANT: bump this version on every app update so users get the new files.
var CACHE_NAME = 'rafeeq-test-v232';
var CORE = ['./', './index.html', './js/01-teacher-corner-camps.js','./js/02-error-log.js','./js/03-study-room.js','./js/04-notes-bridge.js','./js/05-visit-counter.js','./js/06-offline-indicator.js','./js/07-adhkar-popup.js','./js/08-reminder-sounds.js','./js/09-adhkar-schedule.js','./js/10-books.js','./js/11-quran.js','./js/12-recitation.js','./js/13-review.js','./js/14-hours-view.js','./js/15-himma-data.js','./js/16-himma-ui.js','./js/17-timer-ui.js','./js/18-prayer-times.js','./js/19-timer-new.js','./js/20-fit.js','./js/21-icons.js','./js/22-tasks.js','./js/23-error-notebook.js','./js/24-settings.js','./js/25-data-transfer.js','./js/26-sidebar-order.js','./js/27-complaints.js','./js/28-devices-counter.js','./js/29-dream.js','./js/29-dream-map.js','./js/30-ask-md.js','./js/31-subjects.js','./js/32-himma-extra.js','./js/33-embed-guard.js','./js/34-version.js','./tour.js', './wb.js', './pf.js', './ask.js', './rb.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-32.png', './avatars/girl.webp', './avatars/hijab.webp', './avatars/boy.webp', './css/01-app-base.css', './css/02-reminder-sounds.css', './css/03-adhkar.css', './css/04-timer.css', './css/05-dark.css', './css/06-tablet.css', './css/07-quran.css', './css/08-data-transfer.css', './css/09-teacher-camps.css', './css/10-focus-pill.css', './css/11-achievement.css', './css/12-himma.css', './css/13-counters.css', './css/14a-adhan.css', './css/14b-prayer.css', './css/14c-icons.css', './css/14d-tasks.css', './css/14e-error-book.css', './css/14f-sheet.css', './css/15-drawer.css','css/16-themes.css','js/35-themes.js','./js/37-icey.js?v=231'];
var LATE = ['./sfx/azkar-sabah.m4a', './sfx/azkar-masaa.m4a', './dua.m4a', './adhan.m4a'];
var EXTRA = ['./sfx/rain.m4a', './sfx/zikr-salawat.m4a', './sfx/zikr-tasbih.m4a', './pdfjs/pdf.min.mjs', './pdfjs/pdf.worker.min.mjs'];

// fetch with a hard ceiling so a hung request can never stall the install
function timeoutFetch(u, ms){
  // cache-bust the CDN too: GitHub Pages can serve a stale copy for a minute
  // after a push, which once stored old data under a new cache name.
  var bust = u + (u.indexOf('?') > -1 ? '&' : '?') + 'v=' + CACHE_NAME;
  return Promise.race([
    fetch(bust, { cache: 'reload' }),
    new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('timeout ' + u)); }, ms); })
  ]);
}

self.addEventListener('install', function(e){
  // no automatic skipWaiting: a new worker waits until the page asks for it (SKIP_WAITING),
  // so an update can never take over and reload the page while she is studying.
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(c){
      // core (4 small files) must all cache or install fails and retries later;
      // cache:'reload' bypasses any stale/corrupt HTTP cache entry
      var core = Promise.all(CORE.map(function(u){
        return timeoutFetch(u, 30000).then(function(r){
          if (!r.ok) throw new Error('core fetch failed: ' + u);
          return c.put(u, r);
        });
      }));
      // extra media: each on its own, capped at 15s; a slow or failed one never blocks install
      var extra = Promise.all(EXTRA.map(function(u){
        return timeoutFetch(u, 15000).then(function(r){
          if (r && r.ok) return c.put(u, r);
        }).catch(function(){ return null; });
      }));
      return Promise.all([core, extra]);
    })
  );
});

function warmLate(){
  // adhkar audio is ~5.8MB: fetch it only after the app is usable, never during install
  try{
    caches.open(CACHE_NAME).then(function(c){
      return c.keys().then(function(have){
        var names = have.map(function(r){ return new URL(r.url).pathname; });
        LATE.forEach(function(u){
          if(names.indexOf(u.replace('./','/test/'))>-1 || names.indexOf(u.replace('./','/'))>-1) return;
          fetch(u).then(function(r){ if(r && r.ok) c.put(u, r); }).catch(function(){});
        });
      });
    });
  }catch(e){}
}
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k.indexOf('rafeeq-test-') === 0 && k !== CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); }).then(function(){ setTimeout(warmLate, 20000); })
  );
});

self.addEventListener('message', function(e){
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// حماية من index.html المقطوع: لو الـCDN رجّع الصفحة ناقصة (بيحصل لحظة البناء) واتخزنت،
// التطبيق بيفضل يفتح من غير تنسيق. بنخزّن بس لو الصفحة كاملة وفيها </html>.
function putIndexSafe(key, r){
  try{
    var copy = r.clone();
    copy.text().then(function(txt){
      if(!txt || txt.length < 20000) return;
      if(txt.slice(-400).indexOf('</html>') === -1) return;
      caches.open(CACHE_NAME).then(function(c){
        c.put(key, new Response(txt, {status:200, headers:{'Content-Type':'text/html; charset=utf-8'}}));
      }).catch(function(){});
    }).catch(function(){});
  }catch(e){}
}

// cache-first for our own GET files: app works fully offline after first load
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  if (e.request.url.indexOf(self.location.origin) !== 0) return;
  // Quran audio: never cached by the app cache; the page manages its own cache and streams from the network
  if (new URL(e.request.url).pathname.indexOf('/quran/') !== -1) return;
  if (new URL(e.request.url).pathname.indexOf('/mushaf/') !== -1) return;
  // guide videos: never cached, straight from the network when tapped
  if (/\.mp4$/.test(new URL(e.request.url).pathname)) return;
  e.respondWith(
    (e.request.mode === 'navigate'
      ? fetch(e.request).then(function(r){
          try{ if(r && r.ok && r.status===200) putIndexSafe('./index.html', r); }catch(x){}
          return r;
        }).catch(function(){
          return caches.match(e.request).then(function(r){ return r || caches.match('./index.html'); });
        })
      : (function(){
          // البيانات والداتا: الأحدث أولاً، والكاش احتياطي لو مفيش نت.
          // (الكاش-أولاً هنا خلى التطبيق يعرض أرقام قديمة بعد كل تحديث.)
          var p=new URL(e.request.url).pathname;
          var fresh=/\/js\/(15-himma-data|01-teacher-corner-camps|16-himma-ui|33-embed-guard|34-version)\.js$/.test(p)||/\/index\.html$/.test(p)||p.slice(-1)==='/';
          if(fresh){
            return fetch(e.request,{cache:'no-store'}).then(function(r){
              try{ if(r&&r.ok){ var pp=new URL(e.request.url).pathname; if(/\/index\.html$/.test(pp) || pp.slice(-1)==='/'){ putIndexSafe(e.request, r); } else { caches.open(CACHE_NAME).then(function(c){ c.put(e.request,r.clone()); }); } } }catch(x){}
              return r;
            }).catch(function(){ return caches.match(e.request).then(function(r){ return r || Response.error(); }); });
          }
          return caches.match(e.request).then(function(r){ return r || fetch(e.request); });
        })()
    ).catch(function(){
      if (e.request.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    })
  );
});

// ---- reminders push (empty push; the text is written here from reminders stored on this device) ----
function remList(){return new Promise(function(res){try{var q=indexedDB.open('rafeeq-rem',1);q.onupgradeneeded=function(){q.result.createObjectStore('k');};q.onsuccess=function(){try{var g=q.result.transaction('k').objectStore('k').get('list');g.onsuccess=function(){res(g.result||[]);};g.onerror=function(){res([]);};}catch(e){res([]);}};q.onerror=function(){res([]);};}catch(e){res([]);}});}
self.addEventListener('push', function(e){
  e.waitUntil(remList().then(function(list){
    var n=new Date(),now=n.getHours()*60+n.getMinutes(),due=list.filter(function(x){var m=/^(\d\d):(\d\d)$/.exec(x.t||'');if(!m)return false;var t=+m[1]*60+ +m[2];return now>=t-2&&now<=t+15;});
    if(!due.length)due=[{l:'',t:'g'}];
    return Promise.all(due.slice(0,3).map(function(x){
      var body=x.t==='g'?'عندك تذكير في رفيق الدرب.':'رفيق الدرب يذكرك ب '+(x.w?'ورد القرآن اليومي':x.l);
      return self.registration.showNotification('رفيق الدرب',{body:body,tag:'rafeeq-'+x.t+(x.w?'w':''),icon:'./icon-192.png',badge:'./icon-192.png',lang:'ar',dir:'rtl'});
    }));
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){if('focus' in cs[i])return cs[i].focus();}
    return self.clients.openWindow('./');
  }));
});
