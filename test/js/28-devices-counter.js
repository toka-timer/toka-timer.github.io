/* 28-devices-counter — مستخرج من index_v372.html سطر 7264. وظايف: boot, dev, lsGet, lsSet, paint */
/* عدّاد الأجهزة: كل جهاز بيتحسب مرة واحدة، من غير أي بيانات شخصية */
(function(){
  var API='https://rafeeq-feedback.toka14361.workers.dev/api/seen';
  var AR=function(n){return String(n).replace(/[0-9]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'[+c];});};
  function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
  function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function dev(){
    var id=lsGet('fb-dev.v1','');
    if(id&&/^[a-z0-9]{8,24}$/.test(id))return id;
    var abc='abcdefghijklmnopqrstuvwxyz0123456789',s='';
    try{var b=new Uint8Array(12);(window.crypto||window.msCrypto).getRandomValues(b);for(var i=0;i<b.length;i++)s+=abc[b[i]%abc.length];}catch(e){s=Math.random().toString(36).slice(2,12);}
    s=s.replace(/[^a-z0-9]/g,'').slice(0,16);lsSet('fb-dev.v1',s);return s;
  }
  // الرقم مش بيظهر في الواجهة خالص — بيتحفظ على الجهاز بس عشان يتبعت لصاحبة التطبيق لو سألت
  function paint(n){
    if(n>0)lsSet('users-n.v1',n);
  }
  function boot(){
    paint(lsGet('users-n.v1',0));
    // العد على النسخة المنشورة بس: المعاينة واللوكال وأي تجربة ما بيعدّوش
    if(location.hostname!=='toka-timer.github.io')return;
    if(Date.now()-(lsGet('users-at.v1',0)||0) < 600000)return;
    if(navigator.onLine===false)return;
    fetch(API+'?dev='+encodeURIComponent(dev()),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){
      var n=Math.max(0,Math.floor(Number(j&&j.n)||0));
      if(n>0){lsSet('users-n.v1',n);lsSet('users-at.v1',Date.now());paint(n);}
    }).catch(function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
