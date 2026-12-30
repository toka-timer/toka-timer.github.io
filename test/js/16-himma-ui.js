/* 16-himma-ui — مستخرج من index_v372.html سطر 4670. وظايف: ARr, hAddD, hChap, hDKey, hDays, hDoneMap, hFbCopy, hFlag, hFmt, hISO, hIsDone, hItemHtml, hItems, hSubj … */
(function(){
var HMN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var HWD=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
function hesc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function ARr(n){try{return ar(n);}catch(e){return String(n);}}
function ARp(n,one,two,few,many){n=+n||0;if(n===1)return one;if(n===2)return two;if(n>=3&&n<=10)return ARr(n)+' '+few;return ARr(n)+' '+many;}
function hCnt(n,one,two,few,many){n=+n||0;return ARr(n)+' '+(n===1?one:n===2?two:(n>=3&&n<=10?few:many));}
function huid(){return 't'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
var HM=(function(){var d={s:null,t:null,c:null,mode:'days',days:7,until:'',added:{},done:{}};var v;
 try{v=read('himma-plan.v1',d);}catch(e){v=d;}
 if(!v||typeof v!=='object')v=d;
 if(!v.added||typeof v.added!=='object')v.added={};
 if(!v.done||typeof v.done!=='object')v.done={};
 if(v.c!=null&&typeof v.c!=='number')v.c=null;
 return v;})();
var SH=read('himma-shared.v1',{sel:{},days:14,capType:'min',cap:120,plan:null,added:{},exp:{},excl:{}});
if(!SH.sel)SH.sel={};if(!SH.added)SH.added={};if(!SH.excl)SH.excl={};if(!SH.exp)SH.exp={};
function shsave(){store('himma-shared.v1',SH);}
function shDur(id){var D=(typeof HIMMA_DUR!=='undefined'&&HIMMA_DUR)||{};var s=D[String(id||'').split('&')[0]];return s?Math.max(1,Math.round(s/60)):35;}
function shRemItems(s,t){
 var out=[];var dk=s.id+'.'+t.id;var dm=(HM.done&&HM.done[dk])||{};
 var ex=(SH.excl&&SH.excl[dk])||[];
 t.chapters.forEach(function(c,ci){if(dm[ci])return;c.vids.forEach(function(v){if(ex.indexOf(String(v[0]).split('&')[0])>=0)return;out.push({s:s.n,t:t.n,chap:c.n,v:v,dur:shDur(v[0])});});});
 return out;
}
function shGen(){
 var groups=[];
 HIMMA_SUBJECTS.forEach(function(s){s.teachers.forEach(function(t){
  if(t.disabled)return;var k=s.id+'.'+t.id;if(!SH.sel[k])return;
  var items=shRemItems(s,t);if(items.length)groups.push({k:k,items:items,idx:0});
 });});
 if(!groups.length)return null;
 var D=Math.max(1,Math.min(90,SH.days||14));
 var cap=SH.capType==='cnt'?Math.max(1,SH.cap||3):Math.max(15,SH.cap||120);
 var remaining=0;groups.forEach(function(g){remaining+=g.items.length;});
 var days=[];var start=new Date();var di=0;
 while(remaining>0&&di<120){
  var day={date:hISO(new Date(start.getTime()+di*86400000)),items:[],mins:0};
  var progress=true;
  while(progress){
   progress=false;
   for(var gi=0;gi<groups.length;gi++){
    var g=groups[gi];if(g.idx>=g.items.length)continue;
    var it=g.items[g.idx];
    var cost=SH.capType==='cnt'?1:it.dur;
    var used=SH.capType==='cnt'?day.items.length:day.mins;
    if(used+cost<=cap||day.items.length===0){day.items.push(it);day.mins+=it.dur;g.idx++;remaining--;progress=true;}
   }
  }
  days.push(day);di++;
 }
 return days;
}

function hmsave(){store('himma-plan.v1',HM);}
function hSubj(){for(var i=0;i<HIMMA_SUBJECTS.length;i++)if(HIMMA_SUBJECTS[i].id===HM.s)return HIMMA_SUBJECTS[i];return null;}
function hTeach(){var s=hSubj();if(!s)return null;for(var i=0;i<s.teachers.length;i++)if(s.teachers[i].id===HM.t)return s.teachers[i];return null;}
function hChap(){var t=hTeach();if(!t||HM.c==null)return null;return t.chapters[HM.c]||null;}
function hFlag(f){return f?'<div class="hmflag">❓ '+hesc(f)+'</div>':'';}
function hAddD(i){var t=new Date();t.setDate(t.getDate()+i);return t;}
function hFmt(d){return HWD[(d.getDay()+1)%7]+' '+ARr(d.getDate())+' '+HMN[d.getMonth()];}
function hISO(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function hDKey(){return HM.s+'.'+HM.t;}
function hDoneMap(){var k=hDKey();if(!HM.done[k])HM.done[k]={};return HM.done[k];}
function hIsDone(ci){var d=HM.done[hDKey()];return !!(d&&d[ci]);}
function hItems(){
 var t=hTeach();if(!t)return [];
 var out=[];
 t.chapters.forEach(function(c,ci){
  if(hIsDone(ci))return;
  c.vids.forEach(function(v){out.push({chap:c.n,v:v});});
 });
 return out;
}
function hDays(){
 var items=hItems();if(!items.length)return [];
 var D;
 if(HM.mode==='date'&&HM.until){var diff=Math.round((new Date(HM.until+'T12:00:00')-new Date())/86400000);D=Math.max(1,Math.min(120,diff+1));}
 else{D=Math.max(1,Math.min(90,HM.days||7));}
 var out=[],i=0;
 for(var d=0;d<D&&i<items.length;d++){var k=Math.ceil((items.length-i)/(D-d));out.push({date:hAddD(d),items:items.slice(i,i+k)});i+=k;}
 return out;
}
function hItemHtml(it){
 return '<div class="hmlitem"><span class="hmvt"><span class="hmch">'+hesc(it.chap)+'</span>'+hesc(it.v[1])+'</span><button class="hmplay" data-ha="play" data-v="'+hesc(it.v[0])+'" data-t="'+hesc(it.v[1])+'">▶</button></div>';
}
function hmResetState(){try{HM.s=null;HM.t=null;HM.c=null;HM.sh=null;HM.added={};HM.done={};store('himma-plan.v1',HM);}catch(e){}}
window.hmRender=function(){
 var _R=document.getElementById('hmRoot');if(!_R)return;
 try{ hmRenderBody(); }catch(e){ try{hmResetState();hmRenderBody();}catch(e2){} }
 if(!_R.innerHTML.trim()){ try{hmResetState();hmRenderBody();}catch(e3){} }
 if(!_R.innerHTML.trim()){ try{HM.s=null;HM.t=null;HM.c=null;HM.sh=null;hmRenderBody();}catch(e4){} }
 if(!_R.innerHTML.trim()){ _R.innerHTML='<p class="cap" style="padding:18px;text-align:center">تعذّر تحميل الركن. دوسي «خلّص بدري» من القائمة تاني 🙏</p>'; }
};
function hmRenderBody(){
 var R=document.getElementById('hmRoot');if(!R)return;
 /* لو الحالة المحفوظة بتشاور على مادة/مدرس اتشالوا (زي دمج المدرسين) نرجّع لقايمة المواد بدل ما الصفحة تقع */
 try{ if(HM.t&&!hTeach())HM.t=null; if(HM.s&&!hSubj()){HM.s=null;HM.t=null;HM.c=null;} if(HM.t&&HM.c!=null&&!hChap())HM.c=null; }catch(e){}
 var h='';
 if(HM.sh){
  h+='<button class="hmback" data-ha="bsh">‹ خلّص بدري</button><h2 class="hmt">🧮 خطة مشتركة</h2>';
  h+='<p class="cap">اختاري المواد والمدرسين اللي لاحقة عليهم — والتطبيق يخلطهم في خطة واحدة بحد يومي، وينزّل مهامك يوم بيوم (النهارده وبكرة بس).<br>📌 دوسي على اسم المدرس عشان تشوفي محاضراته. <b>✕ جنب أي محاضرة معناه "أنا خلصتها" — بتتشال من الخطة</b> والدقايق بتتحسب من جديد، وتقدري ترجّعيها في أي وقت بـ ↩.</p>';
  HIMMA_SUBJECTS.forEach(function(s){
   var rows='';
   s.teachers.forEach(function(t){
    if(t.disabled)return;
    var k=s.id+'.'+t.id;var items=shRemItems(s,t);var rem=items.length;
    var mins=0;items.forEach(function(it){mins+=it.dur;});
    var on=!!SH.sel[k];var exp=!!(SH.exp&&SH.exp[k]);
    rows+='<div class="hmrow"><button class="hmchk'+(on?' on':'')+'" data-ha="shsel" data-id="'+k+'">'+(on?'✓':'')+'</button><button class="hmrown" data-ha="shexp" data-id="'+k+'"><b>'+hesc(t.n)+'</b><span class="hmcnt">'+hesc(s.n)+' — '+ARp(rem,'محاضرة واحدة باقية','محاضرتين باقية','محاضرات باقية','محاضرة باقية')+' — ~'+ARr(mins)+' دقيقة '+(exp?'▴':'▾')+'</span></button></div>';
    if(exp){
     var exl=(SH.excl&&SH.excl[k])||[];
     var dm2=(HM.done&&HM.done[k])||{};
     t.chapters.forEach(function(c,ci){
      if(dm2[ci])return;
      c.vids.forEach(function(v){
       var vid=String(v[0]).split('&')[0];
       if(exl.indexOf(vid)>=0)return;
       rows+='<div class="hmlitem"><span class="hmvt"><span class="hmch">'+hesc(c.n)+'</span>'+hesc(v[1])+hmFrom(v[0])+'</span><span class="hmmins">'+ARr(shDur(v[0]))+' د</span><button class="hmplay" data-ha="play" data-v="'+hesc(v[0])+'" data-t="'+hesc(v[1])+'">▶</button><button class="hmx" data-ha="shx" data-id="'+k+'|'+vid+'" title="خلصتها — شيليها من الخطة">✕</button></div>';
      });
     });
     if(exl.length){
      var xmin=0;var xrows='';
      t.chapters.forEach(function(c){c.vids.forEach(function(v){var vid=String(v[0]).split('&')[0];if(exl.indexOf(vid)>=0){xmin+=shDur(v[0]);xrows+='<div class="hmlitem"><span class="hmvt">'+hesc(v[1])+'</span><button class="hmx" data-ha="shx" data-id="'+k+'|'+vid+'" title="رجّعيها للخطة">↩</button></div>';}});});
      rows+='<div class="hmshx">🗂 مستبعدة من الخطة: '+ARr(exl.length)+' محاضرة (~'+ARr(xmin)+' دقيقة) — دوسي ↩ للرجوع'+xrows+'</div>';
     }
    }
   });
   if(rows)h+='<h3 class="hmshsub">'+s.ic+' '+hesc(s.n)+'</h3>'+rows;
  });
  h+='<div class="hmplan"><b>⚙️ إعداد الخطة</b>';
  h+='<div class="hmprow"><span>على مدى</span><input class="hminp" id="shDays" type="number" min="1" max="90" value="'+(SH.days||14)+'" style="width:70px"><span>يوم</span></div>';
  h+='<div class="hmmode"><button data-ha="shct" data-id="min" class="'+(SH.capType!=='cnt'?'on':'')+'">⏱ بالدقايق</button><button data-ha="shct" data-id="cnt" class="'+(SH.capType==='cnt'?'on':'')+'">🔢 بعدد المحاضرات</button></div>';
  h+='<div class="hmprow"><span>أقصى</span><input class="hminp" id="shCap" type="number" min="1" max="600" value="'+(SH.cap||(SH.capType==='cnt'?3:120))+'" style="width:80px"><span>'+(SH.capType==='cnt'?'محاضرات في اليوم':'دقيقة فيديو في اليوم')+'</span></div>';
  h+='<button class="hmgo" data-ha="shgo">🧮 اعملي الخطة المشتركة</button>';
  if(SH.plan&&SH.plan.length){
   var today=hmToday();
   if(SH.plan[0].date<today)h+='<p class="cap">📅 الخطة متوزعة من يوم '+SH.plan[0].date+' — لو أيام فاتتك دوسي "أعيدي التوزيع من النهارده" تحت.</p>';
   h+='<div class="hmdays">';
   SH.plan.slice(0,5).forEach(function(d,di){
    var lbl=di===0?'اليوم':(di===1?'بكرة':'اليوم '+ARr(di+1));
    h+='<div class="hmday"><div class="hmdayb">'+lbl+' — '+hFmt(new Date(d.date+'T12:00:00'))+' <span class="hmmins">'+ARr(d.mins)+' دقيقة</span></div>';
    d.items.forEach(function(it){
     h+='<div class="hmlitem"><span class="hmvt"><span class="hmch">'+hesc(it.s)+' — '+hesc(it.t)+'</span>'+hesc(it.v[1])+'</span><span class="hmmins">'+ARr(it.dur)+' د</span><button class="hmplay" data-ha="play" data-v="'+hesc(it.v[0])+'" data-t="'+hesc(it.v[1])+'">▶</button></div>';
    });
    h+='</div>';
   });
   if(SH.plan.length>5)h+='<p class="cap">… و'+ARr(SH.plan.length-5)+' يوم كمان في الخطة</p>';
   h+='</div><div class="hmacts">';
   var a0=SH.added[SH.plan[0].date],a1=SH.plan[1]&&SH.added[SH.plan[1].date];
   h+='<button class="hmact primary" data-ha="shadd"'+((a0&&a1)?' disabled':'')+'>'+((a0&&a1)?'✓ مهام النهارده وبكرة اتضافت':'➕ ضيفي مهام النهارده وبكرة لقايمة المهام')+'</button>';
   h+='<button class="hmact" data-ha="shre">🔄 أعيدي التوزيع من النهارده</button>';
   h+='</div>';
  }
  h+='<p class="cap" id="hmMsg" style="margin-top:8px"></p></div>';
  R.innerHTML=h;return;
 }
 if(!HM.s){
  h+='<div class="hmgrid">';
  for(var i=0;i<HIMMA_SUBJECTS.length;i++){var s=HIMMA_SUBJECTS[i],tv=0,v=0,pln=0;
   s.teachers.forEach(function(t){if(!t.disabled)tv++;if(t.pl)pln++;t.chapters.forEach(function(c){v+=c.vids.length;});});
   h+='<button class="hmcard" data-ha="s" data-id="'+s.id+'"><b>'+s.ic+' '+hesc(s.n)+'</b><span>'+ARp(tv,'مدرس واحد','مدرسان','مدرسين','مدرسًا')+' — '+(v?ARp(v,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة'):ARr(pln)+' بلاي ليست')+'</span></button>';}
  h+='<button class="hmcard" data-ha="sh"><b>🧮 خطة مشتركة</b><span>خلّطي كذا مادة في خطة واحدة بحد يومي</span></button>';
 h+='</div>';
 }else if(!HM.t){
  var s=hSubj();
  h+='<button class="hmback" data-ha="bs">‹ المواد</button><h2 class="hmt">'+s.ic+' '+hesc(s.n)+'</h2>';
  s.teachers.forEach(function(t){
   if(t.disabled){h+='<div class="hmcard hmdis"><b>⏳ '+hesc(t.n)+'</b></div>';return;}
   if(t.pl===''&&t.cu){h+='<button class="hmcard" data-ha="chn" data-u="'+hesc(t.cu)+'" data-t="'+hesc(t.n)+'"><b>'+hesc(t.n)+'</b>'+(t.note?'<span>'+hesc(t.note)+'</span>':'')+'<span>▶ القناة على يوتيوب</span></button>';return;}
   if(t.pl && !(t.chapters||[]).some(function(c){return (c.vids||[]).length;})){h+='<button class="hmcard" data-ha="t" data-id="'+t.id+'" data-pl="'+hesc(t.pl)+'" data-t="'+hesc(t.n)+'"><b>'+hesc(t.n)+'</b>'+(t.note?'<span>'+hesc(t.note)+'</span>':'')+'<span>'+(t.pl?'▶ بلاي ليست':'▶ قناة')+' — '+ARr(t.nv||0)+' فيديو'+'</span></button>';return;}
   var v=0;t.chapters.forEach(function(c){v+=c.vids.length;});
   var lbl=t.branches?(ARr(t.branches.length)+' فروع'):(ARp(t.chapters.length,'قسم واحد','قسمين','أقسام','قسمًا')+' — '+ARp(v,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة'));if(t.pl)lbl+=' · ▶ بلاي ليست';
   h+='<button class="hmcard" data-ha="t" data-id="'+t.id+'"><b>'+hesc(t.n)+'</b>'+(t.note?'<span>'+hesc(t.note)+'</span>':'')+'<span>'+lbl+'</span></button>';
  });
 }else if(HM.c!=null){
  var s=hSubj(),t=hTeach(),c=hChap();
  h+='<button class="hmback" data-ha="bc">‹ '+hesc(t.n)+'</button><h2 class="hmt">'+hesc(c.n)+'</h2>';
  h+='<p class="cap">'+hesc(s.n)+' — '+hesc(t.n)+' — '+ARr(c.vids.length)+' محاضرة</p>';
  if(!c.vids.length&&c.pl){h+='<p class="hmsummary">الفرع ده قايمة فيديوهات كاملة ('+ARr(c.nv||0)+' فيديو) — افتحيها من تحت 👇</p><button class="hmact primary" data-ha="pl" data-pl="'+hesc(c.pl)+'" data-t="'+hesc(t.n)+'">▶ فتح بلاي ليست '+hesc(c.n)+'</button><p class="cap" id="hmMsg" style="margin-top:8px"></p>';R.innerHTML=h;return;}
  h+='<div class="hmvids">';
  c.vids.forEach(function(v,i){
   h+='<div class="hmvid"><span class="hmnum">'+ARr(i+1)+'</span><span class="hmvt">'+hesc(v[1])+hmFrom(v[0])+(v[2]?'<span style="font-size:11px;opacity:.7;margin-inline-start:6px;white-space:nowrap">🔒 ممكن يحتاج يوتيوب</span>':'')+'</span>'+(v[3]?'<span class="hmdur">'+hesc(v[3])+'</span>':'')+'<button class="hmplay" data-ha="play" data-v="'+hesc(v[0])+'" data-t="'+hesc(v[1])+'">▶</button></div>';
  });
  h+='</div>';
 }else{
  var s=hSubj(),t=hTeach();
  if(t&&t.pl){
   var pv2=[];if(t.chapters)t.chapters.forEach(function(c){c.vids.forEach(function(v){pv2.push(v);});});
   h+='<button class="hmback" data-ha="bt">‹ '+hesc(s.n)+'</button><h2 class="hmt">'+hesc(t.n)+'</h2>';
   if(t.note)h+='<p class="cap">'+hesc(t.note)+'</p>';
   if(pv2.length&&t.chapters&&t.chapters.length>1){
    h+='<p class="cap">'+ARp(pv2.length,'فيديو واحد','فيديوهان','فيديوهات','فيديو')+' في '+ARp(t.chapters.length,'قسم واحد','قسمين','أقسام','قسمًا')+' — دوسي على القسم تشوفي فيديوهاته.</p>';
    t.chapters.forEach(function(c,ci){h+='<div class="hmrow"><button class="hmrown" data-ha="c" data-id="'+ci+'"><b>'+hesc(c.n)+'</b><span class="hmcnt">'+ARp(c.vids.length,'فيديو واحد','فيديوهان','فيديوهات','فيديو')+'</span></button></div>';});
   }else if(pv2.length){
    h+='<p class="cap">'+ARp(pv2.length,'فيديو واحد','فيديوهان','فيديوهات','فيديو')+' — دوسي على ▶ عشان يفتح جوه التطبيق.</p>';
    h+='<div class="hmvids">';
    pv2.forEach(function(v,i){h+='<div class="hmvid"><span class="hmnum">'+ARr(i+1)+'</span><span class="hmvt">'+hesc(v[1])+hmFrom(v[0])+(v[2]?'<span style="font-size:11px;opacity:.7;margin-inline-start:6px;white-space:nowrap">🔒 ممكن يحتاج يوتيوب</span>':'')+'</span>'+(v[3]?'<span class="hmdur">'+hesc(v[3])+'</span>':'')+'<button class="hmplay" data-ha="play" data-v="'+hesc(v[0])+'" data-t="'+hesc(v[1])+'">▶</button></div>';});
    h+='</div>';
   }else{
    h+='<p class="hmsummary">قايمة الدروس لسه بتتجهّز — لحد ما تيجي، تقدري تفتحي البلاي ليست كاملة من تحت 👇</p>';
   }
   h+='<button class="hmact primary" data-ha="pl" data-pl="'+hesc(t.pl)+'" data-t="'+hesc(t.n)+'">▶ فتح البلاي ليست كاملة</button>';
   var ptot=0,pdn=0,prem=0;(t.chapters||[]).forEach(function(c,ci){ptot++;c.vids.forEach(function(v){if(hIsDone(ci))pdn++;else prem++;});});
   var rc=0;(t.chapters||[]).forEach(function(c,ci){if(!hIsDone(ci))rc++;});
   h+='<p class="hmsummary">خلصتي '+ARr(ptot-rc)+' من '+ARp(ptot,'قسم واحد','قسمين','أقسام','قسمًا')+' — الباقي '+ARp(prem,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة')+' في '+ARp(rc,'قسم واحد','قسمين','أقسام','قسمًا')+'</p>';
   h+=hmPlanHtml(rc);
   R.innerHTML=h;return;
  }
  var tot=0,dn=0,rem=0,remCh=0;
  t.chapters.forEach(function(c,ci){tot++;c.vids.forEach(function(v){if(hIsDone(ci))dn++;else rem++;});if(!hIsDone(ci))remCh++;});
  h+='<button class="hmback" data-ha="bt">‹ '+hesc(s.n)+'</button><h2 class="hmt">'+hesc(t.n)+'</h2>';
  h+='<p class="cap">علّمي ✓ على الأقسام اللي خلصتيها — والباقي هنوزّعه على أيامك. دوّسي على اسم القسم عشان تشوفي محاضراته.</p>';
  t.chapters.forEach(function(c,i){
   var done=hIsDone(i);
   h+='<div class="hmrow'+(done?' hmdone':'')+'"><button class="hmchk'+(done?' on':'')+'" data-ha="cd" data-id="'+i+'" title="خلصته">'+(done?'✓':'')+'</button><button class="hmrown" data-ha="c" data-id="'+i+'"><b>'+hesc(c.n)+'</b><span class="hmcnt">'+(c.vids.length?ARp(c.vids.length,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة'):(c.nv?ARr(c.nv)+' فيديو':'لسه'))+'</span></button></div>';
  });
  h+='<p class="hmsummary">خلصتي '+ARr(tot-remCh)+' من '+ARp(tot,'قسم واحد','قسمين','أقسام','قسمًا')+' — الباقي '+ARp(rem,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة')+' في '+ARp(remCh,'قسم واحد','قسمين','أقسام','قسمًا')+'</p>';
  h+=hmPlanHtml(remCh);
 }
 R.innerHTML=h;
};
function hmPlanHtml(remCh){var h='';
  h+='<div class="hmplan"><b>📅 وزّعي الباقي على أيامك</b>';
  h+='<div class="hmmode"><button data-ha="md" data-id="days" class="'+(HM.mode==='days'?'on':'')+'">بعدد الأيام</button><button data-ha="md" data-id="date" class="'+(HM.mode==='date'?'on':'')+'">بتاريخ الخلاص</button></div>';
  if(HM.mode==='days')h+='<div class="hmprow"><span>متاح لي</span><input class="hminp" id="hmDays" type="number" min="1" max="90" value="'+(HM.days||7)+'" style="width:70px"><span>يوم</span></div>';
  else h+='<div class="hmprow"><span>عايزة أخلص يوم:</span><input class="hminp" id="hmUntil" type="date" value="'+hesc(HM.until||hISO(hAddD(7)))+'" min="'+hISO(hAddD(0))+'"></div>';
  h+='<button class="hmgo" data-ha="plan">📅 اعملي الخطة</button>';
  var days=hDays();
  if(days.length){
   h+='<div class="hmdays">';
   days.forEach(function(d,di){
    h+='<div class="hmday"><div class="hmdayb">'+(di===0?'اليوم':'اليوم '+ARr(di+1))+' — '+hFmt(d.date)+'</div>';
    d.items.forEach(function(it){h+=hItemHtml(it);});
    h+='</div>';
   });
   h+='</div><div class="hmacts">';
   var tk='';try{tk=todayKey();}catch(e){tk=hISO(new Date());}
   var added=HM.added[tk];
   h+='<button class="hmact primary" data-ha="add"'+(added?' disabled':'')+'>'+(added?'✓ مهام النهاردة اتضافت':'➕ ضيفي مهام النهاردة لقايمة المهام')+'</button>';
   h+='<button class="hmact" data-ha="ai">🤖 اسألي ChatGPT — البرومبت هيتنسخ</button>';
   h+='</div>';
  }else if(remCh===0){
   h+='<p class="hmsummary" style="margin-top:10px">🎉 خلصتي كل الأقسام — برافو عليكي!</p>';
  }
  h+='<p class="cap" id="hmMsg" style="margin-top:8px"></p></div>';
return h;}
function hmMsg(t){var m=document.getElementById('hmMsg');if(m)m.textContent=t;}
function hmToday(){try{return todayKey();}catch(e){return hISO(new Date());}}
function hFbCopy(t){try{var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}catch(e){}}
var hmPTimer=null,hmPOk=false,hmPlayer=null,hmYTQ=null;
function hmPClose(){ambDuck('hm',false);clearTimeout(hmPTimer);try{if(hmPlayer&&hmPlayer.destroy)hmPlayer.destroy();}catch(e){}hmPlayer=null;var o=document.getElementById('hmOvl');if(o)o.remove();}
function hmParseVid(v){var m=/^([\w-]{11})(?:&t=(\d+)s?)?$/.exec(String(v||''));if(!m)return null;return{id:m[1],t:m[2]?+m[2]:0};}
function hmFrom(v){var p=hmParseVid(v);if(!p||!p.t)return '';var t=p.t;var s2=Math.floor(t/3600)+':'+('0'+Math.floor((t%3600)/60)).slice(-2)+':'+('0'+(t%60)).slice(-2);return '<span class="hmfrom">من '+s2+'</span>';}
function hmYTLoad(cb){
 if(window.YT&&window.YT.Player)return cb();
 if(!hmYTQ){hmYTQ=[];var sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';document.head.appendChild(sc);window.onYouTubeIframeAPIReady=function(){var q=hmYTQ;hmYTQ='ready';q.forEach(function(f){try{f();}catch(e){}});};}
 if(hmYTQ==='ready')return cb();
 hmYTQ.push(cb);
}
function hmPlay(id,title,mode){
 hmPClose();
 var isPL=/^PL[\w-]{10,}$/.test(String(id||''));
 var pv=isPL?{id:'',t:0}:hmParseVid(id);if(!pv)return;
 var yt=isPL?'https://www.youtube.com/playlist?list='+id:'https://www.youtube.com/watch?v='+pv.id+(pv.t?'&t='+pv.t+'s':'');
 var o=document.createElement('div');o.className='hmovl';o.id='hmOvl';
 var body='';
 if(!navigator.onLine){
  body='<div class="hmpmsg">مفيش نت دلوقتي. تشغيل الفيديو محتاج نت.</div>';
 }else{
  body='<div class="hmpwrap"><div class="hmpvid"></div><div class="hmpload">بيحمّل الفيديو... ممكن ياخد ثواني</div><div class="hmpcover" style="display:none"><span>⏸ وقّفتي مؤقتًا — دوسي هنا للتكميل ▶</span></div></div><div class="hmpmsg" style="display:none"></div>';
 }
 o.innerHTML='<div class="hmbox"><div class="hmph"><b>'+hesc(title)+'</b><button class="hmpclose" data-ha="pclose" aria-label="إغلاق">✕</button></div>'+body+'</div>';
 document.body.appendChild(o);
 o.addEventListener('click',function(e){if(e.target===o)hmPClose();});
 if(!navigator.onLine)return;
 hmPOk=false;
 var wrap=o.querySelector('.hmpwrap'),load=o.querySelector('.hmpload'),cover=o.querySelector('.hmpcover'),msg=o.querySelector('.hmpmsg');
 var fail=function(code){
  if(load)load.style.display='none';
  if(hmPOk)return;
  if(!msg)return;
  msg.style.display='block';
  var c=Number(code)||0;
  var head, canAlt=false;
  if(c===101||c===150){ head='صاحب الفيديو قافل تشغيله جوه تطبيقات تانية. افتحيه على يوتيوب.'; canAlt=true; }
  else if(c===153){ head='المشغّل مش عارف يشغّل الفيديو ده هنا (إعدادات التضمين). جرّبي المشغّل البديل أو افتحيه على يوتيوب.'; canAlt=true; }
  else if(c===100){ head='الفيديو ده مش موجود — يمكن اتحذف أو اللينك اتغير.'; }
  else if(c===2){ head='لينك الفيديو فيه غلط. بلّغينا عنه وهنصلحه.'; }
  else if(c===5){ head='المشغّل مش قادر يشغّل الفيديو على الجهاز ده. جرّبي تفتحيه على يوتيوب.'; canAlt=true; }
  else { head='الفيديو مش متاح دلوقتي. جرّبي المشغّل البديل أو افتحيه على يوتيوب.'; canAlt=true; }
  msg.innerHTML=hesc(head)
   +((mode===0&&canAlt)?'<br><button class="hmpbtn" data-ha="palt" data-v="'+hesc(id)+'" data-t="'+hesc(title)+'">جرّبي مشغّل بديل</button>':'')
   +'<br><a class="hmpbtn hmpyt" href="'+yt+'" target="_blank" rel="noopener">افتحي على يوتيوب (هتروحي لصفحة يوتيوب)</a>';
 };
 cover.addEventListener('click',function(){cover.style.display='none';try{hmPlayer.playVideo();}catch(e){}});
 hmYTLoad(function(){
  if(!document.getElementById('hmOvl'))return;
  try{
   hmPlayer=new YT.Player(o.querySelector('.hmpvid'),{
    host:(mode===1?'https://www.youtube.com':'https://www.youtube-nocookie.com'),
    videoId:isPL?undefined:pv.id,
    playerVars:isPL?{autoplay:1,rel:0,playsinline:1,iv_load_policy:3,listType:'playlist',list:id,enablejsapi:1,origin:location.origin}:{autoplay:1,rel:0,playsinline:1,iv_load_policy:3,start:pv.t,enablejsapi:1,origin:location.origin},
    events:{
     onReady:function(){hmPOk=true;clearTimeout(hmPTimer);if(load)load.style.display='none';},
     onError:function(ev){hmPOk=false;fail(ev&&ev.data);},
     onStateChange:function(ev){
      if(ev.data===1){ambDuck('hm',true);}
      else if(ev.data===2||ev.data===0){ambDuck('hm',false);}
      if(ev.data===0){
       try{hmPlayer.destroy();}catch(e){}hmPlayer=null;
       wrap.innerHTML='<div class="hmpend"><b>✅ الفيديو خلص</b><span>مفيش اقتراحات هنا — كمّلي على اللي بعده 👇</span><div><button class="hmpbtn" data-ha="preplay" data-v="'+hesc(id)+'" data-t="'+hesc(title)+'">🔁 إعادة الفيديو</button> <button class="hmpbtn" data-ha="pclose">✕ إغلاق</button></div></div>';
      }else if(ev.data===2){ if(cover)cover.style.display='flex'; }
      else if(ev.data===1){ if(cover)cover.style.display='none'; }
     }
    }
   });
   // YT.Player sometimes builds the iframe without origin= (cause of error 153) — add it before playback
   try{
    var _fr=hmPlayer&&hmPlayer.getIframe?hmPlayer.getIframe():null;
    if(_fr&&_fr.src&&_fr.src.indexOf('origin=')<0){
      _fr.src=_fr.src+'&origin='+encodeURIComponent(location.origin);
      _fr.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    }
   }catch(e){}
  }catch(x){}
 });
 hmPTimer=setTimeout(function(){fail(0);},12000);
}
document.addEventListener('click',function(e){
 var b=e.target.closest?e.target.closest('[data-ha]'):null;if(!b)return;
 var a=b.getAttribute('data-ha'),id=b.getAttribute('data-id');
 if(a==='play'){hmPlay(b.getAttribute('data-v'),b.getAttribute('data-t')||'',0);return;}
 if(a==='pl'){hmPlay(b.getAttribute('data-pl'),b.getAttribute('data-t')||'بلاي ليست',0);return;}
 if(a==='chn'){window.open(b.getAttribute('data-u'),'_blank','noopener');return;}
 if(a==='pclose'){hmPClose();return;}
 if(a==='palt'){hmPClose();hmPlay(b.getAttribute('data-v'),b.getAttribute('data-t')||'',1);return;}
 if(a==='preplay'){hmPlay(b.getAttribute('data-v'),b.getAttribute('data-t')||'',0);return;}
 hmPClose();
 if(a==='s'){HM.s=id;HM.t=null;HM.c=null;HM.added={};hmsave();hmRender();}
 else if(a==='t'){HM.t=id;HM.c=null;HM.added={};hmsave();hmRender();}
 else if(a==='c'){HM.c=+id;hmsave();hmRender();}
 else if(a==='cd'){var dm=hDoneMap();if(dm[id])delete dm[id];else dm[id]=true;HM.added={};hmsave();hmRender();}
 else if(a==='bs'){HM.s=null;HM.t=null;HM.c=null;hmsave();hmRender();}
 else if(a==='bt'){HM.t=null;HM.c=null;hmsave();hmRender();}
 else if(a==='bc'){HM.c=null;hmsave();hmRender();}
 else if(a==='md'){HM.mode=id;hmsave();hmRender();}
 else if(a==='sh'){HM.sh=true;hmsave();hmRender();}
 else if(a==='bsh'){HM.sh=null;hmsave();hmRender();}
 else if(a==='shsel'){if(SH.sel[id])delete SH.sel[id];else SH.sel[id]=true;shsave();hmRender();}
 else if(a==='shexp'){if(SH.exp[id])delete SH.exp[id];else SH.exp[id]=true;shsave();hmRender();}
 else if(a==='shx'){
  var pr=id.split('|');var kk=pr[0],vv=pr[1];
  if(!SH.excl[kk])SH.excl[kk]=[];
  var ix=SH.excl[kk].indexOf(vv);
  if(ix>=0)SH.excl[kk].splice(ix,1);else SH.excl[kk].push(vv);
  if(SH.plan)SH.plan=shGen();
  shsave();hmRender();
 }
 else if(a==='shct'){SH.capType=id;if(!SH.cap)SH.cap=id==='cnt'?3:120;shsave();hmRender();}
 else if(a==='shgo'){
  var sd=document.getElementById('shDays');if(sd)SH.days=Math.max(1,Math.min(90,+sd.value||14));
  var sc2=document.getElementById('shCap');if(sc2)SH.cap=Math.max(1,+sc2.value||(SH.capType==='cnt'?3:120));
  SH.plan=shGen();SH.added={};shsave();hmRender();
  if(!SH.plan)hmMsg('اختاري مادة واحدة على الأقل فيها محاضرات باقية 🙂');
  else setTimeout(function(){var p=document.querySelector('.hmdays');if(p)p.scrollIntoView({behavior:'smooth'});},50);
 }
 else if(a==='shre'){SH.plan=shGen();SH.added={};shsave();hmRender();hmMsg(SH.plan?'اتعاد التوزيع من النهارده ✅':'اختاري مواد الأول');}
 else if(a==='shadd'){
  if(!SH.plan||!SH.plan.length)return;
  var addedN=0;
  for(var di2=0;di2<2&&di2<SH.plan.length;di2++){
   var d2=SH.plan[di2];
   if(SH.added[d2.date])continue;
   d2.items.forEach(function(it){tasks.push({id:huid(),t:'🏁 '+it.s+' — '+it.t+' — '+it.chap+' — '+it.v[1],done:false});});
   SH.added[d2.date]=1;addedN+=d2.items.length;
  }
  try{store('session-tasks.v1',tasks);render();}catch(x){}
  shsave();hmRender();
  hmMsg(addedN?'اتضافت '+ARr(addedN)+' مهام لقايمة مهامك ✅':'مهام النهارده وبكرة متضافة قبل كده ✅');
 }
 else if(a==='plan'){
   if(HM.mode==='days'){var dd=document.getElementById('hmDays');if(dd)HM.days=Math.max(1,Math.min(90,+dd.value||7));}
   else{var u=document.getElementById('hmUntil');if(u&&u.value)HM.until=u.value;}
   hmsave();hmRender();
   setTimeout(function(){var p=document.querySelector('.hmdays');if(p)p.scrollIntoView({behavior:'smooth'});},50);
 }
 else if(a==='add'){
   var s=hSubj(),t=hTeach();if(!t)return;
   var days=hDays();if(!days.length)return;
   var d0=days[0];
   try{
    d0.items.forEach(function(it){
     tasks.push({id:huid(),t:'🏁 '+s.n+' — '+t.n+' — '+it.chap+' — '+it.v[1],done:false});
    });
    store('session-tasks.v1',tasks);render();
    HM.added[hmToday()]=true;hmsave();hmRender();hmMsg('اتضافت '+ARr(d0.items.length)+' مهام لقايمة مهامك ✅');
   }catch(x){hmMsg('حصلت مشكلة في الإضافة — جربي تاني.');}
 }
 else if(a==='ai'){
   var s=hSubj(),t=hTeach();if(!t)return;
   var days=hDays();var items=hItems();
   var remCh=[];t.chapters.forEach(function(c,ci){if(!hIsDone(ci))remCh.push(c);});
   var p=(typeof userGender!=='undefined'&&userGender==='m'?'أنا طالب':'أنا طالبة')+' ثانوية عامة وبذاكر من يوتيوب. المادة: '+s.n+'. المدرس: '+t.n+'. فاضل لي '+remCh.length+' أقسام ('+items.length+' محاضرة): '+remCh.map(function(c){return c.n;}).join('، ')+'. متاح لي '+days.length+' يوم ابتداءً من النهاردة. اعملي لي جدول يومي يوزع المحاضرات الفاضلة بالتساوي مع الحفاظ على ترتيب الأقسام، ومع كل يوم مراجعة سريعة ربع ساعة للي فاته، ويوم واحد أسبوعيًا راحة أو تجميعة. المحاضرات الفاضلة بالترتيب:\n';
   var lastChap='';
   items.forEach(function(it){if(it.chap!==lastChap){lastChap=it.chap;p+='\n['+it.chap+']\n';}p+='- '+it.v[1]+' — https://www.youtube.com/watch?v='+it.v[0]+'\n';});
   var done=function(){hmMsg('البرومبت اتنسخ ✅ الصقيه في صفحة ChatGPT اللي هتفتح دلوقتي.');window.open('https://chatgpt.com/','_blank');};
   try{
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(p).then(done,function(){hFbCopy(p);done();});}
    else{hFbCopy(p);done();}
   }catch(x){hFbCopy(p);done();}
 }
});
window.hmPlay=hmPlay;window.hmPClose=hmPClose;
})();

/* v114: ارسم الركن لو التاب مفتوح أصلاً وقت التحميل (كان بيطلع فاضي بعد reload) */
(function(){
 var busy=false;
 function hmBoot(){try{var p=document.getElementById('tabHimma'),r=document.getElementById('hmRoot');
  if(!p||!r||busy)return; if(p.style.display==='none')return; if(r.innerHTML.trim())return;
  busy=true; try{hmRender();}finally{busy=false;}}catch(e){}}
 hmBoot();[100,300,800,1500,3000,5000,8000].forEach(function(ms){setTimeout(hmBoot,ms);});
 document.addEventListener('DOMContentLoaded',hmBoot);window.addEventListener('load',hmBoot);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)hmBoot();});
 try{var p=document.getElementById('tabHimma'),r=document.getElementById('hmRoot');
  if(p&&window.MutationObserver){new MutationObserver(function(){hmBoot();}).observe(p,{attributes:true,attributeFilter:['style','class']});}
  if(r&&window.MutationObserver){new MutationObserver(function(){hmBoot();}).observe(r,{childList:true});}
 }catch(e){}
 try{var _st=window.showTab; if(typeof _st==='function'&&!_st.__hmWrapped){
   var w=function(t){var ret=_st.apply(this,arguments);try{if(t==='himma')hmBoot();}catch(e){}return ret;};
   w.__hmWrapped=1; window.showTab=w;}}catch(e){}
})();
