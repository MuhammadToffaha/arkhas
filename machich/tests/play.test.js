// 🤖 A robot student uses Mach ich! in a real headless browser: every lesson step of all 30 days,
//    a full lesson answered correctly, Mein Leben, flashcards, mistakes, Diktat, word bank and the full A2 mock exam.
//    npm i playwright && npx playwright install chromium && node tests/play.test.js
const path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require(process.env.PW || "playwright-core")); }
const url = "file://" + path.resolve(__dirname, "../app/src/main/assets/www/index.html");
let failed = 0; const ok = (c, m) => { if (!c) { failed++; console.log("❌", m); } else if (process.env.VERBOSE) console.log("✅", m); };

(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("dialog", d => d.accept(p._say || ""));
  await p.goto(url);
  await p.waitForSelector("#view .card");
  const txt = () => p.textContent("#view");

  // every step of every day renders
  for (let d = 0; d < 30; d++) for (let s = 0; s < 5; s++) {
    await p.evaluate(([d, s]) => App.lesson(d, s), [d, s]);
    ok((await p.$$("#view .card, #view .btn")).length > 0, `day ${d + 1} step ${s} renders`);
  }
  ok(errors.length === 0, "no JS errors while opening all lessons: " + errors.join(" | "));

  // full lesson, day 1, all answers correct
  await p.evaluate(() => App.reset());
  await p.evaluate(() => App.lesson(0, 0));
  ok((await txt()).includes("der Beruf"), "words step shows words");
  await p.click("text=Weiter → Grammatik");
  ok((await txt()).includes("sein"), "grammar step");
  await p.click("text=Weiter → Übungen");
  for (let k = 0; k < 20; k++) {
    const it = await p.evaluate(() => App._item());
    if (!it) break;
    if (it.k === "mc") await p.click(`.opt >> nth=${it.a}`);
    if (it.k === "gap") { await p.fill("#gap", it.a[0]); await p.click("text=Prüfen"); }
    if (it.k === "order") { for (let j = 0; j < it.w.length; j++) await p.click(`#c${j}`); await p.click("text=Prüfen"); }
    ok(await p.$(".fb.ok"), `drill ${k + 1} (${it.k}) accepted the right answer: ${it.q}`);
    await p.click("#fb .btn");
  }
  ok((await txt()).includes("100%"), "practice 100%");
  await p.click("text=Weiter → Sprechen");
  const sent = await p.textContent("#view .card .de");
  p._say = sent;
  await p.click("text=Jetzt sprechen >> nth=0");
  await p.waitForSelector(".fb.ok");
  ok((await txt()).includes("100%"), "speech scored 100% for exact sentence");
  await p.click("text=Weiter → Mein Leben");
  await p.fill("#txt", "Ich heiße Muhammad und komme aus Ägypten. Ich wohne seit einem Jahr in Schwelm. Ich bin Ingenieur von Beruf und arbeite bei Lenovo. Ich bin verheiratet und habe drei Kinder. Ich spreche Arabisch und Englisch.");
  await p.click("text=Prüfen");
  ok((await txt()).includes("Gespeichert"), "Mein Leben saved");
  await p.click("text=Lektion abschließen");
  ok((await txt()).includes("geschafft"), "lesson finished");
  const st = await p.evaluate(() => App._state());
  ok(st.done[0] && st.cur === 0 && st.my.length === 1 && st.st.xp > 100 && Object.keys(st.cards).length === 12, "state after lesson: " + JSON.stringify({ done: st.done, cur: st.cur, xp: st.st.xp, cards: Object.keys(st.cards).length }));

  // day test → journey: 6 questions, all right = 3 stars and the train moves on to Bremen
  ok((await txt()).includes("Tagestest"), "day test offered after the lesson");
  await p.click("text=Test starten");
  for (let k = 0; k < 10; k++) {
    const it = await p.evaluate(() => App._item());
    if (!it) break;
    if (it.k === "mc") await p.click(`.opt >> nth=${it.a}`);
    if (it.k === "gap") { await p.fill("#gap", it.a[0]); await p.click("text=Prüfen"); }
    if (it.k === "order") { for (let j = 0; j < it.w.length; j++) await p.click(`#c${j}`); await p.click("text=Prüfen"); }
    ok(await p.$(".fb.ok"), `test ${k + 1} (${it.k}) right answer accepted`);
    await p.click("#fb .btn");
  }
  ok((await txt()).includes("6 / 6") && (await p.$$(".flash .st.on")).length === 3, "test 6/6 = 3 stars");
  ok((await txt()).includes("Weiter nach Bremen"), "next station offered");
  const st2 = await p.evaluate(() => App._state());
  ok(st2.cur === 1 && st2.tests[0] === 3, "test passed moves the train: " + JSON.stringify({ cur: st2.cur, tests: st2.tests }));
  await p.click("text=Zur Reisekarte");
  ok((await p.$$(".stop.done:not(.fcs)")).length === 1 && (await p.textContent(".stop.cur + .lb")).includes("Bremen"), "journey map: Hamburg done, Bremen current");
  ok((await p.$$(".stop.lock:not(.fcs)")).length === 44, "stations after Bremen are locked");
  ok((await p.$$(".stop.fcs")).length === 15, "a flashcard stop after every 3 stations");
  await p.click(".stop.lock:not(.fcs) >> nth=0");
  ok((await p.textContent("#toast")).includes("Test"), "locked station explains why");
  // a failed test keeps the stars and does not move the train
  await p.evaluate(() => App.test(0));
  for (let k = 0; k < 10; k++) {
    const it = await p.evaluate(() => App._item());
    if (!it) break;
    if (it.k === "mc") await p.click(`.opt >> nth=${(it.a + 1) % it.o.length}`);
    if (it.k === "gap") { await p.fill("#gap", "falsch"); await p.click("text=Prüfen"); }
    if (it.k === "order") { for (let j = it.w.length - 1; j >= 0; j--) await p.click(`#c${j}`); await p.click("text=Prüfen"); }
    await p.click("#fb .btn");
  }
  const st3 = await p.evaluate(() => App._state());
  ok(st3.cur === 1 && st3.tests[0] === 3 && (await txt()).includes("Noch nicht"), "failed retry keeps 3 stars and position")

  // flashcards after 3 lessons: locked first, then a full deck of the 3 days' words
  await p.evaluate(() => App.deck(0));
  ok((await p.textContent("#toast")).includes("Tag 3"), "deck locked until day 3 is done");
  await p.evaluate(() => { const s = App._state(); s.done[1] = s.done[2] = "2026-01-01"; });
  await p.evaluate(() => App.deck(0));
  ok(await p.$(".fc"), "deck opens after day 3");
  let cards = 0;
  for (let k = 0; k < 60; k++) {
    if (!(await p.$(".fc"))) break;
    await p.click(".fc"); await p.waitForTimeout(30);
    ok(await p.$(".fc-in.on"), "card turns over");
    await p.click(k === 0 ? "#fcbtn button:has-text(\"Nochmal\")" : "#fcbtn button:has-text(\"Gewusst\")"); cards++;
  }
  const st4 = await p.evaluate(() => App._state());
  ok((await txt()).includes("Wörter") && st4.decks && st4.decks[0], "deck finished and saved (" + cards + " cards, 1 repeated)");
  await p.evaluate(() => App.go("plan"));
  ok((await p.$$(".stop.fcs.done")).length === 1, "map shows the finished deck");

  // Meine Karten: every deck in every mode, right and wrong answers, spaced repetition, back button
  await p.evaluate(() => App.go("lernen")); await p.click("text=Meine Karten");
  const kDecks = await p.evaluate(() => KARTEN.map(D => [D.id, D.c.length]));
  ok(await p.$("#kgo") && !(await p.$(".kdeck")), "one mixed pile, no topic list");
  await p.click("#kgo"); const mixN = await p.evaluate(() => [App._kc().n, new Set(App._kc().list.map(x => x.D.id)).size]);
  ok(mixN[0] === 20 && mixN[1] === 20, "round = 20 cards from 20 different topics: " + mixN);
  for (const m of ["gap", "ar", "de"]) for (const [id] of kDecks) {
    await p.evaluate(([m, id]) => { App.kMode(m); App.kStart(id); }, [m, id]);
    ok(await p.$(".kfc") && !/undefined|\[|\]/.test(await txt()), `deck ${id} opens in mode ${m}`);
  }
  await p.evaluate(() => { App.kMode("gap"); App.kStart("genus"); });
  const right = await p.evaluate(() => App._kc().list[0].c[2]);
  await p.click(`.kart-${right === "der" ? "die" : "der"}`); ok(await p.$("#fcbtn .fb.bad"), "wrong article is marked"); await p.click("text=Weiter");
  let kn = 0;
  for (; kn < 60; kn++) { const a = await p.evaluate(() => App._kc() && App._kc().list[App._kc().i].c[2]); if (!a) break; await p.click(`.kart-${a}`); await p.click("#fcbtn >> text=Weiter"); }
  ok(kn === 20 && (await txt()).includes("20 Karten"), "article round: 19 + 1 repeated, got " + kn);
  const kk = await p.evaluate(() => { const v = Object.values(App._state().kk); return [v.length, v.filter(x => x.b === 1).length, v.filter(x => x.wrong).length]; });
  ok(kk[0] === 20 && kk[2] === 1, "20 cards scheduled, 1 wrong: " + kk);
  await p.evaluate(() => App.kStart("mit"));
  await p.click(".kfc"); ok(await p.$(".fc-in.on"), "sentence card turns over"); await p.click("#fcbtn >> text=Gewusst");
  ok(await p.evaluate(() => App.back()) && await p.$("#kgo"), "back goes to the start of the cards");
  await p.evaluate(() => { const k = App._state().kk; Object.keys(k).forEach(x => k[x].due = "2000-01-01"); App.karten(); });
  await p.click("#kgo"); const mixD = await p.evaluate(() => App._kc().list.filter(x => App._state().kk[x.k]).length);
  ok(mixD === 12, "mixed round: 12 reviews + 8 new, got " + mixD);
  await p.evaluate(() => App.go("home"));

  // flashcards (make cards due)
  await p.evaluate(() => { const S = App._state(); Object.keys(S.cards).forEach(k => S.cards[k].due = "2000-01-01"); });
  await p.evaluate(() => App.flash());
  for (let k = 0; k < 15; k++) { if (!(await p.$(".flash .big"))) break; if ((await txt()).includes("Review fertig")) break; await p.click(".card.flash"); await p.click("text=Gewusst"); }
  ok((await txt()).includes("Review fertig"), "flashcard session ends");

  // a wrong answer goes to mistakes, then mistakes can be redone
  await p.evaluate(() => App.lesson(1, 2));
  const it = await p.evaluate(() => App._item());
  if (it.k === "mc") await p.click(`.opt >> nth=${(it.a + 1) % it.o.length}`);
  else if (it.k === "gap") { await p.fill("#gap", "zzzz"); await p.click("text=Prüfen"); }
  ok((await p.evaluate(() => App._state().mist.length)) >= 1, "mistake recorded");
  await p.evaluate(() => App.go("review"));
  await p.click("text=Meine Fehler");
  ok(await p.$(".card h3"), "mistakes session opens");

  // Diktat, word bank, library, Mein Leben book
  await p.evaluate(() => App.go("review"));
  await p.click("text=Diktat");
  ok(await p.$("#dk"), "diktat opens");
  await p.evaluate(() => App.go("review")); await p.click("text=Wortschatz");
  ok((await p.$$("#view .card")).length >= 12, "word bank lists learned words");
  await p.evaluate(() => App.go("review")); await p.click("text=Grammatik-Bibliothek");
  ok((await p.$$("#view .card")).length === 46, "grammar library has 46 topics");
  await p.evaluate(() => App.go("leben"));
  ok((await txt()).includes("Mein Buch · 1"), "Mein Buch shows entry");

  // all 10 mock exams (5×A1 + 5×A2), everything right
  await p.evaluate(() => App.go("exam"));
  for (const lv of ["A1", "A2", "B1"]) { await p.evaluate((v) => App.setLvl(v), lv); ok((await txt()).includes(lv + " · Modelltest " + 5), lv + " mocks listed"); }
  await p.evaluate(() => { App.setLvl("A1"); App.setOrg("goethe"); });
  ok((await txt()).includes("Prüfungssimulation Goethe A1") && (await p.$$(".simc")).length === 5, "A1: 5 exam simulations listed");
  ok(!(await txt()).includes("Goethe A1 · Prüfungssimulation"), "simulations not mixed into Modelltests");
  await p.click(".simc >> nth=0"); ok((await p.textContent("#mbox")).includes("Teil 2 nur einmal hören"), "simulation intro with exam rules");
  await p.click('#mbox .btn:has-text("Simulation starten")'); ok(await p.evaluate(() => App._cur().id === "a1s-1"), "simulation starts the whole exam");
  await p.evaluate(() => App.go("exam"));
  await p.evaluate(() => App.setLvl("A2"));
  const ids = await p.evaluate(() => MOCK_LIST.map(M => M.id));
  ok(ids.length === 55, "55 mocks (Goethe, telc, ÖSD, DTZ + 5 A1 simulations)");
  for (const id of ids) {
    process.stderr.write("MOCK " + id + "\n"); await p.evaluate(i => App.examStart(i, "all"), id);
    const M = await p.evaluate(() => App._cur()), E = M.ex;
    for (const mod of M.order) {
      if (mod === "lesen") for (const t of E.lesen) { for (let k = 0; k < t.q.length; k++) await p.click(`.opt[data-k="${k}"][data-j="${t.q[k].a}"]`); await p.click("button.btn:has-text(\"Abgeben\")"); ok((await p.$$("#view .en")).length > t.q.length, id + " lesen EN shown"); await p.click("text=Weiter →"); }
      if (mod === "hoeren") for (const t of E.hoeren) { for (let k = 0; k < t.items.length; k++) { await p.click(`#pl${k}`); await p.click(`.opt[data-k="${k}"][data-j="${t.items[k].a}"]`); } await p.click("button.btn:has-text(\"Abgeben\")"); await p.click("text=Weiter →"); }
      if (mod === "schreiben") for (const t of E.schreiben) { if (t.form) { const bl = t.form.fields.filter(f => !f[1]); for (let k = 0; k < bl.length; k++) await p.fill(`.finp[data-n="${k}"]`, bl[k][2][0]); await p.click("button.btn:has-text(\"Abgeben\")"); await p.waitForTimeout(1100); continue; } await p.fill("#extxt", t.m); await p.click("button.btn:has-text(\"Abgeben\")"); for (const c of await p.$$(".pt")) await c.check(); await p.click("text=Bewerten & weiter →"); }
      if (mod === "sprechen") for (const t of E.sprechen) {
        if (t.cards) for (let k = 0; k < t.cards.length; k++) { p._say = t.cards[k][1]; await p.click(`text=Frage stellen >> nth=${k}`); await p.waitForSelector(`#sp${k} .fb`); }
        if (t.prompts) { p._say = t.m; await p.click("text=Sprechen (1–2 Min.)"); await p.waitForSelector("#sp-1 .fb"); }
        if (t.lines) for (let k = 0; k < t.lines.length; k++) { p._say = t.lines[k]; await p.click(`text=Nachsprechen >> nth=${k}`); await p.waitForSelector(`#ln${k} .fb`); }
        await p.click("button:has-text(\"Weiter\") >> nth=-1");
      }
    }
    const res = await p.evaluate(() => App._state().exam.slice(-1)[0]);
    ok(res && res.id === id && res.total >= 88, id + " perfect mock scores ~100: " + JSON.stringify(res));
    ok((await txt()).includes("Bestanden"), id + " pass screen");
  }
  await p.evaluate(() => App.go("exam"));
  ok(await p.$$eval(".tag", (ts) => ts.some((t) => t.querySelector("[data-ic=circle-check]") && /10/.test(t.textContent))), "best scores shown on list");

  // settings
  await p.evaluate(() => App.go("settings"));
  ok((await txt()).includes("Designed by Muhammad Toffaha"), "settings credit");
  ok(await p.evaluate(() => App.back()) === true, "back from settings handled");

  // Beispiele: any verb → conjugation table + 5 sentences with pronouns and English (Tatoeba stubbed)
  const TS = (de, en) => ({ id: 1, text: de, lang: "deu", translations: [[{ text: en, lang: "eng", is_direct: true }]] });
  const TDB = [TS("Ich gehe jeden Tag zur Arbeit.", "I go to work every day."), TS("Gehst du heute ins Kino?", "Are you going to the cinema today?"), TS("Er geht nach Hause.", "He is going home."),
    TS("Wir gehen morgen schwimmen.", "We are going swimming tomorrow."), TS("Sie gehen oft spazieren.", "They often go for a walk.")];
  await p.route(/api\.tatoeba\.org/, (r) => { const q = new URL(r.request().url()).searchParams.get("q"); const t = [...q.matchAll(/"([^"]+)"/g)].map((m) => m[1].toLowerCase());
    r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "content-type": "application/json" }, body: JSON.stringify({ data: TDB.filter((s) => t.some((x) => s.text.toLowerCase().includes(x))) }) }); });
  await p.evaluate(() => App.go("beispiele"));
  await p.fill("#exw", "gehen"); await p.click("text=Los");
  await p.waitForSelector(".exs");
  const ex = await p.$$eval(".exs .pr", (e) => e.map((x) => x.textContent));
  ok(ex.length === 5 && ex[0].startsWith("ich") && ex[4].includes("they"), "5 examples with pronouns: " + ex.join(", "));
  ok((await txt()).includes("I go to work every day.") && (await txt()).includes("du gehst"), "English + conjugation table");
  ok((await p.evaluate(() => App._conj("anrufen")))[0] === "rufe an", "separable verbs conjugate");
  await p.unroute(/api\.tatoeba\.org/);
  await p.route(/api\.tatoeba\.org/, (r) => r.abort());
  await p.fill("#exw", "Termin"); await p.click("text=Los");
  await p.waitForSelector("#exlist .fb");
  ok((await txt()).includes("Keine Verbindung"), "offline message when there is no internet");


  // Prüfungszentrum: dashboard, training per skill, writing report, Wordle, Redemittel
  await p.evaluate(() => App.go("exam"));
  ok((await txt()).includes("Goethe-Zertifikat A2") && (await txt()).includes("Wähle eine Fertigkeit") && (await txt()).includes("Deine Prüfung"), "exam cockpit shows goal, skills, calendar");
  for (const k of ["l", "h"]) {
    await p.evaluate((k) => App.train(k), k); if (k === "l") await p.evaluate(() => App.qSheet(1)); await p.waitForTimeout(350);
    await p.click('.opt[data-k="0"] >> nth=0'); await p.click("#trend .btn");
    ok((await txt()).includes("richtig"), "training " + k + " checks answers");
  }
  await p.evaluate(() => App.train("s"));
  await p.fill("#trtxt", "hallo, ich komme nicht weil ich bin krank. Viele Grüße");
  await p.click("text=Bewerten");
  ok((await txt()).includes("Formale Richtigkeit") && (await p.$$("#trrep mark")).length > 0, "writing report with criteria and corrections");
  ok((await p.evaluate(() => App._autoFix("ich lerne weil ich will arbeiten."))) === "Ich lerne, weil ich arbeiten will.", "auto-correct fixes word order, comma, capital");
  await p.evaluate(() => App.wordle());
  const ans = await p.evaluate(() => App._wAns());
  for (const c of ans) await p.click(`.kr button:text-is("${c}")`);
  await p.click('.kr button:text-is("↵")');
  ok((await txt()).includes("Geschafft"), "Wordle can be solved");
  await p.evaluate(() => App.redemittel("Sprechen"));
  ok((await txt()).includes("Meiner Meinung nach"), "Redemittel bank");

  // B1 + level selector + Zertifly-style study hub
  ok(await p.evaluate(() => DAYS.length === 46 && MY_EN.length === 46), "journey has 46 days (A1→A2→B1)");
  await p.evaluate(() => App.go("exam")); await p.evaluate(() => App.setLvl("B1"));
  ok((await txt()).includes("Goethe-Zertifikat B1") && (await txt()).includes("B1 · Modelltest 3"), "B1 level hub");
  await p.evaluate(() => App.trainMenu("l"));
  ok((await p.$$(".zpart")).length === 5, "B1 Lesen has 5 Teile");
  await p.click(".zpart >> nth=3"); await p.evaluate(() => App.qSheet(1)); await p.waitForTimeout(350); await p.click('.opt[data-k="0"] >> nth=0'); await p.click("#trend .btn");
  ok((await txt()).includes("richtig"), "B1 Teil 4 training");
  await p.evaluate(() => App.go("lernen")); await p.evaluate(() => App.vocab());
  await p.click("#zfc"); await p.click("text=Ich weiß es");
  ok((await txt()).includes("1 gewusst"), "flashcards count known");
  await p.evaluate(() => App.gram(32)); await p.click('.opt[data-k="0"] >> nth=0'); await p.click("#gend .btn");
  ok((await txt()).includes("richtig"), "grammar practice");
  await p.evaluate(() => App.go("profil")); ok((await txt()).includes("Mein Profil"), "profile page");
  await p.evaluate(() => App.setLvl("A2"));

  // telc + DTZ + Hörcast
  await p.evaluate(() => App.go("exam")); await p.evaluate(() => App.setLvl("B1")); await p.evaluate(() => App.setOrg("telc"));
  ok((await txt()).includes("telc Deutsch B1") && (await txt()).includes("telc B1 · Test 2"), "telc B1 hub + mocks");
  await p.evaluate(() => App.trainMenu("l")); ok((await txt()).includes("Sprachbausteine"), "Sprachbausteine in telc training");
  await p.evaluate(() => App.setOrg("dtz")); ok((await txt()).includes("DTZ A2–B1 · Test 5"), "DTZ mocks");
  await p.evaluate(() => App.setOrg("goethe")); await p.evaluate(() => App.setLvl("A2"));
  await p.evaluate(() => App.podcast()); await p.click(".zpart >> nth=0");
  for (let k = 0; k < 3; k++) await p.click(`.opt[data-k="${k}"] >> nth=0`);
  await p.click("#pcend .btn"); ok((await txt()).includes("/ 3 richtig"), "Hörcast episode quiz");

  // Zertifly-style dashboard: journey stage, word sheet → test, level picker, helper
  await p.evaluate(() => App.go("home"));
  ok((await txt()).includes("Meine Prüfungsreise") && (await txt()).includes("Muhammad!"), "dashboard journey card");
  await p.evaluate(() => App.stageGo(0, "v")); await p.click(".tcard"); await p.click("text=Test starten");
  ok((await txt()).includes("Wort-Quiz"), "stage words → test");
  await p.evaluate(() => App.lvPick()); await p.click("text=telc B1");
  ok(await p.evaluate(() => App._state().org === "telc" && App._state().lvl === "B1"), "level picker sets telc B1");
  await p.evaluate(() => App.pickLv("A2", "goethe"));
  await p.evaluate(() => App.help()); await p.fill("#hw", "Beruf"); await p.click("#mbox .row .btn");
  ok((await p.textContent("#hout")).includes("job"), "helper looks up a word");
  await p.evaluate(() => App.closeModal());

  // every exam part is complete and trainable
  ok(await p.evaluate(() => MOCK_LIST.every(M => { const L = M.ex.lesen.reduce((t, x) => t + x.q.length, 0), H = M.ex.hoeren.reduce((t, x) => t + x.items.length, 0); return ({ A1: [15, 15], A2: [20, 20] }[M.lv] && M.org === "goethe") ? (M.lv === "A1" ? L === 15 && H === 15 : L === 20 && H === 20) : true; })), "Goethe A1/A2 mocks have full item counts");
  await p.evaluate(() => App.setLvl("A1")); await p.evaluate(() => App.trainMenu("sp"));
  ok((await p.$$(".zpart")).length === 3, "all 3 A1 Sprechen parts trainable");
  await p.click(".zpart >> nth=1"); await p.click("text=Fertig"); ok((await txt()).includes("gesprochen"), "card speaking practice");
  await p.evaluate(() => App.setLvl("A2"));

  // Zertifly sections: 14-day calendar, daily activities, games, daily question, form, speaking simulation with smart correction
  await p.route(/languagetool/, (r) => r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "content-type": "application/json" }, body: JSON.stringify({ matches: [{ message: "Großschreibung", offset: 0, length: 3, replacements: [{ value: "Ich" }] }] }) }));
  await p.evaluate(() => App.go("home"));
  ok((await txt()).includes("Letzte 14 Tage") && (await txt()).includes("Tägliche Aktivitäten"), "dashboard calendar + daily activities");
  await p.evaluate(() => App.qotd()); await p.click(".mqo >> nth=0"); await p.click("text=Antwort prüfen"); ok((await p.textContent("#mbox")).includes("Fertig"), "daily question modal");
  await p.evaluate(() => App.mqExit()); await p.evaluate(() => App.wquiz());
  for (let i = 0; i < 10; i++) { await p.click(".mqo >> nth=0"); await p.click("#mbox .btn.tv"); }
  ok((await p.textContent("#mbox")).includes("/ 10"), "word quiz 10 questions");
  await p.evaluate(() => App.mqExit()); await p.evaluate(() => App.artRound()); await p.click(".mqo >> nth=0"); ok(await p.$(".mqo.ok"), "article round");
  await p.evaluate(() => App.sentRound()); for (let i = 0; i < 12; i++) { const c = await p.$("#mbox .chips .chip"); if (!c) break; await c.click(); } await p.click("text=Prüfen"); ok(await p.$(".srans.ok, .srans.bad"), "sentence round checks");
  await p.evaluate(() => App.verbRound()); ok((await p.$$(".mqo")).length === 4, "verb round");
  await p.evaluate(() => App.mqExit()); await p.evaluate(() => App.games()); ok((await p.textContent("#mbox")).includes("Tagesspiele"), "games sheet");
  await p.evaluate(() => App.closeModal()); await p.evaluate(() => App.setLvl("A1")); await p.evaluate(() => App.train("s", 0));
  const F = await p.evaluate(() => App._state() && document.querySelectorAll(".finp").length); ok(F === 5, "A1 form has 5 blanks");
  await p.click("text=Prüfen"); ok((await txt()).includes("richtig"), "form checked");
  p._say = "Ich heiße Muhammad und komme aus Ägypten.";
  await p.evaluate(() => App.train("sp", 0)); await p.click("text=Prüfung starten");
  for (let i = 0; i < 10; i++) { const b = await p.$("#simbox button:has-text(\"Antworten\")"); if (!b) break; await b.click(); await p.waitForTimeout(30); }
  await p.waitForSelector(".smart"); ok((await txt()).includes("Smarte Korrektur"), "speaking simulation + smart correction");
  await p.evaluate(() => App.analysis()); ok((await txt()).includes("Meine Analyse"), "analysis page");
  await p.evaluate(() => App.wordDetail("aufstehen")); const wd = await p.textContent("#mbox");
  ok(/Verbkonjugation/.test(wd) && /aufgestanden/.test(wd) && /sein/.test(wd) && /Trennbar/.test(wd) && /Schließen/.test(wd), "word detail: verb sheet");
  await p.evaluate(() => App.wordDetail("der Lebenslauf")); ok(/Nomen/.test(await p.textContent("#mbox")) && /maskulin/.test(await p.textContent("#mbox")), "word detail: noun sheet");
  await p.click("#mbox button:has-text(\"Schließen\")");
  ok(await p.evaluate(() => TOP1000.length) === 1000, "top list has 1000 words");
  await p.evaluate(() => App.go("top")); ok((await p.$$(".tprow")).length === 100, "top: 100 rows per block");
  await p.click(".tprow >> nth=0 >> .tpk"); ok(await p.evaluate(() => App._state().tk[0] === 1), "top: mark known");
  await p.fill("#tpq", "appointment"); ok((await txt()).includes("Termin"), "top: search");
  await p.fill("#tpq", ""); await p.click(".tprow >> nth=1 >> .tpw"); ok(/Häufigkeit/.test(await p.textContent("#mbox")), "top: word detail");
  await p.evaluate(() => App.closeModal()); await p.click('button:has-text("Quiz")'); await p.click("#tqo0"); ok(await p.$("#mbox .mqo.ok"), "top: quiz");
  await p.evaluate(() => App.closeModal());
  // new words from the flashcards arrive once; a deleted one stays deleted
  await p.evaluate(() => { const S = App._state(); S.notes = [{ id: 5000, t: "wort", de: "Die Batterie", en: "mine", d: "2026-01-01" }]; S.nseed = {}; App._noteSeed(); App.go("notizen"); });
  const seeded = await p.evaluate(() => [App._state().notes.length, App._newWords().length, App._state().notes.filter(x => /batterie/i.test(x.de)).length]);
  ok(seeded[0] === seeded[1] && seeded[2] === 1, "new words in Notizen, own word not doubled: " + seeded);
  ok((await p.textContent(".ncard .nde")) === "Die Batterie", "his own notes stay on top");
  ok((await txt()).includes("freedom") && (await txt()).includes("حرية") && (await txt()).includes("#Karten"), "word shows Arabic and English");
  ok(await p.evaluate(() => { const S = App._state(); S.notes = S.notes.filter(x => x.de !== "die Freiheit"); return App._noteSeed() === 0 && !S.notes.some(x => x.de === "die Freiheit"); }), "deleted word does not come back");
  ok(await p.evaluate(() => { const S = App._state(), D = KARTEN[0].c; D.push(["g", "Testwort", "das", "كلمة", "x"]); const n = App._noteSeed(); D.pop(); return n === 1 && S.notes.some(x => x.de === "das Testwort" && x.en === "كلمة" && x.tag === "Karten"); }), "a new flashcard word lands in Notizen by itself");
  await p.evaluate(() => { App._state().notes = []; });
  await p.evaluate(() => App.go("notizen")); ok((await txt()).includes("Meine Notizen"), "notes tab");
  await p.click(".nadd:has-text(\"Neu\")"); await p.fill("#nde", "Ich würde gern einen Termin vereinbaren."); await p.fill("#nen", "make an appointment"); await p.fill("#ntag", "Arzt"); await p.click('#mbox button:has-text("Speichern")');
  ok((await p.$$(".ncard")).length === 1 && (await txt()).includes("#Arzt"), "note saved");
  await p.click('.ncard [aria-label="Wichtig"]'); ok(await p.$(".ncard.npin"), "note pinned");
  ok(await p.evaluate(() => App._state().notes.length === 1), "note persisted in state");
  await p.route(/mymemory/, r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ responseData: { translatedText: "I am hungry." } }) }));
  await p.evaluate(() => { App._state().notes.push({ id: 2, t: "satz", de: "Ich habe Hunger.", en: "أنا جائع", d: "2026-12-17" }); App.notes(); });
  await p.click(".nqbtn"); await p.waitForSelector("#nqo0"); const pr = [];
  for (let i = 0; i < 2; i++) { pr.push(await p.textContent("#mbox .nqp") + (await p.$$eval("#mbox .mqo", e => e.map(x => x.textContent).join("|")))); await p.click("#nqo0"); await p.click("#nqn .btn"); }
  ok(!/[\u0600-\u06FF]/.test(pr.join("")) && /hungry|appointment/.test(pr.join("")), "quick quiz uses English only");
  ok((await p.textContent("#mbox")).includes("Ergebnis"), "quick quiz result");
  await p.evaluate(() => { App.closeModal(); const S = App._state(); S.notes = S.notes.filter(x => x.id !== 2); App.notes(); }); await p.unroute(/mymemory/);
  await p.route(/mymemory/, (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify({ responseData: { translatedText: "Do not forget the umbrella!" } }) }));
  await p.evaluate(() => { App._state().notes.push({ id: 9, t: "notiz", de: "Regenschirm nicht vergessen!", en: "لا تنسى المظلة", d: "2026-12-19" }); App.notes(); });
  await p.waitForFunction(() => /Do not forget the umbrella/.test(document.getElementById("nlist").textContent));
  ok((await p.textContent("#nlist")).includes("🇬🇧 Do not forget the umbrella!"), "every note gets an English line automatically");
  await p.evaluate(() => { const S = App._state(); S.notes = S.notes.filter((x) => x.id !== 9); App.notes(); }); await p.unroute(/mymemory/);
  await p.evaluate(() => App.onPhotoText(JSON.stringify({ ok: true, text: "", lines: ["ich möchte gern einen Termin verein-", "baren. Haben Sie am Montag Zeit?"] })));
  ok((await p.$$eval(".phtx", (e) => e.map((x) => x.value))).join("|") === "ich möchte gern einen Termin vereinbaren.|Haben Sie am Montag Zeit?", "photo: sentences read");
  ok(await p.evaluate(() => ["Terrnin", "Montaq", "rnöchte", "Kiihlschrank", "Bahnhof"].map((w) => App._fixWord(w)).join()) === "Termin,Montag,möchte,Kühlschrank,", "photo: misread words get fixes");
  await p.click(".phrow >> nth=1 >> .phck"); await p.click('#mbox .nchip:has-text("Wörter ·")'); await p.click('.phw:has(.phin[value="der Termin"]) .phck');
  await p.click('#mbox .btn:has-text("speichern")'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const n = App._state().notes; return n.some((x) => x.de === "Haben Sie am Montag Zeit?" && x.t === "satz" && x.tag === "Foto") && n.some((x) => x.de === "der Termin" && x.t === "wort"); }), "photo: picked sentence + word saved to Notizen");
  await p.evaluate(() => { const S = App._state(); S.notes = S.notes.filter((x) => x.tag !== "Foto"); App.notes(); });
  await p.click('.ncard [aria-label="Löschen"]'); await p.click('#mbox button:has-text("Löschen")'); ok((await p.$$(".ncard")).length === 0, "note deleted");
  await p.evaluate(() => App.setLvl("A2")); await p.unroute(/languagetool/);
  ok(errors.length === 0, "no JS errors: " + errors.join(" | "));
  await b.close();
  console.log(failed ? `❌ ${failed} failed` : "✅ robot finished everything");
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
