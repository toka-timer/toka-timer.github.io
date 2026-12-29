// Copyright (c) 2026 Dr. Khadija (دكتورة خديجة), owner of "رفيق الدرب". All rights reserved. Owner: https://t.me/+F166KQqr9IU1YjVk . No copying, redistribution or claiming as your own without written permission.
// مؤقّت المذاكرة التحفيزي - service worker
// IMPORTANT: bump this version on every app update so users get the new files.
var CACHE_NAME = 'toka-timer-v33-10';
var CORE = ['./', './index.html', './wb.js', './pf.js', './ask.js', './rb.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon-32.png', './dua.m4a', './adhan.m4a', './subjects.js', './himma-extra.js', './js/30-ask-md.js', './avatars/girl.webp', './avatars/hijab.webp', './avatars/boy.webp'];
var EXTRA = ['./sfx/zikr-salawat.m4a', './sfx/zikr-tasbih.m4a', './pdfjs/pdf.min.mjs', './pdfjs/pdf.worker.min.mjs', './bg-girl.jpg', './bg-boy.jpg', './app-f-l.jpg', './app-f-d.jpg', './app-m-l.jpg', './app-m-d.jpg'];

// fetch with a hard ceiling so a hung request can never stall the install
function timeoutFetch(u, ms){
  return Promise.race([
    fetch(u, { cache: 'reload' }),
    new Promise(function(_, rej){ setTimeout(function(){ rej(new Error('timeout ' + u)); }, ms); })
  ]);
}

// صفحة HTML ناقصة (اتقطعت في النص) = كود CSS يظهر على الشاشة كنص.
// عشان كده ما بنخزّن أي صفحة غير لما نتأكد إنها وصلت لآخرها.
function completeHTML(t){
  return typeof t === 'string' && /<\/html>\s*$/i.test(t);
}

self.addEventListener('install', function(e){
  // activate immediately: never leave an update stuck in "waiting" behind an old page
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(c){
      // core (4 small files) must all cache or install fails and retries later;
      // cache:'reload' bypasses any stale/corrupt HTTP cache entry
      var core = Promise.all(CORE.map(function(u){
        return timeoutFetch(u, 30000).then(function(r){
          if (!r.ok) throw new Error('core fetch failed: ' + u);
          if (/\.html?$/.test(u) || /\/$/.test(u)) {
            var cp = r.clone();
            return cp.text().then(function(t){
              if (!completeHTML(t)) throw new Error('truncated html: ' + u);
              return c.put(u, r);
            });
          }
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

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k.indexOf('toka-timer-') === 0 && k !== CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('message', function(e){
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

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
          try{
            if (r && r.ok && r.status === 200) {
              r.clone().text().then(function(t){
                if (!completeHTML(t)) return;
                caches.open(CACHE_NAME).then(function(c){ c.put('./index.html', new Response(t, {headers:{'Content-Type':'text/html; charset=utf-8'}})); });
              }).catch(function(){});
            }
          }catch(x){}
          return r;
        }).catch(function(){
          return caches.match(e.request).then(function(r){ return r || caches.match('./index.html'); });
        })
      : caches.match(e.request).then(function(r){ return r || fetch(e.request); })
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
