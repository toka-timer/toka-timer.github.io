/* 26-sidebar-order — مستخرج من index_v372.html سطر 6998. وظايف: again, reorder */
/* ترتيب القايمة الجانبية: الإعدادات ونقل البيانات، وبعدها ركن الدين، وبعدها ركن المذاكرة */
(function(){
  var GROUPS = [
    ['setup','xfer'],
    ['quran','ask','mushaf','prayer','hudoo','deen','adhkar'],
    ['timer','tasks','remind','guide','rooms','review','cal','himma','exam','mk','wb']
  ];
  function reorder(){
    var d = document.getElementById('drawer');
    if (!d) return false;
    var btns = {};
    [].forEach.call(d.querySelectorAll('.dritem'), function(b){
      var k = b.getAttribute('data-go');
      if (k && !btns[k]) btns[k] = b;
    });
    if (!btns.setup || !btns.timer) return false;
    var known = {};
    GROUPS.forEach(function(g){ g.forEach(function(k){ known[k] = 1; }); });
    Object.keys(btns).forEach(function(k){
      if (!known[k]) { known[k] = 1; GROUPS[2].push(k); }
    });
    [].forEach.call(d.querySelectorAll('.drsep'), function(x){ x.remove(); });
    [].forEach.call(d.querySelectorAll('div'), function(x){
      if (x.parentNode !== d) return;
      if (x.classList.contains('drsep')) return;
      if (x.querySelector('.dritem')) return;
      if ((x.textContent || '').trim()) return;
      x.remove();
    });
    var last = d.querySelector('h3');
    if (!last) { last = document.createElement('div'); d.insertBefore(last, d.firstChild); }
    GROUPS.forEach(function(group, gi){
      if (gi > 0) {
        var sep = document.createElement('div');
        sep.className = 'drsep';
        d.insertBefore(sep, last.nextSibling);
        last = sep;
      }
      group.forEach(function(k){
        var b = btns[k];
        if (!b) return;
        d.insertBefore(b, last.nextSibling);
        last = b;
      });
    });
    return true;
  }
  window.__reorderDrawer = reorder;
  var tries = 0;
  (function again(){
    if (!reorder() && tries++ < 40) return setTimeout(again, 150);
    setTimeout(reorder, 1200);
    setTimeout(reorder, 3000);
  })();
})();
