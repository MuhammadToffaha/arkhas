/* 🇩🇪 Billiger — cheapest used items in Germany (Kleinanzeigen + eBay used). Native bridge = window.Ad (Kotlin). */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const N = window.Ad || null;
  const pref = (k, d = "") => { try { const v = N ? N.getPref(k, d) : localStorage.getItem("p_" + k); return v == null || v === "" ? d : v; } catch (_) { return d; } };
  const setPref = (k, v) => { try { N ? N.setPref(k, String(v)) : localStorage.setItem("p_" + k, String(v)); } catch (_) {} };

  // ---------- native fetch (no CORS); browser fallback for tests ----------
  const pending = new Map(); let seq = 0;
  window.__native = (id, ok, text) => { const p = pending.get(id); if (!p) return; pending.delete(id); ok ? p.res(text) : p.rej(new Error(text)); };
  function fetcher(url, o = {}) {
    if (!N || !N.fetch) return fetch(url).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); });
    return new Promise((res, rej) => {
      const id = ++seq; pending.set(id, { res, rej }); N.fetch(id, url, JSON.stringify(o));
      setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("timeout")); } }, o.render ? 22000 : 15000);
    });
  }

  // ---------- text ----------
  const T = {
    ar: { tag: "أرخص المستعمل في ألمانيا", go: "ابحث", ph: "اكتب المنتج… مثال: iPhone 13 أو Kinderwagen", nSearch: "بحث", nFav: "المحفوظ", nSet: "الإعدادات",
      top: "أرخص 3", all: "كل الإعلانات ({n})", more: "دوّر كمان في", searched: "بحثنا عن:", none: "مفيش نتائج مطابقة. جرّب اسم أدق أو بالألماني.",
      loading: "بنجيب الإعلانات… ({d}/{a})", f_all: "الكل", f_ship: "فيه شحن", f_near: "استلام بس", f_vb: "قابل للتفاوض", f_free: "ببلاش", f_drop: "نزل سعرها",
      s_price: "الأرخص", s_new: "الأقرب للبحث", whereAll: "كل ألمانيا", where: "المكان", plz: "الرمز البريدي (PLZ)", km: "{k} كم", save: "حفظ",
      vb: "VB", free: "ببلاش", ship: "شحن", pickup: "استلام", pro: "تاجر", defect: "عطلان؟", acc: "إكسسوار؟", low: "سعر غريب", other: "موديل تاني", noPrice: "بدون سعر",
      hRecent: "آخر عمليات البحث", hClear: "مسح", hCats: "أقسام مشهورة", res: "{n} نتيجة", tr: "ترجمنا لـ: {q}", badPlz: "الرمز البريدي مش معروف",
      favT: "الإعلانات المحفوظة", favNone: "لسه مفيش حاجة محفوظة. اضغط ♥ على أي إعلان.", set: "الإعدادات", lang: "اللغة", sources: "المواقع",
      auto: "تحديث تلقائي صامت (مرة يومياً)", wifi: "التحديث على الواي فاي بس", check: "البحث عن تحديث", checkNow: "افحص الآن", ver: "الإصدار", ok: "تمام",
      upToDate: "عندك أحدث نسخة {v}", searching: "بندوّر…", newVer: "فيه نسخة جديدة {v} — هتتثبت لوحدها لما تقفل التطبيق", saved: "اتحفظ ♥", removed: "اتشال",
      nDeals: "العروض", dealsT: "أقوى العروض", dDrops: "نزل سعرها", dTop: "أعلى العروض", dDropsSub: "إعلانات Kleinanzeigen اللي البايع نزّل سعرها (السعر القديم متشطب) — اختار الأقسام:",
      dFound: "{n} إعلان نزل سعره · آخر تحديث {t}", dNone: "مفيش إعلانات نزلت بالنسبة دي دلوقتي. جرّب نسبة أقل أو أقسام تانية.", sHot: "الأسخن", sOff: "أعلى خصم", sCheap: "الأرخص", sNew: "الأحدث",
      allShops: "كل المتاجر", mdSrc: "العروض من مجتمع mydealz.de (أمازون، ميديا ماركت، ساتورن، أوتو، ليدل…) — الدرجة ° = تقييم الناس", minAgo: "من {m} دقيقة", hAgo: "من {h} ساعة",
      tip: "الأسعار من الإعلانات نفسها — اتأكد من البائع قبل ما تدفع، وماتبعتش فلوس مقدّم لحد متعرفوش." },
    en: { tag: "Cheapest used in Germany", go: "Search", ph: "Product… e.g. iPhone 13 or Kinderwagen", nSearch: "Search", nFav: "Saved", nSet: "Settings",
      top: "Cheapest 3", all: "All listings ({n})", more: "Also search on", searched: "Searched:", none: "No matching listings. Try a more exact name or German.",
      loading: "Loading listings… ({d}/{a})", f_all: "All", f_ship: "Shipping", f_near: "Pickup only", f_vb: "Negotiable", f_free: "Free", f_drop: "Price dropped",
      s_price: "Cheapest", s_new: "Best match", whereAll: "All of Germany", where: "Where", plz: "Postcode (PLZ)", km: "{k} km", save: "Save",
      vb: "VB", free: "Free", ship: "Shipping", pickup: "Pickup", pro: "Dealer", defect: "Defect?", acc: "Accessory?", low: "Odd price", other: "Other model", noPrice: "No price",
      hRecent: "Recent searches", hClear: "Clear", hCats: "Popular", res: "{n} results", tr: "Translated to: {q}", badPlz: "Unknown postcode",
      favT: "Saved listings", favNone: "Nothing saved yet. Tap ♥ on a listing.", set: "Settings", lang: "Language", sources: "Sites",
      auto: "Silent auto-update (daily)", wifi: "Update on Wi-Fi only", check: "Check for update", checkNow: "Check now", ver: "Version", ok: "OK",
      upToDate: "You have the newest version {v}", searching: "Checking…", newVer: "New version {v} — installs by itself when you close the app", saved: "Saved ♥", removed: "Removed",
      nDeals: "Deals", dealsT: "Top deals", dDrops: "Price drops", dTop: "Top deals", dDropsSub: "Kleinanzeigen listings whose seller cut the price (old price crossed out) — pick categories:",
      dFound: "{n} reduced listings · updated {t}", dNone: "No listings with that drop right now. Try a lower % or other categories.", sHot: "Hottest", sOff: "Biggest discount", sCheap: "Cheapest", sNew: "Newest",
      allShops: "All shops", mdSrc: "Deals from the mydealz.de community (Amazon, MediaMarkt, Saturn, Otto, Lidl…) — ° = community votes", minAgo: "{m} min ago", hAgo: "{h} h ago",
      tip: "Prices come from the listings — check the seller before paying and never pay strangers in advance." },
  };
  let L = pref("lang", "ar"); const t = () => T[L] || T.ar;
  const eur = (v) => v == null ? t().noPrice : v === 0 ? t().free : (v % 1 ? v.toFixed(2).replace(".", ",") : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".")) + " €";
  function toast(m) { const e = $("#toast"); e.textContent = m; e.style.display = "block"; clearTimeout(toast.t); toast.t = setTimeout(() => { e.style.display = "none"; }, 2600); }

  const CATS = [["smartphone", "موبايلات", "Phones", "Handy"], ["laptop", "لابتوب", "Laptops", "Laptop"], ["tv", "تلفزيون", "TVs", "Fernseher"], ["gamepad-2", "بلايستيشن", "PlayStation", "PS5"],
    ["baby", "عربية أطفال", "Prams", "Kinderwagen"], ["sofa", "كنب", "Sofas", "Sofa"], ["washing-machine", "غسالات", "Washers", "Waschmaschine"], ["refrigerator", "ثلاجات", "Fridges", "Kühlschrank"],
    ["bike", "عجل", "Bikes", "Fahrrad"], ["watch", "ساعات", "Watches", "Smartwatch"], ["headphones", "سماعات", "Headphones", "Kopfhörer"], ["cooking-pot", "مطبخ", "Kitchen", "Thermomix"],
    ["shirt", "هدوم", "Clothes", "Winterjacke"], ["camera", "كاميرات", "Cameras", "Kamera"], ["car", "كرسي عربية", "Car seats", "Kindersitz"], ["book-open", "كتب", "Books", "Bücher"]];

  // ---------- query: Arabic -> German ----------
  async function toGerman(q) {
    if (!/[\u0600-\u06FF]/.test(q)) return q;
    try {
      const r = await fetcher("https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=ar&tl=de&q=" + encodeURIComponent(q), { json: true });
      return JSON.parse(r)[0].map((x) => x[0]).join("").trim() || q;
    } catch (_) { return q; }
  }
  // ---------- prices: "1.299 €", "35 € VB", "EUR 279,00", "Zu verschenken" ----------
  function priceDE(s) {
    s = String(s || "").replace(/\s+/g, " ");
    if (/verschenken/i.test(s)) return 0;
    const m = s.match(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?/); if (!m) return null;
    return parseFloat(m[1].replace(/\./g, "") + (m[2] ? "." + m[2] : ""));
  }
  const parse = (h) => new DOMParser().parseFromString(h, "text/html");
  const clean = (u) => { try { const x = new URL(u); x.search = ""; x.hash = ""; return x.toString(); } catch (_) { return u; } };

  // ---------- Kleinanzeigen (offers only, optional postcode + radius) ----------
  const KA = "https://www.kleinanzeigen.de";
  const slug = (q) => q.toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-").replace(/^-|-$/g, "") || "x";
  async function locId(plz) {
    const k = "kaLoc_" + plz, c = pref(k); if (c) return c;
    const j = JSON.parse(await fetcher(KA + "/s-ort-empfehlungen.json?query=" + encodeURIComponent(plz), { json: true }));
    const id = Object.keys(j).map((x) => x.replace("_", "")).find((x) => x !== "0"); if (!id) throw new Error(t().badPlz);
    setPref(k, id); return id;
  }
  async function kaUrl(q, page) {
    const plz = pref("plz"), r = +pref("km", "0"), s = slug(q), pg = page > 1 ? "seite:" + page + "/" : "";
    if (plz && r) { const id = await locId(plz); return `${KA}/s-anzeige:angebote/${plz}/${pg}${s}/k0l${id}r${r}`; }
    return `${KA}/s-anzeige:angebote/${pg}${s}/k0`;
  }
  function kaParse(html) {
    const d = parse(html), out = [];
    d.querySelectorAll("article[data-adid], article.aditem").forEach((a) => {
      const link = a.querySelector("a[href*='/s-anzeige/']");
      const href = a.getAttribute("data-href") || (link && link.getAttribute("href")); if (!href) return;
      const title = ((a.querySelector("h3, h2, .ellipsis") || {}).textContent || "").trim(); if (!title) return;
      const ptxt = [...a.querySelectorAll("p, .aditem-main--middle--price-shipping--price")].map((p) => p.textContent.trim()).find((x) => /€|VB|verschenken/i.test(x)) || "";
      const op = a.querySelector("p[class*='line-through'], s, del, .aditem-main--middle--price-shipping--old-price");
      const im = a.querySelector("img"), loc = ((a.querySelector(".aditem-main--top--left, span") || {}).textContent || "").trim();
      const price = priceDE(ptxt), old = op ? priceDE(op.textContent) : null;
      out.push({ src: "Kleinanzeigen", id: a.getAttribute("data-adid") || "", title, url: clean(new URL(href, KA).toString()), price, vb: /VB/.test(ptxt), old: old && price != null && old > price ? old : null,
        ship: /Versand möglich/i.test(a.textContent), pro: [...a.querySelectorAll("div, span")].some((e) => e.textContent.trim() === "PRO"),
        loc: loc.replace(/\s*\+\s*\d+\s*km$/, ""), image: im ? (im.getAttribute("src") || im.getAttribute("data-imgsrc") || "") : "" });
    });
    return out;
  }
  // ---------- eBay.de (used, sorted by price + shipping) ----------
  const ebUrl = (q) => "https://www.ebay.de/sch/i.html?_nkw=" + encodeURIComponent(q) + "&LH_ItemCondition=3000&_sop=15&LH_PrefLoc=1";
  function ebParse(html) {
    const d = parse(html), out = [], seen = new Set();
    d.querySelectorAll("a[href*='/itm/']").forEach((a) => {
      const li = a.closest("li") || a.closest("div.s-item, div.s-card"); if (!li || seen.has(li)) return;
      const m = (a.getAttribute("href") || "").match(/\/itm\/(?:[^/?]+\/)?(\d{9,})/); if (!m || m[1] === "123456") return; seen.add(li);
      const title = ((li.querySelector(".s-item__title, .s-card__title, [role=heading]") || a).textContent || "").replace(/^Neues Angebot\s*/i, "").replace(/Wird in neuem Fenster.*$/i, "").trim();
      if (!title || /^Shop on eBay$/i.test(title)) return;
      const txts = [...li.querySelectorAll("span, div")].filter((e) => !e.children.length).map((e) => e.textContent.trim());
      const pt = txts.find((x) => /^(EUR\s*)?[\d.]+,\d{2}(\s*€)?/.test(x) || /^EUR\s*[\d.]/.test(x)) || "";
      const sh = txts.find((x) => /Versand|Lieferung/i.test(x)) || "";
      const p = priceDE(pt); if (p == null) return;
      const shipCost = /kostenlos|gratis/i.test(sh) ? 0 : priceDE(sh) || 0, im = li.querySelector("img");
      out.push({ src: "eBay", title, url: "https://www.ebay.de/itm/" + m[1], price: Math.round((p + shipCost) * 100) / 100, ship: true, shipCost, vb: /Preisvorschlag/i.test(li.textContent),
        image: im ? (im.getAttribute("src") || im.getAttribute("data-defer-load") || "") : "", loc: (txts.find((x) => /^aus /i.test(x)) || "").replace(/^aus /i, "") });
    });
    return out;
  }
  // ---------- price memory: remember every Kleinanzeigen price we saw; a later lower price = drop ----------
  let MEM = null;
  const mem = () => { if (!MEM) { try { MEM = JSON.parse(pref("pmem", "{}")) || {}; } catch (_) { MEM = {}; } } return MEM; };
  function remember(list) {
    const m = mem(); let ch = false;
    list.forEach((o) => {
      if (!o.id || !(o.price > 0)) return;
      const e = m[o.id];
      if (e && e[0] > o.price * 1.05) { if (!o.old || e[0] > o.old) { o.old = e[0]; o.seenDrop = true; } }
      if (!e || o.price > e[0]) { m[o.id] = [Math.max(o.price, (e && e[0]) || 0), Date.now()]; ch = true; }
    });
    const k = Object.keys(m); if (k.length > 4000) { k.sort((a, b) => m[a][1] - m[b][1]).slice(0, k.length - 3000).forEach((x) => delete m[x]); ch = true; }
    if (ch) setPref("pmem", JSON.stringify(m));
    list.forEach((o) => { o.drop = o.old && o.price > 0 ? Math.round((1 - o.price / o.old) * 100) : 0; });
    return list;
  }

  // ---------- ranking: right product first, then cheapest ----------
  const norm = (s) => String(s).toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[^a-z0-9 ]+/g, " ");
  const STOP = new Set(["und", "oder", "der", "die", "das", "mit", "fur", "for", "the", "a", "ein", "eine", "neu", "gebraucht"]);
  const WANTED = /^\s*(suche|kaufe|ankauf|wir kaufen|tausche gegen)\b|\bankauf\b|reparatur|repair|\bmiete\b|zu vermieten/i;
  const ACC = /\b(hulle|huelle|case|cover|panzerglas|schutzfolie|folie|ladekabel|kabel|netzteil|ladegerat|tasche|halterung|ersatzteil|displayschutz|skin)\b/;
  const DEF = /\b(defekt|bastler|kaputt|gesperrt|icloud)\b/;
  const MOD = /\b(pro|max|mini|plus|ultra|lite|air|fe|xl)\b/g;
  function rank(q, list) {
    const nq = norm(q), words = nq.split(" ").filter((w) => w.length > 1 && !STOP.has(w)), qm = new Set(nq.match(MOD) || []);
    const keep = list.filter((o) => { const tt = norm(o.title).split(" "); return !WANTED.test(o.title) && words.every((w) => tt.some((x) => x === w || x.startsWith(w) || (w.length > 3 && x.includes(w)))); });
    keep.forEach((o) => { const tt = norm(o.title); o.acc = ACC.test(tt) && !ACC.test(nq); o.def = DEF.test(tt) && !DEF.test(nq); o.other = (tt.match(MOD) || []).some((m) => !qm.has(m)); });
    const real = keep.filter((o) => o.price > 0 && !o.acc && !o.def).map((o) => o.price).sort((a, b) => a - b), med = real.length ? real[Math.floor(real.length / 2)] : 0;
    keep.forEach((o) => { o.low = med > 0 && o.price > 0 && o.price < med * 0.3; o.bad = o.acc || o.def || o.low; });
    const key = (o) => (o.price == null ? 1e9 : o.price);
    return keep.sort((a, b) => (a.bad - b.bad) || (a.other - b.other) || key(a) - key(b));
  }

  // ---------- search ----------
  let busy = false, R = null, F = "all";
  const cache = {};
  const srcOn = (k) => pref("src_" + k, "true") === "true";
  async function get2(url, parser) {
    let list = []; try { list = parser(await fetcher(url)); } catch (e) { if (!N) throw e; }
    if (!list.length && N) list = parser(await fetcher(url, { render: true, wait: "article, li.s-item, li.s-card" }));
    return list;
  }
  async function run(q0) {
    q0 = (q0 || "").trim(); if (q0.length < 2 || busy) return;
    $("#q").value = q0; $("#q").blur(); addRecent(q0); $("#home").innerHTML = ""; F = "all"; show("search");
    const ck = q0 + "|" + pref("plz") + "|" + pref("km", "0") + "|" + srcOn("ka") + srcOn("eb");
    if (cache[ck] && Date.now() - cache[ck].at < 10 * 60000) { R = cache[ck]; return render(true); }
    busy = true; $("#bar").hidden = false;
    const q = await toGerman(q0);
    const jobs = [];
    R = { q0, q, raw: [], src: {}, done: 0, all: 0, at: Date.now() };
    const job = (name, p) => { R.all++; jobs.push(p.then((l) => { R.raw.push(...l); R.src[name] = l.length; }, (e) => { R.src[name] = "✕ " + String(e.message || e).slice(0, 40); }).finally(() => { R.done++; render(false); })); };
    if (srcOn("ka")) { job("Kleinanzeigen", kaUrl(q, 1).then((u) => { R.kaUrl = u; return get2(u, kaParse); })); job("Kleinanzeigen 2", kaUrl(q, 2).then((u) => fetcher(u)).then(kaParse)); }
    if (srcOn("eb")) job("eBay", get2(ebUrl(q), ebParse));
    render(false);
    await Promise.all(jobs);
    const seen = new Set(); R.raw = remember(R.raw.filter((o) => !seen.has(o.url) && seen.add(o.url)));
    busy = false; $("#bar").hidden = true; cache[ck] = R; render(true);
  }
  const card = (o, i) => `<a class="c${o.bad ? " bad" : ""}" href="${esc(o.url)}">${o.image ? `<img loading="lazy" src="${esc(o.image)}" alt="">` : `<div class="noimg"></div>`}
    <span class="src ${o.src === "eBay" ? "eb" : ""}">${o.src}</span>${i != null ? `<span class="med">${["🥇", "🥈", "🥉"][i]}</span>` : ""}
    <button type="button" class="fav${isFav(o.url) ? " on" : ""}" data-fav="${esc(o.url)}" aria-label="save">${ic("heart")}</button>
    <div class="ttl">${esc(o.title)}</div><div class="p${o.price === 0 ? " free" : ""}"><span dir="ltr">${eur(o.price)}</span>${o.vb ? ` <small>${t().vb}</small>` : ""}${o.old ? ` <s class="old" dir="ltr">${eur(o.old)}</s>` : ""}</div>${o.drop >= 5 ? `<span class="drop" dir="ltr">-${o.drop}%</span>` : ""}
    <div class="meta">${o.loc ? `<span>📍 ${esc(o.loc)}</span>` : ""}<span>${o.ship ? `📦 ${t().ship}${o.shipCost ? ` <span dir="ltr">+${eur(o.shipCost)}</span>` : ""}` : `🤝 ${t().pickup}`}</span>${o.pro ? `<span>${t().pro}</span>` : ""}
    ${o.def ? `<span class="w">${t().defect}</span>` : ""}${o.acc ? `<span class="w">${t().acc}</span>` : ""}${o.low ? `<span class="w">${t().low}</span>` : ""}${o.other ? `<span class="w">${t().other}</span>` : ""}</div></a>`;
  function links(q) {
    const e = encodeURIComponent(q);
    return [["Kleinanzeigen", (R && R.kaUrl) || `${KA}/s-anzeige:angebote/${slug(q)}/k0`], ["eBay", ebUrl(q)], ["Vinted", "https://www.vinted.de/catalog?search_text=" + e + "&order=price_low_to_high"],
      ["Facebook Marketplace", "https://www.facebook.com/marketplace/search/?query=" + e + "&sortBy=price_ascend"], ["Shpock", "https://www.shpock.com/de-de/results?q=" + e],
      ["rebuy", "https://www.rebuy.de/kaufen/suchen?q=" + e], ["Back Market", "https://www.backmarket.de/de-de/search?q=" + e], ["momox shop", "https://www.momox-shop.de/angebote?searchparam=" + e]];
  }
  function render(done) {
    if (!R) return;
    const tx = t(), all = rank(R.q, R.raw.slice());
    const list = all.filter((o) => F === "all" || (F === "ship" ? o.ship : F === "near" ? !o.ship : F === "free" ? o.price === 0 : F === "drop" ? o.drop >= 5 : o.vb));
    const top = all.filter((o) => !o.bad && !o.other && o.price > 0).slice(0, 3);
    let h = `<div class="muted" style="margin-top:10px">${tx.searched} <b>${esc(R.q0)}</b>${R.q !== R.q0 ? " · " + fmt(tx.tr, { q: esc(R.q) }) : ""} · ${fmt(tx.res, { n: all.length })}</div>`;
    if (!done) h += `<div class="muted">${fmt(tx.loading, { d: R.done, a: R.all })}</div>`;
    if (top.length) h += `<h3 class="sec">${tx.top}</h3><div class="grid">${top.map((o, i) => card(o, i)).join("")}</div>`;
    else if (done) h += `<div class="empty">${ic("search")}<br>${tx.none}</div>`;
    if (all.length) {
      h += `<h3 class="sec">${fmt(tx.all, { n: all.length })}</h3><div class="chips" id="fil">${[["all", tx.f_all], ["drop", "📉 " + tx.f_drop], ["ship", tx.f_ship], ["near", tx.f_near], ["vb", tx.f_vb], ["free", tx.f_free]]
        .map(([k, l]) => `<button type="button" class="${F === k ? "on" : ""}" data-f="${k}">${l}</button>`).join("")}</div><div class="grid">${list.slice(0, 160).map((o) => card(o)).join("")}</div>`;
    }
    h += `<h3 class="sec">${tx.more}</h3><div class="links">${links(R.q).map(([n, u]) => `<a href="${esc(u)}">${ic("external-link")}${n}</a>`).join("")}</div>`;
    if (done) h += `<div class="muted" style="margin-top:14px">💡 ${tx.tip}</div><div class="muted srcs">${Object.entries(R.src).map(([k, v]) => `${k}: ${v}`).join(" · ")}</div>`;
    $("#out").innerHTML = h;
  }

  // ================= 🔥 deals tab: 📉 Kleinanzeigen price drops + 🔥 mydealz top deals =================
  let DM = "drops", DQ = null, DD = null, DBusy = false, dMin = +pref("dropMin", "20"), dSort = "hot", dMerch = "", dFeed = "hot";
  const DROP_CATS = ["Handy", "iPhone", "Laptop", "Fernseher", "PS5", "Kinderwagen", "Sofa", "Fahrrad", "Waschmaschine", "Kühlschrank", "Kamera", "Smartwatch"];
  const dropKeys = () => { try { const k = JSON.parse(pref("dropKeys", "null")); if (Array.isArray(k) && k.length) return k; } catch (_) {} return ["iPhone", "Laptop", "Fernseher", "PS5", "Kinderwagen", "Sofa"]; };
  async function pool(tasks, n) { const out = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < tasks.length) { const k = i++; try { out[k] = await tasks[k](); } catch (_) { out[k] = []; } } })); return out; }
  async function loadDrops(force) {
    const keys = [...new Set(dropKeys().concat(recents().filter((q) => !/[\u0600-\u06FF]/.test(q)).slice(0, 3)))].slice(0, 9);
    const ck = keys.join("|") + pref("plz") + pref("km", "0");
    if (!force && DQ && DQ.ck === ck && Date.now() - DQ.at < 60 * 60000) return renderDeals();
    DBusy = true; DQ = { ck, at: Date.now(), list: [], done: 0, all: keys.length * 2 }; renderDeals();
    const tasks = []; keys.forEach((q) => [1, 2].forEach((pg) => tasks.push(() => kaUrl(q, pg).then((u) => fetcher(u)).then((h) => { const l = kaParse(h).map((o) => Object.assign(o, { q })); DQ.done++; renderDeals(); return l; }).catch(() => { DQ.done++; return []; }))));
    const res = await pool(tasks, 4), seen = new Set();
    DQ.list = remember(res.flat().filter((o) => !seen.has(o.url) && seen.add(o.url) && !WANTED.test(o.title)));
    DBusy = false; DQ.at = Date.now(); renderDeals();
  }
  // mydealz RSS: title "131° - Name ►3,99€", <pepper:merchant name price>, <media:content url>, description "… statt 19,99 €"
  const MD = "https://www.mydealz.de/rss/";
  const FEEDS = [["hot", "🔥 الأسخن", "🔥 Hottest"], ["ka", "🟢 Kleinanzeigen", "🟢 Kleinanzeigen"], ["new", "🆕 جديد", "🆕 New"], ["gruppe/elektronik", "إلكترونيات", "Electronics"], ["gruppe/smartphone", "موبايلات", "Phones"],
    ["gruppe/computer", "كمبيوتر", "Computers"], ["gruppe/gaming", "ألعاب", "Gaming"], ["gruppe/haushaltsgeraete", "أجهزة البيت", "Appliances"], ["gruppe/home-living", "البيت", "Home"],
    ["gruppe/supermarkt", "سوبرماركت", "Supermarket"], ["gruppe/drogerie", "صيدلية وتجميل", "Drugstore"], ["gruppe/fashion-accessoires", "موضة", "Fashion"], ["gruppe/kinder", "أطفال", "Kids"],
    ["gruppe/spielzeug", "لعب أطفال", "Toys"], ["gruppe/sport", "رياضة", "Sport"], ["gruppe/garten-baumarkt", "جنينة وعدة", "DIY & garden"], ["gruppe/reisen", "سفر", "Travel"],
    ["gruppe/telefon-internet", "خطوط ونت", "Mobile & internet"], ["gruppe/auto-motorrad", "عربيات", "Car"], ["gruppe/freebies", "ببلاش", "Freebies"]];
  function mdParse(xml) {
    const d = new DOMParser().parseFromString(xml, "text/xml"), out = [];
    const ns = (el, tag) => el.getElementsByTagNameNS("*", tag)[0] || el.getElementsByTagName(tag)[0];
    [...d.getElementsByTagName("item")].forEach((it) => {
      const g = (tag) => ((it.getElementsByTagName(tag)[0] || {}).textContent || "").trim();
      let title = g("title"); const tm = title.match(/^(-?\d+)°\s*-\s*/); const temp = tm ? +tm[1] : null; if (tm) title = title.slice(tm[0].length);
      const m = ns(it, "merchant"), img = ns(it, "content") || ns(it, "thumbnail"), desc = g("description");
      const price = m && m.getAttribute("price") ? priceDE(m.getAttribute("price")) : null;
      const sm = desc.replace(/<[^>]+>/g, " ").match(/statt\s*(?:UVP\s*)?(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?)\s*(?:€|EUR)/i);
      const old = sm ? priceDE(sm[1]) : null;
      out.push({ title, url: g("link"), temp, merchant: m ? m.getAttribute("name") || "" : "", price, old: old && price != null && old > price ? old : null,
        drop: old && price != null && old > price ? Math.round((1 - price / old) * 100) : 0, image: img ? img.getAttribute("url") || "" : "", cat: g("category"), at: Date.parse(g("pubDate")) || 0 });
    });
    return out;
  }
  async function loadMd(force) {
    const ck = dFeed;
    if (!force && DD && DD.ck === ck && Date.now() - DD.at < 20 * 60000) return renderDeals();
    DBusy = true; DD = { ck, at: Date.now(), list: [] }; renderDeals();
    try { DD.list = mdParse(await fetcher(MD + dFeed)); DD.err = ""; } catch (e) { DD.err = String(e.message || e); }
    if (dFeed === "new" || dFeed.startsWith("gruppe")) dSort = dSort === "hot" ? "new" : dSort;
    DBusy = false; DD.at = Date.now(); renderDeals();
  }
  const tAgo = (ms) => { const m = Math.max(0, Math.round((Date.now() - ms) / 60000)); return m < 60 ? fmt(t().minAgo, { m }) : fmt(t().hAgo, { h: Math.round(m / 60) }); };
  function mdCard(o) {
    return `<a class="c" href="${esc(o.url)}">${o.image ? `<img loading="lazy" src="${esc(o.image)}" alt="" style="object-fit:contain;background:#fff">` : `<div class="noimg"></div>`}
      ${o.merchant ? `<span class="src md">${esc(o.merchant)}</span>` : ""}
      <div class="ttl">${esc(o.title)}</div><div class="p${o.price === 0 ? " free" : ""}">${o.price != null ? `<span dir="ltr">${eur(o.price)}</span>` : ""}${o.old ? ` <s class="old" dir="ltr">${eur(o.old)}</s>` : ""}</div>
      ${o.drop >= 5 ? `<span class="drop" dir="ltr">-${o.drop}%</span>` : ""}<div class="meta">${o.temp != null ? `<span class="temp${o.temp >= 500 ? " t3" : o.temp >= 200 ? " t2" : ""}" dir="ltr">🔥 ${o.temp}°</span>` : ""}${o.cat ? `<span>${esc(o.cat)}</span>` : ""}${o.at ? `<span>🕒 ${tAgo(o.at)}</span>` : ""}</div></a>`;
  }
  function dropsHtml() {
    const tx = t(); let h = "";
    h += `<div class="muted">${tx.dDropsSub}</div><div class="chips" id="dMin">${[10, 20, 30, 50].map((v) => `<button type="button" data-min="${v}" class="${dMin === v ? "on" : ""}">-${v}%+</button>`).join("")}</div>
        <div class="chips" id="dKeys">${DROP_CATS.concat(dropKeys().filter((k) => !DROP_CATS.includes(k))).map((k) => `<button type="button" data-dk="${esc(k)}" class="${dropKeys().includes(k) ? "on" : ""}">${esc(k)}</button>`).join("")}</div>`;
    if (!DQ) h += "";
    else if (DBusy) h += `<div class="muted">${fmt(tx.loading, { d: DQ.done, a: DQ.all })}</div>`;
    const L2 = DQ ? DQ.list.filter((o) => o.drop >= dMin).sort((a, b) => b.drop - a.drop || (b.old - b.price) - (a.old - a.price)) : [];
    if (DQ && !DBusy) h += `<div class="muted">${fmt(tx.dFound, { n: L2.length, t: tAgo(DQ.at) })}</div>`;
    h += L2.length ? `<div class="grid">${L2.slice(0, 150).map((o) => card(o)).join("")}</div>` : DQ && !DBusy ? `<div class="empty">📉<br>${tx.dNone}</div>` : "";
    return h;
  }
  function renderDeals() {
    const tx = t(), el = $("#dealOut"); if (!el) return;
    $("#dealT").textContent = tx.dealsT;
    let h = `<div class="seg2"><button type="button" data-dm="drops" class="${DM === "drops" ? "on" : ""}">📉 ${tx.dDrops}</button><button type="button" data-dm="md" class="${DM === "md" ? "on" : ""}">🔥 ${tx.dTop}</button>
      <button type="button" class="rf" id="dRefresh" aria-label="refresh">${ic("refresh-cw")}</button></div>`;
    if (DBusy) h += `<div class="bar"><i></i></div>`;
    if (DM === "drops") {
      h += dropsHtml();
    } else {
      h += `<div class="chips" id="dFeeds">${FEEDS.map(([k, ar, en]) => `<button type="button" data-feed="${k}" class="${dFeed === k ? "on" : ""}">${L === "ar" ? ar : en}</button>`).join("")}</div>`;
      if (dFeed === "ka") { el.innerHTML = h + dropsHtml(); return; }
      const list0 = DD ? DD.list : [];
      const merch = Object.entries(list0.reduce((m, o) => { if (o.merchant) m[o.merchant] = (m[o.merchant] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 12).map((x) => x[0]);
      h += `<div class="chips" id="dSort">${[["hot", "🔥 " + tx.sHot], ["off", "📉 " + tx.sOff], ["cheap", "💶 " + tx.sCheap], ["new", "🕒 " + tx.sNew]].map(([k, l]) => `<button type="button" data-ds="${k}" class="${dSort === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
      if (merch.length) h += `<div class="chips" id="dMerch"><button type="button" data-mc="" class="${!dMerch ? "on" : ""}">${tx.allShops}</button>${merch.map((m) => `<button type="button" data-mc="${esc(m)}" class="${dMerch === m ? "on" : ""}">${esc(m)}</button>`).join("")}</div>`;
      let L2 = list0.filter((o) => !dMerch || o.merchant === dMerch);
      const key = { hot: (o) => -(o.temp ?? -1e4), off: (o) => -o.drop, cheap: (o) => o.price ?? 1e9, new: (o) => -o.at }[dSort];
      L2 = L2.slice().sort((a, b) => key(a) - key(b));
      if (DD && DD.err && !L2.length) h += `<div class="empty">⚠️ ${esc(DD.err)}</div>`;
      h += L2.length ? `<div class="grid">${L2.map(mdCard).join("")}</div><div class="muted srcs">${tx.mdSrc}</div>` : "";
    }
    el.innerHTML = h;
  }
  function openDeals() { show("deals"); DM === "drops" || dFeed === "ka" ? loadDrops(false) : loadMd(false); }
  document.addEventListener("click", (e) => {
    if (!e.target.closest || !e.target.closest("#dealOut")) return;
    const b = (s) => e.target.closest(s);
    if (b("[data-dm]")) { DM = b("[data-dm]").dataset.dm; renderDeals(); return DM === "drops" || dFeed === "ka" ? loadDrops(false) : loadMd(false); }
    if (b("#dRefresh")) return DM === "drops" || dFeed === "ka" ? loadDrops(true) : loadMd(true);
    if (b("[data-min]")) { dMin = +b("[data-min]").dataset.min; setPref("dropMin", dMin); return renderDeals(); }
    if (b("[data-dk]")) { const k = b("[data-dk]").dataset.dk, ks = dropKeys(), i = ks.indexOf(k); if (i >= 0) { if (ks.length > 1) ks.splice(i, 1); } else ks.push(k); setPref("dropKeys", JSON.stringify(ks)); return loadDrops(false); }
    if (b("[data-feed]")) { dFeed = b("[data-feed]").dataset.feed; dMerch = ""; dSort = dFeed === "hot" ? "hot" : "new"; return dFeed === "ka" ? loadDrops(false) : loadMd(false); }
    if (b("[data-ds]")) { dSort = b("[data-ds]").dataset.ds; return renderDeals(); }
    if (b("[data-mc]")) { dMerch = b("[data-mc]").dataset.mc; return renderDeals(); }
  });

  // ---------- saved listings ----------
  let FAVS = null;
  const favs = () => { if (!FAVS) { try { FAVS = JSON.parse(pref("favs", "[]")) || []; } catch (_) { FAVS = []; } } return FAVS; };
  const isFav = (u) => favs().some((f) => f.url === u);
  function syncFav() { const n = favs().length; $("#favCnt").hidden = !n; $("#favCnt").textContent = n; }
  function toggleFav(u) {
    const i = favs().findIndex((f) => f.url === u);
    if (i >= 0) { favs().splice(i, 1); toast(t().removed); }
    else { const o = (R && R.raw.find((x) => x.url === u)) || (DQ && DQ.list.find((x) => x.url === u)); if (!o) return; favs().unshift(Object.assign({ at: Date.now() }, o)); toast(t().saved); }
    setPref("favs", JSON.stringify(favs())); syncFav();
    document.querySelectorAll(`[data-fav="${CSS.escape(u)}"]`).forEach((b) => b.classList.toggle("on", isFav(u)));
    if (!$("#vFav").hidden) renderFavs();
  }
  function renderFavs() {
    $("#favT").textContent = t().favT;
    $("#favOut").innerHTML = favs().length ? `<div class="grid">${favs().map((o) => card(o)).join("")}</div>` : `<div class="empty">${ic("heart")}<br>${t().favNone}</div>`;
  }

  // ---------- home ----------
  const recents = () => { try { return JSON.parse(pref("recent", "[]")) || []; } catch (_) { return []; } };
  function addRecent(q) { setPref("recent", JSON.stringify([q].concat(recents().filter((x) => x !== q)).slice(0, 8))); }
  function home() {
    if (busy || $("#out").innerHTML) { $("#home").innerHTML = ""; return; }
    const tx = t(), r = recents(); let h = "";
    if (r.length) h += `<div class="hsec"><span>${tx.hRecent}</span><button type="button" id="hClear">${tx.hClear}</button></div><div class="recents">${r.map((q) => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>`;
    h += `<div class="hsec"><span>${tx.hCats}</span></div><div class="cats">${CATS.map(([e, ar, en, q]) => `<button type="button" data-q="${esc(q)}">${ic(e)}${L === "ar" ? ar : en}</button>`).join("")}</div>`;
    $("#home").innerHTML = h;
  }
  function whereLbl() { const p = pref("plz"), k = +pref("km", "0"); $("#where").innerHTML = ic("map-pin") + " " + (p && k ? `${esc(p)} · ${fmt(t().km, { k })}` : t().whereAll); }

  // ---------- sheets ----------
  function sheet(h) { $("#sheetIn").innerHTML = h; $("#sheet").classList.add("on"); }
  function unsheet() { $("#sheet").classList.remove("on"); }
  $("#sheet").onclick = (e) => { if (e.target.id === "sheet") unsheet(); };
  function whereSheet() {
    const tx = t(), k = pref("km", "0"); let km = k;
    sheet(`<h3>📍 ${tx.where}</h3><div class="set"><span>${tx.plz}</span><input id="plz" inputmode="numeric" maxlength="5" value="${esc(pref("plz"))}" placeholder="58332"></div>
      <div class="chips" id="kmc" style="margin-top:12px">${[["0", tx.whereAll], ["5"], ["10"], ["30"], ["50"], ["100"]].map(([v, l]) => `<button type="button" data-k="${v}" class="${k === v ? "on" : ""}">${l || fmt(tx.km, { k: v })}</button>`).join("")}</div>
      <div class="muted" id="wmsg"></div><button class="btn" id="wsave">${tx.save}</button>`);
    $("#kmc").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; km = b.dataset.k; [...$("#kmc").children].forEach((x) => x.classList.toggle("on", x === b)); };
    $("#wsave").onclick = async () => {
      const plz = $("#plz").value.trim();
      if (km !== "0" && !/^\d{5}$/.test(plz)) { $("#wmsg").textContent = tx.badPlz; return; }
      if (km !== "0") { try { await locId(plz); } catch (e) { $("#wmsg").textContent = e.message; return; } }
      setPref("plz", plz); setPref("km", km); unsheet(); whereLbl(); if (R && $("#q").value) { R = null; run($("#q").value); }
    };
  }
  const sw = (k, d, label) => `<div class="set"><span>${label}</span><label class="switch"><input type="checkbox" data-p="${k}" ${pref(k, d) === "true" ? "checked" : ""}><span></span></label></div>`;
  function settings() {
    const tx = t(), v = N && N.version ? N.version() : "1.0.dev";
    sheet(`<h3>⚙️ ${tx.set}</h3>
      <div class="set"><span>${tx.lang}</span><span class="seg" id="langSeg"><button type="button" data-l="ar" class="${L === "ar" ? "on" : ""}">العربية</button><button type="button" data-l="en" class="${L === "en" ? "on" : ""}">English</button></span></div>
      <div class="set"><span>📍 ${tx.where}</span><button type="button" class="btn ghost" id="sWhere">${$("#where").textContent.trim()}</button></div>
      <div class="hsec"><span>${tx.sources}</span></div>${sw("src_ka", "true", "Kleinanzeigen")}${sw("src_eb", "true", "eBay (gebraucht)")}
      ${sw("auto", "true", "🤫 " + tx.auto)}${sw("wifi", "true", "📶 " + tx.wifi)}
      <div class="set"><span>🔍 ${tx.check}</span><button type="button" class="btn ghost" id="sCheck">${tx.checkNow}</button></div>
      <div class="set"><span>ℹ️ ${tx.ver}</span><b dir="ltr">${esc(v)}</b></div>
      <div class="credit">Designed by Muhammad Toffaha</div><button class="btn" id="sOk">${tx.ok}</button>`);
    $("#sheetIn").onchange = (e) => { const i = e.target.closest("[data-p]"); if (i) setPref(i.dataset.p, i.checked); };
    $("#langSeg").onclick = (e) => { const b = e.target.closest("[data-l]"); if (!b) return; L = b.dataset.l; setPref("lang", L); applyLang(); settings(); };
    $("#sWhere").onclick = whereSheet; $("#sOk").onclick = unsheet;
    $("#sCheck").onclick = () => { manual = true; toast(tx.searching); try { N.checkUpdate(); } catch (_) { onUpdate(""); } };
  }
  // ---------- silent updates (installed when the app is closed; no pop-up) ----------
  let manual = false;
  function onUpdate(json) {
    let u = null; try { u = json ? JSON.parse(json) : null; } catch (_) {}
    const cur = N && N.versionCode ? Number(N.versionCode()) : 0;
    if (manual) toast(u && u.code > cur ? fmt(t().newVer, { v: "1.0." + u.code }) : fmt(t().upToDate, { v: N && N.version ? N.version() : "" }));
    if (manual && u && u.code > cur) try { N.installUpdate(u.url); } catch (_) {}
    manual = false;
  }

  // ---------- views + events ----------
  function show(v) {
    $("#vSearch").hidden = v !== "search"; $("#vFav").hidden = v !== "fav"; $("#vDeals").hidden = v !== "deals";
    $("#nSearch").classList.toggle("on", v === "search"); $("#nFav").classList.toggle("on", v === "fav"); $("#nDeals").classList.toggle("on", v === "deals");
    if (v === "fav") renderFavs(); window.scrollTo(0, 0);
  }
  function applyLang() {
    const tx = t(); document.documentElement.lang = L; document.documentElement.dir = L === "ar" ? "rtl" : "ltr";
    $("#tag").textContent = tx.tag; $("#q").placeholder = tx.ph; $("#go").textContent = tx.go;
    [["#nSearch", "search", tx.nSearch], ["#nDeals", "flame", tx.nDeals], ["#nFav", "heart", tx.nFav], ["#nSet", "settings", tx.nSet]].forEach(([s, i, l]) => { const b = $(s); b.querySelector("span").textContent = l; const bb = b.querySelector("b"); bb.querySelectorAll("svg").forEach((x) => x.remove()); bb.insertAdjacentHTML("afterbegin", ic(i)); });
    whereLbl(); if (R) render(!busy); else home(); if (!$("#vFav").hidden) renderFavs(); if (!$("#vDeals").hidden) renderDeals();
  }
  $("#f").onsubmit = (e) => { e.preventDefault(); run($("#q").value); };
  $("#q").addEventListener("input", () => { if (!$("#q").value && !busy) { $("#out").innerHTML = ""; R = null; home(); } });
  document.addEventListener("click", (e) => {
    const fv = e.target.closest("[data-fav]"); if (fv) { e.preventDefault(); e.stopPropagation(); return toggleFav(fv.dataset.fav); }
    const f = e.target.closest("[data-f]"); if (f) { F = f.dataset.f; return render(!busy); }
    const q = e.target.closest("[data-q]"); if (q) return run(q.dataset.q);
    if (e.target.closest("#hClear")) { setPref("recent", "[]"); return home(); }
  }, true);
  $("#where").onclick = whereSheet;
  $("#nSearch").onclick = () => show("search"); $("#nDeals").onclick = openDeals; $("#nFav").onclick = () => show("fav"); $("#nSet").onclick = settings;

  window.App = {
    onUpdate, onProgress() {}, onInstallMsg: (m) => toast(m), run, priceDE, kaParse, ebParse, rank, mdParse, remember, deals: openDeals,
    back() { if ($("#sheet").classList.contains("on")) { unsheet(); return true; } if (!$("#vFav").hidden || !$("#vDeals").hidden) { show("search"); return true; } if (R) { R = null; $("#out").innerHTML = ""; $("#q").value = ""; home(); return true; } return false; },
  };
  applyLang(); syncFav();
  setTimeout(() => { try { N && N.checkUpdate(); } catch (_) {} }, 2000);
})();
