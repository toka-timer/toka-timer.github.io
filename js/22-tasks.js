/* 22-tasks — مستخرج من index_v372.html سطر 5979. وظايف: AR, bind, dayLabel, drawerLabel, durTxt, esc, findTask, formHTML, renderTasksNew, rowHTML, saveTask, subj */
/* ===== مهامي بالأيام — شاشة جديدة (نسخة التجربة) ===== */
(function(){
  var $=function(i){return document.getElementById(i);};
  function AR(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  var SUBS=[{id:'ar',l:'ع',n:'عربي',c:'#e7f0ee',f:'#1f7a6d'},{id:'ch',l:'ك',n:'كيمياء',c:'#e8eefb',f:'#3b5bb5'},{id:'ph',l:'ف',n:'فيزياء',c:'#eaf3e6',f:'#41702c'},{id:'bio',l:'أ',n:'أحياء',c:'#fbf1e0',f:'#9a6b1f'},{id:'en',l:'E',n:'انجليزي',c:'#fbe9f1',f:'#a8437a'}];
  function subj(id){for(var i=0;i<SUBS.length;i++)if(SUBS[i].id===id)return SUBS[i];return null;}
  var openId='',curDay='today',curSubj='';
  var tab=$('tabTasks'); if(!tab)return;
  var olds=tab.querySelectorAll('section'); for(var oi=0;oi<olds.length;oi++)olds[oi].style.display='none';
  var wrap=document.createElement('div'); wrap.id='tkWrap'; tab.appendChild(wrap);
  function dayLabel(d){
    if(!d)return 'من غير يوم';
    if(d==='today')return 'النهاردة';
    if(d==='tomorrow')return 'بكرة';
    if(d==='week')return 'الأسبوع الجاي';
    var dt=new Date(d+'T12:00:00'); if(isNaN(dt.getTime()))return 'من غير يوم';
    try{return dt.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});}catch(e){return d;}
  }
  function durTxt(t){var m=t.dur||t.mins||0;return m?AR(m)+' دقيقة':'';}
  function rowHTML(t){
    var s=subj(t.subj);
    var letter=s?s.l:(t.t?String(t.t).trim().charAt(0):'•');
    var bg=s?s.c:'#eef0f3',fg=s?s.f:'#6b6470';
    var isOpen=(t.id===openId);
    var h='<div class="tkItem'+(isOpen?' open':'')+(t.done?' done':'')+'" data-id="'+esc(t.id)+'">';
    h+='<div class="tkRow">';
    h+='<span class="tkSub" style="background:'+bg+';color:'+fg+'">'+esc(letter)+'</span>';
    h+='<span class="tkTxt"><b data-gk>'+esc(t.t)+'</b>'+(durTxt(t)?'<small>'+esc(durTxt(t))+'</small>':'')+'</span>';
    if(t.done)h+='<button class="tkChk" data-a="undone" aria-label="رجّعيها">✓</button>';
    else h+='<button class="tkPlay" data-a="play" aria-label="شغّلي التايمر"><span class="ic sm" data-ic="play"></span></button>';
    h+='</div>';
    if(isOpen){
      h+='<div class="tkActs"><button class="tkGo" data-a="play">شغّلي التايمر</button><button class="tkDone" data-a="done">خلصتها ✓</button></div>';
      h+='<div class="tkMini"><button data-a="cal" aria-label="ضيفيها في التقويم"><span class="ic sm" data-ic="calendar"></span></button><button data-a="del" aria-label="امسحي المهمة"><span class="ic sm" data-ic="trash"></span></button></div>';
    }
    h+='</div>';
    return h;
  }
  function formHTML(){
    var days=[['today','النهاردة'],['tomorrow','بكرة'],['week','الأسبوع الجاي'],['date','تاريخ']];
    var h='<div id="tkForm" class="tkForm" style="display:none">';
    h+='<input id="tkName" class="field" type="text" maxlength="80" placeholder="اسم المهمة، مثل: مراجعة الباب التاني">';
    h+='<div class="tkLine"><label>المدة (دقيقة)</label><input id="tkDur" type="number" min="5" max="600" step="5" value="30"></div>';
    h+='<div class="tkLbl">اليوم</div><div class="tkChips" id="tkDays">'+days.map(function(d){return '<button data-d="'+d[0]+'"'+(d[0]===curDay?' class="on"':'')+'>'+d[1]+'</button>';}).join('')+'</div>';
    h+='<input id="tkDate" type="date" style="'+(curDay==='date'?'':'display:none')+'">';
    h+='<div class="tkLbl">المادة (اختياري)</div><div class="tkChips" id="tkSubs">'+SUBS.map(function(s){return '<button data-s="'+s.id+'"'+(s.id===curSubj?' class="on"':'')+'>'+s.l+'</button>';}).join('')+'</div>';
    h+='<div class="tkFormBtns"><button id="tkSave" class="tkSave">ضيفي المهمة</button><button id="tkCancel" class="tkCancel">إلغاء</button></div>';
    h+='</div>';
    return h;
  }
  function drawerLabel(){
    var db=document.querySelector('#drawer [data-go=tasks]');
    if(!db)return;
    var txt=(typeof userName!=='undefined'&&userName)?('مهامك يا '+userName):'مهامك';
    for(var k=db.childNodes.length-1;k>=0;k--){var c=db.childNodes[k];if(c.nodeType===3)db.removeChild(c);}
    db.appendChild(document.createTextNode(txt));
  }
  function renderTasksNew(){
    var ch=false;
    (tasks||[]).forEach(function(t){if(!t.id){t.id='t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);ch=true;}});
    if(ch)store('session-tasks.v1',tasks);
    var total=tasks.length,done=tasks.filter(function(t){return t.done;}).length;
    var pct=total?Math.round(done*100/total):0;
    var order=['today','tomorrow','week'];
    var groups={},gAll={};
    tasks.forEach(function(t){var d=t.day||'';var g=gAll[d]||(gAll[d]={tot:0,done:0});g.tot++;if(t.done)g.done++;if(t.done)return;(groups[d]=groups[d]||[]).push(t);});
    var keys=Object.keys(groups).sort(function(a,b){
      var ia=order.indexOf(a),ib=order.indexOf(b);
      if(ia<0)ia=99;if(ib<0)ib=99;
      if(ia!==ib)return ia-ib;
      if(a&&b)return a<b?-1:(a>b?1:0);
      return 0;
    });
    var nm=(typeof userName!=='undefined'&&userName)?('مهامك يا '+userName):'مهامك';
    var h='<h2 class="tkH"><span class="ic md" data-ic="tasks"></span> '+esc(nm)+'</h2>';
    h+='<div class="tkProg"><div class="tkProgHead"><b>'+AR(done)+' من '+AR(total)+' خلصت</b><span>٪'+AR(pct)+'</span></div><div class="tkBar"><i style="width:'+pct+'%"></i></div></div>';
    keys.forEach(function(k){
      var arr=groups[k];if(!arr.length)return;
      var ga=gAll[k]||{tot:arr.length,done:0};
      h+='<div class="tkG"><span>'+dayLabel(k)+'</span><span>'+AR(ga.done)+' من '+AR(ga.tot)+'</span></div>';
      arr.forEach(function(t){h+=rowHTML(t);});
    });
    var dl=tasks.filter(function(t){return t.done;});
    if(dl.length){h+='<div class="tkDiv"><span>خلصت</span></div>';dl.forEach(function(t){h+=rowHTML(t);});}
    if(!total)h+='<p class="cap" style="text-align:center;margin:20px 0">لسه مفيش مهام. ضيفي أول مهمة.</p>';
    h+='<button id="tkAdd" class="tkAdd">+ ضيفي مهمة</button>';
    h+=formHTML();
    var _f0=$('tkForm'),_n0=$('tkName');
    var _wasOpen=!!(_f0&&_f0.style.display!=='none');
    var _prevVal=_n0?_n0.value:'';
    var _hadFocus=!!(_n0&&document.activeElement===_n0);
    var _sel0=null;try{_sel0=_n0?[_n0.selectionStart,_n0.selectionEnd]:null;}catch(e){}
    wrap.innerHTML=h;
    bind();
    if(_wasOpen){var _f1=$('tkForm'),_n1=$('tkName');if(_f1)_f1.style.display='block';
      if(_n1){_n1.value=_prevVal;if(_hadFocus){try{_n1.focus();if(_sel0)_n1.setSelectionRange(_sel0[0],_sel0[1]);}catch(e){}}}}
    drawerLabel();
  }
  function findTask(id){for(var i=0;i<tasks.length;i++)if(tasks[i].id===id)return tasks[i];return null;}
  function saveTask(){
    var n=$('tkName'),d=$('tkDur');
    var name=n.value.trim();if(!name){n.focus();return;}
    var dur=parseInt(d.value,10);if(isNaN(dur)||dur<0)dur=0;if(dur>600)dur=600;
    var day=curDay;
    if(day==='date'){var dv=$('tkDate').value;if(!dv){$('tkDate').focus();return;}day=dv;}
    tasks.push({id:'t'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:name,done:false,day:day,dur:dur,subj:curSubj,mins:0});
    store('session-tasks.v1',tasks);
    curSubj='';
    try{if(typeof render==='function')render();}catch(e){}
    try{renderTasksNew();}catch(e){}
    try{var _f=$('tkForm');if(_f)_f.style.display='none';}catch(e){}
    try{if(typeof barRender==='function')barRender();}catch(e){}
  }
  function bind(){
    var add=$('tkAdd');if(add)add.onclick=function(){var f=$('tkForm');f.style.display=(f.style.display==='none'?'block':'none');if(f.style.display==='block'){var n=$('tkName');if(n)setTimeout(function(){n.focus();},60);}};
    var f=$('tkForm');
    if(f){
      $('tkDays').onclick=function(e){var b=e.target.closest('button');if(!b)return;curDay=b.getAttribute('data-d');var c=this.children;for(var i=0;i<c.length;i++)c[i].classList.toggle('on',c[i]===b);$('tkDate').style.display=curDay==='date'?'block':'none';};
      $('tkSubs').onclick=function(e){var b=e.target.closest('button');if(!b)return;var v=b.getAttribute('data-s');curSubj=(curSubj===v)?'':v;var c=this.children;for(var i=0;i<c.length;i++)c[i].classList.toggle('on',c[i].getAttribute('data-s')===curSubj);};
      $('tkCancel').onclick=function(){renderTasksNew();};
      $('tkSave').onclick=saveTask;
      $('tkName').addEventListener('keydown',function(e){if(e.key==='Enter')saveTask();});
    }
  }
  wrap.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('#tkForm'))return;
    var item=e.target.closest('.tkItem');if(!item)return;
    var t=findTask(item.getAttribute('data-id'));if(!t)return;
    var b=e.target.closest('button');
    if(!b){openId=(openId===t.id)?'':t.id;renderTasksNew();return;}
    var a=b.getAttribute('data-a');
    if(a==='play'){if(window.openTask)window.openTask(t.id);return;}
    if(a==='done'){if(window.__completeTask)window.__completeTask(t);else{t.done=true;store('session-tasks.v1',tasks);render();}return;}
    if(a==='undone'){t.done=false;store('session-tasks.v1',tasks);render();return;}
    if(a==='cal'){if(window.openSheet)window.openSheet(t);return;}
    if(a==='del'){if(confirm('تحذفي المهمة دي؟')){var i=tasks.indexOf(t);if(i>=0)tasks.splice(i,1);store('session-tasks.v1',tasks);render();}return;}
  });
  window.renderTasks=renderTasksNew;
  if(typeof render==='function')render();else renderTasksNew();
})();
