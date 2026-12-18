// 🤖 Billiger robot: parses real-shaped Kleinanzeigen + eBay pages, ranks, filters, saves, location sheet.
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const W = "file://" + path.resolve(__dirname, "../app/src/main/assets/www/index.html");
const F = (f) => fs.readFileSync(path.join(__dirname, "fixtures", f), "utf8");
let fails = 0; const ok = (c, m) => { console.log((c ? "  ✓ " : "  ❌ ") + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const cors = { "access-control-allow-origin": "*" }; const urls = [];
  await p.route(/kleinanzeigen\.de\/s-anzeige/, (r) => { urls.push(r.request().url()); r.fulfill({ headers: cors, contentType: "text/html", body: F("ka.html") }); });
  await p.route(/kleinanzeigen\.de\/s-ort/, (r) => r.fulfill({ headers: cors, contentType: "application/json", body: '{"_0":"Deutschland","_1558":"58332 Schwelm"}' }));
  await p.route(/ebay\.de\/sch/, (r) => r.fulfill({ headers: cors, contentType: "text/html", body: F("ebay.html") }));
  await p.route(/mydealz\.de\/rss/, (r) => { urls.push(r.request().url()); r.fulfill({ headers: cors, contentType: "application/rss+xml", body: F("mydealz.xml") }); });
  await p.route(/static\.mydealz/, (r) => r.fulfill({ status: 404, body: "" }));
  await p.route(/translate\.googleapis/, (r) => r.fulfill({ headers: cors, contentType: "application/json", body: '[[["Kinderwagen","x"]]]' }));
  await p.route(/img\.kleinanzeigen|ebayimg/, (r) => r.fulfill({ status: 404, body: "" }));
  await p.goto(W); await p.waitForTimeout(300);

  const P = await p.evaluate(() => [App.priceDE("1.050 €"), App.priceDE("349 € VB"), App.priceDE("EUR 279,00"), App.priceDE("Zu verschenken"), App.priceDE("VB"), App.priceDE("+EUR 5,99 Versand")]);
  ok(JSON.stringify(P) === JSON.stringify([1050, 349, 279, 0, null, 5.99]), "German price formats");
  const ka = await p.evaluate((h) => App.kaParse(h), F("ka.html")), eb = await p.evaluate((h) => App.ebParse(h), F("ebay.html"));
  ok(ka.length === 9 && eb.length === 3, "parse 9 Kleinanzeigen + 3 eBay (placeholder skipped)");
  ok(ka[0].url === "https://www.kleinanzeigen.de/s-anzeige/item-0/1000-173-1" && ka[1].loc === "58332 Schwelm" && ka[0].ship && ka[0].vb && ka[5].pro, "Kleinanzeigen fields");
  ok(eb[0].price === 284.99, "eBay price includes shipping");
  ok(ka[1].old === 450 && ka[1].price === 299, "Kleinanzeigen crossed-out old price");
  const md = await p.evaluate((x) => App.mdParse(x), F("mydealz.xml"));
  ok(md.length === 4 && md[1].temp === 612 && md[1].merchant === "MediaMarkt" && md[1].price === 499 && md[1].old === 859 && md[1].drop === 42 && md[0].title.startsWith("Immortals"), "mydealz feed parsing");
  const mem = await p.evaluate(() => { const a = App.remember([{ id: "77", price: 200 }]); const b = App.remember([{ id: "77", price: 150 }]); return [a[0].drop, b[0].old, b[0].drop]; });
  ok(JSON.stringify(mem) === "[0,200,25]", "Billiger remembers prices and spots its own drops");
  ok(await p.isVisible(".cats") && (await p.textContent("header")).includes("Billig"), "home screen");

  await p.fill("#q", "iphone 13"); await p.press("#q", "Enter"); await p.waitForSelector(".srcs");
  const top = await p.$$eval(".grid", (g) => [...g[0].querySelectorAll(".p > span")].map((x) => x.textContent));
  ok(JSON.stringify(top) === JSON.stringify(["284,99 €", "299 €", "310 €"]), "top 3 cheapest exact matches: " + top);
  const txt = await p.textContent("#out");
  ok(!/Suche iPhone/.test(txt) && !/Kinderwagen Bugaboo/.test(txt), "wanted ads + off-topic dropped");
  ok(/Vinted/.test(txt) && /Facebook Marketplace/.test(txt), "links to other markets");
  ok(urls.some((u) => u.endsWith("/s-anzeige:angebote/iphone-13/k0")) && urls.some((u) => u.includes("seite:2")), "Kleinanzeigen pages 1+2");
  await p.click('#fil [data-f="near"]'); ok((await p.$$("#fil ~ .grid .c")).length === 3, "filter: pickup only");
  await p.click('#fil [data-f="all"]');
  await p.click(".grid .c .fav"); ok((await p.textContent("#favCnt")) === "1", "save listing");
  await p.click("#nFav"); ok((await p.$$("#favOut .c")).length === 1, "saved tab");
  await p.click("#nSearch");

  await p.click("#where"); await p.fill("#plz", "58332"); await p.click('#kmc [data-k="30"]'); await p.click("#wsave"); await p.waitForTimeout(800);
  ok((await p.textContent("#where")).includes("58332"), "location saved");
  ok(urls.some((u) => u.includes("/s-anzeige:angebote/58332/iphone-13/k0l1558r30")), "radius search URL");

  await p.fill("#q", ""); await p.dispatchEvent("#q", "input");
  await p.fill("#q", "عربية أطفال"); await p.press("#q", "Enter"); await p.waitForSelector(".srcs");
  ok(/Kinderwagen/.test(await p.textContent("#out .muted")), "Arabic search translated to German");

  await p.click("#nDeals"); await p.waitForSelector("#dealOut .grid .c");
  const dr = await p.$$eval("#dealOut .grid .c .drop", (e) => e.map((x) => x.textContent));
  ok(dr.length >= 1 && dr[0] === "-34%", "price drops tab, biggest drop first: " + dr.join(","));
  ok(urls.filter((u) => /s-anzeige/.test(u)).length >= 12, "scans several categories x 2 pages");
  await p.click('#dealOut [data-dm="md"]'); await p.waitForSelector("#dealOut .temp");
  ok((await p.$$eval("#dealOut .temp", (e) => e.map((x) => x.textContent.replace("🔥 ", "")))).join() === "612°,250°,131°,45°", "mydealz hottest first");
  await p.click('#dSort [data-ds="off"]'); ok((await p.textContent("#dealOut .grid .c .ttl")).startsWith("Immortals"), "sort by biggest discount");
  await p.click('#dMerch [data-mc="Amazon"]'); ok((await p.$$("#dealOut .grid .c")).length === 2, "filter by shop");
  await p.click('#dFeeds [data-feed="ka"]'); await p.waitForSelector("#dealOut .grid .c .drop");
  ok((await p.textContent("#dealOut .grid .c .src")) === "Kleinanzeigen", "Kleinanzeigen chip inside Top deals");
  await p.click('#dFeeds [data-feed="gruppe/elektronik"]'); await p.waitForTimeout(300); ok(urls.some((u) => u.endsWith("/rss/gruppe/elektronik")), "category feed");
  await p.click("#nSet"); ok((await p.textContent("#sheetIn")).includes("Designed by Muhammad Toffaha"), "settings credit");
  await p.click('#langSeg [data-l="en"]'); ok((await p.getAttribute("html", "dir")) === "ltr" && (await p.textContent("#nSet")).includes("Settings"), "English UI");
  ok(!errs.length, "no JS errors " + errs.join(" | "));
  await p.screenshot({ path: "/tmp/billiger.png" });
  await b.close();
  console.log(fails ? `❌ ${fails} failed` : "✅ robot finished everything"); process.exit(fails ? 1 : 0);
})();
