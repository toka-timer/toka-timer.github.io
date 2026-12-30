/* 14-hours-view — مستخرج من index_v372.html سطر 4439. وظايف: $57, beginBreak, brkFor, brkTick, finishBrk, fmtH, renderBrk, renderHours, renderHoursTrend, rvShow, showHDay */
/* ---- v58: hours view in review + break timer ---- */
(function(){
function $57(i){return document.getElementById(i);}
function fmtH(m){ m=Math.round(m); if(m<60) return arNum(m)+' د'; var h=Math.floor(m/60), r=m%60; return arNum(h)+' س'+(r?' '+arNum(r)+' د':''); }
/* review pages */
var rvPage='t';
function rvShow(p){
  rvPage=p;
  $57('rvTasks').style.display=p==='t'?'block':'none';
  $57('rvHours').style.display=p==='h'?'block':'none';
  $57('rvSegT').classList.toggle('sel',p==='t');
  $57('rvSegH').classList.toggle('sel',p==='h');
  if(p==='h'){ renderHours(); renderHoursTrend(); } else { try{renderReview();}catch(x){} }
}
function renderHours(){
  var el=$57('hchart'); if(!el) return;
  var now=new Date(), days=[], i, d;
  for(i=reviewRange-1;i>=0;i--){
    d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);
    var k=dayKeyOf(d), e=studyDays[k]||{};
    days.push({d:d,k:k,m:Math.round(e.m||0)});
  }
  var max=Math.max(1,Math.max.apply(null,days.map(function(x){return x.m;})));
  el.innerHTML=days.map(function(x){
    var h=Math.round(x.m/max*100), lbl='';
    if(x.m){ if(x.m>=60){ lbl=arNum(String(Math.round(x.m/6)/10)).replace('.','٫')+' س'; } else { lbl=arNum(x.m)+' د'; } }
    return '<div class="barcol" data-d="'+x.k+'" style="cursor:pointer"><span class="barval">'+lbl+'</span><div class="bar" style="height:'+Math.max(3,h)+'%"></div></div>';
  }).join('');
  $57('hchartLbl').innerHTML=days.map(function(x,idx){
    var l=reviewRange===7?x.d.toLocaleDateString('ar-EG',{weekday:'short'}):(idx%5===0?String(x.d.getDate()):'');
    return '<span>'+l+'</span>';
  }).join('');
  var cols=el.querySelectorAll('.barcol');
  for(i=0;i<cols.length;i++) cols[i].onclick=function(){ showHDay(this.getAttribute('data-d')); };
}
function showHDay(k){
  var box=$57('hDayMsg'); if(!box) return;
  var inf=dayInfo(k), e=studyDays[k]||{}, doneC=0;
  inf.tasks.forEach(function(t){ if(t.done) doneC++; });
  var dt=new Date(k+'T12:00:00');
  var dn=dt.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
  var t=dn+': '+(inf.m>0?fmtH(inf.m)+' مذاكرة':'مفيش مذاكرة مسجلة');
  if(inf.n>0) t+=' · '+arNum(inf.n)+(inf.n===1?' جلسة':inf.n===2?' جلستين':' جلسات');
  if(e.br>0) t+=' · استراحة '+arNum(Math.round(e.br))+' د';
  if(doneC>0) t+=' · '+arNum(doneC)+' مهمة ✓';
  box.textContent=t; box.style.display='block';
}
function renderHoursTrend(){
  var now=new Date(), cur=0, prev=0, i, d;
  for(i=0;i<reviewRange;i++){ d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i); cur+=(studyDays[dayKeyOf(d)]||{}).m||0; }
  for(i=reviewRange;i<reviewRange*2;i++){ d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i); prev+=(studyDays[dayKeyOf(d)]||{}).m||0; }
  cur=Math.round(cur); prev=Math.round(prev);
  var lbl=reviewRange===7?'٧ أيام':'٣٠ يوم', msg;
  if(cur===0&&prev===0) msg='لسه مفيش ساعات مسجلة. شغّل التايمر وهتلاقي ساعاتك بتتجمّع هنا يوم ورا يوم. دوس على أي عمود تشوف تفاصيل يومه.';
  else if(cur>prev) msg='طالع ↑ '+hqGender('ذاكرت{|ي}')+' '+fmtH(cur)+' في آخر '+lbl+'، أكتر بـ '+fmtH(cur-prev)+' من الفترة اللي قبلها. '+hqGender('استمر{|ي}')+' 💪';
  else if(cur<prev) msg='نازل ↓ '+hqGender('ذاكرت{|ي}')+' '+fmtH(cur)+' في آخر '+lbl+'، أقل بـ '+fmtH(prev-cur)+' من الفترة اللي قبلها. يوم جديد بكرة، ونرجع أقوى.';
  else msg='ثابت = نفس المدة ('+fmtH(cur)+') في آخر '+lbl+' زي الفترة اللي قبلها.';
  $57('trendMsg').textContent=msg;
}
var _rr57=renderReview;
renderReview=function(){ _rr57(); try{ renderHours(); if(rvPage==='h') renderHoursTrend(); }catch(x){} };
$57('rvSegT').onclick=function(){ rvShow('t'); };
$57('rvSegH').onclick=function(){ rvShow('h'); };
(function(){
  var sw=$57('rvSwipe'); if(!sw) return;
  var x0=null;
  sw.addEventListener('touchstart',function(e){ x0=e.touches[0].clientX; },{passive:true});
  sw.addEventListener('touchend',function(e){
    if(x0===null) return;
    var dx=e.changedTouches[0].clientX-x0; x0=null;
    if(Math.abs(dx)>50) rvShow(rvPage==='t'?'h':'t');
  },{passive:true});
  if('ontouchstart' in window){ var h=$57('rvSwipeHint'); if(h) h.style.display='block'; }
})();
/* break timer */
var brkOffer=read('break-offer.v1',null), brkRun=read('break-run.v1',null), brkIv=null;
function brkFor(mins){ return Math.max(1,Math.round(mins/12)); } /* 5 دقايق لكل ساعة */
var _logS57=logSession;
logSession=function(mins,partial){
  _logS57(mins,partial);
  if(!partial&&mins>=5){ brkOffer={sess:Math.round(mins),brk:(window.hmBreakFor?window.hmBreakFor(mins):brkFor(mins)),d:todayKey()}; store('break-offer.v1',brkOffer); try{renderBrk();}catch(x){} }
};
var _saveRun57=saveRun;
saveRun=function(){
  if(running&&brkRun)finishBrk(false,false);
  if(running&&brkOffer){ brkOffer=null; store('break-offer.v1',null); }
  _saveRun57(); try{renderBrk();}catch(x){}
};
function renderBrk(){
  var card=$57('brkCard'); if(!card) return;
  if(brkRun){
    card.style.display='block';
    $57('brkTxt').textContent='';
    $57('brkOfferBtns').style.display='none';
    $57('brkRunBox').style.display='block';
    if(!brkIv) brkIv=setInterval(brkTick,500);
    brkTick();
  } else if(brkOffer && !running){
    card.style.display='block';
    $57('brkTxt').textContent=hqGender('ذاكرت{|ي}')+' '+fmtH(brkOffer.sess)+hqGender(' — خد{|ي} استراحة ')+arNum(brkOffer.brk)+' دقيقة على راحتك.';
    $57('brkOfferBtns').style.display='flex';
    $57('brkRunBox').style.display='none';
    if(brkIv){ clearInterval(brkIv); brkIv=null; }
  } else {
    card.style.display='none';
    if(brkIv){ clearInterval(brkIv); brkIv=null; }
  }
}
function brkTick(){
  if(!brkRun){ if(brkIv){clearInterval(brkIv);brkIv=null;} return; }
  var left=Math.max(0,Math.round((brkRun.endAt-Date.now())/1000));
  $57('brkClock').textContent=fmt(left);
  if(left<=0) finishBrk(true,true);
}
function finishBrk(done,notify){
  if(!brkRun) return;
  var leftS=Math.max(0,Math.round((brkRun.endAt-Date.now())/1000));
  var elapsedMin=Math.round((brkRun.total*60-leftS)/60);
  if(elapsedMin>=1){
    var k=todayKey(), e=studyDays[k]||(studyDays[k]={m:0,n:0,f:0});
    e.br=(e.br||0)+elapsedMin; storeSave('study-days.v1',studyDays);
  }
  brkRun=null; store('break-run.v1',null);
  if(brkIv){ clearInterval(brkIv); brkIv=null; }
  renderBrk();
  if(done&&notify){
    try{ navigator.vibrate && navigator.vibrate([200,100,200]); }catch(x){}
    notifyUser('خلصت الاستراحة ☕','يلا نرجع للمذاكرة 💪');
  }
  try{ render(); }catch(x){}
}
function beginBreak(len){
  if(brkRun||running||!Number.isFinite(len)||len<=0||len>720)return false;
  brkRun={endAt:Date.now()+len*60000,total:len,d:todayKey()};
  store('break-run.v1',brkRun);brkOffer=null;store('break-offer.v1',null);renderBrk();return true;
}
window.timerBreak={get:function(){return brkRun;},begin:beginBreak};
$57('brkGo').onclick=function(){if(brkOffer)beginBreak(brkOffer.brk);};
$57('brkSkip').onclick=function(){ brkOffer=null; store('break-offer.v1',null); renderBrk(); };
$57('brkEnd').onclick=function(){ finishBrk(false,false); };
if(brkRun){ if(brkRun.endAt>Date.now()){ renderBrk(); } else { finishBrk(true,false); } }
else if(brkOffer){ if(brkOffer.d!==todayKey()){ brkOffer=null; store('break-offer.v1',null); } renderBrk(); }
})();
