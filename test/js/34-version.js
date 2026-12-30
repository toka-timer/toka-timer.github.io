/* 34-version — رقم نسخة /test/ + فرض التحديث */
(function(){
 var V='v107';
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
 if('serviceWorker' in navigator){
   navigator.serviceWorker.addEventListener('controllerchange',function(){
     var k='swc_'+V;
     try{ if(sessionStorage.getItem(k))return; sessionStorage.setItem(k,'1'); }catch(e){}
     location.reload();
   });
   window.addEventListener('load',function(){
     try{
       navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(function(reg){
         try{reg.update();}catch(e){}
         setInterval(function(){try{reg.update();}catch(e){}},3600000);
       }).catch(function(){});
     }catch(e){}
   });
 }
})();
