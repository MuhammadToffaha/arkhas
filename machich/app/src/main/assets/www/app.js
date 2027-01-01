// Mach ich! — UI. Native bridge = window.Mi (falls back to browser APIs for testing).
var App = (function () {
  var M = window.Mi || null, T = L.today(), S = null, WD = 0, tab = "home", sub = null, heardCb = null, timerId = null;
  var V = function () { return document.getElementById("view"); };
  var ALLW = {};
  DAYS.forEach(function (d, i) { d.w.forEach(function (w) { if (!ALLW[w[0]]) ALLW[w[0]] = { w: w, day: i }; }); });

  // ---------- state ----------
  function load() {
    try { S = JSON.parse((M ? M.load() : localStorage.getItem("machich")) || "null"); } catch (e) { S = null; }
    S = S || {};
    S.st = S.st || {}; S.done = S.done || {}; S.cards = S.cards || {}; S.mist = S.mist || []; S.my = S.my || [];
    S.exam = S.exam || []; S.acc = S.acc || { g: [0, 0], h: [0, 0], sp: [0, 0] }; S.steps = S.steps || {};
    S.start = S.start || T; S.goal = S.goal || 50;
    if (S.cur == null) S.cur = 0;
  }
  function save() {
    var j = JSON.stringify(S);
    if (M) { M.save(j); if (S.st.days && S.st.days[T]) { M.setPref("studied", T); M.setPref("streak", String(L.liveStreak(S.st, T))); } }
    else try { localStorage.setItem("machich", j); } catch (e) { }
    head();
  }
  function xp(n) { L.addXp(S.st, n, T); save(); }
  function pref(k, d) { return M ? M.getPref(k, d) : (localStorage.getItem("p_" + k) || d); }
  function setPref(k, v) { if (M) M.setPref(k, v); else localStorage.setItem("p_" + k, v); }

  // ---------- helpers ----------
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function q(s) { return JSON.stringify(String(s)).replace(/"/g, "&quot;"); }   // safe JS string inside onclick=""
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n) { return shuffle(a).slice(0, n); }
  function toast(m) { var t = document.getElementById("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("on"); }, 2600); }
  function speak(text, slow) {
    var rate = parseFloat(pref("rate", "0.95")) * (slow ? 0.7 : 1);
    if (M) M.speak(String(text), rate);
    else if (window.speechSynthesis) { var u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = rate; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  }
  function listen(prompt, cb) {
    heardCb = cb;
    if (M) M.listen(prompt);
    else { var h = window.prompt("(browser) type what you said:", ""); App.onHeard(JSON.stringify(h ? [h] : [])); }
  }
  function sayBtn(t, slow) { return '<button class="say" onclick="App.say(' + q(t) + (slow ? ",1" : "") + ')">' + (slow ? "<i data-ic=turtle></i>" : "<i data-ic=volume-2></i>") + "</button>"; }
  function E(t) { return t ? '<span class="en">' + esc(t) + "</span>" : ""; }
  function bar(p) { return '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></div>'; }
  function set(html) { V().innerHTML = html; V().scrollTop = 0; }
  function head() {
    document.getElementById("streak").innerHTML = ic("flame") + "<span>" + L.liveStreak(S.st, T) + "</span>";
    document.getElementById("xpp").innerHTML = ic("star") + "<span>" + (S.st.xp || 0) + "</span>";
  }
  function tabs() { [].forEach.call(document.querySelectorAll("#tabs button"), function (b) { b.classList.toggle("on", b.dataset.t === tab); }); }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function plannedDay() { return Math.min(DAYS.length - 1, Math.max(0, L.daysBetween(S.start, T))); }
  function skillPct() {
    var cards = Object.keys(S.cards), voc = cards.length ? cards.reduce(function (s, k) { return s + L.strength(S.cards[k]); }, 0) / Object.keys(ALLW).length : 0;
    var lastExam = S.exam[S.exam.length - 1] || {};
    return { "<i data-ic=book-open></i>Wortschatz": voc, "<i data-ic=ruler></i>Grammatik": S.acc.g[1] ? 100 * S.acc.g[0] / S.acc.g[1] : 0,
      "<i data-ic=headphones></i>Hören": S.acc.h[1] ? 100 * S.acc.h[0] / S.acc.h[1] : (lastExam.h || 0) * 4, "<i data-ic=speech></i>Sprechen": S.acc.sp[1] ? S.acc.sp[0] / S.acc.sp[1] : 0,
      "<i data-ic=pencil></i>Schreiben": Math.min(100, S.my.length * 100 / 30), "<i data-ic=book-open></i>Lesen": (lastExam.l || 0) * 4 };
  }

  // ---------- Heute ----------
  function home() { homeOld(); V().insertAdjacentHTML("afterbegin", dash()); }
  function homeOld() {
    var d = S.cur, D = DAYS[d], today = (S.st.days || {})[T] || 0, due = L.dueKeys(S.cards, T).length;
    var exd = pref("examDate", ""), left = exd ? L.daysBetween(T, exd) : null, pd = plannedDay();
    var sk = skillPct(), nd = Object.keys(S.done).length, h = "";
    h += '<div class="card gstart" id="khome" onclick="App.karten()"><div class="ar"><h3 style="margin:0">كروت الألماني بتاعتي</h3><div class="mut sm">' + (kDue().length ? kDue().length + " كارت مستنيك النهارده" : "كل اللي ذاكرناه، بالكروت") + "</div></div>" + E("My flashcards — tap to open") + "</div>";
    h += guideCard();
    if (typeof GUIDE_A2 !== "undefined") {
      var a = a2S(), ad = Object.keys(a.daily[T] || {}).length;
      h += '<div class="card gstart" onclick="App.gPlan(\'a2\')"><div class="ar"><h3 style="margin:0">A2 في 3 شهور من البيت</h3><div class="mut sm">' +
        (a.start ? "الأسبوع " + (a2Week() + 1) + " من 12 · مذاكرة النهارده " + ad + " / " + GUIDE_A2.daily.length : "ساعتين يوميًا · الأربع مهارات · مصادر مجانية") + "</div></div>" + (a.start ? bar(ad * 100 / GUIDE_A2.daily.length) : "") + E("A2 plan — tap to open") + "</div>";
    }
    h += '<div class="card hero"><div class="mut">Tag ' + (d + 1) + " von " + N + " · " + esc(D.lv) + E("Day " + (d + 1) + " of " + N) + '</div><h2 style="font-size:26px;margin:6px 0 2px;letter-spacing:-.8px">' + esc(D.t) + "</h2>" + E(D.my.p.split(/[.:]/)[0]) + '<div class="mut" style="margin-top:6px">' + esc(D.g) + "</div>" + bar(nd * 100 / 30) +
      '<div class="mut sm" style="margin-top:4px">' + nd + "/" + N + " Tage fertig" + (d < pd ? " · <i data-ic=alarm-clock></i>Plan: Tag " + (pd + 1) : d > pd ? " · <i data-ic=rocket></i>vor dem Plan" : "") + E(nd + "/" + N + " days done" + (d < pd ? " · plan says day " + (pd + 1) : d > pd ? " · ahead of plan" : "")) + '</div><button class="btn" onclick="App.lesson(' + d + ')">' + (S.steps[d] ? "<i data-ic=play></i>Weiter" : "<i data-ic=rocket></i>Lektion starten") + E(S.steps[d] ? "Continue" : "Start lesson") + "</button></div>";
    h += '<div class="bento">';
    h += '<div class="card"><div class="mut sm">Streak</div><div class="big-n">' + L.liveStreak(S.st, T) + '</div><div class="mut sm">Tage · best ' + (S.st.best || 0) + "</div>" + E("days in a row") + "</div>";
    h += '<div class="card"><div class="mut sm">Tagesziel</div><div class="big-n">' + today + '<span class="mut" style="font-size:15px"> / ' + S.goal + "</span></div>" + bar(today * 100 / S.goal) + E("daily goal · XP today") + "</div>";
    h += '<div class="card" onclick="App.flash()"><div class="mut sm">Review</div><div class="big-n">' + due + '</div><div class="mut sm">Wörter fällig</div>' + E("words due — tap") + "</div>";
    h += '<div class="card" onclick="App.go(\'' + (left == null ? "settings" : "exam") + '\')"><div class="mut sm">Prüfung</div><div class="big-n">' + (left == null ? "–" : left) + '</div><div class="mut sm">' + (left == null ? "Datum setzen" : "Tage") + "</div>" + E(left == null ? "set exam date" : "days to the exam") + "</div>";
    h += '<div class="card wide"><h3>Mein Leben</h3>' + E("My life — write about yourself") + '<div class="mut" style="margin-top:6px">' + esc(D.my.p) + '</div><button class="btn alt" onclick="App.write(' + d + ')">Über mein Leben schreiben' + E("Write about my life") + "</button></div>";
    h += '<div class="card wide"><h3>Deine Skills</h3>' + E("Your skills") + '<div class="skills" style="margin-top:8px">' + Object.keys(sk).map(function (k) { return '<div><div class="sm">' + k + " · " + Math.round(sk[k]) + "%</div>" + bar(sk[k]) + "</div>"; }).join("") + "</div></div>";
    h += '<div class="card wide"><div class="row"><div class="mut"><i data-ic=medal></i>Level ' + L.level(S.st.xp) + '</div><div class="mut" style="text-align:right"><i data-ic=star></i>' + (S.st.xp || 0) + " XP</div></div></div>";
    set(h + "</div>");
  }

  // ---------- 3-month speaking guide (GUIDE in guide.js) ----------
  var gMonth = null;
  function gState() { S.g = S.g || { start: null, weeks: {}, daily: {} }; S.g.weeks = S.g.weeks || {}; S.g.daily = S.g.daily || {}; return S.g; }
  function gWeek() { var g = gState(); return g.start ? Math.max(0, Math.floor(L.daysBetween(g.start, T) / 7)) : 0; }   // 0-based week since start
  function gMonthOf(w) { return Math.min(GUIDE.months.length - 1, Math.floor(w / 4)); }
  function guideCard() {
    if (typeof GUIDE === "undefined") return "";
    var g = gState(), w = gWeek(), m = GUIDE.months[gMonthOf(w)];
    if (!g.start) return '<div class="card gstart" onclick="App.gPlan(\'talk\')"><div class="ar"><h3 style="margin:0">خطة ٣ شهور للمحادثة</h3><div class="mut">من A1 إلى B1: تتكلم بثقة وتكوّن جمل من نفسك</div></div>' +
      '<button class="btn gold" style="margin-top:12px"><i data-ic=rocket></i>ابدأ التعلّم</button>' + E("Start learning — 3-month speaking plan") + "</div>";
    var todo = m.daily, dn = (g.daily[T] || []).length;
    return '<div class="card gstart" onclick="App.gPlan(\'talk\')"><div class="ar"><div class="mut sm">خطة المحادثة · الأسبوع ' + (w + 1) + "</div><h3 style=\"margin:2px 0\">" +
      esc(w < GUIDE.months.length * 4 ? m.weeks[w % 4] : "خلّصت الخطة كلها — برافو، كمّل محادثات حرة") + '</h3><div class="mut sm">تدريب النهارده: ' + dn + " / " + todo.length + "</div></div>" + bar(dn * 100 / todo.length) + E("Speaking plan · today's routine — tap") + "</div>";
  }
  function guide(mi) {
    if (gPlan === "a2") return guideA2();
    sub = "guide"; LS = null;
    var g = gState(), w = gWeek(), cm = gMonthOf(w);
    if (mi != null) gMonth = mi; if (gMonth == null) gMonth = cm;
    var M = GUIDE.months[gMonth], h = planTabs() + '<div class="card ar"><h2 style="margin:0 0 8px">' + esc(GUIDE.title) + ' <span style="font-size:20px">🇩🇪</span></h2><div>' + esc(GUIDE.intro) + '</div><div class="mut sm" style="margin-top:8px">' + esc(GUIDE.level) + "</div>";
    if (!g.start) h += '<button class="btn gold" onclick="App.gStart()"><i data-ic=rocket></i>ابدأ النهارده</button>' + E("Start today — week 1 begins now");
    else h += '<div class="mut sm" style="margin-top:8px">بدأت يوم <bdi>' + esc(g.start) + "</bdi> · الأسبوع " + (w + 1) + " من 12</div>";
    h += "</div>";
    h += '<div class="gm">' + [0, 1, 2].map(function (i) { return '<button class="' + (i === gMonth ? "on" : "") + '" onclick="App.guide(' + i + ')">Monat ' + (i + 1) + "</button>"; }).join("") + "</div>";
    if (!M) {
      h += '<div class="card ar"><h3 style="margin:0">الشهر الثالث</h3><div class="mut">لسه هيتضاف — ابعت محتوى الشهر الثالث ونحطه هنا.</div></div>';
      return set(h);
    }
    h += '<div class="card ar"><h3 style="margin:0">' + esc(M.name) + '</h3><div class="mut" style="margin-top:4px"><b>الهدف:</b> ' + esc(M.goal) + "</div></div>";
    h += '<div class="card ar"><h3 style="margin:0 0 4px">الأسابيع</h3>' + M.weeks.map(function (t, i) {
      var k = gMonth * 4 + i, done = !!g.weeks[k];
      return '<button class="gw' + (done ? " done" : "") + (g.start && k === w ? " cur" : "") + '" onclick="App.gWeekToggle(' + k + ')"><span class="n">' + (done ? "<i data-ic=check></i>" : k + 1) + '</span><span class="t"><b>الأسبوع ' + (k + 1) + (g.start && k === w ? " · النهارده" : "") + "</b><br>" + esc(t) + "</span></button>";
    }).join("") + '<div class="mut sm" style="margin-top:4px">دوس على الأسبوع لما تخلّصه.</div></div>';
    var today = g.daily[T] || [], isCur = gMonth === cm, mins = M.daily.reduce(function (a, x) { return a + x[0]; }, 0);
    h += '<div class="card ar"><h3 style="margin:0 0 4px">التدريب اليومي · ' + mins + " دقيقة</h3>" + M.daily.map(function (x, i) {
      var on = isCur && today.indexOf(i) >= 0;
      return '<button class="gd' + (on ? " on" : "") + '"' + (isCur ? ' onclick="App.gDaily(' + i + ')"' : "") + '><span class="c">' + (on ? "<i data-ic=check></i>" : "") + '</span><span class="t" style="flex:1">' + esc(x[1]) + '</span><span class="m"><bdi>' + x[0] + " د</bdi></span></button>";
    }).join("") + (isCur ? '<div class="mut sm" style="margin-top:4px">علّم كل جزء لما تخلّصه — بيتصفّر كل يوم.</div>' : '<div class="mut sm" style="margin-top:4px">ده تدريب ' + esc(M.name.split(":")[0]) + ".</div>") + "</div>";
    if (GUIDE.topics) h += gTopics();
    set(h);
  }
  var gTopic = -1;
  function gTopics() {
    var g = gState(); g.topics = g.topics || {};
    var n = Object.keys(g.topics).length;
    return '<div class="card"><div class="ar"><h3 style="margin:0">مواضيع امتحان B1</h3><div class="mut sm">١١ موضوع لازم تعرف تتكلم فيهم · اتكلمت في ' + n + " / " + GUIDE.topics.length + "</div></div>" + bar(n * 100 / GUIDE.topics.length) +
      GUIDE.topics.map(function (t, i) {
        var done = !!g.topics[i], open = i === gTopic;
        var h = '<button class="gt' + (done ? " done" : "") + '" onclick="App.gTopic(' + i + ')"><span class="n">' + (done ? "<i data-ic=check></i>" : i + 1) + '</span><span class="t"><b>' + esc(t.de) + '</b><span class="ar mut sm">' + esc(t.ar) + "</span></span></button>";
        if (open) h += '<div class="gq">' + t.qs.map(function (x) { return '<div class="ex"><div style="flex:1" class="de">' + esc(x) + "</div>" + sayBtn(x) + "</div>"; }).join("") +
          '<div class="mut sm ar">اتكلم دقيقة أو اتنين عن كل سؤال من غير ما تقرا، وسجّل صوتك.</div><button class="btn ' + (done ? "alt" : "ok") + '" onclick="App.gTopicDone(' + i + ')">' + (done ? "مش متأكد، رجّعه" : "<i data-ic=check></i>اتكلمت فيه") + "</button></div>";
        return h;
      }).join("") + "</div>";
  }
  function gTopicOpen(i) { gTopic = gTopic === i ? -1 : i; var y = V().scrollTop; guide(); V().scrollTop = y; }
  function gTopicDone(i) { var g = gState(); g.topics = g.topics || {}; if (g.topics[i]) delete g.topics[i]; else { g.topics[i] = T; xp(10); toast("برافو — " + GUIDE.topics[i].de); } save(); var y = V().scrollTop; guide(); V().scrollTop = y; }
  // ---------- A2 in 3 months from home (GUIDE_A2 in guide_a2.js) ----------
  var gPlan = "talk", a2Month = null;
  function a2S() { S.a2 = S.a2 || {}; ["items", "daily", "gram", "vocab", "week", "ch"].forEach(function (k) { S.a2[k] = S.a2[k] || {}; }); return S.a2; }
  function a2Week() { var a = a2S(); return a.start ? Math.max(0, Math.floor(L.daysBetween(a.start, T) / 7)) : 0; }
  function planTabs() {
    if (typeof GUIDE_A2 === "undefined") return "";
    return '<div class="gplan" dir="rtl"><button class="' + (gPlan === "talk" ? "on" : "") + '" onclick="App.gPlan(\'talk\')">خطة المحادثة</button><button class="' + (gPlan === "a2" ? "on" : "") + '" onclick="App.gPlan(\'a2\')">A2 في 3 شهور من البيت</button></div>';
  }
  function gTick(on, label, click, extra) {
    return '<button class="gd' + (on ? " on" : "") + '" onclick="' + click + '"><span class="c">' + (on ? "<i data-ic=check></i>" : "") + '</span><span class="t" style="flex:1">' + label + "</span>" + (extra || "") + "</button>";
  }
  function guideA2(mi) {
    sub = "guide"; LS = null;
    var G = GUIDE_A2, a = a2S(), w = a2Week(), cm = Math.min(2, Math.floor(w / 4));
    if (mi != null) a2Month = mi; if (a2Month == null) a2Month = a.start ? cm : 0;
    var h = planTabs() + '<div class="card ar"><h2 style="margin:0">' + esc(G.title) + ' <span style="font-size:20px">🇩🇪</span></h2><div class="mut sm" style="margin:4px 0 8px">' + esc(G.sub) + "</div>" + G.intro.map(function (p) { return "<p style=\"margin:0 0 8px\">" + esc(p) + "</p>"; }).join("");
    h += a.start ? '<div class="mut sm">بدأت يوم <bdi>' + esc(a.start) + "</bdi> · الأسبوع " + (w + 1) + " من 12</div>" : '<button class="btn gold" onclick="App.a2Start()"><i data-ic=rocket></i>ابدأ خطة A2 النهارده</button>';
    h += "</div>";
    // 1) months
    h += '<div class="card ar"><h3 style="margin:0 0 8px">أولًا: تقسيم الـ 3 شهور</h3><div class="gm" dir="rtl">' + [0, 1, 2].map(function (i) { return '<button class="' + (i === a2Month ? "on" : "") + '" onclick="App.a2Month(' + i + ')">الشهر ' + (i + 1) + "</button>"; }).join("") + "</div>";
    var M = G.months[a2Month];
    h += '<div><b>' + esc(M.name) + '</b> <span class="mut sm">' + esc(M.weeks) + (a.start && a2Month === cm ? " · ده شهرك الحالي" : "") + "</span></div>" +
      M.items.map(function (t, i) { var k = a2Month + "-" + i; return gTick(!!a.items[k], esc(t), "App.a2Tick('items','" + k + "')"); }).join("") + "</div>";
    // 2) resources
    h += '<div class="card ar"><h3 style="margin:0 0 4px">ثانيًا: أفضل المصادر المجانية والمدفوعة</h3><div class="mut sm">' + esc(G.resNote) + "</div>" + G.resources.map(function (r, i) {
      return '<div class="gres"><b dir="ltr">' + esc(r.name) + "</b>" + (r.tag ? '<span class="tg">' + esc(r.tag) + "</span>" : "") + "<div>" + esc(r.d) + '</div><button class="btn alt" onclick="App.a2Open(' + i + ')"><i data-ic=external-link></i>' + esc(r.btn) + "</button></div>";
    }).join("") + "</div>";
    // 3) daily
    var today = a.daily[T] || {}, mins = G.daily.reduce(function (s, x) { return s + x[0]; }, 0), nd = Object.keys(today).length;
    h += '<div class="card ar"><h3 style="margin:0 0 4px">ثالثًا: تذاكر إزاي كل يوم؟</h3><div class="mut sm">جدول مقترح لو عندك ساعتين يوميًا · ' + mins + " دقيقة · النهارده " + nd + " / " + G.daily.length + "</div>" +
      G.daily.map(function (x, i) { return gTick(!!today[i], esc(x[1]), "App.a2Daily(" + i + ")", '<span class="m"><bdi>' + x[0] + " د</bdi></span>"); }).join("") + "</div>";
    h += '<div class="card ar gtip"><b>' + esc(G.tip) + '</b><div class="mut sm" style="margin-top:8px">مثال:</div><div class="ex" dir="ltr"><div style="flex:1"><div class="de">' + esc(G.example.de) + ' = <span dir="rtl">' + esc(G.example.ar) + '</span></div><div class="de">' + esc(G.example.s) + '</div><div class="mut sm" dir="rtl" style="text-align:left">' + esc(G.example.sAr) + "</div></div>" + sayBtn(G.example.s) + "</div></div>";
    // 4) topics
    var ng = Object.keys(a.gram).length, nv = Object.keys(a.vocab).length;
    h += '<div class="card ar"><h3 style="margin:0 0 4px">رابعًا: أهم موضوعات A2 اللي لازم تتقنها</h3><div class="mut sm">دوس على الموضوع لما تتقنه.</div><div style="margin:12px 0 8px"><b>القواعد Grammatik</b> <span class="mut sm">' + ng + " / " + G.grammar.length + '</span></div><div class="gchips">' +
      G.grammar.map(function (t, i) { return '<button class="' + (a.gram[i] ? "on" : "") + '" onclick="App.a2Tick(\'gram\',' + i + ')">' + (a.gram[i] ? "<i data-ic=check></i>" : "") + esc(t) + "</button>"; }).join("") +
      '</div><div style="margin:16px 0 8px"><b>المفردات Wortschatz</b> <span class="mut sm">' + nv + " / " + G.vocab.length + '</span></div><div class="gchips">' +
      G.vocab.map(function (t, i) { return '<button class="' + (a.vocab[i] ? "on" : "") + '" onclick="App.a2Tick(\'vocab\',' + i + ')">' + (a.vocab[i] ? "<i data-ic=check></i>" : "") + esc(t) + "</button>"; }).join("") + "</div></div>";
    // 5) weekly self-test (resets every week)
    var wk = a.week[w] || {};
    h += '<div class="card ar"><h3 style="margin:0 0 4px">خامسًا: اختبر نفسك كل أسبوع</h3><div class="mut sm">في نهاية كل أسبوع لازم تعمل الآتي' + (a.start ? " · الأسبوع " + (w + 1) : "") + "</div>" +
      G.weekly.map(function (t, i) { return gTick(!!wk[i], esc(t), "App.a2Weekly(" + i + ")"); }).join("") +
      '<p style="margin:12px 0 0">' + esc(G.exam.note) + '</p><div class="gres"><b dir="ltr">' + esc(G.exam.name) + '</b><span class="tg">مصدر مهم جدًا للامتحان</span><div>' + esc(G.exam.d) + '</div><button class="btn alt" onclick="App.a2Open(-1)"><i data-ic=external-link></i>' + esc(G.exam.btn) + "</button></div></div>";
    // 6) can-do
    h += '<div class="card ar"><h3 style="margin:0 0 4px">سادسًا: إزاي تعرف إنك خلصت A2 فعلًا؟</h3><div class="mut sm">بنهاية الثلاث شهور المفروض تكون قادر على:</div><ul style="margin:8px 0 0;padding-inline-start:20px">' + G.canDo.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>";
    // 90-day challenge
    var nc = Object.keys(a.ch).length;
    h += '<div class="card ar"><h3 style="margin:0">تحدي الـ 90 يوم</h3><div class="mut sm">متابعة التزامك · <bdi>' + nc + "/" + G.challenge.length + "</bdi></div>" + bar(nc * 100 / G.challenge.length) +
      G.challenge.map(function (t, i) { return gTick(!!a.ch[i], esc(t), "App.a2Tick('ch'," + i + ")"); }).join("") +
      '<button class="btn alt" onclick="App.a2Reset()"><i data-ic=refresh-cw></i>إعادة ضبط المتابعة</button></div>';
    h += '<div class="card ar gtip">' + G.advice.map(function (p) { return "<p style=\"margin:0 0 8px\">" + esc(p) + "</p>"; }).join("") + "</div>";
    var y = V().scrollTop; set(h); if (mi === "keep") V().scrollTop = y;
  }
  function a2Redraw() { var y = V().scrollTop; guideA2(); V().scrollTop = y; }
  function a2Tick(kind, k) { var a = a2S(); if (a[kind][k]) delete a[kind][k]; else { a[kind][k] = T; xp(5); } save(); a2Redraw(); }
  function a2Daily(i) {
    var a = a2S(), d = a.daily[T] = a.daily[T] || {};
    if (d[i]) delete d[i]; else { d[i] = 1; xp(5); if (Object.keys(d).length === GUIDE_A2.daily.length) toast("خلصت ساعتين النهارده — برافو"); }
    Object.keys(a.daily).forEach(function (x) { if (L.daysBetween(x, T) > 120) delete a.daily[x]; });
    save(); a2Redraw();
  }
  function a2Weekly(i) { var a = a2S(), w = a2Week(), d = a.week[w] = a.week[w] || {}; if (d[i]) delete d[i]; else { d[i] = 1; xp(5); } save(); a2Redraw(); }
  function a2Start() { var a = a2S(); a.start = T; a2Month = 0; save(); toast("يلا بينا — الشهر الأول بدأ"); guideA2(); }
  function a2Reset() { if (!confirm("تمسح متابعة تحدي الـ 90 يوم؟")) return; a2S().ch = {}; save(); a2Redraw(); }
  // learning sites open inside the app (older app versions without the viewer: the browser)
  function a2Open(i) {
    var r = i < 0 ? { url: GUIDE_A2.exam.url, name: GUIDE_A2.exam.name } : GUIDE_A2.resources[i];
    if (M && M.openInApp) M.openInApp(r.url, r.name); else if (M) M.openUrl(r.url); else open(r.url);
  }
  function gStart() { var g = gState(); g.start = T; g.weeks = {}; g.daily = {}; gMonth = 0; save(); toast("يلا بينا — الأسبوع الأول بدأ"); guide(); }
  function gWeekToggle(k) { var g = gState(); if (g.weeks[k]) delete g.weeks[k]; else { g.weeks[k] = T; xp(10); } save(); guide(); }
  function gDaily(i) {
    var g = gState(), a = g.daily[T] = g.daily[T] || [], j = a.indexOf(i);
    if (j >= 0) a.splice(j, 1); else { a.push(i); xp(5); }
    Object.keys(g.daily).forEach(function (d) { if (L.daysBetween(d, T) > 120) delete g.daily[d]; });   // keep the file small
    var M = GUIDE.months[gMonthOf(gWeek())];
    if (j < 0 && a.length === M.daily.length) toast("تدريب النهارده خلص — برافو");
    save(); guide();
  }

  // ---------- Journey: 30 stations through Germany, a short test closes every day ----------
  var CITY = ["Hamburg", "Bremen", "Hannover", "Münster", "Dortmund", "Essen", "Düsseldorf", "Köln", "Bonn", "Koblenz", "Mainz", "Frankfurt", "Heidelberg", "Stuttgart", "Freiburg", "Konstanz", "Ulm", "Augsburg", "München", "Regensburg", "Nürnberg", "Würzburg", "Erfurt", "Weimar", "Leipzig", "Dresden", "Magdeburg", "Wittenberg", "Potsdam", "Berlin", "Rostock", "Lübeck", "Kiel", "Schwerin", "Lüneburg", "Braunschweig", "Göttingen", "Kassel", "Marburg", "Siegen", "Aachen", "Bochum", "Witten", "Hagen", "Wuppertal", "Schwelm"];
  var N = DAYS.length, LAST = N - 1;
  function stars(d) { return (S.tests || {})[d] || 0; }
  function testPassed(d) { return stars(d) > 0; }
  function unlocked(i) { return i === 0 || i <= S.cur || testPassed(i - 1); }
  function starRow(n) { var h = ""; for (var k = 0; k < 3; k++) h += '<i class="st' + (k < n ? " on" : "") + '">★</i>'; return '<span class="stars">' + h + "</span>"; }
  function testItems(D) {
    var a = autoDrills(D), mc = a.filter(function (x) { return x.k === "mc" && !x.hear; }), hear = a.filter(function (x) { return x.hear; }), gap = a.filter(function (x) { return x.k === "gap"; });
    var out = mc.slice(0, 3).concat(hear.slice(0, 1), gap.slice(0, 1));
    if (D.d && D.d.length) out.push(Object.assign({ gram: 1 }, pick(D.d, 1)[0]));
    return shuffle(out);
  }
  function mascot(mood) { var t = document.getElementById("brezel"), m = t && t.content.querySelector(".mascot"); return m ? '<div class="mbig ' + mood + '">' + m.outerHTML + "</div>" : ""; }
  function testIntro(d, first) {
    sub = "done";
    set('<div class="card flash">' + mascot("hop") + '<div class="big"><i data-ic=party-popper></i>Tag ' + (d + 1) + ' geschafft!</div><div class="mut">' + (first ? "+50 XP · " : "") + "Station " + (d + 1) + " · " + esc(CITY[d]) + "</div>" + E("Day done — now the short test") + "</div>" +
      '<div class="card"><h3>Tagestest · 6 Fragen</h3>' + E("Day test · 6 questions, about 3 minutes") + '<div class="mut" style="margin-top:8px">4 von 6 richtig = weiter nach <b>' + esc(CITY[Math.min(LAST, d + 1)]) + "</b>. Mehr richtig = mehr Sterne.</div>" + E("4 of 6 right = the train goes on. More right = more stars.") + "</div>" +
      '<button class="btn gold" onclick="App.test(' + d + ')"><i data-ic=train-front></i>Test starten' + E("Start the test") + '</button><button class="btn alt" onclick="App.go(\'plan\')">Später' + E("Later") + "</button>");
    speak("Super! Tag " + (d + 1) + " geschafft! Jetzt ein kleiner Test.");
  }
  function test(d) {
    sub = "test"; stopTimer();
    LS = { d: d, items: testItems(DAYS[d]), i: 0, right: 0, test: 1 };
    drillDone = function (right) { LS.i++; xp(right ? 5 : 1); if (LS.i >= LS.items.length) { drillDone = null; return testResult(); } testPage(); };
    testPage();
  }
  function testPage() {
    var it = LS.items[LS.i];
    set('<div class="steps">' + LS.items.map(function (x, k) { return "<i" + (k <= LS.i ? ' class="on"' : "") + "></i>"; }).join("") + '</div><div class="mut sm">Tagestest · Station ' + (LS.d + 1) + " · " + esc(CITY[LS.d]) + " · " + (LS.i + 1) + " / " + LS.items.length + "</div>" + drillHtml(it));
    if (it.audio) setTimeout(function () { speak(it.audio); }, 250);
  }
  function testResult() {
    var d = LS.d, r = LS.right, n = LS.items.length, st = r >= n ? 3 : r >= n - 1 ? 2 : r >= n - 2 ? 1 : 0;
    S.tests = S.tests || {};
    var before = stars(d);
    if (st > before) { xp(20 * (st - before)); S.tests[d] = st; }
    var moved = st > 0 && S.cur === d && d < LAST;
    if (moved) S.cur = d + 1;
    save(); sub = "done";
    var from = CITY[d], to = CITY[Math.min(LAST, d + 1)];
    var h = '<div class="card flash">' + mascot(st ? "hop" : "sad") + '<div class="big">' + r + " / " + n + "</div>" + starRow(Math.max(st, before)) + '<div class="mut" style="margin-top:8px">' +
      (st ? (d === LAST ? "Ziel erreicht: " + CITY[LAST] + "! Du hast die Reise bis B1 geschafft." : d === 29 ? "A2-Etappe geschafft: Berlin! Weiter geht es Richtung B1." : "Bestanden! Der Zug fährt weiter.") : "Noch nicht ganz. 4 von 6 brauchst du.") + "</div>" +
      E(st ? (d === LAST ? "Journey complete — B1 level reached!" : d === 29 ? "A2 leg done — on to B1!" : "Passed! The train moves on.") : "Not yet — you need 4 of 6.") + "</div>";
    if (st && d < LAST) h += '<div class="card ride"><div class="rt"><span>' + esc(from) + '</span><span class="line"><i class="train"><i data-ic=train-front></i></i></span><span>' + esc(to) + '</span></div><div class="mut sm" style="text-align:center;margin-top:8px">Nächster Halt: ' + esc(to) + " · Tag " + (d + 2) + "</div></div>";
    if (st && d % 3 === 2 && !deckDone((d - 2) / 3)) h += '<button class="btn gold" onclick="App.deck(' + (d - 2) / 3 + ')">' + ic("layers") + "Karteikarten Tag " + (d - 1) + "–" + (d + 1) + E("Flashcards for the last 3 days") + "</button>";
    else if (st && d < LAST) h += '<button class="btn gold" onclick="App.lesson(' + (d + 1) + ')"><i data-ic=train-front></i>Weiter nach ' + esc(to) + E("Continue to the next station") + "</button>";
    if (st < 3) h += '<button class="btn alt" onclick="App.test(' + d + ')"><i data-ic=repeat></i>' + (st ? "Nochmal für mehr Sterne" : "Test wiederholen") + "</button>";
    h += '<button class="btn alt" onclick="App.go(\'plan\')"><i data-ic=map></i>Zur Reisekarte' + E("Journey map") + "</button>";
    set(h);
    speak(st ? "Bestanden! Nächster Halt: " + to : "Noch einmal versuchen!");
    LS = null;
  }

  // ---------- Karteikarten: a flip-card deck after every 3 lessons ----------
  var DC = null;
  function deckDays(g) { return [3 * g, 3 * g + 1, 3 * g + 2]; }
  function deckOpen(g) { var d = 3 * g + 2; return !!S.done[d] || testPassed(d); }
  function deckDone(g) { return !!(S.decks || {})[g]; }
  function artCls(w) { var m = /^(der|die|das)\s/.exec(w); return m ? " a-" + m[1] : ""; }
  function deck(g) {
    if (!deckOpen(g)) { toast("Erst Tag " + (3 * g + 3) + " schaffen"); return; }
    sub = "deck"; stopTimer();
    var seen = {}, keys = [];
    deckDays(g).forEach(function (d) { DAYS[d].w.forEach(function (w) { if (!seen[w[0]]) { seen[w[0]] = 1; keys.push(w[0]); } }); });
    DC = { g: g, keys: shuffle(keys), n: keys.length, i: 0, ok: 0, again: 0 };
    deckCard();
  }
  function deckCard() {
    if (DC.i >= DC.keys.length) return deckEnd();
    var k = DC.keys[DC.i], w = ALLW[k].w, left = DC.keys.length - DC.i;
    set('<div class="steps">' + '<i class="on" style="flex:' + DC.ok + '"></i><i style="flex:' + Math.max(1, DC.n - DC.ok) + '"></i></div>' +
      '<div class="mut sm">Karteikarten · Tag ' + (3 * DC.g + 1) + "–" + (3 * DC.g + 3) + " · " + DC.ok + " / " + DC.n + " gewusst · noch " + left + "</div>" + E("Flashcards — tap the card to turn it") +
      '<div class="fc" onclick="App.deckFlip()"><div class="fc-in" id="fcin"><div class="fc-f' + artCls(w[0]) + '"><div class="mut sm">Was bedeutet das?</div><div class="fc-w">' + esc(w[0]) + '</div><div class="mut sm">' + ic("pointer") + "Antippen zum Umdrehen</div></div>" +
      '<div class="fc-b"><div class="fc-w sm2">' + esc(w[1]) + '</div><div class="de" style="margin-top:12px">' + esc(w[2]) + '</div><div class="mut sm">' + esc(w[3]) + "</div></div></div></div>" +
      '<div id="fcbtn"><button class="btn alt" onclick="App.say(' + q(w[0]) + ')">' + ic("volume-2") + "Anhören</button></div>");
    speak(k);
  }
  function deckFlip() {
    var el = document.getElementById("fcin"); if (!el || el.classList.contains("on")) return;
    el.classList.add("on"); var w = ALLW[DC.keys[DC.i]].w; speak(w[2]);
    document.getElementById("fcbtn").innerHTML = '<div class="row"><button class="btn" style="background:var(--bad)" onclick="App.deckGrade(0)">' + ic("repeat") + 'Nochmal</button><button class="btn ok" onclick="App.deckGrade(1)">' + ic("circle-check") + "Gewusst</button></div>";
  }
  function deckGrade(r) {
    var k = DC.keys[DC.i];
    if (S.cards[k]) S.cards[k] = L.review(S.cards[k], !!r, T);
    if (r) { DC.ok++; xp(2); } else { DC.again++; DC.keys.push(k); xp(1); }
    DC.i++; save(); deckCard();
  }
  function deckEnd() {
    var g = DC.g, first = !deckDone(g);
    S.decks = S.decks || {}; S.decks[g] = T; if (first) xp(30); save(); sub = "done";
    set('<div class="card flash">' + mascot("hop") + '<div class="big">' + DC.n + ' Wörter</div><div class="mut">' + (DC.again ? DC.again + "× nochmal gebraucht" : "alles beim ersten Mal gewusst!") + (first ? " · +30 XP" : "") + "</div>" + E("Deck done") + "</div>" +
      (3 * g + 3 < N && unlocked(3 * g + 3) ? '<button class="btn gold" onclick="App.lesson(' + (3 * g + 3) + ')">' + ic("train-front") + "Weiter nach " + esc(CITY[3 * g + 3]) + "</button>" : "") +
      '<button class="btn alt" onclick="App.deck(' + g + ')">' + ic("repeat") + 'Nochmal durchgehen</button><button class="btn alt" onclick="App.go(\'plan\')">' + ic("map") + "Zur Reisekarte</button>");
    DC = null;
  }

  // ---------- Meine Karten: flashcards from Muhammad's own chats and notebook (KARTEN in karten.js) ----------
  // progress lives in S.kk (not S.cards: those keys must be course words)
  var KC = null, KM = { gap: "املا الفراغ", ar: "عربي ← ألماني", de: "ألماني ← عربي" };
  function kKey(D, c) { return D.id + ":" + c[1].replace(/[\[\]]/g, ""); }
  function kS() { return S.kk = S.kk || {}; }
  function kDeck(id) { return KARTEN.filter(function (D) { return D.id === id; })[0]; }
  function kAll() { var o = []; KARTEN.forEach(function (D) { D.c.forEach(function (c) { o.push({ k: kKey(D, c), c: c, D: D }); }); }); return o; }
  function kDue() { var kk = kS(); return kAll().filter(function (x) { return kk[x.k] && kk[x.k].due <= T; }); }
  function kKnown(D) { var kk = kS(); return D.c.filter(function (c) { var x = kk[kKey(D, c)]; return x && x.b >= 2; }).length; }
  function kAr(t) { return '<span dir="rtl" class="kar">' + esc(t).replace(/-?[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9.,?!'’\/+ -]*/g, function (m) { var e = m.replace(/[ ,\/+-]+$/, ""); return "<bdi dir=ltr>" + e + "</bdi>" + m.slice(e.length); }) + "</span>"; }
  function kDe(t, gap) { return '<span dir="ltr">' + esc(t).replace(/\[([^\]]+)\]/g, function (_, w) { return gap ? '<b class="kgap">' + "_".repeat(Math.max(3, Math.min(6, w.length))) + "</b>" : '<b class="kmk">' + w + "</b>"; }) + "</span>"; }
  function kPlain(t) { return t.replace(/[\[\]]/g, ""); }
  function kHasGap(t) { return /\[/.test(t) && !/[A-Za-zÄÖÜäöüß]\[|\][A-Za-zÄÖÜäöüß]/.test(t); }
  function kMode(m) { S.kmode = m; save(); var y = V().scrollTop; karten(); V().scrollTop = y; }
  function karten() {
    sub = "karten"; tab = "lernen"; tabs(); stopTimer(); KC = null;
    var due = kDue().length, all = 0, kn = 0, seen = Object.keys(kS()).length, m = S.kmode || "gap";
    KARTEN.forEach(function (D) { all += D.c.length; kn += kKnown(D); });
    set('<h1 class="ptitle">Meine Karten</h1><div class="psub">' + all + " Karten, alle Themen gemischt</div>" +
      '<div class="card"><div class="ar"><b>' + kn + " من " + all + ' كارت ثابت معاك</b><div class="mut sm">كل جولة 20 كارت مكس من كل المواضيع. اللي تغلط فيه يرجعلك النهارده، واللي تعرفه يرجع بعد يوم، يومين، 4...</div></div>' + bar(kn * 100 / all) +
      '<button class="btn gold" id="kgo" onclick="App.kStart(\'mix\')">' + ic("layers") + "Los geht's · 20 Karten</button></div>" +
      '<div class="bento"><div class="card"><div class="mut sm ar">مراجعة النهارده</div><div class="big-n">' + due + '</div></div><div class="card"><div class="mut sm ar">لسه ماشفتهاش</div><div class="big-n">' + Math.max(0, all - seen) + "</div></div></div>" +
      '<div class="ar kgrp">طريقة السؤال</div><div class="gm" dir="rtl">' + Object.keys(KM).map(function (k) { return '<button class="' + (k === m ? "on" : "") + '" onclick="App.kMode(\'' + k + '\')">' + KM[k] + "</button>"; }).join("") + "</div>");
  }
  // one new card from each topic in turn, topics in random order, so every round is a real mix
  function kMixNew(neu) {
    var by = {}, o = []; shuffle(neu).forEach(function (x) { (by[x.D.id] = by[x.D.id] || []).push(x); });
    var ids = shuffle(Object.keys(by));
    while (o.length < neu.length) ids.forEach(function (d) { if (by[d].length) o.push(by[d].pop()); });
    return o;
  }
  function kStart(id) {
    var kk = kS(), pool = id === "due" ? kDue() : id === "mix" ? kAll() : kDeck(id).c.map(function (c) { var D = kDeck(id); return { k: kKey(D, c), c: c, D: D }; });
    var due = shuffle(pool.filter(function (x) { return kk[x.k] && kk[x.k].due <= T; })), neu = pool.filter(function (x) { return !kk[x.k]; }), rest = shuffle(pool.filter(function (x) { return kk[x.k] && kk[x.k].due > T; }));
    if (id === "mix") neu = kMixNew(neu);
    var d1 = id === "mix" ? due.slice(0, 12) : due, d2 = due.slice(d1.length);   // reviews first, but a mixed round always leaves room for new cards
    var list = d1.concat(neu.slice(0, 20 - Math.min(20, d1.length)), d2, rest).slice(0, 20);
    if (!list.length) { toast("Nichts fällig ✓"); return karten(); }
    sub = "kcard"; KC = { id: id, list: shuffle(list), n: list.length, i: 0, ok: 0, again: 0 };
    kCard();
  }
  function kFaces(x) {   // → { q: small label, f: front html, b: back html, say: German to read, first: read it before flipping }
    var c = x.c, m = S.kmode || "gap";
    if (c[0] === "g") return { q: "der, die oder das?", f: esc(c[1]) + '<div class="kx">' + kAr(c[3]) + "</div>", b: '<span class="k-' + c[2] + '">' + c[2] + " " + esc(c[1]) + '</span><div class="kx">' + kAr(c[3]) + '</div><div class="kx mut">' + kAr(c[4]) + "</div>", say: c[2] + " " + c[1] };
    if (c[0] === "r") { var de = !/[\u0600-\u06ff]/.test(c[2]); return { q: esc(x.D.de), f: kAr(c[1]).replace(/: (<bdi[^>]*>[^<]{14,})/, ":<br>$1"), b: (de ? '<span dir="ltr">' + esc(c[2]) + "</span>" : kAr(c[2])) + '<div class="kx">' + (/[\u0600-\u06ff]/.test(c[3]) ? kAr(c[3]) : '<span dir="ltr">' + esc(c[3]) + "</span>") + "</div>", say: !/[\u0600-\u06ff]/.test(c[3]) && /[.!?]$/.test(c[3]) ? c[3] : de ? c[2].replace(/[·%0-9]/g, "") : "" }; }
    var full = kDe(c[1]) + '<div class="kx">' + kAr(c[2]) + "</div>" + (c[3] ? '<div class="kx">' + kDe(c[3]) + "</div>" : "");
    if (c[0] === "s" && m === "gap" && kHasGap(c[1])) return { q: "Was fehlt?", f: kDe(c[1], 1) + '<div class="kx">' + kAr(c[2]) + "</div>", b: full, say: kPlain(c[1]) };
    if (m === "de") return { q: "Was bedeutet das?", f: '<span dir="ltr">' + esc(kPlain(c[1])) + "</span>", b: full, say: kPlain(c[3] || c[1]), first: kPlain(c[1]) };
    return { q: "Sag es auf Deutsch!", f: kAr(c[2]), b: full, say: c[3] ? kPlain(c[1]) + ". " + kPlain(c[3]) : kPlain(c[1]) };
  }
  function kCard() {
    if (KC.i >= KC.list.length) return kEnd();
    var x = KC.list[KC.i], F = KC.F = kFaces(x), art = x.c[0] === "g";
    set('<div class="steps"><i class="on" style="flex:' + KC.ok + '"></i><i style="flex:' + Math.max(1, KC.n - KC.ok) + '"></i></div><div class="mut sm">' + esc(x.D.de) + " · " + KC.ok + " / " + KC.n + " gewusst</div>" +
      '<div class="fc kfc"' + (art ? "" : ' onclick="App.kFlip()"') + '><div class="fc-in" id="fcin"><div class="fc-f"><div class="mut sm">' + F.q + '</div><div class="fc-w sm2">' + F.f + "</div>" + (art ? "" : '<div class="mut sm">' + ic("pointer") + "Antippen zum Umdrehen</div>") + '</div><div class="fc-b"><div class="fc-w sm2">' + F.b + "</div></div></div></div>" +
      '<div id="fcbtn">' + (art ? '<div class="row">' + ["der", "die", "das"].map(function (a) { return '<button class="btn kart-' + a + '" onclick="App.kArt(\'' + a + '\')">' + a + "</button>"; }).join("") + "</div>" : "") + "</div>");
    if (F.first) speak(F.first);
  }
  function kFlip() {
    var el = document.getElementById("fcin"); if (!el || el.classList.contains("on")) return;
    el.classList.add("on"); if (KC.F.say) speak(KC.F.say);
    document.getElementById("fcbtn").innerHTML = '<div class="row"><button class="btn" style="background:var(--bad)" onclick="App.kGrade(0)">' + ic("repeat") + 'Nochmal</button><button class="btn ok" onclick="App.kGrade(1)">' + ic("circle-check") + "Gewusst</button></div>" + (KC.F.say ? '<button class="btn alt" onclick="App.kSay()">' + ic("volume-2") + "Anhören</button>" : "");
  }
  function kArt(a) {
    var el = document.getElementById("fcin"), c = KC.list[KC.i].c, right = a === c[2]; if (el.classList.contains("on")) return;
    el.classList.add("on"); speak(KC.F.say);
    document.getElementById("fcbtn").innerHTML = '<div class="fb ' + (right ? "ok" : "bad") + '">' + (right ? "Richtig!" : esc(a) + " ist falsch → " + c[2] + " " + esc(c[1])) + '</div><button class="btn" onclick="App.kGrade(' + (right ? 1 : 0) + ')">Weiter</button>';
  }
  function kGrade(r) {
    var x = KC.list[KC.i], kk = kS();
    if (!x.re || !r) kk[x.k] = L.review(kk[x.k] || L.newCard(T), !!r, T);   // a repeat in the same round does not climb a box
    if (r) KC.ok++; else { KC.again++; KC.list.push({ k: x.k, c: x.c, D: x.D, re: 1 }); }
    KC.i++; xp(r ? 2 : 1); kCard();
  }
  function kEnd() {
    var id = KC.id, n = KC.n, ag = KC.again; sub = "karten"; KC = null;
    set('<div class="card flash">' + mascot("hop") + '<div class="big">' + n + ' Karten</div><div class="mut">' + (ag ? ag + "× nochmal gebraucht" : "alles beim ersten Mal gewusst!") + "</div></div>" +
      '<button class="btn gold" onclick="App.kStart(\'' + id + '\')">' + ic("layers") + 'Nächste Runde</button><button class="btn alt" onclick="App.karten()">Fertig für heute</button>');
  }

  // ---------- Beispiele: any word or verb → 5 example sentences with pronouns + English (Tatoeba) ----------
  var VMAP = null, HTTP = {}, httpN = 0, EXQ = null;
  var PRON = [["ich", "I"], ["du", "you"], ["er", "he"], ["sie", "she"], ["es", "it"], ["wir", "we"], ["ihr", "you (all)"], ["sie", "they"], ["Sie", "you (formal)"]];
  function verbs() {
    if (VMAP || typeof VERBS_DE === "undefined") return VMAP || {};
    VMAP = {};
    VERBS_DE.split(";").forEach(function (e) {
      var i = e.indexOf(":"), inf = i < 0 ? e : e.slice(0, i);
      VMAP[inf] = i < 0 ? null : e.slice(i + 1).split(",");
    });
    return VMAP;
  }
  function conj(inf) {   // → [ich, du, er, wir, ihr, sie] or null
    var V = verbs(); if (!(inf in V)) return null;
    if (V[inf]) return V[inf];
    var st = inf.replace(/e?n$/, "");
    return [st + "e", st + "st", st + "t", inf, st + "t", inf];
  }
  function httpGet(url) {
    return new Promise(function (res) {
      if (M && M.httpGet) { var id = "h" + (++httpN); HTTP[id] = res; M.httpGet(id, url); setTimeout(function () { if (HTTP[id]) { delete HTTP[id]; res(null); } }, 20000); }
      else fetch(url).then(function (r) { return r.ok ? r.text() : null; }).then(res, function () { res(null); });
    });
  }
  function onHttp(id, body) { var r = HTTP[id]; if (r) { delete HTTP[id]; r(body); } }
  function tato(q, limit) {
    var u = "https://api.tatoeba.org/v1/sentences?lang=deu&sort=relevance&word_count=3-12&trans:lang=eng&showtrans:lang=eng&limit=" + (limit || 10) + "&q=" + encodeURIComponent(q);
    return httpGet(u).then(function (t) {
      if (!t) return null;
      try {
        return (JSON.parse(t).data || []).map(function (s) {
          var tr = [].concat.apply([], (s.translations || []).map(function (x) { return Array.isArray(x) ? x : [x]; })).filter(function (x) { return x && x.lang === "eng"; });
          return tr.length ? { de: s.text, en: tr[0].text } : null;
        }).filter(Boolean);
      } catch (e) { return null; }
    });
  }
  function subjOf(de) {   // the pronoun a sentence starts with (or right after the verb in a question)
    var w = de.replace(/[„“"«»]/g, "").split(/[\s,.!?]+/).filter(Boolean), P = ["ich", "du", "er", "sie", "es", "wir", "ihr"];
    for (var k = 0; k < Math.min(3, w.length); k++) { var lw = w[k].toLowerCase(); if (P.indexOf(lw) >= 0) return w[k] === "Sie" && k > 0 ? "Sie" : lw; }
    return null;
  }
  function beispiele() {
    var last = (S.exq || [])[0] || "";
    var h = '<div class="card"><h2 style="margin:0">' + ic("message-circle") + 'Beispiele</h2>' + E("Type any German verb or word — get 5 example sentences with pronouns, in English too") +
      '<div class="row" style="margin-top:12px"><input class="t" id="exw" placeholder="z. B. gehen, anrufen, der Termin" autocapitalize="off" autocomplete="off" value="' + esc(last) + '" onkeydown="if(event.key===\'Enter\')App.exGo()"><button class="btn gold" style="flex:none;width:auto;margin:0" onclick="App.exGo()">' + ic("search") + "Los</button></div>";
    if ((S.exq || []).length) h += '<div class="chips" style="margin:12px 0 0">' + S.exq.map(function (w) { return '<button class="chip" onclick="App.exGo(' + q(w) + ')">' + esc(w) + "</button>"; }).join("") + "</div>";
    h += '</div><div id="exout">' + (EXQ ? "" : '<div class="card mut">Gib ein Verb (gehen, sich freuen, anrufen) oder ein Wort (Termin, schnell) ein.' + E("Verbs get a sentence for ich, du, er/sie, wir and sie/ihr.") + "</div>") + "</div>";
    set(h);
    if (EXQ) exGo(EXQ);
  }
  function hl(de, forms) {
    var t = esc(de);
    forms.filter(Boolean).forEach(function (f) { f.split(" ").forEach(function (p) { if (p.length > 1) t = t.replace(new RegExp("(^|[^\\wäöüß])(" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![\\wäöüß])", "gi"), "$1<b class=\"hl\">$2</b>"); }); });
    return t;
  }
  function exCard(x, forms) {
    var p = x.p ? '<span class="pr">' + esc(x.p) + " · " + esc(x.pe) + "</span>" : '<span class="pr mut">Beispiel</span>';
    return '<div class="card exs">' + p + '<div class="row" style="align-items:flex-start;margin-top:8px"><div style="flex:1"><div class="de" style="font-size:18px">' + hl(x.de, forms) + '</div><div class="mut" style="margin-top:4px">' + esc(x.en) + "</div></div>" + sayBtn(x.de) + "</div></div>";
  }
  function exGo(w) {
    var inp = document.getElementById("exw");
    w = String(w != null ? w : inp ? inp.value : "").trim().replace(/\s+/g, " ");
    if (!w) return;
    if (inp) inp.value = w;
    EXQ = w;
    S.exq = [w].concat((S.exq || []).filter(function (x) { return x.toLowerCase() !== w.toLowerCase(); })).slice(0, 8); save();
    var out = document.getElementById("exout"); if (!out) return;
    var refl = /^sich\s+/i.test(w), inf = w.replace(/^sich\s+/i, "").toLowerCase(), F = /^[a-zäöüß]+$/.test(inf) ? conj(inf) : null;
    var h = "";
    if (F) {
      var R = ["mich", "dich", "sich", "uns", "euch", "sich"];
      var row = function (i, p, pe) { var f = F[i].split(" "); var de = p + " " + f[0] + (refl ? " " + R[i] : "") + (f[1] ? " … " + f[1] : ""); return "<tr><td><b>" + esc(de) + '</b></td><td class="mut">' + esc(pe) + "</td></tr>"; };
      h += '<div class="card"><h3 style="margin:0 0 8px">' + esc((refl ? "sich " : "") + inf) + ' · Präsens</h3><table class="g"><tr><td>Deutsch</td><td>English</td></tr>' +
        row(0, "ich", "I") + row(1, "du", "you") + row(2, "er / sie / es", "he / she / it") + row(3, "wir", "we") + row(4, "ihr", "you (all)") + row(5, "sie / Sie", "they / you (formal)") + "</table></div>";
    }
    h += '<div id="exlist"><div class="card mut">' + ic("search") + "Suche Beispiele …</div></div>";
    out.innerHTML = h;
    var done = function (list, forms) {
      if (EXQ !== w) return;
      var el = document.getElementById("exlist"); if (!el) return;
      if (list === null) { el.innerHTML = '<div class="card fb bad">Keine Verbindung — Beispielsätze brauchen Internet.' + E("No connection — example sentences need the internet.") + "</div>"; return; }
      if (!list.length) { el.innerHTML = '<div class="card mut">Keine Beispiele für „' + esc(w) + '“ gefunden. Prüf die Schreibweise (Nomen groß: der Termin → Termin).' + E("Nothing found — check the spelling.") + "</div>"; return; }
      el.innerHTML = '<div class="mut sm" style="margin:12px 0 0">' + list.length + " Beispiele · Sätze von Tatoeba.org (CC BY 2.0 FR)</div>" + list.map(function (x) { return exCard(x, forms); }).join("");
    };
    if (F) {
      var part = function (i) { var f = F[i].split(" "); return { v: f[0], pre: f[1] || "" }; };
      var G = [[["ich", 0]], [["du", 1]], [["er", 2], ["sie", 2], ["es", 2]], [["wir", 3]], [["sie", 5], ["ihr", 4]]];
      var LBL = { ich: "I", du: "you", er: "he", sie: "she", es: "it", wir: "we", ihr: "you (all)" };
      var forms = F.map(function (x) { return x; });
      Promise.all(G.map(function (g) {
        var qs = g.map(function (pp) { var f = part(pp[1]); return '"' + pp[0] + " " + f.v + '" | "' + f.v + " " + pp[0] + '"'; }).join(" | ");
        var pre = part(g[0][1]).pre;
        return tato("(" + qs + ")" + (pre ? " " + pre : "") + (refl ? " (mich | dich | sich | uns | euch)" : ""), 8).then(function (r) { return { g: g, r: r }; });
      })).then(function (res) {
        if (res.every(function (x) { return x.r === null; })) return done(null);
        var used = {}, list = [];
        res.forEach(function (x, gi) {
          var pick = (x.r || []).filter(function (s) { return !used[s.de]; }).sort(function (a, b) { return a.de.length - b.de.length; })[Math.min(1, Math.max(0, (x.r || []).length - 1))] || (x.r || [])[0];
          if (!pick || used[pick.de]) return;
          used[pick.de] = 1;
          var sp = subjOf(pick.de) || x.g[0][0];
          var pe = gi === 4 ? (sp === "ihr" ? "you (all)" : sp === "Sie" ? "you (formal)" : "they") : (LBL[sp] || LBL[x.g[0][0]]);
          list.push({ de: pick.de, en: pick.en, p: gi === 4 && sp === "sie" ? "sie" : sp, pe: pe });
        });
        if (list.length >= 5) return done(list, forms);
        // fill up with any sentence that uses the verb
        tato("(" + F.map(function (x) { return '"' + x.split(" ")[0] + '"'; }).join(" | ") + ")", 20).then(function (more) {
          (more || []).forEach(function (s) { if (list.length < 5 && !used[s.de]) { used[s.de] = 1; var sp = subjOf(s.de); list.push({ de: s.de, en: s.en, p: sp, pe: sp ? (LBL[sp] || "you (formal)") : "" }); } });
          done(list, forms);
        });
      });
    } else {
      tato('"' + w.replace(/"/g, "") + '"', 40).then(function (r) {
        if (r === null) return done(null);
        var byP = {}, rest = [];
        r.sort(function (a, b) { return a.de.length - b.de.length; }).forEach(function (s) { var p = subjOf(s.de); if (p && !byP[p]) byP[p] = s; else rest.push(s); });
        var order = ["ich", "du", "er", "sie", "wir", "ihr", "es", "Sie"], list = [];
        order.forEach(function (p) { if (byP[p] && list.length < 5) list.push({ de: byP[p].de, en: byP[p].en, p: p, pe: { ich: "I", du: "you", er: "he", sie: "she / they", es: "it", wir: "we", ihr: "you (all)", Sie: "you (formal)" }[p] }); });
        rest.forEach(function (s) { if (list.length < 5) list.push({ de: s.de, en: s.en, p: null }); });
        done(list, [w.replace(/^(der|die|das)\s+/i, "")]);
      });
    }
  }

  // ---------- Plan ----------
  function plan() {
    var passed = DAYS.filter(function (D, i) { return testPassed(i); }).length, allSt = DAYS.reduce(function (t, D, i) { return t + stars(i); }, 0);
    var cur = Math.min(LAST, S.cur), h = '<div class="card"><h2>Deine Reise bis B1</h2>' + E("Your journey to B1 — " + N + " stations: Hamburg → Berlin (A2) → Schwelm (B1)") +
      '<div class="row" style="margin-top:8px"><div><div class="big-n">' + passed + '<span class="mut" style="font-size:15px"> / ' + N + '</span></div><div class="mut sm">Stationen</div></div><div><div class="big-n">' + allSt + '<span class="mut" style="font-size:15px"> / 90</span></div><div class="mut sm">Sterne</div></div></div>' +
      '<div class="mut sm" style="margin-top:8px">Jetzt in <b>' + esc(CITY[cur]) + "</b> · jeder Tag endet mit einem kurzen Test.</div>" + E("Each day ends with a short test; pass it and the train moves on.") + "</div>";
    var rows = DAYS.map(function (D, i) {
      var x = [50, 74, 82, 66, 40, 22, 18, 34][i % 8];
      var done = testPassed(i), open = unlocked(i), isCur = i === cur, ex = D.lv === "Exam";
      var cls = "stop" + (done ? " done" : "") + (isCur ? " cur" : "") + (!open ? " lock" : "") + (ex ? " ex" : "");
      var icon = done ? ic("check") : !open ? ic("lock") : isCur ? ic("train-front") : ex ? ic("flag") : String(i + 1);
      var tag = done ? starRow(stars(i)) : S.done[i] ? '<span class="tt">Test offen</span>' : isCur ? '<span class="tt">Nächster Halt</span>' : "";
      return { x: x, idx: i, html: '<div class="stn" style="--x:' + x + '%;top:' + (i * 96) + 'px"><button class="' + cls + '" onclick="App.stop(' + i + ')" aria-label="Tag ' + (i + 1) + '">' + icon + '</button><div class="lb' + (x > 55 ? " l" : "") + '"><b>' + esc(CITY[i]) + '</b><span>Tag ' + (i + 1) + " · " + esc(D.t) + "</span>" + tag + "</div></div>" };
    });
    // a flashcard stop after every 3 stations
    var all = [], k = 0;
    rows.forEach(function (r, i) {
      all.push(r);
      if (i % 3 === 2) {
        var g = (i - 2) / 3, op = deckOpen(g), dn = deckDone(g), x = [36, 64][g % 2];
        all.push({ x: x, deck: 1, cur: false, html: function (top) { return '<div class="stn deckstop" style="--x:' + x + "%;top:" + top + 'px"><button class="stop fcs' + (dn ? " done" : "") + (!op ? " lock" : "") + '" onclick="App.deck(' + g + ')" aria-label="Karteikarten">' + (dn ? ic("check") : ic("layers")) + '</button><div class="lb' + (x > 55 ? " l" : "") + '"><b>Karteikarten</b><span>Wörter von Tag ' + (i - 1) + "–" + (i + 1) + "</span>" + (dn ? '<span class="tt" style="color:var(--ok)">geschafft</span>' : op ? '<span class="tt">bereit</span>' : "") + "</div></div>"; } });
      }
    });
    rows = all.map(function (r, i) { return { x: r.x, html: typeof r.html === "function" ? r.html(i * 96) : r.html.replace(/top:\d+px/, "top:" + (i * 96) + "px"), idx: r.idx } });
    var curRow = 0; all.forEach(function (r, i) { if (!r.deck && r.idx === cur) curRow = i; });
    var H = 96, pts = rows.map(function (r, i) { return r.x + "," + (i * H + 28); }).join(" ");
    var donePts = rows.filter(function (r, i) { return i <= curRow; }).map(function (r, i) { return r.x + "," + (i * H + 28); }).join(" ");
    h += '<div class="journey" style="height:' + (rows.length * H) + 'px"><svg viewBox="0 0 100 ' + (rows.length * H) + '" preserveAspectRatio="none" aria-hidden="true"><polyline class="rail" points="' + pts + '"/><polyline class="rail on" points="' + donePts + '"/></svg>' + rows.map(function (r) { return r.html; }).join("") + "</div>";
    set(h);
    var c = document.querySelector(".stop.cur"); if (c) setTimeout(function () { c.scrollIntoView({ block: "center" }); }, 50);
  }
  function stop(i) {
    if (!unlocked(i)) { toast("Erst den Test von Tag " + i + " bestehen"); return; }
    if (S.done[i] && !testPassed(i)) return testIntro(i, false);
    lesson(i);
  }

  // ---------- Lesson: words → grammar → practice → speak → write ----------
  var LS = null;
  var STEPS = ["<i data-ic=book-open></i>Wörter", "<i data-ic=ruler></i>Grammatik", "<i data-ic=pencil></i>Übungen", "<i data-ic=speech></i>Sprechen", "<i data-ic=pencil></i>Mein Leben"], STEPS_EN = ["Words", "Grammar", "Exercises", "Speaking", "My life"];
  function lesson(i, step) {
    S.cur = i; drillDone = null; save();
    LS = { d: i, step: step != null ? step : (S.steps[i] || 0) };
    sub = "lesson"; stopTimer(); runStep();
  }
  function stepHead() {
    var D = DAYS[LS.d];
    return '<div class="steps">' + STEPS.map(function (s, k) { return "<i" + (k <= LS.step ? ' class="on"' : "") + "></i>"; }).join("") + '</div><div class="mut sm">Tag ' + (LS.d + 1) + " · " + STEPS[LS.step] + " · " + STEPS_EN[LS.step] + "</div><h2 style=\"margin:2px 0 0\">" + esc(D.t) + "</h2>" + E(D.my.p.split(/[.:]/)[0]) + '<div style="height:8px"></div>';
  }
  function runStep() {
    S.steps[LS.d] = LS.step; save();
    [stepWords, stepGrammar, stepPractice, stepSpeak, stepWrite][LS.step]();
  }
  function nextStep() { if (LS.step < 4) { LS.step++; runStep(); } else finishLesson(); }
  function stepWords() {
    var D = DAYS[LS.d], h = stepHead() + '<div class="mut">Tap <i data-ic=volume-2></i>to hear, <i data-ic=turtle></i>slow. Say each word aloud 2×. They go into your spaced-repetition review.</div>';
    D.w.forEach(function (w) {
      if (!S.cards[w[0]]) S.cards[w[0]] = L.newCard(T);
      h += '<div class="card"><div class="row"><div><div style="font-size:19px;font-weight:800">' + esc(w[0]) + '</div><div class="mut">' + esc(w[1]) + '</div></div><div style="flex:none" class="row">' + sayBtn(w[0]) + "</div></div>" +
        '<div class="ex"><div style="flex:1"><div class="de">' + esc(w[2]) + '</div><div class="mut sm">' + esc(w[3]) + "</div></div>" + sayBtn(w[2]) + sayBtn(w[2], 1) + "</div></div>";
    });
    save();
    set(h + '<button class="btn" onclick="App.next()">Weiter → Grammatik' + E("Next → grammar") + '</button>');
  }
  function grammarHtml(D) {
    var h = '<div class="card"><span class="tag">' + esc(D.lv) + '</span><h3 style="margin-top:6px">' + esc(D.g) + "</h3><div>" + esc(D.x) + "</div>";
    if (D.tab) h += '<table class="g">' + D.tab.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>";
    h += "</div><div class=\"card\"><h3>Beispiele</h3>" + E("Examples") + D.eg.map(function (e) { return '<div class="ex"><div style="flex:1"><div class="de">' + esc(e[0]) + '</div><div class="mut sm">' + esc(e[1]) + "</div></div>" + sayBtn(e[0]) + "</div>"; }).join("") + "</div>";
    h += '<div class="card"><a class="mut" href="#" onclick="App.yt(' + q(D.g) + ');return false"><i data-ic=tv></i>Video zu „' + esc(D.g) + '" auf YouTube</a></div>';
    return h;
  }
  function stepGrammar() { set(stepHead() + grammarHtml(DAYS[LS.d]) + '<button class="btn" onclick="App.next()">Weiter → Übungen' + E("Next → exercises") + '</button>'); }

  // practice = auto word drills + the day's grammar drills
  function autoDrills(D) {
    var pool = Object.keys(ALLW).map(function (k) { return ALLW[k].w; });
    var out = [];
    pick(D.w, 4).forEach(function (w) {
      var wrong = pick(pool.filter(function (x) { return x[1] !== w[1]; }), 2).map(function (x) { return x[1]; });
      var o = shuffle([w[1]].concat(wrong));
      out.push({ k: "mc", q: "Was bedeutet „" + w[0] + "“?", en: "What does it mean?", o: o, a: o.indexOf(w[1]), say: w[0], why: w[2] + " — " + w[3], word: w[0] });
    });
    pick(D.w, 2).forEach(function (w) {
      var wrong = pick(D.w.filter(function (x) { return x[0] !== w[0]; }), 2).map(function (x) { return x[0]; });
      var o = shuffle([w[0]].concat(wrong));
      out.push({ k: "mc", q: "Hör zu — welches Wort?", en: "Listen — which word?", o: o, a: o.indexOf(w[0]), audio: w[0], hear: 1, word: w[0] });
    });
    pick(D.w, 2).forEach(function (w) {
      var bare = w[0].replace(/^(der|die|das)\s+/, "");
      out.push({ k: "gap", q: "Auf Deutsch: „" + w[1] + "“", a: [w[0], bare], en: "Write it in German", ex: w[2] + " — " + w[3], h: /^(der|die|das)\s/.test(w[0]) ? "Noun — write it with der/die/das" : "", word: w[0] });
    });
    return out;
  }
  function stepPractice() {
    var D = DAYS[LS.d];
    LS.items = shuffle(autoDrills(D)).concat(D.d.map(function (x) { return Object.assign({ gram: 1 }, x); }));
    LS.i = 0; LS.right = 0;
    drillPage();
  }
  function drillPage() {
    if (LS.i >= LS.items.length) {
      var pct = Math.round(100 * LS.right / LS.items.length);
      set(stepHead() + '<div class="card flash"><div class="big">' + (pct >= 80 ? "<i data-ic=party-popper></i>" : "") + " " + pct + '%</div><div class="mut">' + LS.right + " / " + LS.items.length + " richtig · Fehler landen in <i data-ic=repeat></i>Review → Fehler</div></div>" +
        '<button class="btn" onclick="App.next()">Weiter → Sprechen' + E("Next → speaking") + '</button><button class="btn alt" onclick="App.redoPractice()">Nochmal üben</button>');
      return;
    }
    var it = LS.items[LS.i];
    set(stepHead() + '<div class="mut sm">' + (LS.i + 1) + " / " + LS.items.length + "</div>" + drillHtml(it));
    if (it.audio) setTimeout(function () { speak(it.audio); }, 250);
  }
  function drillHtml(it) {
    var h = '<div class="card"><h3>' + esc(it.q) + "</h3>" + (it.k !== "order" ? E(it.en) : "");
    if (it.say && !it.hear) h += sayBtn(it.say);
    if (it.audio) h += '<button class="btn alt" onclick="App.say(' + q(it.audio) + ')"><i data-ic=volume-2></i>Nochmal hören</button>';
    if (it.k === "mc") h += it.o.map(function (o, j) { return '<button class="opt" onclick="App.mc(' + j + ',this)">' + esc(o) + "</button>"; }).join("");
    if (it.k === "gap") h += '<input class="t" id="gap" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Antwort…" onkeydown="if(event.key===\'Enter\')App.gapCheck()"><button class="btn" onclick="App.gapCheck()">Prüfen</button>' + (it.h ? '<div class="mut sm">' + esc(it.h) + "</div>" : "");
    if (it.k === "order") {
      it._sh = it._sh || shuffle(it.w.map(function (w, j) { return j; }));
      it._ans = [];
      h += E(it.en) + '<div class="ans" id="ans"></div><div class="chips" id="chips">' + it._sh.map(function (j) { return '<button class="chip" id="c' + j + '" onclick="App.chip(' + j + ')">' + esc(it.w[j]) + "</button>"; }).join("") + '</div><button class="btn" onclick="App.orderCheck()">Prüfen</button><button class="btn alt" onclick="App.orderReset()">↺ Zurück</button>';
    }
    return h + '<div id="fb"></div></div>';
  }
  var drillDone = null;   // callback(right) for the current drill context
  function curItem() { return LS && LS.items ? LS.items[LS.i] : null; }
  function feedback(right, msg, it) {
    var fb = document.getElementById("fb");
    fb.innerHTML = '<div class="fb ' + (right ? "ok" : "bad") + '">' + msg + "</div>" + '<button class="btn" onclick="App.drillNext(' + (right ? 1 : 0) + ')">Weiter</button>';
    fb.scrollIntoView({ behavior: "smooth", block: "end" });
    [].forEach.call(document.querySelectorAll(".opt,#gap,.chip"), function (b) { b.disabled = true; });
    if (it.gram) { S.acc.g[1]++; if (right) S.acc.g[0]++; }
    if (it.hear) { S.acc.h[1]++; if (right) S.acc.h[0]++; }
    if (it.word && S.cards[it.word]) S.cards[it.word] = L.review(S.cards[it.word], right, T);
    if (!right) { var key = it.q + "|" + (it.w || []).join(" "); if (!S.mist.some(function (m) { return m.key === key; })) { var c = Object.assign({}, it); delete c._sh; delete c._ans; S.mist.push({ key: key, it: c }); if (S.mist.length > 200) S.mist.shift(); } }
    else { var key2 = it.q + "|" + (it.w || []).join(" "); S.mist = S.mist.filter(function (m) { return m.key !== key2; }); }
    save();
    if (right) speak(it.k === "order" ? it.w.join(" ") : it.k === "mc" && it.say ? it.say : "Richtig");
  }
  function mc(j, el) {
    var it = curItem(); var right = j === it.a;
    el.classList.add(right ? "ok" : "bad");
    document.querySelectorAll(".opt")[it.a].classList.add("ok");
    feedback(right, (right ? "<i data-ic=circle-check></i>Richtig!" : "<i data-ic=circle-x></i>Richtig ist: " + esc(it.o[it.a])) + (it.why ? '<div class="sm" style="font-weight:400;margin-top:4px"><i data-ic=lightbulb></i>' + esc(it.why) + "</div>" : ""), it);
  }
  function gapCheck() {
    var it = curItem(), v = document.getElementById("gap").value, g = L.grade(v, it.a);
    if (g === "no" && !v.trim()) return;
    var full = it.k === "gap" && it.q.indexOf("___") >= 0 ? it.q.replace(/_+/, it.a[0]) : it.a[0];
    feedback(g !== "no", (g === "ok" ? "<i data-ic=circle-check></i>Richtig!" : g === "typo" ? "Fast! Tippfehler — richtig: " + esc(it.a[0]) : "<i data-ic=circle-x></i>Richtig: " + esc(it.a[0])) +
      '<div class="sm" style="font-weight:400;margin-top:4px">' + esc(it.ex || full) + "</div>", it);
  }
  function chip(j) {
    var it = curItem(), b = document.getElementById("c" + j);
    if (b.classList.contains("used")) return;
    b.classList.add("used"); it._ans.push(j);
    document.getElementById("ans").innerHTML = it._ans.map(function (k) { return '<span class="chip">' + esc(it.w[k]) + "</span>"; }).join("");
  }
  function orderReset() { var it = curItem(); it._ans = []; document.getElementById("ans").innerHTML = ""; [].forEach.call(document.querySelectorAll("#chips .chip"), function (b) { b.classList.remove("used"); }); }
  function orderCheck() {
    var it = curItem(); if (it._ans.length < it.w.length) { toast("Use all words "); return; }
    var mine = it._ans.map(function (k) { return it.w[k]; }).join(" "), right = L.norm(mine) === L.norm(it.w.join(" "));
    feedback(right, (right ? "<i data-ic=circle-check></i>Perfekt!" : "<i data-ic=circle-x></i>Richtig: " + esc(it.w.join(" "))) + '<div class="sm" style="font-weight:400;margin-top:4px">' + esc(it.en) + "</div>", it);
  }
  function drillNext(right) {
    if (right) LS.right++;
    if (drillDone) return drillDone(right);
    xp(right ? 10 : 2); LS.i++; drillPage();
  }

  function stepSpeak() {
    var D = DAYS[LS.d];
    LS.sp = D.eg.map(function (e) { return e[0]; }).concat(pick(D.w, 3).map(function (w) { return w[2]; })).slice(0, 5);
    LS.spEn = {}; D.eg.forEach(function (e) { LS.spEn[e[0]] = e[1]; }); D.w.forEach(function (w) { LS.spEn[w[2]] = w[3]; });
    LS.spScore = {};
    speakPage();
  }
  function speakPage() {
    var h = stepHead() + '<div class="mut"><i data-ic=volume-2></i>Listen → <i data-ic=mic></i>say it → see your score. 70%+ is a pass. (Uses Google speech recognition, German.)</div>';
    LS.sp.forEach(function (s, k) {
      var sc = LS.spScore[k];
      h += '<div class="card"><div class="ex" style="border:0"><div style="flex:1"><div class="de">' + esc(s) + "</div>" + E(LS.spEn[s]) + "</div>" + sayBtn(s) + sayBtn(s, 1) + "</div>" +
        '<button class="btn alt" onclick="App.speakTry(' + k + ')"><i data-ic=mic></i>Jetzt sprechen</button>' + (sc ? '<div class="fb ' + (sc.p >= 70 ? "ok" : "gold") + '">' + sc.p + "% · gehört: „" + esc(sc.h) + "“</div>" : "") + "</div>";
    });
    set(h + '<button class="btn" onclick="App.next()">Weiter → Mein Leben' + E("Next → my life") + '</button>');
  }
  function speakTry(k) {
    var target = LS.sp[k];
    listen(target, function (list) {
      var p = L.bestSimilarity(list, target);
      LS.spScore[k] = { p: p, h: list[0] || "—" };
      S.acc.sp[0] += p; S.acc.sp[1]++; xp(p >= 70 ? 8 : 3);
      speakPage();
    });
  }

  // ---------- Mein Leben ----------
  function writeHtml(d, free) {
    WD = free ? -1 : d;
    var D = DAYS[d], task = free ? { words: 30 } : D.my, old = S.my.filter(function (e) { return e.day === d && !free; }).pop();
    var h = '<div class="card"><span class="tag">' + (free ? "Freies Thema" : "Tag " + (d + 1) + " · " + esc(D.g)) + '</span><h3 style="margin-top:6px">' + (free ? "Schreib über irgendwas aus deinem Leben " : esc(task.p)) + "</h3>" +
      (task.tip ? '<div class="mut sm">' + esc(task.tip) + "</div>" : "") + "</div>";
    h += '<textarea id="txt" placeholder="Ich …" oninput="App.wc()">' + esc(old ? old.text : (localStorage.getItem("draft" + (free ? -1 : d)) || "")) + '</textarea><div class="mut sm" id="wc"></div>';
    h += '<div class="row"><button class="btn" onclick="App.checkText(' + d + "," + (free ? 1 : 0) + ')"><i data-ic=search></i>Prüfen</button><button class="btn alt" onclick="App.sayText()"><i data-ic=volume-2></i>Vorlesen</button></div>';
    h += '<div class="row"><button class="btn alt" onclick="App.readAloud()"><i data-ic=mic></i>Laut lesen</button>' + (free ? "" : '<button class="btn alt" onclick="App.model(' + d + ')"><i data-ic=eye></i>Musterlösung</button>') + "</div>";
    h += '<div id="chk"></div>';
    return h;
  }
  function write(d) { sub = "write"; LS = null; set('<h2>Mein Leben</h2>' + writeHtml(d)); wc(); }
  function stepWrite() { set(stepHead() + writeHtml(LS.d) + '<button class="btn ok" onclick="App.next()"><i data-ic=party-popper></i>Lektion abschließen' + E("Finish lesson") + '</button>'); wc(); }
  function wc() { var t = document.getElementById("txt"); if (!t) return; document.getElementById("wc").textContent = L.words(t.value) + " Wörter"; try { localStorage.setItem("draft" + WD, t.value); } catch (e) { } }
  function checkText(d, free) {
    var t = document.getElementById("txt").value, D = DAYS[d];
    var r = L.check(t, free ? { words: 30 } : D.my, D.w);
    var h = '<div class="card"><h3>Feedback · ' + r.score + "%</h3>" + r.notes.map(function (n) { return '<div class="note' + (n.ok ? " ok" : "") + '"><i data-ic=' + (n.ok ? "check" : "pencil") + "></i><span>" + esc(n.m) + "</span></div>"; }).join("") +
      '<div class="mut sm" style="margin-top:8px">ℹ️ Automatic hints catch common A2 mistakes, not everything. Compare with the model, then read it aloud.</div></div>';
    if (L.words(t) >= 8) {
      var e = { date: T, day: free ? -1 : d, text: t, score: r.score };
      var ix = free ? -1 : S.my.findIndex(function (x) { return x.day === d && x.date === T; });
      var first = !S.my.some(function (x) { return x.day === d && d >= 0 && !free; });
      if (ix >= 0) S.my[ix] = e; else S.my.push(e);
      xp(first || free ? 30 + 5 * r.used.length : 5);
      h += '<div class="fb ok"><i data-ic=save></i>Gespeichert in „Mein Buch“ · +' + (first || free ? 30 + 5 * r.used.length : 5) + " XP</div>";
    }
    document.getElementById("chk").innerHTML = h;
    document.getElementById("chk").scrollIntoView({ behavior: "smooth" });
  }
  function model(d) {
    var m = DAYS[d].my.m;
    openModal('<h3>Musterlösung</h3>' + E("Model answer") + '<div class="entry" style="margin-top:8px">' + esc(m) + '</div>' + (MY_EN[d] ? '<div class="en" style="margin:8px 0">' + esc(MY_EN[d]) + "</div>" : "") + '<div><div class="row">' + '<button class="btn alt" onclick="App.say(' + q(m) + ')"><i data-ic=volume-2></i>Hören</button><button class="btn" onclick="App.closeModal()">OK</button></div><div class="mut sm">Steal good phrases — then rewrite them with YOUR details.</div></div>');
  }
  function sayText() { var t = document.getElementById("txt").value; if (t.trim()) speak(t); }
  function readAloud() {
    var t = document.getElementById("txt").value.trim(); if (!t) return;
    var first = t.split(/(?<=[.!?])\s+/)[0];
    listen(first, function (list) {
      var p = L.bestSimilarity(list, first); S.acc.sp[0] += p; S.acc.sp[1]++; save();
      openModal('<h3>' + p + "%</h3><div class=\"mut\">Sentence: " + esc(first) + '</div><div class="fb ' + (p >= 70 ? "ok" : "gold") + '">Heard: „' + esc(list[0] || "—") + '“</div><button class="btn" onclick="App.closeModal()">OK</button>');
    });
  }
  function leben() {
    var h = '<div class="card hero"><h2>Mein Leben</h2><div class="mut">Learning sticks when it\'s about YOU. Every day: write about your life with the day\'s grammar → instant hints → model → read it aloud. All texts = your own German book <i data-ic=book-open></i>.</div></div>';
    h += '<button class="btn" onclick="App.write(' + S.cur + ')"><i data-ic=pencil></i>Heutiges Thema (Tag ' + (S.cur + 1) + ")</button>";
    h += '<button class="btn alt" onclick="App.freeWrite()">Freies Thema</button>';
    h += '<div class="card"><h3>Mein Buch · ' + S.my.length + " Texte</h3>";
    if (!S.my.length) h += '<div class="mut">Noch leer. Dein erster Text wartet!</div>';
    S.my.slice().reverse().forEach(function (e, k) {
      var real = S.my.length - 1 - k;
      h += '<div class="note"><div class="row"><div class="mut sm">' + esc(e.date) + " · " + (e.day >= 0 ? "Tag " + (e.day + 1) + " — " + esc(DAYS[e.day].t) : "Freies Thema") + " · " + e.score + '%</div><div style="flex:none">' + sayBtn(e.text) + '</div></div><div class="entry">' + esc(e.text) + "</div>" + (e.day >= 0 ? '<a href="#" class="sm" onclick="App.write(' + e.day + ');return false"><i data-ic=pencil></i>bearbeiten</a>' : "") + "</div>";
    });
    set(h + "</div>");
  }
  function freeWrite() { sub = "write"; LS = null; set('<h2>Freies Thema</h2>' + writeHtml(S.cur, 1)); wc(); }

  function finishLesson() {
    var first = !S.done[LS.d];
    S.done[LS.d] = T; S.steps[LS.d] = 0;
    if (first) xp(50);
    save();
    var dd = LS.d;
    if (!testPassed(dd)) { LS = null; sub = "done"; return testIntro(dd, first); }
    if (S.cur === dd && dd < LAST) { S.cur = dd + 1; save(); }
    set('<div class="card flash"><div class="big"><i data-ic=party-popper></i>Tag ' + (LS.d + 1) + " geschafft!</div><div class=\"mut\">" + (first ? "+50 XP · " : "") + "<i data-ic=flame></i>" + L.liveStreak(S.st, T) + " Tage Streak</div><div style=\"margin-top:10px\">„Mach ich!“ — und du hast es gemacht.</div>" + E("“I'll do it!” — and you did it.") + "</div>" +
      '<button class="btn" onclick="App.go(\'home\')"><i data-ic=house></i>Zurück</button>' + (L.dueKeys(S.cards, T).length ? '<button class="btn alt" onclick="App.flash()"><i data-ic=repeat></i>Noch schnell wiederholen</button>' : ""));
    speak("Super! Tag " + (LS.d + 1) + " geschafft!");
    LS = null; sub = "done";
  }

  // ---------- Review ----------
  function review() {
    var due = L.dueKeys(S.cards, T), learned = Object.keys(S.cards).length;
    var h = '<div class="card"><h2>Review</h2><div class="mut">Spaced repetition: words come back right before you\'d forget them (1 → 2 → 4 → 8 → 16 → 35 days).</div></div>';
    h += '<button class="btn" ' + (due.length ? "" : "disabled") + ' onclick="App.flash()"><i data-ic=layers></i>Karteikarten · ' + due.length + " fällig</button>";
    h += '<button class="btn alt" ' + (S.mist.length ? "" : "disabled") + ' onclick="App.mistakes()"><i data-ic=circle-x></i>Meine Fehler · ' + S.mist.length + "</button>";
    h += '<button class="btn alt" ' + (learned >= 5 ? "" : "disabled") + ' onclick="App.diktat()"><i data-ic=headphones></i>Diktat — hören & schreiben</button>';
    h += '<button class="btn alt" onclick="App.bank()"><i data-ic=book-open></i>Wortschatz · ' + learned + " / " + Object.keys(ALLW).length + "</button>";
    h += '<button class="btn alt" onclick="App.library()"><i data-ic=ruler></i>Grammatik-Bibliothek</button>';
    set(h);
  }
  var FC = null;
  function flash() {
    sub = "flash";
    var keys = L.dueKeys(S.cards, T).slice(0, 20);
    if (!keys.length) { toast("Nichts fällig!"); return go("review"); }
    FC = { keys: shuffle(keys), i: 0, ok: 0 }; flashCard();
  }
  function flashCard() {
    if (FC.i >= FC.keys.length) { set('<div class="card flash"><div class="big"><i data-ic=circle-check></i>' + FC.ok + " / " + FC.keys.length + '</div><div class="mut">Review fertig</div></div><button class="btn" onclick="App.go(\'review\')">OK</button>'); return; }
    var k = FC.keys[FC.i], info = ALLW[k], rev = FC.i % 3 === 2, c = S.cards[k];
    var front = rev ? info.w[1] : k;
    set('<div class="mut sm">' + (FC.i + 1) + " / " + FC.keys.length + " · Stärke " + L.strength(c) + '%</div><div class="card flash" onclick="App.flip()"><div class="mut">' + (rev ? "→ " : "→ ") + '</div><div class="big">' + esc(front) + '</div><div id="back" class="mut">Tippen zum Umdrehen <i data-ic=pointer></i></div></div><div id="fbtn"></div>');
    if (!rev) speak(k);
  }
  function flip() {
    var k = FC.keys[FC.i], w = ALLW[k].w, b = document.getElementById("back");
    if (b.dataset.f) return; b.dataset.f = 1;
    b.innerHTML = '<div style="font-size:21px;font-weight:700;color:var(--ink)">' + esc(w[0]) + " = " + esc(w[1]) + '</div><div style="margin-top:8px">' + esc(w[2]) + "<br><span class=sm>" + esc(w[3]) + "</span></div>";
    speak(w[2]);
    document.getElementById("fbtn").innerHTML = '<div class="row"><button class="btn" style="background:var(--bad)" onclick="App.grade(0)"><i data-ic=circle-x></i>Nochmal</button><button class="btn ok" onclick="App.grade(1)"><i data-ic=circle-check></i>Gewusst</button></div>';
  }
  function fcGrade(r) {
    var k = FC.keys[FC.i]; S.cards[k] = L.review(S.cards[k], !!r, T); if (r) FC.ok++; else FC.keys.push(k);
    xp(r ? 3 : 1); FC.i++;
    if (FC.keys.length > 40) FC.keys = FC.keys.slice(0, 40);
    flashCard();
  }
  function mistakes() {
    sub = "mist";
    var list = shuffle(S.mist).slice(0, 15).map(function (m) { return Object.assign({}, m.it); });
    LS = { d: S.cur, step: 2, items: list, i: 0, right: 0, mistMode: 1 };
    drillDone = function (right) { LS.i++; xp(right ? 5 : 1); if (LS.i >= LS.items.length) { drillDone = null; set('<div class="card flash"><div class="big">' + LS.right + " / " + LS.items.length + '</div><div class="mut">Richtige Antworten sind aus der Fehlerliste raus.</div></div><button class="btn" onclick="App.go(\'review\')">OK</button>'); LS = null; } else mistPage(); };
    mistPage();
  }
  function mistPage() { var it = LS.items[LS.i]; set('<h2>Meine Fehler</h2><div class="mut sm">' + (LS.i + 1) + " / " + LS.items.length + "</div>" + drillHtml(it)); if (it.audio) setTimeout(function () { speak(it.audio); }, 250); }
  var DK = null;
  function diktat() {
    sub = "diktat";
    var learned = Object.keys(S.cards).map(function (k) { return ALLW[k].w[2]; });
    DK = { list: pick(learned, 6), i: 0, ok: 0 }; diktatPage();
  }
  function diktatPage() {
    if (DK.i >= DK.list.length) { set('<div class="card flash"><div class="big"><i data-ic=headphones></i>' + DK.ok + " / " + DK.list.length + '</div></div><button class="btn" onclick="App.go(\'review\')">OK</button>'); return; }
    var s = DK.list[DK.i];
    set('<h2>Diktat</h2><div class="mut sm">' + (DK.i + 1) + " / " + DK.list.length + '</div><div class="card"><div class="row"><button class="btn" onclick="App.say(' + q(s) + ')"><i data-ic=volume-2></i>Hören</button><button class="btn alt" onclick="App.say(' + q(s) + ',1)"><i data-ic=turtle></i>Langsam</button></div><textarea id="dk" style="min-height:90px" placeholder="Schreib, was du hörst…"></textarea><button class="btn" onclick="App.dkCheck()">Prüfen</button><div id="fb"></div></div>');
    setTimeout(function () { speak(s); }, 300);
  }
  function dkCheck() {
    var s = DK.list[DK.i], p = L.similarity(document.getElementById("dk").value, s), ok = p >= 85;
    S.acc.h[1]++; if (ok) { S.acc.h[0]++; DK.ok++; } xp(ok ? 8 : 2);
    document.getElementById("fb").innerHTML = '<div class="fb ' + (ok ? "ok" : "bad") + '">' + p + "% · " + esc(s) + '</div><button class="btn" onclick="App.dkNext()">Weiter</button>';
  }
  function bank(filter) {
    sub = "bank";
    var f = L.norm(filter || ""), keys = Object.keys(S.cards).filter(function (k) { return !f || L.norm(k + " " + ALLW[k].w[1]).indexOf(f) >= 0; });
    var h = '<h2>Wortschatz</h2><input class="t" placeholder="Suchen…" value="' + esc(filter || "") + '" oninput="App.bankF(this.value)">';
    keys.sort(function (a, b) { return S.cards[a].b - S.cards[b].b; }).forEach(function (k) {
      var w = ALLW[k].w;
      h += '<div class="card"><div class="row"><div><b>' + esc(w[0]) + '</b> <span class="mut">' + esc(w[1]) + '</span></div><div style="flex:none">' + sayBtn(w[0]) + "</div></div>" + bar(L.strength(S.cards[k])) + "</div>";
    });
    if (!keys.length) h += '<div class="card mut">Noch keine Wörter — starte eine Lektion.</div>';
    set(h);
    var inp = V().querySelector("input"); if (filter != null) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  function library() { sub = "lib"; set('<h2>Grammatik-Bibliothek</h2>' + DAYS.map(function (D, i) { return '<div class="card" onclick="App.gram(' + i + ')"><b>' + (i + 1) + ". " + esc(D.g) + '</b><div class="mut sm">' + esc(D.t) + " · " + esc(D.lv) + "</div></div>"; }).join("")); }
  function gram(i) { sub = "gram"; set("<h2>" + esc(DAYS[i].t) + "</h2>" + grammarHtml(DAYS[i]) + '<button class="btn alt" onclick="App.lesson(' + i + ',2)"><i data-ic=pencil></i>Übungen dazu</button>'); }

  // ---------- Prüfung ----------
  var EX = null, CUR = null;
  function mocksHtml() {
    var LVINFO = { A1: "Hören 20′ · Lesen 25′ · Schreiben 20′ · Sprechen 15′ · Bestanden = 60 / 100", A2: "Lesen 30′ · Hören 30′ · Schreiben 30′ · Sprechen 15′ · Bestanden = 60 / 100", B1: "Lesen 65′ · Hören 40′ · Schreiben 60′ · Sprechen 15′ · jedes Modul einzeln ≥ 60 %",
      telc: { A1: "Start Deutsch 1 – gleiches Format wie Goethe A1", A2: "Lesen 30′ · Hören 30′ · Schreiben 30′ · Sprechen 15′", B1: "Leseverstehen + Sprachbausteine 90′ · Hören 30′ · Schreiben 30′ · Sprechen 15′ · Bestanden = 60 %" }[lvl()], oesd: { A1: "Lesen 30′ · Hören 20′ · Schreiben 20′ · Sprechen 15′", A2: "Lesen 30′ · Hören 30′ · Schreiben 30′ · Sprechen 15′", B1: "ÖSD B1 – gleiches Format wie Goethe B1 (jedes Modul ≥ 60 %)" }[lvl()], dtz: "Hören 25′ · Lesen 45′ · Schreiben 30′ · Sprechen 16′ · Ergebnis A2 oder B1" };
    var h = '<h3 class="zh">' + ic("trophy") + "Modelltests " + (org() === "goethe" ? lvl() : ORGS[org()][0]) + '</h3><div class="mut sm" style="margin:0 4px 8px">' + LVINFO[org() === "goethe" ? lvl() : org()] + E("Timed simulations in the real Goethe format. English after you hand in.") + "</div>";
    [lvl()].forEach(function (lv) {
      curMocks().filter(function (M) { return !M.sim; }).forEach(function (M) {
        var rs = S.exam.filter(function (e) { return (e.id || "a2-1") === M.id && e.total != null; }), best = rs.length ? Math.max.apply(null, rs.map(function (e) { return e.total; })) : null;
        h += '<div class="card"><div class="row"><b>' + esc(M.name) + '</b><span class="tag" style="flex:none">' + (best == null ? "neu" : (best >= 60 ? "<i data-ic=circle-check></i>" : "<i data-ic=triangle-alert></i>") + best + "/100") + '</span></div><button class="btn gold" onclick="App.examStart(\'' + M.id + '\',\'all\')"><i data-ic=rocket></i>Komplett starten</button><div class="row">' +
          M.order.map(function (m) { return '<button class="btn alt" style="padding:10px 0;font-size:18px" onclick="App.examStart(\'' + M.id + "','" + m + '\')">' + { lesen: "<i data-ic=book-open></i>", hoeren: "<i data-ic=headphones></i>", schreiben: "<i data-ic=pencil></i>", sprechen: "<i data-ic=speech></i>" }[m] + "</button>"; }).join("") + "</div></div>";
      });
    });
    if (S.exam.length) {
      h += '<div class="card"><h3>Ergebnisse</h3>' + S.exam.slice().reverse().map(function (e) {
        return '<div class="note"><b>' + esc(e.date) + "</b> · " + esc((MOCK_LIST.filter(function (M) { return M.id === (e.id || "a2-1"); })[0] || {}).name || "") + " · " + (e.total != null ? e.total + " / 100 " + (e.total >= 60 ? "<i data-ic=circle-check></i>" : "<i data-ic=triangle-alert></i>") : "") + '<div class="mut sm">' + ["l:<i data-ic=book-open></i>", "h:<i data-ic=headphones></i>", "s:<i data-ic=pencil></i>", "sp:<i data-ic=speech></i>"].map(function (x) { var p = x.split(":"); return e[p[0]] != null ? p[1] + " " + e[p[0]] + "/25" : ""; }).join("  ") + "</div></div>";
      }).join("") + "</div>";
    }
    h += '<div class="card"><h3>Tipps</h3><div class="mut sm">• Lesen: questions first, then scan.<br>• Hören: „nicht …, sondern …“ → answer after sondern.<br>• Schreiben: cover EVERY point.<br>• Sprechen: ask back „Und Sie?“, never freeze.</div></div>';
    return h;
  }
  // 🎯 Goethe A1 Prüfungssimulation: whole exam in one go, official order + timing
  function simHtml2() {
    var sims = MOCK_LIST.filter(function (M) { return M.sim && M.org === "goethe" && M.lv === "A1"; });
    if (!sims.length) return "";
    return '<h3 class="zh">' + ic("target") + 'Prüfungssimulation Goethe A1</h3><div class="mut sm" style="margin:0 4px 8px">Wie am Prüfungstag: Hören → Lesen → Schreiben → Sprechen, mit Zeit. 60 / 100 = bestanden.</div>' +
      sims.map(function (M) {
        var rs = S.exam.filter(function (e) { return e.id === M.id && e.total != null; }), best = rs.length ? Math.max.apply(null, rs.map(function (e) { return e.total; })) : null;
        return '<button class="card simc" onclick="App.simIntro(\'' + M.id + '\')"><span class="simn">' + M.id.split("-")[1] + '</span><span class="simt"><b>' + esc(M.name.replace("Goethe A1 · ", "")) + '</b><span class="mut sm">' + esc(M.topic || "") + " · 80 Min.</span></span>" +
          (best == null ? '<span class="tag" style="flex:none">neu</span>' : '<span class="tag ' + (best >= 60 ? "ok" : "") + '" style="flex:none">' + best + "/100</span>") + "</button>";
      }).join("");
  }
  function simIntro(id) {
    var M = MOCK_LIST.filter(function (x) { return x.id === id; })[0]; if (!M) return;
    openModal('<div class="shead"><h3>' + ic("target") + esc(M.name) + '</h3><button class="ib2" onclick="App.closeModal()">' + ic("x") + '</button></div>' +
      '<div class="simrules"><div><b>🎧 Hören</b><span>20 Min. · 3 Teile · 15 Aufgaben · Teil 2 nur einmal hören</span></div><div><b>📖 Lesen</b><span>25 Min. · 3 Teile · 15 Aufgaben</span></div>' +
      '<div><b>✍️ Schreiben</b><span>20 Min. · Formular + kurze Mitteilung (ca. 30 Wörter)</span></div><div><b>🗣️ Sprechen</b><span>15 Min. · Vorstellen · Fragen · Bitten</span></div></div>' +
      '<div class="mut sm" style="margin:10px 0">Wie in der echten Prüfung: kein Wörterbuch, keine Übersetzung. Thema: ' + esc(M.topic || "") + ".</div>" +
      '<button class="btn" onclick="App.closeModal();App.examStart(\'' + id + '\',\'all\')">' + ic("play") + "Simulation starten</button>");
  }
  function examStart(id, which) {
    if (which == null) { which = id; id = "a2-1"; }
    sub = "exam";
    CUR = MOCK_LIST.filter(function (M) { return M.id === id; })[0] || MOCK_LIST[0]; EXAM = CUR.ex; EXAM_EN = CUR.en;
    var mods = which === "all" ? CUR.order.slice() : [which];
    EX = { mods: mods, m: 0, t: 0, res: { date: T, id: CUR.id }, plays: {} };
    modStart();
  }
  function modStart() {
    var m = EX.mods[EX.m], mins = CUR.min[m];
    EX.t = 0; EX.right = 0; EX.n = 0; EX.end = Date.now() + mins * 60000; EX.sp = [];
    stopTimer(); timerId = setInterval(tick, 1000);
    teilPage();
  }
  function tick() {
    var el = document.getElementById("tmr"); var s = Math.max(0, Math.round((EX.end - Date.now()) / 1000));
    if (el) el.textContent = "" + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    if (s === 0) { stopTimer(); toast("Zeit ist um!"); }
  }
  function exHead(title) { return '<div class="row"><div class="mut sm">' + esc(title) + '</div><div class="timer" id="tmr" style="flex:none"></div></div>'; }
  function teilPage() {
    var m = EX.mods[EX.m], P = EXAM[m][EX.t], h;
    if (!P) return modEnd();
    if (m === "lesen") {
      h = exHead("Lesen · " + P.teil) + '<div class="card"><div class="mut sm">' + esc(P.info) + '</div><div class="entry" onclick="App.tapWord(event)" style="margin-top:8px">' + esc(P.text || P.ads.join("\n\n")) + "</div></div>";
      P.q.forEach(function (x, k) { h += '<div class="card"><b>' + (k + 1) + ". " + esc(x.q) + "</b>" + optList(x.o, k, "App.exPick(this)", 1) + "</div>"; });
      h += '<button class="btn" onclick="App.exSubmit()">Abgeben</button>';
    } else if (m === "hoeren") {
      h = exHead("Hören · " + P.teil) + '<div class="card mut sm">' + esc(P.info) + (P.once ? " Each audio: only ONCE." : " Each audio: max. 2×.") + "</div>";
      P.items.forEach(function (x, k) {
        var id = EX.t + "_" + k, n = EX.plays[id] || 0;
        h += '<div class="card"><button class="btn alt" id="pl' + k + '" ' + (n >= (P.once ? 1 : 2) ? "disabled" : "") + ' onclick="App.exPlay(' + k + ')"><i data-ic=play></i>Abspielen (' + n + "/" + (P.once ? 1 : 2) + ")</button><b>" + (k + 1) + ". " + esc(x.q) + "</b>" + optList(x.o, k, "App.exPick(this)", 0) + "</div>";
      });
      h += '<button class="btn" onclick="App.exSubmit()">Abgeben</button>';
    } else if (m === "schreiben" && P.form) {
      h = exHead("Schreiben · " + P.teil) + formHtml(P.form, '<button class="btn" onclick="App.exForm()">Abgeben</button>');
    } else if (m === "schreiben") {
      h = exHead("Schreiben · " + P.teil) + '<div class="card"><div class="entry">' + esc(P.task) + "</div>" + (P.taskEn ? E(P.taskEn) : "") + '</div><textarea id="extxt" oninput="document.getElementById(\'exwc\').textContent=L.words(this.value)+\' Wörter (min. ' + P.min + ')\'"></textarea><div class="mut sm" id="exwc">0 Wörter</div><button class="btn" onclick="App.exWrite()">Abgeben </button><div id="exfb"></div>';
    } else {
      h = exHead("Sprechen · " + P.teil) + '<div class="card mut sm">' + esc(P.info) + "</div>";
      if (P.cards) P.cards.forEach(function (c, k) { h += '<div class="card"><div class="row"><b style="font-size:20px">' + esc(c[0]) + '</b><button class="btn alt" style="flex:none;width:auto" onclick="App.exSpeak(' + k + ')"><i data-ic=mic></i>Frage stellen</button></div><div id="sp' + k + '"></div></div>'; });
      if (P.prompts) h += '<div class="card"><h3>„' + esc(P.topic) + '“</h3>' + (P.topicEn ? E(P.topicEn) : "") + '<div class="chips">' + P.prompts.map(function (p) { return '<span class="chip">' + esc(p) + "</span>"; }).join("") + '</div><button class="btn alt" onclick="App.exSpeak(-1)"><i data-ic=mic></i>Sprechen (1–2 Min.)</button><div id="sp-1"></div><button class="btn alt" onclick="App.say(' + q(P.m) + ')"><i data-ic=volume-2></i>Beispiel hören</button></div>';
      if (P.cal) h += '<div class="card"><h3>Dein Kalender</h3>' + P.cal.map(function (c) { return '<div class="note">' + esc(c) + "</div>"; }).join("") + "</div>" + P.lines.map(function (l, k) { return '<div class="card"><div class="ex" style="border:0"><div style="flex:1" class="de">' + esc(l) + (P.linesEn ? E(P.linesEn[k]) : "") + "</div>" + sayBtn(l) + '</div><button class="btn alt" onclick="App.exLine(' + k + ')"><i data-ic=mic></i>Nachsprechen</button><div id="ln' + k + '"></div></div>'; }).join("");
      h += '<button class="btn" onclick="App.exSpeakDone()">Weiter</button>';
    }
    set(h); tick();
  }
  function exPick(el) { [].forEach.call(document.querySelectorAll('.opt[data-k="' + el.dataset.k + '"]'), function (b) { b.classList.remove("ok"); b.style.borderColor = ""; }); el.style.borderColor = "var(--brand)"; el.dataset.sel = 1; [].forEach.call(document.querySelectorAll('.opt[data-k="' + el.dataset.k + '"]'), function (b) { if (b !== el) delete b.dataset.sel; }); }
  function exPlay(k) {
    var P = EXAM.hoeren[EX.t], id = EX.t + "_" + k; EX.plays[id] = (EX.plays[id] || 0) + 1;
    speak(P.items[k].say);
    var b = document.getElementById("pl" + k); var mx = P.once ? 1 : 2; b.innerHTML = ic("play") + "Abspielen (" + EX.plays[id] + "/" + mx + ")"; if (EX.plays[id] >= mx) b.disabled = true;
  }
  function exSubmit() {
    var m = EX.mods[EX.m], P = EXAM[m][EX.t], qs = m === "lesen" ? P.q : P.items, right = 0;
    qs.forEach(function (x, k) {
      var sel = document.querySelector('.opt[data-k="' + k + '"][data-sel]'), all = document.querySelectorAll('.opt[data-k="' + k + '"]');
      all[x.a].classList.add("ok"); if (sel && +sel.dataset.j !== x.a) sel.classList.add("bad");
      if (sel && +sel.dataset.j === x.a) right++;
      [].forEach.call(all, function (b) { b.disabled = true; });
    });
    EX.right += right; EX.n += qs.length;
    var en = m === "lesen" ? EXAM_EN.lesen[EX.t] : null, hen = m === "hoeren" ? EXAM_EN.hoeren[EX.t] : null;
    qs.forEach(function (x, k) {
      var card = document.querySelector('.opt[data-k="' + k + '"]').closest(".card");
      var t = en ? en.q[k] : hen ? hen[k] : "";
      if (m === "hoeren") card.insertAdjacentHTML("beforeend", '<div class="note sm"><b><i data-ic=scroll-text></i>Transkript:</b> ' + esc(x.say) + E(t) + "</div>");
      else card.querySelector("b").insertAdjacentHTML("afterend", E(t));
    });
    if (en) V().querySelector(".card .entry").insertAdjacentHTML("afterend", '<div class="en" style="margin-top:8px">' + esc(en.text) + "</div>");
    if (m === "hoeren") { S.acc.h[0] += right; S.acc.h[1] += qs.length; save(); }
    var last = V().querySelector(".btn:last-child"); last.outerHTML = '<div class="fb ' + (right >= qs.length * 0.6 ? "ok" : "bad") + '">' + right + " / " + qs.length + ' richtig</div><button class="btn" onclick="App.exNext()">Weiter →</button>';
    window.scrollTo(0, 0);
  }
  function exNext() { EX.t++; teilPage(); }
  function exWrite() {
    var P = EXAM.schreiben[EX.t], t = document.getElementById("extxt").value, r = L.check(t, { words: P.min }, []);
    var h = '<div class="card"><h3>Hast du alle Punkte? (ehrlich ankreuzen)</h3>' + P.points.map(function (p, k) { return '<label class="note" style="display:flex;gap:8px"><input type="checkbox" class="pt"> ' + esc(p) + "</label>"; }).join("") +
      '<h3 style="margin-top:10px">Hinweise</h3>' + r.notes.map(function (n) { return '<div class="note' + (n.ok ? " ok" : "") + '"><i data-ic=' + (n.ok ? "check" : "pencil") + "></i><span>" + esc(n.m) + "</span></div>"; }).join("") +
      '<h3 style="margin-top:10px">Musterlösung</h3><div class="entry">' + esc(P.m) + "</div>" + (P.mEn ? E(P.mEn) : "") + '</div><button class="btn" onclick="App.exWriteScore(' + L.words(t) + ')">Bewerten & weiter →</button>';
    document.getElementById("exfb").innerHTML = h;
    document.getElementById("exfb").scrollIntoView({ behavior: "smooth" });
  }
  function exWriteScore(n) {
    var P = EXAM.schreiben[EX.t], pts = document.querySelectorAll(".pt"), got = [].filter.call(pts, function (b) { return b.checked; }).length;
    var ratio = got / pts.length * (n >= P.min ? 1 : 0.7);
    EX.right += ratio; EX.n += 1;
    EX.t++; teilPage();
  }
  function exSpeak(k) {
    var P = EXAM.sprechen[EX.t], target = k >= 0 ? P.cards[k][1] : P.m;
    listen(k >= 0 ? P.cards[k][0] : P.topic, function (list) {
      var heard = list[0] || "", p = k >= 0 ? L.bestSimilarity(list, target) : Math.min(100, L.words(heard) * 3);
      EX.sp.push(p);
      document.getElementById("sp" + k).innerHTML = '<div class="fb ' + (p >= 60 ? "ok" : "gold") + '">' + (k >= 0 ? p + "% · " : L.words(heard) + " Wörter · ") + "„" + esc(heard || "—") + "“" + (k >= 0 ? '<div class="sm" style="font-weight:400">Model: ' + esc(target) + (k >= 0 && P.cards[k][2] ? E(P.cards[k][2]) : "") + "</div>" : "") + "</div>";
    });
  }
  function exLine(k) {
    var P = EXAM.sprechen[EX.t], target = P.lines[k];
    listen(target, function (list) { var p = L.bestSimilarity(list, target); EX.sp.push(p); document.getElementById("ln" + k).innerHTML = '<div class="fb ' + (p >= 70 ? "ok" : "gold") + '">' + p + "% · „" + esc(list[0] || "—") + "“</div>"; });
  }
  function exSpeakDone() {
    var avg = EX.sp.length ? EX.sp.reduce(function (a, b) { return a + b; }, 0) / EX.sp.length / 100 : 0;
    EX.right += avg; EX.n += 1; EX.t++; teilPage();
  }
  function modEnd() {
    stopTimer();
    var m = EX.mods[EX.m], key = { lesen: "l", hoeren: "h", schreiben: "s", sprechen: "sp" }[m];
    EX.res[key] = Math.round(25 * EX.right / Math.max(1, EX.n)); logAct(key);
    EX.m++;
    if (EX.m < EX.mods.length) { toast("" + m + ": " + EX.res[key] + "/25"); return modStart(); }
    var r = EX.res, parts = ["l", "h", "s", "sp"].filter(function (k) { return r[k] != null; });
    if (parts.length === 4) r.total = r.l + r.h + r.s + r.sp;
    S.exam.push(r); xp(40); save();
    var pass = r.total != null ? (CUR.lv === "B1" ? ["l", "h", "s", "sp"].every(function (k) { return r[k] >= 15; }) : r.total >= 60) : (CUR.lv === "B1" ? r[parts[0]] >= 15 : null);
    set('<div class="card flash"><div class="big">' + (r.total != null ? (pass ? "<i data-ic=party-popper></i>" : "") + r.total + " / 100" : "<i data-ic=circle-check></i>" + r[parts[0]] + " / 25") + '</div><div class="mut">' + (pass === true ? "Bestanden! You're ready." : pass === false ? "Noch nicht — 60 needed. Redo your mistakes and try again." : "Module done.") + "</div></div>" +
      '<div class="card">' + parts.map(function (k) { return '<div class="note">' + { l: "<i data-ic=book-open></i>Lesen", h: "<i data-ic=headphones></i>Hören", s: "<i data-ic=pencil></i>Schreiben", sp: "<i data-ic=speech></i>Sprechen" }[k] + ": <b>" + r[k] + "/25</b>" + bar(r[k] * 4) + "</div>"; }).join("") + "</div>" +
      '<button class="btn" onclick="App.go(\'exam\')">OK</button>');
    sub = "examdone";
  }

  // ---------- Prüfungszentrum: dashboard, daily activities, skill training, Redemittel ----------
  var SKN = { l: ["Lesen", "book-open", "Reading"], h: ["Hören", "headphones", "Listening"], s: ["Schreiben", "pen-line", "Writing"], sp: ["Sprechen", "speech", "Speaking"] };
  var SKK = ["l", "h", "s", "sp"], TRT = null, TR = null, WQ = null, QD = null, WI = "", WDICT = null;
  function trS() { S.trl = S.trl || {}; if (S.tr && !S.trl.A2) { S.trl.A2 = S.tr; delete S.tr; } var L0 = lvl(); S.trl[L0] = S.trl[L0] || { l: [0, 0], h: [0, 0], s: [0, 0], sp: [0, 0] }; S.daily = S.daily || {}; return S.trl[L0]; }
  function lvl() { return S.lvl || "A2"; }
  var ORGS = { goethe: ["Goethe", "Goethe-Zertifikat"], telc: ["telc", "telc Deutsch"], oesd: ["ÖSD", "ÖSD Zertifikat"], dtz: ["DTZ", "Deutsch-Test für Zuwanderer"] };
  function orgsFor(L0) { return L0 === "A1" ? ["goethe", "telc", "oesd"] : ["goethe", "telc", "oesd", "dtz"]; }
  function org() { var o = S.org || "goethe"; return orgsFor(lvl()).indexOf(o) >= 0 ? o : "goethe"; }
  function setOrg(v) { S.org = v; save(); exam(); }
  function curMocks() { return MOCK_LIST.filter(function (M) { var o = M.org || "goethe"; return o === org() && (M.lv === lvl() || o === "dtz"); }); }
  function orgSeg() {
    var os = orgsFor(lvl()); if (os.length < 2) return "";
    return '<div class="zchips">' + os.map(function (o) { return '<button class="' + (o === org() ? "on" : "") + '" onclick="App.setOrg(\'' + o + '\')">' + ORGS[o][0] + (o === "dtz" ? " A2–B1" : " " + lvl()) + "</button>"; }).join("") + "</div>";
  }
  function lvExams() { var ids = curMocks().map(function (M) { return M.id; }); return S.exam.filter(function (e) { return ids.indexOf(e.id || "a2-1") >= 0; }); }
  function lvDays() { var L0 = lvl(), out = []; DAYS.forEach(function (D, i) { if (String(D.lv).indexOf(L0) === 0) out.push(i); }); return out; }
  function setLvl(v) { S.lvl = v; save(); if (sub === "lernen" || tab === "lernen") lernen(); else if (tab === "profil") profil(); else exam(); }
  function lvlSeg() {
    return '<div class="zseg" role="tablist">' + ["A1", "A2", "B1"].map(function (v) { return '<button role="tab" class="' + (v === lvl() ? "on" : "") + '" onclick="App.setLvl(\'' + v + '\')"><b>' + v + "</b><span>" + { A1: "Start Deutsch 1", A2: "Goethe A2", B1: "Goethe B1" }[v] + "</span></button>"; }).join("") + "</div>";
  }
  function dly() {
    trS();
    if (!S.daily[T]) { Object.keys(S.daily).forEach(function (k) { if (L.daysBetween(k, T) > 7) delete S.daily[k]; }); S.daily[T] = {}; }
    return S.daily[T];
  }
  function dayHash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function skillScore(k) {
    var tr = trS()[k], v = [];
    if (tr[1]) v.push(100 * tr[0] / tr[1]);
    var ex = lvExams();
    for (var i = ex.length - 1; i >= 0; i--) if (ex[i][k] != null) { v.push(ex[i][k] * 4); break; }
    return v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : null;
  }
  function chance() {
    var sc = SKK.map(skillScore);
    if (!sc.filter(function (x) { return x != null; }).length) return null;
    var avg = sc.reduce(function (t, x) { return t + (x == null ? 30 : x); }, 0) / 4;
    var ds = lvDays(), prog = ds.length ? ds.filter(function (i) { return testPassed(i); }).length / ds.length : 0, tr = trS();
    var practice = Math.min(1, (tr.l[1] + tr.h[1] + tr.s[1] * 4 + tr.sp[1] * 4 + lvExams().length * 6) / 120);
    return Math.max(1, Math.min(99, Math.round(avg * 0.75 + prog * 15 + practice * 10)));
  }
  function exam() {
    stopTimer(); trS();
    var c = chance(), exd = pref("examDate", ""), left = exd ? L.daysBetween(T, exd) : null, d = dly();
    var h = '<div class="zhero"><div class="zring" style="--p:' + (c || 0) + '"><b>' + (c == null ? "–" : c + "%") + '</b><span>Chance</span></div>' +
      '<div class="zinfo"><div class="zlab">Dein Ziel</div><div class="zgoal">' + (org() === "goethe" ? { A1: "Goethe A1 · Start Deutsch 1", A2: "Goethe-Zertifikat A2", B1: "Goethe-Zertifikat B1" }[lvl()] : org() === "dtz" ? "DTZ · Deutsch-Test für Zuwanderer" : ORGS[org()][1] + " " + lvl()) + "</div>" +
      (left != null ? '<div class="zcount"><b>' + Math.max(0, left) + "</b> " + (left === 1 ? "Tag" : "Tage") + " bis zur Prüfung</div>" : '<div class="zcount">Noch kein Prüfungsdatum</div>') +
      '<label class="zdate">' + ic("calendar") + "<span>" + (exd ? "Datum ändern" : "Prüfungsdatum setzen") + '</span><input type="date" value="' + esc(exd) + '" onchange="App.examDate(this.value);App.go(\'exam\')"></label></div></div>';
    var DESC = { h: "Hör zu und markiere, was du verstanden hast", l: "Lies Texte und beantworte Fragen", s: "Schreib Texte und bekomm Feedback", sp: "Sprich und bekomm eine Bewertung" };
    var top = '<h1 class="ptitle">' + esc(lvLabel()) + ' Level</h1><div class="psub">Wähle eine Fertigkeit und leg los.</div>' + levelBtn();
    var LT = S.lastTr;
    if (LT && LT.lv === lvLabel()) top += '<button class="cont t-s" onclick="App.train(\'' + LT.k + "'," + LT.ti + ')">' + tile(LT.k) + '<span class="ct"><span class="mut sm">Weitermachen, wo du warst</span><b>' + esc(String(LT.title).split("—").pop().trim()) + '</b><span class="sm"><span class="c-' + LT.k + '">' + SKN[LT.k][0] + "</span> · " + ago(LT.t) + '</span></span><span class="go c-bg-' + LT.k + '">' + gl("arrow-right") + "</span></button>";
    top += '<div class="sgrid">' + ["h", "l", "s", "sp"].map(function (k) {
      var n = totalOf(k), sv = solvedOf(k);
      return '<button class="scard k-' + k + '" onclick="App.trainMenu(\'' + k + '\')"><span class="shd">' + tile(k) + ring(n ? 100 * sv / n : 0, "c-" + k) + '</span><b class="c-' + k + '">' + SKN[k][0] + "</b><span class=\"sd\">" + DESC[k] + "</span><span class=\"sn2\">" + sv + " / " + n + " gelöst</span></button>";
    }).join("") + "</div>";
    h = top + '<h3 class="zh">Deine Prüfung</h3>' + h;
    h += '<div class="mut sm" style="margin:4px 4px 0">' + (c == null ? "Mach ein Training oder einen Modelltest, dann schätzt die App deine Bestehenschance." : "Geschätzt aus Training, Modelltests und deiner Reise. Ab 60 % bestehst du.") + E(c == null ? "Do one practice set or mock test to get your chance of passing." : "Estimated from practice, mock tests and your journey. 60% = pass.") + "</div>";


    if (org() === "goethe" && lvl() === "A1") h += simHtml2();
    h += mocksHtml();
    set(h);
  }
  function ago(t) { var m = Math.round((Date.now() - t) / 60000); return m < 2 ? "gerade eben" : m < 60 ? "vor " + m + " Min." : m < 1440 ? "vor " + Math.round(m / 60) + " Std." : "vor " + Math.round(m / 1440) + " Tagen"; }
  function calendarHtml() {
    var dow = (new Date(T + "T12:00:00").getDay() + 6) % 7, start = L.addDays(T, -dow - 28), days = S.st.days || {}, n = 0, cells = "";
    for (var i = 0; i < 35; i++) {
      var dt = L.addDays(start, i), x = days[dt] || 0, lv = x === 0 ? 0 : x < 20 ? 1 : x < 50 ? 2 : x < 100 ? 3 : 4;
      if (x && L.daysBetween(dt, T) < 30) n++;
      cells += '<i class="zc l' + lv + (dt === T ? " now" : "") + (dt > T ? " fut" : "") + '"></i>';
    }
    return '<div class="card"><div class="row"><h3 style="margin:0">' + ic("calendar") + 'Lernkalender</h3><span class="tag" style="flex:none">' + n + (n === 1 ? ' Tag' : ' Tage') + ' / 30</span></div><div class="zcal zwd">' +
      ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map(function (w) { return "<span>" + w + "</span>"; }).join("") + '</div><div class="zcal">' + cells + "</div></div>";
  }

  // ----- daily: question of the day -----
  function qPool() { var p = []; lvDays().map(function (i) { return DAYS[i]; }).forEach(function (D) { (D.d || []).forEach(function (x) { if (x.k === "mc" && x.o) p.push(x); }); }); return p; }



  // ----- daily: word quiz -----

  function wqPage() {
    var k = WQ.items[WQ.i], w = ALLW[k].w, others = shuffle(Object.keys(ALLW).filter(function (x) { return x !== k && ALLW[x].w[1] !== w[1]; })).slice(0, 3);
    WQ.opts = shuffle([w[1]].concat(others.map(function (x) { return ALLW[x].w[1]; }))); WQ.ans = WQ.opts.indexOf(w[1]);
    set('<div class="zlab2">' + ic("brain") + "Wort-Quiz · " + (WQ.i + 1) + " / " + WQ.items.length + "</div>" + bar(WQ.i * 100 / WQ.items.length) +
      '<div class="card" style="text-align:center"><div class="mut sm">Was bedeutet …?</div><h2 style="margin:6px 0">' + esc(w[0]) + " " + sayBtn(w[0]) + "</h2></div>" +
      WQ.opts.map(function (o, j) { return '<button class="opt" onclick="App.wqPick(' + j + ')">' + esc(o) + "</button>"; }).join("") + '<div id="wqfb"></div>');
  }
  function wqPick(j) {
    var all = document.querySelectorAll(".opt"), ok = j === WQ.ans, w = ALLW[WQ.items[WQ.i]].w;
    [].forEach.call(all, function (b) { b.disabled = true; }); all[WQ.ans].classList.add("ok"); if (!ok) all[j].classList.add("bad");
    if (ok) WQ.right++;
    document.getElementById("wqfb").innerHTML = (w[2] ? '<div class="note"><span>' + esc(w[2]) + E(w[3]) + "</span>" + sayBtn(w[2]) + "</div>" : "") + '<button class="btn" onclick="App.wqNext()">Weiter →</button>';
  }
  function wqNext() {
    WQ.i++;
    if (WQ.i < WQ.items.length) return wqPage();
    if (WQ.stage) { stageDone("v"); xp(WQ.right); } else { var d = dly(); if (!d.wquiz) { d.wquiz = 1; xp(WQ.right * 2); } }
    set('<div class="card flash"><div class="big">' + WQ.right + " / " + WQ.items.length + '</div><div class="mut">' + (WQ.right >= 4 ? "Stark! Deine Wörter sitzen." : "Weiter üben – morgen kommen neue Wörter.") + "</div></div>" +
      '<button class="btn alt" onclick="App.wquiz()">Noch eine Runde</button><button class="btn" onclick="App.go(\'' + (WQ.stage ? "home" : "exam") + '\')">Fertig</button>');
  }

  // ----- daily: German Wordle -----
  function wdict() {
    if (WDICT) return WDICT; WDICT = {};
    function add(s) { (String(s || "").toUpperCase().match(/[A-ZÄÖÜ]+/g) || []).forEach(function (w) { if (w.length === 5) WDICT[w] = 1; }); }
    WORDLE_WORDS.forEach(add);
    DAYS.forEach(function (D) { D.w.forEach(function (w) { add(w[0]); add(w[2]); }); (D.eg || []).forEach(function (e) { add(e[0]); }); });
    MOCK_LIST.forEach(function (M) { M.ex.lesen.forEach(function (P) { add(P.text || (P.ads || []).join(" ")); }); M.ex.hoeren.forEach(function (P) { P.items.forEach(function (x) { add(x.say); }); }); });
    VERBS_DE.split(";").forEach(function (e) { add(e.split(":")[0]); });
    return WDICT;
  }
  function wAns() { return WORDLE_WORDS[dayHash(T + "w") % WORDLE_WORDS.length]; }
  function wEval(g, a) {
    var r = ["x", "x", "x", "x", "x"], left = {}, i;
    for (i = 0; i < 5; i++) { if (g[i] === a[i]) r[i] = "g"; else left[a[i]] = (left[a[i]] || 0) + 1; }
    for (i = 0; i < 5; i++) if (r[i] !== "g" && left[g[i]] > 0) { r[i] = "y"; left[g[i]]--; }
    return r;
  }
  function wordle() { sub = "wordle"; WI = ""; wRender(); }
  function wRender() {
    var d = dly(), gs = d.wg || [], a = wAns(), won = gs.indexOf(a) >= 0, over = won || gs.length >= 6, keys = {}, rank = { g: 3, y: 2, x: 1 };
    var h = '<div class="zlab2">' + ic("target") + 'Wordle · Errate das Wort in 6 Versuchen</div><div class="mut sm" style="margin:0 4px">' + '<b style="color:#3f8f4f">grün</b> = richtige Stelle · <b style="color:#b8901c">gelb</b> = im Wort, andere Stelle</div><div class="wgrid">';
    for (var r = 0; r < 6; r++) {
      var g = gs[r], ev = g ? wEval(g, a) : null;
      for (var c = 0; c < 5; c++) {
        var ch = g ? g[c] : (r === gs.length && !over ? (WI[c] || "") : "");
        if (ev && (!keys[ch] || rank[ev[c]] > rank[keys[ch]])) keys[ch] = ev[c];
        h += '<div class="wc' + (ev ? " " + ev[c] : ch ? " on" : "") + '">' + ch + "</div>";
      }
    }
    h += "</div>";
    if (!over) {
      h += '<div class="kb">' + ["QWERTZUIOPÜ", "ASDFGHJKLÖÄ", "↵YXCVBNM⌫"].map(function (row) {
        return '<div class="kr">' + row.split("").map(function (k) { return '<button class="' + (k === "↵" || k === "⌫" ? "wide " : "") + (keys[k] || "") + '" onclick="App.wKey(\'' + k + '\')">' + k + "</button>"; }).join("") + "</div>";
      }).join("") + "</div>";
    } else {
      var word = a[0] + a.slice(1).toLowerCase();
      h += '<div class="card flash"><div class="big">' + (won ? gs.length + " / 6" : word) + '</div><div class="mut">' + (won ? "Geschafft! Das Wort war „" + esc(word) + "“." : "Das Wort war „" + esc(word) + "“. Morgen gibt es ein neues.") + "</div>" + sayBtn(word) + "</div>" +
        '<button class="btn" onclick="App.go(\'exam\')">Fertig</button>';
    }
    set(h);
  }
  function wKey(k) {
    var d = dly();
    if (k === "⌫") WI = WI.slice(0, -1);
    else if (k === "↵") {
      if (WI.length < 5) return toast("Bitte 5 Buchstaben");
      if (!wdict()[WI]) return toast("Nicht in der Wortliste");
      d.wg = (d.wg || []).concat([WI]); WI = "";
      if (d.wg.indexOf(wAns()) >= 0 || d.wg.length >= 6) { var first = !d.wordle; d.wordle = 1; if (first) xp(d.wg.indexOf(wAns()) >= 0 ? 10 : 2); else save(); } else save();
    } else if (WI.length < 5) WI += k;
    wRender();
  }

  // ----- skill training -----
  function splitS(t) { return String(t).match(/[^.!?\n]+[.!?]*["“”„]?\s*|\n+/g) || [String(t)]; }
  function toks(s) { return (L.norm(s).match(/[a-zäöüß0-9]+/g) || []).filter(function (w) { return w.length >= 4 || /^\d+$/.test(w); }).map(function (w) { return w.slice(0, 5); }); }
  function evidence(sents, x) {
    var opt = String(x.o[x.a]).trim();
    if (/^[a-oA-O]$/.test(opt)) { for (var k = 0; k < sents.length; k++) if (sents[k].trim().toLowerCase().indexOf(opt.toLowerCase() + ")") === 0) return k; }
    if (/^(x|0)$/i.test(opt)) return -1;
    var want = toks(x.q + " " + opt), best = -1, bs = 0;
    sents.forEach(function (s, i) { var have = toks(s), sc = 0; want.forEach(function (w) { if (have.indexOf(w) >= 0) sc++; }); if (sc > bs) { bs = sc; best = i; } });
    return best;
  }
  function pick1(list) { return list[Math.floor(Math.random() * list.length)]; }
  function optsHtml(x, k) { return optList(x.o, k, "App.trPick(this)", 1); }
  function optList(o, k, fn, letters) {
    var short = o.every(function (v) { return String(v).length <= 2; }), pills = !short && o.length <= 3 && o.every(function (v) { return String(v).length <= 8; });
    if (pills) return '<div class="pills">' + o.map(function (v, j) { return '<button class="opt" data-k="' + k + '" data-j="' + j + '" onclick="' + fn + '">' + esc(String(v).charAt(0).toUpperCase() + String(v).slice(1)) + "</button>"; }).join("") + "</div>";
    var b = o.map(function (v, j) { return '<button class="opt" data-k="' + k + '" data-j="' + j + '" onclick="' + fn + '">' + (letters && !short ? String.fromCharCode(97 + j) + ") " : "") + esc(v) + "</button>"; }).join("");
    return short ? '<div class="og">' + b + "</div>" : b;
  }
  var SKEY = { l: "lesen", h: "hoeren", s: "schreiben", sp: "sprechen" };
  function trainMenu(k) {
    sub = "tr"; trS();
    var CM = curMocks(), M0 = CM[0], parts = M0.ex[SKEY[k]], n = CM.length;
    var h = '<div class="zlab2 zk-' + k + '">' + ic(SKN[k][1]) + SKN[k][0] + " · " + ORGS[org()][0] + " " + (org() === "dtz" ? "A2–B1" : lvl()) + "</div>" + E(SKN[k][2] + " — every part of the exam, " + n + " versions each");
    parts.forEach(function (P, ti) {
      
      var t = String(P.teil).split("—"), title = (t[1] || t[0]).replace(/\(.*?\)/, "").trim(), cnt = P.q ? P.q.length : P.items ? P.items.length : 1;
      h += '<button class="zpart zs-' + k + '" onclick="App.train(\'' + k + "'," + ti + ')"><div class="zcov">' + ic(SKN[k][1]) + '<span class="zno">' + (ti + 1) + '</span></div><div class="zpb"><div class="zlab">' + esc(t[1] ? t[0].trim() : "Teil " + (ti + 1)) + (k === "l" || k === "h" ? " · " + cnt + " Aufgaben" : "") + "</div><b>" + esc(title) + "</b><div class=\"mut sm\">" + esc(P.info || P.taskEn || P.topicEn || "") + '</div><span class="zgo">Übung starten →</span></div></button>';
    });
    set(h);
  }
  function train(k, ti) {
    sub = "tr"; trS();
    var pool = [];
    MOCK_LIST.forEach(function (M, mi) {
      if (curMocks().indexOf(M) < 0) return;
      M.ex[SKEY[k]].forEach(function (P, t) { if (ti == null || ti === t) pool.push([mi, t]); });
    });
    if (!pool.length) MOCK_LIST.forEach(function (M, mi) { if (curMocks().indexOf(M) >= 0) M.ex[SKEY[k]].forEach(function (P, t) { if (P.prompts || k !== "sp") pool.push([mi, t]); }); });
    TRT = ti; var PICK = null;
    var p = pick1(pool), M = MOCK_LIST[p[0]], h;
    if (k === "l") {
      var P = M.ex.lesen[p[1]], D = docsHtml(P.text || (P.ads || []).join("\n\n"));
      TR = { k: k, P: P, en: M.en.lesen[p[1]] || {}, sents: D.sents };
      var tn = String(P.teil).split("—"), nQ = P.q.length;
      h = trHead(k, M.lv + " · " + P.teil) + '<div class="card xdoc"><div class="row"><h3 class="xdt">' + esc((tn[1] || tn[0]).trim()) + '</h3><button class="ib2" onclick="document.querySelectorAll(\'.xdoc .en\').forEach(function(e){e.classList.toggle(\'show\')})">' + gl("languages") + '</button></div><div class="mut sm">' + esc(P.info) + " · Tippe auf ein Wort für die Bedeutung." + '</div><div class="en fen">' + esc((M.en.lesen[p[1]] || {}).text || "") + '</div><div class="entry docs" onclick="App.tapWord(event)">' + D.html + "</div></div>" +
        '<button class="qpill" onclick="App.qSheet()">' + gl("list") + 'Fragen <b id="qpn">0/' + nQ + '</b></button><div id="qsheet"><div class="qsh"><span class="grab"></span><div class="row"><h3>' + esc(String(P.teil).split("—")[0].trim()) + " – " + esc(M.name) + '</h3><button class="ib2" onclick="App.qSheet(0)">' + gl("x") + '</button></div></div><div class="qsb">';
      P.q.forEach(function (x, j) { h += '<div class="qq"><b>' + (j + 1) + ". " + esc(x.q) + "</b>" + optsHtml(x, j) + '<button class="zhint" onclick="App.qSheet(0);App.trHint(' + j + ')">' + gl("lightbulb") + 'Hinweis: Wo steht das im Text?</button><div class="trfb" id="tf' + j + '"></div></div>'; });
      h += '<div id="trend"><button class="btn" id="qall" onclick="App.trCheck()">Alle Fragen beantworten (0/' + nQ + ')</button></div></div></div>';
    } else if (k === "h") {
      var H = M.ex.hoeren[p[1]];
      TR = { k: k, P: H, en: M.en.hoeren[p[1]] || [] };
      h = trHead(k, M.lv + " · " + H.teil) + '<div class="card mut sm">' + esc(H.info) + " Im Training darfst du so oft hören, wie du willst.</div>";
      H.items.forEach(function (x, j) {
        h += '<div class="card"><div class="row" style="justify-content:flex-start;gap:8px"><button class="btn alt" style="width:auto;flex:none;margin:0" onclick="App.trPlay(' + j + ')">' + ic("play") + 'Abspielen</button><button class="btn alt" style="width:auto;flex:none;margin:0" onclick="App.trPlay(' + j + ',1)">' + ic("turtle") + "</button></div><b>" + (j + 1) + ". " + esc(x.q) + "</b>" + optsHtml(x, j) + '<div class="trfb" id="tf' + j + '"></div></div>';
      });
      h += '<div id="trend"><button class="btn" onclick="App.trCheck()">Prüfen</button></div>';
    } else if (k === "s") {
      var W = M.ex.schreiben[p[1]];
      TR = { k: k, P: W };
      if (W.form) { set(trHead(k, M.lv + " · " + W.teil) + formHtml(W.form, '<div id="trend"><button class="btn" onclick="App.trForm()">Prüfen</button></div>')); TR.mi = p[0]; TR.ti = p[1]; S.lastTr = { k: k, ti: p[1], title: W.form.title, lv: lvLabel(), t: Date.now() }; save(); return; }
      h = trHead(k, M.lv + " · " + W.teil) + '<div class="card"><div class="entry">' + esc(W.task) + "</div>" + E(W.taskEn) + "</div>" +
        '<details class="card zrm"><summary>' + ic("message-circle") + "Redemittel einfügen</summary>" + REDEMITTEL.filter(function (c) { return c.k === "Schreiben"; }).map(function (c) {
          return '<div class="mut sm" style="margin-top:8px">' + esc(c.t) + '</div><div class="chips">' + c.p.map(function (x) { return '<button class="chip" onclick="App.trIns(' + q(x[0]) + ')">' + esc(x[0]) + "</button>"; }).join("") + "</div>";
        }).join("") + "</details>" +
        '<textarea id="trtxt" rows="8" placeholder="Schreib hier …" oninput="document.getElementById(\'trwc\').textContent=L.words(this.value)+\' / ' + W.min + ' Wörter\'"></textarea><div class="mut sm" id="trwc">0 / ' + W.min + " Wörter</div>" +
        '<div class="card"><h3>Inhaltspunkte</h3><div class="mut sm">Hake ehrlich ab, was dein Text enthält.</div>' + W.points.map(function (pt) { return '<label class="note" style="display:flex;gap:8px"><input type="checkbox" class="pt"> ' + esc(pt) + "</label>"; }).join("") + "</div>" +
        '<button class="btn" onclick="App.trWrite()">' + ic("sparkles") + 'Bewerten</button><div id="trrep"></div>';
    } else {
      var P2 = M.ex.sprechen[p[1]];
      if (!P2.prompts) {
        TR = { k: k, P: P2, sc: [] };
        var rows = P2.cards ? P2.cards.map(function (c) { return [c[0], c[1], c[2]]; }) : P2.lines.map(function (l, n) { return ["Satz " + (n + 1), l, (P2.linesEn || [])[n]]; });
        TR.rows = rows;
        h = trHead(k, M.lv + " · " + P2.teil) + '<div class="card mut sm">' + esc(P2.info) + "</div>" + (P2.cal ? '<div class="card"><h3>Dein Kalender</h3>' + P2.cal.map(function (c) { return '<div class="note">' + esc(c) + "</div>"; }).join("") + "</div>" : "") +
          rows.map(function (r, n) { return '<div class="card"><div class="row"><b style="font-size:19px">' + esc(r[0]) + '</b><button class="btn alt" style="flex:none;width:auto;margin:0" onclick="App.trCard(' + n + ')">' + ic("mic") + 'Sprechen</button></div><details><summary class="mut sm">Musterlösung</summary><div class="note"><span>' + esc(r[1]) + E(r[2]) + "</span>" + sayBtn(r[1]) + '</div></details><div id="tc' + n + '"></div></div>'; }).join("") +
          '<button class="btn" onclick="App.trCardsDone()">Fertig</button>';
        set(h); TR.mi = p[0]; TR.ti = p[1]; S.lastTr = { k: k, ti: p[1], title: String(P2.teil), lv: lvLabel(), t: Date.now() }; save();
        return;
      }
      TR = { k: k, P: P2, mi: p[0], ti: p[1] };
      h = trHead(k, M.lv + " · " + P2.teil) + simHtml(P2) + '<details class="card"><summary><b>Aufgabe, Stichpunkte & Redemittel</b></summary>' + trHead0(k, M.lv + " · " + P2.teil) + '<div class="card"><h2 style="margin:0">„' + esc(P2.topic) + "“</h2>" + E(P2.topicEn) + '<div class="mut sm" style="margin-top:8px">Sprich 1–2 Minuten. Diese Punkte helfen dir:</div><div class="chips">' + P2.prompts.map(function (x) { return '<span class="chip">' + esc(x) + "</span>"; }).join("") + "</div></div>" +
        '<div class="card"><h3>Redemittel</h3>' + REDEMITTEL.filter(function (c) { return c.t === "Meinung sagen" || c.t === "Präsentieren (B1)"; }).map(function (c) {
          return c.p.slice(0, 3).map(function (x) { return '<div class="note"><span>' + esc(x[0]) + E(x[1]) + "</span>" + sayBtn(x[0]) + "</div>"; }).join("");
        }).join("") + "</div>" +
        "</details>" + '<div id="trrep"></div>';
    }
    set(h); TR.mi = p[0]; TR.ti = p[1]; S.lastTr = { k: k, ti: p[1], title: String(M.ex[SKEY[k]][p[1]].teil), lv: lvLabel(), t: Date.now() }; save();
  }
  function trCard(n) {
    var r = TR.rows[n];
    listen(r[0], function (list) {
      var pc = L.bestSimilarity(list, r[1]); TR.sc[n] = pc;
      document.getElementById("tc" + n).innerHTML = '<div class="fb ' + (pc >= 60 ? "ok" : "gold") + '">' + pc + "% · „" + esc(list[0] || "—") + '“<div class="sm" style="font-weight:400">Muster: ' + esc(r[1]) + "</div></div>";
    });
  }
  function trCardsDone() {
    var v = TR.sc.filter(function (x) { return x != null; }), avg = v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : 0;
    var tr = trS().sp; tr[0] += avg / 100; tr[1] += 1; xp(5 + v.length * 2); markSolved(); logAct("sp");
    set('<div class="card flash"><div class="big">' + Math.round(avg) + ' %</div><div class="mut">' + v.length + " von " + TR.rows.length + ' gesprochen</div></div><button class="btn" onclick="App.train(\'sp\',' + (TRT == null ? "null" : TRT) + ')">Nächste Aufgabe →</button><button class="btn alt" onclick="App.trainMenu(\'sp\')">Alle Teile</button>');
  }
  function trPick(el) {
    [].forEach.call(document.querySelectorAll('.opt[data-k="' + el.dataset.k + '"]'), function (b) { b.style.borderColor = ""; delete b.dataset.sel; });
    el.style.borderColor = "var(--brand)"; el.dataset.sel = 1; qCount();
  }
  function trHint(j) {
    var i = evidence(TR.sents, TR.P.q[j]), s = document.querySelector('.sn[data-i="' + i + '"]');
    [].forEach.call(document.querySelectorAll(".sn.hint"), function (x) { x.classList.remove("hint"); });
    if (!s) return toast(/^(x|0)$/i.test(String(TR.P.q[j].o[TR.P.q[j].a]).trim()) ? "Prüfe genau: Passt überhaupt eine Anzeige?" : "Lies den ganzen Text noch einmal.");
    s.classList.add("hint"); s.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function trPlay(j, slow) { speak(TR.P.items[j].say, slow); }
  function trCheck() {
    var k = TR.k, qs = k === "l" ? TR.P.q : TR.P.items, right = 0;
    qs.forEach(function (x, j) {
      var all = document.querySelectorAll('.opt[data-k="' + j + '"]'), sel = document.querySelector('.opt[data-k="' + j + '"][data-sel]'), ok = sel && +sel.dataset.j === x.a;
      [].forEach.call(all, function (b) { b.disabled = true; }); all[x.a].classList.add("ok"); if (sel && !ok) sel.classList.add("bad");
      if (ok) right++;
      var fb = "";
      if (k === "l") {
        var i = evidence(TR.sents, x), s = document.querySelector('.sn[data-i="' + i + '"]');
        if (s) { s.classList.remove("hint"); s.classList.add("ev"); fb = '<div class="note">' + ic("search") + "<span><b>Im Text:</b> „" + esc(TR.sents[i].trim()) + "“</span></div>"; }
        else if (/^(x|0)$/i.test(String(x.o[x.a]).trim())) fb = '<div class="note">' + ic("search") + "<span>Keine Anzeige passt – deshalb " + esc(x.o[x.a]) + ".</span></div>";
        fb += E((TR.en.q || [])[j]);
      } else fb = '<div class="note sm">' + ic("scroll-text") + "<span><b>Transkript:</b> " + esc(x.say) + E(TR.en[j]) + "</span></div>";
      document.getElementById("tf" + j).innerHTML = fb;
    });
    var tr = trS()[k]; tr[0] += right; tr[1] += qs.length; xp(right * 2); markSolved(); stageDone(k); logAct(k);
    if (k === "l" && TR.en.text) V().querySelector(".entry").insertAdjacentHTML("afterend", '<details style="margin-top:8px"><summary class="mut sm">English translation</summary><div class="en">' + esc(TR.en.text) + "</div></details>");
    document.getElementById("trend").innerHTML = '<div class="fb ' + (right >= qs.length * 0.6 ? "ok" : "bad") + '">' + right + " / " + qs.length + " richtig</div>" +
      '<button class="btn" onclick="App.train(\'' + k + "'," + (TRT == null ? "null" : TRT) + ')">Nächste Aufgabe →</button><button class="btn alt" onclick="App.trainMenu(\'' + k + '\')">Alle Teile</button>';
    window.scrollTo(0, 0); V().scrollTop = 0;
  }
  function trIns(s) {
    var t = document.getElementById("trtxt"), a = t.selectionStart || t.value.length, b = t.selectionEnd || a, pre = t.value.slice(0, a);
    var ins = (pre && !/\s$/.test(pre) ? " " : "") + s.replace(/…/g, "").replace(/\s+([,.?!])/g, "$1").trim() + " ";
    t.value = pre + ins + t.value.slice(b); t.focus(); t.selectionStart = t.selectionEnd = a + ins.length; t.oninput();
  }

  // writing: four criteria + auto-corrected text
  var CONN = ["und", "aber", "oder", "denn", "weil", "dass", "wenn", "deshalb", "dann", "danach", "trotzdem", "außerdem", "zuerst", "obwohl", "also", "zum schluss"];
  var FIN = "bin|bist|ist|sind|seid|habe|hast|hat|haben|habt|kann|kannst|können|muss|musst|müssen|will|willst|wollen|möchte|möchtest|darf|war|waren|hatte|hatten|gehe|gehst|geht|komme|kommst|kommt|arbeite|arbeitet|wohne|wohnt|mache|macht|habe|lerne|lernt|fahre|fährt|finde|findet|brauche|braucht";
  var SEIN = { habe: "bin", hast: "bist", hat: "ist", haben: "sind", habt: "seid" };
  function autoFix(t) {
    var s = String(t);
    s = s.replace(new RegExp("\\b(weil|dass|ob|wenn)\\s+(ich|du|er|sie|es|wir|ihr|man)\\s+(" + FIN + ")\\s+([^.,!?\\n]+)", "gi"), function (m, c, p, v, rest) { return c + " " + p + " " + rest.trim() + " " + v; });
    s = s.replace(new RegExp("\\b(deshalb|trotzdem|dann|danach|heute|morgen|gestern|zuerst|außerdem)\\s+(ich|du|er|sie|wir|ihr|man)\\s+(" + FIN + ")\\b", "gi"), function (m, a, p, v) { return a + " " + v + " " + p; });
    s = s.replace(/\b(habe|hast|hat|haben|habt)\b([^.!?\n]*\b(gegangen|gefahren|geflogen|gekommen|geblieben|aufgestanden|angekommen|passiert|gelaufen|umgezogen|eingeschlafen|gewesen|geworden)\b)/gi, function (m, h, rest) { var r = SEIN[h.toLowerCase()]; return (h[0] === h[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r) + rest; });
    s = s.replace(/\b(ich|Ich) habe (\d+) Jahre\b(?! alt)/g, "$1 bin $2 Jahre alt").replace(/\b(ich|Ich) habe (\d+) Jahre alt/g, "$1 bin $2 Jahre alt");
    s = s.replace(/([^,\s])\s+(weil|dass|obwohl)\b/gi, "$1, $2");
    s = s.replace(/(^|[.!?]\s+|\n\s*)([a-zäöü])/g, function (m, a, b) { return a + b.toUpperCase(); });
    s = s.replace(/\s+([,.!?])/g, "$1").replace(/[ \t]{2,}/g, " ");
    return s;
  }
  function diffMark(a, b) {
    var A = a.split(/(\s+)/), B = b.split(/(\s+)/), n = A.length, m = B.length, D = [], i, j;
    for (i = 0; i <= n; i++) { D.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) D[i][j] = A[i] === B[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    var out = ""; i = 0; j = 0;
    while (j < m) {
      if (i < n && A[i] === B[j]) { out += esc(B[j]); i++; j++; }
      else if (i < n && D[i + 1][j] >= D[i][j + 1]) i++;
      else { out += /^\s+$/.test(B[j]) ? B[j] : "<mark>" + esc(B[j]) + "</mark>"; j++; }
    }
    return out;
  }
  function writeScore(t, P, ticked) {
    var n = L.words(t), low = L.norm(t), ws = low.match(/[a-zäöüß]+/g) || [], uniq = {}, rm = 0;
    ws.forEach(function (w) { uniq[w] = 1; });
    REDEMITTEL.forEach(function (c) { if (c.k !== "Schreiben") return; c.p.forEach(function (x) { var st = L.norm(x[0].split("…")[0]).replace(/[^a-zäöüß ]/g, "").trim(); if (st.length >= 6 && low.indexOf(st) >= 0) rm++; }); });
    var conn = CONN.filter(function (c) { return new RegExp("(^|[^a-zäöüß])" + c + "([^a-zäöüß]|$)").test(low); });
    var formal = /e-mail|brief|herr|frau|vermieter|firma|schule/i.test(P.task), greet = /^(sehr geehrte|liebe|lieber|hallo|hi|guten tag)/i.test(t.trim()), close = /(grüße|gruß|bis bald|tschüss|danke)/i.test(t);
    var notes = L.check(t, { words: P.min }, []).notes.filter(function (x) { return !x.ok && !/words/.test(x.m); });
    var c1 = Math.round(25 * (ticked / Math.max(1, P.points.length)) * (n >= P.min ? 1 : n >= P.min * 0.7 ? 0.8 : 0.5));
    var c2 = Math.min(25, (greet ? 6 : 0) + (close ? 6 : 0) + Math.min(13, conn.length * 3 + (rm ? 2 : 0)));
    var ratio = ws.length ? Object.keys(uniq).length / ws.length : 0, c3 = Math.round(Math.min(25, 25 * Math.min(1, ratio / 0.7) * Math.min(1, n / P.min) + rm));
    var c4 = n ? Math.max(5, 25 - notes.length * 4) : 0;
    return { n: n, total: c1 + c2 + c3 + c4, crit: [
      ["Aufgabenerfüllung", "Task completion", c1, [ticked + " / " + P.points.length + " Inhaltspunkte", n + " / " + P.min + " Wörter"]],
      ["Kommunikative Gestaltung", "Communication", c2, [(greet ? "Anrede ✓" : "Anrede fehlt (" + (formal ? "Sehr geehrte …" : "Liebe/Lieber …") + ")"), (close ? "Gruß am Ende ✓" : "Gruß am Ende fehlt"), "Konnektoren: " + (conn.length ? conn.join(", ") : "keine – nutze weil, deshalb, dann")]],
      ["Wortschatz", "Vocabulary", c3, [Object.keys(uniq).length + " verschiedene Wörter", rm ? rm + " Redemittel benutzt" : "Tipp: Redemittel einfügen"]],
      ["Formale Richtigkeit", "Accuracy", c4, notes.length ? notes.map(function (x) { return x.m; }) : ["Keine typischen Fehler gefunden"]]] };
  }
  function trWrite() {
    var t = document.getElementById("trtxt").value.trim(), P = TR.P;
    if (!t) return toast("Schreib zuerst deinen Text");
    var ticked = [].filter.call(document.querySelectorAll(".pt"), function (b) { return b.checked; }).length, r = writeScore(t, P, ticked), fixed = autoFix(t);
    var h = '<div class="zhero zrep"><div class="zring" style="--p:' + r.total + '"><b>' + r.total + '</b><span>von 100</span></div><div class="zinfo"><div class="zgoal">' + (r.total >= 60 ? "Bestanden!" : "Noch nicht ganz") + '</div><div class="zlab">Bewertung nach 4 Kriterien (je 25)</div></div></div>' +
      r.crit.map(function (c) { return '<div class="card"><div class="row"><b>' + esc(c[0]) + '</b><span class="tag" style="flex:none">' + c[2] + " / 25</span></div>" + E(c[1]) + bar(c[2] * 4) + c[3].map(function (x) { return '<div class="note sm"><span>' + esc(x) + "</span></div>"; }).join("") + "</div>"; }).join("") +
      '<div class="card"><h3>' + ic("pen-line") + "Korrigierter Text</h3>" + (fixed === t ? '<div class="mut sm">Keine automatischen Korrekturen nötig.</div>' : '<div class="mut sm">Gelb = geändert</div>') + '<div class="entry">' + diffMark(t, fixed) + "</div></div>" +
      '<div class="card"><h3>' + ic("star") + "Musterlösung</h3><div class=\"entry\">" + esc(P.m) + "</div>" + E(P.mEn) + "</div>" +
      '<button class="btn" onclick="App.train(\'s\')">Nächste Aufgabe →</button><button class="btn alt" onclick="App.go(\'exam\')">Zurück zum Prüfungszentrum</button>';
    var tr = trS().s; tr[0] += r.total / 100; tr[1] += 1; xp(10); markSolved();
    var el = document.getElementById("trrep"); el.innerHTML = h + '<div id="smart"><div class="card mut">' + gl("sparkles") + " Smarte Korrektur läuft …</div></div>"; el.scrollIntoView({ behavior: "smooth" }); logAct("s");
    smartCheck(t).then(function (res) { var sm = document.getElementById("smart"); if (sm) sm.innerHTML = smartHtml(t, res); });
  }
  function trSpeak() {
    var P = TR.P;
    listen(P.topic, function (list) {
      var t = list[0] || "", low = L.norm(t), n = L.words(t), rm = 0;
      REDEMITTEL.forEach(function (c) { if (c.k !== "Sprechen") return; c.p.forEach(function (x) { var st = L.norm(x[0].split("…")[0]).replace(/[^a-zäöüß ]/g, "").trim(); if (st.length >= 6 && low.indexOf(st) >= 0) rm++; }); });
      var conn = CONN.filter(function (c) { return new RegExp("(^|[^a-zäöüß])" + c + "([^a-zäöüß]|$)").test(low); });
      var sc = Math.min(100, Math.round(Math.min(60, n * 60 / 50) + Math.min(25, conn.length * 6) + Math.min(15, rm * 8)));
      var tr = trS().sp; tr[0] += sc / 100; tr[1] += 1; xp(8); markSolved();
      document.getElementById("trrep").innerHTML = '<div class="zhero zrep"><div class="zring" style="--p:' + sc + '"><b>' + sc + '</b><span>von 100</span></div><div class="zinfo"><div class="zgoal">' + (sc >= 60 ? "Gut gesprochen!" : "Sprich etwas länger") + '</div><div class="zlab">' + n + " Wörter · " + conn.length + " Konnektoren · " + rm + " Redemittel</div></div></div>" +
        '<div class="card"><h3>Das habe ich gehört</h3><div class="entry">„' + esc(t || "—") + '“</div>' + (conn.length < 2 ? '<div class="note sm"><span>Verbinde Sätze mit weil, deshalb, dann, aber.</span></div>' : "") + (n < 40 ? '<div class="note sm"><span>Ziel: mindestens 40–50 Wörter pro Thema.</span></div>' : "") + "</div>" +
        '<div class="card"><h3>' + ic("star") + "Musterantwort " + sayBtn(P.m) + '</h3><div class="entry">' + esc(P.m) + "</div>" + E(P.mEn) + "</div>" +
        '<button class="btn alt" onclick="App.trSpeak()">' + ic("mic") + 'Nochmal sprechen</button><button class="btn" onclick="App.train(\'sp\')">Nächstes Thema →</button>';
    });
  }

  // ----- Redemittel bank -----
  function redemittel(kind) {
    sub = "redemittel"; kind = kind || "Schreiben";
    var h = '<h2>Redemittel</h2>' + E("Ready-made phrases for the exam. Tap the speaker, say them aloud.") + '<div class="row" style="margin:12px 0">' + ["Schreiben", "Sprechen"].map(function (k) { return '<button class="btn ' + (k === kind ? "" : "alt") + '" style="margin:0" onclick="App.redemittel(\'' + k + '\')">' + ic(k === "Schreiben" ? "pen-line" : "speech") + k + "</button>"; }).join("") + "</div>";
    REDEMITTEL.filter(function (c) { return c.k === kind; }).forEach(function (c) {
      h += '<div class="card"><h3 style="margin:0">' + esc(c.t) + "</h3>" + E(c.en) + c.p.map(function (x) { return '<div class="note"><span><b>' + esc(x[0]) + "</b>" + E(x[1]) + "</span>" + sayBtn(x[0]) + "</div>"; }).join("") + "</div>";
    });
    set(h);
  }

  // ---------- tap a word → meaning ----------
  var WMAP = null;
  function wmap() {
    if (WMAP) return WMAP; WMAP = {};
    Object.keys(ALLW).forEach(function (k) {
      var w = ALLW[k].w, base = String(w[0]).replace(/^(der|die|das|sich)\s+/i, "").split(/[ /(]/)[0].toLowerCase();
      if (base.length > 1 && !WMAP[base]) WMAP[base] = [w[0], w[1], ALLW[k].day];
    });
    return WMAP;
  }
  function lookup(word) {
    var m = wmap(), w = L.norm(word).replace(/[^a-zäöüß]/g, ""), tries = [w, w.replace(/(en|n|e|s|er|es|em|st|t)$/, ""), w.replace(/(e|en)$/, "") + "en", w.replace(/t$/, "en"), w.replace(/st$/, "en")];
    for (var i = 0; i < tries.length; i++) if (m[tries[i]]) return m[tries[i]];
    return null;
  }
  function tapWord(ev) {
    var r = document.caretRangeFromPoint ? document.caretRangeFromPoint(ev.clientX, ev.clientY) : null;
    if (!r || !r.startContainer || r.startContainer.nodeType !== 3) return;
    var t = r.startContainer.textContent, i = r.startOffset, a = i, b = i, re = /[A-Za-zÄÖÜäöüß-]/;
    while (a > 0 && re.test(t[a - 1])) a--; while (b < t.length && re.test(t[b])) b++;
    var word = t.slice(a, b).replace(/^-|-$/g, ""); if (word.length < 2) return;
    var hit = lookup(word);
    if (hit) return wordDetail(hit[0]);
    openModal('<div class="zlab">Wort</div><h2 style="margin:2px 0 6px">' + esc(word) + " " + sayBtn(word) + "</h2>" +
      (hit ? '<div class="note"><span><b>' + esc(hit[0]) + "</b> — " + esc(hit[1]) + '<span class="en">' + "Gelernt an Tag " + (hit[2] + 1) + " · " + esc(String(DAYS[hit[2]].lv).replace(" ↺", "")) + "</span></span></div>" : '<div class="mut">Nicht im Kurs-Wörterbuch.</div>') +
      '<button class="btn alt" onclick="App.closeModal();App.go(\'beispiele\');App.exGo(' + q(hit ? String(hit[0]).replace(/^(der|die|das)\s+/i, "") : word) + ')">' + ic("message-circle") + "5 Beispiele ansehen</button>" +
      '<button class="btn" onclick="App.closeModal()">OK</button>');
  }

  // ---------- Lernen (Study hub, Zertifly-style) ----------
  function lernen() {
    sub = null; tab = "lernen"; tabs();
    var ds = lvDays(), words = 0, kn = Object.keys((S.vk || {})[lvl()] || {}).length, gdone = ds.filter(function (i) { return ((S.stg || {})[i] || {}).g || (S.gq || {})[i]; }).length;
    ds.forEach(function (i) { words += DAYS[i].w.length; });
    var due = L.dueKeys(S.cards, T).length, eps = [], heard = 0;
    PODCAST.forEach(function (P, i) { if (P.lv === lvl()) { eps.push(i); if ((S.pod || {})[i] != null) heard++; } });
    var nx = eps.filter(function (i) { return (S.pod || {})[i] == null; })[0]; if (nx == null) nx = eps[0];
    var h = '<h1 class="ptitle">Lernen</h1><div class="psub">Werkzeuge für deine Prüfung · ' + esc(lvLabel()) + "</div>" +
      '<div class="sgrid"><button class="scard k-g" onclick="App.grammar()"><span class="shd">' + tile("g") + ring(ds.length ? 100 * gdone / ds.length : 0, "c-g") + '</span><b class="c-g">Grammatik</b><span class="sd">Lektionen Schritt für Schritt für dein Level</span><span class="sn2">' + gdone + " / " + ds.length + " gelöst</span></button>" +
      '<button class="scard k-v" onclick="App.vocab()"><span class="shd">' + tile("v") + ring(words ? 100 * kn / words : 0, "c-v") + '</span><b class="c-v">Wortschatz</b><span class="sd">Wortlisten und Wiederholung</span><span class="sn2">' + kn + " / " + words + " gelernt</span></button></div>" +
      '<div class="pcard"><div class="prow">' + tile("p") + '<span class="pt"><b class="c-p">Hörcast</b><span class="sn2">' + heard + " / " + eps.length + ' gehört</span></span><button class="pill2" onclick="App.podcast()">Start</button></div>' +
      (nx != null ? '<button class="pnext" onclick="App.episode(' + nx + ')"><span class="pimg">' + mascotMini() + '</span><span class="pt"><span class="c-p sm" style="font-weight:600">Als Nächstes</span><b>' + esc(PODCAST[nx].t.replace(/^Folge \d+ · /, "")) + '</b><span class="sm mut">' + PODCAST[nx].lv + " · " + PODCAST[nx].lines.length + ' Sätze</span></span><span class="pplay">' + gl("play") + "</span></button>" : "") + "</div>" +
      '<div class="lrows">' + [["v", "Meine Karten", KARTEN.reduce(function (n, D) { return n + D.c.length; }, 0) + " Karteikarten gemischt · " + kDue().length + " fällig", "App.karten()"], ["r", "Wiederholen", due ? due + " Karten fällig" : "nichts fällig", "App.go('review')"], ["m", "Redemittel", "Sätze für Schreiben & Sprechen", "App.redemittel()"], ["e", "Beispiele", "5 Sätze zu jedem Wort", "App.go('beispiele')"], ["w", "Mein Leben", S.my.length + " Texte geschrieben", "App.go('leben')"], ["map", "Lernpläne & Reise", "A2 in 3 Monaten · Sprechplan · Reisekarte", "App.go('plan')"]].map(function (x) {
        return '<button class="lrow" onclick="' + x[3] + '">' + tile(x[0], "sm") + "<span><b>" + x[1] + '</b><span class="sm mut">' + esc(x[2]) + "</span></span>" + gl("chevron-right") + "</button>";
      }).join("") + "</div>";
    set(h);
  }

  // ----- Wortschatz flashcards: "Ich weiß es" / "Noch lernen" -----
  var VC = null;
  function vocab() {
    sub = "lernen"; S.vk = S.vk || {}; var kn = S.vk[lvl()] = S.vk[lvl()] || {};
    var list = []; lvDays().forEach(function (i) { DAYS[i].w.forEach(function (w) { list.push(w); }); });
    var todo = list.filter(function (w) { return !kn[w[0]]; });
    VC = { list: shuffle(todo.length ? todo : list), i: 0, known: 0, learn: 0, total: list.length };
    vcCard();
  }
  function vcCard() {
    var w = VC.list[VC.i], kn = S.vk[lvl()];
    if (!w) {
      set('<div class="card flash"><div class="big">' + VC.known + " gewusst</div><div class=\"mut\">" + VC.learn + " noch lernen · " + Object.keys(kn).length + " / " + VC.total + " im Level " + lvl() + "</div></div>" +
        '<button class="btn" onclick="App.vocab()">Neue Runde</button><button class="btn alt" onclick="App.lernen()">Zurück</button>');
      return;
    }
    set('<div class="row"><div class="zlab2" style="margin:0">' + gl("bookmark") + " Wortschatz " + lvl() + '</div><span class="tag" style="flex:none">' + (VC.i + 1) + " / " + VC.list.length + "</span></div>" +
      '<div class="zcnt"><span class="ok">' + VC.known + ' gewusst</span><span class="no">' + VC.learn + " noch lernen</span></div>" +
      '<div class="tcard" id="zfc" onclick="this.classList.toggle(\'flip\')"><div class="fr"><span class="cap">DEUTSCH · ' + lvl() + '</span><b>' + esc(w[0]) + '</b><button class="spk" onclick="event.stopPropagation();App.say(' + q(w[0]) + ')">' + gl("volume-2") + '</button><span class="sm">Tippen zum Umdrehen</span></div>' +
      '<div class="bk"><span class="cap">ENGLISCH</span><b>' + esc(w[1]) + '</b><span class="sm">' + esc(w[2] || "") + "</span>" + (w[3] ? '<span class="sm" style="opacity:.75">' + esc(w[3]) + "</span>" : "") + "</div></div>" +
      '<button class="lnk an" onclick="App.wordDetail(' + q(w[0]) + ')">' + gl("eye") + 'Wort-Details</button><div class="row"><button class="btn alt" onclick="App.vcGrade(0)">Noch lernen</button><button class="btn tv" onclick="App.vcGrade(1)">' + gl("check") + "Ich weiß es</button></div>");
  }
  function vcGrade(ok) {
    var w = VC.list[VC.i], kn = S.vk[lvl()];
    if (ok) { kn[w[0]] = T; VC.known++; xp(1); } else { delete kn[w[0]]; VC.learn++; if (!S.cards[w[0]]) S.cards[w[0]] = L.newCard ? L.newCard(T) : { b: 0, due: T }; save(); }
    VC.i++; vcCard();
  }

  // ----- Grammatik by level -----
  function grammar() {
    sub = "lernen";
    var h = '<div class="zlab2">' + ic("ruler") + "Grammatik · " + lvl() + "</div>";
    lvDays().forEach(function (i) {
      var D = DAYS[i];
      h += '<button class="zpart zs-s" onclick="App.gram(' + i + ')"><div class="zcov">' + ic("ruler") + '<span class="zno">' + (i + 1) + '</span></div><div class="zpb"><div class="zlab">Tag ' + (i + 1) + " · " + esc(D.t) + "</div><b>" + esc(D.g) + '</b><span class="zgo">Lernen & üben →</span></div></button>';
    });
    set(h);
  }
  var GQ = null;
  function gram(i) {
    sub = "lernen"; var D = DAYS[i]; GQ = { d: i, items: (D.d || []).filter(function (x) { return x.k === "mc" || x.k === "gap"; }) };
    var h = '<div class="zlab2">' + ic("ruler") + "Tag " + (i + 1) + " · " + esc(D.t) + "</div>" + grammarHtml(D) + '<h3 class="zh">' + ic("pencil") + "Übungen</h3>";
    GQ.items.forEach(function (x, k) {
      h += '<div class="card"><b>' + (k + 1) + ". " + esc(x.q) + "</b>" + (x.k === "mc" ? x.o.map(function (o, j) { return '<button class="opt" data-k="' + k + '" data-j="' + j + '" onclick="App.trPick(this)">' + esc(o) + "</button>"; }).join("") : '<input class="t" id="gq' + k + '" autocapitalize="off" autocomplete="off" placeholder="…">') + '<div class="trfb" id="gf' + k + '"></div></div>';
    });
    h += '<div id="gend"><button class="btn" onclick="App.gramCheck()">Prüfen</button></div>';
    set(h);
  }
  function gramCheck() {
    var right = 0;
    GQ.items.forEach(function (x, k) {
      var ok;
      if (x.k === "mc") {
        var all = document.querySelectorAll('.opt[data-k="' + k + '"]'), sel = document.querySelector('.opt[data-k="' + k + '"][data-sel]');
        ok = sel && +sel.dataset.j === x.a; [].forEach.call(all, function (b) { b.disabled = true; }); all[x.a].classList.add("ok"); if (sel && !ok) sel.classList.add("bad");
        document.getElementById("gf" + k).innerHTML = x.why ? '<div class="note sm">' + ic("lightbulb") + "<span>" + esc(x.why) + "</span></div>" : "";
      } else {
        var inp = document.getElementById("gq" + k), v = L.norm(inp.value).trim();
        ok = x.a.some(function (a) { return L.norm(a) === v; }); inp.disabled = true; inp.style.borderColor = ok ? "var(--ok)" : "var(--bad)";
        document.getElementById("gf" + k).innerHTML = '<div class="note sm"><span><b>' + esc(x.a[0]) + "</b>" + E(x.en) + "</span></div>";
      }
      if (ok) right++;
    });
    xp(right * 2); stageDone("g"); logAct("g"); S.gq = S.gq || {}; S.gq[GQ.d] = 1; save();
    document.getElementById("gend").innerHTML = '<div class="fb ' + (right >= GQ.items.length * 0.6 ? "ok" : "bad") + '">' + right + " / " + GQ.items.length + " richtig</div>" +
      '<button class="btn" onclick="App.grammar()">Alle Themen</button>';
  }

  // ----- Hörcast: podcast episodes by level -----
  var PC = null;
  function podcast() {
    sub = "lernen"; S.pod = S.pod || {};
    var h = '<div class="zlab2">' + ic("headphones") + "Hörcast · " + lvl() + "</div>" + E("Short German podcast episodes for your level — listen, read the transcript, answer 3 questions.");
    PODCAST.forEach(function (P, i) {
      if (P.lv !== lvl()) return;
      var d = S.pod[i];
      h += '<button class="zpart zs-h" onclick="App.episode(' + i + ')"><div class="zcov">' + ic("headphones") + '<span class="zno">' + (i + 1) + '</span></div><div class="zpb"><div class="zlab">' + P.lv + " · " + P.lines.length + " Sätze" + (d != null ? " · " + d + "/3 ✓" : "") + "</div><b>" + esc(P.t) + '</b><div class="mut sm">' + esc(P.en) + '</div><span class="zgo">Anhören →</span></div></button>';
    });
    set(h);
  }
  function episode(i) {
    sub = "lernen"; var P = PODCAST[i]; PC = { i: i };
    var all = P.lines.map(function (l) { return l[1]; }).join(" ");
    var h = '<div class="zlab2">' + ic("headphones") + esc(P.t) + "</div>" +
      '<div class="zhero zpod"><div class="zinfo"><div class="zlab">Hörcast · ' + P.lv + '</div><div class="zgoal">' + esc(P.en) + '</div><div class="row" style="margin-top:10px"><button class="zdate" style="border:0" onclick="App.say(' + q(all) + ')">' + ic("play") + 'Ganze Folge</button><button class="zdate" style="border:0" onclick="App.say(' + q(all) + ',1)">' + ic("turtle") + "Langsam</button></div></div></div>" +
      '<details class="card"><summary><b>Transkript</b></summary>' + P.lines.map(function (l) { return '<div class="note"><span><b>' + esc(l[0]) + ":</b> " + esc(l[1]) + E(l[2]) + "</span>" + sayBtn(l[1]) + "</div>"; }).join("") + "</details>" +
      '<h3 class="zh">' + ic("circle-check") + "Fragen</h3>";
    P.q.forEach(function (x, k) { h += '<div class="card"><b>' + (k + 1) + ". " + esc(x[0]) + "</b>" + optList(x[1], k, "App.trPick(this)", 1) + "</div>"; });
    h += '<div id="pcend"><button class="btn" onclick="App.epCheck()">Prüfen</button></div>';
    set(h);
  }
  function epCheck() {
    var P = PODCAST[PC.i], right = 0;
    P.q.forEach(function (x, k) {
      var all = document.querySelectorAll('.opt[data-k="' + k + '"]'), sel = document.querySelector('.opt[data-k="' + k + '"][data-sel]'), ok = sel && +sel.dataset.j === x[2];
      [].forEach.call(all, function (b) { b.disabled = true; }); all[x[2]].classList.add("ok"); if (sel && !ok) sel.classList.add("bad"); if (ok) right++;
    });
    S.pod = S.pod || {}; var first = S.pod[PC.i] == null; dly().pod = 1; logAct("h"); S.pod[PC.i] = Math.max(S.pod[PC.i] || 0, right); xp(first ? right * 3 : 1);
    var tr = trS().h; tr[0] += right; tr[1] += P.q.length; save();
    document.getElementById("pcend").innerHTML = '<div class="fb ' + (right >= 2 ? "ok" : "bad") + '">' + right + " / 3 richtig</div>" + '<button class="btn" onclick="App.podcast()">Alle Folgen</button>';
  }

  // ================= Zertifly-style shell: tiles, rings, level picker, dashboard journey, helper =================
  var TK = { h: ["headphones", "t-h"], l: ["book-open", "t-l"], s: ["square-pen", "t-s"], sp: ["mic", "t-sp"], g: ["puzzle", "t-g"], v: ["bookmark", "t-v"], p: ["radio", "t-p"], t: ["clipboard-check", "t-n"], r: ["repeat", "t-n"], m: ["message-circle", "t-sp"], e: ["search", "t-l"], w: ["pen-line", "t-s"], map: ["map", "t-n"] };
  function tile(k, sz) { var t = TK[k] || TK.t; return '<span class="tile ' + t[1] + (sz ? " " + sz : "") + '">' + gl(t[0]) + "</span>"; }
  function ring(p, cls) { return '<span class="ring ' + (cls || "") + '" style="--p:' + Math.max(0, Math.min(100, Math.round(p || 0))) + '"></span>'; }
  function lvLabel() { return org() === "dtz" ? "DTZ A2–B1" : ORGS[org()][0] + " " + lvl(); }
  function levelBtn() { return '<button class="lvbtn" onclick="App.lvPick()">Level: ' + esc(lvLabel()) + " " + gl("chevron-down") + "</button>"; }
  function lvPick() {
    var opts = [["A1", "goethe", "Goethe A1", "Start Deutsch 1"], ["A2", "goethe", "Goethe A2", "Goethe-Zertifikat A2"], ["B1", "goethe", "Goethe B1", "Goethe-Zertifikat B1"], ["A1", "telc", "telc A1", "Start Deutsch 1"], ["A2", "telc", "telc A2", "Start Deutsch 2"], ["B1", "telc", "telc B1", "telc Deutsch B1 · mit Sprachbausteinen"], ["A1", "oesd", "ÖSD A1", "ÖSD Zertifikat A1"], ["A2", "oesd", "ÖSD A2", "ÖSD Zertifikat A2"], ["B1", "oesd", "ÖSD B1", "ÖSD Zertifikat B1"], ["B1", "dtz", "DTZ A2–B1", "Deutsch-Test für Zuwanderer"]];
    openModal('<div class="shead"><h3>Level wählen</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + "</button></div>" + opts.map(function (o) {
      var on = lvl() === o[0] && org() === o[1];
      return '<button class="lvopt' + (on ? " on" : "") + '" onclick="App.pickLv(\'' + o[0] + "','" + o[1] + '\')"><b>' + o[2] + "</b><span>" + o[3] + "</span>" + (on ? gl("check") : "") + "</button>";
    }).join(""));
  }
  function pickLv(l, o) { S.lvl = l; S.org = o; save(); closeModal(); go(tab && tab !== "" ? tab : "home"); }
  function hello() { var hr = new Date().getHours(); return hr < 11 ? "Guten Morgen" : hr < 18 ? "Guten Tag" : "Guten Abend"; }
  var STG = null;
  function stageDone(key) { if (!STG || STG.key !== key) return; S.stg = S.stg || {}; var o = S.stg[STG.d] = S.stg[STG.d] || {}; if (!o[key]) { o[key] = 1; xp(5); } STG = null; save(); }
  function stageGo(d, key, a, b) {
    STG = { d: d, key: key };
    if (key === "v") return stageWords(d);
    if (key === "g") return gram(d);
    if (key === "t") { STG = null; return stop(d); }
    train(key, b);
  }
  function dash() {
    var d = Math.min(LAST, S.cur), D = DAYS[d], o = (S.stg || {})[d] || {}, CM = curMocks(), M0 = CM[0] || MOCK_LIST[0];
    var hT = M0.ex.hoeren, lT = M0.ex.lesen, hi = d % hT.length, li = d % lT.length, c = chance();
    var nm = function (P) { var t = String(P.teil).split("—"); return (t[1] ? t[0].replace(/Teil/, "Teil").trim() + " · " + t[1].trim() : t[0]); };
    var kw = D.w.filter(function (w) { return ((S.vk || {})[lvl()] || {})[w[0]] || S.cards[w[0]]; }).length;
    var steps = [
      ["v", "Lerne " + D.w.length + " Wörter", '<span class="lnk">Wortschatz · ' + esc(String(D.lv).replace(" ↺", "")) + '</span> <span class="cnt">' + Math.min(kw, D.w.length) + " / " + D.w.length + "</span>", "App.stageGo(" + d + ",'v')"],
      ["h", "1 Hör-Übung", esc(nm(hT[hi])), "App.stageGo(" + d + ",'h',0," + hi + ")"],
      ["g", "1 Grammatik-Übung", esc(D.t + " · " + D.g), "App.stageGo(" + d + ",'g')"],
      ["l", "1 Lese-Übung", esc(nm(lT[li])), "App.stageGo(" + d + ",'l',0," + li + ")"],
      ["t", "Tagestest", "4 von 6 richtig → weiter nach " + esc(CITY[Math.min(LAST, d + 1)]), "App.stageGo(" + d + ",'t')"]];
    var h = '<div class="dhead"><h1 class="hello">' + hello() + ",<br>Muhammad!</h1><button class=\"ib2\" onclick=\"App.go('settings')\">" + gl("settings") + "</button></div>" + levelBtn() +
      '<div class="jcard"><h2>' + gl("map") + 'Meine Prüfungsreise</h2><div class="jsub">Station ' + (d + 1) + " · " + esc(D.t) + '</div><span class="pin">' + gl("map-pin") + esc(CITY[d]) + "</span>" +
      '<div class="jlinks"><button onclick="App.help()">' + gl("messages-square") + 'Brezel fragen</button><button onclick="App.analysis()">' + gl("sparkles") + "Mein Feedback</button></div><div class=\"tl\">" +
      steps.map(function (s, i) {
        var done = s[0] === "t" ? testPassed(d) : o[s[0]];
        return '<button class="tli' + (done ? " done" : "") + '" onclick="' + s[3] + '"><span class="tlic">' + tile(s[0], "round") + (i ? '<i class="num">' + (i + 1) + "</i>" : "") + (done ? '<i class="ok">' + gl("check") + "</i>" : "") + '</span><span class="tlt"><b>' + s[1] + "</b><span>" + s[2] + "</span></span></button>";
      }).join("") + "</div>" +
      '<div class="jfoot">' + (c == null ? "Mach ein paar Übungen – dann schätze ich deine Bestehenschance." : "Deine Bestehenschance liegt gerade bei <b>" + c + " %</b>.") + ' <button class="lnk" onclick="App.go(\'plan\')">Zur Reisekarte →</button></div>' +
      '<button class="btn" style="margin-top:14px" onclick="App.go(\'exam\')">Zu den Übungen ' + gl("chevron-right") + '</button><button class="lnk an" onclick="App.analysis()">' + gl("chart-no-axes-column") + "Meine Analyse ansehen</button></div>" + cal14() + dailyCard();
    return h;
  }
  // flashcard sheet for the stage words (Zertifly "Study 10 words")
  var SW = null;
  function stageWords(d) { SW = { d: d, i: 0, flip: 0 }; swRender(); }
  function swRender() {
    var D = DAYS[SW.d], w = D.w[SW.i];
    openModal('<div class="shead"><h3>Lerne ' + D.w.length + ' Wörter</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div><div class="mut">Dreh die Karten um und lerne die Wörter. Starte den Test, wenn du bereit bist.</div>' +
      '<div class="tcard' + (SW.flip ? " flip" : "") + '" onclick="App.swFlip()"><button class="arr l" onclick="event.stopPropagation();App.swMove(-1)">' + gl("chevron-left") + '</button><button class="arr r" onclick="event.stopPropagation();App.swMove(1)">' + gl("chevron-right") + "</button>" +
      (SW.flip ? '<span class="cap">ENGLISCH</span><b>' + esc(w[1]) + '</b><span class="sm">' + esc(w[2] || "") + "</span>" : '<span class="cap">DEUTSCH</span><b>' + esc(w[0]) + '</b><button class="spk" onclick="event.stopPropagation();App.say(' + q(w[0]) + ')">' + gl("volume-2") + "</button><span class=\"sm\">Tippen zum Umdrehen</span>") +
      '</div><div class="mut" style="text-align:center;margin:8px 0">Wort ' + (SW.i + 1) + " / " + D.w.length + '</div><button class="btn tv" onclick="App.swDetail()">' + gl("eye") + 'Wort-Details</button><button class="btn" onclick="App.swTest()">' + gl("clipboard-check") + "Test starten</button>");
  }
  function swFlip() { SW.flip = !SW.flip; swRender(); }
  function swMove(n) { var L0 = DAYS[SW.d].w.length; SW.i = (SW.i + n + L0) % L0; SW.flip = 0; swRender(); }
  function swDetail() { wordDetail(DAYS[SW.d].w[SW.i][0]); }
  function swTest() {
    var D = DAYS[SW.d]; closeModal(); sub = "wquiz";
    D.w.forEach(function (w) { if (!S.cards[w[0]]) S.cards[w[0]] = L.newCard(T); });
    WQ = { items: shuffle(D.w.map(function (w) { return w[0]; }).filter(function (k) { return ALLW[k]; })), i: 0, right: 0, stage: 1 }; save(); wqPage();
  }
  // helper sheet (the floating mascot button)
  function help() {
    var ctx = sub === "tr" && TR ? (TR.k === "l" ? "Tipp: Tippe im Text auf ein Wort für die Bedeutung, oder nutze „Hinweis: Wo steht das?“." : TR.k === "h" ? "Tipp: Lies zuerst die Fragen, dann hör zu. Im Training darfst du langsamer hören (Schildkröte)." : TR.k === "s" ? "Tipp: Hake alle Inhaltspunkte ab und nutze Redemittel für Anrede und Schluss." : "Tipp: Verbinde deine Sätze mit weil, deshalb, dann und aber.") : "Ich helfe dir beim Lernen. Schlag ein Wort nach oder spring direkt zu einem Werkzeug.";
    openModal('<div class="shead"><h3>' + mascotMini() + 'Brezel hilft</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div><div class="note"><span>' + esc(ctx) + '</span></div>' +
      '<div class="row" style="margin:10px 0"><input class="t" id="hw" placeholder="Wort nachschlagen …" autocapitalize="off" autocomplete="off" onkeydown="if(event.key===\'Enter\')App.helpLook()"><button class="btn" style="width:auto;flex:none;margin:0" onclick="App.helpLook()">' + gl("search") + '</button></div><div id="hout"></div>' +
      '<div class="hgrid">' + [["m", "Redemittel", "App.closeModal();App.redemittel()"], ["g", "Grammatik", "App.closeModal();App.grammar()"], ["r", "Wiederholen", "App.closeModal();App.go('review')"], ["map", "Reisekarte", "App.closeModal();App.go('plan')"]].map(function (x) { return '<button onclick="' + x[2] + '">' + tile(x[0], "sm") + "<span>" + x[1] + "</span></button>"; }).join("") + "</div>");
  }
  function helpLook() {
    var v = (document.getElementById("hw").value || "").trim(); if (!v) return;
    var hit = lookup(v.split(/\s+/).pop());
    document.getElementById("hout").innerHTML = '<div class="note"><span><b>' + esc(hit ? hit[0] : v) + "</b> — " + (hit ? esc(hit[1]) : "nicht im Kurs-Wörterbuch") + "</span>" + sayBtn(hit ? hit[0] : v) + '</div><button class="btn alt" onclick="App.closeModal();App.go(\'beispiele\');App.exGo(' + q(hit ? String(hit[0]).replace(/^(der|die|das)\s+/i, "") : v) + ')">' + gl("message-circle") + "5 Beispiele ansehen</button>";
  }
  function mascotMini() { var t = document.getElementById("brezel"), m = t && t.content.querySelector(".mascot"); return m ? '<span class="mmini">' + m.outerHTML + "</span>" : ""; }
  function solvedKey(k) { return org() + lvl() + k; }
  function solvedOf(k) { return Object.keys(((S.solved || {})[solvedKey(k)]) || {}).length; }
  function totalOf(k) { var n = 0; curMocks().forEach(function (M) { n += M.ex[SKEY[k]].length; }); return n; }
  function markSolved() { if (!TR || TR.mi == null) return; S.solved = S.solved || {}; var key = solvedKey(TR.k); (S.solved[key] = S.solved[key] || {})[TR.mi + "-" + TR.ti] = 1; save(); }

  // ================= Zertifly sections: calendar, daily activities, games, analysis, exercise screens, smart correction =================
  var ACTK = ["h", "l", "s", "sp", "g"];
  function logAct(k) { S.act = S.act || {}; var o = S.act[T] = S.act[T] || {}; o[k] = (o[k] || 0) + 1; save(); }
  function cal14() {
    var dow = (new Date(T + "T12:00:00").getDay() + 6) % 7, start = L.addDays(T, -dow - 7), act = S.act || {}, tot = 0, rows = "";
    for (var r = 0; r < 2; r++) {
      rows += '<div class="c14">';
      for (var c = 0; c < 7; c++) {
        var d = L.addDays(start, r * 7 + c), o = act[d] || {};
        ACTK.forEach(function (k) { if (d <= T && L.daysBetween(d, T) < 14) tot += o[k] || 0; });
        rows += '<div class="c14d' + (d === T ? " now" : "") + (d > T ? " fut" : "") + '"><span>' + "MDMDFSS"[c] + "</span>" + ACTK.map(function (k) { return '<i class="' + (o[k] ? "on d-" + k : "") + '"></i>'; }).join("") + "</div>";
      }
      rows += "</div>";
    }
    return '<div class="card c14card"><div class="row"><h3 class="c14t">' + gl("calendar") + 'Lernkalender</h3><span class="mut sm" style="flex:none">Letzte 14 Tage</span></div>' + rows +
      '<div class="c14f"><span class="tile t-sp sm">' + gl("flame") + '</span><b class="big2">' + L.liveStreak(S.st, T) + '</b><span class="mut">Tage Serie</span><span style="flex:1"></span><span class="c14n"><b class="big2">' + tot + '</b><span class="mut sm">Übungen in 14 Tagen</span></span></div>' +
      '<div class="c14leg">' + [["h", "Hören"], ["l", "Lesen"], ["s", "Schreiben"], ["sp", "Sprechen"], ["g", "Wörter & Grammatik"]].map(function (x) { return '<span><i class="on d-' + x[0] + '"></i>' + x[1] + "</span>"; }).join("") + "</div></div>";
  }
  function gamesDone() { var d = dly(); return ["wordle", "art", "sent", "verb"].filter(function (k) { return d[k]; }).length; }
  function dailyCard() {
    var d = dly(), acts = [["qotd", "Frage des Tages", "t-q", "message-circle", "App.qotd()", d.qotd], ["wquiz", "Wort-Quiz", "t-v", "list", "App.wquiz()", d.wquiz], ["games", "Tagesspiele", "t-gm", "gamepad-2", "App.games()", gamesDone() >= 4], ["pod", "Hörcast", "t-p", "radio", "App.podcast()", d.pod]];
    var done = acts.filter(function (a) { return a[5]; }).length, nx = acts.filter(function (a) { return !a[5]; })[0];
    return '<div class="card dcard"><h3 class="c14t">' + gl("sparkles") + 'Tägliche Aktivitäten</h3><div class="dgrid">' + acts.map(function (a) {
      return '<button class="dact k-' + a[0] + (a[5] ? " done" : "") + '" onclick="' + a[4] + '"><span class="tile ' + a[2] + '">' + gl(a[3]) + "</span><b>" + a[1] + "</b>" + (a[5] ? '<i class="ok">' + gl("check") + "</i>" : "") + "</button>";
    }).join("") + "</div>" +
      (nx ? '<button class="dnext" onclick="' + nx[4] + '"><span class="tile ' + nx[2] + ' sm">' + gl(nx[3]) + '</span><span class="pt"><span class="sm mut">Heute ' + done + "/4 " + '<i class="mbar"><i style="width:' + done * 25 + '%"></i></i></span><b>Als Nächstes: ' + nx[1] + '</b></span><span class="lnk">Start ' + gl("chevron-right") + "</span></button>" : '<div class="dnext"><b>Alle 4 Aktivitäten erledigt – stark! 🎉</b></div>') + "</div>";
  }
  // ----- Analyse -----
  function analysis() {
    sub = "lernen";
    var c = chance(), sc = SKK.map(function (k) { return [k, skillScore(k)]; }), known = sc.filter(function (x) { return x[1] != null; }).sort(function (a, b) { return a[1] - b[1]; });
    var h = xhead("Mein Feedback", "Meine Analyse") + '<div class="zhero"><div class="zring" style="--p:' + (c || 0) + '"><b>' + (c == null ? "–" : c + "%") + '</b><span>Chance</span></div><div class="zinfo"><div class="zlab">' + esc(lvLabel()) + '</div><div class="zgoal">' + (c == null ? "Noch zu wenig Daten" : c >= 60 ? "Auf Kurs zum Bestehen" : "Noch nicht ganz") + "</div>" +
      (known.length ? '<div class="zcount">Schwächstes Modul: <b style="font-size:18px">' + SKN[known[0][0]][0] + " (" + known[0][1] + "%)</b></div>" : "") + "</div></div>";
    h += '<div class="card">' + sc.map(function (x) {
      var k = x[0], tr = trS()[k];
      return '<div class="arow">' + tile(k, "sm") + '<div class="ab"><div class="row"><b class="c-' + k + '">' + SKN[k][0] + '</b><b>' + (x[1] == null ? "–" : x[1] + " %") + '</b></div><div class="abar"><i class="c-bg-' + k + '" style="width:' + (x[1] || 0) + '%"></i></div><span class="sm mut">' + solvedOf(k) + " / " + totalOf(k) + " Teile gelöst · " + tr[1] + " Versuche</span></div></div>";
    }).join("") + "</div>";
    if (known.length) h += '<div class="card"><h3>' + gl("lightbulb") + "Empfehlung</h3><div>Übe als Nächstes <b>" + SKN[known[0][0]][0] + "</b>. Ziel: in jedem Modul über 60 %.</div>" + '<button class="btn" onclick="App.trainMenu(\'' + known[0][0] + '\')">' + SKN[known[0][0]][0] + " üben</button></div>";
    var ex = lvExams().slice(-5).reverse();
    if (ex.length) h += '<div class="card"><h3>' + gl("trophy") + "Letzte Modelltests</h3>" + ex.map(function (e) { return '<div class="note"><span>' + esc(e.date) + " · " + (e.total != null ? e.total + " / 100" : ["l", "h", "s", "sp"].filter(function (k) { return e[k] != null; }).map(function (k) { return SKN[k][0] + " " + e[k] * 4 + "%"; }).join(", ")) + "</span></div>"; }).join("") + "</div>";
    h += cal14();
    set(h);
  }
  // ----- generic modal quiz (Word-Quiz, Verben, Artikel) -----
  var MQ = null;
  function mqStart(o) { MQ = o; MQ.i = 0; MQ.score = 0; MQ.sel = null; mqRender(); }
  function mqRender() {
    var it = MQ.items[MQ.i], n = MQ.items.length;
    openModal('<div class="mqh"><span>Frage ' + (MQ.i + 1) + " / " + n + '</span><button class="ib2" onclick="App.mqExit()">' + gl("x") + '</button></div><div class="mbar big"><i style="width:' + (MQ.i * 100 / n) + '%"></i></div><div class="mqs">Punkte: ' + MQ.score + "</div>" +
      '<h2 class="mqp">' + esc(it.p) + (it.say ? " " + sayBtn(it.say) : "") + '</h2><div class="mqsub">' + esc(it.sub || "") + "</div>" +
      '<div class="' + (MQ.art ? "mqart" : "") + '">' + it.o.map(function (o, j) {
        var cls = MQ.sel == null ? "" : j === it.a ? " ok" : j === MQ.sel ? " bad" : "";
        return '<button class="mqo' + cls + (MQ.art ? " a-" + o : "") + '" onclick="App.mqPick(' + j + ')">' + (MQ.art ? "" : '<span class="lt">' + "ABCD"[j] + "</span>") + esc(o) + "</button>";
      }).join("") + "</div>" + (MQ.sel != null && it.ex ? '<div class="note sm"><span>' + esc(it.ex) + "</span></div>" : "") +
      '<button class="btn tv"' + (MQ.sel == null ? " disabled" : "") + ' onclick="App.mqNext()">' + (MQ.i + 1 < n ? "Nächste Frage " : "Ergebnis ") + gl("arrow-right") + '</button><button class="btn gray" onclick="App.mqExit()">Beenden</button>');
  }
  function mqPick(j) { if (MQ.sel != null) return; MQ.sel = j; if (j === MQ.items[MQ.i].a) MQ.score++; else if (MQ.items[MQ.i].miss) MQ.items[MQ.i].miss(); if (MQ.items[MQ.i].say) speak(MQ.items[MQ.i].say); mqRender(); }
  function mqNext() {
    MQ.i++; MQ.sel = null;
    if (MQ.i < MQ.items.length) return mqRender();
    var d = dly(), first = !d[MQ.key]; d[MQ.key] = 1; xp(first ? MQ.score * 2 : 1); logAct("g");
    openModal('<div class="mqdone">' + mascotMini() + '<div class="big">' + MQ.score + " / " + MQ.items.length + '</div><div class="mut">' + esc(MQ.title) + (MQ.score >= MQ.items.length * 0.8 ? " – super gemacht!" : " – morgen gibt es eine neue Runde.") + '</div></div><button class="btn" onclick="App.mqExit()">Fertig</button>');
  }
  function mqExit() { closeModal(); MQ = null; go(tab || "home"); }
  function lvWords() { var ds = lvDays(), out = []; ds.forEach(function (i) { DAYS[i].w.forEach(function (w) { out.push(w); }); }); return out.length > 20 ? out : Object.keys(ALLW).map(function (k) { return ALLW[k].w; }); }
  function wquiz() {
    var ws = shuffle(lvWords()).slice(0, 10), all = lvWords();
    mqStart({ key: "wquiz", title: "Wort-Quiz " + lvl(), items: ws.map(function (w) {
      var o = shuffle([w[0]].concat(shuffle(all.filter(function (x) { return x[1] !== w[1] && x[0] !== w[0]; })).slice(0, 3).map(function (x) { return x[0]; })));
      return { p: w[1], sub: "Wähle die deutsche Übersetzung", o: o, a: o.indexOf(w[0]), say: w[0], ex: w[2] ? w[2] + " — " + (w[3] || "") : "", miss: function () { if (!S.cards[w[0]]) S.cards[w[0]] = L.newCard(T); } };
    }) });
  }
  // ----- Tagesspiele -----
  function games() {
    var d = dly(), G = [["wordle", "t-gw", "W", "Tages-Wordle", "Errate das Wort mit 5 Buchstaben in 6 Versuchen!", "App.closeModal();App.wordle()"], ["art", "t-v", "der", "Artikel-Runde", "10 Nomen: der, die oder das?", "App.artRound()"], ["sent", "t-g", "", "Satz-Runde", "5 Sätze: bring die Wörter in die richtige Reihenfolge", "App.sentRound()"], ["verb", "t-s", "ging", "Verb-Runde", "10 Fragen: Verbformen und Präpositionen", "App.verbRound()"]];
    openModal('<div class="shead"><h3>Tagesspiele</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div><div class="mut" style="margin-bottom:10px">' + gamesDone() + "/4 Spiele heute erledigt. Jeden Tag eine neue Runde.</div>" + G.map(function (g) {
      return '<button class="grow" onclick="' + g[5] + '"><span class="tile ' + g[1] + ' txt">' + (g[2] ? g[2] : gl("blocks")) + '</span><span class="pt"><b>' + g[3] + '</b><span class="sm mut">' + g[4] + '</span></span><span class="lnk">' + (d[g[0]] ? gl("check") : "Spielen " + gl("chevron-right")) + "</span></button>";
    }).join(""));
  }
  function artRound() {
    var ns = shuffle(lvWords().filter(function (w) { return /^(der|die|das) [A-ZÄÖÜ]/.test(w[0]); })).slice(0, 10);
    mqStart({ key: "art", art: 1, title: "Artikel-Runde", items: ns.map(function (w) { var m = w[0].split(" "), art = m[0]; return { p: m.slice(1).join(" "), sub: w[1], o: ["der", "die", "das"], a: ["der", "die", "das"].indexOf(art), say: w[0], ex: w[2] || "" }; }) });
  }
  function verbRound() {
    var items = [], PR = ["auf", "an", "für", "über", "um", "mit", "vor", "von"], PRN = ["ich", "du", "er/sie", "wir", "ihr", "sie/Sie"];
    var pv = Object.keys(ALLW).map(function (k) { return ALLW[k].w; }).filter(function (w) { return /^(sich )?[a-zäöü]+( [a-zäöü]+)? (auf|an|für|über|um|mit|vor|von)$/.test(w[0]); });
    shuffle(pv).slice(0, 5).forEach(function (w) { var parts = w[0].split(" "), p = parts.pop(), o = shuffle([p].concat(shuffle(PR.filter(function (x) { return x !== p; })).slice(0, 3))); items.push({ p: parts.join(" ") + " ___", sub: w[1], o: o, a: o.indexOf(p), ex: w[2] || "" }); });
    var vs = shuffle(lvWords().filter(function (w) { return /^[a-zäöü]+en$/.test(w[0]) && conj(w[0]); }));
    for (var i = 0; i < vs.length && items.length < 10; i++) {
      var f = conj(vs[i][0]), pi = Math.floor(Math.random() * 6), right = f[pi], uniq = f.filter(function (x, j) { return f.indexOf(x) === j && x !== right; });
      if (uniq.length < 3) continue;
      var o = shuffle([right].concat(shuffle(uniq).slice(0, 3)));
      items.push({ p: PRN[pi] + " ___ (" + vs[i][0] + ")", sub: vs[i][1], o: o, a: o.indexOf(right), ex: PRN[pi] + " " + right });
    }
    mqStart({ key: "verb", title: "Verb-Runde", items: shuffle(items) });
  }
  var SR = null;
  function sentRound() {
    var pool = []; lvDays().forEach(function (i) { (DAYS[i].d || []).forEach(function (x) { if (x.k === "order") pool.push(x); }); });
    if (pool.length < 5) DAYS.forEach(function (D) { (D.d || []).forEach(function (x) { if (x.k === "order") pool.push(x); }); });
    SR = { items: shuffle(pool).slice(0, 5), i: 0, score: 0 }; srNew();
  }
  function srNew() { var it = SR.items[SR.i]; SR.pool = shuffle(it.w.map(function (w, j) { return j; })); SR.ans = []; SR.checked = null; srRender(); }
  function srRender() {
    var it = SR.items[SR.i];
    openModal('<div class="mqh"><span>Satz ' + (SR.i + 1) + " / " + SR.items.length + '</span><button class="ib2" onclick="App.mqExit()">' + gl("x") + '</button></div><div class="mbar big"><i style="width:' + (SR.i * 20) + '%"></i></div><div class="mqs">Punkte: ' + SR.score + '</div><h2 class="mqp" style="font-size:20px">' + esc(it.en) + '</h2><div class="mqsub">Tippe die Wörter in der richtigen Reihenfolge</div>' +
      '<div class="srans' + (SR.checked == null ? "" : SR.checked ? " ok" : " bad") + '">' + SR.ans.map(function (j, n) { return '<button class="chip" onclick="App.srBack(' + n + ')">' + esc(it.w[j]) + "</button>"; }).join("") + "</div>" +
      '<div class="chips">' + SR.pool.map(function (j, n) { return '<button class="chip" onclick="App.srTake(' + n + ')">' + esc(it.w[j]) + "</button>"; }).join("") + "</div>" +
      (SR.checked === false ? '<div class="note sm"><span>Richtig: <b>' + esc(it.w.join(" ")) + "</b></span></div>" : "") +
      (SR.checked == null ? '<button class="btn tv"' + (SR.pool.length ? " disabled" : "") + ' onclick="App.srCheck()">Prüfen</button>' : '<button class="btn tv" onclick="App.srNext()">' + (SR.i + 1 < SR.items.length ? "Nächster Satz " : "Ergebnis ") + gl("arrow-right") + "</button>") + '<button class="btn gray" onclick="App.mqExit()">Beenden</button>');
  }
  function srTake(n) { if (SR.checked != null) return; SR.ans.push(SR.pool.splice(n, 1)[0]); srRender(); }
  function srBack(n) { if (SR.checked != null) return; SR.pool.push(SR.ans.splice(n, 1)[0]); srRender(); }
  function srCheck() { var it = SR.items[SR.i]; SR.checked = SR.ans.map(function (j) { return it.w[j]; }).join(" ") === it.w.join(" "); if (SR.checked) SR.score++; speak(it.w.join(" ")); srRender(); }
  function srNext() {
    SR.i++;
    if (SR.i < SR.items.length) return srNew();
    var d = dly(), first = !d.sent; d.sent = 1; xp(first ? SR.score * 3 : 1); logAct("g");
    openModal('<div class="mqdone">' + mascotMini() + '<div class="big">' + SR.score + ' / 5</div><div class="mut">Satz-Runde geschafft!</div></div><button class="btn" onclick="App.mqExit()">Fertig</button>');
  }
  // ----- Frage des Tages (modal) -----
  function qotd() {
    var p = qPool(); QD = p[dayHash(T + "q" + lvl()) % p.length]; QD.sel = null; QD.done = false; qdRender();
  }
  function qdRender() {
    var parts = String(QD.q).split("___"), fill = QD.sel != null ? QD.o[QD.sel] : "", fills = String(fill).split(" / ");
    var sent = parts.map(function (t, n) { return esc(t) + (n < parts.length - 1 ? '<span class="blank' + (QD.done ? (QD.sel === QD.a ? " ok" : " bad") : "") + '">' + (fill ? esc(fills[Math.min(n, fills.length - 1)]) : "___") + "</span>" : ""); }).join("");
    openModal('<div class="shead"><h3><span class="tile t-q sm">' + gl("message-circle") + '</span>Frage des Tages <span class="lvb">' + lvl() + '</span></h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div><div class="mut">Wähle das passende Wort:</div><div class="qbox">' + sent + "</div>" +
      QD.o.map(function (o, j) { var cls = !QD.done ? (QD.sel === j ? " sel" : "") : j === QD.a ? " ok" : j === QD.sel ? " bad" : ""; return '<button class="mqo' + cls + '" onclick="App.qdPick(' + j + ')"><span class="lt">' + "ABCD"[j] + "</span>" + esc(o) + "</button>"; }).join("") +
      (QD.done ? '<div class="fb ' + (QD.sel === QD.a ? "ok" : "bad") + '">' + (QD.sel === QD.a ? "Richtig!" : "Leider falsch.") + "</div>" + (QD.why ? '<div class="note sm"><span>' + esc(QD.why) + "</span></div>" : "") + '<button class="btn" onclick="App.mqExit()">Fertig</button>' : '<button class="btn sky"' + (QD.sel == null ? " disabled" : "") + ' onclick="App.qdCheck()">Antwort prüfen</button>'));
  }
  function qdPick(j) { if (QD.done) return; QD.sel = j; qdRender(); }
  function qdCheck() { QD.done = true; var d = dly(); if (!d.qotd) { d.qotd = 1; xp(QD.sel === QD.a ? 5 : 2); logAct("g"); } qdRender(); }
  // ----- exercise header -----
  function trHead0(k, t) { return '<div class="zlab2">' + ic(SKN[k][1]) + esc(t) + "</div>"; }
  function xhead(crumb, title, right) { return '<div class="xhead"><button class="xback" onclick="App.back()">' + gl("chevron-left") + '</button><div class="xt"><div class="xcrumb">' + esc(crumb) + '</div><div class="xtitle">' + esc(title) + "</div></div>" + (right || "") + "</div>"; }
  function trHead(k, t) { var p = String(t).split("·"), lvp = p[0].trim(), rest = p.slice(1).join("·"), tt = rest.split("—"); return xhead(ORGS[org()][0] + " " + lvp + " · " + SKN[k][0] + " · " + (tt[1] ? tt[0].trim() : ""), (tt[1] || tt[0]).trim()); }
  // ----- Lesen documents (E-Mail, Brief, Anzeigen, Zeitung) -----
  function docsHtml(text) {
    var out = "", gi = 0, sents = [];
    String(text).split(/\n\s*\n/).forEach(function (doc) {
      var ss = splitS(doc.trim()), span = function (from) { return ss.slice(from).map(function (s, n) { sents.push(s); return '<span class="sn" data-i="' + (gi++) + '">' + esc(s) + "</span>"; }).join(""); };
      var first = (ss[0] || "").trim(), lines = doc.trim().split("\n"), listy = lines.filter(function (l) { return /^\s*([A-Oa-o0-9]{1,2}\)|\d+\s)/.test(l); }).length >= Math.max(2, lines.length / 2);
      var head = function () { sents.push(ss[0]); return '<span class="sn" data-i="' + (gi++) + '">' + esc(ss[0]) + "</span>"; };
      var guide = lines.filter(function (l) { return /^\s*(EG|UG|OG|\d\.\s*(OG|Stock|Etage)|Erdgeschoss|Untergeschoss|\d+\.\s*Stock)\b/.test(l); }).length >= 2;
      if (guide) out += '<div class="doc dlist"><div class="dlab">' + gl("map-pin") + 'WEGWEISER</div><div class="dbody">' + span(0) + "</div></div>";
      else if (listy) out += '<div class="doc dlist"><div class="dlab">' + gl("list") + (/Überschrift|Wortliste/.test(first) ? "LISTE" : "ANZEIGEN & SCHILDER") + '</div><div class="dbody">' + span(0) + "</div></div>";
      else if (/^(Hallo|Hi|Sehr geehrte|Guten Tag)/.test(first)) out += '<div class="doc dmail"><div class="dbar"><i></i><i></i><i></i>' + gl("mail") + 'E-Mail</div><div class="dsub"><b>BETREFF</b> ' + head() + '</div><div class="dbody mono">' + span(1) + "</div></div>";
      else if (/^(Liebe|Lieber)/.test(first)) out += '<div class="doc dletter"><div class="dlab blue">BRIEF</div><div class="dgreet">' + head() + '</div><div class="dbody serif">' + span(1) + "</div></div>";
      else if (first.length < 90 && !/[.!?]$/.test(first) && ss.length > 1) out += '<div class="doc dnews"><div class="dlab">' + gl("file-text") + 'ZEITUNG</div><div class="dhl">' + head() + '</div><div class="dbody serif">' + span(1) + "</div></div>";
      else out += '<div class="doc"><div class="dbody">' + span(0) + "</div></div>";
    });
    return { html: out, sents: sents };
  }
  function qCount() { if (!TR || !TR.P || !TR.P.q) return; var n = TR.P.q.length, a = 0; for (var k = 0; k < n; k++) if (document.querySelector('.opt[data-k="' + k + '"][data-sel]')) a++; var p = document.getElementById("qpn"), b = document.getElementById("qall"); if (p) p.textContent = a + "/" + n; if (b) b.textContent = "Alle Fragen beantworten (" + a + "/" + n + ")"; }
  function qSheet(on) { var s = document.getElementById("qsheet"); if (s) s.classList.toggle("open", on == null ? !s.classList.contains("open") : !!on); }
  // ----- Schreiben Teil 1: form -----
  function formHtml(F, btn) {
    var n = 0;
    return '<div class="card"><div class="row"><h3 class="ftitle">' + gl("clipboard-list") + 'Aufgabe</h3><button class="ib2" onclick="this.closest(\'.card\').querySelector(\'.en\').classList.toggle(\'show\')">' + gl("languages") + '</button></div><div class="fsit">' + esc(F.sit) + '</div><div class="en fen">' + esc(F.sitEn) + '</div><div class="finst">Im Formular fehlen fünf Informationen. Helfen Sie und schreiben Sie die fünf fehlenden Informationen in das Formular.</div></div>' +
      '<div class="card"><h3 class="ftitle">' + gl("file-text") + esc(F.title) + "</h3>" + F.fields.map(function (f) {
        if (f[1]) return '<div class="flab">' + esc(f[0]) + '</div><div class="fgiven">' + esc(f[1]) + "</div>";
        n++; return '<div class="flab"><i class="fno">' + n + "</i>" + esc(f[0]) + '</div><input class="t finp" data-n="' + (n - 1) + '" placeholder="…" autocomplete="off"><div class="fres" id="fr' + (n - 1) + '"></div>';
      }).join("") + "</div>" + btn;
  }
  function formScore(F) {
    var blanks = F.fields.filter(function (f) { return !f[1]; }), right = 0;
    blanks.forEach(function (f, i) {
      var inp = document.querySelector('.finp[data-n="' + i + '"]'), v = L.norm(inp.value).replace(/ß/g, "ss"), ok = v && f[2].some(function (a) { return v.indexOf(L.norm(a).replace(/ß/g, "ss")) >= 0; });
      if (ok) right++; inp.classList.add(ok ? "ok" : "bad"); inp.disabled = true;
      document.getElementById("fr" + i).innerHTML = ok ? "" : '<span class="sm">Lösung: <b>' + esc(f[2][0]) + "</b></span>";
    });
    return { right: right, n: blanks.length };
  }
  function trForm() {
    var r = formScore(TR.P.form), tr = trS().s; tr[0] += r.right / r.n; tr[1] += 1; xp(r.right * 2); markSolved(); logAct("s");
    document.getElementById("trend").innerHTML = '<div class="fb ' + (r.right >= 3 ? "ok" : "bad") + '">' + r.right + " / " + r.n + ' richtig</div><button class="btn" onclick="App.train(\'s\',' + (TRT == null ? "null" : TRT) + ')">Nächste Aufgabe →</button>';
  }
  function exForm() { var r = formScore(EXAM.schreiben[EX.t].form); EX.right += r.right / r.n; EX.n += 1; toast(r.right + " / " + r.n + " richtig"); setTimeout(function () { EX.t++; teilPage(); }, 900); }
  // ----- smart correction (LanguageTool online, rules offline) -----
  function httpPost(url, body) {
    return new Promise(function (res) {
      if (M && M.httpPost) { var id = "p" + (++httpN); HTTP[id] = res; M.httpPost(id, url, body); setTimeout(function () { if (HTTP[id]) { delete HTTP[id]; res(null); } }, 25000); }
      else fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body }).then(function (r) { return r.ok ? r.text() : null; }).then(res, function () { res(null); });
    });
  }
  function smartCheck(text) {
    var t = String(text || "").trim();
    var offline = function () { var fx = autoFix(t); return { online: false, fixed: fx, matches: L.check(t, { words: 1 }, []).notes.filter(function (x) { return !x.ok && !/words/.test(x.m); }).map(function (x) { return { msg: x.m, bad: "", rep: "" }; }) }; };
    if (!t) return Promise.resolve(offline());
    return httpPost("https://api.languagetool.org/v2/check", "language=de-DE&text=" + encodeURIComponent(t)).then(function (body) {
      if (!body) return offline();
      try {
        var ms = (JSON.parse(body).matches || []).slice().sort(function (a, b) { return b.offset - a.offset; }), fx = t;
        ms.forEach(function (m) { if (m.replacements && m.replacements.length) fx = fx.slice(0, m.offset) + m.replacements[0].value + fx.slice(m.offset + m.length); });
        fx = autoFix(fx);
        return { online: true, fixed: fx, matches: ms.reverse().map(function (m) { return { msg: m.message, bad: t.substr(m.offset, m.length), rep: m.replacements && m.replacements[0] ? m.replacements[0].value : "" }; }) };
      } catch (e) { return offline(); }
    });
  }
  function smartHtml(orig, r) {
    return '<div class="card smart"><h3>' + gl("sparkles") + "Smarte Korrektur " + '<span class="tag" style="flex:none">' + (r.online ? "online · LanguageTool" : "offline · Regeln") + "</span></h3>" +
      (r.fixed === orig ? '<div class="fb ok">Keine Fehler gefunden 👍</div>' : '<div class="mut sm">Gelb = korrigiert</div><div class="entry">' + diffMark(orig, r.fixed) + "</div>") +
      (r.matches.length ? r.matches.slice(0, 8).map(function (m) { return '<div class="note sm"><span>' + (m.bad ? "<s>" + esc(m.bad) + "</s> → <b>" + esc(m.rep || "?") + "</b> · " : "") + esc(m.msg) + "</span></div>"; }).join("") : "") + "</div>";
  }
  // ----- Sprechen: exam simulation with Prüfer/in + Partner/in -----
  var SIM = null;
  function simHtml(P) {
    var att = ((S.spAtt || {})[solvedKey("sp") + TR.mi + "-" + TR.ti]) || 0;
    return '<div class="card simc"><div class="avs"><div class="av"><span class="avc t-n">' + gl("graduation-cap") + '</span><b>Prüfer/in</b><span class="st" id="stP">wartet</span></div><div class="av"><span class="avc t-sp">' + gl("user-round") + '</span><b>Du</b><span class="st" id="stU">wartet</span></div></div>' +
      '<div class="simd"><i class="fno">' + (TR.ti + 1) + "</i><span><b>" + esc(String(P.teil).replace(/\s*\(.*\)/, "")) + "</b> — " + esc(P.topicEn || P.info || "") + '</span></div><div id="simbox"><div class="mut sm" style="text-align:center;margin:10px 0">Der Prüfer liest die Aufgabe vor. Antworte auf jede Frage mit dem Mikrofon. Am Ende korrigiert die smarte Korrektur deine Sätze.</div>' +
      '<button class="btn or" onclick="App.simStart()">' + gl("play") + 'Prüfung starten</button><button class="btn alt">' + gl("clock") + "Frühere Versuche (" + att + ")</button></div></div>";
  }
  function simStart() { SIM = { i: 0, ans: [] }; simStep(); }
  function simSet(p, u) { var a = document.getElementById("stP"), b = document.getElementById("stU"); if (a) { a.textContent = p; a.className = "st" + (p !== "wartet" ? " on" : ""); } if (b) { b.textContent = u; b.className = "st" + (u !== "wartet" ? " on" : ""); } }
  function simStep() {
    var P = TR.P, pr = P.prompts;
    if (SIM.i >= pr.length) return simEnd();
    var line = (SIM.i === 0 ? P.topic + " " : "") + pr[SIM.i];
    simSet("spricht …", "wartet"); speak(line);
    clearTimeout(SIM.to); SIM.to = setTimeout(function () { simSet("wartet", "du bist dran"); }, 1600);
    document.getElementById("simbox").innerHTML = '<div class="simq"><span class="tile t-n sm">' + gl("graduation-cap") + "</span><b>„" + esc(pr[SIM.i]) + '“</b><button class="say" onclick="App.say(' + q(line) + ')">' + gl("volume-2") + '</button></div><div class="mut sm">Frage ' + (SIM.i + 1) + " / " + pr.length + "</div>" +
      SIM.ans.map(function (a) { return '<div class="note sm"><span>' + esc(a) + "</span></div>"; }).join("") +
      '<button class="btn or" onclick="App.simAnswer()">' + gl("mic") + 'Antworten</button><button class="btn alt" onclick="App.simSkip()">Überspringen</button>';
  }
  function simAnswer() { simSet("hört zu", "spricht …"); listen(TR.P.prompts[SIM.i], function (list) { SIM.ans.push(list[0] || ""); SIM.i++; simStep(); }); }
  function simSkip() { SIM.ans.push(""); SIM.i++; simStep(); }
  function simEnd() {
    clearTimeout(SIM.to); simSet("bewertet …", "fertig");
    var P = TR.P, full = SIM.ans.filter(Boolean).map(function (a) { a = a.trim(); return /[.!?]$/.test(a) ? a : a + "."; }).join(" "), n = L.words(full), low = L.norm(full);
    var answered = SIM.ans.filter(function (a) { return L.words(a) >= 2; }).length, conn = CONN.filter(function (c) { return new RegExp("(^|[^a-zäöüß])" + c + "([^a-zäöüß]|$)").test(low); });
    document.getElementById("simbox").innerHTML = '<div class="mut" style="text-align:center;margin:14px 0">' + gl("sparkles") + " Smarte Korrektur läuft …</div>";
    smartCheck(full).then(function (r) {
      var c1 = Math.round(40 * answered / Math.max(1, P.prompts.length)), c2 = Math.min(25, Math.round(n * 25 / Math.max(20, P.prompts.length * 8))), c3 = n ? Math.max(5, 25 - r.matches.length * 4) : 0, c4 = Math.min(10, conn.length * 3);
      var sc = Math.min(100, c1 + c2 + c3 + c4), tr = trS().sp; tr[0] += sc / 100; tr[1] += 1; xp(8); markSolved(); logAct("sp");
      S.spAtt = S.spAtt || {}; var key = solvedKey("sp") + TR.mi + "-" + TR.ti; S.spAtt[key] = (S.spAtt[key] || 0) + 1; save(); simSet("fertig", "fertig");
      document.getElementById("simbox").innerHTML = '<div class="zhero zrep"><div class="zring" style="--p:' + sc + '"><b>' + sc + '</b><span>von 100</span></div><div class="zinfo"><div class="zgoal">' + (sc >= 60 ? "Bestanden!" : "Noch üben") + '</div><div class="zlab">' + answered + "/" + P.prompts.length + " Fragen · " + n + " Wörter · " + r.matches.length + " Fehler</div></div></div>" +
        [["Inhalt", c1, 40], ["Umfang", c2, 25], ["Korrektheit", c3, 25], ["Verbindungen", c4, 10]].map(function (x) { return '<div class="note"><span style="flex:1"><b>' + x[0] + "</b>" + bar(x[1] * 100 / x[2]) + "</span><b>" + x[1] + "/" + x[2] + "</b></div>"; }).join("") +
        '<div class="card"><h3>Das habe ich gehört</h3><div class="entry">' + esc(full || "—") + "</div></div>" + smartHtml(full, r) +
        '<div class="card"><h3>' + gl("star") + "Musterantwort " + sayBtn(P.m) + '</h3><div class="entry">' + esc(P.m) + "</div>" + E(P.mEn) + "</div>" +
        '<button class="btn or" onclick="App.simStart()">' + gl("rotate-ccw") + 'Nochmal</button><button class="btn" onclick="App.train(\'sp\',' + (TRT == null ? "null" : TRT) + ')">Nächste Aufgabe →</button>';
    });
  }

  // ---------- Wort-Details sheet (Zertifly-style) ----------
  var PPX = null, SEIN = { gehen: 1, kommen: 1, fahren: 1, fliegen: 1, laufen: 1, rennen: 1, reisen: 1, bleiben: 1, sein: 1, werden: 1, sterben: 1, fallen: 1, steigen: 1, wachsen: 1, schwimmen: 1, ziehen: 1, passieren: 1, geschehen: 1, wandern: 1, springen: 1, folgen: 1, begegnen: 1, gelingen: 1, klettern: 1, landen: 1, joggen: 1, segeln: 1, reiten: 1, wachen: 1, schlafen: 0, erscheinen: 1, entstehen: 1, verschwinden: 1, umziehen: 1, aufstehen: 1, einschlafen: 1, aufwachen: 1, ankommen: 1, abfahren: 1, abfliegen: 1, umsteigen: 1, einsteigen: 1, aussteigen: 1, zurückkommen: 1, mitkommen: 1, vorbeikommen: 1, losfahren: 1, auswandern: 1, einziehen: 1, ausziehen: 1, hinfallen: 1, vergehen: 1, gelangen: 1, misslingen: 1 };
  function ppx() { if (PPX) return PPX; PPX = {}; (typeof VERBS_PP === "string" ? VERBS_PP : "").split(";").forEach(function (e) { var i = e.indexOf(":"); if (i > 0) PPX[e.slice(0, i)] = e.slice(i + 1).split(","); }); return PPX; }
  function verbInfo(inf) {
    var f = conj(inf); if (!f) return null;
    var sep = (f[0].split(" ")[1]) || "", base = sep && inf.indexOf(sep) === 0 ? inf.slice(sep.length) : inf, st = base.replace(/e?n$/, ""), tail = /[dt]$/.test(st) ? "et" : "t";
    var insep = /^(be|ge|er|ver|zer|ent|emp|miss)/.test(base) || /ieren$/.test(base), x = ppx()[inf] || ["", ""];
    var pa2 = x[0] || sep + (insep ? "" : "ge") + st + tail, prt = x[1] || st + (/[dt]$/.test(st) ? "ete" : "te");
    if (sep && prt.indexOf(" ") < 0) prt += " " + sep;
    var aux = SEIN[inf] != null ? (SEIN[inf] ? "sein" : "haben") : SEIN[base] ? "sein" : "haben";
    return { f: f, sep: sep, pa2: pa2, prt: prt, aux: aux };
  }
  function findWord(word) {
    var w = String(word).trim(); if (ALLW[w]) return ALLW[w]; var k = Object.keys(ALLW).filter(function (k) { return k === w || String(ALLW[k].w[0]).replace(/^(der|die|das|sich)\s+/i, "") === w.replace(/^(der|die|das|sich)\s+/i, ""); })[0];
    if (k) return ALLW[k];
    var hit = lookup(w); if (hit) return { w: [hit[0], hit[1], "", ""], day: hit[2] };
    return null;
  }
  function wordDetail(word, ti) {
    if (ti == null) ti = tpIdx(word);
    var tp = ti != null ? TOP1000[ti] : null, rec = findWord(word);
    if (tp && rec && String(rec.w[0]).toLowerCase() !== tp[0].toLowerCase()) rec = null;
    var w = rec ? rec.w : [word, tp ? tp[1] : "", "", ""], head = String(w[0]), art = (head.match(/^(der|die|das)\s/) || [])[1];
    var bare = head.replace(/^(der|die|das|sich)\s+/i, ""), vi = !art && /^[a-zäöüß]+en$/.test(bare) ? verbInfo(bare) : null;
    var type = tp && !art && !vi ? TPT[tp[2]] : art ? "Nomen" : vi ? (/^sich /.test(head) ? "Verb (reflexiv)" : "Verb") : /\s/.test(head) ? "Ausdruck" : /^[a-zäöüß]+$/.test(head) ? "Adjektiv / Adverb" : "Wort";
    var D = rec ? DAYS[rec.day] : null, lv = D ? String(D.lv).replace(/\s*↺/, "").replace("Exam", "A2") : lvl();
    var row = function (l, v) { return '<div class="wdr"><span>' + l + "</span><b>" + v + "</b></div>"; };
    var h = '<div class="shead"><h3 class="wdt">' + esc(head) + ' <button class="wspk" onclick="App.say(' + q(head) + ')">' + gl("volume-2") + '</button></h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + "</button></div>" +
      '<div class="wdc"><h4>' + gl("languages") + 'Übersetzung</h4><div class="wdr"><span>Englisch</span><b class="wdv">' + esc(w[1] || "–") + "</b></div></div>" +
      '<div class="wdc"><h4>' + gl("info") + "Basisinfo</h4>" + row("Wortart", type) + row("Level", '<span class="lvb">' + esc(lv) + "</span>") + (tp ? row("Häufigkeit", '<span class="lvb" style="background:#023a8c;color:#fff">Top ' + (ti + 1) + "</span> von 1000") : "") + (D ? row("Thema", esc(D.t) + ' <span class="mut sm">· Tag ' + (rec.day + 1) + "</span>") : "") + "</div>";
    if (art) h += '<div class="wdc"><h4>' + gl("list") + "Nomen</h4>" + row("Artikel", '<span class="art-' + art + '">' + art + "</span>") + row("Genus", { der: "maskulin", die: "feminin", das: "neutrum" }[art]) + row("Akkusativ", (art === "der" ? "den" : art) + " " + esc(bare)) + row("Dativ", ({ der: "dem", die: "der", das: "dem" })[art] + " " + esc(bare)) + "</div>";
    if (vi) h += '<div class="wdc"><h4>' + gl("list") + "Verbkonjugation</h4>" + row("Trennbar", vi.sep ? "Ja (" + esc(vi.sep) + "-)" : "Nein") + row("Partizip Perfekt", esc(vi.pa2)) + row("Hilfsverb", vi.aux) + row("Präteritum (er)", esc(vi.prt)) + row("Perfekt (er)", (vi.aux === "sein" ? "ist " : "hat ") + esc(vi.pa2)) +
      '<div class="wdtab">' + ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"].map(function (p, i) { return "<span>" + p + "</span><b>" + esc(vi.f[i]) + "</b>"; }).join("") + "</div></div>";
    if (w[2]) h += '<div class="wdc"><h4>' + gl("message-circle") + 'Beispiel</h4><div class="wdr"><b style="font-weight:500">' + esc(w[2]) + "</b>" + sayBtn(w[2]) + "</div>" + (w[3] ? '<div class="mut">' + esc(w[3]) + "</div>" : "") + "</div>";
    h += '<button class="btn alt" onclick="App.noteFromWord(' + q(head) + "," + q(w[1] || "") + ')">' + gl("notebook-pen") + "Zu meinen Notizen</button>";
    h += '<button class="btn alt" onclick="App.closeModal();App.go(\'beispiele\');App.exGo(' + q(vi ? bare : bare) + ')">' + gl("search") + '5 weitere Beispiele</button><button class="btn gray" onclick="App.closeModal()">Schließen</button>';
    openModal(h);
  }

  // ---------- Top 1000 Wörter ----------
  var TPB = 0, TPF = "all", TPQ = "", TPX = null;
  var TPT = { v: "Verb", n: "Nomen", a: "Adjektiv / Adverb", p: "Pronomen", r: "Präposition", k: "Konjunktion", x: "Wort / Ausdruck" };
  function tpIdx(de) {
    if (!TPX) { TPX = {}; TOP1000.forEach(function (t, i) { var k = t[0].toLowerCase(); if (TPX[k] == null) TPX[k] = i; }); }
    var k = String(de).toLowerCase(); return TPX[k] != null ? TPX[k] : null;
  }
  function tpKnown() { S.tk = S.tk || {}; return S.tk; }
  function top() {
    sub = null; tab = "top"; tabs();
    var kn = tpKnown(), n = Object.keys(kn).length, pc = Math.round(n * 100 / TOP1000.length);
    var h = '<div class="nhead"><h2>' + gl("list-ordered") + "Top 1000 Wörter</h2></div>" +
      '<div class="tphero"><div class="zring" style="--p:' + pc + '"><b>' + n + '</b><span>von 1000</span></div><div><div class="zlab">Die wichtigsten Wörter</div><div class="mut">Tippe ✓, wenn du ein Wort kannst. Tippe auf ein Wort für alle Details.</div></div></div>' +
      '<input class="t nsearch" id="tpq" placeholder="Wort suchen (Deutsch oder Englisch) …" value="' + esc(TPQ) + '" oninput="App.tpFind(this.value)">' +
      '<div class="nchips tpblocks">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (b) {
        var k = 0; for (var i = b * 100; i < b * 100 + 100; i++) if (kn[i]) k++;
        return '<button class="nchip' + (TPB === b ? " on" : "") + (k === 100 ? " full" : "") + '" onclick="App.tpBlock(' + b + ')">' + (b * 100 + 1) + "–" + (b * 100 + 100) + ' <small>' + k + "</small></button>"; }).join("") + "</div>" +
      '<div class="nchips nfil">' + [["all", "Alle"], ["v", "Verben"], ["n", "Nomen"], ["a", "Adjektive"], ["o", "Andere"], ["new", "Noch nicht gelernt"]].map(function (f) {
        return '<button class="nchip' + (TPF === f[0] ? " on" : "") + '" onclick="App.tpFilter(\'' + f[0] + '\')">' + f[1] + "</button>"; }).join("") + "</div>" +
      '<div class="row"><button class="btn" onclick="App.tpCards()">' + gl("layers") + 'Karten lernen</button><button class="btn alt" onclick="App.tpQuiz()">' + gl("brain") + "Quiz</button></div>" +
      '<div id="tplist">' + tpList() + "</div>";
    set(h);
  }
  function tpRows() {
    var kn = tpKnown(), qq = TPQ.trim().toLowerCase(), out = [];
    TOP1000.forEach(function (t, i) {
      if (qq) { if ((t[0] + " " + t[1]).toLowerCase().indexOf(qq) < 0) return; }
      else if (Math.floor(i / 100) !== TPB) return;
      if (TPF === "new" ? kn[i] : TPF === "o" ? /[vna]/.test(t[2]) : TPF !== "all" && t[2] !== TPF) return;
      out.push(i);
    });
    return out;
  }
  function tpList() {
    var kn = tpKnown(), r = tpRows();
    if (!r.length) return '<p class="mut" style="text-align:center;padding:24px">Nichts gefunden.</p>';
    return r.map(function (i) {
      var t = TOP1000[i], art = (t[0].match(/^(der|die|das) /) || [])[1];
      var de = art ? '<span class="art-' + art + '">' + art + "</span> " + esc(t[0].slice(art.length + 1)) : esc(t[0]);
      return '<div class="tprow' + (kn[i] ? " kn" : "") + '"><span class="tpn">' + (i + 1) + '</span><button class="tpw" onclick="App.tpOpen(' + i + ')"><b>' + de + "</b><span>" + esc(t[1]) + "</span></button>" +
        '<button class="tpb" onclick="App.say(' + q(t[0]) + ')" aria-label="Vorlesen">' + gl("volume-2") + '</button><button class="tpb tpk" onclick="App.tpToggle(' + i + ')" aria-label="Kann ich">' + gl("check") + "</button></div>";
    }).join("");
  }
  function tpRedraw() { var e = document.getElementById("tplist"); if (e) e.innerHTML = tpList(); }
  function tpFind(v) { TPQ = v; tpRedraw(); }
  function tpBlock(b) { TPB = b; TPQ = ""; top(); }
  function tpFilter(f) { TPF = f; top(); }
  function tpToggle(i) { var kn = tpKnown(); if (kn[i]) delete kn[i]; else { kn[i] = 1; xp(1); } save(); var y = window.scrollY, v = V().scrollTop; top(); V().scrollTop = v; window.scrollTo(0, y); }
  function tpOpen(i) { wordDetail(TOP1000[i][0], i); }
  var TC = null;
  function tpCards() {
    var kn = tpKnown(), pool = tpRows().filter(function (i) { return !kn[i]; });
    if (!pool.length) { toast("Alle Wörter hier kannst du schon ✓"); return; }
    TC = shuffle(pool).slice(0, 20); TC.i = 0; TC.ok = 0; tpCard();
  }
  function tpCard() {
    var i = TC[TC.i];
    if (i == null) { closeModal(); toast("Fertig: " + TC.ok + " von " + TC.length + " gekonnt ✓"); top(); return; }
    var t = TOP1000[i];
    openModal('<div class="shead"><h3>' + gl("layers") + "Karte " + (TC.i + 1) + "/" + TC.length + '</h3><button class="ib2" onclick="App.closeModal();App.go(\'top\')">' + gl("x") + "</button></div>" +
      '<div class="tpcard"><div class="mut sm">#' + (i + 1) + " · " + TPT[t[2]] + '</div><div class="tpde">' + esc(t[0]) + ' <button class="wspk" onclick="App.say(' + q(t[0]) + ')">' + gl("volume-2") + '</button></div><div id="tpen" class="tpen hid">' + esc(t[1]) + "</div></div>" +
      '<div id="tpans"><button class="btn" onclick="App.tpFlip()">Bedeutung zeigen</button></div>');
    speak(t[0]);
  }
  function tpFlip() {
    document.getElementById("tpen").classList.remove("hid");
    document.getElementById("tpans").innerHTML = '<div class="row"><button class="btn alt" onclick="App.tpGrade(0)">Noch nicht</button><button class="btn" onclick="App.tpGrade(1)">' + gl("check") + "Kann ich</button></div>";
  }
  function tpGrade(ok) { if (ok) { tpKnown()[TC[TC.i]] = 1; TC.ok++; xp(1); save(); } TC.i++; tpCard(); }
  var TQ = null;
  function tpQuiz() {
    var pool = tpRows(); if (pool.length < 4) pool = Array.apply(null, Array(100)).map(function (_, k) { return TPB * 100 + k; });
    TQ = shuffle(pool).slice(0, 10); TQ.i = 0; TQ.ok = 0; tpQ();
  }
  function tpQ() {
    var i = TQ[TQ.i];
    if (i == null) { closeModal(); xp(TQ.ok); toast("Quiz: " + TQ.ok + "/" + TQ.length + " richtig ✓ +" + TQ.ok + " XP"); return; }
    var t = TOP1000[i], others = shuffle(TOP1000.map(function (_, k) { return k; }).filter(function (k) { return k !== i && TOP1000[k][2] === t[2] && TOP1000[k][1] !== t[1]; })).slice(0, 3);
    var opts = shuffle([i].concat(others)); TQ.opts = opts;
    openModal('<div class="shead"><h3>' + gl("brain") + "Quiz " + (TQ.i + 1) + "/" + TQ.length + '</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div><div class="tpcard"><div class="mut sm">Was bedeutet …</div><div class="tpde">' + esc(t[0]) + "</div></div>" +
      opts.map(function (k, j) { return '<button class="mqo" id="tqo' + j + '" onclick="App.tpPick(' + j + ')">' + esc(TOP1000[k][1]) + "</button>"; }).join("") + '<div id="tqn"></div>');
  }
  function tpPick(j) {
    var i = TQ[TQ.i], right = TQ.opts.indexOf(i);
    [].forEach.call(document.querySelectorAll("#mbox .mqo"), function (b) { b.disabled = true; });
    document.getElementById("tqo" + right).classList.add("ok");
    if (j === right) TQ.ok++; else document.getElementById("tqo" + j).classList.add("bad");
    speak(TOP1000[i][0]);
    document.getElementById("tqn").innerHTML = '<button class="btn" onclick="App.tpNext()">Weiter</button>';
  }
  function tpNext() { TQ.i++; tpQ(); }

  // ---------- 📸 words & sentences from a photo → Meine Notizen ----------
  var PH = null, ARTX = null;
  function notePhoto() {
    openModal('<div class="shead"><h3>' + gl("camera") + 'Wörter aus Foto</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div>' +
      '<p class="mut">Fotografiere einen Text (Buch, Schild, Brief …). Die App liest ihn, du wählst Sätze oder Wörter, sie kommen in deine Notizen.</p>' +
      '<button class="btn" onclick="App.phGo(\'camera\')">' + gl("camera") + 'Foto aufnehmen</button><button class="btn alt" onclick="App.phGo(\'gallery\')">' + gl("image") + "Aus Galerie</button>");
  }
  function phGo(src) {
    if (!(M && M.photoText)) { toast("📸 Nur in der App verfügbar"); return; }
    openModal('<div class="shead"><h3>' + gl("camera") + 'Wörter aus Foto</h3></div><p class="mut" style="text-align:center;padding:20px">Lese den Text …</p>');
    M.photoText(src);
  }
  function artOf(w) {
    if (!ARTX) {
      ARTX = {};
      TOP1000.forEach(function (t) { var m = t[0].match(/^(der|die|das) (.+)$/); if (m) ARTX[m[2].toLowerCase()] = m[1]; });
      Object.keys(ALLW).forEach(function (k) { var m = String(ALLW[k].w[0]).match(/^(der|die|das) (\S+)$/); if (m && !ARTX[m[2].toLowerCase()]) ARTX[m[2].toLowerCase()] = m[1]; });
    }
    return ARTX[w.toLowerCase()] || "";
  }
  // ---- 📖 word check for photo text: known German words + OCR-error fixes ----
  var LEX = null;
  function lex() {
    if (LEX) return LEX;
    var map = {}, byLen = {};
    var add = function (w, n) {
      if (!w || w.length < 2 || /\d/.test(w)) return; var k = w.toLowerCase(), e = map[k];
      if (!e) { e = map[k] = { w: w, c: 0 }; (byLen[k.length] = byLen[k.length] || []).push(k); }
      e.c += n || 1; if (/^[A-ZÄÖÜ]/.test(w) && !/^[A-ZÄÖÜ]/.test(e.w) && e.c < 3) e.w = w;   // nouns keep their capital
    };
    var feed = function (txt, n) { String(txt).replace(/[A-Za-zÄÖÜäöüß]+/g, function (w) { add(w, n); return w; }); };
    try { feed(JSON.stringify(DAYS), 3); } catch (e) { }
    try { feed(JSON.stringify(MOCK_LIST)); } catch (e) { }
    try { TOP1000.forEach(function (t) { feed(t[0], 5); }); } catch (e) { }
    try { feed(JSON.stringify(PODCAST)); feed(JSON.stringify(REDEMITTEL)); feed(JSON.stringify(GUIDE)); } catch (e) { }
    try { feed(VERBS_DE.replace(/[:,;]/g, " ")); feed(VERBS_PP.replace(/[:,;]/g, " ")); } catch (e) { }
    try { Object.keys(ALLW).forEach(function (k) { feed(ALLW[k].w[0], 3); feed(ALLW[k].w[2]); }); } catch (e) { }
    return (LEX = { map: map, byLen: byLen });
  }
  function known(w) { return !!lex().map[String(w).toLowerCase()]; }
  function dist(a, b, max) {            // Damerau-Levenshtein, OCR look-alikes cost less
    var la = a.length, lb = b.length; if (Math.abs(la - lb) > max) return 99;
    var cheap = { "ä": "a", "ö": "o", "ü": "u", "a": "ä", "o": "ö", "u": "ü", "l": "i", "i": "l", "c": "e", "e": "c", "ß": "b", "b": "ß", "n": "m", "m": "n" };
    var d = []; for (var i = 0; i <= la; i++) { d[i] = [i]; } for (var j = 0; j <= lb; j++) d[0][j] = j;
    for (i = 1; i <= la; i++) { var rowMin = 99; for (j = 1; j <= lb; j++) {
      var ca = a[i - 1], cb = b[j - 1], sub = ca === cb ? 0 : cheap[ca] === cb ? 0.5 : 1;
      var v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + sub);
      if (i > 1 && j > 1 && ca === b[j - 2] && a[i - 2] === cb) v = Math.min(v, d[i - 2][j - 2] + 1);
      d[i][j] = v; if (v < rowMin) rowMin = v; } if (rowMin > max) return 99; }
    return d[la][lb];
  }
  /** Known spelling for a misread word ("Terrnin" → "Termin"), or null */
  function suggestWord(w) {
    var k = String(w).toLowerCase(); if (k.length < 4 || known(k)) return null;
    var L0 = lex(), tries = [k.replace(/rn/g, "m"), k.replace(/ii/g, "ü"), k.replace(/0/g, "o"), k.replace(/1/g, "l"), k.replace(/cl/g, "d"), k.replace(/vv/g, "w")];
    for (var t = 0; t < tries.length; t++) if (tries[t] !== k && L0.map[tries[t]]) return keepCase(w, L0.map[tries[t]].w);
    var max = k.length <= 5 ? 1 : 2, best = null, bd = 99, bc = 0;
    for (var len = k.length - max; len <= k.length + max; len++) (L0.byLen[len] || []).forEach(function (c) {
      if (c[0] !== k[0] && c[1] !== k[1]) return;
      var dd = dist(k, c, max); if (dd > max) return;
      var cc = L0.map[c].c; if (dd < bd || (dd === bd && cc > bc)) { bd = dd; best = c; bc = cc; }
    });
    return best ? keepCase(w, L0.map[best].w) : null;
  }
  function keepCase(orig, fix) { return fix; }   // dictionary casing: nouns capital, others small
  /** Sentence with misread words replaced (only words with a confident fix) */
  function fixSentence(s) {
    return String(s).replace(/[A-Za-zÄÖÜäöüß]{4,}/g, function (w, at, all) {
      var f = suggestWord(w); if (!f) return w;
      var start = !all.slice(0, at).trim() || /[.!?…]\s*$/.test(all.slice(0, at));
      return start ? f[0].toUpperCase() + f.slice(1) : f;
    });
  }
  function phSplit(o) {
    var lines = (o.lines && o.lines.length ? o.lines : String(o.text || "").split(/\n/)).map(function (l) { return l.replace(/\s+/g, " ").trim(); }).filter(function (l) { return l.length > 1; });
    // join hyphenated breaks, then split into sentences
    var flat = lines.join("\n").replace(/-\n(?=[a-zäöüß])/g, "").replace(/\n/g, " ");
    var sents = flat.split(/(?<=[.!?…])\s+(?=[A-ZÄÖÜ„"])/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 2; });
    var seen = {}, words = [];
    flat.split(/[^A-Za-zÄÖÜäöüß-]+/).forEach(function (w) {
      w = w.replace(/^-+|-+$/g, ""); var k = w.toLowerCase();
      if (w.length < 3 || seen[k] || STOPW[k]) return;
      var fx = suggestWord(w), base = fx || w; if (fx && seen[fx.toLowerCase()]) return; seen[k] = 1; if (fx) seen[fx.toLowerCase()] = 1;
      var a = /^[A-ZÄÖÜ]/.test(base) ? artOf(base) : "";
      words.push({ read: w, t: a ? a + " " + base : base, fix: !!fx, unk: !fx && !known(w) && w.length > 3 });
    });
    return { sents: sents.length ? sents : lines, words: words.slice(0, 80) };
  }
  var STOPW = {}; "und oder aber der die das den dem des ein eine einen einem einer eines ist sind war mit von zu zum zur auf für bei aus nach vor über unter sich nicht auch noch nur wie was wer wir ihr sie ich du er es man dass wenn als bis ins im am an in so da hat haben wird werden kann sehr mehr dann denn doch schon hier dort".split(" ").forEach(function (w) { STOPW[w] = 1; });
  window.__onPhotoText = function (json) {
    var o = {}; try { o = JSON.parse(json); } catch (e) { }
    if (!o.ok) { if (o.cancel) closeModal(); else openModal('<div class="shead"><h3>📸</h3></div><p>Text konnte nicht gelesen werden. Näher, scharf und hell fotografieren.</p><button class="btn gray" onclick="App.closeModal()">Schließen</button>'); return; }
    var sp = phSplit(o);
    if (!sp.sents.length && !sp.words.length) { openModal('<div class="shead"><h3>📸</h3></div><p>Kein Text gefunden.</p><button class="btn gray" onclick="App.closeModal()">Schließen</button>'); return; }
    PH = { mode: "satz", sents: sp.sents.map(function (s) { var f = fixSentence(s); return { t: s, on: false, sug: f !== s ? f : "" }; }),
      words: sp.words.map(function (w) { return { t: w.t, read: w.read, fix: w.fix, unk: w.unk, on: false }; }) };
    phRender(); phOnline();
  };
  function phRender() {
    var list = PH.mode === "satz" ? PH.sents : PH.words, n = PH.sents.filter(function (x) { return x.on; }).length + PH.words.filter(function (x) { return x.on; }).length;
    var h = '<div class="shead"><h3>' + gl("camera") + 'Aus dem Foto</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + "</button></div>" +
      '<div class="nchips" style="margin-bottom:10px"><button class="nchip' + (PH.mode === "satz" ? " on" : "") + '" onclick="App.phMode(\'satz\')">Sätze · ' + PH.sents.length + '</button><button class="nchip' + (PH.mode === "wort" ? " on" : "") + '" onclick="App.phMode(\'wort\')">Wörter · ' + PH.words.length + "</button></div>" +
      '<p class="mut sm">Antippen zum Auswählen · Text bearbeiten · ✨ = Korrektur-Vorschlag für falsch gelesene Wörter.</p>';
    if (PH.mode === "satz") h += list.map(function (x, i) {
      return '<div class="phrow' + (x.on ? " on" : "") + '"><button class="phck" onclick="App.phToggle(' + i + ')">' + (x.on ? gl("check") : "") + '</button><div class="phbody"><textarea class="phtx" rows="2" oninput="App.phEdit(' + i + ',this.value)">' + esc(x.t) + "</textarea>" +
        (x.sug && x.sug !== x.t ? '<div class="phsug">✨ <span>' + esc(x.sug) + '</span><button onclick="App.phUse(' + i + ')">Übernehmen</button></div>' : "") + "</div></div>";
    }).join("");
    else h += list.map(function (x, i) {
      return '<div class="phrow phw' + (x.on ? " on" : "") + '"><button class="phck" onclick="App.phToggle(' + i + ')">' + (x.on ? gl("check") : "") + '</button><div class="phbody"><input class="phtx phin" value="' + esc(x.t) + '" oninput="App.phEditW(' + i + ',this.value)">' +
        (x.fix ? '<div class="phsug ok">✨ korrigiert · gelesen: <s>' + esc(x.read) + '</s><button onclick="App.phOrig(' + i + ')">Original</button></div>' : x.unk ? '<div class="phsug warn">❓ unbekanntes Wort — bitte prüfen</div>' : "") + "</div></div>";
    }).join("");
    h += '<label class="nlab">Thema</label><input class="t" id="phtag" value="' + esc(PH.tag || "Foto") + '" oninput="App.phTag(this.value)">' +
      '<button class="btn" ' + (n ? "" : "disabled") + ' onclick="App.phSave()">' + gl("save") + (n ? n + " in Notizen speichern" : "Auswählen …") + "</button>";
    openModal(h);
  }
  function phMode(m) { PH.mode = m; phRender(); }
  function phToggle(i) { var x = (PH.mode === "satz" ? PH.sents : PH.words)[i]; x.on = !x.on; phRender(); }
  function phEdit(i, v) { PH.sents[i].t = v; }
  function phEditW(i, v) { var x = PH.words[i]; x.t = v; x.fix = false; x.unk = false; }
  function phUse(i) { var x = PH.sents[i]; x.t = x.sug; x.sug = ""; x.on = true; phRender(); }
  function phOrig(i) { var x = PH.words[i]; var a = /^[A-ZÄÖÜ]/.test(x.read) ? artOf(x.read) : ""; x.t = a ? a + " " + x.read : x.read; x.fix = false; x.unk = !known(x.read); phRender(); }
  /** online grammar + spelling check (LanguageTool) for the sentences, in the background */
  function phOnline() {
    var P = PH; P.sents.slice(0, 12).forEach(function (x) {
      if (x.t.split(" ").length < 3) return;
      smartCheck(x.sug || x.t).then(function (r) {
        if (PH !== P || !r || !r.online || !r.fixed) return;
        if (r.fixed.trim() !== x.t.trim() && r.fixed.trim() !== (x.sug || "").trim()) { x.sug = r.fixed.trim(); if (PH.mode === "satz") phRender(); }
      });
    });
  }
  function phTag(v) { PH.tag = v; }
  function phSave() {
    S.notes = S.notes || []; var tag = (PH.tag || "Foto").replace(/^#/, "").trim(), id = Date.now(), n = 0, have = {};
    S.notes.forEach(function (x) { have[x.de.toLowerCase()] = 1; });
    PH.sents.concat(PH.words).forEach(function (x) {
      var de = String(x.t).trim(); if (!x.on || !de || have[de.toLowerCase()]) return; have[de.toLowerCase()] = 1;
      S.notes.push({ id: id + n++, t: /\s\S+\s/.test(de) || /[.!?]$/.test(de) ? "satz" : "wort", de: de, en: "", tag: tag, d: T, pin: false });
    });
    xp(Math.min(20, n * 2)); save(); closeModal(); PH = null;
    toast(n ? "📸 " + n + " gespeichert ✓ Übersetzung kommt gleich" : "Schon in deinen Notizen");
    NF = "all"; go("notizen");
    noteFillEn().then(function () { if (tab === "notizen") notes(); });
  }
  // ---------- Notizen (own notes & sentences) ----------
  // New words from "Meine Karten" go into Notizen once each: S.nseed remembers them, so a deleted word stays deleted.
  // Ids below the oldest note keep his own notes on top of the list.
  // Automatic: every noun/verb card the app does not teach elsewhere, plus KARTEN_NEU (words inside the sentences)
  function kNewWords() {
    var bare = function (w) { return w.toLowerCase().replace(/^(der|die|das) /, "").trim(); }, seen = {}, out = KARTEN_NEU.slice();
    Object.keys(ALLW).forEach(function (w) { seen[bare(w)] = 1; }); TOP1000.forEach(function (w) { seen[bare(w[0])] = 1; }); KARTEN_NEU.forEach(function (w) { seen[bare(w[0])] = 1; });
    KARTEN.forEach(function (D) { D.c.forEach(function (c) {
      var w = c[0] === "g" ? [c[2] + " " + c[1], c[3]] : c[0] === "v" ? [c[1], c[2]] : null;
      if (w && !seen[bare(w[0])]) { seen[bare(w[0])] = 1; out.push(w); }
    }); });
    return out;
  }
  function noteSeed() {
    S.notes = S.notes || []; S.nseed = S.nseed || {};
    var have = {}, id = Date.now(), n = 0; S.notes.forEach(function (x) { have[String(x.de).trim().toLowerCase()] = 1; id = Math.min(id, x.id); });
    kNewWords().forEach(function (w) {
      if (S.nseed[w[0]]) return; S.nseed[w[0]] = 1;
      if (have[w[0].toLowerCase()]) return;
      var x = { id: id - ++n, t: "wort", de: w[0], en: w[1], tag: "Karten", d: T, pin: false }; if (w[2]) x.enAuto = w[2];   // no English yet → noteFillEn translates it
      S.notes.push(x);
    });
    if (n) save(); return n;
  }
  var NF = "all", NQ = "";
  var NTYPES = { satz: ["Satz", "message-square-quote"], wort: ["Wort", "book-a"], notiz: ["Notiz", "sticky-note"] };
  function notes() {
    sub = null; tab = "notizen"; tabs(); S.notes = S.notes || [];
    var h = '<div class="nhead"><h2>' + gl("notebook-pen") + 'Meine Notizen</h2><span class="nbtns"><button class="btn alt nadd" onclick="App.notePhoto()" aria-label="Foto">' + gl("camera") + 'Foto</button><button class="btn nadd" onclick="App.noteEdit()">' + gl("plus") + "Neu</button></span></div>" +
       (S.notes.some(function (x) { return x.t !== "notiz"; }) ? '<button class="btn nqbtn" onclick="App.noteQuiz()">' + gl("zap") + "Schnell-Quiz mit meinen Wörtern</button>" : "") + '<input class="t nsearch" id="nq" placeholder="Suchen …" value="' + esc(NQ) + '" oninput="App.noteFind(this.value)">' +
      '<div class="nchips nfil">' + [["all", "Alle"], ["satz", "Sätze"], ["wort", "Wörter"], ["notiz", "Notizen"], ["pin", "★ Wichtig"]].map(function (f) {
        var n = f[0] === "all" ? S.notes.length : S.notes.filter(function (x) { return f[0] === "pin" ? x.pin : x.t === f[0]; }).length;
        return '<button class="nchip' + (NF === f[0] ? " on" : "") + '" onclick="App.noteFilter(\'' + f[0] + '\')">' + f[1] + " · " + n + "</button>"; }).join("") + "</div>" +
      '<div id="nlist">' + noteList() + "</div>";
    if (S.notes.some(function (x) { return !enOf(x) && x.enTry !== T; }) && !NFILL) setTimeout(function () {
      noteFillEn().then(function (n) { var e = document.getElementById("nlist"); if (n && tab === "notizen" && e) e.innerHTML = noteList(); });
      var e = document.getElementById("nlist"); if (e) e.innerHTML = noteList();
    }, 0);
    if (S.notes.length) h += '<div class="row nfoot"><button class="btn alt" onclick="App.noteExport()">' + gl("copy") + 'Alles kopieren</button><button class="btn alt" onclick="App.noteQuiz()">' + gl("zap") + "Quiz</button></div>";
    set(h);
  }
  function noteList() {
    var qq = NQ.toLowerCase(), L2 = S.notes.filter(function (x) {
      return (NF === "all" || (NF === "pin" ? x.pin : x.t === NF)) && (!qq || (x.de + " " + x.en + " " + (x.tag || "")).toLowerCase().indexOf(qq) >= 0);
    }).sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.id - a.id; });
    if (!S.notes.length) return '<div class="nempty">' + gl("notebook-pen") + "<h3>Noch keine Notizen</h3><p class=\"mut\">Speichere hier eigene Sätze, neue Wörter und Notizen aus dem Kurs.</p><button class=\"btn\" onclick=\"App.noteEdit()\">Erste Notiz schreiben</button><button class=\"btn alt\" onclick=\"App.notePhoto()\">📸 Wörter aus Foto</button></div>";
    if (!L2.length) return '<p class="mut" style="text-align:center;padding:24px">Nichts gefunden.</p>';
    return L2.map(function (x) {
      var ty = NTYPES[x.t] || NTYPES.notiz;
      return '<div class="ncard' + (x.pin ? " npin" : "") + '"><div class="ntop"><span class="ntype">' + gl(ty[1]) + ty[0] + "</span>" + (x.tag ? '<span class="ntag">#' + esc(x.tag) + "</span>" : "") + '<span class="mut sm" style="margin-left:auto">' + esc(String(x.d).split("-").reverse().join(".")) + "</span></div>" +
        '<div class="nde">' + esc(x.de).replace(/\n/g, "<br>") + "</div>" + (x.en ? '<div class="nen">' + esc(x.en).replace(/\n/g, "<br>") + "</div>" : "") + (!isEn(x.en) ? (enOf(x) ? '<div class="nen nenen">🇬🇧 ' + esc(enOf(x)) + "</div>" : NFILL && x.enTry !== T ? '<div class="nen nenen mut">🇬🇧 Übersetze …</div>' : "") : "") +
        '<div class="nact"><button onclick="App.say(' + q(x.de) + ')" aria-label="Vorlesen">' + gl("volume-2") + '</button><button onclick="App.notePin(' + x.id + ')" aria-label="Wichtig" class="' + (x.pin ? "on" : "") + '">' + gl("star") + '</button>' +
        (x.t !== "notiz" ? '<button onclick="App.noteCheck(' + x.id + ')" aria-label="Prüfen">' + gl("spell-check") + "</button>" : "") +
        '<button onclick="App.noteEdit(' + x.id + ')" aria-label="Bearbeiten">' + gl("pencil") + '</button><button onclick="App.noteDel(' + x.id + ')" aria-label="Löschen">' + gl("trash-2") + "</button></div></div>";
    }).join("");
  }
  function noteFind(v) { NQ = v; var e = document.getElementById("nlist"); if (e) e.innerHTML = noteList(); }
  function noteFilter(f) { NF = f; notes(); }
  function noteById(id) { return (S.notes || []).filter(function (x) { return x.id === id; })[0]; }
  var NT = "satz";
  function noteEdit(id, pre) {
    var x = id ? noteById(id) : null; NT = x ? x.t : (pre && pre.t) || "satz";
    var v = x || pre || {};
    openModal('<div class="shead"><h3>' + gl(x ? "pencil" : "plus") + (x ? "Notiz bearbeiten" : "Neue Notiz") + '</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + "</button></div>" +
      '<div class="nchips" id="ntypes">' + Object.keys(NTYPES).map(function (k) { return '<button class="nchip' + (NT === k ? " on" : "") + '" data-t="' + k + '" onclick="App.noteType(\'' + k + '\')">' + NTYPES[k][0] + "</button>"; }).join("") + "</div>" +
      '<label class="nlab">Deutsch</label><textarea id="nde" class="nta" placeholder="z. B. Ich würde gern einen Termin vereinbaren.">' + esc(v.de || "") + "</textarea>" +
      '<label class="nlab">Englisch (für das Quiz) <button type="button" class="lnk an" onclick="App.noteAutoEn()">' + gl("languages") + 'Automatisch</button></label><textarea id="nen" class="nta sm2" placeholder="English meaning">' + esc(v.en || "") + "</textarea>" +
      '<label class="nlab">Thema (optional)</label><input class="t" id="ntag" placeholder="z. B. Arbeit, Arzt, Prüfung" value="' + esc(v.tag || "") + '">' +
      '<button class="btn" onclick="App.noteSave(' + (x ? x.id : 0) + ')">' + gl("save") + 'Speichern</button><button class="btn gray" onclick="App.closeModal()">Abbrechen</button>');
    setTimeout(function () { var e = document.getElementById("nde"); if (e && !v.de) e.focus(); }, 80);
  }
  function noteType(k) { NT = k; [].forEach.call(document.querySelectorAll("#ntypes .nchip"), function (b) { b.classList.toggle("on", b.dataset.t === k); }); }
  function noteSave(id) {
    var de = document.getElementById("nde").value.trim(), en = document.getElementById("nen").value.trim(), tag = document.getElementById("ntag").value.trim().replace(/^#/, "");
    if (!de) { toast("Bitte zuerst etwas auf Deutsch schreiben."); return; }
    S.notes = S.notes || [];
    var x = id ? noteById(id) : null;
    if (x) { x.de = de; x.en = en; x.tag = tag; x.t = NT; }
    else { S.notes.push({ id: Date.now(), t: NT, de: de, en: en, tag: tag, d: T, pin: false }); xp(2); }
    var it = x || S.notes[S.notes.length - 1]; delete it.enAuto; delete it.enTry;
    save(); closeModal(); toast(x ? "Gespeichert ✓" : "Notiz gespeichert ✓ +2 XP");
    if (!enOf(it)) trEn(it.de).then(function (t) { if (t) { it.enAuto = t; save(); if (tab === "notizen") notes(); } });
    if (tab === "notizen") notes();
  }
  function notePin(id) { var x = noteById(id); if (!x) return; x.pin = !x.pin; save(); notes(); }
  function noteDel(id) {
    var x = noteById(id); if (!x) return;
    openModal('<div class="shead"><h3>' + gl("trash-2") + 'Löschen?</h3></div><p>„' + esc(x.de.slice(0, 80)) + (x.de.length > 80 ? "…" : "") + '“ wird gelöscht.</p><button class="btn red" onclick="App.noteDelOk(' + id + ')">Löschen</button><button class="btn gray" onclick="App.closeModal()">Abbrechen</button>');
  }
  function noteDelOk(id) { S.notes = S.notes.filter(function (x) { return x.id !== id; }); save(); closeModal(); notes(); toast("Gelöscht"); }
  function noteCheck(id) {
    var x = noteById(id); if (!x) return;
    openModal('<div class="shead"><h3>' + gl("spell-check") + 'Smarte Korrektur</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div><p class="mut">Prüfe …</p>');
    smartCheck(x.de).then(function (r) {
      var fixed = r.fixed && r.fixed !== x.de;
      openModal('<div class="shead"><h3>' + gl("spell-check") + 'Smarte Korrektur</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + "</button></div>" + smartHtml(x.de, r) +
        (fixed ? '<button class="btn" onclick="App.noteFix(' + id + "," + q(r.fixed) + ')">' + gl("check") + "Korrektur übernehmen</button>" : "") + '<button class="btn gray" onclick="App.closeModal()">Schließen</button>');
    });
  }
  function noteFix(id, t) { var x = noteById(id); if (!x) return; x.de = t; save(); closeModal(); notes(); toast("Korrigiert ✓"); }
  function noteExport() {
    var t = S.notes.map(function (x) { return "• " + x.de + (x.en ? "\n  → " + x.en : "") + (!isEn(x.en) && enOf(x) ? "\n  🇬🇧 " + enOf(x) : "") + (x.tag ? "  #" + x.tag : ""); }).join("\n\n");
    var done = function () { toast("Alle Notizen kopiert ✓"); };
    if (M && M.copy) { M.copy(t); done(); return; }
    var show = function () { openModal('<div class="shead"><h3>Alle Notizen</h3></div><textarea class="nta" style="min-height:300px !important">' + esc(t) + '</textarea><button class="btn gray" onclick="App.closeModal()">Schließen</button>'); };
    try { navigator.clipboard.writeText(t).then(done, show); } catch (e) { show(); }
  }
  // ---- Schnell-Quiz on own notes (always English prompts) ----
  var NQZ = null, AR = /[\u0600-\u06FF]/;
  function isEn(t) { t = String(t || "").trim(); return !!t && !AR.test(t) && /[a-z]/i.test(t); }
  function enOf(x) {
    if (isEn(x.en)) return x.en;
    var ti = tpIdx(x.de); if (ti != null) return TOP1000[ti][1];
    var r = ALLW[x.de]; if (r && isEn(r.w[1])) return r.w[1];
    return isEn(x.enAuto) ? x.enAuto : null;
  }
  function trEn(de) {
    return httpGet("https://api.mymemory.translated.net/get?langpair=de%7Cen&q=" + encodeURIComponent(String(de).slice(0, 450))).then(function (b) {
      try { var t = JSON.parse(b).responseData.translatedText; return isEn(t) && t.toLowerCase() !== String(de).toLowerCase() ? t.replace(/&#39;/g, "'").replace(/&quot;/g, '"') : null; } catch (e) { return null; }
    }, function () { return null; });
  }
  var NFILL = false;
  function noteFillEn() {
    // every word, sentence and note gets an English meaning; failed ones (offline) are retried the next day
    var miss = (S.notes || []).filter(function (x) { return !enOf(x) && x.enTry !== T && String(x.de || "").trim(); }).slice(0, 25);
    NFILL = miss.length > 0;
    return Promise.all(miss.map(function (x) { return trEn(x.de).then(function (t) { if (t) { x.enAuto = t; delete x.enTry; } else x.enTry = T; }); }))
      .then(function () { NFILL = false; if (miss.length) save(); return miss.length; });
  }
  function noteQuiz() {
    var all = (S.notes || []).filter(function (x) { return x.t !== "notiz"; });
    if (!all.length) { toast("Speichere zuerst eigene Wörter oder Sätze."); return; }
    openModal('<div class="shead"><h3>' + gl("zap") + 'Schnell-Quiz</h3></div><p class="mut">Englische Übersetzungen werden vorbereitet …</p>');
    noteFillEn().then(function () {
      var pool = all.filter(enOf);
      if (!pool.length) { openModal('<div class="shead"><h3>' + gl("zap") + 'Schnell-Quiz</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div><p>Für deine Notizen gibt es noch keine englische Übersetzung. Bitte schreibe bei „Englisch“ eine Bedeutung oder verbinde dich mit dem Internet für die automatische Übersetzung.</p><button class="btn gray" onclick="App.closeModal()">Schließen</button>'); return; }
      var qs = shuffle(pool).slice(0, 10).map(function (x, k) { return { x: x, dir: k % 2 }; });
      NQZ = { q: qs, i: 0, ok: 0, bad: [] }; noteQ();
    });
  }
  function nqDistract(x, dir) {
    var en = enOf(x), sent = x.t === "satz", out = [], seen = {}; seen[dir ? en : x.de] = 1;
    var add = function (de, e) { var v = dir ? e : de; if (!v || seen[v] || out.length >= 3) return; seen[v] = 1; out.push(v); };
    shuffle(S.notes.filter(function (y) { return y !== x && y.t === x.t && enOf(y); })).forEach(function (y) { add(y.de, enOf(y)); });
    if (sent) shuffle(Object.keys(ALLW)).slice(0, 60).forEach(function (k) { var w = ALLW[k].w; if (w[2] && isEn(w[3])) add(w[2], w[3]); });
    else { var src = TOP1000.filter(function (t) { return /^(der|die|das) /.test(t[0]) === /^(der|die|das) /.test(x.de); }); shuffle(src).forEach(function (t) { add(t[0], t[1]); }); }
    return out;
  }
  function noteQ() {
    var c = NQZ.q[NQZ.i];
    if (!c) {
      xp(NQZ.ok); var h = '<div class="shead"><h3>' + gl("trophy") + 'Ergebnis</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + '</button></div><div class="tpcard"><div class="tpde">' + NQZ.ok + " / " + NQZ.q.length + '</div><div class="mut">richtig · +' + NQZ.ok + " XP</div></div>";
      if (NQZ.bad.length) h += '<div class="wdc"><h4>' + gl("rotate-ccw") + "Nochmal anschauen</h4>" + NQZ.bad.map(function (x) { return '<div class="wdr"><b>' + esc(x.de) + "</b><span>" + esc(enOf(x)) + "</span></div>"; }).join("") + "</div>";
      openModal(h + '<button class="btn" onclick="App.noteQuiz()">' + gl("rotate-ccw") + 'Neues Quiz</button><button class="btn gray" onclick="App.closeModal()">Schließen</button>');
      return;
    }
    var x = c.x, en = enOf(x), right = c.dir ? en : x.de, opts = shuffle([right].concat(nqDistract(x, c.dir)));
    c.opts = opts; c.right = opts.indexOf(right);
    openModal('<div class="shead"><h3>' + gl("zap") + "Schnell-Quiz " + (NQZ.i + 1) + "/" + NQZ.q.length + '</h3><button class="ib2" onclick="App.closeModal()">' + gl("x") + "</button></div>" +
      '<div class="tpcard"><div class="mut sm">' + (c.dir ? "What does this mean in English?" : "How do you say this in German?") + '</div><div class="tpde nqp">' + esc(c.dir ? x.de : en) + (c.dir ? ' <button class="wspk" onclick="App.say(' + q(x.de) + ')">' + gl("volume-2") + "</button>" : "") + "</div></div>" +
      opts.map(function (o, j) { return '<button class="mqo" id="nqo' + j + '" onclick="App.nqPick(' + j + ')">' + esc(o) + "</button>"; }).join("") + '<div id="nqn"></div>');
    if (c.dir) speak(x.de);
  }
  function nqPick(j) {
    var c = NQZ.q[NQZ.i];
    [].forEach.call(document.querySelectorAll("#mbox .mqo"), function (b) { b.disabled = true; });
    document.getElementById("nqo" + c.right).classList.add("ok");
    if (j === c.right) NQZ.ok++; else { document.getElementById("nqo" + j).classList.add("bad"); NQZ.bad.push(c.x); }
    if (!c.dir) speak(c.x.de);
    document.getElementById("nqn").innerHTML = '<button class="btn" onclick="App.noteNext()">Weiter</button>';
  }
  function noteNext() { NQZ.i++; noteQ(); }
  function noteAutoEn() {
    var de = document.getElementById("nde").value.trim(); if (!de) return;
    var ti = tpIdx(de), e = document.getElementById("nen");
    if (ti != null) { e.value = TOP1000[ti][1]; return; }
    e.placeholder = "Übersetze …";
    trEn(de).then(function (t) { if (t) e.value = t; else toast("Keine Übersetzung gefunden (offline?)"); e.placeholder = "English meaning"; });
  }
  function noteFromWord(de, en) { closeModal(); noteEdit(0, { t: /\s\S+\s/.test(de) ? "satz" : "wort", de: de, en: en }); }

  // ---------- Profil ----------
  function profil() {
    sub = null; tab = "profil"; tabs();
    var st = S.st, passed = DAYS.filter(function (D, i) { return testPassed(i); }).length, kn = 0;
    Object.keys(S.vk || {}).forEach(function (k) { kn += Object.keys(S.vk[k]).length; });
    var h = '<div class="zhero"><div class="zring" style="--p:' + Math.round(passed * 100 / N) + '"><b>' + passed + '</b><span>von ' + N + '</span></div><div class="zinfo"><div class="zlab">Mein Profil</div><div class="zgoal">Muhammad</div><div class="zcount">Ziel: <b style="font-size:18px">' + lvl() + "</b></div></div></div>";
    h += levelBtn();
    h += '<div class="zskills" style="margin-top:12px">' + [["flame", "Serie", L.liveStreak(st, T) + " Tage", "beste: " + (st.best || 0)], ["star", "XP", String(st.xp || 0), "gesamt"], ["layers", "Wörter", String(Object.keys(S.cards).length), kn + " als gewusst markiert"], ["trophy", "Modelltests", String(S.exam.length), "abgegeben"]].map(function (x, i) {
      return '<div class="zs ' + ["zs-h", "zs-l", "zs-s", "zs-sp"][i] + '">' + ic(x[0]) + "<span>" + x[1] + "</span><b>" + esc(x[2]) + "</b><span>" + esc(x[3]) + "</span></div>";
    }).join("") + "</div>";
    h += cal14();
    h += '<button class="btn alt" onclick="App.go(\'settings\')">' + ic("settings") + "Einstellungen</button>";
    set(h);
  }

  // ---------- Settings ----------
  function settings() {
    sub = "settings"; tab = ""; tabs();
    var h = '<h2>Einstellungen</h2><div class="card"><h3>Tagesziel</h3><div class="row">' + [20, 50, 100].map(function (g) { return '<button class="btn ' + (S.goal === g ? "" : "alt") + '" onclick="App.goal(' + g + ')">' + g + " XP</button>"; }).join("") + "</div></div>";
    h += '<div class="card"><h3>Tägliche Erinnerung</h3><div class="mut sm">Only if you haven\'t studied yet that day.</div><div class="row"><input class="t" type="time" id="rem" value="' + (pref("remind", "19:00") === "off" ? "19:00" : pref("remind", "19:00")) + '"><button class="btn" style="flex:none;width:auto" onclick="App.remind(1)">Speichern</button><button class="btn alt" style="flex:none;width:auto" onclick="App.remind(0)">Aus</button></div><div class="mut sm">Now: ' + esc(pref("remind", "19:00")) + "</div></div>";
    h += '<div class="card"><h3>Sprechtempo</h3><div class="row">' + [["0.75", "<i data-ic=turtle></i>langsam"], ["0.95", "normal"], ["1.1", "schnell"]].map(function (r) { return '<button class="btn ' + (pref("rate", "0.95") === r[0] ? "" : "alt") + '" onclick="App.rate(\'' + r[0] + "')\">" + r[1] + "</button>"; }).join("") + '</div><button class="btn alt" onclick="App.say(\'Guten Tag! Ich lerne Deutsch. Mach ich!\')">▶️ Test</button>' + (M && !M.hasVoice() ? '<div class="fb gold"><i data-ic=volume-x></i>No German voice found: Android Settings → Text-to-speech → install German.</div>' : "") + "</div>";
    h += '<div class="card"><h3>Prüfungsdatum</h3><input class="t" type="date" id="exd" value="' + esc(pref("examDate", "")) + '" onchange="App.examDate(this.value)"></div>';
    h += '<div class="card"><h3>Kursstart</h3><div class="mut sm">Day 1 = ' + esc(S.start) + '</div><button class="btn alt" onclick="App.restartPlan()">Plan ab heute neu starten</button></div>';
    h += '<div class="card"><h3>Updates</h3><label class="note" style="display:flex;gap:8px"><input type="checkbox" ' + (pref("auto", "true") === "true" ? "checked" : "") + ' onchange="App.pref(\'auto\',this.checked)"> <i data-ic=bell-off></i>Automatisch & leise (1× pro Tag)</label><label class="note" style="display:flex;gap:8px"><input type="checkbox" ' + (pref("wifi", "true") === "true" ? "checked" : "") + ' onchange="App.pref(\'wifi\',this.checked)"> <i data-ic=wifi></i>Nur im WLAN</label><button class="btn alt" onclick="App.checkNow()">Jetzt prüfen</button><div id="upd" class="mut sm"></div></div>';
    h += '<div class="card"><button class="btn alt" style="color:var(--bad)" onclick="App.reset()"><i data-ic=trash-2></i>Fortschritt löschen</button></div>';
    h += '<div class="foot">Mach ich! · Version ' + esc(M ? M.version() : "web") + "<br>Designed by Muhammad Toffaha</div>";
    set(h);
  }

  // ---------- update pop-up ----------
  var manualCheck = false;
  function onUpdate(json) {
    var r = null; try { r = json ? JSON.parse(json) : null; } catch (e) { }
    var el = document.getElementById("upd");
    if (!r || !M || r.code <= M.versionCode()) { if (manualCheck && el) el.textContent = "Neueste Version (" + (M ? M.version() : "") + ")"; manualCheck = false; return; }
    var asked = manualCheck; manualCheck = false;
    if (!asked) return;   // silent: the update installs when you leave the app
    openModal('<h3>Update verfügbar</h3><div class="mut">' + esc(r.name) + '</div><div class="sm entry" style="margin:8px 0">' + esc((r.notes || "").slice(0, 300)) + '</div><div id="prog"></div><div class="row"><button class="btn alt" onclick="App.closeModal()">Später</button><button class="btn" onclick="App.install(' + q(r.url) + ')"><i data-ic=download></i>Aktualisieren</button></div>');
  }
  function onProgress(p) { var e = document.getElementById("prog"); if (e) e.innerHTML = bar(p * 100); }
  function onInstallMsg(m) { toast(m); var e = document.getElementById("prog"); if (e) e.insertAdjacentHTML("beforeend", '<div class="mut sm">' + esc(m) + "</div>"); }
  function openModal(h) { document.getElementById("mbox").innerHTML = h; document.getElementById("modal").classList.add("on"); }
  function closeModal() { document.getElementById("modal").classList.remove("on"); }

  // ---------- navigation ----------
  function go(t) {
    stopTimer(); drillDone = null;
    if (t === "settings") return settings();
    tab = t; sub = null; LS = null; tabs();
    if (t === "plan") { var bh = document.querySelector('#tabs button[data-t="home"]'); if (bh) bh.classList.add("on"); }
    if (t === "review" || t === "beispiele" || t === "leben") { var bt = document.querySelector('#tabs button[data-t="lernen"]'); if (bt) bt.classList.add("on"); }
    ({ home: home, plan: plan, review: review, leben: leben, exam: exam, beispiele: beispiele, lernen: lernen, profil: profil, notizen: notes, top: top })[t]();
  }
  function back() {
    if (document.getElementById("modal").classList.contains("on")) { closeModal(); return true; }
    if (sub === "lesson" && LS && LS.step > 0) { LS.step--; runStep(); return true; }
    if (sub === "deck") { DC = null; go("plan"); return true; }
    if (sub === "kcard") { karten(); return true; }
    if (sub) { var t = tab || "home"; if (sub === "exam" && !confirm("Prüfung abbrechen?")) return true; go(t); return true; }
    if (tab !== "home") { go("home"); return true; }
    return false;
  }

  function init() {
    load(); noteSeed(); head();
    [].forEach.call(document.querySelectorAll("#tabs b[data-g]"), function (b) { b.innerHTML = gl(b.dataset.g); });
    var fb = document.getElementById("fab"), bt = document.getElementById("brezel"); if (fb && bt) fb.innerHTML = bt.innerHTML;
    go("home");
    if (M) setTimeout(function () { M.checkUpdate(); }, 1500);
  }

  return {
    exGo: function (w) { exGo(w); }, onHttp: onHttp, _conj: conj,
    deck: deck, deckFlip: deckFlip, deckGrade: deckGrade,
    _noteSeed: noteSeed, _newWords: kNewWords,
    karten: karten, kStart: kStart, kMode: kMode, kFlip: kFlip, kArt: kArt, kGrade: kGrade, kSay: function () { speak(KC.F.say); }, _kc: function () { return KC; },
    test: test, stop: stop,
    gPlan: function (p) { gPlan = p; guide(); }, a2Month: function (i) { a2Month = i; a2Redraw(); }, a2Tick: a2Tick, a2Daily: a2Daily, a2Weekly: a2Weekly,
    a2Start: a2Start, a2Reset: a2Reset, a2Open: a2Open,
    gTopic: gTopicOpen, gTopicDone: gTopicDone,
    guide: guide, gStart: gStart, gWeekToggle: gWeekToggle, gDaily: gDaily,
    top: top, tpFind: tpFind, tpBlock: tpBlock, tpFilter: tpFilter, tpToggle: tpToggle, tpOpen: tpOpen, tpCards: tpCards, tpFlip: tpFlip, tpGrade: tpGrade, tpQuiz: tpQuiz, tpPick: tpPick, tpNext: tpNext,
    notePhoto: notePhoto, phGo: phGo, phMode: phMode, phToggle: phToggle, phEdit: phEdit, phEditW: phEditW, phUse: phUse, phOrig: phOrig, _fixWord: function (w) { return suggestWord(w); }, phTag: phTag, phSave: phSave, onPhotoText: function (j) { window.__onPhotoText(j); },
    notes: notes, noteEdit: noteEdit, noteType: noteType, noteSave: noteSave, notePin: notePin, noteDel: noteDel, noteDelOk: noteDelOk, noteCheck: noteCheck, noteFix: noteFix, noteFind: noteFind, noteFilter: noteFilter, noteExport: noteExport, noteQuiz: noteQuiz, nqPick: nqPick, noteNext: noteNext, noteAutoEn: noteAutoEn, noteFromWord: noteFromWord,
    simIntro: simIntro,
    setLvl: setLvl, setOrg: setOrg, wordDetail: wordDetail, _verbInfo: verbInfo, analysis: analysis, games: games, artRound: artRound, verbRound: verbRound, sentRound: sentRound, srTake: srTake, srBack: srBack, srCheck: srCheck, srNext: srNext, mqPick: mqPick, mqNext: mqNext, mqExit: mqExit, qdPick: qdPick, qdCheck: qdCheck, qSheet: qSheet, trForm: trForm, exForm: exForm, simStart: simStart, simAnswer: simAnswer, simSkip: simSkip, _smart: smartCheck, trCard: trCard, trCardsDone: trCardsDone, lvPick: lvPick, pickLv: pickLv, stageGo: stageGo, swFlip: swFlip, swMove: swMove, swDetail: swDetail, swTest: swTest, help: help, helpLook: helpLook, podcast: podcast, episode: episode, epCheck: epCheck, trainMenu: trainMenu, tapWord: tapWord, lernen: lernen, vocab: vocab, vcGrade: vcGrade, grammar: grammar, gram: gram, gramCheck: gramCheck, profil: profil,
    qotd: qotd, wquiz: wquiz, wqPick: wqPick, wqNext: wqNext, wordle: wordle, wKey: wKey, train: train, trPick: trPick, trHint: trHint, trPlay: trPlay, trCheck: trCheck, trIns: trIns, trWrite: trWrite, trSpeak: trSpeak, redemittel: redemittel, _autoFix: autoFix, _chance: chance, _wAns: wAns,
    init: init, go: go, back: back, lesson: lesson, next: nextStep, write: write, freeWrite: freeWrite,
    say: function (t, slow) { speak(t, slow); }, toast: toast, yt: function (g) { var u = "https://www.youtube.com/results?search_query=" + encodeURIComponent("German grammar " + g + " A2"); if (M) M.openUrl(u); else open(u); },
    mc: mc, gapCheck: gapCheck, chip: chip, orderReset: orderReset, orderCheck: orderCheck, drillNext: drillNext,
    redoPractice: function () { stepPractice(); }, speakTry: speakTry,
    wc: wc, checkText: checkText, model: model, sayText: sayText, readAloud: readAloud,
    flash: flash, flip: flip, grade: fcGrade, mistakes: mistakes, diktat: diktat, dkCheck: dkCheck, dkNext: function () { DK.i++; diktatPage(); },
    bank: function () { bank(); }, bankF: function (v) { bank(v); }, library: library, gram: gram,
    examStart: examStart, exPick: exPick, exPlay: exPlay, exSubmit: exSubmit, exNext: exNext, exWrite: exWrite, exWriteScore: exWriteScore,
    exSpeak: exSpeak, exLine: exLine, exSpeakDone: exSpeakDone,
    goal: function (g) { S.goal = g; save(); settings(); },
    remind: function (on) { setPref("remind", on ? document.getElementById("rem").value : "off"); toast(on ? "Erinnerung gespeichert" : "Erinnerung aus"); settings(); },
    rate: function (r) { setPref("rate", r); settings(); speak("So klinge ich jetzt."); },
    examDate: function (v) { setPref("examDate", v); toast("Gespeichert"); },
    restartPlan: function () { if (confirm("Day 1 = today?")) { S.start = T; save(); settings(); } },
    pref: function (k, v) { setPref(k, String(v)); },
    checkNow: function () { manualCheck = true; document.getElementById("upd").textContent = "…"; if (M) M.checkUpdate(); },
    install: function (u) { M.installUpdate(u); },
    reset: function () { if (confirm("Wirklich alles löschen?")) { S = null; if (M) M.save(""); else localStorage.removeItem("machich"); load(); save(); go("home"); } },
    onHeard: function (json) { var l = []; try { l = JSON.parse(json); } catch (e) { } var cb = heardCb; heardCb = null; if (cb) cb(l); },
    onUpdate: onUpdate, onProgress: onProgress, onInstallMsg: onInstallMsg, closeModal: closeModal,
    _state: function () { return S; }, _cur: function () { return CUR; }, _item: function () { return LS && LS.items ? LS.items[LS.i] : null; }
  };
})();
document.addEventListener("DOMContentLoaded", App.init);
