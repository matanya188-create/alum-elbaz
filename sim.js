/* עמוד ההדמיה: מעצב תלת-ממדי של חלון, ויטרינה או דלת. המנוע (ae3d.min.js) נטען רק כאן, ורק אם המכשיר מציג תלת-ממד.
   כל הערכים מהכתובת עוברים רשימה סגורה או טווח מספרים, כך שקישור זר לא יכול להכניס לדף טקסט משלו. */
(function () {
  "use strict";
  var d = document, $ = function (id) { return d.getElementById(id); }, cv = $("sim-cv");
  if (!cv) return;
  var each = function (sel, fn) { Array.prototype.forEach.call(d.querySelectorAll(sel), fn); };
  /* מוצרים: n = מספרי הכנפיים האפשריים (0 = קבוע), w/h = [מינימום, מקסימום, ברירת מחדל] בס"מ */
  var P = {
    ws:   { kind: "window", op: "slide", family: "standard", s: ["7000", "9000", "1700", "7300"], n: [2, 3, 4], dn: 2, w: [80, 400, 160], h: [60, 220, 120], dir: 1, box: 1 },
    wh:   { kind: "window", op: "hinge", family: "standard", s: ["4500", "5500", "5600"], tilt: 1, n: [0, 1, 2], dn: 1, w: [50, 220, 90], h: [50, 220, 120], box: 1 },
    be:   { kind: "window", op: "hinge", family: "belgian", s: ["4300", "4100"], n: [0, 1, 2], dn: 2, w: [60, 240, 140], h: [60, 240, 150], grid: 1, box: 1 },
    vit:  { kind: "vitrina", op: "slide", family: "standard", s: ["9000", "9200", "9400", "2200", "7300"], n: [2, 3, 4], dn: 4, w: [160, 600, 400], h: [200, 250, 240], dir: 1, box: 1 },
    door: { kind: "door", op: "hinge", family: "standard", s: ["4500", "5500", "4300"], n: [1, 2], dn: 1, w: [80, 220, 95], h: [200, 250, 215], box: 1 }
  };
  var DIRS = ["center", "toright", "toleft"], GLASS = ["clear", "frost", "tint"];
  var S = { p: "vit", n: 4, w: 400, h: 240, c: "95F", d: "center", g: "clear", b: 0, o: "electric", os: "right", s: "9000", hd: "", hf: "black" }, V = null, open = false, mode = "turn", night = false, shut = false;
  var clampN = function (v, r) { v = Math.round(parseFloat(v)); return isFinite(v) ? Math.max(r[0], Math.min(r[1], v)) : r[2]; };

  /* הידיות שמתאימות לכל סדרה, לפי קטלוגי קליל. אותה טבלה כמו במנוע (handleOptions); הראשונה היא ברירת המחדל */
  function hopts(pr, ser) {
    var belg = ["4300", "4100", "4350", "7300"].indexOf(ser) >= 0;
    if (pr.op === "hinge") return belg ? ["dror", "q10", "laser", "astra"] : ser === "5600" ? ["q10", "laser", "bauhaus", "astra"] : ["q10", "laser", "astra", "bauhaus", "qmini"];
    if (pr.kind === "vitrina" || ser === "2200") return ["xl-bauhaus", "xl-laser", "xl-qmini", "recess"];
    return ["recess", "pull"];
  }
  /* גוון ברירת המחדל של הידית: שחור על פרופיל כהה, כרום על בהיר, פליז עתיק לידית הבלגית */
  var FINS = ["black", "chrome", "natural", "brass", "white"];
  function fix() {   /* מיישר את המצב לכללי המוצר שנבחר */
    var pr = P[S.p]; if (!pr) { S.p = "vit"; pr = P.vit; }
    if (pr.n.indexOf(S.n) < 0) S.n = pr.dn;
    if (pr.s.indexOf(S.s) < 0) S.s = pr.s[0];
    S.w = clampN(S.w, pr.w); S.h = clampN(S.h, pr.h);
    if (DIRS.indexOf(S.d) < 0) S.d = "center";
    if (S.d === "center" && S.n < 4) S.d = "toleft";
    if (GLASS.indexOf(S.g) < 0) S.g = "clear";
    if (hopts(pr, S.s).indexOf(S.hd) < 0) S.hd = hopts(pr, S.s)[0];
    if (FINS.indexOf(S.hf) < 0) S.hf = "black";
    S.b = pr.box && S.b ? 1 : 0;
    if (S.o !== "rope") S.o = "electric";
    if (S.os !== "left") S.os = "right";
    if (!/^[A-Z0-9]{2,5}$/.test(S.c)) S.c = "95F";
  }
  function fromUrl() {
    var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    if (P[q.get("p")]) { S.p = q.get("p"); var pr = P[S.p]; S.n = pr.dn; S.w = pr.w[2]; S.h = pr.h[2]; S.s = pr.s[0]; }
    if (q.has("s")) S.s = String(q.get("s"));
    if (q.has("n")) S.n = parseInt(q.get("n"), 10);
    if (q.has("w")) S.w = q.get("w");
    if (q.has("h")) S.h = q.get("h");
    if (q.has("c")) S.c = String(q.get("c")).toUpperCase();
    if (q.has("d")) S.d = q.get("d");
    if (q.has("g")) S.g = q.get("g");
    if (q.has("hd")) S.hd = q.get("hd");
    if (q.has("hf")) S.hf = q.get("hf");
    S.b = q.get("b") === "1" ? 1 : 0;
    if (q.has("o")) S.o = q.get("o");
    if (q.has("os")) S.os = q.get("os");
  }
  function query() {
    var pr = P[S.p], a = ["p=" + S.p, "s=" + S.s, "n=" + S.n, "w=" + S.w, "h=" + S.h, "c=" + S.c];
    if (pr.dir && S.n >= 2) a.push("d=" + S.d);
    if (S.g !== "clear") a.push("g=" + S.g);
    if (S.n > 0 && S.hd !== hopts(pr, S.s)[0]) a.push("hd=" + S.hd);
    if (S.n > 0 && S.hf !== "black") a.push("hf=" + S.hf);
    if (S.b) a.push("b=1");
    if (S.b && S.o === "rope") a.push("o=rope");
    if (S.b && S.os === "left") a.push("os=left");
    return a.join("&");
  }
  function spec() {
    var pr = P[S.p], o = { kind: pr.kind, op: pr.op, family: pr.family, series: S.s, tilt: !!pr.tilt, wings: S.n, w: S.w, h: S.h, color: S.c, glass: S.g, box: !!S.b, shutterOp: S.o, shutterSide: S.os, openDir: S.d, handle: S.hd, handleFinish: S.hf, handleOn: true, handleHex: pr.family === "belgian" ? "#2a2b2e" : "#c6c9cd" };
    if (pr.grid) { o.hLines = [{ f: 1 / 3, w: -1 }, { f: 2 / 3, w: -1 }]; o.vLines = S.n === 2 ? [0.25, 0.75] : S.n === 1 ? [0.5] : [1 / 3, 2 / 3]; }
    return o;
  }
  var msg = "";   /* הודעת הצעת המחיר, נבנית ב-link() */
  var txt = function (id) { var e = $(id); return e ? e.textContent : ""; };
  function colorOf(code) { var L = (window.AE3D && AE3D.KLIL) || []; for (var i = 0; i < L.length; i++) if (L[i].code === code) return L[i]; return null; }
  function colorLabel(c) { return d.documentElement.lang === "he" ? c.name + " · " + c.code : "Klil " + c.code; }

  /* ---- ציור הפקדים לפי המצב ---- */
  function paint() {
    var pr = P[S.p];
    each("#sim-p .chip", function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.p)); });
    each("#sim-s .chip", function (b) { var v = b.getAttribute("data-v"); b.hidden = pr.s.indexOf(v) < 0; b.setAttribute("aria-pressed", String(v === S.s)); });
    each("#sim-n .chip", function (b) { var v = +b.getAttribute("data-v"); b.hidden = pr.n.indexOf(v) < 0; b.setAttribute("aria-pressed", String(v === S.n)); });
    var showDir = !!pr.dir && S.n >= 2; $("sim-fd").hidden = !showDir;
    each("#sim-d .chip", function (b) { var v = b.getAttribute("data-v"); b.hidden = v === "center" && S.n < 4; b.setAttribute("aria-pressed", String(v === S.d)); });
    $("sim-fb").hidden = !pr.box;
    each("#sim-b .chip", function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-v") === S.b)); });
    $("sim-fo").hidden = !S.b; $("sim-fos").hidden = !S.b;
    each("#sim-os .chip", function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.os)); });
    each("#sim-o .chip", function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.o)); });
    each("#sim-g .chip", function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.g)); });
    var ho = hopts(pr, S.s); $("sim-fh").hidden = S.n === 0;
    $("sim-fhf").hidden = S.n === 0; each("#sim-hf .chip", function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.hf)); });
    each("#sim-hd .chip", function (b) { var v = b.getAttribute("data-v"); b.hidden = ho.indexOf(v) < 0; b.setAttribute("aria-pressed", String(v === S.hd)); });
    [["w", pr.w], ["h", pr.h]].forEach(function (x) { var r = $("sim-" + x[0]); r.min = x[1][0]; r.max = x[1][1]; r.value = S[x[0]]; $("sim-" + x[0] + "o").textContent = S[x[0]]; });
    each("#sim-c .sw", function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.c)); });
    var c = colorOf(S.c); $("sim-cn").textContent = c ? colorLabel(c) : "";
    link();
  }
  /* קישור הוואטסאפ: תיאור ההדמיה + קישור שמשחזר אותה. גם הכתובת בדפדפן מתעדכנת, כדי שאפשר יהיה להעתיק אותה. */
  function handleName() { var t = ""; each('#sim-hd .chip[aria-pressed="true"]', function (b) { t = b.textContent; }); each('#sim-hf .chip[aria-pressed="true"]', function (b) { t += ", " + b.textContent; }); return t; }
  function link() {
    var q = query(), lang = d.documentElement.lang, NL = String.fromCharCode(10), c = colorOf(S.c);
    var prod = ""; each('#sim-p .chip[aria-pressed="true"]', function (b) { prod = b.textContent; });
    var wings = S.n === 0 ? txt("sim-t-fixed") : S.n + " " + txt("sim-t-wings");
    msg = txt("sim-t-msg") + NL + prod + ", " + txt("sim-t-ser") + " " + S.s + ", " + wings + ", " + S.w + "×" + S.h + " " + txt("sim-t-cm")
      + (S.b ? NL + txt(S.o === "rope" ? "sim-t-shr" : "sim-t-she") + ", " + txt(S.os === "left" ? "sim-t-osl" : "sim-t-osr") : "")
      + (S.n > 0 ? NL + txt("sim-t-handle") + (lang === "fr" ? String.fromCharCode(160) : "") + ": " + handleName() : "")
      + NL + txt("sim-t-color") + (lang === "fr" ? String.fromCharCode(160) : "") + ": " + (c ? colorLabel(c) : S.c)
      + NL + "https://alum-elbaz.co.il/sim.html?" + q;
    ["sim-wa", "sim-direct-a"].forEach(function (id) { $(id).setAttribute("href", "https://wa.me/972543547192?text=" + encodeURIComponent(msg)); });
    try { history.replaceState(null, "", location.pathname + "?" + q + (lang !== "he" ? "&lang=" + lang : "")); } catch (e) {}
  }
  function bar() {
    if (!V) return; var I = V.info();
    if (!I.movable) open = false;
    if (mode === "tilt" && !I.canTilt) { mode = "turn"; open = false; }
    $("sim-open").hidden = !I.movable; $("sim-tilt").hidden = !I.canTilt;
    $("sim-open").setAttribute("aria-pressed", String(open && mode === "turn"));
    $("sim-tilt").setAttribute("aria-pressed", String(open && mode === "tilt"));
    $("sim-night").setAttribute("aria-pressed", String(night));
    if (!I.shutter) shut = false;
    $("sim-shut").hidden = !I.shutter; $("sim-shut").setAttribute("aria-pressed", String(shut));
  }
  function apply() { fix(); paint(); if (V) { V.update(spec()); V.setOpen(open ? 1 : 0, mode); bar(); V.setShutter(shut ? 1 : 0); } }

  /* ---- אירועים ---- */
  function group(id, key, num) { $(id).addEventListener("click", function (e) { var b = e.target.closest("button[data-v]"); if (!b) return; var v = b.getAttribute("data-v"); S[key] = num ? +v : v;
    if (key === "p") { var pr = P[S.p]; S.n = pr.dn; S.w = pr.w[2]; S.h = pr.h[2]; S.s = pr.s[0]; open = false; }
    if (key === "n" && S.p === "door") S.w = S.n === 2 ? 180 : 95;
    apply(); }); }
  group("sim-p", "p"); group("sim-s", "s"); group("sim-n", "n", 1); group("sim-d", "d"); group("sim-b", "b", 1); group("sim-g", "g"); group("sim-hd", "hd"); group("sim-hf", "hf"); group("sim-o", "o"); group("sim-os", "os"); group("sim-c", "c");
  ["w", "h"].forEach(function (k) { $("sim-" + k).addEventListener("input", function () { S[k] = this.value; apply(); }); });
  function toggle(m) { if (!V) return; if (open && mode === m) open = false; else { open = true; mode = m; } V.setOpen(open ? 1 : 0, mode); bar(); }
  $("sim-open").addEventListener("click", function () { toggle("turn"); });
  $("sim-tilt").addEventListener("click", function () { toggle("tilt"); });
  $("sim-shut").addEventListener("click", function () { if (!V) return; shut = !shut; V.setShutter(shut ? 1 : 0); bar(); });
  $("sim-night").addEventListener("click", function () { if (!V) return; night = !night; bar(); var b = this; b.setAttribute("aria-busy", "true"); V.setTime(night ? "evening" : "day").then(function () { b.removeAttribute("aria-busy"); }); });
  each("#sim-bar [data-view]", function (b) { b.addEventListener("click", function () { if (V) V.view(b.getAttribute("data-view")); }); });
  /* החלפת שפה: שמות הצבעים והודעת הוואטסאפ נבנים מחדש */
  if (window.MutationObserver) new MutationObserver(function () { swatches(); paint(); }).observe(d.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* ---- "שלחו לי הצעת מחיר": התמונה של ההדמיה יחד עם המפרט. התמונה נוצרת במכשיר של הלקוח ולא נשלחת לשום שרת ----
     בטלפון: חלון השיתוף של המכשיר, עם התמונה וההודעה. אי אפשר לבחור שם מראש איש קשר, ולכן אחריו מוצג קישור לצ'אט ישיר.
     במחשב: התמונה מועתקת ללוח ונפתח וואטסאפ ווב בצ'אט שלנו עם ההודעה (לקישור של וואטסאפ אי אפשר לצרף קובץ).
     אין תלת-ממד או אין תמיכה בדפדפן: הכפתור נשאר קישור וואטסאפ רגיל עם המפרט. */
  var logo = new Image(), send = $("sim-wa"), paste = $("sim-paste"), direct = $("sim-direct"), busy = false; logo.src = "assets/logo-full.png";
  function touch() { return !!(window.matchMedia && matchMedia("(pointer: coarse)").matches); }
  function canCopy() { return !touch() && !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write); }
  function canShare() { try { return touch() && !!navigator.canShare && navigator.canShare({ files: [new File(["x"], "a.jpg", { type: "image/jpeg" })], text: "x" }); } catch (e) { return false; } }
  function lines() {
    var c = colorOf(S.c), nb = d.documentElement.lang === "fr" ? String.fromCharCode(160) : "", prod = ""; each('#sim-p .chip[aria-pressed="true"]', function (b) { prod = b.textContent; });
    return [prod + ", " + S.w + "×" + S.h + " " + txt("sim-t-cm"),
      txt("sim-t-ser") + " " + S.s + ", " + (S.n === 0 ? txt("sim-t-fixed") : S.n + " " + txt("sim-t-wings")),
      txt("sim-t-color") + nb + ": " + (c ? colorLabel(c) : S.c)];
  }
  function picture(type) {
    V.snapshot();   /* מצייר עכשיו, כדי שאפשר יהיה להעתיק את הקנבס באותו רגע */
    var W = 1200, ih = Math.round(Math.max(0.62, Math.min(1.1, cv.height / cv.width)) * W), F = 250, c = d.createElement("canvas"), x = c.getContext("2d"), rtl = d.documentElement.dir === "rtl", pad = 48, L = lines(), fam = getComputedStyle(d.body).fontFamily;
    c.width = W; c.height = ih + F;
    var k = Math.max(W / cv.width, ih / cv.height), w = cv.width * k, h = cv.height * k;
    x.fillStyle = "#111315"; x.fillRect(0, 0, W, c.height);
    x.save(); x.beginPath(); x.rect(0, 0, W, ih); x.clip(); x.drawImage(cv, (W - w) / 2, (ih - h) / 2, w, h); x.restore();
    var lh = 150, lw = logo.naturalWidth ? lh * logo.naturalWidth / logo.naturalHeight : 0;
    if (lw) x.drawImage(logo, rtl ? pad : W - pad - lw, ih + (F - lh) / 2, lw, lh);
    x.direction = rtl ? "rtl" : "ltr"; x.textAlign = rtl ? "right" : "left"; x.textBaseline = "alphabetic";
    var tx = rtl ? W - pad : pad, max = W - pad * 3 - lw;
    var put = function (t, y, size, weight, col) { do { x.font = weight + " " + size + "px " + fam; size -= 2; } while (x.measureText(t).width > max && size > 18); x.fillStyle = col; x.fillText(t, tx, y); };
    put(L[0], ih + 72, 42, 700, "#ffffff"); put(L[1], ih + 120, 32, 400, "#d5d8dc"); put(L[2], ih + 164, 32, 400, "#d5d8dc");
    x.direction = "ltr"; put("alum-elbaz.co.il/sim.html", ih + 212, 28, 400, "#a9afb6");
    var uw = x.measureText("alum-elbaz.co.il/sim.html").width + 28; max -= uw; tx += rtl ? -uw : uw; x.direction = rtl ? "rtl" : "ltr"; put(txt("sim-t-illus"), ih + 212, 28, 400, "#a9afb6");
    return new Promise(function (res, rej) { c.toBlob(function (b) { if (b) res(b); else rej(new Error("blob")); }, type, 0.9); });
  }
  send.addEventListener("click", function (e) {
    if (busy) { e.preventDefault(); return; }
    if (!V || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var share = canShare(); if (!share && !canCopy()) return;
    e.preventDefault(); busy = true; send.setAttribute("aria-busy", "true");
    var text = msg, plain = send.href, job;
    if (share) job = picture("image/jpeg").then(function (b) {
      return navigator.share({ files: [new File([b], "alum-elbaz-" + S.p + "-" + S.c + ".jpg", { type: "image/jpeg" })], text: text });
    }).catch(function (x) { if (!x || x.name !== "AbortError") location.href = plain; })   /* ביטול של הלקוח אינו תקלה */
      .then(function () { direct.hidden = false; });
    else job = new Promise(function (res) { res(navigator.clipboard.write([new ClipboardItem({ "image/png": picture("image/png") })])); })
      .then(function () { paste.hidden = false; }, function () { paste.hidden = true; })   /* בלי העתקה: וואטסאפ נפתח עם המפרט בלבד */
      .then(function () {
        var url = "https://web.whatsapp.com/send?phone=972543547192&text=" + encodeURIComponent(text), w = window.open(url, "_blank");
        if (w) { try { w.opener = null; } catch (x) {} } else location.href = url;
      });
    var done = function () { busy = false; send.removeAttribute("aria-busy"); }; job.then(done, done);
  });

  function swatches() {
    var box = $("sim-c"), L = (window.AE3D && AE3D.KLIL) || []; if (!L.length) return;
    if (!box.firstChild) L.forEach(function (c) { var b = d.createElement("button"); b.type = "button"; b.className = "sw"; b.setAttribute("data-v", c.code); b.setAttribute("aria-pressed", "false"); b.style.backgroundColor = c.hex; box.appendChild(b); });
    each("#sim-c .sw", function (b) { var c = colorOf(b.getAttribute("data-v")); b.setAttribute("aria-label", colorLabel(c)); b.title = colorLabel(c); });
  }
  function fail() { $("sim-load").hidden = true; $("sim-no").hidden = false; $("sim-bar").hidden = true; paste.hidden = direct.hidden = true; cv.hidden = true; if (V) { try { V.dispose(); } catch (e) {} V = null; } }
  function gl() { try { return !!(window.WebGL2RenderingContext && d.createElement("canvas").getContext("webgl2")); } catch (e) { return false; } }

  fromUrl(); fix(); paint();
  if (!gl()) { fail(); return; }
  var s = d.createElement("script"); s.src = cv.getAttribute("data-engine");
  s.onerror = fail;
  s.onload = function () {
    try {
      var base = "assets/sim/";
      V = AE3D.mount(cv, { textures: { floor: base + "floor_oak.webp", floorRx: 4.2, floorRy: 3.5, stucco: base + "stucco.webp", backdrop: base + "garden_day.webp", backdropEve: base + "garden_eve.webp", backdropSide: base + "garden_day_side.jpg", backdropSideEve: base + "garden_eve_side.jpg", backdropBase: 0.425, roomWall: base + "room_wall.webp", roomWallAspect: 2.4 }, onLost: fail });
      swatches(); apply();
      $("sim-load").hidden = true; $("sim-bar").hidden = false; paste.hidden = !canCopy(); window.__sim = V;
    } catch (e) { fail(); }
  };
  d.head.appendChild(s);
})();
