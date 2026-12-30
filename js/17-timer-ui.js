/* 17-timer-ui — مستخرج من index_v372.html سطر 5078. وظايف: dots, exCard, exDays, exGet, exH, exRender, rsSave */
(function(){
  var $i=function(id){return document.getElementById(id);};

  /* ================= عدّاد الجولات ================= */
  var RK='rounds.v1', CYCLE=4;
  var rs=read(RK,null);
  if(!rs||typeof rs!=='object'||typeof rs.n!=='number') rs={n:0};
  rs.n=Math.max(0,Math.min(CYCLE,Math.round(rs.n)));
  function rsSave(){ store(RK,{n:rs.n}); }
  window.__hmLong=false;

  /* طول الاستراحة: نفس المعادلة القديمة (٥ دقايق لكل ساعة)،
     وفي الجولة الرابعة بتبقى استراحة طويلة = ٣ أضعاف، بحد أقصى ٣٠ دقيقة. */
  window.hmBreakFor=function(mins){
    var base=Math.max(1,Math.round(mins/12));
    if(window.__hmLong) return Math.min(30,base*3);
    return base;
  };

  function dots(){
    var d=$i('hmDots'); if(!d) return;
    var h='',i;
    for(i=0;i<CYCLE;i++) h+='<span class="hmdot'+(i<rs.n?' on':'')+'"></span>';
    if(d.innerHTML!==h) d.innerHTML=h;
    var c=$i('hmDotsCap');
    if(c){
      var t='';
      if(rs.n>=CYCLE) t=hqGender('خلصت{|ي} ٤ جولات — خد{|ي} استراحة طويلة 🌙');
      if(c.textContent!==t) c.textContent=t;
    }
  }

  var _ls=logSession;
  logSession=function(mins,partial){
    var counts=(!partial&&mins>=5);
    if(counts){
      rs.n=Math.min(CYCLE,rs.n+1);
      window.__hmLong=(rs.n>=CYCLE);
      rsSave();
    }
    _ls(mins,partial);
    window.__hmLong=false;
    try{ dots(); }catch(e){}
  };

  var _rnd=render;
  render=function(){
    _rnd();
    try{
      if(window.running&&rs.n>=CYCLE){ rs.n=0; rsSave(); }
      dots();
    }catch(e){}
  };

  /* ================= عدّاد الامتحان ================= */
  var EK='exam-countdown.v1';
  function exGet(){ var e=read(EK,null); return (e&&e.d)?e:null; }
  function exDays(ex){
    var d=new Date(ex.d+'T00:00:00');
    if(isNaN(d.getTime())) return null;
    var t=new Date(); t.setHours(0,0,0,0);
    return Math.round((d.getTime()-t.getTime())/86400000);
  }
  function exH(x){
    var r=Math.round(x*10)/10;
    var s=(Math.abs(r-Math.round(r))<0.05)?String(Math.round(r)):r.toFixed(1);
    return arNum(s);
  }
  function exCard(big,lbl){
    return '<div><div class="exbig">'+big+'</div><div class="exlbl">'+lbl+'</div></div>';
  }
  function exRender(){
    var out=$i('exOut'),note=$i('exNote'),pill=$i('exPill'),clr=$i('exClear');
    var inpD=$i('exDate'),inpH=$i('exHours');
    var ex=exGet();
    if(inpD&&document.activeElement!==inpD) inpD.value=ex?ex.d:'';
    if(inpH&&document.activeElement!==inpH) inpH.value=ex?String(ex.h):'';
    if(!ex){
      if(out) out.innerHTML='';
      if(note) note.textContent='';
      if(pill) pill.style.display='none';
      if(clr) clr.style.display='none';
      return;
    }
    var days=exDays(ex), hrs=Number(ex.h)||0, html='', noteTxt='', pillTxt='';
    if(days===null){
      if(note) note.textContent='التاريخ مش مقروء. جربي تختاري التاريخ تاني.';
      return;
    }
    if(clr) clr.style.display='inline-block';
    if(days<0){
      html='<div class="exgrid">'+exCard(arNum(Math.abs(days)),'يوم فاتوا')+'</div>'+
           '<div class="exsub">الامتحان ده عدّى. اكتبي تاريخ الامتحان الجاي.</div>';
      pillTxt='';
    } else {
      var daily=days>0?hrs/days:hrs;
      var dl=days===0?'النهاردة':(days===1?'باقي يوم':'باقي '+arNum(days)+' يوم');
      html='<div class="exgrid">'+exCard(days===0?'٠':arNum(days),'يوم باقي')+exCard(exH(daily),'ساعة كل يوم')+'</div>'+
           '<div class="exsub">'+dl+(hrs>0?(' · فاضل '+exH(hrs)+' ساعة محاضرات'):'')+'</div>'+
           (hrs>0&&daily>8?'<div class="exwarn">الرقم ده كبير شوية. لو تقدري تبدأي بدري أو تقللي الساعات، هيبقى أهون.</div>':'')+
           (hrs<=0?'<div class="exwarn">اكتبي عدد ساعات المحاضرات اللي فاضلة عشان أحسبلك الساعات اليومية.</div>':'');
      pillTxt='⏳ '+(days===0?'الامتحان النهاردة':('باقي '+arNum(days)+' يوم'))+(hrs>0?(' · '+exH(daily)+' ساعة كل يوم'):'');
    }
    if(out) out.innerHTML='<div class="excard">'+html+'</div>';
    if(note) note.textContent='';
    if(pill){ if(pillTxt){ pill.style.display='inline-block'; pill.textContent=pillTxt; } else { pill.style.display='none'; } }
  }
  window.__exRender=exRender;

  var sv=$i('exSave');
  if(sv) sv.onclick=function(){
    var d=$i('exDate')?$i('exDate').value:'';
    var h=$i('exHours')?parseFloat($i('exHours').value):0;
    var note=$i('exNote');
    if(!d){ if(note) note.textContent='اختاري تاريخ الامتحان الأول.'; return; }
    if(isNaN(h)||h<0) h=0;
    store(EK,{d:d,h:h});
    exRender();
  };
  var cl=$i('exClear');
  if(cl) cl.onclick=function(){ store(EK,null); exRender(); };

  /* تبويب جديد في القايمة الجانبية */
  var dr=document.getElementById('drawer');
  var anchor=dr?dr.querySelector('[data-go=himma]'):null;
  if(dr&&anchor&&!dr.querySelector('[data-go=exam]')){
    var b=document.createElement('button');
    b.className='dritem'; b.setAttribute('data-go','exam');
    b.innerHTML='<span class="dri">⏳</span>عدّاد الامتحان';
    anchor.parentNode.insertBefore(b,anchor.nextSibling);
  }
  var _st=showTab;
  showTab=function(t){
    _st(t);
    var el=$i('tabExam'); if(el) el.style.display=(t==='exam')?'block':'none';
    if(t==='exam'){ try{ exRender(); }catch(e){} window.scrollTo(0,0); }
    try{ var di=document.querySelectorAll('.dritem'); for(var k=0;k<di.length;k++) di[k].classList.toggle('sel',di[k].getAttribute('data-go')===t); }catch(e){}
  };
  var pill=$i('exPill');
  if(pill) pill.onclick=function(){ showTab('exam'); };

  /* أول تشغيل */
  try{ exRender(); }catch(e){}
  try{ dots(); }catch(e){}
})();
