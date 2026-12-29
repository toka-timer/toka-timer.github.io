/* 10-books — مستخرج من index_v372.html سطر 3846. وظايف: bmBtn, bms, db, dbCount, dbGet, dl, dlState, getGz, gunzip, idx, lst, meta, next, pre … */
(function(){
var M=null,page=read('mushaf-page.v1',1),zoom=0,ZS=[100,150,220],cur=0,tabs='s';
var $m=function(i){return document.getElementById(i);};
var AR=function(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];});};
function db(){return new Promise(function(res,rej){var r=indexedDB.open('mushaf-db',1);r.onupgradeneeded=function(){r.result.createObjectStore('pages');};r.onsuccess=function(){res(r.result);};r.onerror=function(){rej(r.error);};});}
function dbGet(p){return db().then(function(d){return new Promise(function(res){var q=d.transaction('pages').objectStore('pages').get(p);q.onsuccess=function(){res(q.result||null);};q.onerror=function(){res(null);};});}).catch(function(){return null;});}
function dbCount(){return db().then(function(d){return new Promise(function(res){var q=d.transaction('pages').objectStore('pages').count();q.onsuccess=function(){res(q.result);};q.onerror=function(){res(0);};});}).catch(function(){return 0;});}
function meta(){if(M)return Promise.resolve(M);return fetch('mushaf/meta.json').then(function(r){return r.json();}).then(function(m){M=m;return m;});}
function gunzip(buf){var s=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));return new Response(s).blob();}
function getGz(p){return dbGet(p).then(function(g){if(g)return g;return meta().then(function(m){var x=m.idx[p-1],u='mushaf/pk'+String(x[0]).padStart(2,'0')+'.bin';
 return fetch(u,{headers:{Range:'bytes='+x[1]+'-'+(x[1]+x[2]-1)}}).then(function(r){if(r.status===206)return r.arrayBuffer();return r.arrayBuffer().then(function(b){return b.slice(x[1],x[1]+x[2]);});});});});}
var url=null;
function show(p){
 p=Math.max(1,Math.min(604,p));page=p;cur++;var my=cur;store('mushaf-page.v1',p);
 $m('mPg').textContent='صفحة '+AR(p)+' / ٦٠٤';
 $m('mMsg').style.display='block';$m('mMsg').textContent='بيتحمّل…';$m('mImg').style.display='none';
 getGz(p).then(gunzip).then(function(b){if(my!==cur)return;var t=b.slice(0,b.size,'image/svg+xml');var u=URL.createObjectURL(t);var im=$m('mImg');im.onload=function(){if(my!==cur)return;$m('mMsg').style.display='none';im.style.display='block';if(url)URL.revokeObjectURL(url);url=u;};im.src=u;
  bmBtn();pre(p+1);}).catch(function(){if(my===cur){$m('mMsg').textContent='مقدرتش أحمّل الصفحة. اتأكدي من النت أو نزّلي المصحف.';}});
}
function pre(p){if(p<=604)getGz(p).catch(function(){});}
function bms(){return read('mushaf-bm.v1',[]);}
function bmBtn(){var on=bms().indexOf(page)>=0;$m('mBm').textContent=on?'🔖 شيلي العلامة':'🔖 علّمي الصفحة';}
function setZoom(z){zoom=z%3;$m('mImg').style.width=ZS[zoom]+'%';$m('mZoom').textContent='🔍 '+AR(['1','1.5','2.2'][zoom]).replace('.','٫')+'×';}
function lst(){var m=M,h='',L=$m('mList');
 function row(a,b,p){h+='<button data-p="'+p+'"><span>'+a+'</span><small>'+b+'</small></button>';}
 if(tabs==='s')m.s.forEach(function(s){row(AR(s[0])+'. '+s[1],'ص '+AR(s[2]),s[2]);});
 if(tabs==='j')m.j.forEach(function(p,i){row('الجزء '+AR(i+1),'ص '+AR(p),p);});
 if(tabs==='h')m.h.forEach(function(p,i){row('الحزب '+AR(i+1),'ص '+AR(p),p);});
 if(tabs==='b'){var b=bms().slice().sort(function(a,c){return a-c;});if(!b.length)h='<p class="cap" style="padding:14px">لسه مفيش علامات. دوسي «علّمي الصفحة» وإنتي في أي صفحة.</p>';b.forEach(function(p){row('🔖 صفحة '+AR(p),'',p);});}
 L.innerHTML=h;}
function idx(open){$m('mIdx').style.display=open?'block':'none';if(open)meta().then(lst);}
function dlState(){dbCount().then(function(n){$m('mDlTxt').textContent=n>=604?' المصحف كله متنزّل على جهازك وبيشتغل من غير نت ✓':(n?' متنزّل '+AR(n)+' من ٦٠٤ صفحة. ':' مفيش حاجة بتتنزّل لوحدها. دوسي الزرار مرة واحدة والمصحف كله يفضل على جهازك. ');if(n>=604)$m('mDlBtn').style.display='none';});}
function dl(){var btn=$m('mDlBtn'),bar=$m('mDl'),fill=bar.firstChild;btn.disabled=true;bar.style.display='block';
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}
 meta().then(function(m){var k=0,done=0;
  function next(){if(k>=m.packs){return;}var i=k++;return fetch('mushaf/pk'+String(i).padStart(2,'0')+'.bin').then(function(r){return r.arrayBuffer();}).then(function(buf){
   return db().then(function(d){return new Promise(function(res,rej){var tx=d.transaction('pages','readwrite'),os=tx.objectStore('pages');
    for(var p=i*m.per+1;p<=Math.min(604,(i+1)*m.per);p++){var x=m.idx[p-1];os.put(buf.slice(x[1],x[1]+x[2]),p);}
    tx.oncomplete=res;tx.onerror=function(){rej(tx.error);};});});}).then(function(){done++;fill.style.width=Math.round(done/m.packs*100)+'%';$m('mDlTxt').textContent=' بيتنزّل… '+AR(Math.round(done/m.packs*100))+'٪ ';return next();});}
  return next();}).then(function(){dlState();btn.disabled=false;}).catch(function(){btn.disabled=false;$m('mDlTxt').textContent=' التنزيل وقف (النت أو المساحة). اللي اتنزّل اتحفظ، دوسي تاني تكمّلي. ';});}
function wird(){var t=read('mushaf-wird.v1',{on:false,t:'20:00',d:''}),W=$m('mWird');W.style.display='none';
 if(!t.on)return;var n=new Date(),hm=String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');
 if(hm>=t.t&&t.d!==todayKey()){W.style.display='block';W.innerHTML='🌙 جه وقت وردك. كمّلي من صفحة '+AR(page)+'. <button class="outline" id="mWok" style="margin:8px 0 0">تمام</button>';$m('mWok').onclick=function(){t.d=todayKey();store('mushaf-wird.v1',t);W.style.display='none';};}}
window.renderMushaf=function(){meta().then(function(){show(page);dlState();var t=read('mushaf-wird.v1',{on:false,t:'20:00',d:''});$m('mWTime').value=t.t;$m('mWOn').checked=t.on;wird();});};
$m('mNext').onclick=function(){show(page+1);};$m('mPrev').onclick=function(){show(page-1);};
$m('mZoom').onclick=function(){setZoom(zoom+1);};
$m('mBm').onclick=function(){var b=bms(),i=b.indexOf(page);if(i>=0)b.splice(i,1);else b.push(page);store('mushaf-bm.v1',b);bmBtn();};
$m('mIdxBtn').onclick=function(){idx(true);};$m('mIdxX').onclick=function(){idx(false);};
$m('mIdx').addEventListener('click',function(e){if(e.target===$m('mIdx'))idx(false);});
$m('mIdx').querySelector('.tabs').onclick=function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-k');if(!k)return;tabs=k;var bs=this.children;for(var i=0;i<bs.length;i++)bs[i].classList.toggle('sel',bs[i]===e.target);lst();};
$m('mList').onclick=function(e){var b=e.target.closest('button');if(!b)return;idx(false);show(+b.getAttribute('data-p'));window.scrollTo(0,0);};
$m('mDlBtn').onclick=dl;
function wsave(){var t=read('mushaf-wird.v1',{on:false,t:'20:00',d:''});t.t=$m('mWTime').value||'20:00';t.on=$m('mWOn').checked;t.d='';store('mushaf-wird.v1',t);wird();}
$m('mWTime').onchange=wsave;$m('mWOn').onchange=wsave;
var sx=null;$m('mWrap').addEventListener('touchstart',function(e){sx=zoom===0&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
$m('mWrap').addEventListener('touchend',function(e){if(!sx)return;var dx=e.changedTouches[0].clientX-sx[0],dy=e.changedTouches[0].clientY-sx[1];sx=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))show(page+(dx>0?1:-1));},{passive:true});
})();
