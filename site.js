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
    loafer: '<path d="M10 42c0-5 4-8 9-9l10-2c4-1 7-6 12-6 6 0 9 4 11 8 2 3 3 6 3 9v2H10z"/><path d="M10 44h45"/><path d="M27 31c3 3 9 3 13 0" opacity=".6"/><path d="M29 35h9" opacity=".6"/>'
  };
  var rvReal = D.items.some(function (i) { return i.designer && i.status !== "removed"; });
  if (!D.live && !rvReal) {
    // Preview only: example listings show a boutique what Reserve looks like. They vanish once a real designer piece exists or the site goes live.
    D.stores = (D.stores || []).concat([{ id: "RVX", name: "Example boutique", town: "Westchester County", kind: "Designer & vintage consignment",
      hours: "By appointment through the boutique", boutique: true, example: true, instagram: "",
      blurb: "This is a preview of a boutique's page on Reserve. Each partner boutique gets one like it: its name at the top, a few words in its own voice, a link to its Instagram, and only its own pieces below." }]);
    var ex = function (id, art, cat, brand, model, price, grade, size, meas, inc, flaws, desc, photos) {
      return { id: id, rv_art: art, category: cat, title: model, designer: true, example: true, rv_preview: true, ship_price: price,
        condition: grade, flaws: flaws, measurements: meas, description: desc, store: "Example boutique", town: "Westchester County", photos: photos || [],
        specs: { brand: brand, model: model, size: size, inclusions: inc } };
    };
    D.items = D.items.concat([
      ex("RV-EX1", "bag", "Bags", "Example house", "Quilted lambskin shoulder bag, 1990s", 2560, "Excellent", "Medium",
        "10 x 6.5 x 3 in; strap drop 9 in", "Dust bag, authenticity card", "Light rubbing on two base corners and faint hairline marks on the clasp, shown in photos.",
        "An example listing. A real one shows the boutique's own photos of the front, back, base, interior, serial or date code, hardware and every flaw."),
      ex("RV-EX2", "scarf", "Accessories", "Example house", "Silk twill scarf, 90 cm", 345, "Pristine", "90 x 90 cm",
        "35.4 x 35.4 in", "Original box", "None we could find.", "An example listing. Hand-rolled edges, original care label."),
      ex("RV-EX3", "bracelet", "Jewelry", "Example house", "Gold-tone link bracelet, 1980s", 480, "Very good", "Fits a 6.5 to 7 in wrist",
        "7.25 in long; links 0.4 in wide", "Pouch", "Light surface scratches on the clasp from normal wear.", "An example listing. Hallmarks and clasp are photographed close up."),
      ex("RV-EX4", "loafer", "Shoes", "Example house", "Calfskin penny loafers", 420, "Excellent", "EU 38 (US 8)",
        "Insole 9.6 in", "Dust bags", "Light wear on the soles; uppers clean.", "An example listing. Soles, insoles and size stamp are photographed.")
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
    return '<div class="wrap"><a class="rv-mark" href="' + page("reserve.html") + '"><svg class="rv-seal mini" viewBox="0 0 934 1000" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M898 28Q896 26 887 26Q878 25 867 32Q856 38 836 46Q816 54 774 81Q732 108 723 101Q714 94 696 83Q677 72 638 55Q599 38 568 28Q536 17 518 14Q499 11 466 10Q432 10 424 12Q415 14 393 26Q371 37 354 44Q338 51 322 62Q305 72 278 86Q250 100 236 114Q221 127 202 142Q182 158 144 198Q105 237 96 251Q87 265 64 320Q42 374 40 386Q38 399 35 407Q32 415 30 436Q27 458 25 466Q23 473 23 480Q23 487 18 512Q12 537 11 571Q10 605 11 622Q12 640 16 669Q21 698 29 721Q37 744 38 749Q38 754 50 778Q62 803 69 813Q76 823 103 851Q130 879 156 894Q181 908 202 918Q224 928 246 936Q268 944 274 944Q279 945 307 953Q335 961 353 972Q371 982 392 986Q413 990 430 990Q447 990 474 986Q502 982 520 976Q539 970 554 968Q569 965 574 962Q579 960 600 955Q620 950 632 946Q645 941 662 928Q679 916 696 907Q712 898 722 888Q733 877 753 862Q773 846 781 838Q789 829 797 817Q805 805 827 764Q849 724 856 704Q863 683 864 675Q866 667 886 621Q907 575 914 549Q921 523 922 511Q924 499 924 484Q924 470 922 444Q920 419 918 408Q915 398 912 393Q910 388 908 379Q907 370 896 344Q885 318 875 300Q865 282 860 267Q854 252 844 233Q833 214 820 198Q806 181 804 178Q803 174 789 158Q775 141 766 134Q758 127 767 122Q776 118 790 108Q803 97 810 94Q816 91 821 87Q826 83 860 68Q894 53 896 50Q899 48 899 38Q899 29 898 28ZM339 568Q345 567 346 568Q346 569 342 575Q337 581 336 577Q336 573 334 572Q333 570 339 568ZM344 480Q355 476 354 485Q352 494 340 519Q328 544 327 548Q326 553 326 560Q327 568 323 568Q319 569 317 571Q315 573 312 584Q309 595 308 604Q308 613 304 618Q301 622 300 630Q299 638 297 640Q295 641 294 638Q294 634 292 632Q290 630 276 622Q262 613 248 600Q234 588 227 576Q220 565 218 554Q217 544 221 534Q225 525 233 517Q241 509 246 506Q251 503 268 497Q284 491 288 491Q292 491 306 487Q319 483 326 483Q333 483 344 480ZM403 468Q413 466 414 467Q414 468 409 476Q404 485 398 492Q393 498 388 508Q382 517 378 522Q373 526 369 534Q365 542 357 553Q349 564 348 562Q348 561 362 533Q376 505 378 494Q380 482 386 476Q393 471 403 468ZM556 374Q562 376 552 386Q541 396 529 404Q517 411 502 418Q487 424 480 426Q472 427 486 406Q501 384 508 376Q516 368 534 370Q551 372 556 374ZM460 366Q476 366 465 382Q454 399 444 418Q434 437 431 440Q428 442 412 444Q397 447 396 446Q396 445 404 431Q411 417 416 402Q422 387 424 377Q425 367 428 364Q431 361 438 363Q444 365 460 366ZM306 276Q309 269 315 263Q321 257 338 250Q355 242 364 244Q373 245 382 249Q392 253 400 263Q407 273 410 284Q414 296 412 314Q410 332 408 333Q407 334 386 330Q365 327 352 324Q340 320 331 316Q322 312 316 306Q309 299 306 294Q303 289 303 286Q303 283 306 276ZM456 36Q472 35 502 40Q533 45 538 48Q542 50 568 58Q595 66 620 78Q646 89 677 108Q708 126 689 141Q670 156 650 178Q629 200 607 220Q585 241 565 262Q545 282 524 310Q502 337 498 341Q493 345 466 342Q439 339 437 338Q435 336 436 323Q438 310 436 290Q435 271 432 262Q428 252 423 245Q418 238 413 234Q408 229 395 224Q382 219 360 219Q339 219 333 220Q327 222 316 227Q306 232 299 238Q292 244 286 254Q280 265 279 269Q278 273 278 288Q279 304 286 314Q292 325 298 330Q304 334 319 341Q334 348 352 350Q371 352 377 354Q383 356 390 356Q397 356 400 358Q402 361 388 396Q374 430 372 437Q371 444 368 448Q365 452 336 456Q308 459 290 463Q271 467 259 471Q247 475 232 483Q217 491 211 498Q205 504 200 513Q196 522 194 528Q192 535 192 548Q192 561 195 572Q198 584 204 594Q210 603 220 614Q230 624 248 636Q265 647 277 648Q289 650 282 661Q275 672 272 682Q268 693 261 701Q254 709 252 718Q249 728 246 730Q244 733 241 734Q238 734 230 743Q223 752 222 756Q221 759 222 768Q222 777 224 778Q225 779 235 778Q245 777 257 763Q269 749 282 724Q294 700 299 693Q304 686 308 676Q311 666 314 663Q317 660 322 662Q327 665 330 665Q334 665 343 668Q352 671 400 672Q447 674 476 669Q505 664 508 662Q510 659 515 658Q520 657 522 655Q524 653 524 645Q525 637 524 634Q522 632 520 631Q517 630 509 630Q501 631 500 636Q498 640 496 642Q494 643 486 643Q479 643 462 648Q444 652 416 652Q389 652 366 648Q344 644 338 644Q332 644 329 642Q326 640 332 635Q337 630 362 594Q388 559 390 554Q392 550 401 540Q410 529 416 518Q421 507 425 503Q429 499 442 480Q454 460 458 458Q461 456 465 456Q469 456 490 450Q512 443 520 439Q527 435 530 434Q534 434 552 422Q569 410 574 404Q580 399 584 392Q589 384 589 373Q589 362 588 360Q586 357 580 354Q573 350 552 348Q531 346 538 340Q544 334 559 316Q574 298 606 266Q638 233 648 224Q658 216 674 198Q691 180 712 162Q733 145 746 157Q759 169 784 201Q808 233 814 242Q820 252 834 283Q847 314 858 334Q869 354 874 368Q880 381 882 392Q884 403 888 414Q893 424 895 444Q897 465 897 480Q897 495 894 509Q892 523 886 542Q881 561 862 606Q842 651 833 680Q824 709 809 738Q794 767 788 774Q783 780 780 787Q778 794 770 806Q763 817 750 828Q737 840 726 845Q716 850 702 866Q688 882 672 889Q656 896 647 905Q638 914 627 919Q616 924 604 926Q592 927 586 930Q581 934 544 944Q508 953 496 958Q484 962 476 962Q467 962 462 964Q458 966 437 968Q416 969 404 967Q392 965 414 963Q435 961 457 952Q479 944 486 939Q492 934 494 930Q495 927 495 916Q495 905 488 904Q481 904 469 915Q457 926 451 930Q445 933 436 936Q427 939 409 942Q391 945 377 944Q363 944 358 940Q352 937 342 936Q331 935 320 932Q309 929 304 926Q298 924 294 920Q291 915 284 915Q278 915 276 917Q274 919 258 913Q242 907 206 889Q170 871 158 863Q146 855 140 849Q133 843 112 819Q91 795 80 774Q68 752 62 732Q57 711 52 697Q46 683 46 676Q46 669 44 666Q43 662 40 644Q38 627 36 600Q35 574 36 570Q38 565 38 556Q37 547 38 545Q40 543 41 534Q42 524 44 519Q46 514 46 508Q46 502 50 488Q53 473 55 454Q57 435 59 432Q61 428 64 415Q66 402 66 395Q66 388 70 382Q75 375 82 358Q90 340 91 334Q92 329 98 319Q103 309 108 295Q113 281 117 274Q121 268 128 260Q134 252 170 216Q205 180 238 152Q271 123 298 109Q326 95 340 86Q355 76 368 70Q380 63 390 60Q399 57 414 48Q428 40 434 38Q441 36 456 36Z"/></svg><span class="a">anythrift</span><span class="r">Reserve</span></a>' +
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
  window.AT_SITE.rvCard = rvCard;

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
      var open = (!house && list.some(function (i) { return i.rv_preview; })) ? '<a class="rv-card rv-open" href="#partner"><div class="rv-ph"><svg class="rv-seal mini" viewBox="0 0 934 1000" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M898 28Q896 26 887 26Q878 25 867 32Q856 38 836 46Q816 54 774 81Q732 108 723 101Q714 94 696 83Q677 72 638 55Q599 38 568 28Q536 17 518 14Q499 11 466 10Q432 10 424 12Q415 14 393 26Q371 37 354 44Q338 51 322 62Q305 72 278 86Q250 100 236 114Q221 127 202 142Q182 158 144 198Q105 237 96 251Q87 265 64 320Q42 374 40 386Q38 399 35 407Q32 415 30 436Q27 458 25 466Q23 473 23 480Q23 487 18 512Q12 537 11 571Q10 605 11 622Q12 640 16 669Q21 698 29 721Q37 744 38 749Q38 754 50 778Q62 803 69 813Q76 823 103 851Q130 879 156 894Q181 908 202 918Q224 928 246 936Q268 944 274 944Q279 945 307 953Q335 961 353 972Q371 982 392 986Q413 990 430 990Q447 990 474 986Q502 982 520 976Q539 970 554 968Q569 965 574 962Q579 960 600 955Q620 950 632 946Q645 941 662 928Q679 916 696 907Q712 898 722 888Q733 877 753 862Q773 846 781 838Q789 829 797 817Q805 805 827 764Q849 724 856 704Q863 683 864 675Q866 667 886 621Q907 575 914 549Q921 523 922 511Q924 499 924 484Q924 470 922 444Q920 419 918 408Q915 398 912 393Q910 388 908 379Q907 370 896 344Q885 318 875 300Q865 282 860 267Q854 252 844 233Q833 214 820 198Q806 181 804 178Q803 174 789 158Q775 141 766 134Q758 127 767 122Q776 118 790 108Q803 97 810 94Q816 91 821 87Q826 83 860 68Q894 53 896 50Q899 48 899 38Q899 29 898 28ZM339 568Q345 567 346 568Q346 569 342 575Q337 581 336 577Q336 573 334 572Q333 570 339 568ZM344 480Q355 476 354 485Q352 494 340 519Q328 544 327 548Q326 553 326 560Q327 568 323 568Q319 569 317 571Q315 573 312 584Q309 595 308 604Q308 613 304 618Q301 622 300 630Q299 638 297 640Q295 641 294 638Q294 634 292 632Q290 630 276 622Q262 613 248 600Q234 588 227 576Q220 565 218 554Q217 544 221 534Q225 525 233 517Q241 509 246 506Q251 503 268 497Q284 491 288 491Q292 491 306 487Q319 483 326 483Q333 483 344 480ZM403 468Q413 466 414 467Q414 468 409 476Q404 485 398 492Q393 498 388 508Q382 517 378 522Q373 526 369 534Q365 542 357 553Q349 564 348 562Q348 561 362 533Q376 505 378 494Q380 482 386 476Q393 471 403 468ZM556 374Q562 376 552 386Q541 396 529 404Q517 411 502 418Q487 424 480 426Q472 427 486 406Q501 384 508 376Q516 368 534 370Q551 372 556 374ZM460 366Q476 366 465 382Q454 399 444 418Q434 437 431 440Q428 442 412 444Q397 447 396 446Q396 445 404 431Q411 417 416 402Q422 387 424 377Q425 367 428 364Q431 361 438 363Q444 365 460 366ZM306 276Q309 269 315 263Q321 257 338 250Q355 242 364 244Q373 245 382 249Q392 253 400 263Q407 273 410 284Q414 296 412 314Q410 332 408 333Q407 334 386 330Q365 327 352 324Q340 320 331 316Q322 312 316 306Q309 299 306 294Q303 289 303 286Q303 283 306 276ZM456 36Q472 35 502 40Q533 45 538 48Q542 50 568 58Q595 66 620 78Q646 89 677 108Q708 126 689 141Q670 156 650 178Q629 200 607 220Q585 241 565 262Q545 282 524 310Q502 337 498 341Q493 345 466 342Q439 339 437 338Q435 336 436 323Q438 310 436 290Q435 271 432 262Q428 252 423 245Q418 238 413 234Q408 229 395 224Q382 219 360 219Q339 219 333 220Q327 222 316 227Q306 232 299 238Q292 244 286 254Q280 265 279 269Q278 273 278 288Q279 304 286 314Q292 325 298 330Q304 334 319 341Q334 348 352 350Q371 352 377 354Q383 356 390 356Q397 356 400 358Q402 361 388 396Q374 430 372 437Q371 444 368 448Q365 452 336 456Q308 459 290 463Q271 467 259 471Q247 475 232 483Q217 491 211 498Q205 504 200 513Q196 522 194 528Q192 535 192 548Q192 561 195 572Q198 584 204 594Q210 603 220 614Q230 624 248 636Q265 647 277 648Q289 650 282 661Q275 672 272 682Q268 693 261 701Q254 709 252 718Q249 728 246 730Q244 733 241 734Q238 734 230 743Q223 752 222 756Q221 759 222 768Q222 777 224 778Q225 779 235 778Q245 777 257 763Q269 749 282 724Q294 700 299 693Q304 686 308 676Q311 666 314 663Q317 660 322 662Q327 665 330 665Q334 665 343 668Q352 671 400 672Q447 674 476 669Q505 664 508 662Q510 659 515 658Q520 657 522 655Q524 653 524 645Q525 637 524 634Q522 632 520 631Q517 630 509 630Q501 631 500 636Q498 640 496 642Q494 643 486 643Q479 643 462 648Q444 652 416 652Q389 652 366 648Q344 644 338 644Q332 644 329 642Q326 640 332 635Q337 630 362 594Q388 559 390 554Q392 550 401 540Q410 529 416 518Q421 507 425 503Q429 499 442 480Q454 460 458 458Q461 456 465 456Q469 456 490 450Q512 443 520 439Q527 435 530 434Q534 434 552 422Q569 410 574 404Q580 399 584 392Q589 384 589 373Q589 362 588 360Q586 357 580 354Q573 350 552 348Q531 346 538 340Q544 334 559 316Q574 298 606 266Q638 233 648 224Q658 216 674 198Q691 180 712 162Q733 145 746 157Q759 169 784 201Q808 233 814 242Q820 252 834 283Q847 314 858 334Q869 354 874 368Q880 381 882 392Q884 403 888 414Q893 424 895 444Q897 465 897 480Q897 495 894 509Q892 523 886 542Q881 561 862 606Q842 651 833 680Q824 709 809 738Q794 767 788 774Q783 780 780 787Q778 794 770 806Q763 817 750 828Q737 840 726 845Q716 850 702 866Q688 882 672 889Q656 896 647 905Q638 914 627 919Q616 924 604 926Q592 927 586 930Q581 934 544 944Q508 953 496 958Q484 962 476 962Q467 962 462 964Q458 966 437 968Q416 969 404 967Q392 965 414 963Q435 961 457 952Q479 944 486 939Q492 934 494 930Q495 927 495 916Q495 905 488 904Q481 904 469 915Q457 926 451 930Q445 933 436 936Q427 939 409 942Q391 945 377 944Q363 944 358 940Q352 937 342 936Q331 935 320 932Q309 929 304 926Q298 924 294 920Q291 915 284 915Q278 915 276 917Q274 919 258 913Q242 907 206 889Q170 871 158 863Q146 855 140 849Q133 843 112 819Q91 795 80 774Q68 752 62 732Q57 711 52 697Q46 683 46 676Q46 669 44 666Q43 662 40 644Q38 627 36 600Q35 574 36 570Q38 565 38 556Q37 547 38 545Q40 543 41 534Q42 524 44 519Q46 514 46 508Q46 502 50 488Q53 473 55 454Q57 435 59 432Q61 428 64 415Q66 402 66 395Q66 388 70 382Q75 375 82 358Q90 340 91 334Q92 329 98 319Q103 309 108 295Q113 281 117 274Q121 268 128 260Q134 252 170 216Q205 180 238 152Q271 123 298 109Q326 95 340 86Q355 76 368 70Q380 63 390 60Q399 57 414 48Q428 40 434 38Q441 36 456 36Z"/></svg><span>Your piece here</span><small>Reserved for a founding boutique</small></div><span class="rv-plinth" aria-hidden="true"></span></a>' : "";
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
        '<p class="fine">Fully insured shipping with adult signature, sent within 2–4 business days. Shipping and sales tax are added at checkout.</p>' +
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
                  ? '<p class="fine">Ships fully insured with adult signature within 2–4 business days. Final sale unless it isn\'t as described, then you get a full refund.</p>'
                  : '<p class="fine">Ships within 7–9 days from Westchester, NY. The moment you order, the shop is told to set it aside for you. In the rare case it already sold in the store, you get a full refund.</p>') +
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
          "<li><strong>Insured, signed for,</strong> ships in 2–4 business days.</li>" +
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

  // sold.html: the page a shop's cashier opens by scanning the QR on an anythrift tag.
  var scan = $("#sold-scan");
  if (scan) {
    var qs = new URLSearchParams(location.search), sid = (qs.get("i") || "").toUpperCase(), code = (qs.get("c") || "").toUpperCase();
    var sit = D.items.filter(function (i) { return i.id.toUpperCase() === sid; })[0];
    var feed = D.sold_feed || {};
    var shop = sit && (D.stores || []).filter(function (s) { return s.name === sit.store; })[0];
    var pinKey = shop ? "at_pin_" + shop.id : "", pin = "";
    try { pin = localStorage.getItem(pinKey) || ""; } catch (e) {}
    var send = function (value) {
      var body = new URLSearchParams();
      body.append(feed.e_item, sit.id); body.append(feed.e_code, value + "|" + pin);
      return fetch(feed.form, { method: "POST", mode: "no-cors", body: body });
    };
    var head = function () {
      return (sit.photos && sit.photos[0] ? '<img class="scan-photo" src="' + esc(sit.photos[0]) + '" alt="">' : "") +
        '<p class="cat">' + esc(sit.id) + " · " + esc(sit.store) + "</p><h1>" + esc(sit.title) + "</h1>";
    };
    var done = function (msg) {
      scan.innerHTML = head() + '<p class="scan-ok">' + msg + "</p>" +
        '<p class="fine">Scanned by mistake? <button type="button" class="linkish" id="scan-undo">Undo</button></p>';
      $("#scan-undo").addEventListener("click", function () {
        this.disabled = true;
        send("UNDO:" + code).then(function () { sit.status = ""; ask(); }, function () { scan.insertAdjacentHTML("beforeend", '<p class="fine">Couldn\'t reach the internet. Try again in a moment.</p>'); });
      });
    };
    var askPin = function (wrong) {
      scan.innerHTML = head() +
        '<p class="lede">Shop staff: enter your shop\'s 4-digit anythrift PIN. This phone will remember it, so you only do this once.</p>' +
        '<form id="pin-form" class="pin-form"><label for="pin-in">Shop PIN</label>' +
        '<input id="pin-in" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}" required>' +
        '<button class="btn primary" type="submit">Continue</button></form>' +
        (wrong ? '<p class="fine scan-err">That PIN isn\'t right for ' + esc(sit.store) + ".</p>" : "") +
        '<p class="fine">Shopping? This tag is for the cashier. <a href="' + page("item-" + esc(sit.id) + ".html") + '">See this item online</a>.</p>';
      $("#pin-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var v = $("#pin-in").value.trim();
        window.AT_SOLD.pinHash(shop.id, v).then(function (h) {
          if (h !== shop.pin_hash) return askPin(true);
          pin = v; try { localStorage.setItem(pinKey, v); } catch (err) {}
          if (sit.status === "sold") done("This item is already marked sold on anythrift."); else ask();
        });
      });
    };
    var ask = function () {
      scan.innerHTML = head() +
        '<p class="lede">For shop staff at checkout: tap below when this item is sold, so it comes off anythrift right away.</p>' +
        '<button type="button" class="btn primary scan-btn" id="scan-sold">Mark as sold</button>' +
        '<p class="fine">Shopping? This tag is for the cashier. <a href="' + page("item-" + esc(sit.id) + ".html") + '">See this item online</a>.</p>';
      $("#scan-sold").addEventListener("click", function () {
        var b = this; b.disabled = true; b.textContent = "Marking…";
        send(code).then(function () { sit.status = "sold"; done("Done. It's marked sold and comes off anythrift within a minute. Thank you!"); },
          function () { b.disabled = false; b.textContent = "Mark as sold"; scan.insertAdjacentHTML("beforeend", '<p class="fine">Couldn\'t reach the internet. Check the connection and tap again.</p>'); });
      });
    };
    document.title = "Mark sold · anythrift";
    if (!sit || !code || !feed.form) {
      scan.innerHTML = "<h1>Tag not recognized</h1><p>This QR code doesn't match an anythrift item. Please text or email anythrift so we can take it down by hand.</p>";
    } else {
      window.AT_SOLD.hash(code).then(function (h) {
        if (h !== sit.sold_hash) { scan.innerHTML = "<h1>Tag not recognized</h1><p>This tag's code doesn't match item " + esc(sit.id) + ". Please let anythrift know.</p>"; return; }
        var go = function () { if (sit.status === "sold") done("This item is already marked sold on anythrift."); else ask(); };
        if (!shop || !shop.pin_hash) { scan.innerHTML = "<h1>Shop not set up</h1><p>Please let anythrift know.</p>"; return; }
        if (!pin) return askPin(false);
        window.AT_SOLD.pinHash(shop.id, pin).then(function (ph) {
          if (ph !== shop.pin_hash) { try { localStorage.removeItem(pinKey); } catch (e) {} pin = ""; askPin(false); } else go();
        });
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
      "<p>Your card is held, not charged yet. The shop sets your item aside; once it's confirmed we charge your card and ship within 7–9 days. " +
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
  // Returns a promise of {itemId: true} for items whose latest valid scan is "sold" (an "UNDO:" scan reverses it).
  function load(D) {
    var feed = D && D.sold_feed;
    if (!feed || !feed.csv || !window.fetch || !window.crypto || !crypto.subtle) return Promise.resolve({});
    var byId = {}, shopOf = {};
    (D.stores || []).forEach(function (s) { shopOf[s.name] = s; });
    (D.items || []).forEach(function (i) { if (i.sold_hash) byId[i.id.toUpperCase()] = i; });
    return fetch(feed.csv + "&_=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (t) {
      var rows = parseCsv(t).slice(1);
      return Promise.all(rows.map(function (r) {
        var id = String(r[1] || "").trim().toUpperCase(), code = String(r[2] || "").trim().toUpperCase(), undo = code.indexOf("UNDO:") === 0;
        if (undo) code = code.slice(5);
        var parts = code.split("|"), it = byId[id], shop = it && shopOf[it.store];
        if (!it || !shop || !shop.pin_hash || parts.length !== 2) return null;
        return Promise.all([hash(parts[0]), pinHash(shop.id, parts[1])]).then(function (h) {
          return h[0] === it.sold_hash && h[1] === shop.pin_hash ? { id: it.id, sold: !undo } : null;
        });
      }));
    }).then(function (res) {
      var out = {};
      res.forEach(function (x) { if (x) { if (x.sold) out[x.id] = true; else delete out[x.id]; } });
      return out;
    });
  }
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
  return { hash: hash, pinHash: pinHash, load: load, loadOrders: loadOrders, parseCsv: parseCsv };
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
