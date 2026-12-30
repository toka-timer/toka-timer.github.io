/* 12-recitation — مستخرج من index_v372.html سطر 3993. وظايف: acceptRoomDays, agoT, applyM, chatState, chatTime, chk, dkey, draw, drop, err, fdur, fh, fmtS, forgetPeer … */
(function(){
var $r=function(i){return document.getElementById(i);};
var AR=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');};
/* ===== أفاتار العضو في كروت الغرف: صورة صغيرة حسب اختياره (بنت / بنت محجبة / ولد) =====
   الصورة بتتحط فوق الرسمة القديمة، فلو الصورة مش موجودة أو النت قطع، الرسمة هي اللي تبان. */
var AV_SRC={f:'avatars/girl.webp',h:'avatars/hijab.webp',m:'avatars/boy.webp'};
function avKind(){try{return typeof avatarKind==='function'?avatarKind():'n';}catch(e){return 'n';}}
function avHTML(kind){var k=(kind==='f'||kind==='m'||kind==='h')?kind:'n';var svg=window.RB?RB.avatar(k==='h'?'f':k):'';var src=AV_SRC[k];if(!src)return svg;
 return svg+'<img class="rbavi" src="'+src+'" alt="" width="52" height="52" decoding="async" onerror="this.remove()">';}
var roomNames=read('rooms-names.v1',{});if(!roomNames||typeof roomNames!=='object')roomNames={};
var ROOMS_WS='wss://rafeeq-rooms-chat.toka14361.workers.dev',ROOMS_HTTP='https://rafeeq-rooms-chat.toka14361.workers.dev',APP='toka-rafeeq-study-rooms-v1',MAXR=5,rooms=read('study-rooms.v1',[]),live={},lib=null,libP=null,myName=read('rooms-name.v1',typeof userName!=='undefined'&&userName?userName:'');
if(!Array.isArray(rooms))rooms=[];
var ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode(){var a=new Uint8Array(8);crypto.getRandomValues(a);var s='';for(var i=0;i<8;i++)s+=ALPHA[a[i]%ALPHA.length];return s;}
function err(m){$r('rmErr').textContent=m||'';}
function syncClock(){return new Promise(function(done){var fin=false;function ok(){if(!fin){fin=true;done();}}setTimeout(ok,4000);try{var t0=Date.now();fetch(location.pathname+'?clk='+t0,{method:'HEAD',cache:'no-store'}).then(function(r){var d=r.headers.get('date');var t1=Date.now();if(d){var sv=new Date(d).getTime();if(sv>0)window.__tyOff=Math.round((sv+500)-(t0+t1)/2);}ok();}).catch(ok);}catch(e){ok();}});}
function loadLib(){if(lib)return Promise.resolve(lib);if(libP)return libP;libP=syncClock().then(function(){return new Promise(function(res,rej){var s=document.createElement('script');s.src='rooms/ty.js';s.onload=function(){lib=window.TY;lib&&lib.joinRoom?res(lib):rej(new Error('lib'));};s.onerror=function(){libP=null;rej(new Error('net'));};document.head.appendChild(s);});});return libP;}
var DEV=read('rooms-dev.v1',null);if(!DEV||typeof DEV!=='string'){DEV=Math.random().toString(36).slice(2,10)+Date.now().toString(36);store('rooms-dev.v1',DEV);}
var lastRun=!!window.running,lastChange=Date.now(),curE=0,lastBreakEnd=0,STALE_MS=45000;
(function(){var ph=read('rooms-phase.v1',null),cur=window.running?'s':'b',now=Date.now();
 if(ph&&ph.s===cur&&ph.t>0&&ph.t<=now)lastChange=ph.t;
 else if(ph&&ph.s==='s'&&cur==='b'&&ph.e>0&&ph.e<=now&&ph.e>=ph.t)lastChange=ph.e;
 if(window.running)curE=window.endAt||0;})();
function savePh(){store('rooms-phase.v1',{s:window.running?'s':'b',t:lastChange,e:window.running?(window.endAt||0):0});}
savePh();
function roomBreakEnd(now){var b=window.timerBreak&&window.timerBreak.get();return b&&Number.isFinite(b.endAt)&&b.endAt>now?b.endAt:0;}
function myStatus(){var now=Date.now(),s=window.running?'s':'b',be=roomBreakEnd(now);return {n:myName||'صاحبك',s:s,a:s==='s'?Math.max(0,Math.round((now-lastChange)/1000)):0,t:lastChange,d:DEV,be:s==='b'&&be?Math.min(43200,Math.ceil((be-now)/1000)):0};}
function chk(){var r=!!window.running,now=Date.now(),be=r?0:roomBreakEnd(now),changed=r!==lastRun;
 if(r)curE=window.endAt||curE;
 if(changed){var wasS=lastRun;lastRun=r;lastChange=(wasS&&!r&&curE>0&&now>=curE-1500&&curE<=now)?curE:now;savePh();}
 else if(r){savePh();}
 var beM=be?Math.ceil(be/60):0;if(changed||lastBreakEnd!==beM){lastBreakEnd=beM;pushAll(true);}}
setInterval(chk,1000);
/* ===== stats: calendar + partner history (local, numbers only) ===== */
var roomShare=read('rooms-share.v1',{});if(!roomShare||typeof roomShare!=='object')roomShare={};
var pubReq={};
// إذن تاني منفصل لساعات الأسبوع — مقفول في الأول، ومالوش معنى غير لو المشاركة الأساسية شغالة
var roomWeekShare=read('rooms-week.v1',{});if(!roomWeekShare||typeof roomWeekShare!=='object')roomWeekShare={};
var partnerDays=read('partner-days.v1',{});if(!partnerDays||typeof partnerDays!=='object')partnerDays={};
function myDaysPayload(code){var days={};var ks=Object.keys(studyDays).sort().slice(-90);ks.forEach(function(k){var e=studyDays[k];if(e&&(e.m>0||e.br>0))days[k]={m:e.m||0,br:e.br||0,n:e.n||0};});
 if(code&&roomShare[code]&&roomWeekShare[code])days['~w']=1;   // مفتاح مش تاريخ: العميل القديم بيرميه وبيقراها مقفولة
 return {n:myName||'صاحبك',days:days};}
var fsLastDays={},fsLastDaysAt={},fsLastSt={},fsLastStAt={},FS_KEEP=300000;
function pushDays(force){var now=Date.now();Object.keys(live).forEach(function(c){var o=live[c];if(!o||!o.st2)return;
 var payload=roomShare[c]?myDaysPayload(c):null;
 var sig=payload?JSON.stringify(payload.days):'off';
 if(!force&&sig===fsLastDays[c]&&(now-(fsLastDaysAt[c]||0))<FS_KEEP)return;
 fsLastDays[c]=sig;fsLastDaysAt[c]=now;try{o.st2.set(payload);}catch(e){}});}
function forgetPeer(code,uid){if(partnerDays[code]){delete partnerDays[code][uid];store('partner-days.v1',partnerDays);}}
function dkey(ms){var n=new Date(ms);return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');}

var ST={y:0,m:0,p:'',sel:''};
var WD=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'],MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function fh(m){if(!(m>0))return '';var h=Math.round(m/6)/10;return AR(String(h).replace('.','٫'))+'س';}
function fdur(m){m=Math.round(m||0);var h=Math.floor(m/60),r=m%60;if(h&&r)return AR(h)+' س '+AR(r)+' د';if(h)return AR(h)+' س';return AR(r)+' د';}
function stMe(d){var e=(typeof studyDays!=='undefined'&&studyDays[d])||null;return e?[e.m||0,e.br||0,e.n||0]:null;}
function stRender(){var ov=$r('stOv');if(!ov)return;
 var first=new Date(ST.y,ST.m,1),off=(first.getDay()+1)%7,dim=new Date(ST.y,ST.m+1,0).getDate(),tk=todayKey(),h='';
 h+='<div class="sthd"><b>📊 إحصائيات المذاكرة</b><button id="stX" aria-label="إغلاق">✕</button></div>';
 h+='<div class="stmo"><button id="stPrev" aria-label="الشهر اللي فات">›</button><b>'+MN[ST.m]+' '+AR(ST.y)+'</b><button id="stNext" aria-label="الشهر الجاي">‹</button></div><div class="stgrid">';
 WD.forEach(function(w){h+='<div class="stdn">'+w+'</div>';});
 for(var i=0;i<off;i++)h+='<div></div>';
 for(var d=1;d<=dim;d++){var k=ST.y+'-'+String(ST.m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),me=stMe(k);
  h+='<button class="stc'+(k===tk?' t':'')+(k===ST.sel?' sel':'')+'" data-d="'+k+'"><b>'+AR(d)+'</b>'+(me&&me[0]>0?'<span class="m">'+fh(me[0])+'</span>':'')+'</button>';}
 h+='</div><div class="stleg"><span><i class="m"></i>'+esc(myName||'أنا')+'</span><span>الرقم = ساعات المذاكرة</span></div>';
 if(ST.sel){var me2=stMe(ST.sel),dt=ST.sel.split('-'),dd=new Date(+dt[0],+dt[1]-1,+dt[2]);
  var col=function(nm,a,cls,note){var s=a?a[0]:0,b=a?a[1]:0,n=a?a[2]:0,tot=s+b;return '<div class="stpc '+cls+'"><h3>'+esc(nm)+'</h3>'+(a?'<div class="l"><span>مذاكرة</span><b>'+fdur(s)+'</b></div><div class="l"><span>راحة</span><b>'+(b>0?fdur(b):'مش متسجلة')+'</b></div><div class="l"><span>جلسات</span><b>'+AR(n)+'</b></div>'+(tot>0?'<div class="stbar"><i style="width:'+Math.round(s/tot*100)+'%"></i></div>':''):'<p class="cap">مفيش مذاكرة متسجلة في اليوم ده.</p>')+'</div>';};
  var pcols='';var seen={};
  rooms.forEach(function(r){var pd=partnerDays[r.c];if(!pd)return;Object.keys(pd).forEach(function(u){if(seen[u])return;seen[u]=1;var en=pd[u];var e=en.days&&en.days[ST.sel];pcols+=col(en.n||'صاحبك',e?[e.m||0,e.br||0,e.n||0]:null,'p');});});
  h+='<div class="stsheet"><button id="stSX" aria-label="إغلاق">✕</button><b>'+WD[(dd.getDay()+1)%7]+' '+AR(dt[2]*1)+' '+MN[dd.getMonth()]+'</b><div class="strow">'+col(myName||'أنا',me2,'m')+pcols+'</div><p class="cap">الراحة بتتسجل من الإصدار ده فصاعدًا. الأيام قبل كده من غير راحة.'+(pcols?'':' ساعات أصحابك بتظهر هنا لما يشغّلوا مشاركة الساعات من غرفتهم.')+'</p></div>';}
 ov.innerHTML=h;
 $r('stX').onclick=function(){ov.style.display='none';document.body.style.overflow='';};
 $r('stPrev').onclick=function(){ST.m--;if(ST.m<0){ST.m=11;ST.y--;}ST.sel='';stRender();};
 $r('stNext').onclick=function(){ST.m++;if(ST.m>11){ST.m=0;ST.y++;}ST.sel='';stRender();};
 ov.querySelectorAll('.stc').forEach(function(b){b.onclick=function(){ST.sel=ST.sel===this.getAttribute('data-d')?'':this.getAttribute('data-d');stRender();};});
 var sx=$r('stSX');if(sx)sx.onclick=function(){ST.sel='';stRender();};
}
function stOpen(){var ov=$r('stOv');if(!ov)return;var n=new Date();ST.y=n.getFullYear();ST.m=n.getMonth();ST.sel='';ov.style.display='block';document.body.style.overflow='hidden';stRender();}
(function(){var b=$r('stOpen');if(b)b.onclick=stOpen;})();
function pushAll(force){var now=Date.now();Object.keys(live).forEach(function(c){var o=live[c];if(!o||!o.st)return;
 var stt=myStatus();stt.av=avKind();var sig=[stt.s,stt.n,stt.st,Math.round((stt.be||0)/60),stt.av].join('|');
 if(!force&&sig===fsLastSt[c]&&(now-(fsLastStAt[c]||0))<FS_KEEP)return;
 fsLastSt[c]=sig;fsLastStAt[c]=now;try{o.st.set(stt);}catch(e){}});}
setInterval(function(){pushDays(false);},60000);
setInterval(function(){pushAll(false);},60000);
function join(code,mine){code=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==8){err('الكود لازم يكون ٨ حروف وأرقام.');return;}
 if(live[code]){err('إنتي في الغرفة دي بالفعل.');return;}
 if(!navigator.onLine){err('محتاجة نت عشان تدخلي غرفة.');return;}
 if(!live[code]&&!rooms.some(function(r){return r.c===code;})){if(rooms.length>=MAXR){err('أقصى عدد غرف '+AR(MAXR)+'. اخرجي من غرفة الأول.');return;}rooms.push({c:code,mine:!!mine});store('study-rooms.v1',rooms);}
 err('');live[code]={state:'connecting',members:{},sharedDays:Object.create(null),sharedWeek:Object.create(null),st:null,room:null};draw();
 var o=live[code],closed=false,tries=0,ws=null,off=0,hiAt=0,lastSent='',rt=null;
 o.rx=Date.now();
 function srvNow(){return Date.now()+off;}
 function send(m){try{if(ws&&ws.readyState===1){ws.send(JSON.stringify(m));return true;}}catch(e){}return false;}
 function sendSt(force){var me=myStatus();var k=me.s+'|'+me.t+'|'+me.n+'|'+avKind();if(!force&&k===lastSent)return;if(send({t:'st',n:me.n,s:me.s,st:me.t+off,g:userGender||'',av:avKind()}))lastSent=k;}
 function sendDays(){send({t:'days',n:myName||'صاحبك',days:roomShare[code]?myDaysPayload(code).days:null});}
 function applyM(m,now){if(!m||!m.d||m.d===DEV)return;var st=Math.min(m.st||now,now);
  o.members[m.d]={v:{n:m.n||'صاحبك',s:m.s==='s'?'s':'b',a:Math.max(0,Math.round((now-st)/1000)),t:st-off,d:m.d,g:(m.g==='f'||m.g==='m'||m.g==='n'||m.g==='h')?m.g:''},at:Date.now(),self:false,srv:true,off:!m.on,offAt:m.on?0:(m.ls||now)-off};}
 function acceptRoomDays(o,code,member,n,days){if(member===DEV)return;
  if(!o.sharedWeek)o.sharedWeek=Object.create(null);
  if(days&&typeof days==='object'&&days['~w']===1)o.sharedWeek[member]=1;else delete o.sharedWeek[member];
  if(!days||typeof days!=='object'){delete o.sharedDays[member];forgetPeer(code,member);}
  else{var clean={};Object.keys(days).forEach(function(k){var e=days[k];if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&e&&typeof e==='object')clean[k]={m:+e.m||0,br:+e.br||0,n:+e.n||0};});
   o.sharedDays[member]=clean;if(!partnerDays[code])partnerDays[code]={};partnerDays[code][member]={n:String(n||'صاحبك').slice(0,20),days:clean,at:Date.now()};store('partner-days.v1',partnerDays);}
  var ov=$r('stOv');if(ov&&ov.style.display==='block')stRender();}
 function setSrv(v){Object.keys(o.members).forEach(function(u){o.members[u].srv=v;});}
 function open(){if(closed||live[code]!==o)return;if(!navigator.onLine){sched();return;}
  try{ws=new WebSocket(ROOMS_WS+'/r/'+code);}catch(e){sched();return;}var mine=ws;o.ws=ws;
  mine.onopen=function(){hiAt=Date.now();lastSent='';mine.send(JSON.stringify({t:'hi',d:DEV,n:myName||'صاحبك',g:userGender||'',av:avKind()}));};
  mine.onmessage=function(e){if(mine!==ws)return;o.rx=Date.now();var m;try{m=JSON.parse(e.data);}catch(x){return;}
   if(m.t==='hello'){var rtt=Date.now()-hiAt;off=m.now-(Date.now()-rtt/2);tries=0;o.state='ok';var prev=o.members;o.members={};
    (m.members||[]).forEach(function(x){applyM(x,m.now);});
    Object.keys(prev).forEach(function(u){if(!o.members[u]&&prev[u]&&!prev[u].self){/* member left while we were away */}});
    Object.keys(m.days||{}).forEach(function(k){acceptRoomDays(o,code,k,m.days[k].n,m.days[k].days);});
    roomNames[code]=m.nm||'';store('rooms-names.v1',roomNames);o.isOwn=!!m.own;o.pub=!!m.pub;o.sub=m.sub||'';o.reqs=Array.isArray(m.reqs)?m.reqs:[];chat.onHello(code,m);sendSt(true);sendDays();draw();}
   else if(m.t==='m'){applyM(m,m.now);draw();}
   else if(m.t==='days'){acceptRoomDays(o,code,m.d,m.n,m.days);}
   else if(m.t==='bye'){delete o.members[m.d];forgetPeer(code,m.d);draw();}
   else if(m.t==='full'){closed=true;o.state='full';err('الغرفة دي فيها ٨ أشخاص بالفعل.');drop(code,true);}
   else if(m.t==='msg'){chat.onMsg(code,m);}
   else if(m.t==='del'){chat.onDel(code,m.i);}
   else if(m.t==='lock'){chat.onLock(code,m.on);}
   else if(m.t==='own'){o.isOwn=(m.owner===DEV);chat.onOwn(code,m.owner);draw();}
   else if(m.t==='nm'){roomNames[code]=m.nm||'';store('rooms-names.v1',roomNames);draw();}
   else if(m.t==='err'){if(m.e==='locked')err('الشات مقفول دلوقتي — صاحب الغرفة قافله.');}
   else if(m.t==='need'){closed=true;o.state='need';askJoin(code);draw();}
   else if(m.t==='pub'){o.pub=!!m.on;o.sub=m.sub||'';if(typeof m.nm==='string'){roomNames[code]=m.nm;store('rooms-names.v1',roomNames);}draw();}
   else if(m.t==='req'){o.reqs=Array.isArray(m.list)?m.list:[];draw();}
   else if(m.t==='appr'){pubReq[code]={state:m.ok?'ok':'no',at:Date.now()};draw();}
   else if(m.t==='pong'){off=m.now-Date.now();}};
  mine.onclose=function(e){if(mine!==ws||closed)return;if(e&&e.code===4003){closed=true;o.state='need';askJoin(code);draw();return;}o.state='retry';setSrv(false);draw();sched();};
  mine.onerror=function(){};}
 function sched(){if(closed||live[code]!==o)return;clearTimeout(rt);var w=[500,1500,3000,6000,10000][Math.min(tries,4)];tries++;rt=setTimeout(open,w);}
 o.st={set:function(){sendSt(false);}};
 o.st2={set:function(){sendDays();}};
 o.ping=function(){send({t:'p'});};
 o.room={leave:function(explicit){closed=true;clearTimeout(rt);try{if(explicit)send({t:'leave'});}catch(e){}var w=ws;ws=null;try{w&&w.close();}catch(e){}}};
 o.raw={send:function(m){return send(m);}};
 open();draw();}
function drop(code,forget){var o=live[code];try{o&&o.room&&o.room.leave(!!forget);}catch(e){}delete live[code];if(forget){rooms=rooms.filter(function(r){return r.c!==code;});store('study-rooms.v1',rooms);if(roomShare[code]){delete roomShare[code];store('rooms-share.v1',roomShare);}if(roomWeekShare[code]){delete roomWeekShare[code];store('rooms-week.v1',roomWeekShare);}if(partnerDays[code]){delete partnerDays[code];store('partner-days.v1',partnerDays);}}draw();}
/* ===== الغرف العامة: بحث بالاسم أو المادة + طلب انضمام بموافقة صاحب الغرفة ===== */
function pubSubjects(){var l=read('subjects.v1',null);return (Array.isArray(l)&&l.length)?l:['كيميا','فيزياء','أحياء','عربي','إنجليزي','رياضة','تاريخ','جغرافيا','فلسفة','علم نفس'];}
function pubMsg(t){var e=$r('pubMsg');if(e)e.textContent=t||'';}
function askJoin(code){
 var q=pubReq[code];
 if(q&&q.state==='sent'&&Date.now()-(q.at||0)<20000)return;
 pubReq[code]={state:'sent',at:Date.now()};
 fetch(ROOMS_HTTP+'/joinreq',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code,d:DEV,n:myName||'صاحبك'})})
  .then(function(r){return r.json();}).then(function(j){
    if(j&&j.appr){pubReq[code]={state:'ok',at:Date.now()};rejoin(code);return;}
    if(j&&j.e==='full'){pubReq[code]={state:'full',at:Date.now()};pubMsg('الغرفة دي مليانة (٨ أشخاص).');draw();return;}
    if(j&&j.e==='busy'){pubReq[code]={state:'busy',at:Date.now()};pubMsg('الغرفة فيها طلبات كتير دلوقتي — جرّبي بعد شوية.');draw();return;}
    pubMsg('طلبك اتبعت — مستني موافقة صاحب الغرفة.');draw();pollReq(code);
  }).catch(function(){pubReq[code]={state:'',at:0};pubMsg('مش قادرة أبعت الطلب — اتأكدي من النت.');draw();});
}
function pollReq(code){
 clearTimeout(pollReq['t'+code]);var n=0;
 function tick(){
  var q=pubReq[code];if(!q||q.state!=='sent')return;
  if(n++>60){pubReq[code]={state:'slow',at:Date.now()};pubMsg('لسه مفيش رد من صاحب الغرفة.');draw();return;}
  fetch(ROOMS_HTTP+'/reqstat?code='+code+'&d='+encodeURIComponent(DEV)).then(function(r){return r.json();}).then(function(j){
    if(j&&j.appr){pubReq[code]={state:'ok',at:Date.now()};rejoin(code);return;}
    if(j&&!j.pending){pubReq[code]={state:'none',at:Date.now()};pubMsg('صاحب الغرفة رفض الطلب.');draw();return;}
    pollReq['t'+code]=setTimeout(tick,5000);
  }).catch(function(){pollReq['t'+code]=setTimeout(tick,8000);});
 }
 pollReq['t'+code]=setTimeout(tick,4000);
}
function rejoin(code){
 try{live[code]&&live[code].room&&live[code].room.leave(false);}catch(e){}
 delete live[code];pubMsg('اتقبلت ✓ بندخل الغرفة…');join(code,false);
}
function pubModal(code){
 var o=live[code];if(!o||!o.isOwn){err('صاحب الغرفة بس يقدر يغيّر ده.');return;}
 if($r('rmpubOv')){try{$r('rmpubOv').remove();}catch(e){}}
 var subs=pubSubjects(),cur=o.sub||'',opts='';
 subs.forEach(function(s2){opts+='<option value="'+esc(s2)+'"'+(s2===cur?' selected':'')+'>'+esc(s2)+'</option>';});
 if(cur&&subs.indexOf(cur)<0)opts='<option value="'+esc(cur)+'" selected>'+esc(cur)+'</option>'+opts;
 var ov=document.createElement('div');ov.id='rmpubOv';ov.className='rmnmov';
 ov.innerHTML='<div class="rmnmcard"><h3>الغرفة العامة</h3>'
  +'<p class="cap">لو خليتيها عامة، أي حد يقدر يلاقيها في البحث ويبعتلك طلب انضمام — وإنتي اللي بتقبلي أو ترفضي.</p>'
  +'<label style="display:flex;align-items:center;gap:8px;margin:10px 0"><input type="checkbox" id="rmpubOn"'+(o.pub?' checked':'')+'> الغرفة عامة</label>'
  +'<input id="rmpubNm" maxlength="30" placeholder="اسم الغرفة اللي هيظهر في البحث" value="'+esc(roomNames[code]||'')+'" style="width:100%;margin:6px 0">'
  +'<select id="rmpubSub" style="width:100%;margin:6px 0"><option value="">من غير مادة</option>'+opts+'</select>'
  +'<div class="rmnmbtns"><button type="button" id="rmpubSave">حفظ</button><button type="button" id="rmpubCancel">إلغاء</button></div></div>';
 document.body.appendChild(ov);
 ov.onclick=function(e){if(e.target===ov)ov.remove();};
 $r('rmpubCancel').onclick=function(){ov.remove();};
 $r('rmpubSave').onclick=function(){
  var on=!!$r('rmpubOn').checked;
  var nm=String($r('rmpubNm').value||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,30);
  var sub=$r('rmpubSub').value||'';
  if(on&&!nm){err('اكتبي اسم للغرفة قبل ما تخليها عامة.');return;}
  var oo=live[code];if(!oo||!oo.raw){err('الغرفة مش متصلة.');return;}
  oo.raw.send({t:'pub',on:on,nm:nm,sub:sub});
  roomNames[code]=nm;store('rooms-names.v1',roomNames);
  oo.pub=on?1:0;oo.sub=sub;ov.remove();err('');pubMsg(on?'الغرفة بقت عامة ✓':'الغرفة رجعت خاصة ✓');draw();
 };
}
var PUB_OK=null;
function pubOff(){PUB_OK=false;try{document.body.classList.add('nopub');}catch(e){}var pb=$r('pubBox');if(pb)pb.style.display='none';var pl=$r('pubList');if(pl)pl.innerHTML='';}
function pubProbe(){try{fetch(ROOMS_HTTP+'/pub?q=').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(){PUB_OK=true;}).catch(pubOff);}catch(e){pubOff();}}
(function(){var st=document.createElement('style');st.textContent='body.nopub #pubBox,body.nopub [data-a="pub"]{display:none!important}';document.head.appendChild(st);})();
function pubRender(){
 var box=$r('pubList');if(!box)return;
 var q=($r('pubQ')&&$r('pubQ').value||'').trim();
 box.innerHTML='<p class="cap">بندوّر…</p>';
 fetch(ROOMS_HTTP+'/pub?q='+encodeURIComponent(q)).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
  var rs=(j&&j.rooms)||[];rs=rs.filter(function(x){return !live[x.code];});
  if(!rs.length){box.innerHTML='<p class="cap">مفيش غرف عامة'+(q?' بالاسم أو المادة دي':'')+' دلوقتي.</p>';return;}
  var h='';
  rs.forEach(function(x){
   var qq=pubReq[x.code],pend=qq&&(qq.state==='sent');
   h+='<div class="rmcard" style="margin-top:8px"><div><b>'+esc(x.nm||'غرفة')+'</b>'+(x.sub?' <small>· '+esc(x.sub)+'</small>':'')+'</div>'
    +'<small>'+(x.stud>0?AR(x.stud)+' بيذاكر دلوقتي':'محدش بيذاكر دلوقتي')+' · '+AR(x.mem||0)+'/'+AR(8)+' أعضاء</small>'
    +'<div class="rmbtns">'+(pend?'<button type="button" disabled>طلبك مستني الموافقة</button>':'<button type="button" data-pj="'+x.code+'">اطلب انضمام</button>')+'</div></div>';
  });
  box.innerHTML=h;
 }).catch(function(){box.innerHTML='<p class="cap"></p>';});
}
(function(){
 var g=$r('pubGo'),qi=$r('pubQ'),pl=$r('pubList');
 if(g)g.onclick=function(){pubRender();};
 if(qi){qi.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();pubRender();}};}
 if(pl)pl.onclick=function(e){var b=e.target.closest('button[data-pj]');if(!b)return;pubMsg('بنبعت طلب الانضمام…');askJoin(b.getAttribute('data-pj'));};
})();
function link(c){return location.origin+location.pathname+'#room='+c;}
function nameModal(code){
 var cur=roomNames[code]||'';
 if($r('rmnmOv')){try{$r('rmnmOv').remove();}catch(e){}}
 var ov=document.createElement('div'); ov.id='rmnmOv'; ov.className='rmnmov';
 ov.innerHTML='<div class="rmnmcard"><h3>اسم الغرفة</h3><p class="cap">هيظهر لكل الأعضاء بدل كلمة «غرفة». الكود بيفضل زي ما هو للدخول.</p><input id="rmnmIn" maxlength="30" placeholder="مثال: روم الفيزياء" autocomplete="off"><div class="rmnmbtns"><button type="button" id="rmnmSave">حفظ</button><button type="button" id="rmnmCancel">إلغاء</button></div></div>';
 document.body.appendChild(ov);
 var inp=$r('rmnmIn'); inp.value=cur;
 setTimeout(function(){try{inp.focus();}catch(e){}},60);
 inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();$r('rmnmSave').click();}};
 $r('rmnmCancel').onclick=function(){ov.remove();};
 ov.onclick=function(e){if(e.target===ov)ov.remove();};
 $r('rmnmSave').onclick=function(){
  var v=String(inp.value||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,30);
  var on=live[code];
  if(on&&on.raw)on.raw.send({t:'nm',v:v}); else err('الغرفة مش متصلة.');
  roomNames[code]=v; store('rooms-names.v1',roomNames); ov.remove(); draw();
 };
}
function fmtS(s){s=Math.max(0,Math.floor(s));if(s>=3600)return fdur(Math.floor(s/60));var m=Math.floor(s/60),x=s%60;return AR(m)+':'+AR(String(x).padStart(2,'0'));}
function agoT(ms){var m=Math.floor(ms/60000);if(m<1)return 'أقل من دقيقة';if(m<60)return AR(m)+' دقيقة';var h=Math.floor(m/60);return AR(h)+' ساعة';}
// Use the same local dates and Saturday-start week as the study calendar.
function roomWeek(now){var day=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12),keys=[],count=(day.getDay()+1)%7+1;
 for(var i=0;i<count;i++){keys.push(dkey(day));day.setDate(day.getDate()-1);}return keys;}
function roomTotals(days,keys){if(!days||typeof days!=='object')return null;
 var week=0,today=0;keys.forEach(function(k,i){var n=days[k]&&days[k].m;if(typeof n!=='number'||!isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER/7)n=0;
  week+=n;if(i===0)today=n;});return {week:week,today:today};}
function roomWinner(totals){var best=-1, top=0, count=0;
 totals.forEach(function(t,i){if(!t)return;count++;if(t.today>top){top=t.today;best=i;}else if(t.today===top){best=-1;}});
 return count>=2?best:-1;}
function memRow(name,v,at,me,stale,totals,cup){var s=v.s==='s',elapsed=Math.max(0,(Date.now()-at)/1000),remaining=Number.isFinite(v.be)?Math.ceil(v.be-elapsed):0;var label=s?'📖 بيذاكر':'☕ استراحة';var time=s?fmtS((v.a||0)+elapsed):(remaining>0?fmtS(remaining):'');
 var summary=function(label,m){return '<span>'+label+'<b'+(totals?'':' aria-label="مش مشارك"')+'>'+(totals?fdur(m):'–')+'</b></span>';};
 return '<div class="rmmem'+(stale?' stale':'')+'"><span class="rmidentity"><span class="rmname">'+esc(name)+(me?' (إنتي)':'')+'</span>'+(cup?'<span class="rmcup" role="img" aria-label="أكتر مذاكرة النهارده" title="أكتر مذاكرة النهارده"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="#966009" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M7 6H3v2a4 4 0 0 0 4.5 4M17 6h4v2a4 4 0 0 1-4.5 4M12 15v4m-4 1h8"/><path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#ffd57e"/></svg></span>':'')+'</span><span class="rmst '+(s?'s':'b')+'">'+label+(time?' <small>'+time+'</small>':'')+'</span><small class="rmhours">'+summary('الأسبوع',totals&&totals.week)+summary('النهارده',totals&&totals.today)+'</small>'+(stale?'<div class="rmwarn">آخر حالة معروفة. آخر تحديث من '+agoT(Date.now()-at)+'، الاتصال مش متحدث.</div>':'')+'</div>';}
function peers(o){var arr=[],now=Date.now();Object.keys(o?o.members:{}).forEach(function(u){var m=o.members[u];if(m.self)return;arr.push({u:u,m:m,stale:!!m.off||(!m.srv&&now-m.at>STALE_MS)});});
 var best={};arr.forEach(function(x){var d=x.m.v&&x.m.v.d;if(!d)return;var c=best[d];if(!c||(c.stale&&!x.stale)||(c.stale===x.stale&&x.m.at>c.m.at))best[d]=x;});
 return arr.filter(function(x){var d=x.m.v&&x.m.v.d;return !d||best[d]===x;});}

/* ===== شات الغرفة ===== */
var chat={st:{}};
(function(){
  var css='.rmc .rmcmsgs{max-height:240px;overflow-y:auto;margin:8px 0;display:flex;flex-direction:column;gap:6px}'
   +'.rmc .rmcm{background:#fff;border:1px solid #e8ded7;border-radius:12px;padding:7px 10px;font-size:13px;line-height:1.55;position:relative;word-break:break-word}'
   +'.rmc .rmcm.mine{background:#eef5f2;border-color:#cfe2da}'
   +'.rmc .rmcm b{color:#1d4f47;font-size:12px;display:block;margin-bottom:2px}'
   +'.rmc .rmcm small{color:#8a7f79;font-size:11px;margin-inline-start:6px}'
   +'.rmc .rmcdel{position:absolute;inset-inline-start:6px;top:5px;border:0;background:transparent;color:#b0455a;font-size:14px;cursor:pointer;line-height:1}'
   +'.rmc .rmcrow{display:flex;gap:6px;align-items:center}'
   +'.rmc .rmcrow input{flex:1;margin:0}'
   +'.rmc .rmcown{display:flex;gap:6px;margin-top:8px;align-items:center;font-size:12px;flex-wrap:wrap}'
   +'.rmc .rmclock{background:#f3e2c8;color:#7a5a1e;border-radius:8px;padding:2px 8px;font-size:12px}'
   +'.rmc .rmcopen{background:#e3efe9;color:#1d4f47;border-radius:8px;padding:2px 8px;font-size:12px}'
   +'.rmc .rmcempty{color:#8a7f79;font-size:12px;text-align:center;padding:8px 0}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();
function chatState(c){if(!chat.st[c])chat.st[c]={msgs:[],own:false,owner:'',lock:false,sig:''};return chat.st[c];}
chat.onHello=function(c,m){var s=chatState(c);s.msgs=(m.chat||[]).slice();s.own=!!m.own;s.owner=m.owner||'';s.lock=!!m.lock;chat.render();};
chat.onMsg=function(c,m){var s=chatState(c);if(!m||!m.i)return;if(s.msgs.some(function(x){return x.i===m.i;}))return;
 s.msgs.push({i:m.i,d:m.d,n:m.n,x:m.x,ts:m.ts});if(s.msgs.length>200)s.msgs=s.msgs.slice(-200);chat.render();};
chat.onDel=function(c,i){var s=chatState(c);s.msgs=s.msgs.filter(function(x){return x.i!==i;});chat.render();};
chat.onLock=function(c,on){chatState(c).lock=!!on;chat.render();};
chat.onOwn=function(c,owner){var s=chatState(c);s.owner=owner;s.own=(owner===DEV);chat.render();};
chat.send=function(c){
 var s=chatState(c),box=$r('rmc-'+c);if(!box)return;
 var t=String(box.value||'').trim();if(!t)return;if(t.length>500)t=t.slice(0,500);
 var o=live[c];if(!o||!o.raw){err('الشات مش متصل.');return;}
 var id='c'+DEV.replace(/[^a-z0-9]/gi,'').slice(0,6)+Date.now().toString(36);
 if(!o.raw.send({t:'msg',i:id,x:t})){err('الشات مش متصل.');return;}
 s.msgs.push({i:id,d:DEV,n:myName||'صاحبك',x:t,ts:Date.now()});
 if(s.msgs.length>200)s.msgs=s.msgs.slice(-200);
 box.value='';chat.render();
};
chat.card=function(c){
 var el=document.createElement('div');el.className='rmcard rmc';el.setAttribute('data-chat',c);
 el.innerHTML='<div class="rmchd"><b>💬 الشات</b> <small style="color:#8a7f79;font-size:12px;direction:ltr">'+esc(c)+'</small> <span class="rmcst"></span></div><div class="rmcmsgs" data-gk></div>'
  +'<div class="rmcrow"><input class="field" id="rmc-'+c+'" type="text" maxlength="500" placeholder="اكتبي رسالة…" autocomplete="off"><button type="button" data-send>إرسال</button></div>'
  +'<div class="rmcown"></div>';
 var box=el.querySelector('input'),btn=el.querySelector('[data-send]');
 function go(){chat.send(c);}
 btn.onclick=go;
 box.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go();}};
 el.onclick=function(e){
  var d=e.target.closest?e.target.closest('[data-del]'):null;
  if(d){var o=live[c];if(o&&o.raw)o.raw.send({t:'del',i:d.getAttribute('data-del')});return;}
 };
 el.onchange=function(e){
  var sel=e.target.closest?e.target.closest('[data-own]'):null;
  if(sel&&sel.value){var o=live[c];if(o&&o.raw){o.raw.send({t:'own',d:sel.value});sel.value='';}}
 };
 return el;
};
function chatTime(ts){try{var d=new Date(ts||Date.now());return AR(d.getHours())+':'+AR(String(d.getMinutes()).padStart(2,'0'));}catch(e){return '';}}
chat.paint=function(c,el){
 var s=chatState(c),o=live[c];
 var sig=[s.msgs.length,s.msgs.length?s.msgs[s.msgs.length-1].i:'',s.lock,s.own,s.owner].join('|');
 var stEl=el.querySelector('.rmcst');
 stEl.innerHTML=s.lock?'<span class="rmclock">مقفول</span>':'<span class="rmcopen">مفتوح</span>';
 var list=el.querySelector('.rmcmsgs');
 if(sig!==s.sig){
  s.sig=sig;
  var h='';
  if(!s.msgs.length)h='<div class="rmcempty">لسه مفيش رسايل. ابدأي الكلام 🙂</div>';
  s.msgs.forEach(function(m){
   var mine=m.d===DEV;
   h+='<div class="rmcm'+(mine?' mine':'')+'" data-m="'+esc(m.i)+'">'
     +(s.own&&!mine?'<button type="button" class="rmcdel" data-del="'+esc(m.i)+'" aria-label="امسحي الرسالة">✕</button>':'')
     +'<b>'+esc(mine?'إنتي':(m.n||'صاحبك'))+'</b>'+esc(m.x)+'<small>'+chatTime(m.ts)+'</small></div>';
  });
  list.innerHTML=h;
  list.scrollTop=list.scrollHeight;
 }
 var own=el.querySelector('.rmcown');
 if(s.own){
  var lockLbl=s.lock?'🔓 افتحي الشات':'🔒 اقفلي الشات';
  var others=[];try{others=peers(o).filter(function(x){return x.m&&x.m.v&&x.m.v.d;}).map(function(x){return {d:x.m.v.d,n:x.m.v.n||'صاحبك'};});}catch(e){}
  var opts='<option value="">تسليم الملكية…</option>';
  others.forEach(function(x){opts+='<option value="'+esc(x.d)+'">'+esc(x.n)+'</option>';});
  var want=[lockLbl,opts].join('|');
  if(own.getAttribute('data-sig')!==want){
   own.setAttribute('data-sig',want);
   own.innerHTML='<button type="button" data-lock>'+lockLbl+'</button><select data-own style="font-size:12px">'+opts+'</select>';
   own.querySelector('[data-lock]').onclick=function(){var o2=live[c];if(o2&&o2.raw)o2.raw.send({t:'lock',on:!chatState(c).lock});};
  }
 } else if(own.getAttribute('data-sig')!=='none'){
  own.setAttribute('data-sig','none');own.innerHTML='';
 }
 var box=el.querySelector('input');
 if(box)box.disabled=!!(s.lock&&!s.own);
 var sb=el.querySelector('[data-send]');
 if(sb)sb.disabled=!!(s.lock&&!s.own);
};
chat.render=function(){
 var host=$r('rmChats');if(!host)return;
 var want=rooms.filter(function(r){return !!live[r.c];});
 [].forEach.call(host.querySelectorAll('[data-chat]'),function(el){var c=el.getAttribute('data-chat');
  if(!want.some(function(r){return r.c===c;})){el.remove();try{delete chat.st[c];}catch(e){}}});
 want.forEach(function(r){
  var el=host.querySelector('[data-chat="'+r.c+'"]');
  if(!el){el=chat.card(r.c);host.appendChild(el);}
  chat.paint(r.c,el);
 });
};
var rmWeekOpen={};
function rmWeekPanel(list){var h='<div class="rmwkp"><div class="rmwkph">ساعات الأسبوع (من أول الأسبوع لحد النهارده)</div>';
 list.forEach(function(x){var t=x.t;h+='<div class="rmwkr"><span class="rmwkn">'+esc(x.name)+'</span><b>'+(t?fdur(t.week):'—')+'</b></div>';});
 h+='<div class="rmwkf">«—» يعني صاحبها مش مسموح بساعات الأسبوع. بتظهر بس لما صاحبها يسمح بيها من إعدادات الغرفة.</div></div>';return h;}
function rmCard(o){var g=(o.g==='f'||o.g==='m'||o.g==='h')?o.g:'n',mins=null,b=null,wk=null;
 if(o.me){var e=(typeof studyDays!=='undefined'&&studyDays[dkey(Date.now())])||null;mins=e?Math.max(0,Math.round(e.m||0)):0;}
 else if(window.RB){mins=RB.minutesToday(o.shared);}
 if(o.totals)wk=o.totals.week||0;
 if(window.RB&&mins!==null)b=RB.badgeOf(mins);
 var live=!o.stale&&o.v&&o.v.s==='s';
 var dotc=o.stale?'#c9c3bd':(live?'#2b6a5f':'#c9a227');
 var tip=o.stale?'مش متصل':(live?'بيذاكر دلوقتي':'استراحة');
 var h='<div class="rmm'+(o.stale?' stale':'')+'" title="'+tip+'">';
 h+='<div class="rmavw'+(AV_SRC[g]?' rbimg':'')+'">';
 if(b)h+=RB.badge(b.key);
 if(b&&b.cap)h+=RB.cap();
 h+=avHTML(g);
 h+='<span class="rmdot" style="background:'+dotc+'"></span></div>';
 h+='<div class="rmnm"><span data-gk>'+esc(o.name)+'</span>'+(o.me?' (إنتي)':'')+(o.top?' 🏆':'')+'</div>';
 h+='<div class="rmst'+(o.stale?' off':'')+'">'+(o.stale?'مش متصل':(live?'بيذاكر دلوقتي':'استراحة'))+'</div>';
 h+='<div class="rmlb">'+(b?b.label:'–')+'</div>';
 h+='<div class="rmmn">'+(mins===null?'–':fdur(mins))+'</div>';
 h+='</div>';return h;}
function draw(){var h='',keys=roomWeek(new Date());rooms.forEach(function(r){var o=live[r.c],stt=!o?'مش متصلة':(!navigator.onLine?'الاتصال مقطوع':(o.state==='ok'?'متصلة':(o.state==='full'?'مليانة':(o.state==='need'?(o.pub?'مستنية موافقة صاحب الغرفة':'بندخل الغرفة…'):'بيحاول يرجع...'))));
 var pl=peers(o);var cnt=1+pl.filter(function(x){return !x.stale;}).length;
 var rnm=roomNames[r.c]||'';h+='<div class="rmcard"><div><b>'+(rnm?esc(rnm):'غرفة')+(r.mine?' (اتعملت منك)':'')+'</b> <small>'+stt+(o&&o.state==='ok'?' · '+AR(cnt)+'/٨':'')+'</small>'+((o&&o.pub)?' <small style="color:#0a7">🌐 عامة'+(o.sub?' · '+esc(o.sub):'')+'</small>':'')+'</div><div class="rmcode">'+r.c+'</div>' + '' + '<div class="rmbtns">'+(o&&o.isOwn?'<button data-a="nm" data-c="'+r.c+'">✏️ اسم الغرفة</button><button data-a="pub" data-c="'+r.c+'">🌐 '+(o.pub?'عامة':'خاصة')+'</button>':'')+'<button data-a="copy" data-c="'+r.c+'">📋 انسخي اللينك</button><button data-a="share" data-c="'+r.c+'">📤 شاركي</button>'+(o?'':'<button data-a="conn" data-c="'+r.c+'">🔌 اتصلي</button>')+'<button data-a="leave" data-c="'+r.c+'">🚪 اخرجي</button></div>';
 if(o&&o.isOwn&&o.reqs&&o.reqs.length){h+='<div class="rmreqs"><b>طلبات انضمام ('+AR(o.reqs.length)+')</b>';o.reqs.forEach(function(q){h+='<div class="rmreq"><span>'+esc(q.n||'صاحبك')+'</span><button data-ap="1" data-dd="'+q.d+'" data-c="'+r.c+'">قبول</button><button data-ap="0" data-dd="'+q.d+'" data-c="'+r.c+'">رفض</button></div>';});h+='</div>';}
 h+='<div class="rmshare"><label><input type="checkbox" data-shr="'+r.c+'"'+(roomShare[r.c]?' checked':'')+'> 📊 شاركي ساعات مذاكرتي مع الغرفة دي بس</label><small>'+(roomShare[r.c]?'شغالة — أعضاء الغرفة دي بس اللي شايفين ساعاتك (مذاكرة وراحة، أرقام بس). شيليها في أي وقت وهيتمسحت من عندهم أول ما يتصلوا.':'مقفولة — محدش في الغرفة شايف ساعاتك.')+'</small>'
 +'<label class="rmwklab'+(roomShare[r.c]?'':' off')+'"><input type="checkbox" data-wkshr="'+r.c+'"'+(roomWeekShare[r.c]?' checked':'')+(roomShare[r.c]?'':' disabled')+'> واسمحي كمان بساعات الأسبوع</label>'
 +'<small>'+(roomWeekShare[r.c]&&roomShare[r.c]?'مسموح — اللي في الغرفة يشوفوا مجموع ساعات الأسبوع كمان.':'مش مسموح — اللي في الغرفة يشوفوا ساعات النهارده بس.')+'</small></div>';
 var me=myStatus(),totals=[roomTotals(roomShare[r.c]?studyDays:null,keys)];
 pl.forEach(function(x){totals.push(roomTotals(o&&o.sharedDays[x.u],keys));});
 var winner=roomWinner(totals);
 // إحصائيات الأسبوع: بانل اختياري بيتفتح ويتقفل، والنهارده هو الظاهر دايمًا فوق
 h+='<button class="rmwkbtn" data-wk="'+r.c+'">📊 إحصائيات '+(rmWeekOpen[r.c]?'▴':'▾')+'</button>';
 if(rmWeekOpen[r.c]){
   var rows=[{name:(myName||'أنا')+(myName?'':' (إنتي)'),t:roomTotals(typeof studyDays!=='undefined'?studyDays:null,keys)}];
   pl.forEach(function(x){
     var allowed=!!(o&&o.sharedWeek&&o.sharedWeek[x.u]);
     rows.push({name:x.m.v.n||'صاحبك',t:allowed?roomTotals(o&&o.sharedDays[x.u],keys):null});
   });
   h+=rmWeekPanel(rows);
 }
 h+='<div class="rmgrid">';
 h+=rmCard({name:myName||'أنا',me:true,g:avKind(),v:me,stale:false,shared:null,totals:totals[0],top:winner===0});
 pl.forEach(function(x,i){h+=rmCard({name:x.m.v.n||'صاحبك',g:x.m.v.g,v:x.m.v,stale:x.stale,shared:o&&o.sharedDays[x.u],totals:totals[i+1],top:winner===i+1});});
 h+='</div>';
 h+='</div>';});
 $r('rmList').innerHTML=h||'<p class="cap">لسه مفيش غرف.</p>';chat.render();}
setInterval(function(){if($r('tabRooms').style.display==='block')draw();},1000);
$r('rmName').value=myName;
$r('rmName').onchange=function(){myName=this.value.trim().slice(0,20);store('rooms-name.v1',myName);pushAll();draw();};
$r('rmCreate').onclick=function(){if(!myName){err('اكتبي الاسم اللي هيظهر الأول.');return;}join(newCode(),true);};
$r('rmJoin').onclick=function(){if(!myName){err('اكتبي الاسم اللي هيظهر الأول.');return;}join($r('rmCode').value,false);$r('rmCode').value='';};
$r('rmList').onchange=function(e){
 var w=e.target.closest('input[data-wkshr]');
 if(w){var wc=w.getAttribute('data-wkshr');
   if(w.checked&&roomShare[wc])roomWeekShare[wc]=true;else delete roomWeekShare[wc];
   store('rooms-week.v1',roomWeekShare);pushDays(true);draw();return;}
 var b=e.target.closest('input[data-shr]');if(!b)return;var c=b.getAttribute('data-shr');
 if(b.checked){roomShare[c]=true;}else{delete roomShare[c];delete roomWeekShare[c];store('rooms-week.v1',roomWeekShare);}
 store('rooms-share.v1',roomShare);pushDays();draw();};
$r('rmList').onclick=function(e){var b=e.target.closest('button');if(!b)return;
 if(b.getAttribute('data-wk')){var wc=b.getAttribute('data-wk');if(rmWeekOpen[wc])delete rmWeekOpen[wc];else rmWeekOpen[wc]=true;draw();return;}
 var c=b.getAttribute('data-c'),a=b.getAttribute('data-a');
 if(a==='nm'){nameModal(c);}
 else if(a==='pub'){pubModal(c);}
 else if(b.getAttribute('data-ap')){var ap=b.getAttribute('data-ap'),dd=b.getAttribute('data-dd'),oo2=live[c];if(oo2&&oo2.raw)oo2.raw.send({t:'appr',d:dd,ok:ap==='1'});}
 else if(a==='copy'){try{navigator.clipboard.writeText(link(c));err('اتنسخ اللينك ✓');}catch(x){err(link(c));}}
 else if(a==='share'){if(navigator.share)navigator.share({title:'ذاكر معايا',text:'ادخلي غرفة المذاكرة في رفيق الدرب',url:link(c)}).catch(function(){});else{try{navigator.clipboard.writeText(link(c));err('اتنسخ اللينك ✓');}catch(x){err(link(c));}}}
 else if(a==='leave'){if(confirm('تخرجي من الغرفة دي؟'))drop(c,true);}
 else if(a==='conn'){join(c,false);}};
var _st2=showTab;showTab=function(t){_st2(t);$r('tabRooms').style.display=t==='rooms'?'block':'none';if(t==='rooms'){draw();window.scrollTo(0,0);}};
var dr=document.getElementById('drawer'),ref=dr.querySelector('[data-go=remind]');
var bb=document.createElement('button');bb.className='dritem';bb.setAttribute('data-go','rooms');bb.innerHTML='<span class="dri">🤝</span>ذاكر مع صاحبك';ref.parentNode.insertBefore(bb,ref.nextSibling);
function fromHash(){var m=/[#&]room=([A-Za-z0-9]{8})/.exec(location.hash);if(!m)return;var c=m[1].toUpperCase();try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
 showTab('rooms');if(!myName){myName=(typeof userName!=='undefined'&&userName)||'';if(myName){store('rooms-name.v1',myName);$r('rmName').value=myName;}}
 if(!myName){err('اكتبي الاسم اللي هيظهر وبعدين اضغطي ادخلي.');$r('rmCode').value=c;return;}join(c,false);}
window.addEventListener('hashchange',fromHash);
if(rooms.length&&navigator.onLine)setTimeout(function(){rooms.forEach(function(r){if(!live[r.c])join(r.c,r.mine);});},1500);
setTimeout(pubProbe,900);
setTimeout(fromHash,800);draw();
var hiddenAt=0;
function reconnect(c){var o=live[c];if(!o||!navigator.onLine)return;var prev={};Object.keys(o.members).forEach(function(u){var m=o.members[u];if(!m.self){m.off=true;m.offAt=m.offAt||Date.now();prev[u]=m;}});
 var mine=rooms.some(function(r){return r.c===c&&r.mine;});try{o.room&&o.room.leave();}catch(e){}delete live[c];join(c,mine);if(live[c]){live[c].members=prev;live[c].state='retry';draw();}}
function onReturn(force){chk();pushAll();var ts=Date.now(),away=hiddenAt?ts-hiddenAt:0;hiddenAt=0;
 Object.keys(live).forEach(function(c){var o=live[c];if(!o)return;o.ret=ts;if(force){reconnect(c);return;}try{o.ping&&o.ping();}catch(e){}
  if(away<20000)return;
  setTimeout(function(){var o2=live[c];if(!o2||o2.ret!==ts)return;if(!(o2.rx>=ts))reconnect(c);},8000);});
 draw();}
document.addEventListener('visibilitychange',function(){if(document.hidden){hiddenAt=Date.now();chk();pushAll();}else onReturn(false);});
window.addEventListener('pageshow',function(e){if(e.persisted)onReturn(true);});
window.addEventListener('online',function(){onReturn(true);});
window.addEventListener('offline',function(){draw();});
function beaconState(){
  // WS بيتقطع لما التطبيق يتقفل؛ sendBeacon بيتبعت حتى لو الصفحة اتشالت.
  try{
    var body=JSON.stringify({t:'st',d:DEV,n:myName||'',s:(myStatus().s||''),st:(myStatus().t||0)+off,g:userGender||'',av:avKind()});
    Object.keys(live).forEach(function(c){
      try{ if(navigator.sendBeacon) navigator.sendBeacon(ROOMS_HTTP+'/st?code='+encodeURIComponent(c), new Blob([body],{type:'application/json'})); }catch(e){}
    });
  }catch(e){}
}
document.addEventListener('visibilitychange',function(){ if(document.hidden) beaconState(); });
window.addEventListener('pagehide',function(){chk();pushAll();beaconState();});

try{ window.addEventListener('rafeeq:avatar', function(){ try{ draw(); }catch(e){} try{ sendSt(true); }catch(e){} }); }catch(e){}
})();
