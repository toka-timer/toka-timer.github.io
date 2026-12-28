/* ===== شارات الغرفة + الشخصيات =====
   ملف مستقل: بيحسب شارة كل عضو من دقايق مذاكرة النهاردة، وبيرسم الشخصيات والشارات SVG صغير.
   كل حاجة مرسومة عندنا، من غير صور ولا حقوق ولا مصدر خارجي، وبتشتغل أوفلاين. */
(function (root) {
  'use strict';

  /* ---------- ١) المنطق ---------- */
  // مجموع دقايق النهاردة (مش طول الجلسة)، ويبدأ من الصفر كل يوم.
  var STEPS = [
    { key: 'warm',  min: 0,   max: 60,        label: 'لسه بيسخّن' },
    { key: 'study', min: 60,  max: 180,       label: 'ذاكر' },
    { key: 'good',  min: 180, max: 420,       label: 'ماشي صح' },
    { key: 'hero',  min: 420, max: Infinity,  label: 'مدافع عن حلمه' }
  ];
  var CAP_MIN = 540; // ٩ ساعات: قبعة تخرّج فوق الشخصية

  function badgeOf(minutes) {
    var m = Math.max(0, Math.floor(Number(minutes) || 0));
    var step = STEPS[0];
    for (var i = 0; i < STEPS.length; i++) {
      if (m >= STEPS[i].min) step = STEPS[i];
    }
    return { key: step.key, label: step.label, cap: m >= CAP_MIN, minutes: m };
  }

  function dayKey(d) {
    var n = d ? new Date(d) : new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }

  // sharedDays = { 'YYYY-MM-DD': { m: دقايق مذاكرة, br: دقايق راحة, n: جلسات } }
  // بترجّع دقايق النهاردة، أو null لو العضو مش مشارك ساعاته.
  function minutesToday(sharedDays, key) {
    if (!sharedDays || typeof sharedDays !== 'object') return null;
    var e = sharedDays[key || dayKey()];
    if (!e || typeof e !== 'object') return 0;
    var m = Number(e.m);
    return isFinite(m) && m > 0 ? Math.round(m) : 0;
  }

  function stateOf(sharedDays, key) {
    var m = minutesToday(sharedDays, key);
    if (m === null) return { shared: false, minutes: null, badge: null };
    return { shared: true, minutes: m, badge: badgeOf(m) };
  }

  /* ---------- ٢) الشخصيات (ستايل مسطّح بخطوط بسيطة) ---------- */
  var SKIN = '#f0d3bb', SKIN2 = '#e6c3a8', LINE = '#3a3f45', HAIRC = '#3f3a35';

  function avatar(kind, size) {
    var s = size || 56;
    var girl = kind === 'f';
    if (kind !== 'f' && kind !== 'm') {
      // محايد: لما نوع العضو يبقى مش معروف (نسخة قديمة مثلًا)
      return '<svg class="rbav" viewBox="0 0 56 56" width="' + s + '" height="' + s + '" role="img" aria-label="عضو">'
        + '<rect width="56" height="56" rx="16" fill="#f7f4ef"/>'
        + '<circle cx="28" cy="23.4" r="8.4" fill="#d9d2c9"/>'
        + '<path d="M10.4 56c0-9.6 7.9-16.4 17.6-16.4S45.6 46.4 45.6 56z" fill="#e4ddd4"/>'
        + '</svg>';
    }
    var top = girl ? '#7fa79b' : '#6f8f93';
    var g = [];
    g.push('<svg class="rbav" viewBox="0 0 56 56" width="' + s + '" height="' + s + '" role="img" aria-label="' + (girl ? 'شخصية بنت' : 'شخصية ولد') + '">');
    g.push('<rect width="56" height="56" rx="16" fill="#f7f4ef"/>');

    if (girl) {
      // كعكة الشعر ورا الراس
      g.push('<circle cx="36.4" cy="14.6" r="4.4" fill="' + HAIRC + '"/>');
      g.push('<path d="M33.7 12.7c1.2-.6 2.6-.4 3.4.6" stroke="#f7f4ef" stroke-width="0.9" fill="none" stroke-linecap="round"/>');
    }
    // رقبة + كتفين (لبس محتشم)
    g.push('<rect x="25.7" y="28.6" width="4.6" height="7.4" rx="2.3" fill="' + SKIN2 + '"/>');
    g.push('<path d="M10.4 56c0-9.6 7.9-16.4 17.6-16.4S45.6 46.4 45.6 56z" fill="' + top + '"/>');
    g.push('<path d="M25.4 42.2h5.2" stroke="#ffffff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>');
    // وش
    g.push('<circle cx="28" cy="23.4" r="8.4" fill="' + SKIN + '"/>');

    if (girl) {
      // شعر مربوط: قوس سميك + خط الشعر
      g.push('<path d="M19.6 25.6c-.5-6.8 3.4-11.2 8.4-11.2s8.9 4.4 8.4 11.2c-.6-3.6-1.7-5.9-3.4-7.2-1.6 1.4-3.3 2.1-5 2.1s-3.4-.7-5-2.1c-1.7 1.3-2.8 3.6-3.4 7.2z" fill="' + HAIRC + '"/>');
      g.push('<path d="M20.4 25.4c-.2 2.4.2 4.3 1.1 5.7" fill="none" stroke="' + HAIRC + '" stroke-width="1.6" stroke-linecap="round"/>');
      g.push('<path d="M35.6 25.4c.2 2.4-.2 4.3-1.1 5.7" fill="none" stroke="' + HAIRC + '" stroke-width="1.6" stroke-linecap="round"/>');
      // نضارة
      g.push('<g fill="#ffffff" fill-opacity=".55" stroke="' + LINE + '" stroke-width="1">'
        + '<circle cx="24.6" cy="24.6" r="3.05"/><circle cx="31.4" cy="24.6" r="3.05"/></g>');
      g.push('<path d="M27.65 24.6h0.7M21.55 24.3l-1.75-.5M34.45 24.3l1.75-.5" stroke="' + LINE + '" stroke-width="1" stroke-linecap="round"/>');
      g.push('<circle cx="24.6" cy="24.8" r="0.85" fill="' + LINE + '"/><circle cx="31.4" cy="24.8" r="0.85" fill="' + LINE + '"/>');
    } else {
      // شعر قصير
      g.push('<path d="M19.5 25.4c-.3-6.2 3.3-10.4 8.5-10.4s8.8 4.2 8.5 10.4c-1-4.2-3.9-6.6-8.5-6.6s-7.5 2.4-8.5 6.6z" fill="' + HAIRC + '"/>');
      g.push('<circle cx="24.8" cy="24.2" r="0.9" fill="' + LINE + '"/><circle cx="31.2" cy="24.2" r="0.9" fill="' + LINE + '"/>');
    }
    // ابتسامة بسيطة
    g.push('<path d="M26.3 27.5c.55.7 1.15 1 1.7 1s1.15-.3 1.7-1" fill="none" stroke="' + LINE + '" stroke-width="1" stroke-linecap="round" stroke-opacity=".75"/>');
    g.push('</svg>');
    return g.join('');
  }

  /* ---------- ٣) الشارات (خطوط بسيطة) ---------- */
  var ICONS = {
    warm:  '<path d="M10 13.4c2.9 0 4.6-1.9 4.6-4.4 0-2.6-1.9-4.2-3-6.6-.5 1.5-1.1 2.3-1.9 3.1-.9.9-1.7 1.9-1.7 3.5 0 2.5 1.6 4.4 2 4.4z" fill="none" stroke="#8a6a4a" stroke-width="1.25" stroke-linejoin="round"/>',
    study: '<path d="M3.4 5.2c2-.8 4-.8 5.2 0v8c-1.2-.8-3.2-.8-5.2 0zM12.6 5.2c-2-.8-4-.8-5.2 0v8c1.2-.8 3.2-.8 5.2 0z" fill="none" stroke="#3f6b62" stroke-width="1.25" stroke-linejoin="round"/>',
    good:  '<path d="M8 13.6V5.4M4.6 8.4 8 5l3.4 3.4" fill="none" stroke="#3f6b62" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',
    hero:  '<path d="M8 2.6 12.6 4v4.2c0 2.9-2 4.9-4.6 5.8-2.6-.9-4.6-2.9-4.6-5.8V4z" fill="none" stroke="#9a7b1c" stroke-width="1.25" stroke-linejoin="round"/><path d="M8 5.6l.8 1.7 1.8.2-1.4 1.2.4 1.8L8 9.6l-1.6.9.4-1.8L5.4 7.5l1.8-.2z" fill="#9a7b1c"/>',
    cap:   '<path d="M10 2.6 1.8 6.2 10 9.8l8.2-3.6z" fill="none" stroke="#3a3f45" stroke-width="1.25" stroke-linejoin="round"/><path d="M4.8 8.2v2.6c0 1.2 2.3 2.2 5.2 2.2s5.2-1 5.2-2.2V8.2" fill="none" stroke="#3a3f45" stroke-width="1.25" stroke-linecap="round"/><path d="M17.4 6.6v3.8" stroke="#9a7b1c" stroke-width="1.1" stroke-linecap="round"/>'
  };

  var RING = { warm: '#e7d9c9', study: '#cfded8', good: '#cfded8', hero: '#ecdfb4' };

  function icon(key, size) {
    var s = size || 16;
    var d = ICONS[key] || ICONS.warm;
    return '<svg viewBox="0 0 20 16" width="' + s + '" height="' + Math.round(s * 0.8) + '" aria-hidden="true">' + d + '</svg>';
  }

  // شارة دائرية صغيرة بتتحط فوق راس الشخصية
  function badge(key, size) {
    var s = size || 26;
    var ring = RING[key] || RING.warm;
    return '<svg class="rbbadge" viewBox="0 0 26 26" width="' + s + '" height="' + s + '" aria-hidden="true">'
      + '<circle cx="13" cy="13" r="11.6" fill="#ffffff" stroke="' + ring + '" stroke-width="1.3"/>'
      + '<g transform="translate(5.4,5.4) scale(0.76)">' + (ICONS[key] || ICONS.warm) + '</g>'
      + '</svg>';
  }

  function cap(size) {
    var s = size || 30;
    return '<svg class="rbcap" viewBox="0 0 26 26" width="' + s + '" height="' + s + '" aria-hidden="true">'
      + '<circle cx="13" cy="13" r="11.6" fill="#ffffff" stroke="#ecdfb4" stroke-width="1.3"/>'
      + '<g transform="translate(5.2,5.6) scale(0.78)">' + ICONS.cap + '</g>'
      + '</svg>';
  }

  root.RB = {
    STEPS: STEPS, CAP_MIN: CAP_MIN,
    badgeOf: badgeOf, dayKey: dayKey, minutesToday: minutesToday, stateOf: stateOf,
    avatar: avatar, icon: icon, badge: badge, cap: cap
  };
})(typeof window !== 'undefined' ? window : this);
