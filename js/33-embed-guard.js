/* 33-embed-guard — باتش ثابت لمسارات يوتيوب داخل التطبيق.
   بيتنفذ بعد أي ملف تاني، وبيشتغل على أي iframe يوتيوب بيتضاف للصفحة
   (المعسكرات، خلّص بدري، أي حاجة جاية) — فمش بيضيع لو ملف الداتا اتولد من جديد. */
(function(){
  var ALLOW='autoplay; encrypted-media; picture-in-picture; gyroscope; clipboard-write; web-share; fullscreen';
  function fix(fr){
    try{
      var src=fr.getAttribute('src')||'';
      if(src.indexOf('youtube')<0 && src.indexOf('youtu.be')<0) return;
      fr.setAttribute('allow', ALLOW);
      fr.setAttribute('referrerpolicy','origin-when-cross-origin');
      if(!fr.hasAttribute('allowfullscreen')) fr.setAttribute('allowfullscreen','');
      if(src.indexOf('origin=')<0){
        var sep=src.indexOf('?')>-1?'&':'?';
        fr.setAttribute('src', src+sep+'origin='+encodeURIComponent(location.origin));
      }
    }catch(e){}
  }
  function scan(root){
    if(!root) return;
    if(root.tagName==='IFRAME') fix(root);
    var l=(root.querySelectorAll?root.querySelectorAll('iframe'):[]);
    for(var i=0;i<l.length;i++) fix(l[i]);
  }
  scan(document);
  try{
    new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        var m=ms[i];
        if(m.addedNodes) for(var j=0;j<m.addedNodes.length;j++) scan(m.addedNodes[j]);
      }
    }).observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
})();

/* 30 Dec: حماية أسماء الأقسام — أي ch مش في القايمة المعتمدة بيتصحح تلقائيًا.
   بيشتغل بعد ما ملف المعسكرات يتحمل، فمش بيضيع لو الملف اتولد من جديد. */
(function(){
  var MAP=[
    [/التانية|التانى/g,'الثانية'],[/التالتة|التالت/g,'الثالثة'],[/الاولى/g,'الأولى'],[/التانى/g,'الثاني']
  ];
  var ORDER={'الدرس التمهيدي':-1,'الأول':1,'الثاني':2,'الثالث':3,'الرابع':4,'الخامس':5,'السادس':6,'السابع':7,'الثامن':8};
  function fix(ch){
    var c=String(ch||'').trim();
    MAP.forEach(function(p){ c=c.replace(p[0],p[1]); });
    if(/تمهيدي/.test(c)) return 'الدرس التمهيدي';
    var m=c.match(/الوحدة\s+(الأولى|الثانية|الثالثة|الرابعة|الخامسة)/);
    if(m) return 'الوحدة '+m[1];
    m=c.match(/(?:الباب|الفصل)\s+(الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن)/);
    if(m) return 'الباب '+m[1];
    m=c.match(/Unit\s*(\d+)/);
    if(m) return 'Unit '+m[1];
    return c||'مراجعات';
  }
  function rank(ch){
    if(ch==='مراجعات') return 900;
    if(/تمهيدي/.test(ch)) return -1;
    var m=String(ch).match(/(الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن)/);
    if(m) return ORDER[m[1]];
    m=String(ch).match(/Unit\s*(\d+)/);
    if(m) return +m[1];
    return 500;
  }
  function apply(){
    var C=window.TC_ITEMS; if(!C||!C.length) return false;
    var seen={}, out=[];
    C.forEach(function(x){
      x.ch=fix(x.ch);
      var v=String(x.url||'').split('/').pop().split('?')[0].split('&')[0];
      if(seen[v]) return; seen[v]=1; out.push(x);
    });
    out.sort(function(a,b){ return a.subject===b.subject ? rank(a.ch)-rank(b.ch) : 0; });
    window.TC_ITEMS=out;
    return true;
  }
  var tries=0;
  (function loop(){
    if(apply() || ++tries>40) return;
    setTimeout(loop,250);
  })();
})();

/* ===== فلتر تكرار شامل: نفس الفيديو في الركنين + نفس العنوان بعد التطبيع ===== */
(function(){
  function nrm(s){
    s=String(s||'');
    s=s.replace(/[\u064B-\u0652\u0670\u0640]/g,'');
    s=s.replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
    s=s.replace(/[^\w\u0600-\u06FF ]/g,' ');
    return s.replace(/\s+/g,' ').trim();
  }
  var CAMP=/معسكر|مراجعه|امتحان|كامل|ليله|نصف|شامل|استرشادي|ورشه|مراجعات/;
  var tries=0;
  (function loop(){
    var H=window.HIMMA_SUBJECTS, C=window.TC_ITEMS;
    if(!H||!C){ if(++tries<40) setTimeout(loop,250); return; }
    // 1) نفس الـvideoId في الركنين
    var byId={};
    C.forEach(function(x){
      var v=String(x.url||'').split('/').pop().split('?')[0];
      if(v) (byId[v]=byId[v]||[]).push(x);
    });
    var dropC=[];
    H.forEach(function(sub){ (sub.teachers||[]).forEach(function(t){ (t.chapters||[]).forEach(function(ch){
      ch.vids=(ch.vids||[]).filter(function(v){
        var id=String(v[0]).split('&')[0], camps=byId[id];
        if(!camps) return true;
        var same=camps.filter(function(x){ return nrm(x.subject)===nrm(sub.n); });
        if(!same.length) return true;
        if(CAMP.test(nrm(v[1]))){ return false; } // يفضل في المعسكرات (والمعسكر بيفضل مكانه)
        return true; // يفضل في خلّص بدري
      });
    }); }); });
    window.TC_ITEMS=C.filter(function(x){ return dropC.indexOf(x)<0; });
    // 2) نفس العنوان بعد التطبيع عند نفس المدرس ونفس القسم
    H.forEach(function(sub){ (sub.teachers||[]).forEach(function(t){ (t.chapters||[]).forEach(function(ch){
      var seen={}, out=[];
      (ch.vids||[]).forEach(function(v){ var k=nrm(v[1]); if(seen[k]) return; seen[k]=1; out.push(v); });
      ch.vids=out;
    }); }); });
    var seenC={}, outC=[];
    window.TC_ITEMS.forEach(function(x){
      var k=nrm(x.subject)+'|'+nrm(x.teacher)+'|'+nrm(x.ch)+'|'+nrm(String(x.note||'').split('|')[0])+'|'+String(x.url||'').split('/').pop().split('?')[0];
      if(seenC[k]) return; seenC[k]=1; outC.push(x);
    });
    window.TC_ITEMS=outC;
  })();
})();
