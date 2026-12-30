/* 25-data-transfer — مستخرج من index_v372.html سطر 6984. وظايف:  */
/* تبويب نقل البيانات */
(function(){
  var prev = window.showTab;
  window.showTab = function(t){
    try {
      var x = document.getElementById('tabXfer');
      if (x) x.style.display = (t === 'xfer') ? 'block' : 'none';
      if (t === 'xfer') window.scrollTo(0, 0);
    } catch(e){}
    if (typeof prev === 'function') return prev.apply(this, arguments);
  };
})();
