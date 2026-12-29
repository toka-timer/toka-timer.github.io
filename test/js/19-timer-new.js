/* 19-timer-new — مستخرج من index_v372.html سطر 5795. وظايف: ar, brk, buildScenes, longLen, pad, paint, scene, shortLen, view */
/* ===== التايمر الجديد: الأرقام في تلات بلوكات + شريط + تابّات + مشاهد Lofi ===== */
(function(){
  var SCENES=[{v:'bookshop',l:'متجر كتب'},{v:'cafe',l:'مقهى'},{v:'cabin',l:'كوخ في الغابة'},{v:'snowcity',l:'مدينة ثلجية'}];
  var IMG={bookshop:'lofi-bookshop.jpg',cafe:'lofi-cafe.jpg',cabin:'lofi-cabin.jpg',snowcity:'lofi-snowcity.jpg'};
  var AD='٠١٢٣٤٥٦٧٨٩';
  function ar(x){return String(x).replace(/[0-9]/g,function(c){return AD[+c];});}
  function pad(n){n=Math.max(0,Math.floor(n));return (n<10?'0':'')+n;}
  function scene(){var v=read('lofi-scene.v1','bookshop');return IMG[v]?v:'bookshop';}
  function view(){var v=read('timer-view.v1','pomodoro');return (v==='short'||v==='long')?v:'pomodoro';}
  function brk(){return window.timerBreak?window.timerBreak.get():null;}
  function shortLen(){return Math.max(1,Math.round(minutes/12));}
  function longLen(){return Math.min(30,Math.max(1,Math.round(minutes/12))*3);}

  function paint(){
    var p=document.getElementById('panel'), inner=document.getElementById('tsInner');
    if(!p||!inner) return;
    var st=(typeof timerStyle!=='undefined'&&(timerStyle==='lofi'||timerStyle==='dar'))?timerStyle:'normal';
    p.classList.remove('ts-normal','ts-lofi','ts-dar'); p.classList.add('ts'); p.classList.add('ts-'+st);
    inner.classList.add('ts-inner');
    if(st==='lofi'){ p.style.backgroundImage='url('+IMG[scene()]+')'; } else { p.style.backgroundImage=''; }

    var b=brk(), v=view(), secs, total, label, pct;
    if(v!=='pomodoro'){
      var len=(v==='short')?shortLen():longLen();
      total=len*60;
      if(b&&b.total){ total=b.total*60; secs=Math.max(0,Math.round((b.endAt-Date.now())/1000)); }
      else { secs=total; }
      label=(v==='short'?'استراحة قصيرة':'استراحة طويلة')+' · '+ar(len)+' دقيقة';
      pct=total?(1-secs/total):0;
    } else {
      total=Math.max(1,minutes)*60;
      secs=Math.max(0,typeof remaining==='number'?remaining:0);
      label=(finished?'خلصت الجلسة ✓':(running?'وقت التركيز':'جاهز للتركيز'))+' · '+ar(minutes)+' دقيقة';
      pct=1-secs/total;
    }
    pct=Math.min(1,Math.max(0,pct));
    document.getElementById('tsH').textContent=pad(secs/3600);
    document.getElementById('tsM').textContent=pad((secs%3600)/60);
    document.getElementById('tsS').textContent=pad(secs%60);
    document.getElementById('tsStatus').textContent=label;
    document.getElementById('tsBarFill').style.width=(pct*100).toFixed(1)+'%';

    var tb=document.querySelectorAll('#tsTabs button');
    for(var i=0;i<tb.length;i++) tb[i].classList.toggle('on', tb[i].getAttribute('data-tm')===v);
    var sb=document.querySelectorAll('#tsScenes button');
    for(var j=0;j<sb.length;j++) sb[j].classList.toggle('on', sb[j].getAttribute('data-sc')===scene());
    var sc=document.getElementById('tsScenes');
    if(sc) sc.style.display=(st==='lofi')?'flex':'none';
  }

  function buildScenes(){
    var box=document.getElementById('tsScenes'); if(!box) return;
    var h='';
    for(var i=0;i<SCENES.length;i++) h+='<button type="button" data-sc="'+SCENES[i].v+'">'+SCENES[i].l+'</button>';
    box.innerHTML=h;
  }

  var tabs=document.getElementById('tsTabs');
  if(tabs) tabs.addEventListener('click',function(e){
    var btn=e.target&&e.target.closest?e.target.closest('button'):null; if(!btn) return;
    var v=btn.getAttribute('data-tm');
    if(v==='pomodoro'){ store('timer-view.v1','pomodoro'); paint(); return; }
    var len=(v==='short')?shortLen():longLen();
    if(!brk()&&(!window.timerBreak||!window.timerBreak.begin(len)))return;
    store('timer-view.v1',v); paint();
  });

  var scBox=document.getElementById('tsScenes');
  if(scBox) scBox.addEventListener('click',function(e){
    var btn=e.target&&e.target.closest?e.target.closest('button'):null; if(!btn) return;
    store('lofi-scene.v1',btn.getAttribute('data-sc'));
    paint();
  });

  var _r=render;
  render=function(){ _r(); try{ paint(); }catch(e){} };


  // ===== مبدّل الشكل على شاشة التايمر نفسها =====
  var SW=[{v:'dar',l:'دار ✨'},{v:'normal',l:'عادي'},{v:'lofi',l:'Lofi 🎧'}];
  var swBox=document.getElementById('tsStyleChips');
  function paintSw(){
    if(!swBox) return;
    var cur=(typeof timerStyle!=='undefined')?timerStyle:'dar';
    var b=swBox.querySelectorAll('button');
    for(var i=0;i<b.length;i++) b[i].classList.toggle('on', b[i].getAttribute('data-ts')===cur);
  }
  if(swBox){
    var hh='';
    for(var k=0;k<SW.length;k++) hh+='<button type="button" data-ts="'+SW[k].v+'">'+SW[k].l+'</button>';
    swBox.innerHTML=hh;
    swBox.addEventListener('click',function(e){
      var btn=e.target&&e.target.closest?e.target.closest('button'):null; if(!btn) return;
      timerStyle=btn.getAttribute('data-ts');
      try{ store('timer-style.v1',timerStyle); }catch(x){}
      try{ render(); }catch(x){}
      paintSw();
    });
  }

  buildScenes(); paint(); paintSw();
  setInterval(function(){ try{ paint(); paintSw(); }catch(e){} },400);
})();
