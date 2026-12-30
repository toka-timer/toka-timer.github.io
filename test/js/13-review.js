/* 13-review — مستخرج من index_v372.html سطر 4357. وظايف: actOpen, calOpen, calWeb, fdt, idbPut, isAnd, items, later, nextAt, openSheet, pad, post, stat, sync … */
(function(){
var PUSH_URL='',VAPID='BLVqucDKFsa4YW5T80Re_DVlrOzDwWEyaRLZDveSVOrJcP_LTBjixKo_GMV1KFV_4ENzxaNSZqcTQ9ptubFkgYs';
var $p=function(i){return document.getElementById(i);};
var timer=null;
function u8(b){var p='='.repeat((4-b.length%4)%4),s=atob((b+p).replace(/-/g,'+').replace(/_/g,'/')),o=new Uint8Array(s.length);for(var i=0;i<s.length;i++)o[i]=s.charCodeAt(i);return o;}
function idbPut(v){return new Promise(function(res){var q=indexedDB.open('rafeeq-rem',1);q.onupgradeneeded=function(){q.result.createObjectStore('k');};q.onsuccess=function(){try{var tx=q.result.transaction('k','readwrite');tx.objectStore('k').put(v,'list');tx.oncomplete=function(){res(true);};tx.onerror=function(){res(false);};}catch(e){res(false);}};q.onerror=function(){res(false);};});}
function items(){var out=[];var r=read('reminders.v1',[]);if(Array.isArray(r))r.forEach(function(x){if(x.on&&x.t)out.push({l:x.l,t:x.t});});var w=read('mushaf-wird.v1',null);if(w&&w.on&&w.t)out.push({l:'ورد القرآن اليومي',t:w.t,w:1});return out;}
function tz(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone;}catch(e){return 'Africa/Cairo';}}
function stat(m){$p('pStat').textContent=m;}
function ui(){var ok='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;var on=read('push-on.v1',false);
 if(!PUSH_URL){stat('التذكيرات بتحتاج خدمة إشعارات عن بعد، وهي مش متاحة في التطبيق دلوقتي. اللي شغال جواه من غير نت: تنبيه نهاية التايمر، وأذان الصلاة.');$p('pOn').disabled=true;$p('pOff').style.display='none';return;}
 if(!ok){stat('المتصفح ده مش بيدعم إشعارات الويب. جرّبي كروم على أندرويد.');$p('pOn').disabled=true;$p('pOff').style.display='none';return;}
 $p('pOn').disabled=false;$p('pOn').style.display=on?'none':'';$p('pOff').style.display=on?'':'none';
 stat(on?'الإشعارات شغّالة على الجهاز ده ✓ ('+(window.__pushN||items().length)+' ميعاد).':(Notification.permission==='denied'?'الإشعارات مقفولة من إعدادات الموبايل للتطبيق. شغّليها من هناك الأول.':'الإشعارات مش شغّالة.'));}
function post(method,body){return fetch(PUSH_URL+'/sub',{method:method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){return {s:r.status,j:j};});});}
function sync(){var list=items();idbPut(list);var on=read('push-on.v1',false),ep=read('push-ep.v1','');if(!on||!ep||!PUSH_URL)return Promise.resolve();
 return post('POST',{e:ep,tz:tz(),times:list.map(function(x){return x.t;})}).then(function(r){if(r.s===200){window.__pushN=r.j.n;window.__pushAt=Date.now();store('push-dirty.v1',false);ui();}else if(r.s===429){store('push-dirty.v1',true);setTimeout(function(){sync();},35000);}else if(r.s===503){stat('الخادم مليان دلوقتي. جرّبي بعدين.');}else{stat('حصلت مشكلة في تحديث المواعيد.');}}).catch(function(){store('push-dirty.v1',true);stat('مفيش نت دلوقتي، المواعيد هتتحدّث لما النت يرجع.');});}
function later(){clearTimeout(timer);timer=setTimeout(sync,1500);}
var _s=store;store=function(k,v){var r=_s(k,v);if(k==='reminders.v1'||k==='mushaf-wird.v1')later();return r;};
$p('pOn').onclick=function(){if(typeof Notification==='undefined'){stat('المتصفح ده مش بيدعم إشعارات الويب.');return;}if(!navigator.onLine){stat('محتاجة نت عشان تشغّلي الإشعارات.');return;}
 Notification.requestPermission().then(function(p){if(p!=='granted'){ui();return;}
  return navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID)});});}).then(function(sub){_s('push-ep.v1',sub.endpoint);_s('push-on.v1',true);return idbPut(items()).then(sync);}).then(ui);
 }).catch(function(e){stat('معرفتش أشغّل الإشعارات (ممكن نت أو إعدادات المتصفح).');});};
$p('pOff').onclick=function(){var ep=read('push-ep.v1','');
 navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription();}).then(function(s){return s&&s.unsubscribe();}).then(function(){return ep&&PUSH_URL?post('DELETE',{e:ep}).catch(function(){}):null;}).then(function(){_s('push-on.v1',false);_s('push-ep.v1','');ui();});};
// calendar link
function isAnd(){return /Android/i.test(navigator.userAgent);}
function pad(n){return String(n).padStart(2,'0');}
function fdt(x){return x.getFullYear()+pad(x.getMonth()+1)+pad(x.getDate())+'T'+pad(x.getHours())+pad(x.getMinutes())+'00';}
function calWeb(title,d,daily){var e=new Date(d.getTime()+15*60000);var u='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(title)+'&dates='+fdt(d)+'/'+fdt(e)+'&ctz='+encodeURIComponent(tz())+(daily?'&recur='+encodeURIComponent('RRULE:FREQ=DAILY'):'')+'&details='+encodeURIComponent('من تطبيق رفيق الدرب');return u;}
function calOpen(label,d,daily){var title='رفيق الدرب يذكرك ب '+label,web=calWeb(title,d,daily);
 if(isAnd()){var q=web.slice('https://'.length);location.href='intent://'+q+'#Intent;scheme=https;package=com.google.android.calendar;S.browser_fallback_url='+encodeURIComponent(web)+';end';}
 else window.open(web,'_blank','noopener');}
function nextAt(t){var m=/^(\d\d):(\d\d)$/.exec(t);if(!m)return null;var n=new Date(),d=new Date(n.getFullYear(),n.getMonth(),n.getDate(),+m[1],+m[2]);if(d<=n)d.setDate(d.getDate()+1);return d;}
window.addToCal=function(label,t){var d=nextAt(t);if(d)calOpen(label,d,true);};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cal]');if(!b)return;var k=b.getAttribute('data-cal');if(k==='wird'){var w=read('mushaf-wird.v1',null);if(!w||!w.t){alert('حدّدي وقت الورد الأول من تبويب اقرأ كتاب ربك.');return;}addToCal('ورد القرآن اليومي',w.t);}else{var r=read('reminders.v1',[])[+k];if(r)addToCal(r.l,r.t);}});
// reminder chips
document.getElementById('rChips').onclick=function(e){var b=e.target.closest('button');if(!b)return;document.getElementById('rLbl').value=b.getAttribute('data-l');document.getElementById('rTime').focus();};
// task calendar sheet
var csTask=null,CS=function(i){return document.getElementById(i);};
function openSheet(t){csTask=t;var n=new Date(),h=new Date(n.getTime()+3600000);h.setMinutes(0,0,0);CS('csT').textContent='ضيفي «'+t.t+'» في التقويم';CS('csD').value=h.getFullYear()+'-'+pad(h.getMonth()+1)+'-'+pad(h.getDate());CS('csH').value=pad(h.getHours())+':00';CS('csN').textContent='مرة واحدة في الميعاد ده. بيفتح التقويم وإنتي بتدوسي حفظ.';CS('calSheet').style.display='block';}
document.getElementById('taskList').addEventListener('click',function(e){var b=e.target.closest('button.tcal');if(!b)return;var t=tasks[+b.getAttribute('data-t')];if(t)openSheet(t);});
CS('csX').onclick=function(){CS('calSheet').style.display='none';};
CS('csGo').onclick=function(){var dv=CS('csD').value,tv=CS('csH').value;if(!dv||!tv||!csTask)return;var p=dv.split('-'),q=tv.split(':');var d=new Date(+p[0],+p[1]-1,+p[2],+q[0],+q[1]);CS('calSheet').style.display='none';calOpen(csTask.t,d,false);};
function actOpen(){var esc=function(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');},AR=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};var on=read('push-on.v1',false),L=items(),h='';
 h+='<div>الإشعارات على الجهاز ده: <b>'+(on?'شغّالة ✓':'مش شغّالة')+'</b></div>';
 if(!L.length)h+='<div>مفيش أي تذكير شغّال (لا في تذكيراتي ولا ورد القرآن).</div>';
 else{h+='<div>اللي شغّال عندك:</div><ul style="margin:4px 0;padding-inline-start:20px">';L.forEach(function(x){h+='<li>'+esc(x.l)+' — '+AR(x.t)+(x.w?' (ورد القرآن، بيتقفل من تبويب اقرأ كتاب ربك أو من تذكيراتي)':'')+'</li>';});h+='</ul>';}
 if(on){var n=window.__pushN;h+='<div>المواعيد عند الخادم: <b>'+(n===undefined?'لسه ما اتزامنتش في الجلسة دي':AR(n))+'</b>'+(n!==undefined&&n!==new Set(L.map(function(x){return x.t;})).size?' <span style="color:#b00">(مختلفة عن اللي عندك، دوسي حدّثي)</span>':'')+'</div>';}
 if(read('push-dirty.v1',false))h+='<div style="color:#b00">فيه تحديث مواعيد لسه ما وصلش للخادم، هيتبعت أول ما النت يتاح.</div>';
 h+='<p class="cap">ملحوظة: الخادم بيخزّن الأوقات بس (بدون عدد المرات)، فلو فيه ميعادين في نفس الوقت بيتحسبوا مرة واحدة.</p>';
 document.getElementById('actBody').innerHTML=h;document.getElementById('actN').textContent='';document.getElementById('actSheet').style.display='block';}
document.getElementById('pWhat').onclick=actOpen;
document.getElementById('actX').onclick=function(){document.getElementById('actSheet').style.display='none';};
document.getElementById('actSync').onclick=function(){var b=document.getElementById('actN');if(!read('push-on.v1',false)){b.textContent='الإشعارات مش شغّالة، مفيش حاجة تتحدّث.';return;}b.textContent='بيحدّث...';sync().then(function(){setTimeout(function(){actOpen();document.getElementById('actN').textContent=window.__pushAt&&Date.now()-window.__pushAt<5000?'اتحدّثت ✓':'لسه ما اتحدّثتش (ممكن تكون بعد دقيقة لو لسه محدّثة قبل شوية)';},300);});};
// reconcile once on open and when returning, if an update is pending or push is on
setTimeout(function(){if(read('push-on.v1',false))later();},3000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&read('push-dirty.v1',false))later();});
idbPut(items());ui();
})();

// guide tab (v46)
(function(){var g=document.getElementById('tabGuide');
var _s=showTab;showTab=function(t){_s(t);g.style.display=t==='guide'?'block':'none';if(t==='guide')window.scrollTo(0,0);
 try{var di=document.querySelectorAll('.dritem');for(var k=0;k<di.length;k++)di[k].classList.toggle('sel',di[k].getAttribute('data-go')===t);}catch(e){}};
var dr=document.getElementById('drawer'),ref=dr.querySelector('[data-go=remind]');
var b=document.createElement('button');b.className='dritem';b.setAttribute('data-go','guide');b.innerHTML='<span class="dri">🔔</span>ازاي أشغّل التذكيرات';ref.parentNode.insertBefore(b,ref.nextSibling);
g.addEventListener('click',function(e){var t=e.target;if(!t.classList||!t.classList.contains('gplay'))return;var k=t.getAttribute('data-v'),box=t.parentNode;
 var v=document.createElement('video');v.controls=true;v.preload='none';v.setAttribute('playsinline','');v.style.cssText='max-width:100%;max-height:70vh;display:block;margin:0 auto;border-radius:10px';v.src='./guide/'+k+'.mp4';
 box.innerHTML='';box.appendChild(v);try{v.play();}catch(x){}});
var rs=document.querySelector('#tabRemind .cap');if(rs){var a=document.createElement('button');a.className='gbtn';a.textContent='🔔 ازاي أشغّل التذكيرات؟';a.style.margin='6px 0';a.onclick=function(){showTab('guide');};rs.parentNode.insertBefore(a,rs.nextSibling);}
})();

// owner notice (v47): shows until end of Tuesday Dec 1 2026 (device time), dismissible
(function(){try{var n=document.getElementById('ownerNote');if(!n)return;
var end=new Date(2026,11,2,0,0,0).getTime();var k='owner-note-x.v1';
if(Date.now()<end&&!localStorage.getItem(k)){n.style.display='block';}
document.getElementById('ownerNoteX').onclick=function(){n.style.display='none';try{localStorage.setItem(k,'1');}catch(e){}};}catch(e){}})();
