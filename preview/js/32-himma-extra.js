/* 32-himma-extra — إضافات ركن خلّص بدري (٢٩ ديسمبر ٢٠٢٦): ٤٩ محاضرة مجانية + ٢٩ ورشة جغرافيا.
   ملف مستقل: بيدمج نفسه في HIMMA_SUBJECTS قبل ما الواجهة ترسم، فما بيلمسش الملف الأصلي.
   كل عنصر: [معرّف الفيديو, العنوان, مقفول-للتضمين؟, المدة] — v[2] يعني «اتفرج على يوتيوب». */
(function(){
  var EXT = [];
  if (typeof HIMMA_SUBJECTS === 'undefined' || !Array.isArray(HIMMA_SUBJECTS)) return;
  function findName(list, n){ for (var i=0;i<list.length;i++) if (list[i].n === n) return list[i]; return null; }
  EXT.forEach(function(sub){
    var s = null;
    for (var i=0;i<HIMMA_SUBJECTS.length;i++) if (HIMMA_SUBJECTS[i].id === sub.id) s = HIMMA_SUBJECTS[i];
    if (!s) return;
    if (!Array.isArray(s.teachers)) s.teachers = [];
    sub.teachers.forEach(function(t){
      var ex = findName(s.teachers, t.n);
      if (!ex) { s.teachers.push(t); return; }
      if (!Array.isArray(ex.chapters)) ex.chapters = [];
      function have(){ var h={}; ex.chapters.forEach(function(c){ (c.vids||[]).forEach(function(v){ h[String(v[0]).split('&')[0]]=1; }); }); return h; }
      t.chapters.forEach(function(c){
        var h = have();
        var add = c.vids.filter(function(v){ return !h[String(v[0]).split('&')[0]]; });
        if (!add.length) return;
        var ec = findName(ex.chapters, c.n);
        if (ec) { if (!Array.isArray(ec.vids)) ec.vids = []; add.forEach(function(v){ ec.vids.push(v); }); }
        else ex.chapters.push({ n: c.n, vids: add });
      });
    });
  });
})();
