// ✅ Completes Goethe A1 mocks 1–5 and A2 mocks 2–5 to the full official item counts.
// A1: Hören 6+4+5 = 15 · Lesen 5+5+5 = 15.   A2: Lesen 5+5+5+5 = 20 · Hören 5+5+5+5 = 20.
// Runs after mocks_a2.js has built MOCK_LIST. Lesen row: [q, qEn, options, answer] · Hören row: [say, sayEn, q, qEn, options, answer]
(function () {
  var R = ["richtig", "falsch"], J = ["ja", "nein"];
  function M(id) { return MOCK_LIST.filter(function (m) { return m.id === id; })[0]; }
  function L(id, t, add) {
    var m = M(id), P = m.ex.lesen[t], E = m.en.lesen[t];
    if (add.text) { P.text += add.text; E.text += " " + add.en; }
    add.q.forEach(function (r) { P.q.push({ q: r[0], o: r[2], a: r[3] }); E.q.push(r[1]); });
  }
  function H(id, t, rows) {
    var m = M(id), P = m.ex.hoeren[t], E = m.en.hoeren[t];
    rows.forEach(function (r) { P.items.push({ say: r[0], q: r[2], o: r[4], a: r[5] }); E.push(r[1] + " — " + r[3]); });
  }

  // ================= Goethe A1 =================
  // a1-1
  L("a1-1", 0, { text: "\n\nLieber Herr Krause,\nich kann am Dienstag nicht zur Arbeit kommen. Mein Sohn ist krank. Am Mittwoch bin ich wieder da.\nViele Grüße\nAnna Weber",
    en: "Dear Mr Krause, I can't come to work on Tuesday. My son is ill. I'll be back on Wednesday. Anna Weber",
    q: [["Anna Weber ist krank.", "Anna Weber is ill.", R, 1], ["Anna kommt am Mittwoch wieder.", "Anna is back on Wednesday.", R, 0]] });
  L("a1-1", 1, { text: "\ng) Kino Apollo: Kinderfilme Sa + So 14 Uhr\nh) Kino Apollo: Spätvorstellung Fr 22 Uhr\ni) Gemüse vom Bauernhof: Markt am Mittwoch\nj) Gemüse online bestellen: Lieferung nach Hause",
    en: "g) Cinema Apollo: children's films Sat + Sun 2 pm · h) late show Fri 10 pm · i) farm vegetables: market on Wednesday · j) order vegetables online: home delivery",
    q: [["Sie möchten mit Ihren Kindern ins Kino gehen.", "You want to go to the cinema with your children.", ["g", "h"], 0], ["Sie haben kein Auto und möchten frisches Gemüse.", "You have no car and want fresh vegetables.", ["i", "j"], 1]] });
  L("a1-1", 2, { text: "\n4) Büro: Heute ab 14 Uhr geschlossen.\n5) Bus: Bitte vorne einsteigen und die Fahrkarte zeigen.",
    en: "4) Office: closed from 2 pm today. · 5) Bus: please board at the front and show your ticket.",
    q: [["Das Büro ist heute Nachmittag offen.", "The office is open this afternoon.", R, 1], ["Im Bus zeigt man die Fahrkarte vorne.", "On the bus you show your ticket at the front.", R, 0]] });
  H("a1-1", 0, [["Mann: Wo wohnst du? Frau: In der Bahnhofstraße, Nummer acht.", "Where do you live? — Bahnhofstraße, number eight.", "Welche Hausnummer?", "Which house number?", ["6", "8", "18"], 1],
    ["Frau: Kommst du mit dem Bus? Mann: Nein, heute fahre ich mit dem Fahrrad.", "Are you coming by bus? — No, I'm cycling today.", "Wie kommt der Mann?", "How is the man coming?", ["Mit dem Bus", "Mit dem Auto", "Mit dem Fahrrad"], 2]]);
  H("a1-1", 1, [["Liebe Fahrgäste, die Linie 5 fährt heute nur bis zum Marktplatz.", "Dear passengers, line 5 only goes to the market square today.", "Die Linie 5 fährt heute bis zum Marktplatz.", "Line 5 goes to the market square today.", R, 0]]);
  H("a1-1", 2, [["Hallo, hier ist Mehmet. Ich habe am Samstag Geburtstag. Kommst du um acht Uhr zu mir? Bring bitte Saft mit!", "Hi, it's Mehmet. My birthday's on Saturday. Come at eight? Please bring juice!", "Was soll man mitbringen?", "What should you bring?", ["Kuchen", "Saft", "Musik"], 1],
    ["Guten Tag, hier ist die Sprachschule. Ihr Kurs ist ab Montag im Raum sieben, nicht im Raum fünf.", "Hello, language school here. From Monday your course is in room 7, not room 5.", "In welchem Raum ist der Kurs?", "Which room is the course in?", ["5", "7", "11"], 1]]);

  // a1-2
  L("a1-2", 0, { text: "\n\nLiebe Nachbarn,\nam Freitag kommt der Hausmeister und repariert die Heizung. Bitte seien Sie von 9 bis 12 Uhr zu Hause.\nFamilie Schulz",
    en: "Dear neighbours, on Friday the caretaker is repairing the heating. Please be at home from 9 to 12. The Schulz family",
    q: [["Der Hausmeister kommt am Freitag.", "The caretaker comes on Friday.", R, 0], ["Man soll am Nachmittag zu Hause sein.", "You should be home in the afternoon.", R, 1]] });
  L("a1-2", 1, { text: "\ng) Schwimmbad: Frauenschwimmen Dienstag 18–20 Uhr\nh) Schwimmbad: Familienbad Sonntag 10–16 Uhr\ni) Taxi Stern: Fahrten zum Flughafen\nj) Fahrradverleih am Bahnhof: 10 € pro Tag",
    en: "g) pool: women-only swimming Tue 6–8 pm · h) pool: family swim Sun 10–4 · i) Taxi Stern: airport trips · j) bike rental at the station: €10 a day",
    q: [["Sie möchten mit der ganzen Familie schwimmen.", "You want to swim with the whole family.", ["g", "h"], 1], ["Sie möchten heute eine Radtour machen und haben kein Fahrrad.", "You want a bike ride today and have no bike.", ["i", "j"], 1]] });
  L("a1-2", 2, { text: "\n4) Restaurant: Heute Fisch-Tag! Alle Fischgerichte 9,90 €.\n5) Toiletten im 1. Stock.",
    en: "4) Restaurant: fish day today! All fish dishes €9.90. · 5) Toilets on the 1st floor.",
    q: [["Heute ist Fisch billiger.", "Fish is cheaper today.", R, 0], ["Die Toiletten sind im Erdgeschoss.", "The toilets are on the ground floor.", R, 1]] });
  H("a1-2", 0, [["Frau: Was machst du am Wochenende? Mann: Am Samstag spiele ich Fußball und am Sonntag besuche ich meine Eltern.", "What are you doing at the weekend? — Football Saturday, visiting my parents Sunday.", "Was macht der Mann am Sonntag?", "What does the man do on Sunday?", ["Fußball spielen", "Eltern besuchen", "Arbeiten"], 1],
    ["Mann: Ich möchte ein Ticket nach Bonn. Frau: Hin und zurück? Mann: Nein, nur hin, bitte.", "A ticket to Bonn. — Return? — No, single please.", "Was kauft der Mann?", "What does the man buy?", ["Eine Rückfahrkarte", "Eine einfache Fahrt", "Zwei Tickets"], 1]]);
  H("a1-2", 1, [["Achtung: Das Museum ist heute wegen einer Veranstaltung schon um 15 Uhr geschlossen.", "Attention: the museum closes at 3 pm today because of an event.", "Das Museum ist heute bis 18 Uhr offen.", "The museum is open until 6 pm today.", R, 1]]);
  H("a1-2", 2, [["Hallo Ali, hier ist Sven. Das Fußballtraining ist heute nicht um fünf, sondern um sechs Uhr.", "Hi Ali, it's Sven. Football training is at six today, not five.", "Wann ist das Training?", "When is training?", ["Um 5 Uhr", "Um 6 Uhr", "Um 7 Uhr"], 1],
    ["Guten Tag, hier ist der Elektromarkt. Ihr Fernseher ist repariert. Sie können ihn ab morgen abholen.", "Hello, the electronics store here. Your TV is repaired. You can collect it from tomorrow.", "Was ist fertig?", "What is ready?", ["Der Computer", "Der Fernseher", "Das Handy"], 1]]);

  // a1-3
  L("a1-3", 0, { text: "\n\nHallo Tim,\nich habe zwei Karten für das Fußballspiel am Sonntag. Möchtest du mitkommen? Das Spiel beginnt um 15 Uhr.\nDein Jan",
    en: "Hi Tim, I have two tickets for Sunday's football match. Want to come? It starts at 3 pm. Jan",
    q: [["Jan hat drei Karten.", "Jan has three tickets.", R, 1], ["Das Spiel ist am Sonntagnachmittag.", "The match is on Sunday afternoon.", R, 0]] });
  L("a1-3", 1, { text: "\ng) Friseur Schön: ohne Termin, Mo–Sa\nh) Friseur Elegant: nur mit Termin\ni) Pizzeria Napoli: Lieferservice bis 23 Uhr\nj) Pizzeria Napoli: Mittagstisch 12–14 Uhr",
    en: "g) hairdresser Schön: no appointment needed, Mon–Sat · h) hairdresser Elegant: appointment only · i) Pizzeria Napoli: delivery until 11 pm · j) lunch menu 12–2",
    q: [["Sie möchten heute spontan zum Friseur.", "You want to go to the hairdresser today without planning.", ["g", "h"], 0], ["Sie möchten um 22 Uhr zu Hause Pizza essen.", "You want pizza at home at 10 pm.", ["i", "j"], 0]] });
  L("a1-3", 2, { text: "\n4) Supermarkt: Pfandflaschen bitte hier zurückgeben.\n5) Garten: Bitte den Rasen nicht betreten.",
    en: "4) Supermarket: return deposit bottles here. · 5) Garden: please keep off the grass.",
    q: [["Im Supermarkt kann man Flaschen zurückgeben.", "You can return bottles in the supermarket.", R, 0], ["Man darf auf dem Rasen spielen.", "You may play on the grass.", R, 1]] });
  H("a1-3", 0, [["Frau: Wann hast du Geburtstag? Mann: Am dritten Mai.", "When is your birthday? — On 3 May.", "Wann hat der Mann Geburtstag?", "When is the man's birthday?", ["3. März", "3. Mai", "13. Mai"], 1],
    ["Mann: Wie ist deine neue Wohnung? Frau: Sie ist klein, aber sehr hell und billig.", "How's your new flat? — Small but very bright and cheap.", "Wie ist die Wohnung?", "What's the flat like?", ["Groß und teuer", "Klein und hell", "Dunkel und alt"], 1]]);
  H("a1-3", 1, [["Liebe Kunden, an Kasse vier können Sie heute nur mit Karte bezahlen.", "Dear customers, at till four you can only pay by card today.", "An Kasse 4 kann man bar bezahlen.", "You can pay cash at till 4.", R, 1]]);
  H("a1-3", 2, [["Hallo Mama, ich bin's, Anas. Ich bin bei Malek und wir machen Hausaufgaben. Ich komme um sieben nach Hause.", "Hi Mum, it's Anas. I'm at Malek's doing homework. Home at seven.", "Wann kommt Anas nach Hause?", "When is Anas coming home?", ["Um 6 Uhr", "Um 7 Uhr", "Um 8 Uhr"], 1],
    ["Guten Tag, hier ist die Bibliothek. Ihr Buch ist da. Sie können es bis Freitag abholen.", "Hello, the library. Your book has arrived. You can collect it by Friday.", "Bis wann kann man das Buch abholen?", "By when can you collect the book?", ["Bis Mittwoch", "Bis Freitag", "Bis Sonntag"], 1]]);

  // a1-4
  L("a1-4", 0, { text: "\n\nLiebe Eltern,\nam Donnerstag ist unser Sommerfest. Es beginnt um 15 Uhr im Schulgarten. Bitte bringen Sie einen Salat oder Kuchen mit.\nIhre Klassenlehrerin",
    en: "Dear parents, our summer party is on Thursday, from 3 pm in the school garden. Please bring a salad or cake. Your class teacher",
    q: [["Das Fest ist im Schulgarten.", "The party is in the school garden.", R, 0], ["Die Eltern sollen Getränke mitbringen.", "Parents should bring drinks.", R, 1]] });
  L("a1-4", 1, { text: "\ng) Bäckerei Kraus: Brötchen ab 6 Uhr\nh) Bäckerei Kraus: Torten auf Bestellung\ni) Deutschkurs A1: Montag–Freitag 9–12 Uhr\nj) Deutschkurs A1: Samstag 10–14 Uhr",
    en: "g) Kraus bakery: rolls from 6 am · h) cakes to order · i) German A1: Mon–Fri 9–12 · j) German A1: Saturday 10–2",
    q: [["Sie brauchen eine Geburtstagstorte für Ihre Tochter.", "You need a birthday cake for your daughter.", ["g", "h"], 1], ["Sie arbeiten von Montag bis Freitag und möchten Deutsch lernen.", "You work Mon–Fri and want to learn German.", ["i", "j"], 1]] });
  L("a1-4", 2, { text: "\n4) Aufzug außer Betrieb. Bitte die Treppe benutzen.\n5) Hotel: Frühstück 7–10 Uhr im Erdgeschoss.",
    en: "4) Lift out of order. Please use the stairs. · 5) Hotel: breakfast 7–10 on the ground floor.",
    q: [["Der Aufzug funktioniert nicht.", "The lift isn't working.", R, 0], ["Im Hotel gibt es um 11 Uhr Frühstück.", "There's breakfast at 11 in the hotel.", R, 1]] });
  H("a1-4", 0, [["Mann: Was kostet die Jacke? Frau: Neunundvierzig Euro, heute zwanzig Prozent billiger.", "How much is the jacket? — €49, 20% cheaper today.", "Was kostet die Jacke normal?", "Normal price of the jacket?", ["19 €", "49 €", "94 €"], 1],
    ["Frau: Wo arbeitest du? Mann: In einem Krankenhaus, ich bin Krankenpfleger.", "Where do you work? — In a hospital, I'm a nurse.", "Wo arbeitet der Mann?", "Where does the man work?", ["In einer Schule", "Im Krankenhaus", "Im Büro"], 1]]);
  H("a1-4", 1, [["Achtung, liebe Gäste: Das Schwimmbecken ist heute von 12 bis 14 Uhr geschlossen.", "Attention guests: the pool is closed today from 12 to 2.", "Das Becken ist mittags geschlossen.", "The pool is closed at midday.", R, 0]]);
  H("a1-4", 2, [["Hallo, hier ist Lina. Ich bin im Supermarkt. Brauchen wir noch Reis? Ruf mich bitte zurück.", "Hi, Lina here. I'm at the supermarket. Do we need rice? Call me back.", "Was soll man tun?", "What should you do?", ["Reis kaufen", "Lina anrufen", "Zum Supermarkt gehen"], 1],
    ["Hier ist das Reisebüro Sonne. Ihre Tickets nach Kairo sind da. Sie können sie heute bis 18 Uhr abholen.", "Sonne travel agency. Your tickets to Cairo are here. Collect them today by 6 pm.", "Wohin reist man?", "Where is the trip to?", ["Nach Kairo", "Nach Istanbul", "Nach Berlin"], 0]]);

  // a1-5
  L("a1-5", 0, { text: "\n\nHi Sara,\nwir gehen heute Abend ins Kino. Der Film beginnt um 20 Uhr. Wir treffen uns um halb acht vor dem Kino. Kommst du auch?\nLiebe Grüße\nNora",
    en: "Hi Sara, we're going to the cinema tonight. The film starts at 8 pm. We meet at half past seven outside. Are you coming? Nora",
    q: [["Der Film beginnt um 19:30 Uhr.", "The film starts at 7:30 pm.", R, 1], ["Sie treffen sich vor dem Kino.", "They meet outside the cinema.", R, 0]] });
  L("a1-5", 1, { text: "\ng) Möbelhaus: Lieferung kostenlos\nh) Möbel-Flohmarkt: Samstag, alles unter 50 €\ni) Kinderarzt Dr. Haas: Sprechstunde Mo–Fr 8–12\nj) Zahnarzt Dr. Ott: auch Samstag",
    en: "g) furniture store: free delivery · h) furniture flea market: Saturday, everything under €50 · i) paediatrician Dr Haas: Mon–Fri 8–12 · j) dentist Dr Ott: Saturdays too",
    q: [["Sie haben wenig Geld und brauchen einen Tisch.", "You have little money and need a table.", ["g", "h"], 1], ["Ihr Sohn hat Fieber.", "Your son has a fever.", ["i", "j"], 0]] });
  L("a1-5", 2, { text: "\n4) Parkhaus: 1 Stunde = 2 €.\n5) Kirche: Bitte leise sein.",
    en: "4) Car park: 1 hour = €2. · 5) Church: please be quiet.",
    q: [["Zwei Stunden parken kosten 4 €.", "Two hours' parking costs €4.", R, 0], ["In der Kirche darf man laut sprechen.", "You may talk loudly in the church.", R, 1]] });
  H("a1-5", 0, [["Frau: Wie viele Kinder hast du? Mann: Drei Söhne. Der Kleine ist vier Jahre alt.", "How many kids do you have? — Three sons. The youngest is four.", "Wie alt ist der kleine Sohn?", "How old is the youngest son?", ["3", "4", "14"], 1],
    ["Mann: Wann fährt der nächste Bus? Frau: In zehn Minuten, um 14:20 Uhr.", "When's the next bus? — In ten minutes, at 2:20.", "Wann fährt der Bus?", "When does the bus leave?", ["14:10 Uhr", "14:20 Uhr", "14:30 Uhr"], 1]]);
  H("a1-5", 1, [["Liebe Kunden, heute gibt es alle Äpfel zum halben Preis.", "Dear customers, all apples are half price today.", "Die Äpfel sind heute billiger.", "Apples are cheaper today.", R, 0]]);
  H("a1-5", 2, [["Hallo, hier ist Frau Klein vom Kindergarten. Ihre Tochter hat ihre Jacke vergessen. Sie hängt an der Tür.", "Hello, Ms Klein from kindergarten. Your daughter forgot her jacket. It's hanging on the door.", "Was hat die Tochter vergessen?", "What did the daughter forget?", ["Die Tasche", "Die Jacke", "Die Schuhe"], 1],
    ["Hier ist Autowerkstatt Meyer. Ihr Auto ist fertig. Es kostet 120 Euro.", "Meyer garage here. Your car is ready. It costs €120.", "Wie viel kostet die Reparatur?", "How much is the repair?", ["102 €", "120 €", "210 €"], 1]]);

  // ================= Goethe A2 (mocks 2–5): one more item in every Teil =================
  L("a2-2", 0, { text: "", en: "", q: [["Die Stadt möchte, dass …", "The town wants …", ["mehr Leute Auto fahren.", "mehr Leute mit dem Rad zum Zug fahren.", "das Parkhaus Geld verdient."], 1]] });
  L("a2-2", 1, { q: [["Ihr Pass ist bald nicht mehr gültig.", "Your passport will soon expire.", ["Erdgeschoss", "1. Stock", "3. Stock"], 0]] });
  L("a2-2", 2, { q: [["Wer schreibt die E-Mail?", "Who writes the email?", ["Der Trainer", "Die Schule", "Ein Vater"], 0]] });
  L("a2-2", 3, { q: [["Frau Haddad möchte syrisches Essen kochen lernen.", "Ms Haddad wants to learn Syrian cooking.", ["A", "C", "E", "x"], 2]] });
  H("a2-2", 0, [["Achtung: Das Hallenbad ist wegen Reparaturen bis Ende des Monats geschlossen. Das Freibad öffnet am ersten Juni.", "The indoor pool is closed for repairs until month-end. The outdoor pool opens 1 June.", "Was ist geschlossen?", "What is closed?", ["Das Freibad", "Das Hallenbad", "Beide Bäder"], 1]]);
  H("a2-2", 1, [["Am Freitag hat er seine Eltern in Bochum besucht.", "On Friday he visited his parents in Bochum.", "Freitag", "Friday", ["Eltern besuchen", "Arbeiten", "Fußball"], 0]]);
  H("a2-2", 2, [["Frau: Fährt der Bus zum Krankenhaus? Mann: Nein, nehmen Sie die Linie 3, die hält direkt davor.", "Does the bus go to the hospital? — No, take line 3, it stops right outside.", "Welche Linie fährt zum Krankenhaus?", "Which line goes to the hospital?", ["Linie 1", "Linie 3", "Linie 13"], 1]]);
  H("a2-2", 3, [["Später möchte ich mit meiner Familie in Deutschland bleiben und eine eigene Wohnung haben.", "Later I want to stay in Germany with my family and have my own flat.", "Amira möchte zurück nach Ägypten.", "Amira wants to go back to Egypt.", J, 1]]);

  L("a2-3", 0, { q: [["Wann trifft man sich?", "When do they meet?", ["Jeden Samstag", "Jeden ersten Samstag im Monat", "Einmal im Jahr"], 1]] });
  L("a2-3", 1, { q: [["Sie möchten einen Kaffee trinken.", "You want a coffee.", ["EG", "1. OG", "2. OG"], 0]] });
  L("a2-3", 2, { q: [["Was bringt Daniel mit?", "What is Daniel bringing?", ["Weißwürste", "Bier", "Kuchen"], 0]] });
  L("a2-3", 3, { q: [["Muhammad möchte am Freitag billig nach München fahren.", "Muhammad wants a cheap ride to Munich on Friday.", ["A", "B", "E", "x"], 1]] });
  H("a2-3", 0, [["Liebe Kunden, unsere Bäckerei hat ab Montag neue Öffnungszeiten: Wir öffnen schon um sechs Uhr.", "Dear customers, from Monday our bakery opens earlier: at six.", "Ab wann ist die Bäckerei offen?", "From when is the bakery open?", ["5 Uhr", "6 Uhr", "7 Uhr"], 1]]);
  H("a2-3", 1, [["Freitags kocht sie mit ihrer Mutter und am Abend kommt die ganze Familie.", "On Fridays she cooks with her mother and the whole family comes in the evening.", "Freitag", "Friday", ["Kochen", "Kino", "Deutschkurs"], 0]]);
  H("a2-3", 2, [["Mann: Haben Sie die Schuhe auch in Größe 43? Frau: Leider nicht, nur noch in 42 und 44.", "Do you have these shoes in 43? — Sorry, only 42 and 44.", "Welche Größe gibt es nicht?", "Which size isn't available?", ["42", "43", "44"], 1]]);
  H("a2-3", 3, [["Meine Enkel besuchen mich jeden Sonntag, dann backen wir zusammen.", "My grandchildren visit every Sunday, then we bake together.", "Herr Schulz sieht seine Enkel jede Woche.", "Mr Schulz sees his grandchildren every week.", J, 0]]);

  L("a2-4", 0, { q: [["Was sagt die Polizei?", "What do the police say?", ["Es gab viele Probleme.", "Es gab keine großen Probleme.", "Das Fest war zu laut."], 1]] });
  L("a2-4", 1, { q: [["Sie möchten ein Buch ausleihen.", "You want to borrow a book.", ["EG", "1. Stock", "2. Stock"], 0]] });
  L("a2-4", 2, { q: [["Wie lange dauert das Gespräch?", "How long is the interview?", ["30 Minuten", "Etwa eine Stunde", "Einen Tag"], 1]] });
  L("a2-4", 3, { q: [["Familie Aydin isst nur halal und sucht Fleisch.", "The Aydins only eat halal and need meat.", ["A", "C", "E", "x"], 1]] });
  H("a2-4", 0, [["Achtung, Fahrgäste nach Düsseldorf: Ihr Zug fährt heute von Gleis 9 statt von Gleis 4.", "Passengers to Düsseldorf: today your train leaves from platform 9 instead of 4.", "Von welchem Gleis fährt der Zug?", "Which platform?", ["4", "9", "14"], 1]]);
  H("a2-4", 1, [["Am fünften Tag sind wir mit dem Schiff auf dem Nil gefahren.", "On day five we took a boat on the Nile.", "Tag 5", "Day 5", ["Schiff auf dem Nil", "Museum", "Einkaufen"], 0]]);
  H("a2-4", 2, [["Frau: Wann ist die Party? Mann: Nicht am Freitag, sondern am Samstag um acht.", "When's the party? — Not Friday, Saturday at eight.", "Wann ist die Party?", "When is the party?", ["Freitag", "Samstag", "Sonntag"], 1]]);
  H("a2-4", 3, [["Meine Familie wohnt in Hamburg, ich besuche sie nur in den Ferien.", "My family lives in Hamburg; I only visit them in the holidays.", "Lukas sieht seine Familie jedes Wochenende.", "Lukas sees his family every weekend.", J, 1]]);

  L("a2-5", 0, { q: [["Wie meldet man sich für einen Baum?", "How do you sign up for a tree?", ["Online", "Per Telefon", "Im Rathaus"], 0]] });
  L("a2-5", 1, { q: [["Sie brauchen Shampoo und Zahnpasta.", "You need shampoo and toothpaste.", ["UG", "EG", "1. OG"], 0]] });
  L("a2-5", 2, { q: [["Wann ist die Klasse zurück?", "When is the class back?", ["Um 8:15 Uhr", "Um 13 Uhr", "Um 15 Uhr"], 1]] });
  L("a2-5", 3, { q: [["Familie Nowak zieht um und braucht einen großen Wagen.", "The Nowaks are moving and need a big vehicle.", ["A", "B", "D", "x"], 0]] });
  H("a2-5", 0, [["Liebe Patienten, die Praxis ist vom 1. bis 14. August im Urlaub. Die Vertretung macht Dr. Wolf.", "Dear patients, the practice is on holiday 1–14 August. Dr Wolf is covering.", "Wer hilft im August?", "Who covers in August?", ["Dr. Wolf", "Dr. Weber", "Niemand"], 0]]);
  H("a2-5", 1, [["Freitags geht er mit seiner Tochter in die Bibliothek.", "On Fridays he goes to the library with his daughter.", "Freitag", "Friday", ["Bibliothek", "Kino", "Fußball"], 0]]);
  H("a2-5", 2, [["Mann: Ist hier noch frei? Frau: Ja, aber in zehn Minuten kommt mein Kollege.", "Is this seat free? — Yes, but my colleague comes in ten minutes.", "Wann kommt der Kollege?", "When does the colleague come?", ["Sofort", "In 10 Minuten", "Gar nicht"], 1]]);
  H("a2-5", 3, [["Im Café verkaufe ich auch Kuchen nach dem Rezept von meiner Oma.", "In the café I also sell cakes from my grandma's recipe.", "Fatima verkauft Kuchen.", "Fatima sells cakes.", J, 0]]);
})();

// ✍️ Goethe A1 Schreiben Teil 1 as a real form: 5 missing fields, checked automatically. fields: [label, given value | null, accepted answers]
(function () {
  var F = {
    "a1-1": { title: "TV WUPPERTAL — Anmeldung", sit: "Ihr Freund Karim Haddad (35 Jahre) kommt aus Syrien. Er möchte im Sportverein „TV Wuppertal“ Fußball spielen.\n\nKarim wohnt in der Kurfürstenstraße 12, 42103 Wuppertal. Er ist Koch von Beruf.\n\nKarim hat nur am Wochenende Zeit.", sitEn: "Your friend Karim Haddad (35) is from Syria and wants to play football at the TV Wuppertal sports club. He lives at Kurfürstenstraße 12, 42103 Wuppertal, works as a cook and only has time at weekends.",
      fields: [["Familienname, Vorname:", "Haddad, Karim"], ["Alter:", null, ["35"]], ["Herkunftsland:", null, ["syrien"]], ["Straße, Hausnummer:", "Kurfürstenstraße 12"], ["PLZ, Wohnort:", null, ["42103", "wuppertal"]], ["Beruf:", null, ["koch"]], ["Sportart:", "Fußball"], ["Wann haben Sie Zeit?", null, ["wochenende", "samstag", "sonntag"]]] },
    "a1-2": { title: "SPRACHSCHULE KLAR — Anmeldung", sit: "Ihre Freundin Elena Popescu kommt aus Rumänien. Sie wohnt mit ihrem Mann und ihrer Tochter (6 Jahre) in Hagen.\n\nSie möchte einen Deutschkurs am Abend besuchen, weil sie vormittags arbeitet.\n\nSie bezahlt bar, sie hat kein Bankkonto in Deutschland.", sitEn: "Your friend Elena Popescu from Romania lives in Hagen with her husband and daughter (6). She wants an evening German course because she works mornings. She pays cash – no German bank account.",
      fields: [["Familienname, Vorname:", "Popescu, Elena"], ["Herkunftsland:", null, ["rumänien", "rumaenien"]], ["Wohnort:", null, ["hagen"]], ["Familienstand:", null, ["verheiratet"]], ["Anzahl der Kinder:", null, ["1", "eins", "ein"]], ["Kurszeit (vormittags/abends):", null, ["abend"]], ["Zahlungsart:", "bar"]] },
    "a1-3": { title: "HOTEL AM SEE — Reservierung", sit: "Ihr Kollege Thomas Berg (Tel. 0171 445566) möchte mit seiner Frau und den zwei Kindern Urlaub machen.\n\nSie fahren am 4. August an den Bodensee und bleiben eine Woche (bis 11. August).\n\nSie brauchen zwei Zimmer und möchten Frühstück.", sitEn: "Your colleague Thomas Berg (tel. 0171 445566) is going on holiday with his wife and two kids. They go to Lake Constance on 4 August and stay a week (until 11 August). They need two rooms and want breakfast.",
      fields: [["Name:", "Thomas Berg"], ["Telefon:", "0171 445566"], ["Anzahl der Personen:", null, ["4", "vier"]], ["Anreise:", null, ["4. august", "4.8", "04.08", "4 august"]], ["Abreise:", null, ["11. august", "11.8", "11.08", "11 august"]], ["Anzahl der Zimmer:", null, ["2", "zwei"]], ["Frühstück (ja/nein):", null, ["ja"]]] },
    "a1-4": { title: "STADTBIBLIOTHEK SCHWELM — Leseausweis", sit: "Ihre Nachbarin Mariam Saleh ist 24 Jahre alt. Sie studiert Medizin in Bochum.\n\nSie wohnt in der Bahnhofstraße 8 in 58332 Schwelm.\n\nSie liest gern Krimis und möchte auch Filme ausleihen.", sitEn: "Your neighbour Mariam Saleh (24) studies medicine in Bochum, lives at Bahnhofstraße 8, 58332 Schwelm, likes crime novels and wants to borrow films too.",
      fields: [["Familienname, Vorname:", "Saleh, Mariam"], ["Alter:", null, ["24"]], ["Straße, Hausnummer:", null, ["bahnhofstraße 8", "bahnhofstr"]], ["PLZ, Ort:", "58332 Schwelm"], ["Beruf:", null, ["student", "studentin", "studium"]], ["Lieblingsbücher:", null, ["krimi"]], ["Auch Filme ausleihen?", null, ["ja"]]] },
    "a1-5": { title: "FAHRRADTOUR RUHRTAL — Anmeldung", sit: "Ihr Freund Ali Kaya und seine Frau möchten am Samstag, 14. Juni, eine Fahrradtour machen.\n\nSie haben keine eigenen Fahrräder und brauchen zwei Leihräder.\n\nAli isst kein Fleisch. Er bezahlt mit Karte.", sitEn: "Your friend Ali Kaya and his wife want to do a bike tour on Saturday 14 June. They have no bikes and need two rentals. Ali doesn't eat meat. He pays by card.",
      fields: [["Familienname, Vorname:", "Kaya, Ali"], ["Datum der Tour:", null, ["14. juni", "14.6", "14.06", "14 juni"]], ["Anzahl der Personen:", null, ["2", "zwei"]], ["Leihfahrräder (Anzahl):", null, ["2", "zwei"]], ["Mittagessen: Fleisch / vegetarisch", null, ["vegetarisch"]], ["Bezahlung:", null, ["karte", "ec", "kredit"]]] } };
  Object.keys(F).forEach(function (id) { var m = MOCK_LIST.filter(function (x) { return x.id === id; })[0]; if (m) m.ex.schreiben[0].form = F[id]; });
})();
