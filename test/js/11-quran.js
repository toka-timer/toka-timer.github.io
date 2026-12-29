/* 11-quran — مستخرج من index_v372.html سطر 3905. وظايف: R, barRender, buildDrawer, celebTask, chk, completeTask, ensureIds, find, openTask, rem, uid */
(function(){
var $t=function(i){return document.getElementById(i);};
var AR=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');};
var activeTaskId=read('active-task.v1','');
function uid(){return 't'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function ensureIds(){var ch=false;tasks.forEach(function(t){if(!t.id){t.id=uid();ch=true;}});if(ch)store('session-tasks.v1',tasks);}
function find(id){for(var i=0;i<tasks.length;i++)if(tasks[i].id===id)return tasks[i];return null;}
// move the existing add/list section into its own tab (same element ids, so old handlers keep working)
var sec=$t('taskInput').closest('section');sec.querySelector('h2').textContent='ضيفي مهمة';
var cap=sec.querySelector('p.cap');if(cap)cap.textContent='لازم مهمة واحدة على الأقل قبل ما تبدأ التايمر.';
$t('tabTasks').appendChild(sec);
// drawer entries
var dr=$t('drawer');
var mi=dr.querySelector('[data-go=mushaf]');
var b1=document.createElement('button');b1.className='dritem';b1.setAttribute('data-go','tasks');b1.innerHTML='<span class="dri">📚</span>مهامي';
var b2=document.createElement('button');b2.className='dritem';b2.setAttribute('data-go','remind');b2.innerHTML='<span class="dri">⏰</span>تذكيراتي';
mi.parentNode.insertBefore(b1,mi.nextSibling);
var holder=document.createElement('div');holder.id='dTasks';b1.parentNode.insertBefore(holder,b1.nextSibling);
holder.parentNode.insertBefore(b2,holder.nextSibling);
function buildDrawer(){var T=userName?('مهامك يا '+userName):'مهامك';b1.innerHTML='<span class="dri">📚</span>'+esc(T);holder.innerHTML='';var th=document.querySelector('#tabTasks h2');if(th)th.textContent=T+' 📚';}
dr.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.dtask');if(!b)return;openTask(b.getAttribute('data-tid'));});
// task bar on the timer tab
var bar=document.createElement('div');bar.id='taskBar';var tt=$t('tabTimer');tt.insertBefore(bar,tt.firstChild);
function barRender(){var t=activeTaskId?find(activeTaskId):null;
 if(!t){bar.innerHTML='<div><small>مفيش مهمة مفتوحة</small><b>'+(tasks.length?'اختاري مهمة من «مهامي»':'ضيفي مهمة من «مهامي»')+'</b></div><button id="tbGo">مهامي</button>';$t('tbGo').onclick=function(){showTab('tasks');};return;}
 bar.innerHTML='<div><small>المهمة المفتوحة</small><b>'+esc(t.t)+(t.done?' ✓':'')+'</b><small>اتذاكر فيها '+AR(t.mins||0)+' دقيقة</small></div>'+(t.done?'<button id="tbGo">مهامي</button>':'<button id="tbDone">✓ خلصت المهمة</button>');
 if($t('tbDone'))$t('tbDone').onclick=function(){completeTask(t);};
 if($t('tbGo'))$t('tbGo').onclick=function(){showTab('tasks');};}
function openTask(id){var nt=find(id);if(!nt)return;
 if(activeTaskId&&activeTaskId!==id){var ot=find(activeTaskId);
  if(running){tick();running=false;stopTick();syncWakeLock();}
  if(ot){ot.lm=minutes;ot.tm=(!finished&&remaining<minutes*60)?{m:minutes,r:remaining}:null;}
  if(nt.tm){minutes=nt.tm.m;remaining=nt.tm.r;}else{minutes=nt.lm||minutes;remaining=minutes*60;}
  finished=false;running=false;saveRun();store('timer-minutes.v1',minutes);store('session-tasks.v1',tasks);}
 activeTaskId=id;store('active-task.v1',id);render();showTab('timer');}
window.openTask=openTask;window.__completeTask=completeTask;
// per-task minutes
var _ls=logSession;logSession=function(m,p){_ls(m,p);if(m>0&&activeTaskId){var t=find(activeTaskId);if(t){t.mins=(t.mins||0)+m;store('session-tasks.v1',tasks);}}};
// celebration
function celebTask(t){var g=userGender,L=document.createElement('div');L.id='tcel';var set,n=22;
 if(g==='f')set=['🌸','🌷','🌹','🌼','💐'];else if(g==='m')set=['⭐','🌟','✨','💫'];else set=null;
 for(var i=0;i<n;i++){var d=document.createElement('div');
  if(set){d.className='tfall';d.textContent=set[i%set.length];d.style.fontSize=(22+Math.random()*18)+'px';}
  else{d.className='tribbon';var c=['#e9c46a','#c2708e','#73a89a','#4a5f8a','#f4a261','#8e4470'];d.style.background=c[i%c.length];d.style.transform='rotate('+(Math.random()*60-30)+'deg)';}
  d.style.right=(2+Math.random()*92)+'%';d.style.animationDelay=(Math.random()*1)+'s';L.appendChild(d);}
 var m=document.createElement('div');m.id='tcelMsg';var nm=esc(t.t);
 m.innerHTML=(g==='f'?'برافو عليكي! خلصتي «'+nm+'» 🌸':(g==='m'?'برافو عليك! خلصت «'+nm+'» ⭐':'برافو! خلصت «'+nm+'» 🎀'));
 L.appendChild(m);document.body.appendChild(L);try{if(soundOn)applause();}catch(e){}setTimeout(function(){L.remove();},4200);}
function completeTask(t){if(t.done)return;if(t.id===activeTaskId&&running){tick();running=false;stopTick();syncWakeLock();saveRun();}
 t.done=true;store('session-tasks.v1',tasks);celebTask(t);render();
 if(tasks.length>0&&tasks.every(function(x){return x.done;}))setTimeout(function(){try{celebrate();}catch(e){}},300);}
// tasks list (replaces old renderTasks, same storage)
renderTasks=function(){ensureIds();var list=$t('taskList');
 list.innerHTML=tasks.map(function(t,i){return '<div class="taskrow'+(t.done?' done':'')+'"><button class="tcheck" data-c="'+i+'" aria-label="علّمها خلصت">'+(t.done?'✓':'○')+'</button><span class="ttext">'+esc(t.t)+'</span><span class="tmin">'+AR(t.mins||0)+' د</span><button class="tgo" data-o="'+i+'">'+(t.id===activeTaskId?'مفتوحة':'افتحي')+'</button><button class="tcal" data-t="'+i+'" aria-label="ضيفيها في التقويم">📅</button><button data-i="'+i+'" aria-label="امسحي المهمة">✕</button></div>';}).join('');
 var q=list.querySelectorAll('button[data-i]');for(var i=0;i<q.length;i++)q[i].onclick=function(){var k=+this.dataset.i;if(tasks[k].id===activeTaskId){activeTaskId='';store('active-task.v1','');}tasks.splice(k,1);store('session-tasks.v1',tasks);render();};
 q=list.querySelectorAll('button[data-o]');for(var j=0;j<q.length;j++)q[j].onclick=function(){openTask(tasks[+this.dataset.o].id);};
 q=list.querySelectorAll('button[data-c]');for(var k2=0;k2<q.length;k2++)q[k2].onclick=function(){var t=tasks[+this.dataset.c];if(t.done){t.done=false;store('session-tasks.v1',tasks);render();}else completeTask(t);};
 buildDrawer();};
var _r=render;render=function(){try{var _f=$('tkForm'),_n=$('tkName');var open=_f&&_f.style.display!=='none';var typing=_n&&document.activeElement===_n;if(open&&typing){try{barRender();}catch(e){}return;}}catch(e){}
 _r();try{barRender();}catch(e){}};
// showTab wrapper
var _st=showTab;showTab=function(t){_st(t);$t('tabTasks').style.display=t==='tasks'?'block':'none';$t('tabRemind').style.display=t==='remind'?'block':'none';
 if(t==='tasks'||t==='remind'){window.scrollTo(0,0);}if(t==='remind')rem();
 try{var di=document.querySelectorAll('.dritem');for(var k=0;k<di.length;k++)di[k].classList.toggle('sel',di[k].getAttribute('data-go')===t);}catch(e){}};
// reminders (in-app only)
var RK='reminders.v1';function R(){var r=read(RK,[]);return Array.isArray(r)?r:[];}
function rem(){var h='';var _w=read('mushaf-wird.v1',null);if(_w&&_w.on&&_w.t)h+='<div class="remrow"><span>ورد القرآن اليومي <small>'+AR(_w.t)+'</small> <small>(من تبويب اقرأ كتاب ربك)</small></span><button class="calbtn" data-wx="1">إيقاف الورد</button></div>';R().forEach(function(r,i){h+='<div class="remrow"><span>'+esc(r.l)+' <small>'+AR(r.t)+'</small></span><label><input type="checkbox" data-r="'+i+'"'+(r.on?' checked':'')+'> شغّال</label><button class="calbtn" data-cal="'+i+'">📅 تقويم</button><button data-x="'+i+'">✕</button></div>';});
 $t('rList').innerHTML=h||'<p class="cap">لسه مفيش تذكيرات.</p>';}
window.__remRender=function(){rem();};
$t('rAdd').onclick=function(){var l=$t('rLbl').value.trim(),tm=$t('rTime').value;if(!l||!tm)return;var r=R();r.push({id:uid(),l:l,t:tm,on:true,d:''});store(RK,r);$t('rLbl').value='';rem();chk();};
$t('rList').onclick=function(e){if(e.target.getAttribute('data-wx')){var w=read('mushaf-wird.v1',null);if(w){w.on=false;store('mushaf-wird.v1',w);}rem();return;}var r=R(),x=e.target.getAttribute('data-x'),c=e.target.getAttribute('data-r');if(x!==null){r.splice(+x,1);store(RK,r);rem();}else if(c!==null){r[+c].on=e.target.checked;r[+c].d='';store(RK,r);chk();}};
$t('rWird').onclick=function(){showTab('mushaf');};
var ban=$t('remBan');
function chk(){var r=R(),n=new Date(),hm=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0'),tk=todayKey(),due=r.filter(function(x){return x.on&&hm>=x.t&&x.d!==tk;});
 if(!due.length||ban.style.display==='block')return;var x=due[0];
 ban.innerHTML='⏰ تذكير: <b>'+esc(x.l)+'</b> (الميعاد '+AR(x.t)+')<br><button id="remOk">تمام</button>';ban.style.display='block';
 try{if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification('تذكير',{body:x.l});}catch(e){}
 $t('remOk').onclick=function(){var rr=R();rr.forEach(function(y){if(y.id===x.id)y.d=tk;});store(RK,rr);ban.style.display='none';chk();};}
setInterval(chk,20000);document.addEventListener('visibilitychange',function(){if(!document.hidden)chk();});
ensureIds();render();
if(activeTab==='tasks'||activeTab==='remind'||activeTab==='mushaf')showTab(activeTab);
setTimeout(chk,1200);
window.__t={find:find,chk:chk};
})();
