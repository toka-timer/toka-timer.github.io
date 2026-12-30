/* 31-subjects — سجل المواد + سؤال بعد الاستراحة + تنبيه نهاية التايمر أوضح.
   ملف مستقل: ما بيلمسش منطق الغرف ولا التذكيرات ولا التايمر، بس بيقرأ ويضيف. */
(function(){
  var $s=function(i){return document.getElementById(i);};
  var DEF=['كيميا','فيزياء','أحياء','عربي','إنجليزي','رياضة','تاريخ','جغرافيا','فلسفة','علم نفس'];
  var list=read('subjects.v1',null); if(!Array.isArray(list)||!list.length) list=DEF.slice();
  var cur=read('subject-cur.v1','');
  var BREAK_TAGS=['صليت','أكلت','اتكلمت مع حد','موبايل','مشيت شوية'];

  /* ---------- ١) المادة قبل التايمر ---------- */
  function paintChips(){
    var box=$s('subjChips'); if(!box) return;
    box.innerHTML='';
    list.forEach(function(n){
      var b=document.createElement('button');
      b.type='button'; b.className='chip'+(n===cur?' sel':''); b.textContent=n;
      b.onclick=function(){ cur=n; store('subject-cur.v1',cur); paintChips(); paintToday(); };
      box.appendChild(b);
    });
  }
  function paintToday(){
    var el=$s('subjToday'); if(!el) return;
    var e=(typeof studyDays!=='undefined'&&studyDays[todayKey()])||null;
    var sub=(e&&e.sub)||{};
    var ks=Object.keys(sub).filter(function(k){return sub[k]>0;});
    if(!ks.length){ el.textContent=cur?('المادة المختارة: '+cur+' — لسه مفيش وقت متسجل النهارده.'):'اختاري المادة قبل ما تبدأي، وهنحسبلك ساعات كل مادة لوحدها.'; return; }
    el.textContent='النهارده: '+ks.map(function(k){var m=sub[k];return k+' '+Math.round(m)+' د';}).join(' · ');
  }
  $s('subjAdd').onclick=function(){
    var v=($s('subjNew').value||'').trim().slice(0,24);
    if(!v) return;
    if(list.indexOf(v)<0){ list.push(v); store('subjects.v1',list); }
    cur=v; store('subject-cur.v1',cur); $s('subjNew').value=''; paintChips(); paintToday();
  };
  $s('subjNew').addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); $s('subjAdd').click(); } });

  var _ls=window.logSession;
  window.logSession=function(mins,partial){
    _ls(mins,partial);
    try{
      if(!cur||!(mins>0)) return;
      var k=todayKey(), e=studyDays[k]||(studyDays[k]={m:0,n:0,f:0});
      e.sub=e.sub||{};
      e.sub[cur]=Math.round((e.sub[cur]||0)+mins);
      storeSave('study-days.v1',studyDays);
      paintToday();
    }catch(x){}
  };
  paintChips(); paintToday();

  /* ---------- ٢) سؤال بعد الاستراحة: كنتي فين وعملتي إيه؟ ---------- */
  var notes=read('break-notes.v1',[]); if(!Array.isArray(notes)) notes=[];
  var wasBreak=false;
  function paintNotes(){
    var el=$s('brkAskList'); if(!el) return;
    var k=todayKey();
    var today=notes.filter(function(n){return n.d===k;});
    el.textContent=today.length?('استراحات النهارده: '+today.map(function(n){return n.txt;}).join(' · ')):'';
  }
  function showAsk(){
    var card=$s('brkAsk'); if(!card) return;
    card.style.display='block';
    paintNotes();
    try{ $s('brkAskIn').focus(); }catch(x){}
  }
  function hideAsk(){ var c=$s('brkAsk'); if(c) c.style.display='none'; }
  function saveAsk(){
    var v=($s('brkAskIn').value||'').trim().slice(0,120);
    if(!v){ hideAsk(); return; }
    notes.push({d:todayKey(),t:Date.now(),txt:v});
    notes=notes.slice(-200); store('break-notes.v1',notes);
    $s('brkAskIn').value=''; hideAsk(); paintNotes();
  }
  (function(){
    var box=$s('brkAskChips'); if(!box) return;
    BREAK_TAGS.forEach(function(t){
      var b=document.createElement('button');
      b.type='button'; b.className='chip'; b.textContent=t;
      b.onclick=function(){
        var inp=$s('brkAskIn');
        inp.value=(inp.value?inp.value+' و ':'')+t;
        inp.focus();
      };
      box.appendChild(b);
    });
  })();
  $s('brkAskSave').onclick=saveAsk;
  $s('brkAskSkip').onclick=hideAsk;
  $s('brkAskIn').addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); saveAsk(); } });
  setInterval(function(){
    var b=window.timerBreak&&window.timerBreak.get();
    if(wasBreak&&!b) showAsk();
    wasBreak=!!b;
  },2000);
})();
