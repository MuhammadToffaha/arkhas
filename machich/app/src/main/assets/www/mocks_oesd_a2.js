// 🇦🇹 ÖSD Zertifikat A2 — tests 2–5. Own texts in the real format.
// Lesen: Überschriften A–K → 5 Texte · Zeitungsartikel a/b/c (5). Hören: Durchsagen (4, 1×) · Mailbox-Notizen (5, 2×) · Umfrage (5, 1×). Schreiben 1 · Sprechen 2.
(function () {
  var AK = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"];
  var MIN = { lesen: 30, hoeren: 30, schreiben: 30, sprechen: 15 };
  function T(n, o) { o.id = "oa2-" + n; o.org = "oesd"; o.lv = "A2"; o.name = "ÖSD A2 · Test " + n; o.min = MIN; window.MADD(o); }
  function heads(h) { return h.map(function (x, i) { return AK[i] + ") " + x; }).join("\n"); }
  function texts(t) { return t.map(function (x, i) { return (i + 1) + ") " + x; }).join("\n"); }
  function hq(ans) { return ans.map(function (a, i) { return ["Text " + (i + 1), "Text " + (i + 1), AK, a]; }); }

  T(2, {
    lesen: [
      { teil: "Teil 1 — Überschriften zuordnen", info: "Welche Überschrift (A–K) passt zu welchem Text?", text: heads(["Neue Brücke für Fußgänger", "Kostenloser Deutschkurs für Eltern", "Hitze: Freibäder länger offen", "Supermarkt schenkt Brot", "Rekord beim Stadtlauf", "Schule bekommt Tablets", "Zug fällt eine Woche aus", "Weihnachtsmarkt beginnt früher", "Katze rettet Familie", "Müll richtig trennen", "Neues Kino in der Altstadt"]) + "\n\n" +
        texts(["Wegen der hohen Temperaturen sind alle Freibäder in Linz diese Woche bis 21 Uhr geöffnet.", "Am Sonntag sind 3.000 Menschen beim Linzer Stadtlauf mitgelaufen – so viele wie noch nie.", "Ab Oktober bietet die Volksschule Mitte einen Deutschkurs für Mütter und Väter an. Er kostet nichts.", "Am Abend verschenkt der Supermarkt am Bahnhof Brot, das er nicht verkauft hat.", "Im alten Theater zeigt ab Freitag ein kleines Kino Filme aus aller Welt."]),
        en: "Headlines A–K; texts: 1) pools open till 9 pm in the heat 2) record 3,000 runners 3) free German course for parents 4) supermarket gives away unsold bread 5) new small cinema in the old theatre",
        q: hq([2, 4, 1, 3, 10]) },
      { teil: "Teil 2 — Zeitungsartikel: Vom Hobby zum Beruf", info: "a, b oder c?", text: "Vom Hobby zum Beruf\nMaria Gruber aus Graz hat zwanzig Jahre im Büro gearbeitet. In ihrer Freizeit hat sie immer gern Torten gebacken – für Freunde, Nachbarn und Feste. Vor zwei Jahren hat sie ihren Job gekündigt und eine kleine Konditorei eröffnet. Am Anfang war es schwer, denn sie musste lange arbeiten und hatte wenig Geld. Heute hat sie drei Mitarbeiterinnen. Am meisten verkauft sie Hochzeitstorten. Ihr Tipp: „Macht das, was ihr liebt – aber plant gut!“",
        en: "From hobby to job: Maria from Graz worked 20 years in an office, baked cakes as a hobby; two years ago quit and opened a small cake shop; hard at first (long hours, little money); now three employees; sells mostly wedding cakes; tip: do what you love but plan well.",
        q: [["Früher hat Maria … gearbeitet.", "Maria used to work …", ["in einer Bäckerei", "im Büro", "in einem Hotel"], 1], ["Torten hat sie gebacken …", "She baked cakes …", ["für Freunde und Feste", "nur für sich", "für ein Restaurant"], 0], ["Am Anfang …", "At first …", ["war alles leicht", "hatte sie wenig Geld", "hatte sie viele Mitarbeiter"], 1], ["Heute arbeiten … Frauen für sie.", "Today … women work for her.", ["zwei", "drei", "fünf"], 1], ["Am meisten verkauft sie …", "She sells most …", ["Kekse", "Brot", "Hochzeitstorten"], 2]] }],
    hoeren: [
      { teil: "Teil 1 — Durchsagen: Im Kaufhaus", info: "Welche Information passt? Einmal.", once: true, items: [
        ["Liebe Kunden, heute gibt es in der Sportabteilung im zweiten Stock 30 Prozent Rabatt.", "30% off in sports, 2nd floor.", "Rabatt:", "Discount:", ["20 %", "30 %", "50 %"], 1],
        ["Das Restaurant im vierten Stock serviert heute ein Mittagsmenü für 9,90 Euro.", "4th-floor restaurant: lunch menu €9.90.", "Mittagsmenü:", "Lunch menu:", ["9,90 €", "19,90 €", "6,90 €"], 0],
        ["Achtung: Der kleine Max, fünf Jahre, wartet an der Information im Erdgeschoss auf seine Eltern.", "Little Max, 5, waiting at ground-floor info.", "Max wartet:", "Max waits:", ["im 2. Stock", "an der Information", "am Ausgang"], 1],
        ["Unser Kaufhaus schließt heute schon um 18 Uhr.", "Store closes at 6 pm today.", "Heute geschlossen ab:", "Closing today:", ["18 Uhr", "20 Uhr", "16 Uhr"], 0]] },
      { teil: "Teil 2 — Mailbox: Handwerker", info: "Ergänzen Sie die Notizen. Zweimal.", items: [
        ["Guten Tag, hier ist Firma Moser, wegen Ihrer Heizung.", "Moser company about your heating.", "Problem:", "Problem:", ["Heizung", "Fenster", "Licht"], 0],
        ["Unser Techniker kommt am Dienstag.", "Technician comes Tuesday.", "Tag:", "Day:", ["Montag", "Dienstag", "Mittwoch"], 1],
        ["Er kommt zwischen 8 und 10 Uhr.", "Between 8 and 10.", "Zeit:", "Time:", ["8–10 Uhr", "10–12 Uhr", "14–16 Uhr"], 0],
        ["Die Anfahrt kostet 35 Euro.", "Call-out fee €35.", "Anfahrt:", "Call-out:", ["25 €", "35 €", "53 €"], 1],
        ["Bitte rufen Sie zurück, wenn der Termin nicht passt: 0732 45 67 89.", "Call back if not suitable.", "Was tun, wenn es nicht passt?", "If not suitable?", ["E-Mail schreiben", "zurückrufen", "nichts"], 1]] },
      { teil: "Teil 3 — Umfrage: Wie lernen Sie Deutsch?", info: "Was sagt die Person? Einmal.", once: true, items: [
        ["Ich besuche einen Kurs an der Volkshochschule, dreimal pro Woche.", "VHS course three times a week.", "Person 1", "Person 1", ["Kurs", "App", "Fernsehen"], 0],
        ["Ich lerne mit einer App im Bus.", "App on the bus.", "Person 2", "Person 2", ["Buch", "App", "Freunde"], 1],
        ["Ich sehe Serien auf Deutsch mit Untertiteln.", "German series with subtitles.", "Person 3", "Person 3", ["Serien", "Radio", "Zeitung"], 0],
        ["Ich spreche viel mit meinen Kollegen.", "I talk a lot with colleagues.", "Person 4", "Person 4", ["Lehrer", "Kollegen", "Kinder"], 1],
        ["Meine Kinder korrigieren mich immer.", "My kids always correct me.", "Person 5", "Person 5", ["Kinder", "Nachbarn", "Lehrer"], 0]] }],
    schreiben: [
      { teil: "Teil 1 — Nachricht: Einladung zum Fest", task: "Ihr Freund Lukas lädt Sie zu seinem Gartenfest am Samstag ein. Schreiben Sie ihm (ca. 50 Wörter):\n• Danken Sie.\n• Sie kommen – mit wem?\n• Was bringen Sie mit?\n• Fragen Sie nach dem Weg.", taskEn: "Lukas invites you to a garden party. Thank, say you come and with whom, what you bring, ask the way.",
        points: ["Dank", "Mit wem", "Mitbringen", "Frage: Weg", "Anrede + Gruß"], min: 45,
        m: "Lieber Lukas, vielen Dank für die Einladung zu deinem Gartenfest! Ich komme gern mit meiner Frau und den Kindern. Wir bringen einen Salat und Saft mit. Kannst du mir bitte den Weg beschreiben? Fährt ein Bus zu dir? Bis Samstag! Liebe Grüße, Muhammad", mEn: "Thanks! Coming with wife and kids; bringing salad and juice; how do I get there – is there a bus?" }],
    sprechen: [
      { teil: "Teil 1 — Über sich sprechen (5 von 6 Themen)", info: "Talk about 5 topics.", topic: "Erzählen Sie über sich.", topicEn: "Talk about yourself.", prompts: ["Wohnort", "Arbeit", "Freizeit", "Lieblingsessen", "Urlaub", "Deutsch lernen"],
        m: "Ich wohne in Schwelm. Ich arbeite in der IT und reise viel. In meiner Freizeit schwimme ich. Ich esse gern Fisch. Im Urlaub fahre ich nach Ägypten. Deutsch lerne ich jeden Abend.", mEn: "Schwelm, IT with travel, swimming, fish, holidays in Egypt, German every evening." },
      { teil: "Teil 2 — Gemeinsam planen: Abschiedsparty im Kurs", info: "Plan with your partner.", topic: "Ihr Deutschkurs ist zu Ende. Planen Sie eine kleine Party.", topicEn: "Course ends – plan a small party.", prompts: ["Wann?", "Wo?", "Essen und Trinken?", "Geschenk für die Lehrerin?", "Wer macht was?"],
        m: "Wie wäre es mit Freitag nach dem Unterricht im Kursraum? Jeder bringt etwas zu essen aus seinem Land mit. Für die Lehrerin kaufen wir Blumen und eine Karte. Ich sammle das Geld, und du kaufst die Blumen. Einverstanden?", mEn: "Friday after class in the classroom; food from each country; flowers and card for the teacher; I collect money, you buy flowers." }] });

  T(3, {
    lesen: [
      { teil: "Teil 1 — Überschriften zuordnen", info: "Welche Überschrift (A–K) passt?", text: heads(["Bibliothek verleiht Werkzeug", "Neue Radwege im Zentrum", "Kindergarten im Wald", "Stau wegen Baustelle", "Marktplatz wird grüner", "Senioren lernen Handy", "Stadtfest abgesagt", "Hund findet Ehering", "Gratis-Konzerte im Sommer", "Mehr Busse am Abend", "Erste Schneeflocken"]) + "\n\n" +
        texts(["Im Stadtteil Süd spielen Kinder jetzt den ganzen Tag draußen zwischen Bäumen – bei jedem Wetter.", "Wer eine Bohrmaschine braucht, kann sie ab jetzt mit dem Leseausweis ausleihen.", "Ab Montag fahren die Linien 2 und 7 bis Mitternacht alle 15 Minuten.", "Jeden Donnerstag zeigen Schüler älteren Menschen, wie man Fotos schickt und telefoniert.", "Auf dem Hauptplatz pflanzt die Stadt 40 neue Bäume und Blumenbeete."]),
        en: "texts: 1) forest kindergarten 2) library lends tools 3) more evening buses 4) pupils teach seniors phones 5) 40 new trees on the main square",
        q: hq([2, 0, 9, 5, 4]) },
      { teil: "Teil 2 — Zeitungsartikel: Ein Café für alle", info: "a, b oder c?", text: "Ein Café für alle\nIm „Café Miteinander“ in Innsbruck arbeiten Menschen mit und ohne Behinderung zusammen. Das Café gibt es seit drei Jahren. Geleitet wird es von Thomas Hofer, der früher Sozialarbeiter war. Die Gäste kommen vor allem wegen der selbst gemachten Kuchen. Jeden ersten Sonntag im Monat gibt es Livemusik. Das Café sucht noch ehrenamtliche Helfer für den Garten.",
        en: "Café for everyone in Innsbruck: people with and without disabilities work together; three years old; run by former social worker Thomas Hofer; guests come for homemade cakes; live music every first Sunday; looking for volunteer garden helpers.",
        q: [["Im Café arbeiten …", "In the café work …", ["nur Studenten", "Menschen mit und ohne Behinderung", "nur Senioren"], 1], ["Das Café gibt es seit …", "The café has existed for …", ["einem Jahr", "drei Jahren", "zehn Jahren"], 1], ["Herr Hofer war früher …", "Mr Hofer used to be …", ["Koch", "Lehrer", "Sozialarbeiter"], 2], ["Die Gäste mögen besonders …", "Guests especially like …", ["den Kuchen", "die Pizza", "den Kaffee"], 0], ["Das Café sucht Helfer für …", "The café seeks helpers for …", ["die Küche", "den Garten", "die Musik"], 1]] }],
    hoeren: [
      { teil: "Teil 1 — Durchsagen: Am Flughafen", info: "Welche Information passt? Einmal.", once: true, items: [
        ["Der Flug nach Kairo hat 40 Minuten Verspätung.", "Cairo flight 40 minutes late.", "Verspätung:", "Delay:", ["14 Min.", "40 Min.", "4 Std."], 1],
        ["Passagiere nach Berlin gehen bitte zu Gate B12.", "Berlin passengers to gate B12.", "Gate:", "Gate:", ["B2", "B12", "C12"], 1],
        ["Familien mit Kindern dürfen zuerst einsteigen.", "Families with children board first.", "Zuerst einsteigen:", "Board first:", ["Familien", "Senioren", "Geschäftsleute"], 0],
        ["Bitte lassen Sie Ihr Gepäck nicht allein.", "Don't leave luggage unattended.", "Gepäck:", "Luggage:", ["nicht allein lassen", "abgeben", "öffnen"], 0]] },
      { teil: "Teil 2 — Mailbox: Kinderarzt", info: "Ergänzen Sie die Notizen. Zweimal.", items: [
        ["Hier ist die Praxis Dr. Fuchs. Die Impfung für Ihre Tochter ist am Freitag.", "Vaccination for your daughter on Friday.", "Was?", "What?", ["Impfung", "Untersuchung", "Zahnarzt"], 0],
        ["Bitte kommen Sie um 10:15 Uhr.", "Come at 10:15.", "Uhrzeit:", "Time:", ["10:15", "10:50", "11:15"], 0],
        ["Bringen Sie den Impfpass mit.", "Bring vaccination record.", "Mitbringen:", "Bring:", ["Impfpass", "Pass", "Foto"], 0],
        ["Ihre Tochter soll vorher etwas essen.", "Daughter should eat beforehand.", "Vorher:", "Before:", ["nichts essen", "etwas essen", "schlafen"], 1],
        ["Wenn Sie absagen müssen, rufen Sie bis Mittwoch an.", "Cancel by Wednesday.", "Absagen bis:", "Cancel by:", ["Montag", "Mittwoch", "Donnerstag"], 1]] },
      { teil: "Teil 3 — Umfrage: Ihr Lieblingsort in der Stadt?", info: "Was sagt die Person? Einmal.", once: true, items: [
        ["Ich bin am liebsten im Park am Fluss.", "Favourite: park by the river.", "Person 1", "Person 1", ["Park", "Café", "Museum"], 0],
        ["Mein Lieblingsort ist die Bibliothek, dort ist es ruhig.", "Library – quiet.", "Person 2", "Person 2", ["Kino", "Bibliothek", "Markt"], 1],
        ["Ich liebe den Markt am Samstag.", "Saturday market.", "Person 3", "Person 3", ["Markt", "Bahnhof", "Schule"], 0],
        ["Am liebsten sitze ich im Café am Platz.", "Café on the square.", "Person 4", "Person 4", ["Bar", "Café", "Hotel"], 1],
        ["Ich bin gern im Schwimmbad.", "I like the pool.", "Person 5", "Person 5", ["Schwimmbad", "Turnhalle", "Zoo"], 0]] }],
    schreiben: [
      { teil: "Teil 1 — Nachricht: Wohnung tauschen", task: "Ihre Freundin Anna möchte im Sommer Ihre Wohnung für eine Woche nutzen, wenn Sie im Urlaub sind. Schreiben Sie ihr (ca. 50 Wörter):\n• Wann sind Sie weg?\n• Wo ist der Schlüssel?\n• Worum soll sie sich kümmern?\n• Wünschen Sie ihr eine schöne Zeit.", taskEn: "Anna will use your flat while you're away. When are you away, where's the key, what should she look after, wish her a nice time.",
        points: ["Wann weg", "Schlüssel", "Aufgabe", "Wunsch", "Anrede + Gruß"], min: 45,
        m: "Liebe Anna, wir sind vom 1. bis 8. August in Ägypten. Den Schlüssel bekommst du bei unserer Nachbarin, Frau Berger. Bitte gieß die Blumen auf dem Balkon und leere den Briefkasten. Ich wünsche dir eine schöne Zeit in unserer Wohnung! Liebe Grüße, Muhammad", mEn: "Away 1–8 August; key with neighbour Ms Berger; water balcony plants, empty mailbox; enjoy!" }],
    sprechen: [
      { teil: "Teil 1 — Über sich sprechen (5 von 6 Themen)", info: "Talk about 5 topics.", topic: "Erzählen Sie über sich.", topicEn: "Talk about yourself.", prompts: ["Familie", "Wohnung", "Arbeitsweg", "Sport", "Feste", "Pläne"],
        m: "Ich habe drei Söhne. Wir wohnen in einer Wohnung mit Garten. Zur Arbeit fahre ich mit dem Zug. Ich schwimme gern. Wir feiern gern das Zuckerfest. Nächstes Jahr möchte ich B1 machen.", mEn: "Three sons, flat with garden, train to work, swimming, Eid celebrations, B1 next year." },
      { teil: "Teil 2 — Gemeinsam planen: Besuch im Krankenhaus", info: "Plan with your partner.", topic: "Eine Kollegin ist im Krankenhaus. Planen Sie einen Besuch.", topicEn: "Colleague in hospital – plan a visit.", prompts: ["Wann?", "Wie hinkommen?", "Geschenk?", "Wer kommt mit?"],
        m: "Lass uns am Samstagnachmittag fahren, da ist Besuchszeit. Wir können mit meinem Auto fahren. Als Geschenk bringen wir ein Buch und Obst mit. Fragen wir auch Thomas, ob er mitkommt?", mEn: "Saturday afternoon; my car; book and fruit; ask Thomas too?" }] });

  T(4, {
    lesen: [
      { teil: "Teil 1 — Überschriften zuordnen", info: "Welche Überschrift (A–K) passt?", text: heads(["Neues Hallenbad eröffnet", "Wohnungen werden teurer", "Hilfe beim Ausfüllen von Formularen", "Straßenbahn fährt wieder", "Kinder pflanzen Bäume", "Sturm in der Nacht", "Ein Restaurant ohne Kellner", "Stadt sucht Busfahrer", "Gratis-Wasser in Cafés", "Laufen für einen guten Zweck", "Neue Spielplätze"]) + "\n\n" +
        texts(["Nach sechs Monaten Bauarbeiten fährt die Linie 1 seit gestern wieder durch die ganze Stadt.", "Im neuen Lokal am Bahnhof bestellen die Gäste am Tablet, und ein Roboter bringt das Essen.", "Die Verkehrsbetriebe brauchen 20 neue Mitarbeiter mit Führerschein. Die Ausbildung bezahlt die Stadt.", "Jeden Montag hilft eine Beraterin im Rathaus Menschen, die Anträge nicht verstehen.", "Beim Charity-Lauf haben 500 Teilnehmer 12.000 Euro für das Kinderkrankenhaus gesammelt."]),
        en: "texts: 1) tram line 1 running again 2) restaurant with tablet ordering and robot 3) city needs 20 bus drivers 4) help with forms at the town hall 5) charity run raised €12,000",
        q: hq([3, 6, 7, 2, 9]) },
      { teil: "Teil 2 — Zeitungsartikel: Mit dem Rad um die Welt", info: "a, b oder c?", text: "Mit dem Rad um die Welt\nDer 28-jährige Stefan Pichler aus Salzburg ist zurück: 18 Monate war er mit dem Fahrrad unterwegs und hat 32 Länder besucht. Geschlafen hat er meistens im Zelt, manchmal auch bei freundlichen Familien. Am schönsten fand er Georgien, am schwierigsten war die Hitze in Australien. Jetzt schreibt er ein Buch über seine Reise. Im Herbst hält er Vorträge in Schulen.",
        en: "Round the world by bike: Stefan (28) from Salzburg back after 18 months and 32 countries; mostly slept in a tent, sometimes with friendly families; loved Georgia; hardest: heat in Australia; now writing a book; school talks in autumn.",
        q: [["Stefan war … unterwegs.", "Stefan travelled for …", ["8 Monate", "18 Monate", "28 Monate"], 1], ["Er hat meistens … geschlafen.", "He mostly slept …", ["im Hotel", "im Zelt", "im Zug"], 1], ["Am schönsten war …", "Most beautiful was …", ["Georgien", "Australien", "Österreich"], 0], ["Schwierig war …", "Difficult was …", ["der Regen", "die Hitze", "das Essen"], 1], ["Im Herbst …", "In autumn …", ["fährt er wieder los", "spricht er in Schulen", "arbeitet er im Büro"], 1]] }],
    hoeren: [
      { teil: "Teil 1 — Durchsagen: Im Zug", info: "Welche Information passt? Einmal.", once: true, items: [
        ["Nächster Halt: Linz Hauptbahnhof. Sie haben Anschluss an den Bus 26.", "Next stop Linz Hbf; connection bus 26.", "Anschluss:", "Connection:", ["Bus 6", "Bus 26", "Zug 26"], 1],
        ["Das Bordrestaurant befindet sich in Wagen 5.", "Dining car in coach 5.", "Restaurant:", "Restaurant:", ["Wagen 3", "Wagen 5", "Wagen 9"], 1],
        ["Wegen einer Störung haben wir 15 Minuten Verspätung.", "15 minutes delay due to a fault.", "Verspätung:", "Delay:", ["5 Min.", "15 Min.", "50 Min."], 1],
        ["Bitte zeigen Sie Ihre Fahrkarten.", "Please show your tickets.", "Was zeigen?", "Show what?", ["Ausweis", "Fahrkarte", "Koffer"], 1]] },
      { teil: "Teil 2 — Mailbox: Sportverein", info: "Ergänzen Sie die Notizen. Zweimal.", items: [
        ["Hallo, hier ist Karin vom Volleyballverein. Das Training ist ab jetzt am Mittwoch.", "Volleyball training now on Wednesday.", "Tag:", "Day:", ["Montag", "Mittwoch", "Freitag"], 1],
        ["Wir beginnen um 19:30 Uhr.", "Start 7:30 pm.", "Beginn:", "Start:", ["18:30", "19:30", "20:30"], 1],
        ["Wir spielen jetzt in der Halle der Hauptschule.", "Now in the secondary school hall.", "Ort:", "Place:", ["Hauptschule", "Volksschule", "Stadthalle"], 0],
        ["Der Mitgliedsbeitrag ist 80 Euro im Jahr.", "Membership €80 a year.", "Beitrag:", "Fee:", ["18 €", "80 €", "88 €"], 1],
        ["Bitte bring saubere Hallenschuhe mit.", "Bring clean indoor shoes.", "Mitbringen:", "Bring:", ["Ball", "Hallenschuhe", "Handtuch"], 1]] },
      { teil: "Teil 3 — Umfrage: Wie feiern Sie Geburtstag?", info: "Was sagt die Person? Einmal.", once: true, items: [
        ["Ich feiere mit der ganzen Familie und koche viel.", "With the whole family, cooking a lot.", "Person 1", "Person 1", ["Familie", "Kollegen", "allein"], 0],
        ["Ich gehe mit Freunden in ein Restaurant.", "Restaurant with friends.", "Person 2", "Person 2", ["Disco", "Restaurant", "Kino"], 1],
        ["Ich feiere gar nicht, ich mag das nicht.", "I don't celebrate.", "Person 3", "Person 3", ["gar nicht", "groß", "im Büro"], 0],
        ["Ich mache eine Reise an meinem Geburtstag.", "I travel on my birthday.", "Person 4", "Person 4", ["Party", "Reise", "Konzert"], 1],
        ["Meine Kollegen bringen Kuchen ins Büro.", "Colleagues bring cake to the office.", "Person 5", "Person 5", ["Büro", "Park", "Schule"], 0]] }],
    schreiben: [
      { teil: "Teil 1 — Nachricht: Neuer Job", task: "Sie haben eine neue Arbeit. Schreiben Sie Ihrem Freund Peter (ca. 50 Wörter):\n• Wo arbeiten Sie?\n• Was machen Sie dort?\n• Wie sind die Kollegen?\n• Schlagen Sie ein Treffen vor.", taskEn: "New job: where, what you do, colleagues, suggest meeting up.",
        points: ["Wo", "Tätigkeit", "Kollegen", "Treffen", "Anrede + Gruß"], min: 45,
        m: "Lieber Peter, stell dir vor, ich habe eine neue Arbeit! Ich arbeite jetzt bei einer IT-Firma in Düsseldorf. Ich plane Rechenzentren für große Kunden. Meine Kollegen sind sehr nett und helfen mir viel. Wollen wir uns am Wochenende treffen und feiern? Viele Grüße, Muhammad", mEn: "New job at an IT firm in Düsseldorf planning data centres; nice helpful colleagues; meet at the weekend?" }],
    sprechen: [
      { teil: "Teil 1 — Über sich sprechen (5 von 6 Themen)", info: "Talk about 5 topics.", topic: "Erzählen Sie über sich.", topicEn: "Talk about yourself.", prompts: ["Heimatland", "Sprachen", "Beruf", "Wochenende", "Musik", "Einkaufen"],
        m: "Mein Heimatland ist Ägypten. Ich spreche drei Sprachen. Beruflich plane ich IT-Systeme. Am Wochenende bin ich mit meiner Familie zusammen. Ich höre gern arabische Musik. Lebensmittel kaufe ich im Supermarkt.", mEn: "Egypt, three languages, IT planning, weekends with family, Arabic music, supermarket shopping." },
      { teil: "Teil 2 — Gemeinsam planen: Flohmarkt", info: "Plan with your partner.", topic: "Sie möchten zusammen auf dem Flohmarkt verkaufen. Planen Sie.", topicEn: "Sell together at a flea market – plan it.", prompts: ["Wann?", "Was verkaufen?", "Wie transportieren?", "Preise?"],
        m: "Wollen wir am ersten Samstag im Monat auf den Flohmarkt gehen? Ich verkaufe Kinderkleidung und Spielzeug. Wir können alles mit meinem Auto bringen. Die Sachen sollten billig sein, maximal fünf Euro.", mEn: "First Saturday of the month; I sell kids' clothes and toys; my car; prices max €5." }] });

  T(5, {
    lesen: [
      { teil: "Teil 1 — Überschriften zuordnen", info: "Welche Überschrift (A–K) passt?", text: heads(["Mehr Polizei am Bahnhof", "Schüler gewinnen Preis", "Neue Ärztin im Dorf", "Altes Kino wird Bibliothek", "Fahrräder kostenlos reparieren", "Glatteis: Unfälle am Morgen", "Hotel sucht Köche", "Theater für Kinder", "Bauernmarkt jetzt auch samstags", "Konzert im Dom", "Billiger Strom für Familien"]) + "\n\n" +
        texts(["Nach drei Jahren ohne Arzt hat im Dorf Hallstatt eine junge Ärztin eine Praxis eröffnet.", "Eine Klasse aus Wels hat mit ihrem Film über Umweltschutz den ersten Platz gewonnen.", "Wegen Eis auf den Straßen gab es heute früh 15 Unfälle, zum Glück nur leichte.", "Jeden ersten Samstag helfen Freiwillige im Jugendzentrum kostenlos bei Fahrradproblemen.", "Das Puppentheater zeigt im Dezember jeden Sonntag ein Märchen für Kinder ab 4."]),
        en: "texts: 1) new doctor in Hallstatt 2) class wins film prize 3) 15 accidents due to ice 4) free bike repair 5) puppet theatre fairy tales",
        q: hq([2, 1, 5, 4, 7]) },
      { teil: "Teil 2 — Zeitungsartikel: Die Großeltern-Schule", info: "a, b oder c?", text: "Die Großeltern-Schule\nIn einer Volksschule in Wien kommen jede Woche sechs Senioren in den Unterricht. Sie lesen mit den Kindern, helfen bei Mathe oder erzählen, wie das Leben früher war. Die Idee hatte die Direktorin Frau Novak, weil viele Kinder ihre Großeltern selten sehen. Die Senioren bekommen kein Geld, aber ein Mittagessen in der Schule. „Die Kinder halten mich jung“, sagt der 81-jährige Herr Wimmer.",
        en: "Grandparents' school: at a Vienna primary six seniors come weekly to read with kids, help with maths, tell how life used to be. Head teacher Ms Novak's idea, since many kids rarely see grandparents. Seniors get no money but lunch at school. Mr Wimmer (81): the kids keep me young.",
        q: [["Die Senioren kommen …", "The seniors come …", ["jeden Tag", "jede Woche", "einmal im Jahr"], 1], ["Sie helfen zum Beispiel bei …", "They help with e.g. …", ["Sport", "Mathe", "Musik"], 1], ["Die Idee hatte …", "The idea came from …", ["ein Vater", "die Direktorin", "Herr Wimmer"], 1], ["Die Senioren bekommen …", "The seniors get …", ["Geld", "ein Mittagessen", "ein Geschenk"], 1], ["Herr Wimmer ist … Jahre alt.", "Mr Wimmer is …", ["71", "81", "91"], 1]] }],
    hoeren: [
      { teil: "Teil 1 — Durchsagen: Im Schwimmbad", info: "Welche Information passt? Einmal.", once: true, items: [
        ["Das Sportbecken ist heute von 16 bis 18 Uhr für den Schwimmverein reserviert.", "Sports pool reserved 4–6 pm for the club.", "Reserviert:", "Reserved:", ["14–16 Uhr", "16–18 Uhr", "18–20 Uhr"], 1],
        ["Die Sauna ist heute nur für Frauen geöffnet.", "Sauna women only today.", "Sauna heute:", "Sauna today:", ["nur Frauen", "nur Männer", "geschlossen"], 0],
        ["Kinder unter 10 Jahren dürfen nur mit Erwachsenen ins Bad.", "Under-10s only with adults.", "Kinder unter 10:", "Under-10s:", ["allein", "mit Erwachsenen", "gar nicht"], 1],
        ["Das Bad schließt in 30 Minuten.", "Pool closes in 30 minutes.", "Schließt in:", "Closes in:", ["13 Min.", "30 Min.", "1 Std."], 1]] },
      { teil: "Teil 2 — Mailbox: Wohnungsbesichtigung", info: "Ergänzen Sie die Notizen. Zweimal.", items: [
        ["Guten Tag, hier ist Hausverwaltung Bauer wegen der Wohnung in der Schillerstraße.", "Property management about the flat in Schillerstraße.", "Straße:", "Street:", ["Goethestraße", "Schillerstraße", "Mozartstraße"], 1],
        ["Die Wohnung hat drei Zimmer und 75 Quadratmeter.", "3 rooms, 75 m².", "Größe:", "Size:", ["57 m²", "75 m²", "95 m²"], 1],
        ["Die Miete ist 820 Euro mit Nebenkosten.", "Rent €820 incl. extras.", "Miete:", "Rent:", ["720 €", "820 €", "880 €"], 1],
        ["Die Besichtigung ist am Freitag um 17 Uhr.", "Viewing Friday 5 pm.", "Besichtigung:", "Viewing:", ["Freitag 17 Uhr", "Freitag 7 Uhr", "Samstag 17 Uhr"], 0],
        ["Bitte bringen Sie eine Gehaltsbestätigung mit.", "Bring proof of income.", "Mitbringen:", "Bring:", ["Gehaltsbestätigung", "Mietvertrag", "Foto"], 0]] },
      { teil: "Teil 3 — Umfrage: Was machen Sie für die Umwelt?", info: "Was sagt die Person? Einmal.", once: true, items: [
        ["Ich fahre nur mit dem Rad oder dem Bus.", "Only bike or bus.", "Person 1", "Person 1", ["Rad/Bus", "Auto", "Flugzeug"], 0],
        ["Ich kaufe Obst und Gemüse vom Bauernmarkt.", "Fruit and veg from the farmers' market.", "Person 2", "Person 2", ["Supermarkt", "Bauernmarkt", "online"], 1],
        ["Ich trenne den Müll ganz genau.", "I separate rubbish carefully.", "Person 3", "Person 3", ["Müll trennen", "Strom sparen", "Wasser sparen"], 0],
        ["Ich dusche kurz und spare Wasser.", "Short showers, save water.", "Person 4", "Person 4", ["Strom", "Wasser", "Papier"], 1],
        ["Ich repariere Sachen, statt neue zu kaufen.", "I repair instead of buying new.", "Person 5", "Person 5", ["reparieren", "verkaufen", "verschenken"], 0]] }],
    schreiben: [
      { teil: "Teil 1 — Nachricht: Kurs wechseln", task: "Sie möchten Ihren Deutschkurs wechseln. Schreiben Sie der Sprachschule (ca. 50 Wörter):\n• Welchen Kurs besuchen Sie?\n• Warum möchten Sie wechseln?\n• Welche Zeit passt Ihnen?\n• Fragen Sie nach dem Preis.", taskEn: "Switch German course: which course now, why, what time suits, ask the price.",
        points: ["Jetziger Kurs", "Grund", "Zeit", "Frage: Preis", "Anrede + Gruß"], min: 45,
        m: "Sehr geehrte Damen und Herren, ich besuche zurzeit den Kurs A2 am Vormittag. Leider habe ich eine neue Arbeit und kann vormittags nicht mehr kommen. Ich möchte gern in einen Abendkurs wechseln, am liebsten Montag und Mittwoch. Kostet der Abendkurs mehr? Mit freundlichen Grüßen, Muhammad Toffaha", mEn: "In the morning A2 course; new job so can't come mornings; want evening course Mon/Wed; does it cost more?" }],
    sprechen: [
      { teil: "Teil 1 — Über sich sprechen (5 von 6 Themen)", info: "Talk about 5 topics.", topic: "Erzählen Sie über sich.", topicEn: "Talk about yourself.", prompts: ["Kindheit", "Schule", "Arbeit", "Hobbys", "Reisen", "Zukunft"],
        m: "Als Kind habe ich in Kairo gewohnt. In der Schule war Mathe mein Lieblingsfach. Heute arbeite ich in der IT. Meine Hobbys sind Schwimmen und Apps programmieren. Ich reise gern nach Österreich. In Zukunft möchte ich gut Deutsch sprechen.", mEn: "Childhood in Cairo, maths favourite, IT now, swimming and coding, love Austria, want good German." },
      { teil: "Teil 2 — Gemeinsam planen: Kochabend im Kurs", info: "Plan with your partner.", topic: "Planen Sie einen internationalen Kochabend für Ihren Kurs.", topicEn: "Plan an international cooking evening for your class.", prompts: ["Wann?", "Wo kochen?", "Welche Gerichte?", "Einkaufen?", "Wer macht was?"],
        m: "Wie wäre es mit nächstem Freitag? Wir können in der Schulküche kochen. Jeder macht ein Gericht aus seinem Land, ich koche Koshari. Am Donnerstag kaufen wir zusammen ein. Du schreibst eine Liste, und ich frage die Lehrerin.", mEn: "Next Friday in the school kitchen; each cooks a home dish, I make koshari; shop together Thursday; you write the list, I ask the teacher." }] });
})();
