# 💶 Billiger

Android app: type a product in **German, English or Arabic** and see the **cheapest used offers in Germany**.

* 🔎 Searches **Kleinanzeigen** (2 pages, offers only) and **eBay.de** (used, price + shipping) from the phone itself. No server.
* 🥇 Shows the top 3 exact matches, then all listings. Wanted ads, repair services and off-topic items are dropped. Accessories, defects, other models and odd prices are flagged and moved down.
* 📍 Optional postcode + radius (5–100 km) for Kleinanzeigen.
* 🔗 One-tap searches on Vinted, Facebook Marketplace, Shpock, rebuy, Back Market and momox.
* ♥ Saved listings, AR/EN interface, Arabic queries translated to German.
* 🤫 Silent daily self-update from GitHub Releases (`billiger-vN`), installed and updated by JAMA.

If a site changes its page layout, fix `kaParse` / `ebParse` in `app/src/main/assets/www/app.js` and refresh the recorded pages in `tests/fixtures/`.

Designed by Muhammad Toffaha
