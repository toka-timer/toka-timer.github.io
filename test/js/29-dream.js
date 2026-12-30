/* 29-dream — رحلة الحلم: خريطة سفر بتتحرك بساعات المذاكرة اللي التطبيق بيسجلها.
   ساعة مذاكرة = 500 كم. كل حاجة أوفلاين، مفيش أي طلب خارجي. */
(function(){
  if (document.getElementById('tabDream')) return;

  var KMH = 500;
  var KEY = 'dream-gov.v1';

  var GOVS = [
    ['القاهرة',30.044,31.236],['الجيزة',30.013,31.208],['الإسكندرية',31.200,29.919],['الدقهلية',31.040,31.380],
    ['الشرقية',30.590,31.500],['القليوبية',30.410,31.210],['كفر الشيخ',31.110,30.940],['الغربية',30.870,31.030],
    ['المنوفية',30.560,30.930],['البحيرة',30.850,30.340],['الإسماعيلية',30.600,32.270],['بورسعيد',31.260,32.300],
    ['السويس',29.970,32.530],['شمال سيناء',31.130,33.800],['جنوب سيناء',28.240,33.620],['الفيوم',29.310,30.840],
    ['بني سويف',29.070,31.100],['المنيا',28.100,30.750],['أسيوط',27.180,31.180],['سوهاج',26.560,31.690],
    ['قنا',26.160,32.720],['الأقصر',25.690,32.640],['أسوان',24.090,32.900],['البحر الأحمر',26.060,33.830],
    ['الوادي الجديد',25.440,30.550],['مطروح',31.350,27.240],['دمياط',31.420,31.810]
  ];

  var BASE = [
    ['طرابلس','ليبيا','LY',32.887,13.191],
    ['تونس','تونس','TN',36.806,10.181],
    ['روما','إيطاليا','IT',41.903,12.496],
    ['باريس','فرنسا','FR',48.857,2.352],
    ['لندن','بريطانيا','GB',51.507,-0.128],
    ['نيويورك','أمريكا','US',40.713,-74.006],
    ['شيكاغو','أمريكا','US',41.878,-87.630],
    ['لوس أنجليس','أمريكا','US',34.052,-118.244],
    ['طوكيو','اليابان','JP',35.690,139.692]
  ];
  var MORE = [
    ['سيدني','أستراليا','AU',-33.868,151.209],['سنغافورة','سنغافورة','SG',1.352,103.820],
    ['دبي','الإمارات','AE',25.204,55.271],['إسطنبول','تركيا','TR',41.008,28.978],
    ['أثينا','اليونان','GR',37.984,23.728],['مدريد','إسبانيا','ES',40.417,-3.704],
    ['الدار البيضاء','المغرب','MA',33.573,-7.590],['ساو باولو','البرازيل','BR',-23.550,-46.633],
    ['بوينس آيرس','الأرجنتين','AR',-34.604,-58.382],['مكسيكو سيتي','المكسيك','MX',19.433,-99.133],
    ['فانكوفر','كندا','CA',49.283,-123.121],
    ['برلين','ألمانيا','DE',52.520,13.405],['فيينا','النمسا','AT',48.208,16.373],
    ['أمستردام','هولندا','NL',52.370,4.895],['ستوكهولم','السويد','SE',59.329,18.069],
    ['موسكو','روسيا','RU',55.756,37.617],['بكين','الصين','CN',39.904,116.407],
    ['سيول','كوريا الجنوبية','KR',37.567,126.978],['بانكوك','تايلاند','TH',13.756,100.502],
    ['مومباي','الهند','IN',19.076,72.878],['نيروبي','كينيا','KE',-1.292,36.822],
    ['كيب تاون','جنوب أفريقيا','ZA',-33.925,18.424],['لشبونة','البرتغال','PT',38.722,-9.139],
    ['دبلن','أيرلندا','IE',53.350,-6.260],['هلسنكي','فنلندا','FI',60.169,24.938],
    ['بيروت','لبنان','LB',33.893,35.502],['عمّان','الأردن','JO',31.956,35.945],
    ['جاكرتا','إندونيسيا','ID',-6.208,106.846],['سانتياغو','تشيلي','CL',-33.449,-70.669],
    ['الرباط','المغرب','MA',34.021,-6.836],['الجزائر','الجزائر','DZ',36.754,3.059],
    ['جدة','السعودية','SA',21.485,39.193],['الرياض','السعودية','SA',24.713,46.675],
    ['الدوحة','قطر','QA',25.285,51.531],['الكويت','الكويت','KW',29.376,47.978],
    ['مسقط','عُمان','OM',23.588,58.383],['بغداد','العراق','IQ',33.315,44.366],
    ['دمشق','سوريا','SY',33.513,36.292],['الخرطوم','السودان','SD',15.501,32.559],
    ['أديس أبابا','إثيوبيا','ET',9.030,38.740],['لاغوس','نيجيريا','NG',6.524,3.379],
    ['كييف','أوكرانيا','UA',50.450,30.523],['وارسو','بولندا','PL',52.230,21.012],
    ['براغ','التشيك','CZ',50.076,14.437],['زيورخ','سويسرا','CH',47.377,8.542],
    ['بروكسل','بلجيكا','BE',50.851,4.352],['كوبنهاغن','الدنمارك','DK',55.677,12.568],
    ['نيودلهي','الهند','IN',28.614,77.209],['كوالالمبور','ماليزيا','MY',3.139,101.687],
    ['مانيلا','الفلبين','PH',14.600,120.984],['أوساكا','اليابان','JP',34.694,135.502],
    ['ملبورن','أستراليا','AU',-37.814,144.963],['أوكلاند','نيوزيلندا','NZ',-36.849,174.763],
    ['تورونتو','كندا','CA',43.653,-79.383],['ميامي','أمريكا','US',25.762,-80.192],
    ['سان فرانسيسكو','أمريكا','US',37.775,-122.419],['ليما','بيرو','PE',-12.046,-77.043],
    ['بوغوتا','كولومبيا','CO',4.711,-74.072],['هافانا','كوبا','CU',23.113,-82.366],['أوسلو','النرويج','NO',59.914,10.752]
  ];

  function rd(k,d){ try{ if(typeof read==='function') return read(k,d); var v=localStorage.getItem(k); return v===null?d:JSON.parse(v); }catch(e){ return d; } }
  function wr(k,v){ try{ if(typeof store==='function') return store(k,v); localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
  function G(t){ try{ if(typeof hqGender==='function') return hqGender(t); }catch(e){} return t.replace(/\{[^|}]*\|([^}]*)\}/g,'$1'); }
  function num(n){ return Number(n).toLocaleString('en-US'); }
  function rad(d){ return d*Math.PI/180; }
  function dist(a,b){
    var R=6371, dLat=rad(b[0]-a[0]), dLon=rad(b[1]-a[1]);
    var h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dLon/2)*Math.sin(dLon/2);
    return 2*R*Math.asin(Math.sqrt(h));
  }
  var W=1000,H=500;
  function px(lat,lon){ return [(lon+180)/360*W,(90-lat)/180*H]; }
  var NS='http://www.w3.org/2000/svg';
  function el(t,a,p){ var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(p) p.appendChild(e); return e; }

  /* ---------- الواجهة ---------- */
  var css = ''
    + '#tabDream .dgov{background:#f4efec;border-radius:14px;padding:16px;margin:10px 0}'
    + 'body.dark #tabDream .dgov{background:#2a2531}'
    + '#tabDream select{width:100%;padding:12px;border-radius:10px;border:1px solid var(--hair);font-family:inherit;font-size:15px;background:#fff;color:var(--ink);margin:8px 0}'
    + 'body.dark #tabDream select{background:#201c26;color:var(--ink);border-color:var(--hair)}'
    + '#tabDream .dbtn{width:100%;border:none;border-radius:12px;background:#73a89a;color:#fff;padding:14px;font-size:16px;font-weight:700;font-family:inherit}'
    + '#tabDream{padding-bottom:96px}'
    + '#tabDream .drow{display:flex;align-items:center;justify-content:space-between;margin:6px 0 10px}'
    + '#tabDream .drow b{font-size:17px}'
    + '#tabDream .dchg{border:1px solid var(--hair);background:#fff;border-radius:10px;padding:7px 12px;font-size:13px;font-family:inherit;color:var(--ink2)}'
    + 'body.dark #tabDream .dchg{background:#2a2531;color:var(--ink)}'
    + '#tabDream .dmapbox{position:relative;border-radius:18px;overflow:hidden;background:#b9d4f1;margin:6px 0 14px}'
    + '#tabDream .dmapbox svg{display:block;width:100%;height:auto}'
    + '#dreamTag{position:absolute;top:10px;right:10px;left:10px;background:rgba(255,255,255,.92);border-radius:12px;padding:8px 12px;font-size:13px;font-weight:700;color:#0b3d2e;text-align:center}'
    + '#tabDream .dcard{background:#fff;border:1px solid var(--hair);border-radius:18px;padding:16px;margin-bottom:14px}'
    + 'body.dark #tabDream .dcard{background:#201c26;border-color:var(--hair)}'
    + '#tabDream .droute{display:inline-block;background:#e7f0ee;color:#1f7a6d;border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:700}'
    + '#tabDream .ddest{display:flex;align-items:baseline;gap:8px;justify-content:flex-end;margin:10px 0 2px}'
    + '#tabDream .ddest b{font-size:30px;font-weight:800}'
    + '#tabDream .dcc{font-size:11px;font-weight:700;color:var(--ink2);background:#f1f0f2;border-radius:6px;padding:2px 6px}'
    + '#tabDream .dfrom{text-align:right;font-size:13.5px;color:var(--ink2);margin-bottom:10px}'
    + '#tabDream .dhours{display:flex;align-items:baseline;gap:8px;direction:rtl;margin:6px 0 10px}'
    + '#tabDream .dhours b{font-size:34px;font-weight:900}'
    + '#tabDream .dhours span{font-size:14px;color:var(--ink2);font-weight:700}'
    + '#tabDream .dbar{height:12px;border-radius:999px;background:#eceaea;overflow:hidden}'
    + '#tabDream .dbar i{display:block;height:100%;background:#73a89a;border-radius:999px}'
    + '#tabDream .dkms{display:flex;justify-content:space-between;font-size:12px;color:var(--ink2);margin-top:6px}'
    + '#tabDream .dlist{border:1px solid var(--hair);border-radius:18px;overflow:hidden}'
    + '#tabDream .dsti{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--hair);font-size:14px}'
    + 'body.dark #tabDream .dsti{border-color:var(--hair)}'
    + '#tabDream .dsti:last-child{border-bottom:none}'
    + '#tabDream .ddot{width:10px;height:10px;border-radius:50%;background:#d8d5d6;flex:none}'
    + '#tabDream .dsti.done .ddot{background:#12b886}'
    + '#tabDream .dsti.now .ddot{background:#f59f00;box-shadow:0 0 0 4px #f59f0033}'
    + '#tabDream .dsti b{flex:1;font-weight:600}'
    + '#tabDream .dsti span{color:var(--ink2);font-size:12.5px;direction:ltr}'
    + '#tabDream .dh{font-size:15px;font-weight:800;margin:16px 0 8px}';

  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  var panel=document.createElement('div');
  panel.id='tabDream'; panel.style.display='none';
  panel.innerHTML=''
    + '<h1>رحلة الحلم</h1>'
    + '<p class="cap">كل ساعة مذاكرة = 500 كم على الخريطة. الرحلة بتبدأ من محافظتك وتكمل بره مصر، ومفيش ليها آخر.</p>'
    + '<div class="dgov" id="dGovBox">'
    +   '<div class="drow"><b>محافظتك</b></div>'
    +   '<p class="cap" style="margin:0 0 6px">' + G('اختار{|ي}') + ' محافظتك عشان الرحلة تبدأ من عندك.</p>'
    +   '<select id="dGovSel"></select>'
    +   '<button class="dbtn" id="dGovGo">' + G('ابدأ{|ي}') + ' الرحلة</button>'
    + '</div>'
    + '<div id="dMain" style="display:none">'
    +   '<div class="drow"><b id="dTotals"></b><button class="dchg" id="dGovEdit">تغيير المحافظة</button></div>'
    +   '<div class="dmapbox"><svg id="dMap" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'
    +     '<defs><filter id="dShadow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#0b3d2e" flood-opacity=".45"/></filter></defs>'
    +     '<rect id="dSea" x="0" y="0" width="1000" height="500" fill="#b9d4f1"/>'
    +     '<path id="dLand" fill="#f6f9fd" stroke="#8ea9c8" stroke-width="1" d=""/>'
    +     '<path id="dBorders" fill="none" stroke="#9db4cf" stroke-width="1" d=""/>'
    +     '<g id="dRoute"></g><g id="dDots"></g><g id="dPlane"></g>'
    +   '</svg><div id="dreamTag"></div></div>'
    +   '<div class="dcard">'
    +     '<div class="droute" id="dRouteTxt"></div>'
    +     '<div class="ddest"><b id="dDest">—</b><span class="dcc" id="dCC">—</span></div>'
    +     '<div class="dfrom" id="dFrom"></div>'
    +     '<div class="dhours"><b id="dHours">0.0</b><span>ساعة فاضلة</span></div>'
    +     '<div class="dbar"><i id="dBar" style="width:0%"></i></div>'
    +     '<div class="dkms"><span id="dKmDone">0 km</span><span id="dKmLeg">0 km</span></div>'
    +   '</div>'
    +   '<div class="dh">المحطات</div>'
    +   '<div class="dlist" id="dList"></div>'
    + '</div>';
  var main=document.querySelector('main')||document.body;
  main.appendChild(panel);

  var sel=panel.querySelector('#dGovSel');
  GOVS.forEach(function(g,i){ var o=document.createElement('option'); o.value=i; o.textContent=g[0]; sel.appendChild(o); });

  var gov=rd(KEY,null);
  if(typeof gov==='number' && GOVS[gov]) sel.value=gov;
  else if(gov===null) sel.selectedIndex=0;

  panel.querySelector('#dGovGo').onclick=function(){
    gov=parseInt(sel.value,10)||0; wr(KEY,gov); showMain();
  };
  panel.querySelector('#dGovEdit').onclick=function(){
    panel.querySelector('#dMain').style.display='none';
    panel.querySelector('#dGovBox').style.display='block';
    if(typeof gov==='number') sel.value=gov;
    window.scrollTo(0,0);
  };

  function showMain(){
    panel.querySelector('#dGovBox').style.display='none';
    panel.querySelector('#dMain').style.display='block';
    paint();
  }

  /* ---------- القايمة الجانبية ---------- */
  function addDrawer(){
    var d=document.getElementById('drawer');
    if(!d||d.querySelector('[data-go="dream"]')) return true;
    var b=document.createElement('button');
    b.className='dritem'; b.setAttribute('data-go','dream');
    b.innerHTML='<span class="dri">✈️</span>رحلة الحلم';
    var anchor=d.querySelector('[data-go="camps"]');
    if(anchor&&anchor.parentNode===d) d.insertBefore(b,anchor.nextSibling);
    else d.appendChild(b);
    return true;
  }
  var t=0; (function again(){ if(!addDrawer()&&t++<40) setTimeout(again,150); })();

  /* ---------- تبويب ---------- */
  var prevShow=window.showTab;
  window.showTab=function(k){
    try{
      if(k==='dream'){
        panel.style.display='block';
        if(typeof gov==='number') showMain(); else { panel.querySelector('#dGovBox').style.display='block'; panel.querySelector('#dMain').style.display='none'; }
        window.scrollTo(0,0);
      } else { panel.style.display='none'; }
    }catch(e){}
    if(typeof prevShow==='function') return prevShow.apply(this,arguments);
  };

  /* ---------- الحساب ---------- */
  function liveRunMinutes(){
    try{
      var run=JSON.parse(localStorage.getItem('timer-run.v1')||'null');
      if(!run||!run.minutes) return 0;
      var elapsed;
      if(run.endAt){ var left=Math.max(0,(run.endAt-Date.now())/1000); elapsed=(run.minutes*60)-left; }
      else if(typeof run.remaining==='number'){ elapsed=(run.minutes*60)-run.remaining; }
      else return 0;
      return elapsed>0 ? elapsed/60 : 0;
    }catch(e){ return 0; }
  }
  function totalMinutes(){
    try{
      var sd=(typeof studyDays!=='undefined'&&studyDays)?studyDays:rd('study-days.v1',{});
      var m=0; for(var k in sd){ if(sd[k]&&sd[k].m>0) m+=sd[k].m; }
      return m+liveRunMinutes();
    }catch(e){ return liveRunMinutes(); }
  }
  function journey(start,km){
    var pts=[{name:start[0],cc:'EG',lat:start[1],lon:start[2]}];
    var cum=[0], total=0, i=0, pool=BASE.concat(MORE);
    while((total<km||pts.length<11) && pts.length<300){
      var s=pool[i%pool.length];
      var prev=pts[pts.length-1];
      var d=Math.round(dist([prev.lat,prev.lon],[s[3],s[4]]));
      if(d<1) d=1;
      total+=d;
      pts.push({name:s[0],country:s[1],cc:s[2],lat:s[3],lon:s[4],km:d,cum:total});
      cum.push(total); i++;
    }
    return {pts:pts,cum:cum,total:total};
  }

  var mapLoaded=false;
  function ensureMap(cb){
    if(window.__DREAM_MAP) return cb();
    if(mapLoaded) return;
    mapLoaded=true;
    var s=document.createElement('script');
    s.src='js/29-dream-map.js';
    s.onload=function(){ cb(); };
    s.onerror=function(){ cb(); };
    document.head.appendChild(s);
  }

  function paint(){
    if(typeof gov!=='number') return;
    var mins=totalMinutes(), km=mins/60*KMH;
    var start=GOVS[gov];
    var j=journey(start,km);
    var pts=j.pts;

    panel.querySelector('#dTotals').textContent = mins>0
      ? num(Math.round(mins/60*10)/10)+' ساعة مذاكرة = '+num(Math.round(km))+' كم'
      : 'لسه مفيش ساعات مذاكرة مسجلة';

    // المحطة الحالية واللي بعدها
    var i=0;
    while(i<pts.length-2 && j.cum[i+1]<=km) i++;
    var a=pts[i], b=pts[i+1]||pts[i];
    var aCum=(typeof a.cum==='number'&&isFinite(a.cum))?a.cum:0;
    var bCum=(typeof b.cum==='number'&&isFinite(b.cum))?b.cum:null;
    var legKm=(bCum!==null&&bCum>aCum)?(bCum-aCum):1;
    var legDone=Math.max(0,Math.min(legKm,(isFinite(km)?km:0)-aCum));
    var t=legKm?legDone/legKm:0;

    var destName=b.name, fromName=a.name;
    panel.querySelector('#dDest').textContent=destName;
    panel.querySelector('#dCC').textContent=b.cc;
    panel.querySelector('#dFrom').textContent='من '+fromName;
    panel.querySelector('#dRouteTxt').textContent='في الطريق من '+fromName+' إلى '+destName;
    panel.querySelector('#dHours').textContent=((legKm-legDone)/KMH).toFixed(1);
    panel.querySelector('#dBar').style.width=(t*100).toFixed(1)+'%';
    panel.querySelector('#dKmDone').textContent=num(Math.round(legDone))+' km';
    panel.querySelector('#dKmLeg').textContent='من '+num(legKm)+' km';
    panel.querySelector('#dreamTag').textContent='الطيارة في الجو: '+(t*100).toFixed(0)+'% من طريق '+destName;

    // القايمة
    var list=panel.querySelector('#dList'); list.innerHTML='';
    for(var n=1;n<Math.min(pts.length,40);n++){
      var p=pts[n];
      var row=document.createElement('div');
      row.className='dsti'+(n<=i?' done':(n===i+1?' now':''));
      row.innerHTML='<span class="ddot"></span><b>'+p.name+' <span class="dcc">'+p.cc+'</span></b>'
        + '<span>'+num(p.cum)+' km · '+(p.cum/KMH).toFixed(1)+' h</span>';
      list.appendChild(row);
    }

    drawMap(pts,a,b,t);
  }

  function startPlane(){
    var gp=panel.__gp;
    if(!gp||!panel.__target) return;
    if(panel.__raf){ try{cancelAnimationFrame(panel.__raf);}catch(e){} panel.__raf=null; }
    if(panel.style.display==='none') return;
    if(!panel.__cur) panel.__cur={x:panel.__target.x,y:panel.__target.y};
    function frame(){
      var tg=panel.__target, cu=panel.__cur;
      if(tg&&cu){
        cu.x+=(tg.x-cu.x)*0.14; cu.y+=(tg.y-cu.y)*0.14;
        try{ gp.setAttribute('transform','translate('+cu.x.toFixed(2)+','+cu.y.toFixed(2)+')'); }catch(e){}
      }
      panel.__raf=requestAnimationFrame(frame);
    }
    panel.__raf=requestAnimationFrame(frame);
  }
  setInterval(function(){ try{ if(panel.style.display!=='none'&&typeof gov==='number') paint(); }catch(e){} },1000);
  function drawMap(pts,a,b,t){
    ensureMap(function(){
      var M=window.__DREAM_MAP; if(!M) return;
      var land=panel.querySelector('#dLand'), bor=panel.querySelector('#dBorders');
      if(!land.getAttribute('d')){ land.setAttribute('d',M.land); if(M.borders&&bor) bor.setAttribute('d',M.borders); }
      var routeG=panel.querySelector('#dRoute'), dotsG=panel.querySelector('#dDots'), planeG=panel.querySelector('#dPlane');
      routeG.innerHTML=''; dotsG.innerHTML=''; planeG.innerHTML='';

      var xy=pts.map(function(p){ return px(p.lat,p.lon); });
      var ai=pts.indexOf(a), bi=pts.indexOf(b);
      if(ai<0) ai=0; if(bi<0) bi=ai;
      var p0=xy[ai], p1=xy[bi];
      var pxy=[p0[0]+(p1[0]-p0[0])*t, p0[1]+(p1[1]-p0[1])*t];
      var ang=Math.atan2(p1[1]-p0[1], p1[0]-p0[0])*180/Math.PI;

      var box=panel.querySelector('.dmapbox');
      var mw=box.clientWidth||330, mh=Math.min(Math.round(mw*0.72),420);
      box.querySelector('svg').setAttribute('viewBox','0 0 1000 500');
      var r=mh/mw;
      var spanX=Math.abs(p1[0]-p0[0]), spanY=Math.abs(p1[1]-p0[1]);
      var frameW=Math.max(spanX*1.85, spanY*1.85/r, 58);
      if(frameW>150) frameW=150;
      var frameH=frameW*r;
      var k=frameW/mw;
      var cx=(p0[0]+p1[0])/2, cy=(p0[1]+p1[1])/2;
      var minx=cx-frameW/2, miny=cy-frameH/2;
      minx=Math.max(0,Math.min(1000-frameW,minx));
      miny=Math.max(0,Math.min(500-frameH,miny));
      var svg=box.querySelector('svg');
      svg.setAttribute('viewBox',minx.toFixed(1)+' '+miny.toFixed(1)+' '+frameW.toFixed(1)+' '+frameH.toFixed(1));
      svg.style.height=mh+'px';
      var sea=panel.querySelector('#dSea');
      sea.setAttribute('x',minx.toFixed(1)); sea.setAttribute('y',miny.toFixed(1));
      sea.setAttribute('width',frameW.toFixed(1)); sea.setAttribute('height',frameH.toFixed(1));
      land.setAttribute('stroke-width',(1.1*k).toFixed(2));
      bor.setAttribute('stroke-width',(0.9*k).toFixed(2));

      function d(arr){ return arr.map(function(p,i){ return (i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2); }).join(' '); }

      // اللي جاي: منقط
      var fut=[pxy];
      for(var q=ai+1;q<xy.length;q++){
        fut.push(xy[q]);
        if(xy[q][0]<minx-frameW*0.3||xy[q][0]>minx+frameW*1.3||xy[q][1]<miny-frameH*0.3||xy[q][1]>miny+frameH*1.3) break;
      }
      el('path',{d:d(fut),fill:'none',stroke:'#b9c6d8','stroke-width':(5*k).toFixed(2),'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':(1.2*k).toFixed(2)+' '+(6*k).toFixed(2)},routeG);
      // اللي عدّى: أخضر لحد الطيارة
      var past=xy.slice(0,ai+1); past.push(pxy);
      el('path',{d:d(past),fill:'none',stroke:'#0b7d5c','stroke-width':(6*k).toFixed(2),'stroke-linecap':'round','stroke-linejoin':'round'},routeG);

      for(var n2=0;n2<xy.length;n2++){
        var p=xy[n2];
        if(p[0]<minx-frameW||p[0]>minx+frameW*2||p[1]<miny-frameH||p[1]>miny+frameH*2) continue;
        if(n2===bi){
          el('circle',{cx:p[0],cy:p[1],r:(9*k).toFixed(2),fill:'#0b7d5c',opacity:.18},dotsG);
          el('circle',{cx:p[0],cy:p[1],r:(5.5*k).toFixed(2),fill:'#ffffff',stroke:'#0b7d5c','stroke-width':(2*k).toFixed(2)},dotsG);
          el('circle',{cx:p[0],cy:p[1],r:(2.4*k).toFixed(2),fill:'#0b7d5c'},dotsG);
        } else {
          var done=n2<ai, cur=n2===ai;
          el('circle',{cx:p[0],cy:p[1],r:(4.6*k).toFixed(2),fill:'#ffffff',stroke:'#8fa4bf','stroke-width':(1.4*k).toFixed(2)},dotsG);
          el('circle',{cx:p[0],cy:p[1],r:(3.2*k).toFixed(2),fill:done?'#12b886':(cur?'#f59f00':'#ffffff')},dotsG);
        }
      }

      panel.__seg={p0:p0,p1:p1,ang:ang,t:t};
    // v193: أسماء الأماكن على الخريطة — خط صغير، بعيد عن المسار والطيارة، وبدون تراكب
    (function(){
      var placed=[];
      var fs=11*k;
      var above=(p1[0]<p0[0]);
      placed.push({x:pxy[0]-fs*1.6,y:pxy[1]-fs*1.6,w:fs*3.2,h:fs*3.2});
      function box(txt,x,y){ return {x:x,y:y,w:txt.length*fs*0.52,h:fs*1.15}; }
      function hit(a){ for(var q=0;q<placed.length;q++){ var o=placed[q]; if(a.x<o.x+o.w&&a.x+a.w>o.x&&a.y<o.y+o.h&&a.y+a.h>o.y) return true; } return false; }
      for(var n3=0;n3<xy.length;n3++){
        var pt=pts[n3]; if(!pt) continue;
        var pp=xy[n3];
        if(pp[0]<minx||pp[0]>minx+frameW||pp[1]<miny||pp[1]>miny+frameH) continue;
        var base = (n3===0||!pt.country) ? pt.name : (pt.country+' — '+pt.name);
        var kmTot = (typeof pt.cum==='number'&&isFinite(pt.cum)) ? pt.cum : 0;
        var hrs = kmTot/500;
        var txt = base + ' · ' + num(Math.round(hrs*10)/10) + ' س';
        if(!txt) continue;
        var w=txt.length*fs*0.52;
        var cx=Math.max(minx+w/2+2, Math.min(minx+frameW-w/2-2, pp[0]));
        var cy=above ? pp[1]-fs*0.9-fs*0.9 : pp[1]+fs*1.9;
        var a=box(txt,cx-w/2,cy-fs);
        if(cy<miny+2||cy+fs>miny+frameH-2) continue;
        if(hit(a)) continue;
        placed.push(a);
        var tx=el('text',{x:cx.toFixed(1),y:cy.toFixed(1),'text-anchor':'middle','font-size':fs.toFixed(2),'font-weight':'700',fill:'#243447',stroke:'#ffffff','stroke-width':(fs*0.22).toFixed(2),'paint-order':'stroke','stroke-linejoin':'round'},dotsG);
        tx.textContent=txt;
      }
    })();
    var gp=el('g',{transform:'translate('+pxy[0].toFixed(2)+','+pxy[1].toFixed(2)+')'},planeG);
      var scl=(40*k)/576;
      var pl=el('g',{transform:'rotate('+ang.toFixed(1)+') scale('+scl.toFixed(5)+') translate(-288,-256)','filter':'url(#dShadow)'},gp);
      el('path',{d:'M482.3 192c34.2 0 93.7 29 93.7 64 0 36-59.5 64-93.7 64l-116.6 0L265.2 495.9c-5.7 10-16.3 16.1-27.8 16.1l-56.2 0c-10.6 0-18.3-10.2-15.4-20.4l49-171.6L112 320 68.8 377.6c-3 4-7.8 6.4-12.8 6.4l-42 0c-7.8 0-14-6.3-14-14 0-1 0-1.9 .1-2.9L32 256 .1 126.9c0-1-.1-1.9-.1-2.9 0-7.7 6.3-14 14-14l42 0c5 0 9.8 2.4 12.8 6.4L112 192l102.9 0-49-171.6C162.9 10.2 170.6 0 181.2 0l56.2 0c11.5 0 22.1 6.2 27.8 16.1L365.7 192l116.6 0z',fill:'#0f9d76',stroke:'#ffffff','stroke-width':26,'stroke-linejoin':'round'},pl);
    panel.__gp=gp; panel.__target={x:pxy[0],y:pxy[1]}; try{startPlane();}catch(e){}
    });
  }

  window.addEventListener('resize',function(){ if(panel.style.display!=='none'&&typeof gov==='number') paint(); });
})();
