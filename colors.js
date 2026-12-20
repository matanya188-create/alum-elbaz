/* עמוד מניפת הגוונים: מניפה תלת-ממדית של גווני קליל, לפי חמשת "בתי הצבע" של המניפה. המנוע (ae3d.min.js) נטען רק כאן.
   גם בלי תלת-ממד העמוד עובד: רשימת הגוונים שמתחת למניפה היא כפתורים רגילים, והיא גם הדרך לבחור גוון במקלדת.
   הערכים מהכתובת (h, c) נבדקים מול רשימה סגורה, כך שקישור זר לא יכול להכניס לדף טקסט משלו. */
(function () {
  "use strict";
  var d = document, $ = function (id) { return d.getElementById(id); }, cv = $("fan-cv");
  if (!cv) return;
  /* בתי הצבע כפי שקליל מחלקת את המניפה (klil.co.il/גוונים), לפי קוד הגוון */
  var HOUSES = [
    ["neutral", ["K001", "11F", "12F", "73F", "21F", "15I", "17I", "16F", "16I", "14F"]],
    ["present", ["95F", "66I", "45F", "47I", "40I", "40F", "38I", "38F", "34F", "34I", "31F", "49F", "43F"]],
    ["smart", ["59I", "65F", "55I", "42I", "57I", "53I", "52F", "51I"]],
    ["forest", ["68F", "67I", "33I", "63I", "61F", "19I"]],
    ["free", ["75I", "36I", "74I", "37F", "35I", "76I", "39I", "77I", "79F"]]
  ];
  /* שמות הגוונים באנגלית (כפי שקליל מפרסמת, בתיקון שגיאות כתיב) ובצרפתית */
  var NAMES = {
    "K001": ["Matte White", "Blanc mat"], "11F": ["Clouds", "Nuages"], "12F": ["Latte White", "Blanc latte"], "73F": ["Vanilla Flower", "Fleur de vanille"], "21F": ["Limestone White", "Blanc calcaire"],
    "15I": ["Mineral Clay", "Argile minérale"], "17I": ["Oat", "Avoine"], "16F": ["Coffee Cream", "Crème café"], "16I": ["Soy Milk", "Lait de soja"], "14F": ["Cream Butter", "Beurre crème"],
    "95F": ["Matte Black", "Noir mat"], "66I": ["Rough Inox", "Inox brut"], "45F": ["Rouge Black", "Noir rougeoyant"], "47I": ["Starglow", "Lueur d'étoiles"], "40I": ["Rough Graphite", "Graphite brut"],
    "40F": ["Urban Metal", "Métal urbain"], "38I": ["Industrial Touch", "Touche industrielle"], "38F": ["Deep Space", "Espace profond"], "34F": ["Glimmer Rock", "Roche scintillante"], "34I": ["Smoky Quartz", "Quartz fumé"],
    "31F": ["Meteorite Haze", "Brume de météorite"], "49F": ["Anodized Alloy", "Alliage anodisé"], "43F": ["Forest Night", "Nuit en forêt"],
    "59I": ["Midnight Blue", "Bleu minuit"], "65F": ["Midnight Lullaby", "Berceuse de minuit"], "55I": ["Nordic Blue", "Bleu nordique"], "42I": ["Majestic Blue", "Bleu majestueux"], "57I": ["Misty Night", "Nuit brumeuse"],
    "53I": ["Dreamy Dusk", "Crépuscule rêveur"], "52F": ["Light Blue", "Bleu clair"], "51I": ["Ice Cube", "Glaçon"],
    "68F": ["Emerald Forest", "Forêt d'émeraude"], "67I": ["Urban Moss", "Mousse urbaine"], "33I": ["Vege Gray", "Gris végétal"], "63I": ["Olive Harvest", "Récolte d'olives"], "61F": ["Sparkling Lime", "Citron vert pétillant"], "19I": ["Easy Green", "Vert doux"],
    "75I": ["Walnut Brown", "Brun noyer"], "36I": ["Basalt Brown", "Brun basalte"], "74I": ["Rusty Steel", "Acier rouillé"], "37F": ["Pebble Gray", "Gris galet"], "35I": ["Greige", "Greige"],
    "76I": ["Cinnamon Sugar", "Sucre cannelle"], "39I": ["Mocha Luster", "Lustre moka"], "77I": ["Desert Dune", "Dune du désert"], "79F": ["Autumn Dusk", "Crépuscule d'automne"]
  };
  /* לכל בית צבע שולחן בגוון שהגוונים שלו בולטים עליו: כהה לבהירים, חום חם לאפורים ולכחולים, אפור-כחלחל לחומים */
  var DESKS = { neutral: "dark", present: "camel", smart: "camel", forest: "cognac", free: "slate" };
  var S = { h: "present", c: "" }, F = null, K = {}, txt = function (id) { var e = $(id); return e ? e.textContent : ""; };
  var lang = function () { return d.documentElement.lang || "he"; };
  function nameOf(c) { var l = lang(), n = NAMES[c.code]; return l === "he" || !n ? (l === "he" ? c.name : c.code) : n[l === "fr" ? 1 : 0]; }
  function houseOf(code) { for (var i = 0; i < HOUSES.length; i++) if (HOUSES[i][1].indexOf(code) >= 0) return HOUSES[i][0]; return ""; }
  function list(h) { var a = []; HOUSES.forEach(function (x) { if (x[0] === h) x[1].forEach(function (code) { if (K[code]) a.push(K[code]); }); }); return a; }
  function houseName(h) { var b = d.querySelector('#fan-h [data-v="' + h + '"] .hn'); return b ? b.textContent : ""; }
  function fromUrl() { try { var q = new URLSearchParams(location.search), h = q.get("h"), c = q.get("c");
    if (c && K[c]) { S.c = c; S.h = houseOf(c); } else if (h && list(h).length) S.h = h; } catch (e) {} }

  /* ---- רשימת הגוונים של הבית המוצג (כפתורים רגילים) ---- */
  function grid() {
    var box = $("fan-list"); while (box.firstChild) box.removeChild(box.firstChild);
    list(S.h).forEach(function (c) {
      var b = d.createElement("button"), sw = d.createElement("span"), t = d.createElement("span"), k = d.createElement("bdi");
      b.type = "button"; b.className = "fsw"; b.setAttribute("data-v", c.code); b.setAttribute("aria-pressed", String(S.c === c.code));
      sw.className = "fsw-c"; sw.style.backgroundColor = c.hex; t.className = "fsw-n"; t.textContent = nameOf(c); k.className = "fsw-k"; k.textContent = c.code;
      b.appendChild(sw); b.appendChild(t); b.appendChild(k); box.appendChild(b);
    });
  }
  /* ---- הלוח של הגוון שנבחר, הקישורים והכתובת ---- */
  function paint() {
    var c = K[S.c] || null, NL = String.fromCharCode(10), l = lang();
    Array.prototype.forEach.call(d.querySelectorAll("#fan-h .chip"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.h)); });
    Array.prototype.forEach.call(d.querySelectorAll("#fan-list .fsw"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.c)); });
    $("fan-info").hidden = !c; $("fan-tip").hidden = !!c; $("fan-back").hidden = !c;
    $("fan-ht").textContent = houseName(S.h);
    if (c) {
      $("fan-name").textContent = nameOf(c); $("fan-code").textContent = c.code; $("fan-chip").style.backgroundColor = c.hex;
      $("fan-fin").textContent = c.code === "K001" ? txt("fan-t-mat") : txt(/I$/.test(c.code) ? "fan-t-iron" : "fan-t-fine");
      $("fan-sim").setAttribute("href", "sim.html?c=" + encodeURIComponent(c.code) + (l !== "he" ? "&lang=" + l : ""));
      var label = (l === "he" ? c.name + " (" + c.code + ")" : nameOf(c) + " (" + c.code + ")");
      $("fan-wa").setAttribute("href", "https://wa.me/972543547192?text=" + encodeURIComponent(txt("fan-t-msg") + NL + label + NL + "https://alum-elbaz.co.il/colors.html?c=" + c.code));
    }
    try { history.replaceState(null, "", location.pathname + "?" + (c ? "c=" + c.code : "h=" + S.h) + (l !== "he" ? "&lang=" + l : "")); } catch (e) {}
  }
  function deck() { if (!F) return; F.setDesk("assets/desk/" + DESKS[S.h] + ".webp"); F.setColors(list(S.h).map(function (c) { return { code: c.code, hex: c.hex, rough: c.rough, name: nameOf(c) }; }), { title: houseName(S.h), sub: txt("fan-t-cover"), hex: "#c2c5c7", rough: 0.78 }); if (S.c) F.select(list(S.h).map(function (c) { return c.code; }).indexOf(S.c), true); }
  function pick(code, fromFan) {
    S.c = code && K[code] ? code : ""; if (S.c && houseOf(S.c) !== S.h) { S.h = houseOf(S.c); grid(); deck(); }
    if (F && !fromFan) { if (S.c) F.select(list(S.h).map(function (c) { return c.code; }).indexOf(S.c), true); else F.close(true); }
    paint();
    if (S.c && !fromFan && cv.scrollIntoView && cv.getBoundingClientRect().top < 0) cv.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  function house(h) { if (!list(h).length || h === S.h) return; S.h = h; S.c = ""; grid(); deck(); paint(); }

  $("fan-h").addEventListener("click", function (e) { var b = e.target.closest("button[data-v]"); if (b) house(b.getAttribute("data-v")); });
  $("fan-list").addEventListener("click", function (e) { var b = e.target.closest("button[data-v]"); if (b) pick(b.getAttribute("data-v") === S.c ? "" : b.getAttribute("data-v")); });
  $("fan-back").addEventListener("click", function () { pick(""); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && S.c) pick(""); });
  /* החלפת שפה: השמות, ההדפסה על הפסים והודעת הוואטסאפ נבנים מחדש */
  if (window.MutationObserver) new MutationObserver(function () { if (!K.K001) return; grid(); deck(); paint(); }).observe(d.documentElement, { attributes: true, attributeFilter: ["lang"] });

  function no3d() { $("fan-load").hidden = true; $("fan-no").hidden = false; cv.hidden = true; $("fan-hint").hidden = true; if (F) { try { F.dispose(); } catch (e) {} F = null; } }
  function gl() { try { return !!(window.WebGL2RenderingContext && d.createElement("canvas").getContext("webgl2")); } catch (e) { return false; } }
  var s = d.createElement("script"); s.src = cv.getAttribute("data-engine");
  s.onerror = function () { no3d(); $("fan-load").hidden = true; };
  s.onload = function () {
    (AE3D.KLIL || []).forEach(function (c) { K[c.code] = c; });
    fromUrl(); grid(); paint(); window.__fanReady = true;
    if (!gl()) { no3d(); return; }
    /* הגופן של האתר נטען לפני שמדפיסים על הפסים, אחרת ההדפסה יוצאת בגופן ברירת המחדל */
    var go = function () { try {
      F = AE3D.mountFan(cv, { background: "#2b1f19", onLost: no3d,
        onSelect: function (i) { var L = list(S.h); pick(i >= 0 && L[i] ? L[i].code : "", true); } });
      deck(); $("fan-load").hidden = true; window.__fan = F;
    } catch (e) { no3d(); } };
    if (d.fonts && d.fonts.load) Promise.all([d.fonts.load('700 40px "Plex Heb"'), d.fonts.load('500 20px "Plex Heb"')]).then(go, go); else go();
  };
  d.head.appendChild(s);
})();
