/* تحميل نسخة السبورة التجريبية من ملف مضغوط، عشان تفضل منفصلة عن wb.js الحي */
(function () {
  function run(code) {
    var s = document.createElement('script');
    s.textContent = code;
    document.body.appendChild(s);
  }
  fetch('./wb-test.js.gz', { cache: 'no-store' }).then(function (r) {
    return r.arrayBuffer();
  }).then(function (buf) {
    var u8 = new Uint8Array(buf);
    if (u8[0] === 0x1f && u8[1] === 0x8b && typeof DecompressionStream === 'function') {
      var ds = new DecompressionStream('gzip');
      return new Response(new Blob([buf]).stream().pipeThrough(ds)).text();
    }
    return new TextDecoder().decode(u8);
  }).then(run).catch(function (e) {
    try { console.warn('wb-test:', e && e.message); } catch (x) {}
  });
})();
