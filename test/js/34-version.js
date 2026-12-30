/* 34-version — رقم نسخة /test/ + فرض التحديث */
(function(){
 window.__t0=Date.now();
 var V='v199';
 window.__swVer=V;
 function badge(){
   if(document.getElementById('verBadge'))return;
   var d=document.createElement('div');
   d.id='verBadge';
   d.textContent='نسخة test '+V;
   d.style.cssText='position:fixed;bottom:6px;inset-inline-start:8px;z-index:99999;font-size:11px;opacity:.55;background:rgba(0,0,0,.06);color:#2b2434;padding:2px 8px;border-radius:8px;pointer-events:none;font-family:inherit';
   (document.body||document.documentElement).appendChild(d);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',badge);else badge();
 setInterval(badge,2500);
})();
