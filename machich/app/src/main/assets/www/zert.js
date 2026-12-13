// 🎯 Prüfungszentrum data — Redemittel phrase bank + Wordle words. Own selection of common German phrases.
var REDEMITTEL = [
  { k: "Schreiben", t: "Anrede", en: "Greeting", p: [
    ["Sehr geehrte Damen und Herren,", "Dear Sir or Madam,"], ["Sehr geehrter Herr Becker,", "Dear Mr Becker,"], ["Sehr geehrte Frau Klein,", "Dear Ms Klein,"],
    ["Liebe Julia, / Lieber Rami,", "Dear Julia / Rami (informal)"], ["Hallo zusammen,", "Hi everyone,"]] },
  { k: "Schreiben", t: "Einleitung", en: "Opening", p: [
    ["vielen Dank für Ihre E-Mail.", "thank you for your email."], ["ich schreibe Ihnen, weil …", "I'm writing to you because …"],
    ["ich möchte mich über … informieren.", "I'd like to find out about …"], ["leider muss ich Ihnen mitteilen, dass …", "unfortunately I have to tell you that …"],
    ["wie geht es dir? Mir geht es gut.", "how are you? I'm fine."]] },
  { k: "Schreiben", t: "Bitten & Fragen", en: "Requests & questions", p: [
    ["Könnten Sie mir bitte … schicken?", "Could you please send me …?"], ["Ich wäre Ihnen dankbar, wenn …", "I'd be grateful if …"],
    ["Kannst du mir bitte helfen?", "Can you help me please?"], ["Ich hätte gern Informationen über …", "I'd like information about …"],
    ["Wie viel kostet …?", "How much does … cost?"], ["Bis wann muss ich mich anmelden?", "By when do I have to register?"]] },
  { k: "Schreiben", t: "Absagen & Entschuldigen", en: "Declining & apologising", p: [
    ["Es tut mir leid, aber …", "I'm sorry, but …"], ["Leider kann ich am Samstag nicht kommen, weil …", "Unfortunately I can't come on Saturday because …"],
    ["Entschuldigen Sie bitte die Verspätung.", "Please excuse the delay."], ["Können wir einen neuen Termin finden?", "Can we find a new appointment?"]] },
  { k: "Schreiben", t: "Vorschläge", en: "Suggestions", p: [
    ["Wie wäre es mit …?", "How about …?"], ["Ich schlage vor, dass wir …", "I suggest that we …"], ["Hast du am Freitag Zeit?", "Are you free on Friday?"],
    ["Wir könnten zusammen …", "We could … together"]] },
  { k: "Schreiben", t: "Schluss", en: "Closing", p: [
    ["Ich freue mich auf Ihre Antwort.", "I look forward to your reply."], ["Vielen Dank im Voraus.", "Thanks in advance."],
    ["Mit freundlichen Grüßen", "Kind regards (formal)"], ["Viele Grüße / Liebe Grüße", "Best wishes / Love (informal)"], ["Bis bald!", "See you soon!"]] },
  { k: "Sprechen", t: "Meinung sagen", en: "Giving an opinion", p: [
    ["Ich finde, dass …", "I think that …"], ["Meiner Meinung nach …", "In my opinion …"], ["Ich glaube, …", "I believe …"],
    ["Für mich ist wichtig, dass …", "For me it's important that …"], ["Ein Vorteil ist, … Ein Nachteil ist, …", "One advantage is … A disadvantage is …"]] },
  { k: "Sprechen", t: "Zustimmen & Widersprechen", en: "Agreeing & disagreeing", p: [
    ["Da hast du recht.", "You're right."], ["Das sehe ich auch so.", "I see it that way too."], ["Gute Idee!", "Good idea!"],
    ["Das sehe ich anders.", "I see that differently."], ["Ja, aber …", "Yes, but …"], ["Ich bin nicht sicher, ob …", "I'm not sure whether …"]] },
  { k: "Sprechen", t: "Nachfragen", en: "Asking back", p: [
    ["Wie bitte?", "Pardon?"], ["Können Sie das bitte wiederholen?", "Could you repeat that please?"], ["Was meinen Sie mit …?", "What do you mean by …?"],
    ["Habe ich das richtig verstanden: …?", "Did I understand correctly: …?"]] },
  { k: "Sprechen", t: "Planen & Aushandeln", en: "Planning together", p: [
    ["Wann hast du Zeit?", "When are you free?"], ["Am Samstag kann ich leider nicht.", "Unfortunately I can't on Saturday."], ["Passt dir Sonntag um zehn?", "Does Sunday at ten suit you?"],
    ["Wer kauft was?", "Who buys what?"], ["Dann machen wir es so.", "Then let's do it that way."]] },
  { k: "Sprechen", t: "Präsentieren (B1)", en: "Presenting (B1)", p: [
    ["Ich möchte heute über … sprechen.", "Today I'd like to talk about …"], ["Zuerst …, dann …, zum Schluss …", "First …, then …, finally …"],
    ["In meinem Heimatland ist das so: …", "In my home country it's like this: …"], ["Ich persönlich habe gute Erfahrungen mit … gemacht.", "Personally I've had good experiences with …"],
    ["Vielen Dank fürs Zuhören. Haben Sie Fragen?", "Thanks for listening. Any questions?"]] }];

var WORDLE_WORDS = (function () {
  var seen = {}, out = [];
  // curated answer list: only real nouns/adjectives/verbs that are exactly 5 letters
  "APFEL BLUME ESSEN LEBEN FRAGE KATZE TISCH STUHL KARTE LAMPE BRIEF HOTEL SONNE REGEN WOLKE NACHT ABEND STADT KÜCHE PAUSE KLEID SCHUH FARBE ZEBRA BIRNE TRAUM GLÜCK KRANK MUSIK GABEL WOCHE MONAT KASSE PREIS MARKT LADEN KUNDE PLATZ GLEIS REISE SPORT SPIEL SEITE LESEN HÖREN SAGEN GEHEN HABEN MÜTZE JACKE PAKET BLATT BLÜTE STERN WIESE BERGE FLUSS INSEL WÄRME KÄLTE HONIG MILCH WURST SUPPE NUDEL SALAT GURKE TASSE SEIFE DECKE REGAL HANDY ONKEL TANTE VATER NAMEN ALTER HAARE AUGEN HÄNDE BEINE BAUCH LINKS UNTEN VORNE SECHS KLEIN LANGE SCHÖN LEISE RUHIG STARK BRAUN BUNTE MUTIG NETTE TOLLE SUPER PRIMA FIRMA MIETE NEBEN FREIE LERNE KOMMT WOHNE TANTE HOSEN SOCKE TÜREN KONTO".split(" ").forEach(function (w) {
    if (/^[A-ZÄÖÜ]{5}$/.test(w) && !seen[w]) { seen[w] = 1; out.push(w); }
  });
  return out;
})();
