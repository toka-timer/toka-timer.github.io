/* 32-himma-extra — إضافات ركن خلّص بدري (٢٩ ديسمبر ٢٠٢٦): ٤٩ محاضرة مجانية + ٢٩ ورشة جغرافيا.
   ملف مستقل: بيدمج نفسه في HIMMA_SUBJECTS قبل ما الواجهة ترسم، فما بيلمسش الملف الأصلي.
   كل عنصر: [معرّف الفيديو, العنوان, مقفول-للتضمين؟, المدة] — v[2] يعني «اتفرج على يوتيوب». */
(function(){
  var EXT = [{"id":"ar","teachers":[]},{"id":"ch","teachers":[]},{"id":"ph","teachers":[{"n":"فارس عامر","chapters":[{"n":"الفصل الأول","vids":[["qVClulb52b4","ليالي الامتحان في الفيزياء 2026 | الفصل الأول | فارس عامر",1,"4:53:05"],["hAh9owK4CXg","شكرا 50 ألف داعم❤️ | مراجعة الفصل الأول 2027 | فيزياء 3 ثانوي (عام وأزهر) | حل 200 سؤال | فارس عامر",1,"16:04:33"]]},{"n":"الفصل الثاني","vids":[["yeNAQOvv88k","ليالي الامتحان في الفيزياء 2026 | الفصل الثاني | فارس عامر",1,"6:27:39"]]},{"n":"الفصل الثالث","vids":[["fZn7jZG8iIQ","ليالي الامتحان في الفيزياء 2026 | الفصل الثالث | فارس عامر",1,"6:33:53"]]},{"n":"الفصل الرابع","vids":[["PvBSYpowyIg","ليالي الامتحان في الفيزياء 2026 | الفصل الرابع | فارس عامر",1,"3:53:26"]]},{"n":"المنهج كامل — أزهر","vids":[["Ur6RsltdntA","فارس عامر | فيزياء الصف الثالث الثانوي 2026 | ليالي امتحان الفيزياء - الثانوية الأزهرية 2026",1,"7:33:59"]]},{"n":"الفيزياء الحديثة","vids":[["plVANfksnoc","ليالي الامتحان في الفيزياء 2026 | الفيزياء الحديثة | فارس عامر",1,"3:55:06"]]}]}]},{"id":"bio","teachers":[]},{"id":"en","teachers":[{"id":"en_انجلشاوي","n":"انجلشاوي","note":"ورش ومراجعات كاملة مجانية","chapters":[{"n":"الجرامر — المنهج كامل","vids":[["8PKffD24kLo","شرح افكار جرامر المنهج بالكامل من واقع النماذج الاسترشادية وكتاب الوزارة ليالي الإمتحان #انجلشاوي","10:12:08"]]}]},{"id":"en_عبدالحميدحامد","n":"عبد الحميد حامد","note":"ورش ومراجعات كاملة مجانية","chapters":[{"n":"الجرامر — الترم الأول","vids":[["AXoYBpOC0Ss","مراجعه جرامر تالته ثانوي الترم الاول كامل | مراجعه انجليزي تالته ثانوي 2027","3:24:21"]]}]}]},{"id":"gr","teachers":[]}];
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
