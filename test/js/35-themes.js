/* 35-themes — خمس ثيمات قابلة للاختيار (اختارتهم تقى من شيتات الألوان).
   بيحفظ الاختيار في localStorage ويطبّقه على html[data-rtheme]. */
(function(){
  var KEY='rtheme.v1';
  var LIST=[
    {id:'cream-navy',      n:'كريمي ونيڤي',      bg:'#FAF8F5', card:'#FFFFFF', ink:'#1B263B', pri:'#800F2F'},
    {id:'soft-cream',      n:'كريمي وناعم',      bg:'#FFFDF7', card:'#F1F5F9', ink:'#0F172A', pri:'#1D3557'},
    {id:'light-burgundy',  n:'فاتح نبيتي',        bg:'#FFF6F1', card:'#FFFFFF', ink:'#3D1024', pri:'#742747'},
    {id:'dark-burgundy',   n:'غامق نبيتي',        bg:'#1E080B', card:'#381420', ink:'#FEF3ED', pri:'#CEA17A'},
    {id:'warm-dark',       n:'غامق دافي',         bg:'#1E1528', card:'#292035', ink:'#FFF8F2', pri:'#C79E72'}
  ];
  function get(){ try{ return localStorage.getItem(KEY)||'cream-navy'; }catch(e){ return 'cream-navy'; } }
  function set(id){ try{ localStorage.setItem(KEY,id); }catch(e){} apply(id); paint(); }
  function apply(id){
    var ok=LIST.some(function(t){return t.id===id;})?id:'cream-navy';
    document.documentElement.setAttribute('data-rtheme',ok);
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
    LIST.forEach(function(t){
      var b=document.createElement('button');
      b.type='button'; b.className='rt-chip'; b.setAttribute('data-rt',t.id);
      b.innerHTML='<span class="rt-sw" style="background:'+t.bg+';border-color:'+t.pri+'"></span>'+t.n;
      b.onclick=function(){ set(t.id); };
      wrap.appendChild(b);
    });
    var lbl=document.createElement('span');
    lbl.className='lbl'; lbl.textContent='ثيمات تقى';
    host.parentNode.insertBefore(lbl, host);
    host.parentNode.insertBefore(wrap, host);
    paint();
    return true;
  }
  apply(get());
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
