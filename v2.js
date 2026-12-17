/* anythrift v2: Reserve rooms (bright -> soft), sorting, type tabs, label filter; shop hero pile + drawer. */
(function v2() {
  if (!window.AT_SITE) { return setTimeout(v2, 60); }
  var S = window.AT_SITE || {}, D = S.data || window.ANYTHRIFT || { items: [] };
  var esc = S.esc || function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var $ = function (q, r) { return (r || document).querySelector(q); }, $$ = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };

  /* ================= RESERVE ================= */
  var brightEl = $("#rv2-bright"), softEl = $("#rv2-soft");
  if (brightEl && softEl) {
    var bId = new URLSearchParams(location.search).get("b") || "";
    var house = bId && (D.stores || []).filter(function (s) { return s.id === bId && s.boutique; })[0];
    var all = D.items.filter(function (i) { return i.designer && i.status !== "removed" && (!house || i.store === house.name); });
    var brand = function (i) { return (i.specs && i.specs.brand) || ""; };
    var name = function (i) { return (i.specs && i.specs.model) || i.title; };
    var GROUPS = [["Bags", "Bags"], ["Shoes", "Footwear"], ["Outerwear", "Outerwear"], ["Clothing", "Clothing"], ["Jewelry", "Jewelry"], ["Accessories", "Accessories"]];
    var gname = function (c) { for (var k = 0; k < GROUPS.length; k++) if (GROUPS[k][0] === c) return GROUPS[k][1]; return c || "Other"; };
    var when = function (i) {
      if (i.year) return (i.season ? i.season + ", " : "") + i.year;
      if (i.era) return i.era;
      return "";
    };
    var SORTS = { old: "Oldest first", "new": "Newest first", low: "Price, low to high", high: "Price, high to low" };
    var cmp = {
      old: function (a, b) { return (a.year || 9e9) - (b.year || 9e9); },
      "new": function (a, b) { return (!a.year) - (!b.year) || (b.year || 0) - (a.year || 0); },
      low: function (a, b) { return (a.ship_price == null) - (b.ship_price == null) || (a.ship_price || 0) - (b.ship_price || 0); },
      high: function (a, b) { return (a.ship_price == null) - (b.ship_price == null) || (b.ship_price || 0) - (a.ship_price || 0); }
    };
    var state = { sort: "old", brand: "" };
    var cnt = $("#rv2-count");
    if (cnt) { var live = all.filter(function (i) { return i.status !== "sold"; }).length; cnt.innerHTML = "&#10022; " + live + " piece" + (live === 1 ? "" : "s") + " on the floor"; }

    var card = function (i, n, bright) {
      var img = i.cut || (i.photos || [])[0], sold = i.status === "sold";
      var art = img ? '<img src="' + esc(img) + '" alt="' + esc(name(i)) + '" loading="lazy">'
        : '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3">' + ((S.ART || {})[i.rv_art] || (S.ART || {}).bag || "") + "</svg>";
      var ooze = "";
      if (bright) ooze = img ? '<span class="ooze" style="background-image:url(\'' + esc(img) + '\')"></span>'
        : (i.tone ? '<span class="ooze tone" style="--tone:' + esc(i.tone) + '"></span>' : "");
      var w = when(i);
      var price = sold ? "Sold" : i.ship_price != null ? (S.rvMoney ? S.rvMoney(i.ship_price) : "$" + i.ship_price) : "";
      var href = S.rvHref ? S.rvHref(i) : "#";
      return '<a class="rv2-card' + (sold ? " sold" : "") + '" href="' + href + '" style="--d:' + (n * 70) + 'ms">' + ooze +
        '<span class="fr">' + art + (i.example ? '<span class="ex">Example</span>' : "") +
        '<span class="yr' + (w ? "" : " unk") + '">' + (w ? esc(w) : "date unconfirmed") + "</span>" + (i.store ? '<span class="bq">' + esc(i.store) + "</span>" : "") + "</span>" +
        '<span class="br">' + esc(brand(i) || gname(i.category)) + "</span><b>" + esc(name(i)) + "</b>" + (price ? '<span class="pr">' + price + "</span>" : "") + "</a>";
    };

    var room = function (el, mood) {
      var pool = all.filter(function (i) { return (i.rv_mood || "soft") === mood && (!state.brand || brand(i) === state.brand); });
      if (!pool.length) { el.hidden = true; el.innerHTML = ""; return; }
      el.hidden = false;
      var cats = [];
      GROUPS.forEach(function (g) { if (pool.some(function (i) { return i.category === g[0]; })) cats.push(g[0]); });
      pool.forEach(function (i) { if (cats.indexOf(i.category) < 0) cats.push(i.category); });
      var n = 0, bright = mood === "bright";
      var rail = cats.map(function (c) {
        var list = pool.filter(function (i) { return i.category === c; }).sort(cmp[state.sort]);
        return '<div class="grp" data-g="' + esc(c) + '"><span class="gl">' + esc(gname(c)) + "</span>" + list.map(function (i) { return card(i, n++, bright); }).join("") + "</div>";
      }).join("");
      var line = bright ? "" : '<p class="rv2-line">Mink, suede, camel and leather.</p>';
      var filt = state.brand ? '<button class="rv2-clear" type="button">Showing ' + esc(state.brand) + ' &times;</button>' : "";
      el.innerHTML = '<div class="wrap">' + line + '<div class="rv2-bar"><div class="rv2-tabs" role="tablist">' +
        cats.map(function (c, k) { return '<button type="button" role="tab" aria-selected="' + (k === 0) + '" data-go="' + esc(c) + '">' + esc(gname(c)) + "</button>"; }).join("") +
        "</div>" + filt + '<label class="rv2-sort"><span>Sort</span><select>' +
        Object.keys(SORTS).map(function (k) { return '<option value="' + k + '"' + (k === state.sort ? " selected" : "") + ">" + SORTS[k] + "</option>"; }).join("") +
        '</select></label></div></div><div class="rv2-railwrap"><button class="rv2-arrow l" type="button" aria-label="Scroll left">&larr;</button><div class="rv2-rail" tabindex="0">' + rail +
        '</div><button class="rv2-arrow r" type="button" aria-label="Scroll right">&rarr;</button></div>' +
        '<a class="rv2-more" href="' + (mood === "bright" ? "#rv2-soft" : "#boutiques") + '" aria-label="More below"><span>' + (mood === "bright" ? "More below" : "The boutiques") + '</span><i></i></a>';
      var r = $(".rv2-rail", el);
      $$("[data-go]", el).forEach(function (b) {
        b.addEventListener("click", function () {
          var g = $('.grp[data-g="' + b.getAttribute("data-go") + '"]', r);
          if (g) r.scrollTo({ left: g.offsetLeft - r.offsetLeft - 8, behavior: "smooth" });
        });
      });
      var tabs = $$("[data-go]", el);
      r.addEventListener("scroll", function () {
        var x = r.scrollLeft + 40, cur = null;
        $$(".grp", r).forEach(function (g) { if (g.offsetLeft - r.offsetLeft <= x) cur = g.getAttribute("data-g"); });
        tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.getAttribute("data-go") === cur)); });
      }, { passive: true });
      $(".rv2-arrow.l", el).onclick = function () { r.scrollBy({ left: -r.clientWidth * 0.8, behavior: "smooth" }); };
      $(".rv2-arrow.r", el).onclick = function () { r.scrollBy({ left: r.clientWidth * 0.8, behavior: "smooth" }); };
      $("select", el).addEventListener("change", function (e) { state.sort = e.target.value; draw(); });
      var cl = $(".rv2-clear", el); if (cl) cl.onclick = function () { state.brand = ""; draw(); };
      // drag to scroll with a mouse
      var down = false, sx = 0, sl = 0, moved = false;
      r.addEventListener("mousedown", function (e) { down = true; moved = false; sx = e.pageX; sl = r.scrollLeft; r.classList.add("drag"); });
      window.addEventListener("mouseup", function () { down = false; r.classList.remove("drag"); });
      r.addEventListener("mousemove", function (e) { if (!down) return; var dx = e.pageX - sx; if (Math.abs(dx) > 4) moved = true; r.scrollLeft = sl - dx; });
      r.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    };
    var draw = function () { room(brightEl, "bright"); room(softEl, "soft"); };
    draw();

    $$(".rv2-tag").forEach(function (t) {
      var b = t.getAttribute("data-brand");
      var n = all.filter(function (i) { return brand(i) === b; }).length;
      t.setAttribute("aria-label", b + ": show " + n + " piece" + (n === 1 ? "" : "s"));
      t.addEventListener("click", function () {
        state.brand = state.brand === b ? "" : b; draw();
        $$(".rv2-tag").forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-brand") === state.brand); });
        $("#pieces").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  /* ================= SHOP ================= */
  var pile = $("#v2-pile");
  if (pile) {
    var CUTS = { "AT-0106": "cut-AT-0106.webp", "AT-0105": "cut-AT-0105.webp", "AT-0101": "cut-AT-0101.webp", "AT-0109": "cut-AT-0109.webp", "AT-0108": "cut-AT-0108.webp", "AT-0103": "cut-AT-0103.webp" };
    var byId = {}; D.items.forEach(function (i) { byId[i.id] = i; });
    var money = S.money || function (n) { return "$" + Number(n).toFixed(2); };
    var SPOTS = [
      { id: "AT-0106", l: 18, t: 2, w: 46, z: 3, r: -6, tag: [2, 10, -4] },
      { id: "AT-0105", l: 58, t: 18, w: 34, z: 4, r: 7 },
      { x: "cut-x-amber.webp", l: 2, t: 56, w: 21, z: 6, r: 0 },
      { id: "AT-0101", l: 40, t: 58, w: 32, z: 5, r: -4, tag: [28, 84, -3] },
      { x: "cut-x-umbrella.webp", l: 76, t: 56, w: 14, z: 2, r: 18 }
    ];
    pile.innerHTML = SPOTS.map(function (s, k) {
      var it = s.id && byId[s.id];
      if (s.id && (!it || it.status === "removed")) return "";
      var src = s.x || CUTS[s.id];
      var img = '<img class="v2-co" src="' + src + '" alt="' + (it ? esc(it.title) : "") + '" style="left:' + s.l + "%;top:" + s.t + "%;width:" + s.w + "%;z-index:" + s.z + ";--r:" + s.r + "deg;animation-delay:" + (-k * 1.7) + 's">';
      if (it) img = '<a href="item-' + it.id + '.html">' + img + "</a>";
      var tag = it && s.tag ? '<a class="v2-tag" href="item-' + it.id + '.html" style="left:' + s.tag[0] + "%;top:" + s.tag[1] + "%;transform:rotate(" + s.tag[2] + 'deg)"><span>' + esc(it.town || "") + "</span><b>" + esc(it.title.split(" ").slice(0, 4).join(" ")) + "</b>" + (it.status === "sold" ? "Sold" : money(it.ship_price)) + "</a>" : "";
      return img + tag;
    }).join("");
  }
  var drawer = $("#v2-drawer");
  if (drawer) {
    var hidden = D.items.filter(function (i) { return !i.designer && i.status === "live" && (i.photos || []).length; });
    var pick = hidden[Math.floor(Math.random() * hidden.length)];
    if (pick) {
      drawer.hidden = false;
      $(".pull", drawer).addEventListener("click", function () { drawer.classList.toggle("open"); });
      $(".inside", drawer).innerHTML = '<img src="' + esc(pick.photos[0]) + '" alt=""><p><b>' + esc(pick.title.split(" ").slice(0, 5).join(" ")) + "</b>" + esc(pick.town || "") + " &middot; " + (S.money ? S.money(pick.ship_price) : pick.ship_price) +
        '<br><a href="item-' + pick.id + '.html">Take a look &rarr;</a></p>';
    }
  }
})();
