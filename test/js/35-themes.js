/* 35-themes — خمس ثيمات قابلة للاختيار (اختارتهم تقى من شيتات الألوان).
   بيحفظ الاختيار في localStorage ويطبّقه على html[data-rtheme]. */
(function(){
  var KEY='rtheme.v1';
  var LIST=[
    {id:'cream-navy',      n:'كريمي ونيڤي',      d:'light', bg:'#FAF8F5', card:'#FFFFFF', ink:'#1B263B', pri:'#800F2F'},
    {id:'soft-cream',      n:'كريمي وناعم',      d:'light', bg:'#FFFDF7', card:'#F1F5F9', ink:'#0F172A', pri:'#1D3557'},
    {id:'light-burgundy',  n:'فاتح نبيتي',        d:'light', bg:'#FFF6F1', card:'#FFFFFF', ink:'#3D1024', pri:'#742747'},
    {id:'dark-burgundy',   n:'غامق نبيتي',        d:'dark',  bg:'#1E080B', card:'#381420', ink:'#FEF3ED', pri:'#CEA17A'},
    {id:'warm-dark',       n:'غامق دافي',         d:'dark',  bg:'#1E1528', card:'#292035', ink:'#FFF8F2', pri:'#C79E72'}
  ];
  var GROUPS=[{d:'light', n:'ثيمات نهارية ☀️'}, {d:'dark', n:'ثيمات مظلمة 🌙'}];
  function of(id){ var a=LIST.filter(function(t){return t.id===id;}); return a.length?a[0]:LIST[0]; }
  function get(){ try{ return localStorage.getItem(KEY)||'cream-navy'; }catch(e){ return 'cream-navy'; } }
  function set(id){ try{ localStorage.setItem(KEY,id); }catch(e){} apply(id); paint(); }
  function apply(id){
    var ok=LIST.some(function(t){return t.id===id;})?id:'cream-navy';
    document.documentElement.setAttribute('data-rtheme',ok);
    /* v199: الثيم الغامق هو اللي بيشغّل الوضع الليلي — مفيش زرار منفصل */
    try{ document.body.classList.toggle('dark', of(ok).d==='dark'); }catch(e){}
    setTimeout(function(){try{rtFix();}catch(e){}},60);
    var m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', (LIST.filter(function(t){return t.id===ok;})[0]||LIST[0]).bg);
  }
  function markSkip(){
    // الجولة الترحيبية والشيتات بتفضل بشكلها الأصلي (خلفية بيضا ونص غامق) في كل الثيمات
    try{
      document.querySelectorAll('main section').forEach(function(s){
        if(s.querySelector('.mnav') && !s.querySelector('#drawer,.drawer,.dritem')){ s.classList.add('rt-skip'); }
      });
    }catch(e){}
  }
  function paint(){
    markSkip();
    var box=document.getElementById('rtPick'); if(!box) return;
    var cur=get();
    box.querySelectorAll('.rt-chip').forEach(function(b){
      b.classList.toggle('on', b.getAttribute('data-rt')===cur);
      b.setAttribute('aria-pressed', b.getAttribute('data-rt')===cur?'true':'false');
    });
  }
  function build(){
    var host=document.getElementById('themes');
    if(!host || document.getElementById('rtPick')) return !!host;
    var wrap=document.createElement('div');
    wrap.id='rtPick'; wrap.className='rt-pick';
    GROUPS.forEach(function(g){
      var h=document.createElement('span');
      h.className='rt-grp'; h.textContent=g.n;
      wrap.appendChild(h);
      LIST.filter(function(t){return t.d===g.d;}).forEach(function(t){
        var b=document.createElement('button');
        b.type='button'; b.className='rt-chip'; b.setAttribute('data-rt',t.id);
        b.innerHTML='<span class="rt-sw" style="background:'+t.bg+';border-color:'+t.pri+'"></span>'+t.n;
        b.onclick=function(){ set(t.id); };
        wrap.appendChild(b);
      });
    });
    var lbl=document.createElement('span');
    lbl.className='lbl'; lbl.textContent='ثيمات تقى';
    host.parentNode.insertBefore(lbl, host);
    host.parentNode.insertBefore(wrap, host);
    paint();
    return true;
  }
  apply(get());

  /* v180: شاشة اختيار السمات أول ما التطبيق يفتح + فتحها من قسم «السمات» */
  function hasChoice(){ try{ return !!localStorage.getItem(KEY); }catch(e){ return true; } }
  function injectCss(){
    if(document.getElementById('rtModalCss')) return;
    var st=document.createElement('style'); st.id='rtModalCss';
    st.textContent=
      '.rt-ovl{position:fixed;inset:0;z-index:200;background:rgba(15,18,25,.72);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl}'+
      '.rt-card{background:var(--rt-card,#fff);color:var(--rt-ink,#111);border-radius:22px;max-width:520px;width:100%;max-height:88vh;overflow:auto;padding:22px 18px;box-shadow:0 24px 60px rgba(0,0,0,.35)}'+
      '.rt-card h2{font-size:26px;font-weight:900;margin:0 0 6px;line-height:1.35}'+
      '.rt-card p{font-size:17px;line-height:1.7;margin:0 0 16px;opacity:.85}'+
      '.rt-opt{display:flex;align-items:center;gap:14px;width:100%;text-align:right;background:transparent;border:2px solid rgba(0,0,0,.12);border-radius:16px;padding:14px 16px;margin:0 0 12px;font-size:21px;font-weight:800;cursor:pointer;color:inherit;font-family:inherit}'+
      '.rt-opt.on{border-color:var(--rt-primary,#800F2F);box-shadow:0 0 0 3px rgba(128,15,47,.12)}'+
      '.rt-dot{width:38px;height:38px;border-radius:12px;flex:0 0 auto;border:2px solid rgba(0,0,0,.18)}'+
      '.rt-x{margin-top:6px;width:100%;background:transparent;border:0;font-size:17px;font-weight:700;padding:12px;cursor:pointer;color:inherit;opacity:.8;font-family:inherit}';
    document.head.appendChild(st);
  }
  function openPicker(){
    injectCss();
    if(document.getElementById('rtOvl')) return;
    var ovl=document.createElement('div'); ovl.className='rt-ovl'; ovl.id='rtOvl';
    var card=document.createElement('div'); card.className='rt-card';
    var h=document.createElement('h2'); h.textContent='اختاري شكل التطبيق';
    var p=document.createElement('p'); p.textContent='الشكل بيتحفظ على جهازك. تقدري تغيّريه في أي وقت من «السمات» في الإعدادات.';
    card.appendChild(h); card.appendChild(p);
    var cur=get();
    GROUPS.forEach(function(g){
      var gh=document.createElement('h3'); gh.className='rt-grph'; gh.textContent=g.n;
      card.appendChild(gh);
      LIST.filter(function(t){return t.d===g.d;}).forEach(function(t){
        var b=document.createElement('button'); b.type='button'; b.className='rt-opt'+(t.id===cur?' on':'');
        var d=document.createElement('span'); d.className='rt-dot'; d.style.background=t.bg; d.style.borderColor=t.pri;
        var s=document.createElement('span'); s.textContent=t.n;
        b.appendChild(d); b.appendChild(s);
        b.onclick=function(){ set(t.id); close(); };
        card.appendChild(b);
      });
    });
    var x=document.createElement('button'); x.type='button'; x.className='rt-x'; x.textContent='بعدين — خلّيني على الافتراضي';
    x.onclick=function(){ try{ localStorage.setItem(KEY,get()); }catch(e){} close(); };
    card.appendChild(x);
    ovl.appendChild(card); document.body.appendChild(ovl);
    function close(){ var o=document.getElementById('rtOvl'); if(o) o.remove(); }
  }
  window.RT_OPEN=openPicker;
  /* v182: ما نعرضش الاختيار فوق جولة الترحيب — نستنى الجولة تقفل الأول */
  function tourOpen(){
    var sk=document.getElementById('tourSkip'), nx=document.getElementById('tourNext');
    var el=sk||nx; if(!el) return false;
    return !!(el.getClientRects().length && getComputedStyle(el).visibility!=='hidden');
  }
  function waitTourThenPick(t){
    t=t||0;
    if(hasChoice()) return;
    if(tourOpen()){ if(t<900) setTimeout(function(){waitTourThenPick(t+1);},400); return; }
    setTimeout(openPicker,350);
  }
  if(!hasChoice()){ setTimeout(function(){waitTourThenPick(0);},900); }
  var tries=0;
  (function loop(){
    if(build() || ++tries>40) return;
    setTimeout(loop,250);
  })();

  /* v164: مسحة تباين تلقائية — أي نص في main أو الشريط أو القائمة تباينه أقل من 4.5 بياخد لون الثيم المناسب */
  function rtLum(c){var a=c.map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return .2126*a[0]+.7152*a[1]+.0722*a[2];}
  function rtParse(str){var m=String(str||'').match(/rgba?\(([^)]+)\)/);if(!m)return null;var p=m[1].split(',').map(Number);return {rgb:[p[0],p[1],p[2]],a:p.length>3?p[3]:1};}
  function rtBg(el){var n=el;while(n&&n.nodeType===1){var c=rtParse(getComputedStyle(n).backgroundColor);if(c&&c.a>0.5)return c.rgb;n=n.parentElement;}var b=rtParse(getComputedStyle(document.body).backgroundColor);return b?b.rgb:[255,255,255];}
  function rtCR(a,b){var l1=rtLum(a),l2=rtLum(b);return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);}
  function rtFix(){
    try{
      var cs=getComputedStyle(document.documentElement);
      var ink=rtParse(cs.getPropertyValue('--rt-ink'))||[0,0,0];
      var ink2=rtParse(cs.getPropertyValue('--rt-ink2'))||ink;
      var pink=rtParse(cs.getPropertyValue('--rt-primary-ink'))||[255,255,255];
      var roots=[document.querySelector('main'),document.querySelector('.tabbar'),document.querySelector('.drawer')].filter(Boolean);
      roots.forEach(function(root){
        var nodes=root.querySelectorAll('*');
        for(var i=0;i<nodes.length;i++){
          var el=nodes[i];
          if(el.ownerSVGElement||el.tagName==='svg')continue;
          if(el.closest('.rt-skip'))continue;
          var has=false;
          for(var j=0;j<el.childNodes.length;j++){var nd=el.childNodes[j];if(nd.nodeType===3&&nd.textContent.trim()){has=true;break;}}
          if(!has)continue;
          var st=getComputedStyle(el);
          if(st.display==='none'||st.visibility==='hidden'||parseFloat(st.opacity)===0)continue;
          if(!el.getClientRects().length)continue;
          var fg=rtParse(st.color); if(!fg)continue;
          var bg=rtBg(el);
          if(rtCR(fg.rgb,bg)>=4.5)continue;
          var best=ink,bc=rtCR(ink,bg);
          var c2=rtCR(ink2,bg); if(c2>bc){best=ink2;bc=c2;}
          var c3=rtCR(pink,bg); if(c3>bc){best=pink;bc=c3;}
          var c4=rtCR([17,17,17],bg); if(c4>bc){best=[17,17,17];bc=c4;}
          var c5=rtCR([255,255,255],bg); if(c5>bc){best=[255,255,255];bc=c5;}
          el.style.setProperty('color','rgb('+best[0]+','+best[1]+','+best[2]+')','important');
        }
      });
    }catch(e){}
  }
  window.RT_FIX=rtFix;
  var rtT=null;
  function rtQueue(){ if(rtT)return; rtT=setTimeout(function(){rtT=null;rtFix();},250); }
  try{
    new MutationObserver(rtQueue).observe(document.body,{childList:true,subtree:true});
    document.addEventListener('click',function(){setTimeout(rtFix,400);},true);
    setTimeout(rtFix,800);
  }catch(e){}

  window.RT_THEMES={list:LIST, get:get, set:set, fix:rtFix};
})();
