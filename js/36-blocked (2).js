/* 36-blocked — فيديوهات يوتيوب اللي صاحبها قافل التضمين.
   بتفضل ظاهرة في القوائم بعلامة واضحة، ولما الطالب يدوس عليها بتفتح على يوتيوب
   في تاب جديد بدل ما يعمل مشغل جوه التطبيق يفشل. */
(function(){
  var B = {"7xL_cZbnXl8":1,"Rv7KiK_J7PQ":1,"zADTW40akf0":1,"EuLdjEANST4":1,"yUS119v9fqI":1,"WKqO4AaalaI":1,"T7oU5s7CUCw":1,"AtRiEIeULyY":1,"igQzRK83GZ4":1,"SZRrYZ7CQao":1,"P7OhwqtHcbg":1,"KHmTwNpWlNU":1,"6qVwWEsnhkU":1,"p3utLRLtUo4":1,"kqCCTibjxxY":1,"oMkPYV7WCz4":1,"eMRFFFmfOXU":1,"k_p-cziWF-s":1,"UyMexTpuciI":1,"K0gzeobWvmo":1,"IkMDTJrcXFM":1,"SIexIUt_U7M":1,"kZeeidDExX0":1,"xxG6AxZ4Q7k":1,"AF29dpIiZGk":1,"QhcW1nGucY8":1,"MfbO3Ejqw9U":1,"xMOJ6OwVJ-0":1,"QhxyxWET_UU":1,"yQJt0HaXcSk":1,"QVzeHcOfgMw":1,"VEjxFNVtZ5k":1,"RXXBRAnBpwY":1,"5weKttgYdv4":1,"GRPGoodkBVI":1,"FkPeVGDGTT0":1,"nafwrq9iu6Q":1,"CaWBgpG4q-M":1,"KZGkIIFk8DQ":1,"8qWumqbCEfo":1,"6g43gZtEKZw":1,"DTB-ujXgVig":1,"WiaL-1_Bd_w":1,"bA1tDh0jcJM":1,"hL4IsoXuRwI":1,"C3FePYI76bg":1,"yeNAQOvv88k":1,"o87l2ldP2zs":1,"4exkyk9YBRI":1,"qfab-ED23l0":1,"wRVah82VJrU":1,"fZn7jZG8iIQ":1,"PvBSYpowyIg":1,"plVANfksnoc":1,"Ur6RsltdntA":1,"rNuAPxO7IVw":1,"ljAaM5LMc1M":1,"8-2UjKYoK-M":1,"S4cu1JSZ5n8":1,"PR2NclyL6wA":1,"y-AVfqB045s":1,"VkyoamfuaiY":1,"O_oC-rYHkHY":1,"nkiedyuj6K0":1,"YopCtfMJlBQ":1,"WdacYVE37vo":1,"mlFwlLGnac4":1,"WiZEZWKRzJE":1,"rG-Bspvybxo":1,"Sjra2RakTyg":1,"3zsA4Qwrtao":1,"_AZIWc-i7PM":1,"aVUljttie1I":1,"SKGCVgxy9os":1,"mCyJ9kFL8TU":1,"bCdmIE8jaUs":1,"aQKQzjczrh0":1,"JWbfMs48klM":1,"4Tnh8wmSTz4":1,"h-bsEJ06e2k":1,"kFpDxjrYrwA":1,"DAhkZIC3yak":1,"zku3IIyAVio":1,"AT9r-C4P_gA":1,"YciXg_15xfw":1,"cVcWy446wSw":1,"NNv50nc-XqA":1,"uKNbvn68AKA":1,"eUxm6rbKQZU":1,"CRbHG40ayAA":1,"FiAkaOupuqU":1,"WZycI0HfX6E":1,"N8vMOhMebJI":1,"hER83zqIDd0":1,"PX5WWriN3Eo":1,"_VN6R3a_VuQ":1,"ppqJfMzCc6c":1,"9I2M9POSOuc":1,"we3bRPS2YFY":1,"nOja8ApbeHQ":1,"Y05ypSXSYAs":1,"ZH8kWaBLwIA":1};
  function ytUrl(id){ return 'https://youtu.be/'+id; }
  function injectCss(){
    if(document.getElementById('rtBlkCss')) return;
    var s=document.createElement('style'); s.id='rtBlkCss';
    s.textContent=
      '.rt-blk{position:relative}'+
      '.rt-blk-badge{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:800;'+
        'background:#FFF3CD;color:#7A4E00;border:1px solid #E0B54A;border-radius:999px;padding:2px 8px;margin-inline-start:6px;vertical-align:middle;white-space:nowrap}'+
      '.rt-blk .hmplay,.rt-blk .tcplay{opacity:.85}';
    document.head.appendChild(s);
  }
  function idOf(el){
    var v=el.getAttribute&&el.getAttribute('data-v'); if(v) return v;
    var u=el.getAttribute&&el.getAttribute('data-u');
    if(u){ var mu=u.match(/youtu\.be\/([A-Za-z0-9_-]{11})/)||u.match(/[?&]v=([A-Za-z0-9_-]{11})/); if(mu) return mu[1]; }
    var oc=el.getAttribute&&el.getAttribute('onclick'); if(!oc) return null;
    var m=oc.match(/youtu\.be\/([A-Za-z0-9_-]{11})/)||oc.match(/[?&]v=([A-Za-z0-9_-]{11})/);
    return m?m[1]:null;
  }
  function decorate(){
    try{
    injectCss();
    var els=document.querySelectorAll('[data-v], [data-u*="youtu"], [onclick*="youtu"]');
    for(var i=0;i<els.length;i++){
      var el=els[i];
      var id=idOf(el); if(!id||!B[id]) continue;
      var host=el.closest('li, .hmlitem, .tcitem, .tccard, .row')||el;
      if(host.getAttribute('data-rtblk')==='1') continue;
      host.setAttribute('data-rtblk','1'); host.classList.add('rt-blk');
      var b=document.createElement('span'); b.className='rt-blk-badge'; b.textContent='بتتفتح على يوتيوب ↗';
      var anchor=el.parentNode||host;
      try{ anchor.appendChild(b); }catch(e){ try{ host.appendChild(b); }catch(e2){} }
    }
    }catch(e){ if(window.console&&console.warn) console.warn('rt-blocked',e); }
  }
  document.addEventListener('click',function(ev){
    var el=ev.target.closest&&ev.target.closest('[data-v], [data-u*="youtu"], [onclick*="youtu"]');
    if(!el) return;
    var id=idOf(el); if(!id||!B[id]) return;
    ev.preventDefault(); ev.stopPropagation();
    window.open(ytUrl(id),'_blank','noopener');
  },true);
  try{ new MutationObserver(function(){ decorate(); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',decorate); else decorate();
  setInterval(decorate,1500);
  window.RT_BLOCKED=B;
})();
