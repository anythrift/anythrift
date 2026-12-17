/* anythrift storefront. Reads window.ANYTHRIFT (items.js).
   Pages are shared with the dev copy: when <body class="is-dev"> every link points at the dev-* pages,
   and "at:render" events let dev.js add its layer on top. */
function boot() {
  var D = window.ANYTHRIFT || { items: [], stores: [], sample: false };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var money = function (n) { return "$" + Number(n).toFixed(2); };
  var isLink = function (u) { return /^https:\/\/(buy|checkout)\.stripe\.com\//.test(u || ""); };
  var P = document.body.classList.contains("is-dev") ? "dev-" : "";
  var page = function (f) { return P + f; };
  var fire = function (view) { document.dispatchEvent(new CustomEvent("at:render", { detail: { view: view } })); };
  window.AT_SITE = { data: D, money: money, esc: esc };

  var bar = $("#sample-bar");
  if (bar) bar.hidden = !!D.live;
  var EX = '<span class="pill ex">Example</span>';

  // Simple line drawings stand in for photos until real ones exist.
  var ICONS = {
    Kitchen: '<path d="M10 30h44"/><path d="M14 30c0 12 8 20 18 20s18-8 18-20"/><path d="M26 22c0-4 4-4 4-8M36 22c0-4 4-4 4-8"/>',
    "Home decor": '<path d="M22 14h20l6 18H16z"/><path d="M32 32v16"/><path d="M22 52h20"/>',
    Clothing: '<path d="M24 12l-12 8 5 9 5-3v26h20V26l5 3 5-9-12-8c-1 4-4 6-8 6s-7-2-8-6z"/>',
    Accessories: '<path d="M16 26h32l-3 24H19z"/><path d="M24 26c0-8 4-12 8-12s8 4 8 12"/>',
    Books: '<path d="M14 14h16v36H14zM30 18h14v32H30zM44 22l8 2-6 26-8-2"/>',
    Electronics: '<rect x="10" y="20" width="44" height="28" rx="4"/><circle cx="32" cy="34" r="8"/><path d="M22 20l4-6h12l4 6"/>'
  };
  var TINT = { Kitchen: "t1", "Home decor": "t2", Clothing: "t3", Accessories: "t4", Books: "t5", Electronics: "t6" };
  var STAMP = '<div class="sold-stamp" aria-hidden="true"><img src="sold-stamp.png" alt=""></div>';
  function photo(cat, label, src, sold) {
    var st = sold ? STAMP : "", cls = sold ? " is-sold" : "";
    if (src) return '<div class="photo' + cls + '"><img src="' + esc(src) + '" alt="' + esc(label) + (sold ? " (sold)" : "") + '" loading="lazy">' + st + "</div>";
    var p = ICONS[cat] || '<rect x="14" y="14" width="36" height="36" rx="4"/>';
    return '<div class="photo ' + (TINT[cat] || "") + cls + '" role="img" aria-label="Photo placeholder: ' + esc(label) + '"><svg viewBox="0 0 64 64" aria-hidden="true">' + p +
      "</svg>" + (sold ? "" : "<span>Photo coming</span>") + st + "</div>";
  }
  var PIN = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z"/><circle cx="8" cy="6.5" r="1.8"/></svg>';

  function cardHtml(i) {
    var sold = i.status === "sold", held = i.status === "pending";
    var priceHtml = sold ? '<span class="pill warn">Sold</span>'
      : held ? '<span class="pill hold">On hold</span>'
      : i.ship_price != null
        ? '<div class="price"><span class="ptag">' + money(i.ship_price) + '</span></div>'
        : '<span class="pill">In-store only</span>';
    return '<a class="card" data-id="' + esc(i.id) + '" href="' + page("item-" + esc(i.id) + ".html") + '">' + photo(i.category, i.title, (i.photos || [])[0], sold) +
      '<div class="body"><span class="cat">' + esc(i.category) + (i.example ? " " + EX : "") + '</span><h3>' + esc(i.title) + '</h3>' + priceHtml +
      '<div class="meta">' + PIN + esc(i.store) + ", " + esc(i.town) + "</div></div></a>";
  }
  window.AT_SITE.cardHtml = cardHtml;

  /* ---------- anythrift Reserve (designer & vintage): its own look, never mixed with the thrift shop ---------- */
  var RV_MAIL = "anythrift.contact@gmail.com";
  var ART = {
    bag: '<path d="M14 30h36l-3 22H17z"/><path d="M14 30l3-4h30l3 4"/><path d="M24 26c0-9 3.5-13 8-13s8 4 8 13"/><path d="M15 36h34" opacity=".45"/><rect x="29" y="34" width="6" height="4.5" rx="1"/>',
    scarf: '<path d="M14 14h36v36H14z"/><path d="M19 19h26v26H19z" opacity=".5"/><circle cx="32" cy="32" r="7"/><path d="M14 50l-3 6M50 50l3 6M14 14l-3-6M50 14l3-6" opacity=".5"/>',
    bracelet: '<ellipse cx="32" cy="34" rx="17" ry="12"/><ellipse cx="32" cy="34" rx="12.5" ry="8" opacity=".5"/><path d="M17 31c2-3 4-5 6-6M41 25c2 1 4 3 6 6M20 41c2 2 5 3 8 4M36 45c3-1 6-2 8-4" />',
    coat: '<path d="M24 8l-10 8-4 44h44l-4-44-10-8"/><path d="M24 8c2 6 14 6 16 0"/><path d="M32 16v44"/><path d="M14 16c4 4 6 10 6 18M50 16c-4 4-6 10-6 18" opacity=".6"/>',
    loafer: '<path d="M10 42c0-5 4-8 9-9l10-2c4-1 7-6 12-6 6 0 9 4 11 8 2 3 3 6 3 9v2H10z"/><path d="M10 44h45"/><path d="M27 31c3 3 9 3 13 0" opacity=".6"/><path d="M29 35h9" opacity=".6"/>'
  };
  var rvReal = D.items.some(function (i) { return i.designer && i.status !== "removed"; });
  if (!D.live && !rvReal) {
    // Preview only: example listings show a boutique what Reserve looks like. They vanish once a real designer piece exists or the site goes live.
    D.stores = (D.stores || []).concat([{ id: "RVX", name: "Example boutique", town: "Westchester County", kind: "Designer & vintage consignment",
      hours: "By appointment through the boutique", boutique: true, example: true, instagram: "", lat: 40.9655, lng: -73.7470,
      blurb: "This is a preview of a boutique's page on Reserve. Each partner boutique gets one like it: its name at the top, a few words in its own voice, a link to its Instagram, and only its own pieces below." }]);
    var ex = function (id, art, cat, brand, model, price, grade, size, meas, inc, flaws, desc, photos, x) {
      var o = { id: id, rv_art: art, category: cat, title: model, designer: true, example: true, rv_preview: true, ship_price: price,
        condition: grade, flaws: flaws, measurements: meas, description: desc, store: "Example boutique", town: "Westchester County", photos: photos || [],
        specs: { brand: brand, model: model, size: size, inclusions: inc } };
      for (var k in (x || {})) o[k] = x[k];
      return o;
    };
    D.items = D.items.concat([
      ex("RV-EX1", "bag", "Bags", "Example house", "Quilted lambskin shoulder bag, 1990s", 2560, "Excellent", "Medium",
        "10 x 6.5 x 3 in; strap drop 9 in", "Dust bag, authenticity card", "Light rubbing on two base corners and faint hairline marks on the clasp, shown in photos.",
        "An example listing. A real one shows the boutique's own photos of the front, back, base, interior, serial or date code, hardware and every flaw.", null, { rv_mood: "soft", year: 1995, era: "1990s" }),
      ex("RV-EX2", "scarf", "Accessories", "Example house", "Silk twill scarf, 90 cm", 345, "Pristine", "90 x 90 cm",
        "35.4 x 35.4 in", "Original box", "None we could find.", "An example listing. Hand-rolled edges, original care label.", null, { rv_mood: "bright", year: 1989, tone: "#C8452E" }),
      ex("RV-EX3", "bracelet", "Jewelry", "Example house", "Gold-tone link bracelet, 1980s", 480, "Very good", "Fits a 6.5 to 7 in wrist",
        "7.25 in long; links 0.4 in wide", "Pouch", "Light surface scratches on the clasp from normal wear.", "An example listing. Hallmarks and clasp are photographed close up.", null, { rv_mood: "bright", year: 1985, era: "1980s", tone: "#C99A3A" }),
      ex("RV-EX4", "loafer", "Shoes", "Example house", "Calfskin penny loafers", 420, "Excellent", "EU 38 (US 8)",
        "Insole 9.6 in", "Dust bags", "Light wear on the soles; uppers clean.", "An example listing. Soles, insoles and size stamp are photographed.", null, { rv_mood: "soft", year: 1996 }),
      ex("RV-EX5", "bag", "Bags", "Example house", "Logo canvas shoulder bag", 890, "Very good", "Medium", "11 x 8 x 3 in", "Dust bag",
        "Light corner wear, shown in photos.", "An example listing.", null, { rv_mood: "bright", year: 1987, season: "Spring", tone: "#2F6B4F" }),
      ex("RV-EX6", "bag", "Bags", "Example house", "Oxblood patent top-handle bag", 640, "Excellent", "Small", "9 x 6 x 3.5 in", "None",
        "Faint marks on the base.", "An example listing.", null, { rv_mood: "bright", year: 1991, tone: "#8E1B2C" }),
      ex("RV-EX7", "coat", "Outerwear", "Example house", "Full-length ranch mink", 1450, "Very good", "Fits US 6 to 8", "Length 46 in", "Garment bag",
        "Lining lightly worn at the cuffs.", "An example listing.", null, { rv_mood: "soft", year: 1971, season: "Fall" }),
      ex("RV-EX8", "", "Shoes", "Emilio Pucci", "Printed silk mules", null, "Very good", "EU 38", "", "",
        "Light wear on the insole, shown in photos.", "An example listing using our own photos.", ["rv-pucci-1.jpg", "rv-pucci-2.jpg", "rv-pucci-3.jpg"], { cut: "rv-pucci.webp",  rv_mood: "bright", year: null }),
      ex("RV-EX9", "", "Shoes", "Jimmy Choo", "Suede platform mules", null, "Very good", "", "", "",
        "Wear on the wood platform edges.", "An example listing using our own photos.", ["rv-choo-1.jpg", "rv-choo-2.jpg", "rv-choo-3.jpg"], { cut: "rv-choo.webp",  rv_mood: "soft", year: null }),
      ex("RV-EX10", "", "Shoes", "Pancaldi", "Studded suede pumps", null, "Good", "US 6", "", "",
        "Light scuffing on the toes.", "An example listing using our own photos.", ["rv-pancaldi-1.jpg", "rv-pancaldi-2.jpg", "rv-pancaldi-3.jpg"], { cut: "rv-pancaldi.webp",  rv_mood: "soft", year: null })
    ]);
  }
  var rvMoney = function (n) {
    n = Number(n);
    return "$" + (n % 1 === 0 ? n.toLocaleString("en-US") : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  };
  var rvHref = function (i) { return i.rv_preview ? page("item.html") + "#" + encodeURIComponent(i.id) : page("item-" + i.id + ".html"); };
  var rvStore = function (name) { return (D.stores || []).filter(function (s) { return s.name === name; })[0]; };
  var rvName = function (i) { return (i.specs && i.specs.model) || i.title; };
  var rvTints = ["", " t2", " t3", " t4"];
  function rvPh(i, src, flag, n) {
    var sold = i.status === "sold";
    var inner = src ? '<img src="' + esc(src) + '" alt="' + esc(rvName(i)) + (sold ? " (sold)" : "") + '" loading="lazy">'
      : '<svg viewBox="0 0 64 64" role="img" aria-label="Illustration: ' + esc(rvName(i)) + '">' + (ART[i.rv_art] || ART.bag) + "</svg>";
    return '<div class="rv-ph' + rvTints[(n || 0) % 4] + (sold ? " is-sold" : "") + '">' + inner + (flag || "") + "</div>";
  }
  function rvCard(i, n) {
    var sold = i.status === "sold", held = i.status === "pending";
    var flag = sold ? '<span class="rv-flag dark">Sold</span>' : held ? '<span class="rv-flag">On hold</span>' : i.example ? '<span class="rv-flag">Example</span>' : "";
    var price = sold ? "Sold" : held ? "On hold" : i.ship_price != null ? rvMoney(i.ship_price) : "At the boutique";
    return '<a class="rv-card" href="' + rvHref(i) + '">' + rvPh(i, (i.photos || [])[0], flag, n) + '<span class="rv-plinth" aria-hidden="true"></span>' +
      '<span class="rv-brand">' + esc((i.specs && i.specs.brand) || i.category) + "</span><h3>" + esc(rvName(i)) + "</h3>" +
      '<span class="rv-price">' + price + '</span><span class="rv-from">' + esc(i.store) + "</span></a>";
  }
  var RV_HEAD = function () {
    return '<div class="wrap"><a class="rv-mark" href="' + page("reserve.html") + '"><svg class="rv-seal mini" viewBox="-18 -18 224 236" aria-hidden="true"><g transform="rotate(8 94 100)"><circle cx="94" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="3.6"/><circle cx="94" cy="100" r="84" fill="none" stroke="currentColor" stroke-width="1.1"/><path fill="currentColor" fill-rule="evenodd" d="M138.6 40.3Q138.3 39.9 137.2 39.8Q136.0 39.7 135.3 40.0Q134.6 40.3 133.0 42.0Q131.3 43.8 130.0 44.8Q128.7 45.8 122.3 52.3Q115.9 58.9 113.5 61.8Q111.2 64.8 109.5 66.5Q107.9 68.2 107.5 69.1Q107.1 70.1 106.4 70.7Q105.7 71.3 100.8 70.9Q95.9 70.5 94.9 70.3Q93.9 70.1 93.0 69.6Q92.2 69.2 92.0 68.5Q91.8 67.8 92.0 66.8Q92.2 65.8 92.2 62.3Q92.2 58.9 91.9 57.5Q91.6 56.2 90.9 54.5Q90.2 52.7 89.5 51.7Q88.8 50.7 87.9 49.9Q87.1 49.1 86.1 48.5Q85.1 47.8 81.9 46.9Q78.8 46.0 77.1 46.1Q75.5 46.2 72.0 47.6Q68.4 49.1 66.8 50.5Q65.1 51.9 64.2 53.6Q63.3 55.2 63.0 56.2Q62.7 57.2 62.7 58.9Q62.7 60.5 63.4 62.1Q64.1 63.7 65.9 65.5Q67.8 67.2 70.5 68.4Q73.3 69.6 74.7 70.1Q76.1 70.5 81.1 71.3Q86.1 72.1 86.5 72.5Q86.9 72.9 86.8 74.1Q86.7 75.4 85.6 78.4Q84.5 81.5 82.9 84.9Q81.2 88.4 81.0 89.7Q80.8 91.0 80.3 91.7Q79.8 92.3 79.0 92.5Q78.2 92.7 76.6 92.7Q75.1 92.7 73.6 93.1Q72.1 93.5 70.1 93.7Q68.2 93.9 63.0 95.2Q57.8 96.5 55.0 97.8Q52.3 99.0 50.2 100.9Q48.2 102.9 47.4 104.4Q46.6 105.9 46.2 107.3Q45.8 108.8 45.8 110.7Q45.8 112.6 46.5 115.0Q47.2 117.3 48.4 119.2Q49.6 121.0 51.4 122.7Q53.1 124.5 56.2 126.6Q59.2 128.7 60.3 129.2Q61.5 129.8 62.3 129.7Q63.1 129.6 63.4 129.1Q63.7 128.7 63.5 128.1Q63.3 127.5 59.1 124.8Q54.9 122.0 53.5 120.6Q52.1 119.2 51.2 117.8Q50.2 116.5 49.5 114.4Q48.8 112.2 48.8 110.6Q48.8 109.0 49.7 106.8Q50.7 104.7 52.4 103.1Q54.1 101.4 56.7 100.3Q59.2 99.2 63.5 98.1Q67.8 97.0 69.7 96.7Q71.6 96.5 73.3 96.1Q74.9 95.7 76.0 95.7Q77.1 95.7 77.6 96.1Q78.0 96.5 78.0 97.2Q78.0 97.8 77.2 99.8Q76.5 101.8 74.2 106.7Q71.8 111.6 71.8 112.1Q71.8 112.6 72.2 113.1Q72.5 113.5 73.2 113.5Q73.9 113.5 74.3 113.1Q74.7 112.6 76.8 108.3Q79.0 103.9 79.9 101.4Q80.8 99.0 81.2 97.3Q81.6 95.5 82.5 94.9Q83.5 94.3 85.6 94.0Q87.7 93.7 88.4 93.8Q89.0 93.9 89.3 94.2Q89.6 94.5 89.6 94.9Q89.6 95.3 86.3 100.4Q83.1 105.5 81.9 106.8Q80.8 108.2 77.6 113.1Q74.3 117.9 73.6 118.5Q72.9 119.0 72.7 118.8Q72.5 118.6 72.5 117.6Q72.5 116.7 72.2 116.4Q71.8 116.1 71.1 116.1Q70.4 116.1 69.9 116.6Q69.4 117.1 68.8 119.1Q68.2 121.0 68.2 122.9Q68.2 124.9 67.7 125.8Q67.2 126.7 66.9 127.8Q66.6 128.9 65.7 130.0Q64.9 131.0 60.8 138.8Q56.8 146.7 54.5 149.1Q52.3 151.6 52.0 152.2Q51.7 152.8 51.7 153.4Q51.7 154.0 52.0 154.3Q52.3 154.6 53.1 154.5Q53.9 154.4 56.4 151.9Q58.8 149.3 59.7 147.3Q60.6 145.2 61.8 143.6Q62.9 142.0 65.2 137.4Q67.6 132.8 68.2 132.4Q68.8 132.0 73.4 133.0Q78.0 134.0 84.1 134.3Q90.2 134.6 92.8 134.5Q95.5 134.4 98.2 134.0Q101.0 133.6 103.5 133.0Q106.1 132.4 106.9 132.0Q107.7 131.6 108.2 131.1Q108.7 130.6 108.9 130.2Q109.1 129.8 109.0 129.1Q108.9 128.5 108.7 128.3Q108.5 128.1 107.8 128.1Q107.1 128.1 105.8 128.9Q104.5 129.8 101.2 130.5Q97.9 131.2 96.1 131.4Q94.3 131.6 88.4 131.6Q82.4 131.6 77.7 130.8Q72.9 130.0 71.8 129.6Q70.8 129.1 70.5 128.5Q70.2 127.9 70.5 127.3Q70.8 126.7 72.7 125.0Q74.5 123.2 83.2 110.5Q91.8 97.8 92.6 95.8Q93.4 93.9 94.3 93.1Q95.1 92.3 96.2 91.8Q97.3 91.2 99.6 90.9Q101.8 90.6 106.1 89.0Q110.4 87.4 113.0 85.8Q115.7 84.3 118.1 82.2Q120.5 80.0 121.3 78.6Q122.0 77.2 122.0 76.3Q122.0 75.4 121.7 74.6Q121.4 73.9 120.0 73.1Q118.7 72.3 114.9 71.8Q111.2 71.3 110.9 70.9Q110.6 70.5 110.7 70.1Q110.8 69.6 114.5 65.2Q118.3 60.7 121.7 57.4Q125.0 54.2 125.8 53.1Q126.7 52.1 131.3 47.6Q136.0 43.2 137.4 42.4Q138.7 41.7 138.8 41.2Q138.9 40.7 138.6 40.3ZM118.0 75.6Q118.5 76.0 118.6 76.5Q118.7 77.0 118.4 77.6Q118.1 78.2 116.8 79.4Q115.5 80.7 113.0 82.3Q110.6 83.9 108.1 85.0Q105.7 86.2 102.7 87.1Q99.8 88.0 99.4 87.8Q98.9 87.6 98.8 86.9Q98.7 86.2 102.6 80.2Q106.5 74.3 107.8 74.2Q109.1 74.1 113.3 74.6Q117.5 75.2 118.0 75.6ZM100.8 73.8Q101.8 74.1 102.0 74.4Q102.2 74.7 102.1 75.3Q102.0 75.8 98.9 80.3Q95.9 84.9 95.3 86.8Q94.7 88.6 94.1 89.2Q93.4 89.8 92.5 90.2Q91.6 90.6 88.5 90.8Q85.3 91.0 84.8 90.6Q84.3 90.2 84.3 89.7Q84.3 89.2 86.6 83.8Q89.0 78.4 89.6 76.1Q90.2 73.7 90.6 73.3Q91.0 72.9 91.7 72.8Q92.4 72.7 94.3 73.1Q96.1 73.5 97.9 73.5Q99.8 73.5 100.8 73.8ZM66.7 55.7Q67.6 53.8 68.9 52.6Q70.2 51.5 73.3 50.3Q76.3 49.1 77.6 49.1Q78.8 49.1 80.0 49.4Q81.2 49.7 83.3 50.6Q85.3 51.5 86.4 52.9Q87.5 54.4 88.3 56.3Q89.0 58.2 89.2 61.0Q89.4 63.7 89.1 65.9Q88.8 68.0 88.4 68.4Q87.9 68.8 86.9 68.9Q85.9 69.0 81.4 68.3Q76.9 67.6 75.3 67.1Q73.7 66.6 71.3 65.5Q69.0 64.4 67.8 63.1Q66.6 61.9 66.1 60.9Q65.7 59.9 65.7 58.7Q65.7 57.6 66.7 55.7ZM182.8 9.8Q182.7 9.3 182.2 9.0Q181.7 8.7 181.2 8.8Q180.7 8.9 179.6 9.5Q178.6 10.2 172.9 12.6Q167.2 15.0 164.1 17.1Q160.9 19.1 159.4 20.3Q157.8 21.6 155.5 22.9Q153.1 24.2 151.6 24.1Q150.1 24.0 149.8 24.3Q149.5 24.6 149.5 25.3Q149.5 26.0 149.2 26.8Q148.9 27.5 145.1 31.3Q141.3 35.2 140.7 36.1Q140.1 37.0 140.2 37.6Q140.3 38.1 140.5 38.3Q140.7 38.5 141.6 38.4Q142.6 38.3 146.1 34.5Q149.7 30.7 150.7 30.1Q151.7 29.5 152.5 29.9Q153.4 30.3 156.0 33.0Q158.7 35.6 159.1 35.8Q159.5 36.0 160.2 35.9Q160.9 35.8 161.2 35.4Q161.5 35.0 161.4 34.5Q161.3 34.0 158.4 31.1Q155.6 28.3 155.4 27.9Q155.2 27.5 155.3 27.2Q155.4 26.9 155.9 26.4Q156.4 25.8 157.7 25.1Q159.1 24.4 161.2 22.8Q163.3 21.2 166.4 19.2Q169.4 17.3 175.4 14.7Q181.3 12.2 181.9 11.7Q182.5 11.2 182.7 10.8Q182.9 10.4 182.8 9.8Z"/></g></svg><span class="a">anythrift</span><span class="r">Reserve</span></a>' +
      '<nav class="rv-nav" aria-label="Reserve"><a href="' + page("reserve.html") + '#pieces">The pieces</a><a href="' + page("reserve.html") + '#boutiques">Boutiques</a>' +
      '<a href="' + page("reserve.html") + '#authenticity">Authenticity</a><a href="' + page("reserve.html") + '#partner">For boutiques</a>' +
      '<a class="out" href="' + page("index.html") + '">anythrift shop</a></nav></div>';
  };
  var RV_FOOT = function () {
    return '<div class="wrap"><span>anythrift Reserve · Westchester County, NY</span><nav aria-label="Reserve footer">' +
      '<a href="' + page("reserve.html") + '#authenticity">Authenticity</a><a href="' + page("returns.html") + '#designer">Returns</a>' +
      '<a href="mailto:' + RV_MAIL + '">' + RV_MAIL + '</a><a href="' + page("privacy.html") + '">Privacy</a><a href="' + page("about.html") + '">About anythrift</a></nav></div>';
  };
  function rvChrome() {
    document.body.classList.add("rv");
    var h = $("header.top"); if (h) { h.className = "rv-top"; h.innerHTML = RV_HEAD(); }
    var f = $("body > footer"); if (f) { f.className = "rv-foot"; f.innerHTML = RV_FOOT(); }
    var sb = $("#sample-bar");
    if (sb) sb.innerHTML = '<div class="wrap"><strong>Preview.</strong> <span class="long">anythrift Reserve opens soon. Pieces marked Example show how listings will look.</span><span class="short">Reserve opens soon · examples only</span></div>';
  }
  window.AT_SITE.rvCard = rvCard; window.AT_SITE.rvHref = rvHref; window.AT_SITE.rvMoney = rvMoney; window.AT_SITE.ART = ART;

  var rvGrid = $("#rv-grid");
  if (rvGrid) {
    var bId = new URLSearchParams(location.search).get("b") || "";
    var house = bId && (D.stores || []).filter(function (s) { return s.id === bId && s.boutique; })[0];
    var houses = (D.stores || []).filter(function (s) { return s.boutique; });
    var pool = D.items.filter(function (i) { return i.designer && i.status !== "removed" && (!house || i.store === house.name); });
    pool.sort(function (a, b) { return (a.status === "sold") - (b.status === "sold") || (a.rv_preview && b.rv_preview ? (a.id > b.id ? 1 : -1) : (a.id < b.id ? 1 : -1)); });
    if (house) {
      document.title = (P ? "dev · " : "") + house.name + " · anythrift Reserve";
      $("#rv-hero").hidden = true;
      $$(".rv-only-main").forEach(function (n) { n.hidden = true; });
      var sh = $("#rv-shophead"); sh.hidden = false;
      sh.innerHTML = '<p class="rv-eyebrow">anythrift Reserve · Boutique' + (house.example ? " · Example" : "") + '</p><h1 class="rv-h1">' + esc(house.name) + "</h1>" +
        (house.blurb ? '<p class="rv-lede">' + esc(house.blurb) + "</p>" : "") +
        '<div class="rv-shopmeta"><span>' + esc(house.town) + "</span>" + (house.kind ? "<span>" + esc(house.kind) + "</span>" : "") +
        (house.hours ? "<span>" + esc(house.hours) + "</span>" : "") +
        (house.instagram ? '<a href="https://www.instagram.com/' + esc(house.instagram.replace(/^@/, "")) + '/" rel="noopener">@' + esc(house.instagram.replace(/^@/, "")) + "</a>" : "") + "</div>";
      $("#rv-pieces-title").textContent = "Pieces from " + house.name;
    }
    var note = $("#rv-note");
    if (note && pool.some(function (i) { return i.rv_preview; })) {
      note.hidden = false;
      note.textContent = "Preview: these example listings show how a boutique's pieces will appear. Real pieces replace them before Reserve opens.";
    }
    var rvCats = pool.map(function (i) { return i.category; }).filter(function (v, k, a) { return a.indexOf(v) === k; }).sort();
    var fil = $("#rv-filters"), rvCur = "";
    var rvDraw = function () {
      var list = pool.filter(function (i) { return !rvCur || i.category === rvCur; });
      var open = (!house && list.some(function (i) { return i.rv_preview; })) ? '<a class="rv-card rv-open" href="#partner"><div class="rv-ph"><svg class="rv-seal mini" viewBox="-18 -18 224 236" aria-hidden="true"><g transform="rotate(8 94 100)"><circle cx="94" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="3.6"/><circle cx="94" cy="100" r="84" fill="none" stroke="currentColor" stroke-width="1.1"/><path fill="currentColor" fill-rule="evenodd" d="M138.6 40.3Q138.3 39.9 137.2 39.8Q136.0 39.7 135.3 40.0Q134.6 40.3 133.0 42.0Q131.3 43.8 130.0 44.8Q128.7 45.8 122.3 52.3Q115.9 58.9 113.5 61.8Q111.2 64.8 109.5 66.5Q107.9 68.2 107.5 69.1Q107.1 70.1 106.4 70.7Q105.7 71.3 100.8 70.9Q95.9 70.5 94.9 70.3Q93.9 70.1 93.0 69.6Q92.2 69.2 92.0 68.5Q91.8 67.8 92.0 66.8Q92.2 65.8 92.2 62.3Q92.2 58.9 91.9 57.5Q91.6 56.2 90.9 54.5Q90.2 52.7 89.5 51.7Q88.8 50.7 87.9 49.9Q87.1 49.1 86.1 48.5Q85.1 47.8 81.9 46.9Q78.8 46.0 77.1 46.1Q75.5 46.2 72.0 47.6Q68.4 49.1 66.8 50.5Q65.1 51.9 64.2 53.6Q63.3 55.2 63.0 56.2Q62.7 57.2 62.7 58.9Q62.7 60.5 63.4 62.1Q64.1 63.7 65.9 65.5Q67.8 67.2 70.5 68.4Q73.3 69.6 74.7 70.1Q76.1 70.5 81.1 71.3Q86.1 72.1 86.5 72.5Q86.9 72.9 86.8 74.1Q86.7 75.4 85.6 78.4Q84.5 81.5 82.9 84.9Q81.2 88.4 81.0 89.7Q80.8 91.0 80.3 91.7Q79.8 92.3 79.0 92.5Q78.2 92.7 76.6 92.7Q75.1 92.7 73.6 93.1Q72.1 93.5 70.1 93.7Q68.2 93.9 63.0 95.2Q57.8 96.5 55.0 97.8Q52.3 99.0 50.2 100.9Q48.2 102.9 47.4 104.4Q46.6 105.9 46.2 107.3Q45.8 108.8 45.8 110.7Q45.8 112.6 46.5 115.0Q47.2 117.3 48.4 119.2Q49.6 121.0 51.4 122.7Q53.1 124.5 56.2 126.6Q59.2 128.7 60.3 129.2Q61.5 129.8 62.3 129.7Q63.1 129.6 63.4 129.1Q63.7 128.7 63.5 128.1Q63.3 127.5 59.1 124.8Q54.9 122.0 53.5 120.6Q52.1 119.2 51.2 117.8Q50.2 116.5 49.5 114.4Q48.8 112.2 48.8 110.6Q48.8 109.0 49.7 106.8Q50.7 104.7 52.4 103.1Q54.1 101.4 56.7 100.3Q59.2 99.2 63.5 98.1Q67.8 97.0 69.7 96.7Q71.6 96.5 73.3 96.1Q74.9 95.7 76.0 95.7Q77.1 95.7 77.6 96.1Q78.0 96.5 78.0 97.2Q78.0 97.8 77.2 99.8Q76.5 101.8 74.2 106.7Q71.8 111.6 71.8 112.1Q71.8 112.6 72.2 113.1Q72.5 113.5 73.2 113.5Q73.9 113.5 74.3 113.1Q74.7 112.6 76.8 108.3Q79.0 103.9 79.9 101.4Q80.8 99.0 81.2 97.3Q81.6 95.5 82.5 94.9Q83.5 94.3 85.6 94.0Q87.7 93.7 88.4 93.8Q89.0 93.9 89.3 94.2Q89.6 94.5 89.6 94.9Q89.6 95.3 86.3 100.4Q83.1 105.5 81.9 106.8Q80.8 108.2 77.6 113.1Q74.3 117.9 73.6 118.5Q72.9 119.0 72.7 118.8Q72.5 118.6 72.5 117.6Q72.5 116.7 72.2 116.4Q71.8 116.1 71.1 116.1Q70.4 116.1 69.9 116.6Q69.4 117.1 68.8 119.1Q68.2 121.0 68.2 122.9Q68.2 124.9 67.7 125.8Q67.2 126.7 66.9 127.8Q66.6 128.9 65.7 130.0Q64.9 131.0 60.8 138.8Q56.8 146.7 54.5 149.1Q52.3 151.6 52.0 152.2Q51.7 152.8 51.7 153.4Q51.7 154.0 52.0 154.3Q52.3 154.6 53.1 154.5Q53.9 154.4 56.4 151.9Q58.8 149.3 59.7 147.3Q60.6 145.2 61.8 143.6Q62.9 142.0 65.2 137.4Q67.6 132.8 68.2 132.4Q68.8 132.0 73.4 133.0Q78.0 134.0 84.1 134.3Q90.2 134.6 92.8 134.5Q95.5 134.4 98.2 134.0Q101.0 133.6 103.5 133.0Q106.1 132.4 106.9 132.0Q107.7 131.6 108.2 131.1Q108.7 130.6 108.9 130.2Q109.1 129.8 109.0 129.1Q108.9 128.5 108.7 128.3Q108.5 128.1 107.8 128.1Q107.1 128.1 105.8 128.9Q104.5 129.8 101.2 130.5Q97.9 131.2 96.1 131.4Q94.3 131.6 88.4 131.6Q82.4 131.6 77.7 130.8Q72.9 130.0 71.8 129.6Q70.8 129.1 70.5 128.5Q70.2 127.9 70.5 127.3Q70.8 126.7 72.7 125.0Q74.5 123.2 83.2 110.5Q91.8 97.8 92.6 95.8Q93.4 93.9 94.3 93.1Q95.1 92.3 96.2 91.8Q97.3 91.2 99.6 90.9Q101.8 90.6 106.1 89.0Q110.4 87.4 113.0 85.8Q115.7 84.3 118.1 82.2Q120.5 80.0 121.3 78.6Q122.0 77.2 122.0 76.3Q122.0 75.4 121.7 74.6Q121.4 73.9 120.0 73.1Q118.7 72.3 114.9 71.8Q111.2 71.3 110.9 70.9Q110.6 70.5 110.7 70.1Q110.8 69.6 114.5 65.2Q118.3 60.7 121.7 57.4Q125.0 54.2 125.8 53.1Q126.7 52.1 131.3 47.6Q136.0 43.2 137.4 42.4Q138.7 41.7 138.8 41.2Q138.9 40.7 138.6 40.3ZM118.0 75.6Q118.5 76.0 118.6 76.5Q118.7 77.0 118.4 77.6Q118.1 78.2 116.8 79.4Q115.5 80.7 113.0 82.3Q110.6 83.9 108.1 85.0Q105.7 86.2 102.7 87.1Q99.8 88.0 99.4 87.8Q98.9 87.6 98.8 86.9Q98.7 86.2 102.6 80.2Q106.5 74.3 107.8 74.2Q109.1 74.1 113.3 74.6Q117.5 75.2 118.0 75.6ZM100.8 73.8Q101.8 74.1 102.0 74.4Q102.2 74.7 102.1 75.3Q102.0 75.8 98.9 80.3Q95.9 84.9 95.3 86.8Q94.7 88.6 94.1 89.2Q93.4 89.8 92.5 90.2Q91.6 90.6 88.5 90.8Q85.3 91.0 84.8 90.6Q84.3 90.2 84.3 89.7Q84.3 89.2 86.6 83.8Q89.0 78.4 89.6 76.1Q90.2 73.7 90.6 73.3Q91.0 72.9 91.7 72.8Q92.4 72.7 94.3 73.1Q96.1 73.5 97.9 73.5Q99.8 73.5 100.8 73.8ZM66.7 55.7Q67.6 53.8 68.9 52.6Q70.2 51.5 73.3 50.3Q76.3 49.1 77.6 49.1Q78.8 49.1 80.0 49.4Q81.2 49.7 83.3 50.6Q85.3 51.5 86.4 52.9Q87.5 54.4 88.3 56.3Q89.0 58.2 89.2 61.0Q89.4 63.7 89.1 65.9Q88.8 68.0 88.4 68.4Q87.9 68.8 86.9 68.9Q85.9 69.0 81.4 68.3Q76.9 67.6 75.3 67.1Q73.7 66.6 71.3 65.5Q69.0 64.4 67.8 63.1Q66.6 61.9 66.1 60.9Q65.7 59.9 65.7 58.7Q65.7 57.6 66.7 55.7ZM182.8 9.8Q182.7 9.3 182.2 9.0Q181.7 8.7 181.2 8.8Q180.7 8.9 179.6 9.5Q178.6 10.2 172.9 12.6Q167.2 15.0 164.1 17.1Q160.9 19.1 159.4 20.3Q157.8 21.6 155.5 22.9Q153.1 24.2 151.6 24.1Q150.1 24.0 149.8 24.3Q149.5 24.6 149.5 25.3Q149.5 26.0 149.2 26.8Q148.9 27.5 145.1 31.3Q141.3 35.2 140.7 36.1Q140.1 37.0 140.2 37.6Q140.3 38.1 140.5 38.3Q140.7 38.5 141.6 38.4Q142.6 38.3 146.1 34.5Q149.7 30.7 150.7 30.1Q151.7 29.5 152.5 29.9Q153.4 30.3 156.0 33.0Q158.7 35.6 159.1 35.8Q159.5 36.0 160.2 35.9Q160.9 35.8 161.2 35.4Q161.5 35.0 161.4 34.5Q161.3 34.0 158.4 31.1Q155.6 28.3 155.4 27.9Q155.2 27.5 155.3 27.2Q155.4 26.9 155.9 26.4Q156.4 25.8 157.7 25.1Q159.1 24.4 161.2 22.8Q163.3 21.2 166.4 19.2Q169.4 17.3 175.4 14.7Q181.3 12.2 181.9 11.7Q182.5 11.2 182.7 10.8Q182.9 10.4 182.8 9.8Z"/></g></svg><span>Your piece here</span><small>Reserved for a founding boutique</small></div><span class="rv-plinth" aria-hidden="true"></span></a>' : "";
      rvGrid.innerHTML = list.length ? list.map(rvCard).join("") + open :
        '<p class="rv-note">The first pieces are being photographed at the boutiques. They appear here once each one is checked.</p>';
      fire("shop");
    };
    if (fil && rvCats.length > 1) {
      fil.innerHTML = ['<button type="button" aria-pressed="true" data-cat="">All</button>'].concat(rvCats.map(function (c) {
        return '<button type="button" aria-pressed="false" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
      })).join("");
      $$("button", fil).forEach(function (b) {
        b.addEventListener("click", function () {
          rvCur = b.getAttribute("data-cat");
          $$("button", fil).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          rvDraw();
        });
      });
    }
    rvDraw();
    var hb = $("#rv-houses");
    if (hb && !house) {
      hb.innerHTML = houses.map(function (s) {
        var c = D.items.filter(function (i) { return i.designer && i.store === s.name && i.status !== "removed" && i.status !== "sold"; }).length;
        return '<a class="rv-house" href="' + page("reserve.html") + "?b=" + encodeURIComponent(s.id) + '"><p class="rv-eyebrow">' + esc(s.town) + (s.example ? " · Example" : "") + "</p>" +
          "<h3>" + esc(s.name) + "</h3><p>" + esc(s.kind || "") + (c ? " · " + c + " piece" + (c === 1 ? "" : "s") : "") + '</p><span class="rv-link">Visit the boutique page</span></a>';
      }).join("") +
        '<a class="rv-house open" href="#partner"><p class="rv-eyebrow">By invitation</p><h3>A few more boutiques</h3><p>Reserve stays small on purpose. If you run a Westchester designer or vintage boutique, we would love to talk.</p><span class="rv-link">For boutiques</span></a>';
    }
    var exLink = $("#rv-example-link");
    if (exLink) exLink.hidden = !houses.some(function (s) { return s.id === "RVX"; });
  }

  function rvItemHtml(it) {
    var sold = it.status === "sold", held = it.status === "pending";
    var canShip = it.ship_price != null && !sold && !held;
    var st = rvStore(it.store), sp = it.specs || {};
    var shopHref = st && st.boutique ? page("reserve.html") + "?b=" + encodeURIComponent(st.id) : page("reserve.html") + "#pieces";
    var ph = it.photos || [];
    var gal = rvPh(it, ph[0], sold ? '<span class="rv-flag dark">Sold</span>' : it.example ? '<span class="rv-flag">Example</span>' : "", 0) +
      (ph.length > 1 ? '<div class="rv-thumbs">' + ph.slice(0, 8).map(function (s, n) {
        return '<button type="button" data-src="' + esc(s) + '" aria-pressed="' + (n === 0) + '" aria-label="Photo ' + (n + 1) + '">' + rvPh(it, s, "", n) + "</button>";
      }).join("") + "</div>" : "");
    var buy = it.example ? '<span class="rv-btn solid" role="button" aria-disabled="true">Example listing · not for sale</span>'
      : isLink(it.payment_link) ? '<a class="rv-btn solid" href="' + esc(it.payment_link) + '" rel="noopener">Purchase</a>'
      : '<span class="rv-btn solid" role="button" aria-disabled="true">Purchasing opens soon</span>';
    var priceBlock = sold ? '<span class="rv-price">Sold</span><p class="fine">This piece has found a home. <a href="' + shopHref + '">See more from ' + esc(it.store) + "</a>.</p>"
      : held ? '<span class="rv-price">On hold</span><p class="fine">Someone has just purchased this piece. It is on hold while the boutique sets it aside.</p>'
      : canShip ? '<span class="rv-price">' + rvMoney(it.ship_price) + "</span>" +
        '<div class="rv-buy">' + buy + '<a class="rv-btn" href="mailto:' + RV_MAIL + "?subject=" + encodeURIComponent("Question about " + it.id + ": " + rvName(it)) + '">Ask about this piece</a></div>' +
        '<p class="fine">Fully insured shipping with adult signature, sent within 1–5 days. Shipping and sales tax are added at checkout.</p>' +
        '<p class="fine">Final sale. If it isn\'t as described, authenticity included, you get a full refund with shipping. <a href="' + page("returns.html") + '#designer">Details</a></p>'
      : '<span class="rv-price">Available at the boutique</span><p class="fine">This piece is sold in person only.</p>';
    var rows = [["Brand", sp.brand], ["Model", sp.model && sp.model !== rvName(it) ? sp.model : ""], ["Size", sp.size], ["Measurements", it.measurements],
      ["Comes with", sp.inclusions], ["Condition notes", it.flaws || "None we could find."], ["Reference", it.id]];
    return '<p class="rv-back"><a href="' + shopHref + '">← ' + (st && st.boutique ? esc(st.name) : "anythrift Reserve") + "</a></p>" +
      '<div class="rv-item"><div class="rv-gal">' + gal + "</div>" +
      '<div class="rv-info">' + (it.example ? '<p class="rv-ex">Example listing. It shows how a boutique\'s piece will appear on Reserve and isn\'t for sale.</p>' : "") +
        '<span class="rv-brand">' + esc(sp.brand || it.category) + "</span><h1>" + esc(rvName(it)) + "</h1>" +
        '<p class="rv-grade">Condition <b>' + esc(it.condition) + '</b> <a class="fine" href="' + page("reserve.html") + '#condition">About our grades</a></p>' +
        priceBlock +
        '<div class="rv-offer"><span class="fine">Offered by</span><b>' + esc(it.store) + "</b>" + esc(it.town) +
          '. Prefer to see it first? Visit the boutique and buy it there directly.<br><a href="' + shopHref + '">More from this boutique</a></div>' +
        '<dl class="rv-specs">' + rows.filter(function (r) { return r[1]; }).map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl>" +
        '<p class="rv-desc">' + esc(it.description) + "</p></div></div>";
  }

  /* ---------- shop page ---------- */
  var grid = $("#grid");
  if (grid) {
    var q = $("#q"), sort = $("#sort"), count = $("#count"), chips = $("#chips"), current = "";
    var shopId = new URLSearchParams(location.search).get("store") || "";
    var shopF = shopId && (D.stores || []).filter(function (s) { return s.id === shopId; })[0];
    var shopNote = $("#shop-filter");
    if (shopNote && shopF) {
      shopNote.hidden = false;
      shopNote.innerHTML = "Showing finds at <strong>" + esc(shopF.name) + "</strong>, " + esc(shopF.town) +
        '. <a href="' + page("index.html") + '">Show all shops</a>';
    }
    var cats = D.items.filter(function (i) { return !i.designer && i.status !== "removed"; }).map(function (i) { return i.category; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
    chips.innerHTML = ['<button type="button" class="chip-btn" aria-pressed="true" data-cat="">All</button>'].concat(cats.map(function (c) {
      return '<button type="button" class="chip-btn" aria-pressed="false" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
    })).join("");
    var st = $("#stat-items"), ss = $("#stat-shops");
    if (st) st.textContent = D.items.filter(function (i) { return i.status !== "removed" && i.status !== "sold" && !i.designer; }).length;
    if (ss) {
      var realShops = (D.stores || []).filter(function (s) { return !s.example && D.items.some(function (i) { return i.store === s.name && i.status !== "removed"; }); }).length;
      if (realShops) ss.textContent = realShops; else ss.parentNode.style.display = "none";   // no shops counter until real shops exist
    }

    var render = function () {
      var term = q.value.trim().toLowerCase();
      var list = D.items.filter(function (i) {
        if (i.status === "removed" || i.designer) return false;   // designer pieces live on designer.html
        if (shopF && i.store !== shopF.name) return false;
        if (current && i.category !== current) return false;
        if (!term) return true;
        return (i.title + " " + i.category + " " + i.description + " " + i.town + " " + i.store).toLowerCase().indexOf(term) > -1;
      });
      var key = sort.value;
      list.sort(function (a, b) {
        var pa = a.ship_price == null ? Infinity : a.ship_price, pb = b.ship_price == null ? Infinity : b.ship_price;
        if (key === "low") return pa - pb;
        if (key === "high") return (b.ship_price || 0) - (a.ship_price || 0);
        return a.id < b.id ? 1 : -1; // newest first
      });
      count.textContent = list.length + (list.length === 1 ? " find" : " finds");
      grid.innerHTML = list.length ? list.map(cardHtml).join("")
        : '<p class="empty">Nothing matches that yet. Try a broader word, like "bowl" or "jacket".</p>';
      fire("shop");
    };
    $$(".chip-btn", chips).forEach(function (b) {
      b.addEventListener("click", function () {
        current = b.getAttribute("data-cat");
        $$(".chip-btn", chips).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        render();
      });
    });
    [q, sort].forEach(function (el) { el.addEventListener("input", render); });
    $("#shop-form").addEventListener("submit", function (e) { e.preventDefault(); render(); });
    render();
  }

  function gallery(it) {
    var ph = it.photos || [];
    var sold = it.status === "sold";
    if (!ph.length) return photo(it.category, it.title, null, sold) + '<div class="thumbs">' +
      photo(it.category, "detail") + photo(it.category, "flaw close-up") + photo(it.category, "label") + "</div>";
    var cr = it.credit ? '<p class="credit">Example photo, not the actual item. <a href="' + esc(it.credit.page) + '" rel="noopener">' + esc(it.credit.by) + '</a>, ' + esc(it.credit.license) + ', via Wikimedia Commons.</p>' : "";
    return photo(it.category, it.title, ph[0], sold) + cr + (ph.length > 1 ? '<div class="thumbs">' +
      ph.slice(1, 7).map(function (s, n) { return photo(it.category, it.title + " photo " + (n + 2), s); }).join("") + "</div>" : "");
  }

  /* ---------- map page ---------- */
  var TOWNS = [["New Rochelle", 40.9115, -73.7824], ["Larchmont", 40.9279, -73.7518], ["Mamaroneck", 40.9487, -73.7326],
    ["Harrison", 40.9690, -73.7126], ["Rye", 40.9807, -73.6837], ["Port Chester", 41.0018, -73.6657],
    ["Scarsdale", 41.0051, -73.7846], ["White Plains", 41.0340, -73.7629]];
  var COAST = [[40.875, -73.805], [40.893, -73.778], [40.905, -73.760], [40.918, -73.742], [40.932, -73.726],
    [40.941, -73.712], [40.952, -73.698], [40.962, -73.684], [40.974, -73.672], [40.988, -73.657], [41.000, -73.645], [41.012, -73.630]];
  var B = { n: 41.050, s: 40.875, w: -73.815, e: -73.630 }, W = 640;
  var K = Math.cos(40.96 * Math.PI / 180), H = Math.round(W * (B.n - B.s) / ((B.e - B.w) * K));
  function px(lat, lng) { return [((lng - B.w) / (B.e - B.w)) * W, ((B.n - lat) / (B.n - B.s)) * H]; }
  function drawMap(el, stores, onPick) {
    var waterPts = COAST.map(function (c) { return px(c[0], c[1]).join(","); }).concat([W + "," + px(41.012, -73.630)[1], W + "," + H, "0," + H]).join(" ");
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Approximate map of lower Westchester with shop locations">' +
      '<rect width="' + W + '" height="' + H + '" class="m-land"/><polygon points="' + waterPts + '" class="m-water"/>' +
      '<text x="' + (W * 0.72) + '" y="' + (H * 0.9) + '" class="m-sound">Long Island Sound</text>' +
      TOWNS.map(function (t) { var p = px(t[1], t[2]); return '<text x="' + p[0] + '" y="' + (p[1] - 18) + '" class="m-town">' + esc(t[0]) + "</text>"; }).join("") +
      stores.map(function (s, n) {
        var p = px(s.lat, s.lng);
        return '<g class="m-pin" tabindex="0" role="button" data-store="' + esc(s.id) + '" aria-label="' + esc(s.name) + ", " + esc(s.town) + '">' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '">' + (n + 1) + "</text></g>";
      }).join("") + "</svg>";
    el.innerHTML = svg + '<figcaption>Approximate positions. Not for navigation.</figcaption>';
    $$(".m-pin", el).forEach(function (g) {
      var go = function () { onPick(g.getAttribute("data-store")); };
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }


  /* ---------- Reserve: the boutiques on an old survey-style map ---------- */
  var rvMap = $("#rv-map");
  if (rvMap) {
    var hs = (D.stores || []).filter(function (s) { return s.boutique && s.lat && s.lng; });
    if (hs.length) {
      rvMap.hidden = false;
      var coastD = COAST.map(function (c, k) { var p = px(c[0], c[1]); return (k ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
      var waterPts = COAST.map(function (c) { return px(c[0], c[1]).join(","); }).concat([W + "," + px(41.012, -73.630)[1], W + "," + H, "0," + H]).join(" ");
      var rip = "";
      for (var k = 7; k >= 1; k--) {
        rip += '<path d="' + coastD + '" stroke="#7d6a4f" stroke-opacity="' + (0.15 + 0.06 * (7 - k)).toFixed(2) + '" stroke-width="' + (k * 11 + 1.2) + '"/>' +
               '<path d="' + coastD + '" stroke="#ddd3b4" stroke-width="' + (k * 11) + '"/>';
      }
      var mile = 66.2, ticks = "";
      for (var t = 0; t < W - 28; t += 22) ticks += '<rect x="' + (14 + t) + '" y="10" width="11" height="4"/><rect x="' + (14 + t) + '" y="' + (H - 14) + '" width="11" height="4"/>';
      for (var u = 0; u < H - 28; u += 22) ticks += '<rect x="10" y="' + (14 + u) + '" width="4" height="11"/><rect x="' + (W - 14) + '" y="' + (14 + u) + '" width="4" height="11"/>';
      var cr = [W * 0.86, H * 0.80], star = function (r1, r2, rot) {
        var pts = []; for (var q = 0; q < 8; q++) { var a = (q * 45 + rot) * Math.PI / 180, rr = q % 2 ? r2 : r1; pts.push((cr[0] + rr * Math.sin(a)).toFixed(1) + "," + (cr[1] - rr * Math.cos(a)).toFixed(1)); } return pts.join(" "); };
      var svgm = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Old-style map of lower Westchester showing the Reserve boutiques">' +
        '<defs><radialGradient id="pap" cx="45%" cy="40%" r="75%"><stop offset="0" stop-color="#f1e4c4"/><stop offset=".75" stop-color="#e6d3a8"/><stop offset="1" stop-color="#cdb27c"/></radialGradient>' +
        '<clipPath id="frame"><rect x="14" y="14" width="' + (W - 28) + '" height="' + (H - 28) + '"/></clipPath><clipPath id="sea"><polygon points="' + waterPts + '"/></clipPath>' +
        '<filter id="fox"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .18  0 0 0 .09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>' +
        '<rect width="' + W + '" height="' + H + '" fill="url(#pap)"/>' +
        '<g clip-path="url(#frame)"><g clip-path="url(#sea)" fill="none"><rect width="' + W + '" height="' + H + '" fill="#ddd3b4"/>' + rip + "</g>" +
        '<path d="' + coastD + '" fill="none" stroke="#4b3a28" stroke-width="1.6" stroke-linejoin="round"/></g>' +
        '<rect width="' + W + '" height="' + H + '" filter="url(#fox)"/>' +
        '<g font-family="Fraunces, Georgia, serif" font-style="italic" fill="#4a3826">' +
        TOWNS.map(function (t) { var p = px(t[1], t[2]); return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.6" fill="none" stroke="#4a3826"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r=".9"/><text x="' + (p[0] + 6).toFixed(1) + '" y="' + (p[1] - 6).toFixed(1) + '" font-size="12.5">' + esc(t[0]) + "</text>"; }).join("") +
        '<text x="' + (W * 0.60) + '" y="' + (H * 0.93) + '" font-size="14" letter-spacing="5" font-style="italic">LONG ISLAND SOUND</text></g>' +
        '<g fill="none" stroke="#4a3826"><polygon points="' + star(34, 9, 0) + '" fill="#e8d7ae" stroke-width="1"/><polygon points="' + star(22, 6, 22.5) + '" fill="#4a3826" stroke-width=".6"/><circle cx="' + cr[0] + '" cy="' + cr[1] + '" r="27" stroke-width=".6"/></g>' +
        '<text x="' + cr[0] + '" y="' + (cr[1] - 40) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="12" fill="#4a3826">N</text>' +
        '<g transform="translate(' + (W - 224) + ' 30)"><rect width="190" height="74" fill="#efe2c0" stroke="#4a3826" stroke-width="1.4"/><rect x="4" y="4" width="182" height="66" fill="none" stroke="#4a3826" stroke-width=".6"/>' +
        '<text x="95" y="28" text-anchor="middle" font-family="Gloock, Georgia, serif" font-size="17" letter-spacing="3" fill="#3c2a1a">WESTCHESTER</text>' +
        '<text x="95" y="46" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="12" fill="#4a3826">The boutiques of anythrift Reserve</text>' +
        '<text x="95" y="61" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="9" letter-spacing="2" fill="#6b5640">SURVEYED MMXXVI</text></g>' +
        '<g transform="translate(34 ' + (H - 44) + ')" font-family="Fraunces, Georgia, serif" font-size="9" fill="#4a3826"><rect width="' + mile + '" height="5" fill="#4a3826"/><rect x="' + mile + '" width="' + mile + '" height="5" fill="#efe2c0" stroke="#4a3826" stroke-width=".8"/>' +
        '<text y="18">0</text><text x="' + mile + '" y="18" text-anchor="middle">1</text><text x="' + (2 * mile) + '" y="18" text-anchor="middle">2 miles</text></g>' +
        '<g fill="#4a3826">' + ticks + '</g><rect x="8" y="8" width="' + (W - 16) + '" height="' + (H - 16) + '" fill="none" stroke="#4a3826" stroke-width="1.4"/><rect x="14" y="14" width="' + (W - 28) + '" height="' + (H - 28) + '" fill="none" stroke="#4a3826" stroke-width=".6"/>' +
        hs.map(function (s) {
          var p = px(s.lat, s.lng);
          return '<a href="' + page("reserve.html") + "?b=" + encodeURIComponent(s.id) + '" aria-label="' + esc(s.name) + '"><g class="rv-wax"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="11" fill="#6e2a1e" stroke="#c9953c" stroke-width="1.4"/>' +
            '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6.5" fill="none" stroke="#e8b9a6" stroke-opacity=".55" stroke-width=".8"/>' +
            '<text x="' + (p[0] + 16).toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" font-family="Gloock, Georgia, serif" font-size="14" fill="#3c2a1a">' + esc(s.name) + "</text></g></a>";
        }).join("") + "</svg>";
      rvMap.innerHTML = svgm + '<figcaption>Drawn in the manner of an old survey map. Positions are approximate' + (hs.some(function (s) { return s.example; }) ? "; the example boutique is not a real shop." : ".") + "</figcaption>";
    }
  }

  var mapEl = $("#map");
  var countAt = function (s) { return D.items.filter(function (i) { return i.store === s.name && i.status !== "removed" && !i.designer; }).length; };
  var mapStores = (D.stores || []).filter(function (s) { return countAt(s) > 0; });
  var realShops = mapStores.some(function (s) { return !s.example; });
  if (mapEl && mapStores.length) {
    var list = $("#store-list"), out = $("#store-items");
    var pick = function (id) {
      var st = mapStores.filter(function (s) { return s.id === id; })[0];
      if (!st) return;
      $$(".m-pin, .store-list button").forEach(function (n) { n.classList.toggle("is-active", n.getAttribute("data-store") === id); });
      var its = D.items.filter(function (i) { return i.store === st.name && i.status !== "removed" && !i.designer; });
      out.setAttribute("data-store", st.id);
      out.innerHTML = '<div class="store-head"><h2>' + esc(st.name) + '</h2><p class="fine">' + PIN + esc(st.town) + " · " + esc(st.kind) + (st.example ? " · Example shop" : "") +
        " · Open " + esc(st.hours) + '</p></div><div class="grid">' + its.map(cardHtml).join("") + "</div>";
      fire("map");
    };
    var lmap = null, markers = {};
    var fallback = function () {
      if (lmap) { try { lmap.remove(); } catch (e) {} lmap = null; markers = {}; }
      mapEl.className = "map"; drawMap(mapEl, mapStores, pick);
    };
    if (window.L && location.protocol.indexOf("http") === 0) {
      try {
        mapEl.className = "map map-live";
        mapEl.innerHTML = '<div id="leaflet" style="height:460px"></div><figcaption>' + (realShops ? "" : "Example shops at approximate locations. ") + 'Map data © OpenStreetMap contributors.</figcaption>';
        lmap = window.L.map("leaflet", { scrollWheelZoom: false }).setView([40.965, -73.735], 12);
        var tiles = window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(lmap);
        var fails = 0; tiles.on("tileerror", function () { if (++fails === 3) fallback(); });
        mapStores.forEach(function (s, n) {
          var c = countAt(s);
          var mk = window.L.marker([s.lat, s.lng], { title: s.name, alt: s.name }).addTo(lmap)
            .bindTooltip(String(n + 1), { permanent: true, direction: "top", offset: [-15, -12], className: "m-num" })
            .bindPopup("<strong>" + esc(s.name) + "</strong>" + (s.example ? " <em>(Example shop)</em>" : "") + "<br>" + esc(s.town) +
              "<br>Open " + esc(s.hours) + "<br>" + c + " find" + (c === 1 ? "" : "s") +
              ' · <a href="' + page("index.html") + "?store=" + encodeURIComponent(s.id) + '">See items</a>');
          mk.on("click", function () { pick(s.id); });
          markers[s.id] = mk;
        });
        var basePick = pick;
        pick = function (id) { basePick(id); var mk = markers[id]; if (lmap && mk) { mk.openPopup(); lmap.panTo(mk.getLatLng()); } };
      } catch (e) { fallback(); }
    } else {
      drawMap(mapEl, mapStores, pick);
    }
    list.innerHTML = mapStores.map(function (s, n) {
      var c = countAt(s);
      return '<button type="button" data-store="' + esc(s.id) + '"><b>' + (n + 1) + "</b><span>" + esc(s.name) +
        "<small>" + esc(s.town) + " · " + c + " find" + (c === 1 ? "" : "s") + (s.example ? " · Example" : "") + "</small></span></button>";
    }).join("");
    $$("button", list).forEach(function (b) { b.addEventListener("click", function () { pick(b.getAttribute("data-store")); }); });
    pick(mapStores[0].id);
  }

  /* ---------- homepage: real finds fanned out like snapshots ---------- */
  var hf = $("#hero-finds");
  if (hf) {
    var picks = D.items.filter(function (i) { return !i.designer && i.status === "live" && (i.photos || []).length; }).slice(0, 3);
    hf.innerHTML = picks.map(function (i, k) {
      return '<span class="snap s' + k + '"><img src="' + esc(i.photos[0]) + '" alt=""><b>' + money(i.ship_price) + "</b></span>";
    }).join("");
  }

  /* ---------- the rack: hoodies, jackets & coats on a rail; tap a hanger to read its tag ---------- */
  var hangers = $("#hangers");
  if (hangers) {
    var coats = D.items.filter(function (i) { return !i.designer && i.status !== "removed" && /hood|jacket|coat|fleece|sweat|parka|zip|cardigan|vest/i.test(i.title + " " + (i.category || "")); });
    if (coats.length) {
      $("#rack").hidden = false;
      var HANGER = '<svg viewBox="0 0 170 54" aria-hidden="true"><path d="M85 2 c-9 0-9 13 0 13 v6" fill="none" stroke="#cfc7b8" stroke-width="3" stroke-linecap="round"/><path d="M85 21 L10 48 Q4 51 10 52 H160 Q166 51 160 48 Z" fill="#8a5f3b" stroke="#5e3f24" stroke-width="1.5"/></svg>';
      hangers.innerHTML = coats.map(function (i) {
        var sold = i.status === "sold";
        return '<button class="hanger" type="button" data-id="' + esc(i.id) + '" aria-label="' + esc(i.title) + '">' + HANGER +
          '<span class="coat"><img src="' + esc((i.photos || [])[0] || "") + '" alt="" loading="lazy"></span><span class="htag">' + (sold ? "SOLD" : "$" + Math.round(i.ship_price)) + "</span></button>";
      }).join("");
      var tf = $("#tagfloat"), lastBtn = null;
      var closeTag = function () { tf.hidden = true; if (lastBtn) lastBtn.focus(); };
      hangers.addEventListener("click", function (e) {
        var b = e.target.closest(".hanger"); if (!b) return; lastBtn = b;
        var i = coats.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0], sp = i.specs || {}, sold = i.status === "sold";
        $(".tagcard", tf).innerHTML = '<span class="hole" aria-hidden="true"></span><button class="x" type="button" aria-label="Close">×</button>' +
          '<img src="' + esc((i.photos || [])[0] || "") + '" alt="">' + "<h3>" + esc(i.title) + "</h3>" +
          '<div class="row"><span>Shop</span><b>' + esc(i.store) + (i.town ? ", " + esc(i.town) : "") + "</b></div>" +
          (sp.size ? '<div class="row"><span>Size</span><b>' + esc(sp.size) + "</b></div>" : "") +
          (i.condition ? '<div class="row"><span>Condition</span><b>' + esc(i.condition) + "</b></div>" : "") +
          '<div class="row"><span>Price</span><b>' + (sold ? "Sold" : money(i.ship_price) + " shipped") + "</b></div>" +
          '<a class="tagbtn" href="' + page("item-" + i.id + ".html") + '">' + (sold ? "See what it was" : "See the details") + "</a>";
        tf.hidden = false; $(".x", tf).focus();
      });
      tf.addEventListener("click", function (e) { if (e.target === tf || e.target.closest(".x")) closeTag(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !tf.hidden) closeTag(); });
    }
  }

  /* ---------- item page ---------- */
  var box = $("#item");
  if (box) {
    var show = function () {
      var id = box.getAttribute("data-id") || decodeURIComponent(location.hash.slice(1));
      var it = D.items.filter(function (i) { return i.id === id; })[0];
      if (!it) {
        box.innerHTML = '<div class="prose"><h1>Item not found</h1><p>This item may have sold or the link is wrong. <a href="' + page("index.html") + '">Back to the shop</a>.</p></div>';
        document.title = "Item not found · anythrift";
        return;
      }
      if (it.designer) {
        rvChrome();
        document.title = (P ? "dev · " : "") + rvName(it) + " · anythrift Reserve";
        box.innerHTML = rvItemHtml(it);
        $$(".rv-thumbs button", box).forEach(function (b) {
          b.addEventListener("click", function () {
            var main = $(".rv-gal > .rv-ph img", box); if (main) main.src = b.getAttribute("data-src");
            $$(".rv-thumbs button", box).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          });
        });
        box.setAttribute("data-shown", it.id);
        fire("item");
        return;
      }
      document.title = (P ? "dev · " : "") + it.title + " · anythrift";
      var sold = it.status === "sold", held = it.status === "pending";
      var canShip = it.ship_price != null && !sold && !held;
      var buy = it.example
        ? '<span class="btn primary" role="button" aria-disabled="true">Example item — not for sale</span>'
        : isLink(it.payment_link)
          ? '<a class="btn primary" href="' + esc(it.payment_link) + '" rel="noopener">Buy &amp; ship</a>'
          : '<span class="btn primary" role="button" aria-disabled="true" title="Checkout opens soon">Checkout opens soon</span>';
      var tag = sold
        ? '<div class="tag"><span class="pill warn">Sold</span><p class="fine">This one found a home. <a href="' + page("index.html") + '">See what else is in the shop</a>.</p></div>'
        : held
        ? '<div class="tag"><span class="pill hold">On hold</span><p class="fine">Someone just bought this — it\'s on hold while the shop sets it aside. <a href="' + page("index.html") + '">See what else is in the shop</a>.</p></div>'
        : '<div class="tag">' + (it.example ? '<p class="fine ex-note">' + EX + " This is an example listing to show how anythrift works. It isn't for sale.</p>" : "") +
            (canShip
              ? '<div class="price">' + money(it.ship_price) + ' <small>+ shipping</small></div>' +
                '<p class="fine">Shipping and sales tax calculated at checkout.</p>' +
                (it.designer
                  ? '<p class="fine">Ships fully insured with adult signature within 1–5 days. Final sale unless it isn\'t as described, then you get a full refund.</p>'
                  : '<p class="fine">Ships within 1–5 days from Westchester, NY. The moment you order, the shop is told to set it aside for you. In the rare case it already sold in the store, you get a full refund.</p>') +
                buy +
                '<p class="fine"><a href="' + page("returns.html") + '">Returns &amp; refunds</a></p>'
              : '<span class="pill">In-store only</span><p class="fine">This one isn\'t available for shipping. You can see it in person at the shop below.</p>') +
            '<div class="instore"><strong>' + PIN + "Also at " + esc(it.store) + ", " + esc(it.town) + '</strong>' +
            '<p class="fine">Live nearby? Go see it in person and pay the shop directly at the register.</p></div>' +
          "</div>";
      var dzSpecs = "", dzStd = "";
      if (it.designer) {
        var sp = it.specs || {}, labels = [["brand", "Brand"], ["model", "Model"], ["size", "Size"], ["inclusions", "Comes with"]];
        dzSpecs = labels.filter(function (l) { return sp[l[0]]; }).map(function (l) { return "<dt>" + l[1] + "</dt><dd>" + esc(sp[l[0]]) + "</dd>"; }).join("");
        dzStd = '<aside class="care-label small" aria-label="Designer standards"><ul>' +
          "<li><strong>Authenticity checked</strong> by the boutique's experts and our photo checklist.</li>" +
          "<li><strong>Insured, signed for,</strong> ships in 1–5 days.</li>" +
          "<li><strong>Final sale.</strong> Full refund if it isn't as described.</li></ul></aside>";
      }
      box.innerHTML =
        '<p class="back"><a href="' + page(it.designer ? "designer.html" : "index.html") + '">← Back to ' + (it.designer ? "anythrift designer" : "the shop") + '</a></p>' +
        '<div class="item"><div class="gallery">' + gallery(it) + "</div>" +
        '<div class="info"><span class="cat">' + esc(it.category) + "</span><h1>" + esc(it.title) + "</h1>" + tag +
          dzStd + '<dl class="specs">' + dzSpecs + '<dt>Condition</dt><dd>' + esc(it.condition) + "</dd>" +
          "<dt>Flaws</dt><dd>" + esc(it.flaws || "None we could find") + "</dd>" +
          "<dt>" + (it.designer ? "Measurements" : "Size") + "</dt><dd>" + esc(it.measurements) + "</dd>" +
          "<dt>Item #</dt><dd>" + esc(it.id) + "</dd></dl>" +
          '<p class="desc">' + esc(it.description) + "</p></div></div>";
      box.setAttribute("data-shown", it.id);
      fire("item");
    };
    window.addEventListener("hashchange", show);
    show();
  }

  // sold.html: the page anyone reaches by scanning an anythrift QR sticker.
  // Stickers are printed blank (sold.html?t=CODE) and linked to an item later: by anythrift when it lists
  // the item, or on the spot with the owner PIN. Shoppers see an anythrift ad; staff enter the shop PIN
  // on a keypad and get one big "Remove from site" button, with Undo.
  var scan = $("#sold-scan");
  if (scan) {
    var qs = new URLSearchParams(location.search);
    var code = (qs.get("t") || qs.get("c") || "").trim().toUpperCase();
    var feed = D.sold_feed || {};
    var shopOf = function (it) { return it && (D.stores || []).filter(function (s) { return s.name === it.store; })[0]; };
    var pin = ""; try { pin = localStorage.getItem("at_pin") || ""; } catch (e) {}
    var st = null, tagH = "", item = null, role = "";
    var send = function (itemId, value) {
      var body = new URLSearchParams();
      body.append(feed.e_item, itemId); body.append(feed.e_code, value);
      return fetch(feed.form, { method: "POST", mode: "no-cors", body: body });
    };
    var offline = function () { scan.insertAdjacentHTML("beforeend", '<p class="fine scan-err">Couldn\'t reach the internet. Check the connection and try again.</p>'); };
    var photo = function (it) { return it.photos && it.photos[0] ? '<img class="scan-photo" src="' + esc(it.photos[0]) + '" alt="">' : ""; };
    var head = function (it) { return photo(it) + '<p class="cat">' + esc(it.id) + " · " + esc(it.store) + "</p><h2 class=\"scan-title\">" + esc(it.title) + "</h2>"; };
    var forget = '<p class="fine scan-foot"><button type="button" class="linkish" id="scan-forget">Not shop staff? Sign this phone out</button></p>';
    var wireForget = function () {
      var f = $("#scan-forget"); if (!f) return;
      f.addEventListener("click", function () { try { localStorage.removeItem("at_pin"); } catch (e) {} pin = ""; role = ""; shopper(); });
    };
    var roleFor = function (p) {
      if (!p) return Promise.resolve("");
      var checks = [D.owner_pin_hash ? window.AT_SOLD.pinHash("OWNER", p) : Promise.resolve(null)];
      var sh = shopOf(item); checks.push(sh && sh.pin_hash ? window.AT_SOLD.pinHash(sh.id, p) : Promise.resolve(null));
      var any = (D.stores || []).map(function (s) { return s.pin_hash ? window.AT_SOLD.pinHash(s.id, p).then(function (x) { return x === s.pin_hash; }) : false; });
      return Promise.all(checks.concat([Promise.all(any)])).then(function (r) {
        if (D.owner_pin_hash && r[0] === D.owner_pin_hash) return "owner";
        if (sh && r[1] === sh.pin_hash) return "staff";
        if (!item && r[2].some(Boolean)) return "staff";   // a shop's PIN on a sticker that isn't linked yet
        return "";
      });
    };

    // Shoppers: an ad for anythrift. No online price for this piece, so nobody compares it with the shop's tag.
    var shopper = function () {
      var rv = item && item.reserve;
      scan.innerHTML = '<div class="scan-ad">' +
        '<p class="scan-kicker">You found an anythrift piece</p>' +
        "<h1>Love this find? There's more where it came from.</h1>" +
        "<p>anythrift brings the best of Westchester's thrift, vintage and consignment shops online, so you can shop them from anywhere.</p>" +
        '<a class="btn primary scan-btn" href="' + page(rv ? "reserve.html" : "index.html") + '">Shop this piece and many more on anythrift</a>' +
        '<p class="fine"><a href="' + page("map.html") + '">See the shops on the map</a></p></div>' +
        '<div class="scan-staff"><button type="button" class="btn" id="staff-go">Shop staff: enter PIN</button></div>';
      $("#staff-go").addEventListener("click", function () { keypad(false); });
    };

    // Phone-style PIN pad. Checks automatically on the 4th digit.
    var keypad = function (wrong) {
      var v = "";
      var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
      scan.innerHTML = '<div class="pinpad"><h1>Enter your PIN</h1>' +
        '<p class="fine">For shop staff and anythrift. This phone remembers it.</p>' +
        '<div class="pin-dots' + (wrong ? " shake" : "") + '" aria-live="polite">' + "<i></i><i></i><i></i><i></i></div>" +
        (wrong ? '<p class="scan-err">Wrong PIN. Try again.</p>' : '<p class="scan-err">&nbsp;</p>') +
        '<div class="pin-keys">' + keys.map(function (k) {
          return k === "" ? "<span></span>" : '<button type="button" data-k="' + k + '"' + (k === "del" ? ' aria-label="Delete">⌫' : ">" + k) + "</button>";
        }).join("") + "</div>" +
        '<p class="fine"><button type="button" class="linkish" id="pin-back">Back</button></p></div>';
      var dots = scan.querySelectorAll(".pin-dots i");
      var draw = function () { [].forEach.call(dots, function (d, n) { d.className = n < v.length ? "on" : ""; }); };
      [].forEach.call(scan.querySelectorAll(".pin-keys button"), function (b) {
        b.addEventListener("click", function () {
          var k = b.getAttribute("data-k");
          if (k === "del") v = v.slice(0, -1); else if (v.length < 4) v += k;
          draw();
          if (v.length === 4) roleFor(v).then(function (r) {
            if (!r) return keypad(true);
            pin = v; role = r; try { localStorage.setItem("at_pin", v); } catch (e) {}
            route();
          });
        });
      });
      $("#pin-back").addEventListener("click", shopper);
    };

    // Staff: one big button.
    var staff = function () {
      if (!item) {
        scan.innerHTML = "<h1>This sticker isn't linked yet</h1><p>It isn't attached to an anythrift listing, so there's nothing to remove. Please let anythrift know.</p>" + forget;
        return wireForget();
      }
      if (item.status === "sold") return removed(false);
      scan.innerHTML = head(item) +
        '<button type="button" class="btn primary scan-btn scan-remove" id="scan-sold">Remove from site</button>' +
        '<p class="fine">Tap this when the piece sells in the shop, so nobody buys it online.</p>' + forget;
      wireForget();
      $("#scan-sold").addEventListener("click", function () {
        var b = this; b.disabled = true; b.textContent = "Removing…";
        send(item.id, code + "|" + pin).then(function () { item.status = "sold"; removed(true); },
          function () { b.disabled = false; b.textContent = "Remove from site"; offline(); });
      });
    };
    var removed = function (justNow) {
      scan.innerHTML = head(item) +
        '<p class="scan-ok">' + (justNow ? "Removed. It comes off anythrift within a minute. Thank you!" : "This piece is already off anythrift.") + "</p>" +
        '<button type="button" class="btn scan-btn" id="scan-undo">Undo</button>' +
        '<p class="fine">Tapped by mistake, or the sale fell through? Undo puts it back online.</p>' +
        (role === "owner" ? '<p class="fine"><button type="button" class="linkish" id="owner-tools">Sticker settings</button></p>' : "") + forget;
      wireForget();
      if ($("#owner-tools")) $("#owner-tools").addEventListener("click", ownerLinked);
      $("#scan-undo").addEventListener("click", function () {
        var b = this; b.disabled = true; b.textContent = "Putting it back…";
        send(item.id, "UNDO:" + code + "|" + pin).then(function () { item.status = ""; route(); },
          function () { b.disabled = false; b.textContent = "Undo"; offline(); });
      });
    };

    // Owner: link a blank sticker to any listed item that doesn't have one yet.
    var linkedIds = function () { var o = {}; Object.keys(st.links).forEach(function (h) { o[st.links[h]] = true; }); return o; };
    var picker = function () {
      var taken = linkedIds();
      var free = D.items.filter(function (i) { return !taken[i.id] && i.status !== "sold" && i.status !== "removed"; });
      scan.innerHTML = "<h1>Link this sticker</h1><p>Pick the listing this sticker is going on. Only items without a sticker are shown.</p>" +
        '<input type="search" id="pick-q" class="pick-q" placeholder="Search by name or ID">' +
        '<ul class="pick-list" id="pick-list"></ul>' + forget;
      wireForget();
      var list = $("#pick-list");
      var draw = function () {
        var q = $("#pick-q").value.trim().toLowerCase();
        var rows = free.filter(function (i) { return !q || (i.id + " " + i.title + " " + i.store).toLowerCase().indexOf(q) >= 0; });
        list.innerHTML = rows.length ? rows.map(function (i) {
          return '<li><button type="button" data-id="' + esc(i.id) + '">' + (i.photos && i.photos[0] ? '<img src="' + esc(i.photos[0]) + '" alt="">' : "<span></span>") +
            "<span><b>" + esc(i.title) + "</b><small>" + esc(i.id) + " · " + esc(i.store) + "</small></span></button></li>";
        }).join("") : '<li class="fine">No unlinked items match.</li>';
        [].forEach.call(list.querySelectorAll("button"), function (b) {
          b.addEventListener("click", function () {
            var it = D.items.filter(function (i) { return i.id === b.getAttribute("data-id"); })[0];
            b.disabled = true;
            send(it.id, "CLAIM:" + code + "|" + pin).then(function () {
              Object.keys(st.links).forEach(function (h) { if (st.links[h] === it.id) delete st.links[h]; });
              st.links[tagH] = it.id; item = it; route();
              scan.insertAdjacentHTML("afterbegin", '<p class="scan-ok">Linked. This sticker now belongs to ' + esc(it.id) + ".</p>");
            }, function () { b.disabled = false; offline(); });
          });
        });
      };
      $("#pick-q").addEventListener("input", draw); draw();
    };
    var ownerLinked = function () {
      scan.innerHTML = head(item) + "<p>This sticker is linked to " + esc(item.id) + ".</p>" +
        '<button type="button" class="btn primary scan-btn" id="own-staff">Open the shop view</button>' +
        '<button type="button" class="btn scan-btn" id="own-relink">Move sticker to another item</button>' +
        '<button type="button" class="btn scan-btn" id="own-unlink">Unlink sticker</button>' + forget;
      wireForget();
      $("#own-staff").addEventListener("click", staff);
      $("#own-relink").addEventListener("click", picker);
      $("#own-unlink").addEventListener("click", function () {
        var b = this; b.disabled = true;
        send(item.id, "UNCLAIM:" + code + "|" + pin).then(function () { delete st.links[tagH]; item = null; picker(); }, function () { b.disabled = false; offline(); });
      });
    };

    var route = function () {
      if (role === "owner") return item ? ownerLinked() : picker();
      if (role === "staff") return staff();
      shopper();
    };

    document.title = "anythrift";
    if (!code || !feed.form || !window.crypto || !crypto.subtle) {
      scan.innerHTML = "<h1>Sticker not recognized</h1><p>This QR code doesn't match an anythrift sticker.</p>";
    } else {
      Promise.all([window.AT_SOLD.hash(code), window.AT_SOLD.state(D).catch(function () { return null; })]).then(function (r) {
        tagH = r[0]; st = r[1] || { links: window.AT_SOLD.staticLinks(D), sold: {} };
        var known = (D.tags || []).indexOf(tagH) >= 0 || st.links[tagH];
        if (!known) { scan.innerHTML = "<h1>Sticker not recognized</h1><p>This QR code doesn't match an anythrift sticker. Please let anythrift know.</p>"; return; }
        var id = st.links[tagH];
        item = id ? D.items.filter(function (i) { return i.id === id; })[0] || null : null;
        if (item && st.sold[item.id]) item.status = "sold";
        roleFor(pin).then(function (rr) { role = rr; if (!rr) { try { localStorage.removeItem("at_pin"); } catch (e) {} pin = ""; } route(); });
      });
    }
  }

  // thanks.html: Stripe sends buyers here after paying (thanks.html?item=AT-XXXX&session=cs_...).
  var thanks = $("#thanks");
  if (thanks) {
    var tq = new URLSearchParams(location.search), tid = (tq.get("item") || "").toUpperCase(), sess = tq.get("session") || "";
    var tit = D.items.filter(function (i) { return i.id.toUpperCase() === tid; })[0];
    var of = D.orders_feed || {};
    thanks.innerHTML = '<h1>Thank you for your order!</h1>' +
      (tit ? (tit.photos && tit.photos[0] ? '<img class="scan-photo thanks-photo" src="' + esc(tit.photos[0]) + '" alt="">' : "") +
        '<p class="cat">' + esc(tit.id) + " · " + esc(tit.store) + ", " + esc(tit.town) + "</p><h2>" + esc(tit.title) + "</h2>" : "") +
      "<h2>What happens next</h2>" +
      "<p>Your card is held, not charged yet. The shop sets your item aside; once it's confirmed we charge your card and ship within 1–5 days. " +
      "If it already sold in the store, the hold is released and you pay nothing.</p>" +
      "<p>Your card is held, not charged yet — Stripe will email you once your order is confirmed and charged. You'll get tracking by email when it ships.</p>" +
      '<p class="fine"><a href="' + page("returns.html") + '">Returns &amp; refunds</a> · Questions? Email <strong>' + esc(thanks.getAttribute("data-email") || "") + "</strong>" +
      (tid ? " and mention item " + esc(tid) : "") + '.</p><p><a class="btn" href="' + page("index.html") + '">Keep browsing</a></p>';
    var key = "at_order_" + sess, sent = false;
    try { sent = !!localStorage.getItem(key); } catch (e) {}
    if (tit && /^cs_/.test(sess) && of.form && !sent && window.fetch) {
      var ob = new URLSearchParams();
      ob.append(of.e_item, tit.id); ob.append(of.e_session, (of.prefix || "") + sess);
      fetch(of.form, { method: "POST", mode: "no-cors", body: ob }).then(function () {
        try { localStorage.setItem(key, "1"); } catch (e) {}
      }, function () {});
    }
  }

  if (!grid && !mapEl && !box && !scan) fire("page");
}

/* Sold scans: shop staff scan the QR on an anythrift tag at checkout (sold.html), which adds a row
   to a Google Sheet. Before drawing the page we read that sheet and mark matching items sold.
   A row only counts if its code hashes to the item's sold_hash, so nobody can mark items sold
   without the physical tag. If the sheet is slow or down, the page still draws after 1.5s. */
window.AT_SOLD = (function () {
  function hex(buf) { return [].map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function hash(code) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(code).trim().toUpperCase())).then(function (b) { return hex(b).slice(0, 16); });
  }
  function pinHash(storeId, pin) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode("PIN:" + storeId + ":" + String(pin).trim())).then(function (b) { return hex(b).slice(0, 16); });
  }
  function parseCsv(t) {
    var rows = [], row = [], f = "", q = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
      else if (c !== "\r") f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  // Sticker links that are in items.js already: tag_hash (linked by anythrift when listing) and the old per-item sold_hash.
  function staticLinks(D) {
    var links = {};
    (D.items || []).forEach(function (i) { if (i.sold_hash) links[i.sold_hash] = i.id; if (i.tag_hash) links[i.tag_hash] = i.id; });
    return links;
  }
  // Replays the sheet in order. Rows (item, code):
  //   "CODE|PIN"           marked sold     "UNDO:CODE|PIN"     put back
  //   "CLAIM:CODE|OWNERPIN" link sticker   "UNCLAIM:CODE|OWNERPIN" unlink sticker
  // A row only counts if the sticker is real (its hash is in D.tags or already linked) and the PIN is right:
  // the owner PIN for links, the item's shop PIN (or the owner PIN) for sold/undo.
  // Resolves {links: {tagHash: itemId}, sold: {itemId: true}}.
  function state(D) {
    var feed = D && D.sold_feed, links = staticLinks(D), sold = {};
    if (!feed || !feed.csv || !window.fetch || !window.crypto || !crypto.subtle) return Promise.resolve({ links: links, sold: sold });
    var items = {}, shopOf = {}, tags = {};
    (D.stores || []).forEach(function (s) { shopOf[s.name] = s; });
    (D.items || []).forEach(function (i) { items[i.id.toUpperCase()] = i; });
    (D.tags || []).forEach(function (h) { tags[h] = true; });
    return fetch(feed.csv + "&_=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
      var rows = parseCsv(t).slice(1).map(function (r) {
        var it = items[String(r[1] || "").trim().toUpperCase()], v = String(r[2] || "").trim().toUpperCase(), kind = "sold";
        var m = /^(UNDO|CLAIM|UNCLAIM|ORDER):/.exec(v);
        if (m) { kind = m[1].toLowerCase(); v = v.slice(m[0].length); }
        var parts = v.split("|");
        return { it: it, kind: kind, code: parts[0], pin: parts[1], ok: !!it && parts.length === 2 && kind !== "order" };
      }).filter(function (x) { return x.ok; });
      return Promise.all(rows.map(function (x) {
        var shop = shopOf[x.it.store];
        return Promise.all([hash(x.code), D.owner_pin_hash ? pinHash("OWNER", x.pin) : null, shop && shop.pin_hash ? pinHash(shop.id, x.pin) : null]).then(function (h) {
          x.h = h[0]; x.owner = !!D.owner_pin_hash && h[1] === D.owner_pin_hash; x.staff = !!shop && h[2] === shop.pin_hash; return x;
        });
      }));
    }).then(function (rows) {
      rows.forEach(function (x) {
        var id = x.it.id;
        if (x.kind === "claim" || x.kind === "unclaim") {
          if (!x.owner || !(tags[x.h] || links[x.h])) return;
          delete links[x.h];
          if (x.kind === "claim") { Object.keys(links).forEach(function (h) { if (links[h] === id) delete links[h]; }); links[x.h] = id; }
          return;
        }
        if (links[x.h] !== id || !(x.staff || x.owner)) return;
        if (x.kind === "undo") delete sold[id]; else sold[id] = true;
      });
      return { links: links, sold: sold };
    });
  }
  function load(D) { return state(D).then(function (s) { return s.sold; }); }
  // Orders: thanks.html logs every Stripe checkout (item + session id) to a Google Sheet.
  // An item with an order row (session id starting "cs_") is "pending": on hold, not buyable.
  function loadOrders(D) {
    var feed = D && D.orders_feed;
    if (!feed || !feed.csv || !window.fetch) return Promise.resolve({});
    var ids = {};
    (D.items || []).forEach(function (i) { ids[i.id.toUpperCase()] = i.id; });
    return fetch(feed.csv + "&_=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
      var out = {};
      parseCsv(t).slice(1).forEach(function (r) {
        var id = ids[String(r[1] || "").trim().toUpperCase()], s = String(r[2] || "").trim(), pre = feed.prefix || "";
        if (pre && s.indexOf(pre) !== 0) return;
        s = s.slice(pre.length);
        if (id && /^cs_[A-Za-z0-9_]{10,}$/.test(s)) out[id] = true;
      });
      return out;
    });
  }
  return { hash: hash, pinHash: pinHash, state: state, staticLinks: staticLinks, load: load, loadOrders: loadOrders, parseCsv: parseCsv };
})();

(function () {
  var D = window.ANYTHRIFT, started = false;
  function go() { if (!started) { started = true; boot(); } }
  var hasSold = D && D.sold_feed && D.sold_feed.csv, hasOrders = D && D.orders_feed && D.orders_feed.csv;
  if (!D || (!hasSold && !hasOrders) || document.body.classList.contains("no-sold-check")) { go(); return; }
  var t = setTimeout(go, 1500);
  var safe = function (p) { return p.catch(function () { return {}; }); };
  Promise.all([safe(window.AT_SOLD.load(D)), safe(window.AT_SOLD.loadOrders(D))]).then(function (r) {
    if (started) return;
    var sold = r[0], held = r[1];
    D.items.forEach(function (i) {
      if (sold[i.id]) { i.status = "sold"; i.payment_link = ""; }               // sold beats pending
      else if (held[i.id] && i.status !== "removed") { i.status = "sold"; i.payment_link = ""; }   // sold online = same SOLD stamp as sold in store
    });
  }).then(function () { clearTimeout(t); go(); });
})();

/* Grid-size toggle: lets shoppers pick how many items per row (phones: 1/2/3, desktop: 3/4/6). */
(function () {
  var mq = window.matchMedia ? window.matchMedia("(max-width: 820px)") : null;
  var isMobile = function () { return mq ? mq.matches : window.innerWidth <= 820; };
  var sq = function (x, y, s) { return '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="1"/>'; };
  var ICONS = {
    1: sq(1, 1, 14),
    2: sq(1, 1, 6) + sq(9, 1, 6) + sq(1, 9, 6) + sq(9, 9, 6),
    3: [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return sq(1 + c * 5.2, 1 + r * 5.2, 3.8); }).join(""); }).join("")
  };
  var icon = function (n) { return '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" style="fill:currentColor">' + ICONS[n] + "</svg>"; };
  var get = function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode etc. */ } };

  function setup(grid, anchor, name, defDesktop) {
    if (!grid || !anchor) return;
    var wrap = document.createElement("div");
    wrap.className = "grid-meta";
    anchor.parentNode.insertBefore(wrap, anchor);
    wrap.appendChild(anchor);
    var box = document.createElement("div");
    box.className = "view-toggle";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Items per row");
    wrap.appendChild(box);

    function draw() {
      var mobile = isMobile();
      var opts = mobile ? [1, 2, 3] : [3, 4, 6];
      var def = mobile ? 2 : defDesktop;
      var key = "at-cols-" + name + "-" + (mobile ? "m" : "d");
      var cur = parseInt(get(key), 10);
      if (opts.indexOf(cur) < 0) cur = def;
      grid.setAttribute("data-cols", String(cur));
      box.innerHTML = opts.map(function (n, k) {
        return '<button type="button" data-n="' + n + '" aria-pressed="' + (n === cur) + '" aria-label="' + n + ' per row">' + icon(k + 1) + "</button>";
      }).join("");
      [].slice.call(box.querySelectorAll("button")).forEach(function (b) {
        b.addEventListener("click", function () {
          var n = parseInt(b.getAttribute("data-n"), 10);
          set(key, String(n));
          grid.setAttribute("data-cols", String(n));
          [].slice.call(box.querySelectorAll("button")).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        });
      });
    }
    draw();
    if (mq) {
      if (mq.addEventListener) mq.addEventListener("change", draw);
      else if (mq.addListener) mq.addListener(draw);
    }
  }

  function init() {
    setup(document.getElementById("grid"), document.getElementById("count"), "shop", 4);
    var pieces = document.getElementById("pieces");
    var rvGrid = document.getElementById("rv-grid");
    if (pieces && rvGrid) setup(rvGrid, pieces.querySelector("#rv-filters"), "reserve", 4);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
