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
  window.RT_THEMES={list:LIST, get:get, set:set};
})();
