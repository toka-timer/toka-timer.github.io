/* 05-visit-counter — مستخرج من index_v372.html سطر 3398. وظايف: go */
/* visit counter: GoatCounter, cookie-less, online only, after page is ready */
(function(){ try {
  function go(){ try {
    if (!navigator.onLine) return;
    if (document.getElementById('gcjs')) return;
    var g = document.createElement('script');
    g.id = 'gcjs'; g.async = true;
    g.setAttribute('data-goatcounter', 'https://toka-timer.goatcounter.com/count');
    g.src = 'https://gc.zgo.at/count.js';
    document.body.appendChild(g);
    fetch('https://toka-timer.goatcounter.com/counter/TOTAL.json').then(function(r){return r.json();}).then(function(d){
      var n = d && (d.count_unique || d.count); var el = document.getElementById('visCnt');
      if (n && el && String(n) !== '0') { el.textContent = 'عدد الزيارات لحد دلوقتي: ' + n + '.'; el.style.display = ''; }
    }).catch(function(){});
  } catch(e) {} }
  /* test build: visit counter disabled */
} catch(e) {} })();
