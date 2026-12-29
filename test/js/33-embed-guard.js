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
