/* 23-error-notebook — مستخرج من index_v372.html سطر 6121. وظايف: addDrawer, addSheet, again, ar, attachPill, baseSubs, boot, brLabel, closeNote, closeSheet, curSubj, curTime, curVid, dLab … */
/* ===== كراسة الأخطاء (نسخة التجربة) ===== */
(function(){
  var K='mk.v1';
  var SUBJ={ar:{n:'عربي',c:'ع'},en:{n:'إنجليزي',c:'E'},ch:{n:'كيمياء',c:'ك'},ph:{n:'فيزياء',c:'ف'},bio:{n:'أحياء',c:'أ'},gy:{n:'جيولوجيا',c:'جي'},math:{n:'رياضة',c:'ر'},hi:{n:'تاريخ',c:'ت'},ge:{n:'جغرافيا',c:'ج'},st:{n:'إحصاء',c:'ح'}};
  var SETS={'sci.bio':['ar','en','ch','ph','bio','gy'],'sci.math':['ar','en','ch','ph','math'],'lit.bio':['ar','en','hi','ge','st']};
  var ARD=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  var MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function ar(n){return String(n).replace(/[0-9]/g,function(d){return ARD[+d];});}
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function dLab(iso){if(!iso)return '';var p=String(iso).split('-');if(p.length<3)return esc(iso);var m=+p[1];return ar(+p[2])+' '+(MON[m-1]||'');}
  function uid(){return 'm'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
  function g(id){return document.getElementById(id);}

  function load(){
    var o=null;
    try{o=JSON.parse(localStorage.getItem(K)||'{}');}catch(e){o=null;}
    if(!o||typeof o!=='object')o={};
    if(!Array.isArray(o.items))o.items=[];
    o.items=o.items.filter(function(x){return x&&typeof x==='object'&&SUBJ[x.subj];});
    if(o.br!=='sci'&&o.br!=='lit')o.br='sci';
    if(o.st!=='bio'&&o.st!=='math')o.st='bio';
    return o;
  }
  function save(){try{localStorage.setItem(K,JSON.stringify(M));}catch(e){}}

  var M=load();
  var view='home', filt='all', rsubj='all';

  function baseSubs(){var k=M.br+'.'+(M.br==='sci'?M.st:'bio');return (SETS[k]||SETS['sci.bio']).slice();}
  function subs(){var s=baseSubs();M.items.forEach(function(it){if(s.indexOf(it.subj)<0)s.push(it.subj);});return s;}
  function itemsOf(sub){return M.items.filter(function(it){return !sub||it.subj===sub;});}
  function openOf(sub){return itemsOf(sub).filter(function(i){return !i.done;}).length;}
  function tot(){return M.items.length;}
  function doneN(){return M.items.filter(function(i){return i.done;}).length;}
  function brLabel(){return M.br==='sci'?(M.st==='bio'?'علمي علوم':'علمي رياضة'):'أدبي';}
  function curSubj(){if(!SUBJ[M.subj])M.subj=subs()[0];if(subs().indexOf(M.subj)<0)M.subj=subs()[0];return M.subj;}

  /* ---------- الشاشات ---------- */
  function head(title,sub,back,extra){
    return '<div class="mkHead">'+
      (back?'<button class="mkBack" data-mk="back" aria-label="رجوع">›</button>':'<span style="width:46px"></span>')+
      '<div class="mkHT"><div class="mkTitle">'+title+'</div>'+(sub?'<div class="mkSub">'+sub+'</div>':'')+'</div>'+
      (extra?extra:'<span style="width:46px"></span>')+'</div>';
  }

  function vHome(){
    var h='';
    h+=head('كراسة الأخطاء','اختاري شعبتك الأول، وبعدها المادة',true);
    h+='<div class="mkLbl">١ · الشعبة</div>';
    h+='<div class="mkSeg"><button data-mk="br" data-v="sci" class="'+(M.br==='sci'?'sel':'')+'">علمي</button><button data-mk="br" data-v="lit" class="'+(M.br==='lit'?'sel':'')+'">أدبي</button></div>';
    if(M.br==='sci'){
      h+='<div class="mkLbl">٢ · نوع العلمي (علوم ولا رياضة؟)</div>';
      h+='<div class="mkOpts">'+
        '<button class="mkOpt'+(M.st==='math'?' sel':'')+'" data-mk="st" data-v="math">'+(M.st==='math'?'<span class="mkTik">✓</span>':'')+'<b>علمي رياضة</b><span>رياضة</span></button>'+
        '<button class="mkOpt'+(M.st==='bio'?' sel':'')+'" data-mk="st" data-v="bio">'+(M.st==='bio'?'<span class="mkTik">✓</span>':'')+'<b>علمي علوم</b><span>أحياء</span></button>'+
      '</div>';
    }
    h+='<div class="mkLbl">'+(M.br==='sci'?'٣':'٢')+' · المادة</div>';
    var list=baseSubs(),sel=curSubj();
    h+='<div class="mkGrid">';
    list.forEach(function(k,ix){
      var full=(list.length%2===1&&ix===list.length-1);
      h+='<button class="mkS'+(full?' full':'')+(k===sel?' sel':'')+'" data-mk="subj" data-v="'+k+'"><span class="mkSn">'+SUBJ[k].n+'</span><span class="mkSc">'+ar(openOf(k))+'</span></button>';
    });
    h+='</div>';
    h+='<div class="mkStats">'+
      '<div class="mkStat"><b>'+ar(tot())+'</b><span>إجمالي الأخطاء</span></div>'+
      '<div class="mkStat"><b style="color:#1f7a6d">'+ar(doneN())+'</b><span>اتظبطت</span></div>'+
      '<div class="mkStat"><b style="color:#a3452f">'+ar(tot()-doneN())+'</b><span>لسه</span></div>'+
    '</div>';
    h+='<div class="mkNote">الشعبة بتتحفظ مرة واحدة وبتفضل زي ما هي، وتقدري تغيّريها في أي وقت من هنا. الرقم اللي جنب المادة هو عدد الأخطاء اللي لسه محتاجة مراجعة، والجيولوجيا بتتسجّل جوه أحياء (آخر فصل)، مش مادة لوحدها.</div>';
    h+='<button class="mkCh" data-mk="review" style="width:100%;margin-top:14px;padding:14px">المراجعة قبل الامتحان ›</button>';
    var s=sel;
    h+='<div class="mkBar"><div class="mkBi"><b>'+ar(tot())+' غلطة</b><span>'+ar(list.length)+' مواد</span></div>'+
      '<button class="mkGo" data-mk="open">افتحي '+SUBJ[s].n+' • '+ar(openOf(s))+'</button></div>';
    return h;
  }

  function vSubj(){
    var s=curSubj(),all=itemsOf(s),o=openOf(s),d=all.length-o;
    var h='';
    h+=head(SUBJ[s].n,ar(all.length)+' غلطة محفوظة',true,'<span class="mkTag">'+brLabel()+'</span>');
    h+='<div class="mkChips">'+
      '<button class="mkCh'+(filt==='all'?' sel':'')+'" data-mk="filt" data-v="all">الكل '+ar(all.length)+'</button>'+
      '<button class="mkCh'+(filt==='open'?' sel':'')+'" data-mk="filt" data-v="open">لسه '+ar(o)+'</button>'+
      '<button class="mkCh'+(filt==='done'?' sel':'')+'" data-mk="filt" data-v="done">اتظبطت '+ar(d)+'</button>'+
    '</div>';
    var list=all.filter(function(it){return filt==='all'||(filt==='open'?!it.done:!!it.done);});
    list.sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''));});
    if(!list.length){
      h+='<div class="mkEmpty">لسه مفيش أخطاء هنا.<br>ضيفي أول غلطة من تحت، أو سجّليها وإنتي بتتفرجي على محاضرة من «خلّص بدري».</div>';
    }
    list.forEach(function(it){
      var meta=(it.chap?esc(it.chap):'من غير فصل')+(it.lec?' · '+esc(it.lec):'');
      h+='<div class="mkItem"><div class="mkMeta"><span data-gk>'+meta+'</span><span>'+dLab(it.date)+'</span></div>'+
        '<div class="mkQ" data-gk>'+esc(it.q||'')+'</div>'+
        (it.wrong?'<div class="mkBox wrong" data-gk><b>غلطتي:</b> '+esc(it.wrong)+'</div>':'')+
        (it.right?'<div class="mkBox right" data-gk><b>الصح:</b> '+esc(it.right)+'</div>':'')+
        (it.done?'<div class="mkDone">✓ اتظبطت</div>':'<div style="margin-top:10px;display:flex;gap:8px"><button class="mkCh" data-mk="mark" data-v="'+it.id+'" data-d="1">✓ اتظبطت</button><button class="mkCh" data-mk="del" data-v="'+it.id+'">مسح</button></div>')+
      '</div>';
    });
    h+='<div class="mkBar"><button class="mkGo" data-mk="add">+ ضيفي غلطة</button></div>';
    return h;
  }

  function reviewList(){
    var l=M.items.filter(function(it){return rsubj==='all'||it.subj===rsubj;});
    return l;
  }
  function vReview(){
    var all=reviewList();
    var dn=all.filter(function(i){return i.done;}).length, tt=all.length;
    var pend=all.filter(function(i){return !i.done;});
    var pct=tt?Math.round(dn*100/tt):0;
    var h='';
    h+=head('المراجعة قبل الامتحان','راجعي أخطاءك واحدة واحدة',true);
    h+='<div class="mkProg"><div class="mkProgTop"><span>'+ar(dn)+' من '+ar(tt)+' غلطة اتظبطت</span><b>'+pct+'%</b></div>'+
      '<div class="mkTrack"><div class="mkFill" style="width:'+pct+'%"></div></div>'+
      '<div class="mkProgBot"><span>اتظبطت '+ar(dn)+'</span><span>لسه '+ar(tt-dn)+'</span></div></div>';
    var chips='<button class="mkCh'+(rsubj==='all'?' sel':'')+'" data-mk="rfilt" data-v="all">كل المواد</button>';
    subs().forEach(function(k){var n=itemsOf(k).filter(function(i){return !i.done;}).length;if(n||itemsOf(k).length)chips+='<button class="mkCh'+(rsubj===k?' sel':'')+'" data-mk="rfilt" data-v="'+k+'">'+SUBJ[k].n+' '+ar(n)+'</button>';});
    h+='<div class="mkChips">'+chips+'</div>';
    if(!pend.length){
      h+='<div class="mkEmpty">خلصتي كل حاجة هنا 🎉<br>مفيش أخطاء مستنية مراجعة في '+esc(rsubj==='all'?'كل المواد':SUBJ[rsubj].n)+'.</div>';
    }else{
      var it=pend[0],ix=all.filter(function(i){return !i.done;}).findIndex(function(i){return i.id===it.id;});
      h+='<div class="mkRCard"><div class="mkRTop"><span>'+SUBJ[it.subj].n+(it.chap?' · '+esc(it.chap):'')+(it.lec?' · '+esc(it.lec):'')+'</span><i>سؤال '+ar(ix+1)+' من '+ar(pend.length)+'</i></div>'+
        '<div class="mkQ" data-gk>'+esc(it.q||'')+'</div>'+
        (it.wrong?'<div class="mkBox wrong" data-gk><b>غلطتي القديمة:</b> '+esc(it.wrong)+'</div>':'')+
        (it.right?'<div class="mkBox right" data-gk><b>الصح:</b> '+esc(it.right)+'</div>':'')+
        '<div class="mkRBtns"><button class="ok" data-mk="mark" data-v="'+it.id+'" data-d="1">✓ اتظبطت</button><button data-mk="mark" data-v="'+it.id+'" data-d="0">لسه محتاجة مراجعة</button></div>'+
      '</div>';
      h+='<p class="cap" style="text-align:center;margin:12px 2px 0">الغلطة اللي بتتعلّمي عليها ✓ بتخرج من المراجعة، واللي بتسيبيها بترجعلك تاني بكره.</p>';
    }
    var rest=all.filter(function(i){return !i.done&&(!pend.length||i.id!==pend[0].id);});
    if(rest.length){
      h+='<div class="mkAfter"><div class="mkLbl" style="margin-top:4px">بعدها في القايمة</div>';
      var bysub={};rest.forEach(function(i){var k=i.subj+(i.chap?'|'+i.chap:'');bysub[k]=(bysub[k]||{subj:i.subj,chap:i.chap,n:0});bysub[k].n++;});
      Object.keys(bysub).slice(0,6).forEach(function(k){var v=bysub[k];
        h+='<div class="mkAfterRow"><span class="dot"></span><b>'+SUBJ[v.subj].n+'</b> — '+esc(v.chap||'من غير فصل')+'<span>'+ar(v.n)+' غلطة</span></div>';});
      h+='</div>';
    }
    return h;
  }

  function render(){
    var R=g('mkRoot'); if(!R)return;
    if(view==='subj')curSubj();
    var h=view==='subj'?vSubj():(view==='review'?vReview():vHome());
    R.innerHTML=h;
    if(view==='subj'){M.subj=curSubj();save();}
  }
  window.mkRender=render;

  /* ---------- شيت الإضافة ---------- */
  function addSheet(){
    if(g('mkSheet'))return;
    var s=curSubj();
    var d=document.createElement('div');d.className='mkShade';d.id='mkSheet';
    d.innerHTML='<div class="mkSheet"><div class="mkGrip"></div>'+
      '<div class="mkShHead"><b>ضيفي غلطة</b><span>'+SUBJ[s].n+' • '+brLabel()+'</span></div>'+
      '<div style="display:flex;gap:10px">'+
        '<div style="flex:1"><div class="mkFl">التاريخ</div><input class="mkIn" type="date" id="mkD" value="'+today()+'"></div>'+
        '<div style="flex:1"><div class="mkFl">المحاضرة أو الفصل</div><input class="mkIn" id="mkC" placeholder="مثال: الاتزان"></div>'+
      '</div>'+
      '<div class="mkFl">السؤال</div><textarea class="mkIn" id="mkQ" placeholder="اكتبي السؤال زي ما جه"></textarea>'+
      '<div class="mkFl">غلطتي</div><textarea class="mkIn" id="mkW" placeholder="إنتي قلتِ إيه"></textarea>'+
      '<div class="mkFl">الصح</div><textarea class="mkIn" id="mkR2" placeholder="الإجابة الصح"></textarea>'+
      '<button class="mkSave" data-mk="save">احفظي الغلطة</button>'+
      '<button class="mkLater" data-mk="cancel">مش دلوقتي</button>'+
    '</div>';
    document.body.appendChild(d);
    d.addEventListener('click',function(e){if(e.target===d)closeSheet();});
    setTimeout(function(){var t=g('mkQ');if(t)t.focus();},120);
  }
  function closeSheet(){var d=g('mkSheet');if(d)d.parentNode.removeChild(d);}

  function saveFromSheet(){
    var q=(g('mkQ')||{}).value||'',w=(g('mkW')||{}).value||'',r=(g('mkR2')||{}).value||'',c=(g('mkC')||{}).value||'',d=(g('mkD')||{}).value||today();
    if(!q.trim()){var t=g('mkQ');if(t){t.style.borderColor='#d07a63';t.focus();}return;}
    M.items.push({id:uid(),subj:curSubj(),chap:c.trim(),lec:'',q:q.trim(),wrong:w.trim(),right:r.trim(),date:d,done:false,src:'manual'});
    save();closeSheet();render();toast('✓ اتحفظت في كراسة الأخطاء');
  }

  function toast(msg){
    var t=document.createElement('div');t.className='mkToast';t.textContent=msg;
    document.body.appendChild(t);setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t);},2200);
  }

  /* ---------- زرار الملاحظة في مشغل خلّص بدري ---------- */
  function hmPlan(){try{var o=JSON.parse(localStorage.getItem('himma-plan.v1')||'{}');return (o&&typeof o==='object')?o:{};}catch(e){return {};}}
  function hmSubjObj(){
    var p=hmPlan(),hs=window.HIMMA_SUBJECTS||[];
    for(var i=0;i<hs.length;i++)if(hs[i].id===p.s)return hs[i];
    return null;
  }
  function himSubj(){
    var p=hmPlan(),s=p.s||'';
    if(SUBJ[s])return s;
    var o=hmSubjObj(),n=o?(o.n||''):'';
    for(var k in SUBJ){if(SUBJ[k].n===n)return k;}
    if(/كيم|chem/i.test(n))return 'ch';
    if(/فيز|phys/i.test(n))return 'ph';
    if(/أحياء|احياء|bio/i.test(n))return 'bio';
    if(/رياض|math/i.test(n))return 'math';
    if(/عرب/i.test(n))return 'ar';
    if(/انجل|إنجل|engl/i.test(n))return 'en';
    return 'ch';
  }
  function himChap(){
    var p=hmPlan(),o=hmSubjObj();
    try{
      if(o&&o.teachers){for(var i=0;i<o.teachers.length;i++){var t=o.teachers[i];
        if(t.id===p.t&&t.chapters&&t.chapters[p.c])return t.chapters[p.c].n||'';}}
    }catch(e){}
    return '';
  }
  function curVid(){
    try{var d=hmPlayer.getVideoData();return (d&&d.video_id)||'';}catch(e){}
    return '';
  }
  function curTime(){
    try{
      var p=(typeof hmPlayer!=='undefined'&&hmPlayer)?hmPlayer:null;
      if(!p||typeof p.getCurrentTime!=='function')return null;
      var t=p.getCurrentTime();
      if(typeof t!=='number'||!isFinite(t)||t<=0)return null;
      return t;
    }catch(e){}
    return null;
  }
  function mmss(sec){var s=Math.max(0,Math.floor(sec||0));var m=Math.floor(s/60);var r=s%60;return ar(m)+':'+ar(String(r).padStart(2,'0'));}

  function noteCount(vid){
    if(!vid)return 0;
    return M.items.filter(function(i){return i.vid===vid&&i.src==='note';}).length;
  }
  function updPill(ov){
    var p=ov&&ov.querySelector('#mkNotePill');if(!p)return;
    var c=p.querySelector('.mkNcnt');var n=noteCount(curVid());
    if(c){c.textContent=ar(n);c.className='mkNcnt'+(n?' on':'');}
  }
  function attachPill(ov){
    var wrap=ov.querySelector('.hmpwrap');
    if(!wrap||ov.querySelector('#mkNotePill'))return;
    var b=document.createElement('button');b.id='mkNotePill';b.className='mkNotePill';b.type='button';
    b.innerHTML='<span>✎</span><span>ملاحظة</span><span class="mkNcnt"></span>';
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();noteSheet(ov);});
    wrap.appendChild(b);
    updPill(ov);
    setTimeout(function(){updPill(ov);},1500);
  }

  function noteSheet(ov){
    if(g('mkNoteSheet'))return;
    var titleEl=ov.querySelector('.hmph b');
    var title=titleEl?titleEl.textContent.trim():'';
    var chap=himChap();
    var tsec=curTime();
    var at=tsec?mmss(tsec):'';
    var vid=curVid();
    var d=document.createElement('div');d.className='mkShade';d.id='mkNoteSheet';
    d.innerHTML='<div class="mkSheet"><div class="mkGrip"></div>'+
      '<div class="mkShHead"><b>ملاحظة</b><span>'+SUBJ[himSubj()].n+' • '+esc(chap||title)+'</span></div>'+
      '<div class="mkNoteHead"><span>⏱</span><span>'+(chap?esc(chap)+' — ':'')+esc(title)+(at?' • الدقيقة '+at:'')+'</span></div>'+
      '<textarea class="mkIn" id="mkNoteTxt" style="min-height:110px" placeholder="اكتبي اللي مش فاهماه أو عايزة ترجعيله"></textarea>'+
      '<button class="mkSave" data-mk="notesave">تم</button>'+
      '<p class="cap" style="text-align:center;margin-top:10px">الفيديو بيكمل شغل عادي، والشيت بيتقفل لوحده.</p>'+
    '</div>';
    document.body.appendChild(d);
    d.addEventListener('click',function(e){if(e.target===d)closeNote();});
    d.__vid=vid;d.__title=title;d.__chap=chap;d.__min=tsec?Math.floor(tsec):null;
    setTimeout(function(){var t=g('mkNoteTxt');if(t)t.focus();},120);
  }
  function closeNote(){var d=g('mkNoteSheet');if(d)d.parentNode.removeChild(d);}
  function saveNote(){
    var sh=g('mkNoteSheet');if(!sh)return;
    var txt=(g('mkNoteTxt')||{}).value||'';
    if(!txt.trim()){(g('mkNoteTxt')||{}).focus();return;}
    M.items.push({id:uid(),subj:himSubj(),chap:sh.__chap||'',lec:sh.__title||'',q:txt.trim(),wrong:'',right:'',date:today(),done:false,src:'note',vid:sh.__vid||'',min:(sh.__min==null?null:sh.__min)});
    save();closeNote();
    var ov=g('hmOvl');if(ov)updPill(ov);
    toast('✓ اتحفظت في كراسة الأخطاء');
    if(view==='subj'||view==='review')render();
  }
  window.MKADD=function(o){
    if(!o||!String(o.txt||'').trim())return false;
    try{
      M.items.push({id:uid(),subj:o.subj||himSubj(),chap:o.chap||'',lec:o.lec||'',q:String(o.txt).trim(),wrong:'',right:'',date:today(),done:false,src:'note',vid:o.vid||'',min:(o.min==null?null:o.min)});
      save();
      if(view==='subj'||view==='review')render();
      return true;
    }catch(e){return false;}
  };

  /* ---------- أحداث ---------- */
  document.addEventListener('click',function(e){
    var t=e.target;
    if(!t||!t.closest)return;
    var b=t.closest('[data-mk]');if(!b)return;
    var a=b.getAttribute('data-mk'),v=b.getAttribute('data-v');
    if(a==='br'){M.br=v;if(v==='lit')M.st='bio';M.subj=null;save();render();}
    else if(a==='st'){M.st=v;M.subj=null;save();render();}
    else if(a==='subj'){M.subj=v;save();view='subj';filt='all';render();window.scrollTo(0,0);}
    else if(a==='open'){view='subj';filt='all';render();window.scrollTo(0,0);}
    else if(a==='back'){if(view==='home'){try{showTab('timer');}catch(err){}}else{view='home';render();window.scrollTo(0,0);}}
    else if(a==='review'){view='review';rsubj='all';render();window.scrollTo(0,0);}
    else if(a==='filt'){filt=v;render();}
    else if(a==='rfilt'){rsubj=v;render();}
    else if(a==='add'){addSheet();}
    else if(a==='cancel'){closeSheet();}
    else if(a==='save'){saveFromSheet();}
    else if(a==='notesave'){saveNote();}
    else if(a==='mark'){
      var it=M.items.filter(function(x){return x.id===v;})[0];
      if(it){it.done=(b.getAttribute('data-d')==='1');it.lm=Date.now();save();render();}
    }
    else if(a==='del'){
      M.items=M.items.filter(function(x){return x.id!==v;});save();render();
    }
  },true);

  /* ---------- الركن في القائمة ---------- */
  function addDrawer(){
    var dr=g('drawer');if(!dr)return false;
    if(dr.querySelector('[data-go=mk]'))return true;
    var anchor=dr.querySelector('[data-go=exam]')||dr.querySelector('[data-go=himma]');
    if(!anchor)return false;
    var b=document.createElement('button');b.className='dritem';b.setAttribute('data-go','mk');
    b.innerHTML='<span class="dri" data-ic="mistakes"></span>كراسة الأخطاء<span class="mkNew" style="margin-right:auto;background:#e8f4f0;color:#1f7a6d;border-radius:999px;padding:3px 8px;font-size:10.5px;font-weight:800">جديد</span>';
    anchor.parentNode.insertBefore(b,anchor.nextSibling);
    return true;
  }
  function hookShowTab(){
    if(window.__mkHooked)return;
    var _s=window.showTab;
    if(typeof _s!=='function')return;
    window.showTab=function(t){
      _s(t);
      var el=g('tabMk');if(el)el.style.display=(t==='mk')?'block':'none';
      if(t==='mk'){try{render();}catch(e){}window.scrollTo(0,0);}
      try{var di=document.querySelectorAll('.dritem');for(var k=0;k<di.length;k++)di[k].classList.toggle('sel',di[k].getAttribute('data-go')===t);}catch(e){}
    };
    window.__mkHooked=1;
  }
  function section(){
    if(g('tabMk'))return;
    var s=document.createElement('div');s.id='tabMk';s.style.display='none';
    s.innerHTML='<h1 style="display:none">كراسة الأخطاء</h1><div id="mkRoot"></div>';
    var main=document.querySelector('main')||document.body;
    main.appendChild(s);
  }

  function boot(){
    section();
    var tries=0;
    (function again(){
      var ok=addDrawer();hookShowTab();
      if((!ok||!window.__mkHooked)&&tries++<25)setTimeout(again,200);
    })();
    try{render();}catch(e){}
    // زرار الملاحظة جوه مشغل خلّص بدري
    try{
      var mo=new MutationObserver(function(){
        var ov=g('hmOvl');
        if(ov)attachPill(ov);
      });
      mo.observe(document.body,{childList:true,subtree:true});
      var ov0=g('hmOvl');if(ov0)attachPill(ov0);
    }catch(e){}
    window.__mkNote=function(){var ov=g('hmOvl');if(ov)noteSheet(ov);};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
  else boot();
})();
