/* 27-complaints — مستخرج من index_v372.html سطر 7059. وظايف: again, ar, boot, bumpUsed, dayKey, deviceId, draw, drawer, g, hook, lsGet, lsSet, refresh, say … */
/* ===== بوكس الشكاوى والاقتراحات ===== */
(function(){
  var TAB = 'feedback';
  var MAX = 1000;
  var LIMIT = 5;
  var VER = '31';
  var API = 'https://rafeeq-feedback.toka14361.workers.dev/api/feedback';

  function g(id){ return document.getElementById(id); }
  function lsGet(k, d){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
  function lsSet(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function ar(n){ return String(n).replace(/[0-9]/g, function(c){ return '٠١٢٣٤٥٦٧٨٩'[+c]; }); }

  function deviceId(){
    var id = lsGet('fb-dev.v1', '');
    if (id && /^[a-z0-9]{8,24}$/.test(id)) return id;
    var abc = 'abcdefghijklmnopqrstuvwxyz0123456789', s = '';
    try {
      var b = new Uint8Array(12);
      (window.crypto || window.msCrypto).getRandomValues(b);
      for (var i = 0; i < b.length; i++) s += abc[b[i] % abc.length];
    } catch(e) { s = Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 6); }
    s = s.replace(/[^a-z0-9]/g, '').slice(0, 16);
    lsSet('fb-dev.v1', s);
    return s;
  }

  function dayKey(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function usedToday(){ var o = lsGet('fb-sent.v1', null); if (!o || o.d !== dayKey()) return 0; return o.n | 0; }
  function bumpUsed(){ lsSet('fb-sent.v1', { d: dayKey(), n: usedToday() + 1 }); }

  var kind = 'شكوى';

  function style(){
    if (g('fbStyle')) return;
    var st = document.createElement('style');
    st.id = 'fbStyle';
    st.textContent = ''
      + '#tabFeedback{max-width:560px;margin:0 auto}'
      + '#tabFeedback h1{font-size:22px;margin-bottom:6px}'
      + '#tabFeedback .fbintro{color:var(--ink2);font-size:13px;line-height:1.9;margin-bottom:16px}'
      + '.fbseg{display:flex;gap:8px;margin-bottom:14px}'
      + '.fbseg button{flex:1;font-family:inherit;font-size:15px;font-weight:700;padding:12px 8px;border-radius:13px;border:1.5px solid var(--hair);background:#fff;color:var(--ink2)}'
      + '.fbseg button.on{background:var(--teal);border-color:var(--teal);color:#fff}'
      + 'body.dark .fbseg button{background:#201c26;border-color:#3a3340;color:#d9d3e3}'
      + 'body.dark .fbseg button.on{background:var(--teal);border-color:var(--teal);color:#fff}'
      + '#fbText{width:100%;min-height:150px;border:1px solid var(--hair);border-radius:14px;padding:13px 15px;font-size:16px;font-family:inherit;line-height:1.9;resize:vertical;box-sizing:border-box;direction:rtl;background:#fff;color:var(--ink)}'
      + 'body.dark #fbText{background:#201c26;color:#e9e4ee;border-color:#3a3340}'
      + '.fbbar{display:flex;justify-content:space-between;align-items:center;margin:8px 2px 12px;font-size:12px;color:var(--ink2)}'
      + '#fbSend{width:100%;background:var(--teal);color:#fff;border:none;border-radius:14px;padding:15px;font-size:16px;font-weight:800;font-family:inherit}'
      + '#fbSend:disabled{opacity:.5}'
      + '#fbMsg{font-size:13px;line-height:1.9;margin-top:12px;min-height:22px;text-align:center}'
      + '#fbMsg.ok{color:#1e7a5f;font-weight:700}'
      + '#fbMsg.err{color:#b3453c;font-weight:700}'
      + '.fbfoot{font-size:11px;color:var(--ink2);line-height:1.9;margin-top:18px;text-align:center;opacity:.85}';
    document.head.appendChild(st);
  }

  function section(){
    if (g('tabFeedback')) return;
    var s = document.createElement('div');
    s.id = 'tabFeedback';
    s.style.display = 'none';
    s.innerHTML = ''
      + '<h1>📮 الشكاوى والاقتراحات</h1>'
      + '<p class="fbintro">قولي إيه اللي مش عاجبك أو إيه اللي نفسك يتضاف. الرسالة بتوصل لصاحبة التطبيق على تليجرام — من غير اسمك ولا إيميلك ولا رقمك.</p>'
      + '<div class="fbseg"><button type="button" data-t="شكوى" class="on">شكوى</button><button type="button" data-t="اقتراح">اقتراح</button></div>'
      + '<textarea id="fbText" maxlength="' + MAX + '" placeholder="اكتبي هنا… (١٠٠٠ حرف بالكتير)"></textarea>'
      + '<div class="fbbar"><span id="fbCount">٠ / ١٠٠٠</span><span id="fbLeft"></span></div>'
      + '<button type="button" id="fbSend">ابعت</button>'
      + '<p id="fbMsg" class="cap"></p>'
      + '<p class="fbfoot">٥ رسايل في اليوم لكل جهاز. مفيش بيانات شخصية بتتبعت.</p>';
    (document.querySelector('main') || document.body).appendChild(s);

    var seg = s.querySelector('.fbseg');
    seg.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('button[data-t]') : null;
      if (!b) return;
      kind = b.getAttribute('data-t');
      [].forEach.call(seg.querySelectorAll('button'), function(x){ x.classList.toggle('on', x === b); });
    });

    var ta = s.querySelector('#fbText');
    var cnt = s.querySelector('#fbCount');
    function draw(){
      var n = ta.value.length;
      cnt.textContent = 'فاضل ' + ar(Math.max(0, MAX - n)) + ' حرف';
      refresh();
    }
    ta.addEventListener('input', draw);
    s.querySelector('#fbSend').addEventListener('click', send);
    draw();
  }

  function say(t, cls){
    var m = g('fbMsg');
    if (!m) return;
    m.textContent = t || '';
    m.className = 'cap' + (cls ? ' ' + cls : '');
  }

  function refresh(){
    var left = g('fbLeft'), btn = g('fbSend');
    if (!left || !btn) return;
    var used = usedToday();
    left.textContent = used >= LIMIT ? 'وصلتي الحدّ النهارده' : ('فاضل ' + ar(LIMIT - used) + ' رسايل النهارده');
    btn.disabled = used >= LIMIT;
  }

  function send(){
    var ta = g('fbText'), btn = g('fbSend');
    if (!ta || !btn || btn.disabled) return;
    var text = (ta.value || '').trim();
    if (!text) { say('اكتبي حاجة الأول 🙂', 'err'); ta.focus(); return; }
    if (text.length > MAX) { say('الكلام أطول من ١٠٠٠ حرف.', 'err'); return; }
    if (usedToday() >= LIMIT) { say('وصلتي الحدّ النهارده (٥ رسايل). جرّبي تاني بكرة.', 'err'); refresh(); return; }
    if (navigator.onLine === false) { say('محتاجة نت عشان الرسالة تتبعت.', 'err'); return; }

    btn.disabled = true;
    say('بيتبعت…');
    fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: kind, text: text, ver: VER, dev: deviceId() })
    }).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(j){ return { ok: r.ok, status: r.status, j: j }; });
    }).then(function(res){
      if (res.j && res.j.ok) {
        bumpUsed();
        ta.value = '';
        var c = g('fbCount'); if (c) c.textContent = 'فاضل ١٠٠٠ حرف';
        say('وصلت ✓ شكرًا ليكي، هتتقرأ.', 'ok');
        refresh();
      } else if (res.j && res.j.error === 'limit') {
        say('وصلتي الحدّ النهارده (٥ رسايل). جرّبي تاني بكرة.', 'err');
        refresh();
      } else if (res.j && res.j.error === 'too_long') {
        say('الكلام أطول من ١٠٠٠ حرف.', 'err');
        btn.disabled = false;
      } else {
        say('الرسالة ما وصلتش. جرّبي تاني بعد شوية.', 'err');
        btn.disabled = false;
      }
    }).catch(function(){
      say('الرسالة ما وصلتش — يمكن النت قطع. جرّبي تاني.', 'err');
      btn.disabled = false;
    });
  }

  function drawer(){
    var dr = g('drawer');
    if (!dr) return false;
    var b = dr.querySelector('[data-go=' + TAB + ']');
    if (!b) {
      b = document.createElement('button');
      b.className = 'dritem';
      b.setAttribute('data-go', TAB);
      b.innerHTML = '<span class="dri">📮</span>الشكاوى والاقتراحات';
      dr.appendChild(b);
    }
    /* يفضل دايمًا تحت «الإعدادات» مباشرة، حتى لو القايمة اترتبت بعدينا */
    var setup = dr.querySelector('[data-go=setup]');
    if (setup && setup.parentNode && b.previousElementSibling !== setup) {
      setup.parentNode.insertBefore(b, setup.nextSibling);
    }
    return true;
  }

  function hook(){
    if (typeof showTab !== 'function' || window.__fbHooked) return !!window.__fbHooked;
    var prev = showTab;
    showTab = function(t){
      prev.apply(this, arguments);
      var el = g('tabFeedback');
      if (el) el.style.display = (t === TAB) ? 'block' : 'none';
      if (t === TAB) { try { window.scrollTo(0, 0); } catch(e) {} try { refresh(); } catch(e) {} }
      try {
        var di = document.querySelectorAll('.dritem');
        for (var k = 0; k < di.length; k++) di[k].classList.toggle('sel', di[k].getAttribute('data-go') === t);
      } catch(e) {}
    };
    window.__fbHooked = 1;
    return true;
  }

  function boot(){
    style();
    section();
    var tries = 0;
    (function again(){
      drawer();
      var ok = hook();
      if (!ok && tries++ < 25) setTimeout(again, 200);
    })();
    refresh();
    setTimeout(function(){ try { drawer(); } catch(e) {} }, 1500);
    setTimeout(function(){ try { drawer(); } catch(e) {} }, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
