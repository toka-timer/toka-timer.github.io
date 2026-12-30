/* 18-prayer-times — مستخرج من index_v372.html سطر 5425. وظايف: adDuaLoad, adEnded, adLoad, adOn, adPlay, adSay, adStop, adTick, angleTime, asrTime, calc, darccos, darccot, darcsin … */
/* ================= مواقيت الصلاة (حساب على الجهاز) ================= */
(function(){
  var $i=function(id){return document.getElementById(id);};
  var KEY='prayer-times.v1';

  /* المحافظات: إحداثيات عاصمة/أكبر مدينة في كل محافظة */
  var GOVS=[
    ['assiut','أسيوط',27.1809,31.1837],
    ['cairo','القاهرة',30.0444,31.2357],
    ['giza','الجيزة',30.0131,31.2089],
    ['alex','الإسكندرية',31.2001,29.9187],
    ['qalyubia','القليوبية',30.4667,31.1833],
    ['sharqia','الشرقية',30.5877,31.5020],
    ['dakahlia','الدقهلية',31.0409,31.3785],
    ['beheira','البحيرة',31.0341,30.4682],
    ['monufia','المنوفية',30.5556,31.0090],
    ['gharbia','الغربية',30.7865,31.0004],
    ['kafrelsheikh','كفر الشيخ',31.1107,30.9388],
    ['damietta','دمياط',31.4165,31.8133],
    ['portsaid','بورسعيد',31.2653,32.3019],
    ['ismailia','الإسماعيلية',30.5965,32.2715],
    ['suez','السويس',29.9668,32.5498],
    ['northsinai','شمال سيناء',31.1316,33.7984],
    ['southsinai','جنوب سيناء',28.2414,33.6222],
    ['benisuef','بني سويف',29.0661,31.0994],
    ['fayoum','الفيوم',29.3084,30.8428],
    ['minya','المنيا',28.0871,30.7618],
    ['sohag','سوهاج',26.5591,31.6957],
    ['qena','قنا',26.1551,32.7160],
    ['luxor','الأقصر',25.6872,32.6396],
    ['aswan','أسوان',24.0889,32.8998],
    ['redsea','البحر الأحمر',27.2579,33.8116],
    ['newvalley','الوادي الجديد',25.4390,30.5586],
    ['matrouh','مطروح',31.3543,27.2373]
  ];
  /* طرق الحساب: الاسم، زاوية الفجر، زاوية العشاء (أو دقايق بعد المغرب) */
  var METHODS=[
    ['eg','الهيئة المصرية للمساحة',19.5,17.5,0],
    ['mwl','رابطة العالم الإسلامي',18,17,0],
    ['umm','أم القرى (مكة)',18.5,0,90],
    ['karachi','جامعة كراتشي',18,18,0],
    ['isna','أمريكا الشمالية (ISNA)',15,15,0]
  ];

  /* ---------- الحساب ---------- */
  function dsin(d){ return Math.sin(d*Math.PI/180); }
  function dcos(d){ return Math.cos(d*Math.PI/180); }
  function dtan(d){ return Math.tan(d*Math.PI/180); }
  function darcsin(x){ return Math.asin(x)*180/Math.PI; }
  function darccos(x){ return Math.acos(x)*180/Math.PI; }
  function darctan2(y,x){ return Math.atan2(y,x)*180/Math.PI; }
  function darccot(x){ return Math.atan(1/x)*180/Math.PI; }
  function fixA(a){ a=a-360*Math.floor(a/360); return a<0?a+360:a; }
  function fixH(h){ h=h-24*Math.floor(h/24); return h<0?h+24:h; }
  function julian(y,m,d){
    if(m<=2){ y-=1; m+=12; }
    var A=Math.floor(y/100), B=2-A+Math.floor(A/4);
    return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5;
  }
  function sunPos(jd){
    var D=jd-2451545.0;
    var g=fixA(357.529+0.98560028*D);
    var q=fixA(280.459+0.98564736*D);
    var L=fixA(q+1.915*dsin(g)+0.020*dsin(2*g));
    var e=23.439-0.00000036*D;
    var RA=darctan2(dcos(e)*dsin(L),dcos(L))/15;
    return { decl: darcsin(dsin(e)*dsin(L)), eqt: q/15-fixH(RA) };
  }
  function midDay(jd,t){ t=t||0.5; return fixH(12-sunPos(jd+t).eqt); }
  function angleTime(jd,lat,angle,dir,t){
    t=t||0.5;
    var decl=sunPos(jd+t).decl;
    var noon=midDay(jd+t);
    var v=(-dsin(angle)-dsin(decl)*dsin(lat))/(dcos(decl)*dcos(lat));
    if(v>1) v=1; if(v<-1) v=-1;
    var h=darccos(v)/15;
    return noon+(dir==='ccw'?-h:h);
  }
  function asrTime(jd,lat,factor){
    var decl=sunPos(jd+0.5).decl;
    var angle=-darccot(factor+dtan(Math.abs(lat-decl)));
    return angleTime(jd,lat,angle,'cw',0.5);
  }
  function calc(g,opt,y,mo,d){
    var lat=g[2], lng=g[3];
    var jd=julian(y,mo,d)-lng/(15*24);
    var raw={};
    raw.fajr=angleTime(jd,lat,opt.fajr,'ccw');
    raw.sunrise=angleTime(jd,lat,0.833,'ccw');
    raw.dhuhr=midDay(jd);
    raw.asr=asrTime(jd,lat,opt.asr);
    raw.maghrib=angleTime(jd,lat,0.833,'cw');
    raw.isha=opt.ishaMin?raw.maghrib+opt.ishaMin/60:angleTime(jd,lat,opt.isha,'cw');
    var base=Date.UTC(y,mo-1,d), out={};
    for(var k in raw){ out[k]=new Date(base+Math.round((raw[k]-lng/15)*60)*60000); }
    return out;
  }

  /* ---------- العرض ---------- */
  function state(){
    var s=read(KEY,null);
    if(!s||typeof s!=='object') s={};
    return { g:s.g||'assiut', m:s.m||'eg', a:(s.a==='hanafi'?'hanafi':'shafi'), ad:(s.ad?1:0) };
  }
  function findRow(list,id){
    for(var i=0;i<list.length;i++){ if(list[i][0]===id) return list[i]; }
    return list[0];
  }
  function fmtT(dt){
    var h=dt.getHours(), mi=dt.getMinutes();
    var ap=h<12?'ص':'م';
    var h12=h%12; if(h12===0) h12=12;
    return '<bdi>'+(h12+':'+(mi<10?'0'+mi:''+mi))+'</bdi> '+ap;
  }
  function words(n,one,two,many,single){
    if(n===1) return one;
    if(n===2) return two;
    if(n>=3&&n<=10) return arNum(n)+' '+many;
    return arNum(n)+' '+single;
  }
  function remTxt(ms){
    var mins=Math.round(ms/60000);
    if(mins<=0) return 'الوقت دخل';
    var h=Math.floor(mins/60), m=mins%60;
    if(h===0) return 'باقي '+words(m,'دقيقة','دقيقتين','دقايق','دقيقة');
    if(m===0) return 'باقي '+words(h,'ساعة','ساعتين','ساعات','ساعة');
    return 'باقي '+words(h,'ساعة','ساعتين','ساعات','ساعة')+' و'+words(m,'دقيقة','دقيقتين','دقايق','دقيقة');
  }
  function render(){
    var st=state();
    var gov=findRow(GOVS,st.g), meth=findRow(METHODS,st.m);
    var opt={ fajr:meth[2], isha:meth[3], ishaMin:meth[4], asr:(st.a==='hanafi'?2:1) };
    var now=new Date();
    var t=calc(gov,opt,now.getFullYear(),now.getMonth()+1,now.getDate());
    var nd=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    var t2=calc(gov,opt,nd.getFullYear(),nd.getMonth()+1,nd.getDate());

    var rows=[
      ['fajr','الفجر',t.fajr,1],
      ['sunrise','الشروق',t.sunrise,0],
      ['dhuhr','الظهر',t.dhuhr,1],
      ['asr','العصر',t.asr,1],
      ['maghrib','المغرب',t.maghrib,1],
      ['isha','العشاء',t.isha,1]
    ];
    var next=null, k;
    for(k=0;k<rows.length;k++){
      if(rows[k][3] && rows[k][2].getTime()>now.getTime()){ next={key:rows[k][0],name:rows[k][1],ts:rows[k][2].getTime(),tm:false}; break; }
    }
    if(!next) next={key:'fajr',name:'الفجر',ts:t2.fajr.getTime(),tm:true};

    var html='';
    for(k=0;k<rows.length;k++){
      var r=rows[k];
      var cls='ptrow'+(r[3]?'':' ptSun')+((!next.tm&&r[0]===next.key)?' now':'');
      html+='<div class="'+cls+'"><span class="ptn">'+r[1]+'</span><span class="ptt">'+fmtT(r[2])+'</span></div>';
    }
    var listEl=$i('ptList'); if(listEl) listEl.innerHTML=html;

    var nowEl=$i('ptNow');
    if(nowEl){
      nowEl.innerHTML='<div class="ptnlab">الصلاة الجاية</div>'+
        '<div class="ptnname">'+(next.tm?'بكرة · ':'')+next.name+'</div>'+
        '<div class="ptntime">'+fmtT(new Date(next.ts))+'</div>'+
        '<div class="ptnrem">'+remTxt(next.ts-now.getTime())+'</div>';
    }
    var sg=$i('ptGov'), sm=$i('ptMethod');
    if(sg&&sg.value!==gov[0]) sg.value=gov[0];
    if(sm&&sm.value!==meth[0]) sm.value=meth[0];
    var chips=document.querySelectorAll('#ptAsr .chip');
    for(k=0;k<chips.length;k++) chips[k].classList.toggle('sel',chips[k].getAttribute('data-a')===st.a);
  }

  function fill(sel,list,cur){
    if(!sel) return;
    var h='';
    for(var i=0;i<list.length;i++) h+='<option value="'+list[i][0]+'">'+list[i][1]+'</option>';
    sel.innerHTML=h; sel.value=cur;
  }

  /* ---------- الأذان ---------- */
  var AD_SRC='adhan.m4a', AD_CACHE='adhan-audio-v1';
  var AD_DUA='dua.m4a', AD_DUA_CACHE='adhan-dua-v1';
  var adDuaUrl=null, adDuaBusy=false, adMode='adhan';
  var adEl=null, adUrl=null, adBusy=false, adLast=Date.now(), adFrom=0;

  function adOn(){ return !!state().ad; }
  function adSay(m){ var n=$i('adNote'); if(n) n.textContent=m; }

  function adLoad(){
    if(adUrl) return Promise.resolve(adUrl);
    if(adBusy) return Promise.resolve(null);
    adBusy=true;
    var p;
    if(typeof caches!=='undefined' && caches.open){
      p=caches.open(AD_CACHE).then(function(c){
        return c.match(AD_SRC).then(function(r){
          if(r) return r;
          return fetch(AD_SRC,{cache:'reload'}).then(function(res){
            if(!res || !res.ok) throw new Error('adhan fetch');
            try{ c.put(AD_SRC,res.clone()); }catch(e){}
            return res;
          });
        });
      }).then(function(r){ return r.blob(); });
    } else {
      p=fetch(AD_SRC).then(function(r){ return r.blob(); });
    }
    return p.then(function(b){ adUrl=URL.createObjectURL(b); adBusy=false; return adUrl; })
            .catch(function(){ adBusy=false; return null; });
  }

  
  function adDuaLoad(){
    if(adDuaUrl) return Promise.resolve(adDuaUrl);
    if(adDuaBusy) return Promise.resolve(null);
    adDuaBusy=true;
    var p;
    if(typeof caches!=='undefined' && caches.open){
      p=caches.open(AD_DUA_CACHE).then(function(c){
        return c.match(AD_DUA).then(function(r){
          if(r) return r;
          return fetch(AD_DUA,{cache:'reload'}).then(function(res){
            if(!res || !res.ok) throw new Error('dua fetch');
            try{ c.put(AD_DUA,res.clone()); }catch(e){}
            return res;
          });
        });
      }).then(function(r){ return r.blob(); });
    } else {
      p=fetch(AD_DUA).then(function(r){ return r.blob(); });
    }
    return p.then(function(b){ adDuaUrl=URL.createObjectURL(b); adDuaBusy=false; return adDuaUrl; })
            .catch(function(){ adDuaBusy=false; return null; });
  }

  /* الأذان خلص -> نشغّل الدعاء على نفس المشغّل، فزرار الوقف واحد للاتنين.
     الدعاء مابيشتغلش غير بعد أذان عدّى كامل: لو الملف ناقص، أو المتصفح منع
     التشغيل، أو الأذان وقف بدري، مفيش دعاء خالص. */
  function adEnded(){
    if(adMode!=='adhan'){ adStop(); return; }
    var played=(Date.now()-(adFrom||0))/1000;
    var real=(adEl && isFinite(adEl.duration) && adEl.duration>30) ? adEl.duration : 0;
    if(!real || played < Math.min(20, real*0.5)){
      adSay('الأذان وقف قبل ما يخلص، فمفيش دعاء. دوس «اسمع الأذان» لو عايزة تسمعه.');
      adStop(); return;
    }
    adMode='dua';
    adSay('الأذان خلص — الدعاء شغال دلوقتي.');
    adDuaLoad().then(function(u){
      if(!u || document.hidden){ adStop(); return; }
      try{
        adEl.src=u;
        var r=adEl.play();
        if(r && r.catch) r.catch(function(){ adStop(); });
      }catch(e){ adStop(); }
    });
  }

  function adStop(){
    adMode='adhan'; adFrom=0;
    if(adEl){ try{ adEl.pause(); adEl.currentTime=0; }catch(e){} }
    try{ ambDuck('adhan', false); }catch(e){}
    var b=$i('adPrev'); if(b) b.textContent='اسمع الأذان';
  }

  function adPlay(btn){
    adLoad().then(function(u){
      if(!u){
        if(btn) btn.textContent='مش قادر أنزّل الأذان';
        adSay('ملف الأذان مش متحمّل على الجهاز. لو النت شغال، اقفلي التطبيق وافتحيه تاني وهو بينزّله — والدعاء مابيشتغلش لوحده في أي حال.');
        return;
      }
      if(!adEl){
        adEl=new Audio();
        adEl.preload='auto';
        adEl.addEventListener('ended', adEnded);
      }
      adMode='adhan';
      adEl.src=u;
      adFrom=Date.now();
      try{ ambDuck('adhan', true); }catch(e){}
      var r=adEl.play();
      if(r && r.catch) r.catch(function(){
        try{ ambDuck('adhan', false); }catch(e){}
        adFrom=0;
        if(btn) btn.textContent='دوس تاني للسماع';
        adSay('المتصفح منع تشغيل الصوت لوحده. دوس «اسمع الأذان» عشان يشتغل.');
      });
      if(btn) btn.textContent='وقف الأذان';
      else adSay('وقت الصلاة دخل — الأذان شغال.');
    });
  }

  /* بيقيس كل 20 ثانية: لو وقت صلاة دخل والتطبيق مفتوح، يشغّل الأذان */
  function adTick(){
    var now=Date.now(), prev=adLast; adLast=now;
    if(!adOn()) return;
    if(now-prev > 10*60000) return;
    var st=state(), gov=findRow(GOVS,st.g), meth=findRow(METHODS,st.m);
    var opt={ fajr:meth[2], isha:meth[3], ishaMin:meth[4], asr:(st.a==='hanafi'?2:1) };
    var d=new Date();
    var t=calc(gov,opt,d.getFullYear(),d.getMonth()+1,d.getDate());
    var ks=['fajr','dhuhr','asr','maghrib','isha'];
    for(var i=0;i<ks.length;i++){
      var ts=t[ks[i]].getTime();
      if(ts>prev && ts<=now){
        adPlay(null);
        var nm={fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'}[ks[i]];
        adSay('أذان '+nm+' اشتغل الساعة '+t[ks[i]].toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})+'، وبعده الدعاء.');
        return;
      }
    }
  }
  setInterval(adTick, 20000);

  /* ---------- التركيب ---------- */
  var st0=state();
  fill($i('ptGov'),GOVS,st0.g);
  fill($i('ptMethod'),METHODS,st0.m);
  var sg=$i('ptGov'), sm=$i('ptMethod');
  if(sg) sg.onchange=function(){ var s=state(); s.g=sg.value; store(KEY,s); render(); };
  if(sm) sm.onchange=function(){ var s=state(); s.m=sm.value; store(KEY,s); render(); };
  var chips=document.querySelectorAll('#ptAsr .chip');
  for(var c=0;c<chips.length;c++){
    chips[c].onclick=function(){ var s=state(); s.a=this.getAttribute('data-a'); store(KEY,s); render(); };
  }

  var adOnEl=$i('adOn'), adPrevEl=$i('adPrev');
  if(adOnEl){
    adOnEl.checked=!!st0.ad;
    adOnEl.onchange=function(){
      var s=state(); s.ad=adOnEl.checked?1:0; store(KEY,s); adLast=Date.now();
      if(s.ad){ adLoad(); } else { adStop(); }
    };
  }
  if(adPrevEl){
    adPrevEl.onclick=function(){
      if(adEl && !adEl.paused){ adStop(); return; }
      adPlay(this);
    };
  }

  var dr=document.getElementById('drawer');
  var anchor=dr?dr.querySelector('[data-go=mushaf]'):null;
  if(dr&&anchor&&!dr.querySelector('[data-go=prayer]')){
    var b=document.createElement('button');
    b.className='dritem'; b.setAttribute('data-go','prayer');
    b.innerHTML='<span class="dri" data-ic="prayer"></span>مواقيت الصلاة';
    anchor.parentNode.insertBefore(b,anchor.nextSibling);
  }

  var _st=showTab;
  showTab=function(t){
    _st(t);
    var el=$i('tabPrayer'); if(el) el.style.display=(t==='prayer')?'block':'none';
    if(t==='prayer'){ try{ render(); }catch(e){} window.scrollTo(0,0); }
    try{ var di=document.querySelectorAll('.dritem'); for(var k=0;k<di.length;k++) di[k].classList.toggle('sel',di[k].getAttribute('data-go')===t); }catch(e){}
  };

  setInterval(function(){
    try{ if(typeof activeTab!=='undefined' && activeTab==='prayer') render(); }catch(e){}
  },30000);

  try{ render(); }catch(e){}
  window.__ptRender=render;
})();
