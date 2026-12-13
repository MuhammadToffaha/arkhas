// 🇦🇹 ÖSD Zertifikat A1 — tests 2–5. Own texts in the real format.
// Lesen: Anzeigen zuordnen 1–6 (5) · Drei Anzeigen Ja/Nein (6) · Schilder zuordnen 1–6 (5). Hören: Dialoge → Fotos A–F (5) · Notizen (5) · Umfrage (5). Schreiben 2 · Sprechen 3.
(function () {
  var JN = ["Ja", "Nein"], N6 = ["1", "2", "3", "4", "5", "6"];
  var MIN = { lesen: 30, hoeren: 20, schreiben: 20, sprechen: 15 };
  function T(n, o) { o.id = "oa1-" + n; o.org = "oesd"; o.lv = "A1"; o.name = "ÖSD A1 · Test " + n; o.min = MIN; window.MADD(o); }
  function ph(list) { return list.map(function (x, i) { return "ABCDEF"[i] + " " + x; }); }

  T(2, {
    lesen: [
      { teil: "Teil 1 — Anzeigen zuordnen", info: "Welche Anzeige (1–6) passt? Eine Anzeige passt nicht.", text: "1) Deutschkurs am Abend, 2× pro Woche\n2) Gebrauchtes Fahrrad, 50 €\n3) Babysitterin sucht Arbeit, Wochenende\n4) Zimmer frei in Wien, ab Mai\n5) Gitarrenunterricht für Kinder\n6) Computerhilfe zu Hause",
        en: "1) evening German course 2) used bike €50 3) babysitter seeks weekend work 4) room free in Vienna from May 5) guitar for kids 6) computer help at home",
        q: [["Ihr Laptop funktioniert nicht.", "Laptop not working.", N6, 5], ["Sie möchten am Samstag ins Kino, Ihr Kind ist 3.", "Cinema Saturday, child is 3.", N6, 2], ["Sie arbeiten tagsüber und möchten Deutsch lernen.", "Work days, want to learn German.", N6, 0], ["Sie ziehen nach Wien.", "Moving to Vienna.", N6, 3], ["Ihre Tochter möchte Musik machen.", "Daughter wants to make music.", N6, 4]] },
      { teil: "Teil 2 — Drei Anzeigen: Ja oder Nein?", info: "Ja oder Nein?", text: "A) Café Mozart: Frühstück jeden Tag 7–11 Uhr, am Sonntag Buffet für 14 €.\nB) Schwimmkurs für Erwachsene: 8 Termine, Dienstag 19 Uhr, 60 €. Anmeldung im Bad.\nC) Bücherflohmarkt in der Bibliothek: alle Bücher 1 €, Samstag 10–15 Uhr.",
        en: "A) Café Mozart breakfast daily 7–11, Sunday buffet €14. B) adult swimming 8 sessions Tue 7 pm €60, register at the pool. C) library book flea market, all books €1, Sat 10–3.",
        q: [["Im Café gibt es jeden Tag Frühstück.", "Breakfast every day.", JN, 0], ["Das Buffet ist am Samstag.", "Buffet on Saturday.", JN, 1], ["Der Schwimmkurs ist am Abend.", "Course is in the evening.", JN, 0], ["Man meldet sich online an.", "Register online.", JN, 1], ["Ein Buch kostet einen Euro.", "A book costs €1.", JN, 0], ["Der Flohmarkt ist am Sonntag.", "Flea market on Sunday.", JN, 1]] },
      { teil: "Teil 3 — Schilder: Im Supermarkt", info: "Welches Schild (1–6) passt? Ein Schild passt nicht.", text: "1) Kasse 3: nur Kartenzahlung\n2) Pfandautomat: Flaschen hier zurückgeben\n3) Heute frisch: Brot aus der eigenen Bäckerei\n4) Bitte keine Hunde!\n5) Ausgang – kein Eingang\n6) Kundentoilette im 1. Stock",
        en: "1) till 3 card only 2) deposit machine 3) fresh bread today 4) no dogs 5) exit – no entry 6) customer toilet 1st floor",
        q: [["Sie haben leere Flaschen.", "You have empty bottles.", N6, 1], ["Sie haben nur Bargeld. Wo nicht zahlen?", "Cash only – where not to pay?", N6, 0], ["Sie suchen eine Toilette.", "You need a toilet.", N6, 5], ["Sie möchten frisches Brot.", "You want fresh bread.", N6, 2], ["Sie möchten mit Ihrem Hund einkaufen.", "Shop with your dog.", N6, 3]] }],
    hoeren: [
      { teil: "Teil 1 — Dialoge und Fotos", info: "Welches Foto passt? (A–F, eins passt nicht)", items: [
        ["Frau: Ein Kilo Äpfel, bitte. Mann: Die roten oder die grünen?", "A kilo of apples – red or green?", "Wo?", "Where?", ph(["Markt", "Arzt", "Kino", "Hotel", "Schule", "Bank"]), 0],
        ["Mann: Ich habe ein Zimmer reserviert, auf den Namen Berger. Frau: Zimmer 12, hier ist der Schlüssel.", "I reserved a room – Berger. Room 12, here's the key.", "Wo?", "Where?", ph(["Markt", "Arzt", "Kino", "Hotel", "Schule", "Bank"]), 3],
        ["Frau: Zwei Karten für den Film um acht, bitte.", "Two tickets for the 8 o'clock film.", "Wo?", "Where?", ph(["Markt", "Arzt", "Kino", "Hotel", "Schule", "Bank"]), 2],
        ["Mann: Wo tut es weh? Frau: Hier am Bauch.", "Where does it hurt? Here, my stomach.", "Wo?", "Where?", ph(["Markt", "Arzt", "Kino", "Hotel", "Schule", "Bank"]), 1],
        ["Frau: Ich möchte 200 Euro abheben. Mann: Bitte unterschreiben Sie hier.", "I'd like to withdraw €200. Sign here.", "Wo?", "Where?", ph(["Markt", "Arzt", "Kino", "Hotel", "Schule", "Bank"]), 5]] },
      { teil: "Teil 2 — Nachricht: Abholung vom Bahnhof", info: "Ergänzen Sie die Notizen. Zweimal.", items: [
        ["Hallo, hier ist Tante Rosa. Ich komme am Sonntag mit dem Zug aus Graz.", "Aunt Rosa arrives Sunday by train from Graz.", "Tag: …", "Day: …", ["Samstag", "Sonntag", "Montag"], 1],
        ["Der Zug kommt um 16:45 Uhr an.", "Train arrives 4:45 pm.", "Ankunft: …", "Arrival: …", ["14:45", "16:45", "18:45"], 1],
        ["Gleis 7.", "Platform 7.", "Gleis: …", "Platform: …", ["1", "7", "17"], 1],
        ["Ich habe einen großen roten Koffer.", "I have a big red suitcase.", "Koffer: …", "Suitcase: …", ["rot", "blau", "schwarz"], 0],
        ["Ich bleibe eine Woche. Bis Sonntag!", "Staying a week.", "Wie lange?", "How long?", ["3 Tage", "1 Woche", "2 Wochen"], 1]] },
      { teil: "Teil 3 — Umfrage: Wie kommen Sie zur Arbeit?", info: "a, b oder c?", items: [
        ["Ich fahre jeden Tag mit dem Rad, auch im Winter.", "Bike every day, even in winter.", "Person 1", "Person 1", ["Fahrrad", "Auto", "Bus"], 0],
        ["Ich wohne nah, ich gehe zu Fuß.", "I live close, I walk.", "Person 2", "Person 2", ["zu Fuß", "Zug", "Taxi"], 0],
        ["Ich brauche das Auto, ich arbeite auf dem Land.", "Need the car, I work in the country.", "Person 3", "Person 3", ["Bus", "Auto", "Rad"], 1],
        ["Ich nehme die U-Bahn, das geht schnell.", "I take the underground – fast.", "Person 4", "Person 4", ["U-Bahn", "Auto", "Fahrrad"], 0],
        ["Ich fahre mit dem Bus und lese dabei.", "Bus, reading on the way.", "Person 5", "Person 5", ["Zug", "Bus", "zu Fuß"], 1]] }],
    schreiben: [
      { teil: "Teil 1 — Nachricht an eine Freundin (ca. 30 Wörter)", task: "Sie sind krank und können morgen nicht zum Deutschkurs. Schreiben Sie Ihrer Freundin Eva:\n• Was ist los?\n• Fragen Sie nach den Hausaufgaben.\n• Wann kommen Sie wieder?", taskEn: "Ill, can't go to class tomorrow. Write to Eva: what's wrong, ask about homework, when you're back.",
        points: ["Was ist los", "Hausaufgaben", "Wann wieder", "Anrede + Gruß"], min: 25,
        m: "Liebe Eva, ich bin krank und habe Fieber. Ich kann morgen nicht zum Kurs kommen. Kannst du mir bitte die Hausaufgaben schicken? Ich komme am Montag wieder. Liebe Grüße, Muhammad", mEn: "Ill with fever, can't come tomorrow; send homework please; back Monday." },
      { teil: "Teil 2 — Antwort auf eine E-Mail (ca. 30 Wörter)", task: "Ihr Nachbar Herr Huber fragt: „Können Sie am Wochenende meine Blumen gießen? Ich bin in Salzburg.“ Antworten Sie:\n• Ja oder nein?\n• Wann holen Sie den Schlüssel?\n• Gute Reise wünschen.", taskEn: "Neighbour asks you to water flowers at the weekend. Reply yes/no, when you collect the key, wish a good trip.",
        points: ["Antwort", "Schlüssel", "Gute Reise", "Anrede + Gruß"], min: 25,
        m: "Lieber Herr Huber, ja, das mache ich gern. Ich hole den Schlüssel am Freitag um 18 Uhr bei Ihnen ab. Ich wünsche Ihnen eine gute Reise nach Salzburg! Viele Grüße, Muhammad", mEn: "Yes, gladly; I'll collect the key Friday 6 pm; good trip!" }],
    sprechen: [
      { teil: "Teil 1 — Sich vorstellen (4 von 6 Themen)", info: "Talk about 4 topics.", topic: "Erzählen Sie über sich.", topicEn: "Talk about yourself.", prompts: ["Name / Land", "Wohnung", "Arbeit", "Freunde", "Essen", "Wochenende"],
        m: "Ich heiße Muhammad und komme aus Ägypten. Ich wohne in einer Wohnung mit Garten. Ich arbeite in der IT. Am Wochenende gehe ich mit meinen Kindern schwimmen.", mEn: "Muhammad from Egypt, flat with garden, IT, weekend swimming with kids." },
      { teil: "Teil 2 — Bild beschreiben: Im Park", info: "Describe the picture.", topic: "Bild: Eine Familie macht ein Picknick im Park", topicEn: "Picture: family picnic in the park", prompts: ["Was sehen Sie?", "Was essen die Leute?", "Was machen Sie im Park?"],
        m: "Ich sehe eine Familie im Park. Sie sitzen auf einer Decke und essen Brot und Obst. Die Kinder spielen Ball. Im Park gehe ich gern spazieren.", mEn: "Family on a blanket eating bread and fruit; kids play ball; I like walking in the park." },
      { teil: "Teil 3 — Rollenspiel: Im Hotel", info: "Say each line.", cards: [["Zimmer buchen", "Ich möchte ein Doppelzimmer für zwei Nächte, bitte.", "A double room for two nights, please."], ["Nach Frühstück fragen", "Wann gibt es Frühstück?", "When is breakfast?"], ["Um Hilfe bitten", "Können Sie mir bitte ein Taxi rufen?", "Could you call me a taxi?"]] }] });

  T(3, {
    lesen: [
      { teil: "Teil 1 — Anzeigen zuordnen", info: "Welche Anzeige (1–6) passt?", text: "1) Friseur: Kinderhaarschnitt 12 €\n2) Wohnungsreinigung, auch Fenster\n3) Spanischkurs für Anfänger\n4) Kinderwagen zu verkaufen\n5) Fahrrad-Reparatur schnell\n6) Mittagstisch: Suppe + Brot 5 €",
        en: "1) kids' haircut €12 2) flat cleaning, windows too 3) Spanish for beginners 4) pram for sale 5) quick bike repair 6) lunch: soup + bread €5",
        q: [["Ihr Fahrrad ist kaputt.", "Bike broken.", N6, 4], ["Sie möchten billig zu Mittag essen.", "Cheap lunch.", N6, 5], ["Ihr Sohn braucht einen neuen Haarschnitt.", "Son needs haircut.", N6, 0], ["Sie fahren im Sommer nach Spanien.", "Summer in Spain.", N6, 2], ["Sie haben keine Zeit zum Putzen.", "No time to clean.", N6, 1]] },
      { teil: "Teil 2 — Drei Anzeigen: Ja oder Nein?", info: "Ja oder Nein?", text: "A) Kinderfest im Stadtpark: Sonntag 14–18 Uhr, Eintritt frei, Hüpfburg und Kinderschminken.\nB) Yoga am Morgen: Mo, Mi, Fr 7 Uhr im Gemeindehaus. Matte mitbringen! 5 € pro Stunde.\nC) Wohnung zu vermieten: 1 Zimmer, Küche, Bad, 420 €, nahe Uni, ab sofort.",
        en: "A) kids' fest Sunday 2–6, free, bouncy castle, face paint. B) morning yoga Mon/Wed/Fri 7 am, bring mat, €5/hour. C) 1-room flat, €420, near uni, available now.",
        q: [["Das Kinderfest kostet Eintritt.", "Kids' fest costs entry.", JN, 1], ["Das Fest ist am Nachmittag.", "Fest in the afternoon.", JN, 0], ["Yoga ist dreimal pro Woche.", "Yoga three times a week.", JN, 0], ["Die Matte bekommt man dort.", "Mat provided.", JN, 1], ["Die Wohnung ist in der Nähe der Uni.", "Flat near the uni.", JN, 0], ["Die Wohnung ist erst im Sommer frei.", "Flat free only in summer.", JN, 1]] },
      { teil: "Teil 3 — Schilder: Im Krankenhaus", info: "Welches Schild (1–6) passt?", text: "1) Besuchszeit: 14–19 Uhr\n2) Notaufnahme – 24 Stunden\n3) Handy bitte ausschalten\n4) Cafeteria im Erdgeschoss\n5) Kinderstation: 3. Stock\n6) Parkplatz nur für Patienten",
        en: "1) visiting 2–7 pm 2) A&E 24h 3) switch off phones 4) cafeteria GF 5) children's ward 3rd floor 6) parking patients only",
        q: [["Ihr Neffe liegt im Krankenhaus. Welcher Stock?", "Your nephew is in hospital – which floor?", N6, 4], ["Wann darf man Patienten besuchen?", "When can you visit?", N6, 0], ["Es ist Nacht und Sie haben sich verletzt.", "Night, you're injured.", N6, 1], ["Sie möchten einen Kaffee.", "You want coffee.", N6, 3], ["Ihr Telefon klingelt.", "Your phone rings.", N6, 2]] }],
    hoeren: [
      { teil: "Teil 1 — Dialoge und Fotos", info: "Welches Foto passt?", items: [
        ["Mann: Eine Briefmarke nach Ägypten, bitte. Frau: Das macht 1,80.", "A stamp to Egypt, €1.80.", "Wo?", "Where?", ph(["Post", "Bäckerei", "Bahnhof", "Apotheke", "Restaurant", "Schuhgeschäft"]), 0],
        ["Frau: Die Schuhe sind zu klein. Haben Sie Größe 39?", "Shoes too small – size 39?", "Wo?", "Where?", ph(["Post", "Bäckerei", "Bahnhof", "Apotheke", "Restaurant", "Schuhgeschäft"]), 5],
        ["Mann: Die Speisekarte, bitte. Und ein Wasser.", "The menu please, and a water.", "Wo?", "Where?", ph(["Post", "Bäckerei", "Bahnhof", "Apotheke", "Restaurant", "Schuhgeschäft"]), 4],
        ["Frau: Sechs Brötchen und ein Vollkornbrot.", "Six rolls and wholemeal bread.", "Wo?", "Where?", ph(["Post", "Bäckerei", "Bahnhof", "Apotheke", "Restaurant", "Schuhgeschäft"]), 1],
        ["Mann: Wann fährt der nächste Zug nach Linz?", "Next train to Linz?", "Wo?", "Where?", ph(["Post", "Bäckerei", "Bahnhof", "Apotheke", "Restaurant", "Schuhgeschäft"]), 2]] },
      { teil: "Teil 2 — Nachricht: Kursänderung", info: "Ergänzen Sie die Notizen. Zweimal.", items: [
        ["Hallo, hier ist die Sprachschule. Ihr Kurs beginnt nicht am Montag, sondern am Mittwoch.", "Course starts Wednesday, not Monday.", "Kursbeginn: …", "Course start: …", ["Montag", "Mittwoch", "Freitag"], 1],
        ["Der Kurs ist von 18 bis 20 Uhr.", "6–8 pm.", "Uhrzeit: …", "Time: …", ["16–18 Uhr", "18–20 Uhr", "20–22 Uhr"], 1],
        ["Der Raum ist jetzt Nummer 5 im ersten Stock.", "Room 5, first floor.", "Raum: …", "Room: …", ["3", "5", "15"], 1],
        ["Das Buch kostet 25 Euro.", "The book costs €25.", "Buch: …", "Book: …", ["15 €", "25 €", "35 €"], 1],
        ["Ihre Lehrerin heißt Frau Novak.", "Your teacher is Ms Novak.", "Lehrerin: …", "Teacher: …", ["Frau Nowak", "Frau Novak", "Frau Neumann"], 1]] },
      { teil: "Teil 3 — Umfrage: Was essen Sie zum Frühstück?", info: "a, b oder c?", items: [
        ["Ich esse Müsli mit Joghurt.", "Muesli with yoghurt.", "Person 1", "Person 1", ["Müsli", "Brot", "Eier"], 0],
        ["Bei mir gibt es nur Kaffee, ich habe keinen Hunger.", "Just coffee.", "Person 2", "Person 2", ["Tee", "Kaffee", "Saft"], 1],
        ["Ich esse gern Brot mit Käse und Tomaten.", "Bread with cheese and tomatoes.", "Person 3", "Person 3", ["Brot", "Obst", "Kuchen"], 0],
        ["Am Wochenende mache ich Eier mit Speck.", "Weekend eggs and bacon.", "Person 4", "Person 4", ["Pfannkuchen", "Eier", "Müsli"], 1],
        ["Ich trinke einen Smoothie mit Banane.", "Banana smoothie.", "Person 5", "Person 5", ["Smoothie", "Milch", "Kakao"], 0]] }],
    schreiben: [
      { teil: "Teil 1 — Nachricht an einen Freund (ca. 30 Wörter)", task: "Sie haben eine neue Wohnung. Schreiben Sie Ihrem Freund Jakob:\n• Wo ist die Wohnung?\n• Wie ist sie?\n• Laden Sie ihn ein.", taskEn: "New flat. Write to Jakob: where, what's it like, invite him.",
        points: ["Wo", "Wie", "Einladung", "Anrede + Gruß"], min: 25,
        m: "Lieber Jakob, ich habe eine neue Wohnung in der Stadtmitte! Sie ist groß und hell und hat einen Balkon. Komm doch am Samstag zum Kaffee. Ich freue mich! Viele Grüße, Muhammad", mEn: "New flat downtown; big, bright, balcony; come for coffee Saturday." },
      { teil: "Teil 2 — Antwort an die Kollegin (ca. 30 Wörter)", task: "Ihre Kollegin Maria fragt: „Gehen wir am Freitag zusammen essen?“ Antworten Sie:\n• Danke\n• Wann haben Sie Zeit?\n• Welches Restaurant?", taskEn: "Maria asks to eat together Friday. Thank her, say when, suggest a restaurant.",
        points: ["Dank", "Zeit", "Restaurant", "Anrede + Gruß"], min: 25,
        m: "Liebe Maria, danke für die Einladung! Am Freitag habe ich ab 13 Uhr Zeit. Gehen wir zum Italiener am Marktplatz? Die Pizza dort ist super. Bis Freitag! Muhammad", mEn: "Thanks! Free from 1 pm Friday; Italian on the market square?" }],
    sprechen: [
      { teil: "Teil 1 — Sich vorstellen (4 von 6 Themen)", info: "Talk about 4 topics.", topic: "Erzählen Sie über sich.", topicEn: "Talk about yourself.", prompts: ["Herkunft", "Familie", "Sprachen", "Hobby", "Lieblingsessen", "Reisen"],
        m: "Ich komme aus Kairo. Ich habe drei Söhne. Ich spreche Arabisch, Englisch und Deutsch. Mein Lieblingsessen ist Fisch mit Reis.", mEn: "From Cairo, three sons, Arabic/English/German, favourite food fish with rice." },
      { teil: "Teil 2 — Bild beschreiben: Am Bahnhof", info: "Describe the picture.", topic: "Bild: Ein Mann mit Koffer schaut auf die Abfahrtstafel", topicEn: "Picture: man with suitcase looks at departure board", prompts: ["Was sehen Sie?", "Wohin fährt der Mann vielleicht?", "Fahren Sie gern Zug?"],
        m: "Ich sehe einen Mann mit einem großen Koffer am Bahnhof. Er schaut auf die Tafel. Vielleicht fährt er in den Urlaub. Ich fahre gern Zug, weil ich lesen kann.", mEn: "Man with suitcase reads the board; maybe going on holiday; I like trains – I can read." },
      { teil: "Teil 3 — Rollenspiel: Im Kleidergeschäft", info: "Say each line.", cards: [["Nach Größe fragen", "Haben Sie diese Jacke auch in Größe L?", "Do you have this jacket in L?"], ["Preis fragen", "Was kostet die Hose?", "How much are the trousers?"], ["Anprobieren", "Kann ich das bitte anprobieren?", "Can I try this on?"]] }] });

  T(4, {
    lesen: [
      { teil: "Teil 1 — Anzeigen zuordnen", info: "Welche Anzeige (1–6) passt?", text: "1) Hundeschule: Kurse für junge Hunde\n2) Umzugshilfe mit Transporter\n3) Tanzkurs für Paare, freitags\n4) Nachhilfe Mathematik\n5) Gebrauchte Waschmaschine, 90 €\n6) Kochkurs: Österreichische Küche",
        en: "1) dog school for puppies 2) moving help with van 3) couples' dance Fridays 4) maths tutoring 5) used washing machine €90 6) Austrian cooking course",
        q: [["Sie möchten Wiener Schnitzel kochen lernen.", "Learn to cook Wiener Schnitzel.", N6, 5], ["Sie haben einen kleinen Hund.", "You have a puppy.", N6, 0], ["Ihr Sohn hat schlechte Noten in Mathe.", "Son bad at maths.", N6, 3], ["Sie ziehen um und haben kein Auto.", "Moving, no car.", N6, 1], ["Sie und Ihr Mann möchten zusammen etwas lernen.", "You and husband want to learn something together.", N6, 2]] },
      { teil: "Teil 2 — Drei Anzeigen: Ja oder Nein?", info: "Ja oder Nein?", text: "A) Stadtführung durch Salzburg: täglich 10 Uhr, Treffpunkt Mozartplatz, 2 Stunden, 15 €.\nB) Pizzeria Roma: Montag Ruhetag, sonst 11–23 Uhr. Lieferung ab 20 € gratis.\nC) Fundbüro: Öffnungszeiten Mo–Do 8–12 Uhr. Bitte Ausweis mitbringen.",
        en: "A) Salzburg city tour daily 10 am, Mozartplatz, 2 h, €15. B) Pizzeria closed Mondays, otherwise 11–11; free delivery from €20. C) lost property Mon–Thu 8–12, bring ID.",
        q: [["Die Stadtführung ist jeden Tag.", "Tour every day.", JN, 0], ["Die Führung dauert eine Stunde.", "Tour takes one hour.", JN, 1], ["Die Pizzeria ist am Montag zu.", "Pizzeria closed Monday.", JN, 0], ["Lieferung ist immer kostenlos.", "Delivery always free.", JN, 1], ["Das Fundbüro ist am Freitag offen.", "Lost property open Friday.", JN, 1], ["Man braucht einen Ausweis.", "You need ID.", JN, 0]] },
      { teil: "Teil 3 — Schilder: Am Bahnhof", info: "Welches Schild (1–6) passt?", text: "1) Fahrkarten nur am Automaten\n2) Gleis 4: Zug nach Graz fällt aus\n3) Rauchen nur in der gelben Zone\n4) Gepäckschließfächer\n5) Information und Fundsachen\n6) Achtung: Zug fährt durch",
        en: "1) tickets at machines only 2) platform 4: Graz train cancelled 3) smoking in yellow zone only 4) luggage lockers 5) info and lost items 6) caution: train passing",
        q: [["Sie wollen nach Graz fahren.", "You want to go to Graz.", N6, 1], ["Sie möchten eine Zigarette rauchen.", "You want to smoke.", N6, 2], ["Sie haben Ihre Mütze verloren.", "Lost your cap.", N6, 4], ["Sie brauchen ein Ticket.", "You need a ticket.", N6, 0], ["Wohin mit dem schweren Koffer?", "Where to put the heavy suitcase?", N6, 3]] }],
    hoeren: [
      { teil: "Teil 1 — Dialoge und Fotos", info: "Welches Foto passt?", items: [
        ["Frau: Ich brauche etwas gegen Kopfschmerzen.", "Something for a headache.", "Wo?", "Where?", ph(["Apotheke", "Friseur", "Supermarkt", "Kino", "Büro", "Spielplatz"]), 0],
        ["Mann: Bitte nur die Seiten kürzer.", "Just shorter at the sides.", "Wo?", "Where?", ph(["Apotheke", "Friseur", "Supermarkt", "Kino", "Büro", "Spielplatz"]), 1],
        ["Kind: Papa, noch einmal rutschen!", "Dad, slide again!", "Wo?", "Where?", ph(["Apotheke", "Friseur", "Supermarkt", "Kino", "Büro", "Spielplatz"]), 5],
        ["Frau: Wo finde ich die Milch? Mann: Gang drei, ganz hinten.", "Where's the milk? Aisle three.", "Wo?", "Where?", ph(["Apotheke", "Friseur", "Supermarkt", "Kino", "Büro", "Spielplatz"]), 2],
        ["Mann: Können Sie bitte die Präsentation drucken? Frau: Ja, sofort.", "Can you print the presentation?", "Wo?", "Where?", ph(["Apotheke", "Friseur", "Supermarkt", "Kino", "Büro", "Spielplatz"]), 4]] },
      { teil: "Teil 2 — Nachricht: Geburtstagsfeier", info: "Ergänzen Sie die Notizen. Zweimal.", items: [
        ["Hallo, hier ist Lisa. Ich feiere am Samstag meinen 30. Geburtstag.", "Lisa's 30th on Saturday.", "Lisa wird …", "Lisa turns …", ["13", "30", "33"], 1],
        ["Die Party beginnt um 20 Uhr.", "Party starts 8 pm.", "Beginn: …", "Start: …", ["18 Uhr", "19 Uhr", "20 Uhr"], 2],
        ["Wir feiern im Café Sonne am Kirchplatz.", "At Café Sonne, Kirchplatz.", "Ort: Café …", "Place: Café …", ["Sonne", "Mond", "Stern"], 0],
        ["Bitte bring etwas zu trinken mit.", "Bring something to drink.", "Mitbringen: …", "Bring: …", ["Essen", "Getränke", "Musik"], 1],
        ["Ruf mich bis Donnerstag an.", "Call me by Thursday.", "Anrufen bis …", "Call by …", ["Mittwoch", "Donnerstag", "Freitag"], 1]] },
      { teil: "Teil 3 — Umfrage: Was machen Sie im Urlaub?", info: "a, b oder c?", items: [
        ["Ich fahre jedes Jahr ans Meer.", "Every year to the sea.", "Person 1", "Person 1", ["Meer", "Berge", "Stadt"], 0],
        ["Ich wandere gern in den Bergen.", "I hike in the mountains.", "Person 2", "Person 2", ["Strand", "Berge", "Museum"], 1],
        ["Ich besuche meine Familie in der Türkei.", "Visit family in Turkey.", "Person 3", "Person 3", ["Familie", "Freunde", "Hotel"], 0],
        ["Ich bleibe zu Hause und lese viel.", "Stay home and read.", "Person 4", "Person 4", ["reisen", "zu Hause", "arbeiten"], 1],
        ["Ich mache eine Städtereise nach Paris.", "City trip to Paris.", "Person 5", "Person 5", ["Paris", "Rom", "Wien"], 0]] }],
    schreiben: [
      { teil: "Teil 1 — Nachricht an eine Freundin (ca. 30 Wörter)", task: "Sie möchten mit Ihrer Freundin Julia am Wochenende einen Ausflug machen. Schreiben Sie:\n• Wohin?\n• Wann?\n• Was soll sie mitbringen?", taskEn: "Plan a weekend trip with Julia: where, when, what to bring.",
        points: ["Wohin", "Wann", "Mitbringen", "Anrede + Gruß"], min: 25,
        m: "Liebe Julia, hast du am Sonntag Zeit? Wir könnten an den See fahren. Wir treffen uns um 10 Uhr am Bahnhof. Bring bitte deine Badesachen mit! Liebe Grüße, Muhammad", mEn: "Sunday to the lake? Meet 10 at the station; bring swimwear." },
      { teil: "Teil 2 — Antwort an die Schule (ca. 30 Wörter)", task: "Die Schule Ihres Kindes lädt zum Elternabend am Dienstag um 19 Uhr ein. Antworten Sie:\n• Kommen Sie?\n• Mit wem?\n• Stellen Sie eine Frage.", taskEn: "School invites to parents' evening Tue 7 pm. Reply: coming? with whom? ask a question.",
        points: ["Zusage/Absage", "Mit wem", "Frage", "Anrede + Gruß"], min: 25,
        m: "Sehr geehrte Frau Berg, vielen Dank für die Einladung. Ich komme gern mit meiner Frau zum Elternabend. Wie lange dauert der Abend? Mit freundlichen Grüßen, Muhammad Toffaha", mEn: "Coming with my wife; how long will it take?" }],
    sprechen: [
      { teil: "Teil 1 — Sich vorstellen (4 von 6 Themen)", info: "Talk about 4 topics.", topic: "Erzählen Sie über sich.", topicEn: "Talk about yourself.", prompts: ["Name", "Alter", "Wohnort", "Beruf", "Sport", "Familie"],
        m: "Ich heiße Muhammad und bin vierzig Jahre alt. Ich wohne in Schwelm. Ich bin Solutions Architect. Ich schwimme gern.", mEn: "Muhammad, 40, Schwelm, solutions architect, swimming." },
      { teil: "Teil 2 — Bild beschreiben: Im Restaurant", info: "Describe the picture.", topic: "Bild: Zwei Freundinnen essen in einem Restaurant", topicEn: "Picture: two friends eating at a restaurant", prompts: ["Was sehen Sie?", "Was essen sie?", "Gehen Sie oft ins Restaurant?"],
        m: "Ich sehe zwei Frauen in einem Restaurant. Sie essen Pasta und trinken Saft. Sie lachen. Ich gehe einmal im Monat mit meiner Familie ins Restaurant.", mEn: "Two women eat pasta and drink juice, laughing; I go once a month with family." },
      { teil: "Teil 3 — Rollenspiel: Beim Arzt", info: "Say each line.", cards: [["Termin machen", "Ich möchte bitte einen Termin für morgen.", "An appointment for tomorrow, please."], ["Problem sagen", "Ich habe seit zwei Tagen Halsschmerzen.", "Sore throat for two days."], ["Nachfragen", "Wie oft soll ich die Tabletten nehmen?", "How often should I take the tablets?"]] }] });

  T(5, {
    lesen: [
      { teil: "Teil 1 — Anzeigen zuordnen", info: "Welche Anzeige (1–6) passt?", text: "1) Schlüsseldienst – Tag und Nacht\n2) Kinderkleidung gebraucht, sehr günstig\n3) Schachclub sucht neue Mitglieder\n4) Fahrschule: Intensivkurs im Sommer\n5) Englisch für Kinder, spielerisch\n6) Massage gegen Rückenschmerzen",
        en: "1) locksmith day and night 2) cheap used kids' clothes 3) chess club wants members 4) intensive summer driving course 5) playful English for kids 6) massage for back pain",
        q: [["Ihr Rücken tut weh.", "Your back hurts.", N6, 5], ["Sie möchten den Führerschein machen.", "Want a driving licence.", N6, 3], ["Ihre Tür ist zu, der Schlüssel liegt drinnen.", "Door locked, key inside.", N6, 0], ["Sie spielen gern Brettspiele.", "You like board games.", N6, 2], ["Ihr Kind wächst schnell und braucht Hosen.", "Child grows fast, needs trousers.", N6, 1]] },
      { teil: "Teil 2 — Drei Anzeigen: Ja oder Nein?", info: "Ja oder Nein?", text: "A) Bäckerei Huber: Neu! Sonntag 7–11 Uhr geöffnet. Jeden Freitag Kuchen zum halben Preis.\nB) Konzert im Park: Samstag 19 Uhr, bei Regen in der Stadthalle. Karten 10 €, Kinder gratis.\nC) Tierheim sucht Helfer: Hunde spazieren führen, mindestens 16 Jahre, Wochenende.",
        en: "A) bakery now open Sunday 7–11; Friday cakes half price. B) Saturday 7 pm park concert, town hall if rain, €10, kids free. C) animal shelter seeks helpers to walk dogs, 16+, weekends.",
        q: [["Die Bäckerei ist jetzt auch am Sonntag offen.", "Bakery now open Sunday.", JN, 0], ["Am Freitag ist Kuchen billiger.", "Cake cheaper Friday.", JN, 0], ["Wenn es regnet, gibt es kein Konzert.", "No concert if it rains.", JN, 1], ["Kinder zahlen 5 Euro.", "Kids pay €5.", JN, 1], ["Ein 14-jähriges Kind darf helfen.", "A 14-year-old may help.", JN, 1], ["Die Helfer gehen mit Hunden spazieren.", "Helpers walk dogs.", JN, 0]] },
      { teil: "Teil 3 — Schilder: In der Schule", info: "Welches Schild (1–6) passt?", text: "1) Sekretariat: Mo–Fr 8–12 Uhr\n2) Turnhalle nur mit Sportschuhen\n3) Elternsprechtag am 12. März\n4) Bitte leise – Prüfung!\n5) Mensa: Mittagessen 3,50 €\n6) Fahrräder hier abstellen",
        en: "1) office Mon–Fri 8–12 2) gym only with sports shoes 3) parents' day 12 March 4) quiet – exam! 5) canteen lunch €3.50 6) park bikes here",
        q: [["Sie möchten mit dem Lehrer über Ihr Kind sprechen. Wann?", "Talk with teacher – when?", N6, 2], ["Ihr Sohn fährt mit dem Rad zur Schule.", "Son cycles to school.", N6, 5], ["Was kostet das Essen?", "What does lunch cost?", N6, 4], ["Sie brauchen eine Schulbescheinigung.", "Need a school certificate.", N6, 0], ["Ihre Tochter hat Sportunterricht.", "Daughter has PE.", N6, 1]] }],
    hoeren: [
      { teil: "Teil 1 — Dialoge und Fotos", info: "Welches Foto passt?", items: [
        ["Frau: Zum Mitnehmen, bitte. Einen Cappuccino.", "A cappuccino to go.", "Wo?", "Where?", ph(["Café", "Schwimmbad", "Bus", "Bibliothek", "Garten", "Tankstelle"]), 0],
        ["Mann: Einmal volltanken, bitte.", "Fill it up, please.", "Wo?", "Where?", ph(["Café", "Schwimmbad", "Bus", "Bibliothek", "Garten", "Tankstelle"]), 5],
        ["Frau: Ich möchte diese drei Bücher ausleihen.", "Borrow these three books.", "Wo?", "Where?", ph(["Café", "Schwimmbad", "Bus", "Bibliothek", "Garten", "Tankstelle"]), 3],
        ["Mann: Hält dieser Bus am Rathaus? Fahrer: Ja, nächste Haltestelle.", "Does this bus stop at the town hall?", "Wo?", "Where?", ph(["Café", "Schwimmbad", "Bus", "Bibliothek", "Garten", "Tankstelle"]), 2],
        ["Kind: Mama, das Wasser ist so kalt!", "Mum, the water's so cold!", "Wo?", "Where?", ph(["Café", "Schwimmbad", "Bus", "Bibliothek", "Garten", "Tankstelle"]), 1]] },
      { teil: "Teil 2 — Nachricht: Paket beim Nachbarn", info: "Ergänzen Sie die Notizen. Zweimal.", items: [
        ["Guten Tag, hier ist der Paketdienst. Wir haben Ihr Paket beim Nachbarn abgegeben.", "Parcel left with a neighbour.", "Paket ist bei: …", "Parcel is with: …", ["Post", "Nachbar", "Kiosk"], 1],
        ["Der Nachbar heißt Herr Wagner, Wohnung 6.", "Neighbour Mr Wagner, flat 6.", "Wohnung: …", "Flat: …", ["6", "16", "60"], 0],
        ["Er ist ab 17 Uhr zu Hause.", "Home from 5 pm.", "Zu Hause ab: …", "Home from: …", ["15 Uhr", "17 Uhr", "19 Uhr"], 1],
        ["Das Paket ist sehr schwer, ungefähr 15 Kilo.", "Very heavy, about 15 kg.", "Gewicht: …", "Weight: …", ["5 kg", "15 kg", "50 kg"], 1],
        ["Bitte nehmen Sie Ihren Ausweis mit.", "Bring your ID.", "Mitbringen: …", "Bring: …", ["Ausweis", "Geld", "Tasche"], 0]] },
      { teil: "Teil 3 — Umfrage: Was machen Sie am Abend?", info: "a, b oder c?", items: [
        ["Ich sehe fern, am liebsten Krimis.", "Watch TV, crime shows.", "Person 1", "Person 1", ["fernsehen", "lesen", "Sport"], 0],
        ["Ich gehe ins Fitnessstudio.", "I go to the gym.", "Person 2", "Person 2", ["Kino", "Fitnessstudio", "Restaurant"], 1],
        ["Ich telefoniere mit meiner Familie in Syrien.", "Phone family in Syria.", "Person 3", "Person 3", ["telefonieren", "kochen", "schlafen"], 0],
        ["Ich lerne Deutsch mit einer App.", "Learn German with an app.", "Person 4", "Person 4", ["Musik", "Deutsch lernen", "spielen"], 1],
        ["Ich koche für meine Kinder und dann lesen wir.", "Cook for kids, then we read.", "Person 5", "Person 5", ["kochen", "arbeiten", "tanzen"], 0]] }],
    schreiben: [
      { teil: "Teil 1 — Nachricht an einen Kollegen (ca. 30 Wörter)", task: "Sie können morgen nicht zur Arbeit, Ihr Kind ist krank. Schreiben Sie Ihrem Kollegen Stefan:\n• Warum kommen Sie nicht?\n• Wann kommen Sie wieder?\n• Bitten Sie ihn um etwas.", taskEn: "Can't work tomorrow, child ill. Write to Stefan: why, when back, ask a favour.",
        points: ["Grund", "Wann wieder", "Bitte", "Anrede + Gruß"], min: 25,
        m: "Hallo Stefan, mein Sohn ist krank, deshalb kann ich morgen nicht zur Arbeit kommen. Am Donnerstag bin ich wieder da. Kannst du bitte meine E-Mails lesen? Danke und viele Grüße, Muhammad", mEn: "Son ill, can't come tomorrow; back Thursday; please check my emails." },
      { teil: "Teil 2 — Antwort auf eine Einladung (ca. 30 Wörter)", task: "Ihre Nachbarin Frau Steiner lädt Sie am Sonntag zum Grillen ein. Antworten Sie:\n• Danke\n• Sie kommen nicht – warum?\n• Machen Sie einen neuen Vorschlag.", taskEn: "Neighbour invites you to a barbecue Sunday. Thank, decline with reason, suggest alternative.",
        points: ["Dank", "Absage + Grund", "Vorschlag", "Anrede + Gruß"], min: 25,
        m: "Liebe Frau Steiner, vielen Dank für die Einladung! Leider kann ich am Sonntag nicht kommen, weil wir meine Schwester in Köln besuchen. Vielleicht trinken wir nächste Woche zusammen Kaffee? Viele Grüße, Muhammad", mEn: "Thanks! Can't Sunday – visiting sister in Cologne; coffee next week?" }],
    sprechen: [
      { teil: "Teil 1 — Sich vorstellen (4 von 6 Themen)", info: "Talk about 4 topics.", topic: "Erzählen Sie über sich.", topicEn: "Talk about yourself.", prompts: ["Land", "Stadt", "Familie", "Arbeit", "Musik", "Deutsch lernen"],
        m: "Ich komme aus Ägypten und wohne in Schwelm. Ich habe drei Söhne. Ich arbeite bei einer IT-Firma. Ich lerne Deutsch jeden Abend mit meiner App.", mEn: "Egypt, Schwelm, three sons, IT company, learning German every evening with my app." },
      { teil: "Teil 2 — Bild beschreiben: Im Supermarkt", info: "Describe the picture.", topic: "Bild: Eine Frau mit Kind an der Kasse im Supermarkt", topicEn: "Picture: woman with child at a supermarket till", prompts: ["Was sehen Sie?", "Was kauft die Frau?", "Wo kaufen Sie ein?"],
        m: "Ich sehe eine Frau mit einem kleinen Kind an der Kasse. Sie kauft Milch, Obst und Brot. Das Kind möchte Schokolade. Ich kaufe meistens am Samstag im Supermarkt ein.", mEn: "Woman with child at the till buying milk, fruit, bread; child wants chocolate; I shop Saturdays." },
      { teil: "Teil 3 — Rollenspiel: Auf der Post", info: "Say each line.", cards: [["Paket schicken", "Ich möchte dieses Paket nach Kairo schicken.", "I'd like to send this parcel to Cairo."], ["Preis fragen", "Wie viel kostet das?", "How much does it cost?"], ["Dauer fragen", "Wie lange dauert die Lieferung?", "How long does delivery take?"]] }] });
})();
