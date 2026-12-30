/* 07-adhkar-popup — مستخرج من index_v372.html سطر 3539. وظايف: addCard, paint, shownIdx, start, stop, sync */
/* adhkar popup: in-app only, every 10 min while the app is open, max 5 cards, stays until ticked */
(function(){
var DKR_MS = 600000, MAX = 5;
var DATA = [{"t": "اللَّهُمَّ أَنْتَ رَبِّي، لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَىَّ وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ", "s": "البخاري 6306"}, {"t": "كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي الْمِيزَانِ، حَبِيبَتَانِ إِلَى الرَّحْمَنِ، سُبْحَانَ اللَّهِ الْعَظِيمِ، سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", "s": "البخاري 6406"}, {"t": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", "s": "مسلم 2691، البخاري 6405"}, {"t": "لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَىْءٍ قَدِيرٌ", "s": "مسلم 2693، البخاري 6403، البخاري 3293"}, {"t": "سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلاَ إِلَهَ إِلاَّ اللَّهُ وَاللَّهُ أَكْبَرُ", "s": "مسلم 2695، مسلم 2137"}, {"t": "لاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللَّهِ", "s": "البخاري 4205، مسلم 2704"}, {"t": "لاَ إِلَهَ إِلاَّ اللَّهُ الْعَظِيمُ الْحَلِيمُ، لاَ إِلَهَ إِلاَّ اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لاَ إِلَهَ إِلاَّ اللَّهُ رَبُّ السَّمَوَاتِ، وَرَبُّ الأَرْضِ، وَرَبُّ الْعَرْشِ الْكَرِيمِ", "s": "البخاري 6346، مسلم 2730"}, {"t": "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", "s": "البخاري 6324"}, {"t": "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ", "s": "البخاري 6307"}, {"t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ زَوَالِ نِعْمَتِكَ وَتَحَوُّلِ عَافِيَتِكَ وَفُجَاءَةِ نِقْمَتِكَ وَجَمِيعِ سَخَطِكَ", "s": "مسلم 2739"}, {"t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ شَرِّ مَا عَمِلْتُ وَمِنْ شَرِّ مَا لَمْ أَعْمَلْ", "s": "مسلم 2716"}, {"t": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى", "s": "مسلم 2721"}, {"t": "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", "s": "البخاري 4522"}, {"t": "سُبْحَانَكَ اللَّهُمَّ رَبَّنَا وَبِحَمْدِكَ، اللَّهُمَّ اغْفِرْ لِي", "s": "البخاري 794، مسلم 484"}, {"t": "اللَّهُمَّ بَاعِدْ بَيْنِي وَبَيْنَ خَطَايَاىَ كَمَا بَاعَدْتَ بَيْنَ الْمَشْرِقِ وَالْمَغْرِبِ، اللَّهُمَّ نَقِّنِي مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الأَبْيَضُ مِنَ الدَّنَسِ، اللَّهُمَّ اغْسِلْ خَطَايَاىَ بِالْمَاءِ وَالثَّلْجِ", "s": "البخاري 744"}, {"t": "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ، وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ", "s": "البخاري 6357، مسلم 406"}, {"t": "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ", "s": "مسلم 713"}, {"t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لاَ يَنْفَعُ وَمِنْ قَلْبٍ لاَ يَخْشَعُ وَمِنْ نَفْسٍ لاَ تَشْبَعُ وَمِنْ دَعْوَةٍ لاَ يُسْتَجَابُ لَهَا", "s": "مسلم 2722"}, {"t": "اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا", "s": "البخاري 6316"}, {"t": "اللَّهُمَّ اغْفِرْ لِي وَارْحَمْنِي وَاهْدِنِي وَارْزُقْنِي", "s": "مسلم 2697"}, {"t": "اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي", "s": "مسلم 2725"}, {"t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ وَمِنْ عَذَابِ الْقَبْرِ وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ", "s": "مسلم 588"}, {"t": "اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا وَلاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ، وَارْحَمْنِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ", "s": "البخاري 834"}, {"t": "اللَّهُمَّ مُصَرِّفَ الْقُلُوبِ صَرِّفْ قُلُوبَنَا عَلَى طَاعَتِكَ", "s": "مسلم 2655"}, {"t": "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ", "s": "البخاري 6369"}, {"t": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ", "s": "مسلم 2726"}];
var on = read('adhkar-on.v1', true), idx = read('adhkar-idx.v1', 0), timer = null;
var layer = document.getElementById('dkrLayer'), stack = document.getElementById('dkrStack'), btn = document.getElementById('dkrBtn');
function sync(){
  var n = stack.children.length; layer.classList.toggle('on', n > 0);
  for (var i = 0; i < n; i++) {
    var c = stack.children[i], k = n - 1 - i; /* k = 0 is the newest, on top */
    c.style.zIndex = i + 1; c.classList.toggle('back', k > 0);
    c.style.transform = k ? 'translateY(' + (-k * 12) + 'px) scale(' + (1 - k * 0.04) + ')' : '';
    var old = c.querySelector('.dkrCnt'); if (old) old.parentNode.removeChild(old);
  }
  if (n > 1) { var top = stack.children[n - 1], cn = document.createElement('div'); cn.className = 'dkrCnt'; cn.textContent = n + ' أذكار'; top.appendChild(cn); }
}
function shownIdx(){ var r = []; for (var i = 0; i < stack.children.length; i++) r.push(+stack.children[i].getAttribute('data-i')); return r; }
function addCard(){
  if (stack.children.length >= MAX) return;
  var cur = shownIdx(), tries = 0;
  while (cur.indexOf(idx % DATA.length) >= 0 && tries++ < DATA.length) idx++;
  var i = idx % DATA.length; idx = (idx + 1) % DATA.length; store('adhkar-idx.v1', idx);
  var d = DATA[i], c = document.createElement('div'); c.className = 'dkrCard'; c.setAttribute('data-i', i);
  var b = document.createElement('div'); b.className = 'dkrBody';
  var t = document.createElement('div'); t.className = 'dkrTxt' + (d.t.length > 110 ? ' long' : ''); t.textContent = d.t;
  var s = document.createElement('div'); s.className = 'dkrSrc'; s.textContent = 'المصدر: ' + d.s;
  b.appendChild(t); b.appendChild(s);
  var k = document.createElement('button'); k.className = 'dkrTick'; k.setAttribute('aria-label', 'تم'); k.textContent = '✓';
  k.onclick = function(){ c.classList.add('out'); setTimeout(function(){ if (c.parentNode) c.parentNode.removeChild(c); sync(); }, 260); };
  c.appendChild(b); c.appendChild(k); stack.appendChild(c); sync();
  
}
function start(){ stop(); if (on) timer = setInterval(addCard, DKR_MS); }
function stop(){ if (timer) { clearInterval(timer); timer = null; } }
function paint(){ btn.textContent = on ? 'الأذكار: شغّالة ✓' : 'الأذكار: مقفولة'; }
btn.onclick = function(){ on = !on; store('adhkar-on.v1', on); paint(); if (!on) { stack.innerHTML = ''; sync(); stop(); } else start(); };
paint(); start();
window.__dkrAdd = addCard;
})();
