// בדיקות האתר: שפות, רוחב מסכים, נגישות (axe), תפריט נגישות, מקלדת, CSP, קישורים.
// הרצה: node tools/test_site.js <תיקייה עם node_modules של puppeteer-core ו-axe-core>  (האתר מוגש ב-127.0.0.1:5180)
const { createRequire } = require("module"); const path = require("path"); const fs = require("fs");
const req = createRequire(path.join(process.argv[2], "package.json"));
const puppeteer = req("puppeteer-core"); const axeSrc = fs.readFileSync(req.resolve("axe-core/axe.min.js"), "utf8");
const BASE = process.env.AE_BASE || "http://127.0.0.1:5180/"; /* AE_BASE: עותק עבודה אחר שמוגש בפורט אחר */ const SHOTS = path.join(__dirname, "..", "shots"); fs.mkdirSync(SHOTS, { recursive: true });
const out = []; let failed = 0;
const check = (n, ok, info) => { out.push((ok ? "PASS " : "FAIL ") + n + (info !== undefined && info !== "" ? "  :: " + (typeof info === "string" ? info : JSON.stringify(info)) : "")); if (!ok) failed++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--no-first-run", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist"] });
  const errors = [];
  async function open(url, w, h, opts) {
    const ctx = await browser.createBrowserContext(); const p = await ctx.newPage();
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 800, hasTouch: w < 800 });
    await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: opts && opts.reduce ? "reduce" : "no-preference" }]); // לא תלוי בהגדרת התנועה של המחשב שמריץ את הבדיקות
    p.on("pageerror", e => errors.push("pageerror " + e.message));
    p.on("console", m => { if (m.type() === "error") errors.push("console " + m.text()); });
    p.on("requestfailed", r => { const f = r.failure(); if (/hero-film/.test(r.url()) && f && f.errorText === "net::ERR_ABORTED") return; /* הזרמת סרטון הפתיח נקטעת כשהעמוד נסגר */ errors.push("reqfail " + r.url()); });
    p.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
    await p.goto(BASE + url, { waitUntil: "networkidle2" }); await sleep(1600); return p;
  }
  const scrollAll = async p => { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 120)); } scrollTo({ top: document.body.scrollHeight, behavior: "instant" }); await new Promise(r => setTimeout(r, 300)); scrollTo({ top: 0, behavior: "instant" }); }); await sleep(1300); };
  const overflow = p => p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll("a,button,h1,h2,h3,p,li")].filter(e => { if (e.closest("[hidden]")) return false; const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1); }).map(e => e.tagName + ":" + e.textContent.trim().slice(0, 20)).slice(0, 4) }));
  const axe = async (p, tag, skip) => { await p.evaluate(axeSrc); const r = await p.evaluate(async skip => { const r = await axe.run(skip ? { exclude: [skip] } : document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } }); return r.violations.map(v => v.id + " (" + v.nodes.length + "): " + v.nodes.slice(0, 2).map(n => n.target.join(" ")).join(" | ")); }, skip || null); check("נגישות axe (WCAG A+AA) " + tag, r.length === 0, r); };

  // ----- שפות ורוחב מסכים -----
  for (const lang of ["he", "en", "fr"]) for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1440, 900]]) {
    const p = await open("index.html?lang=" + lang, w, h); await scrollAll(p);
    const o = await overflow(p);
    check("פריסה " + lang + " " + w + ": בלי גלישה לרוחב ובלי טקסט חתוך", o.over <= 0 && o.cut.length === 0, o);
    const s = await p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll(".langs,script").forEach(e => e.remove()); return { dir: document.documentElement.dir, lang: document.documentElement.lang, heb: (c.textContent.match(/[א-ת]{2,}/g) || []).slice(0, 5), hebAttr: [...document.querySelectorAll("[aria-label]")].map(e => e.getAttribute("aria-label")).filter(t => /[א-ת]/.test(t)), title: document.title, h1: document.querySelector("h1").textContent, hidden: [...document.querySelectorAll(".rv")].filter(e => getComputedStyle(e).opacity !== "1").length }; });
    if (w === 390) {
      check("שפה " + lang + ": כיוון ושפת הדף", s.lang === lang && s.dir === (lang === "he" ? "rtl" : "ltr"), s);
      if (lang !== "he") check("שפה " + lang + ": לא נשארה עברית בדף, בכותרת ובתוויות", s.heb.length === 0 && s.hebAttr.length === 0 && !/[א-ת]/.test(s.title), s);
      check("שפה " + lang + ": כל התוכן נחשף אחרי גלילה", s.hidden === 0, s.hidden);
      const fold = await p.evaluate(() => { const b = document.querySelector(".hero .btn.primary").getBoundingClientRect(); const f = [...document.querySelectorAll(".fab")].map(e => e.getBoundingClientRect()); return { vis: b.bottom <= innerHeight && b.top >= 0, hit: f.some(r => !(r.right < b.left || r.left > b.right || r.bottom < b.top || r.top > b.bottom)) }; });
      check("שפה " + lang + ": כפתור ההצעה נראה במסך הראשון, והכפתורים הצפים לא מכסים אותו", fold.vis && !fold.hit, fold);
      await p.screenshot({ path: path.join(SHOTS, "site_mob_" + lang + ".png") });
      await axe(p, "עמוד הבית " + lang);
    }
    if (w === 1440) {
      const hh = await p.evaluate(() => ({ lines: Math.round(document.querySelector("h1").getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector("h1")).lineHeight)), nav: document.querySelector(".nav .wrap").getBoundingClientRect().height, navLines: new Set([...document.querySelectorAll(".nav .links a")].map(a => { const r = a.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2 / 4); })).size }));   /* לפי מרכז הקישור: כפתור "אזור אישי" גבוה יותר משאר הקישורים */
      check("מחשב " + lang + ": כותרת עד 3 שורות, ניווט בשורה אחת", hh.lines <= 3 && hh.navLines === 1 && hh.nav <= 80, hh);
      await p.screenshot({ path: path.join(SHOTS, "site_desk_" + lang + ".png") });
      if (lang === "he") await p.screenshot({ path: path.join(SHOTS, "site_full_he.png"), fullPage: true });
    }
    await p.browserContext().close();
  }

  // ----- החלפת שפה בלחיצה + שמירה -----
  let p = await open("index.html", 390, 844);
  await p.click('.langs [data-lang="fr"]'); await sleep(200);
  let s = await p.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir, btn: document.querySelector(".hero .btn.primary").textContent, pressed: document.querySelector('.langs [data-lang="fr"]').getAttribute("aria-pressed"), acc: document.querySelector("footer a").getAttribute("href") }));
  check("לחיצה על FR: הדף עובר לצרפתית, והקישור להצהרה שומר את השפה", s.lang === "fr" && s.dir === "ltr" && s.btn === "Demander un devis" && s.pressed === "true" && s.acc === "accessibility.html?lang=fr", s);
  await p.reload({ waitUntil: "networkidle2" });
  check("אחרי רענון השפה נשמרת", (await p.evaluate(() => document.documentElement.lang)) === "fr");
  await p.click('.langs [data-lang="he"]'); await sleep(200);
  check("חזרה לעברית מחזירה את הטקסט המקורי", (await p.evaluate(() => document.querySelector("h1").innerHTML)) === "אלומיניום <em>ברמת גימור</em> של בית יוקרה.");
  // ?lang עם ערך זר
  await p.goto(BASE + "index.html?lang=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E", { waitUntil: "networkidle2" });
  check("ערך זר ב-?lang: נשאר עברית, שום דבר לא נכנס לדף", (await p.evaluate(() => document.documentElement.lang === "he" && !document.querySelector("img[src='x']"))));

  // ----- תפריט טלפון -----
  await p.goto(BASE + "index.html?lang=he", { waitUntil: "networkidle2" });
  await p.click(".menu-btn"); await sleep(150);
  s = await p.evaluate(() => ({ open: getComputedStyle(document.getElementById("mnav")).display !== "none", exp: document.querySelector(".menu-btn").getAttribute("aria-expanded") }));
  check("תפריט בטלפון נפתח ומדווח aria-expanded", s.open && s.exp === "true", s);
  await p.click("#mnav a"); await sleep(300);
  check("לחיצה על קישור בתפריט סוגרת אותו", await p.evaluate(() => getComputedStyle(document.getElementById("mnav")).display === "none"));

  // ----- תפריט נגישות -----
  await p.evaluate(() => scrollTo(0, 0)); await p.click(".fab.acc"); await sleep(150);
  s = await p.evaluate(() => ({ shown: !document.getElementById("acc-panel").hidden, focusIn: document.getElementById("acc-panel").contains(document.activeElement) }));
  check("תפריט נגישות נפתח, והמיקוד עובר לתוכו", s.shown && s.focusIn, s);
  const base = await p.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  await p.click('[data-opt="fs"]'); await p.click('[data-opt="fs"]');
  await p.click('[data-opt="hc"]'); await p.click('[data-opt="ul"]'); await p.click('[data-opt="nomo"]'); await sleep(150);
  s = await p.evaluate(() => ({ fs: parseFloat(getComputedStyle(document.documentElement).fontSize), cls: document.documentElement.className, bg: getComputedStyle(document.body).backgroundColor, ul: getComputedStyle(document.querySelector("footer a")).textDecorationLine, pressed: [...document.querySelectorAll("#acc-panel [aria-pressed]")].map(b => b.getAttribute("aria-pressed")).join(",") }));
  check("הגדלת טקסט 125%, ניגודיות גבוהה, הדגשת קישורים, עצירת אנימציות", Math.abs(s.fs / base - 1.25) < 0.01 && /hc/.test(s.cls) && /nomo/.test(s.cls) && s.bg === "rgb(0, 0, 0)" && /underline/.test(s.ul) && s.pressed === "true,true,true,true", s);
  let o = await overflow(p); check("טקסט מוגדל 125% בטלפון: בלי גלישה", o.over <= 0 && o.cut.length === 0, o);
  await axe(p, "במצב ניגודיות גבוהה + טקסט מוגדל");
  await p.screenshot({ path: path.join(SHOTS, "site_a11y_panel.png") });
  await p.reload({ waitUntil: "networkidle2" });
  check("העדפות הנגישות נשמרות אחרי רענון", await p.evaluate(() => /hc/.test(document.documentElement.className) && /fs2/.test(document.documentElement.className)));
  await p.click(".fab.acc"); await p.keyboard.press("Escape"); await sleep(100);
  check("Escape סוגר את התפריט ומחזיר מיקוד לכפתור", await p.evaluate(() => document.getElementById("acc-panel").hidden && document.activeElement.classList.contains("acc")));
  await p.click(".fab.acc"); await p.click('[data-opt="reset"]'); await sleep(100);
  check("איפוס מחזיר הכול", await p.evaluate(() => !/hc|fs1|fs2|ul|nomo/.test(document.documentElement.className.replace("js", ""))));
  await p.browserContext().close();

  // ----- מקלדת -----
  p = await open("index.html", 1440, 900);
  await p.keyboard.press("Tab");
  s = await p.evaluate(() => ({ cls: document.activeElement.className, top: document.activeElement.getBoundingClientRect().top }));
  check("Tab ראשון: קישור הדילוג מופיע", s.cls === "skip" && s.top >= 0, s);
  await p.keyboard.press("Enter"); await sleep(200);
  const seen = []; for (let i = 0; i < 40; i++) { await p.keyboard.press("Tab"); const f = await p.evaluate(() => { const e = document.activeElement; const st = getComputedStyle(e); return { t: e.tagName, vis: e.getBoundingClientRect().width > 0, outline: st.outlineStyle !== "none" && parseFloat(st.outlineWidth) >= 2 }; }); seen.push(f); }
  const el = seen.filter(f => f.t !== "BODY"); check("ניווט במקלדת: כל רכיב שמקבל מיקוד נראה ומסומן (" + el.length + " רכיבים)", el.length >= 20 && el.every(f => f.vis && f.outline), el.filter(f => !f.vis || !f.outline).slice(0, 3));
  await p.browserContext().close();

  // ----- הפחתת תנועה -----
  p = await open("index.html", 1440, 900, { reduce: true });
  s = await p.evaluate(() => ({ hid: [...document.querySelectorAll(".rv")].filter(e => getComputedStyle(e).opacity !== "1").length, anim: getComputedStyle(document.querySelector(".hero .ph img")).animationName }));
  check("הפחתת תנועה במכשיר: אין אנימציה, הכול גלוי מיד", s.hid === 0 && s.anim === "none", s);
  s = await p.evaluate(() => { const v = document.getElementById("herofilm"), b = document.getElementById("herobtn"); return { src: v.getAttribute("src"), paused: v.paused, btn: !b.hidden, lab: b.getAttribute("aria-label") }; });
  check("הפחתת תנועה: סרטון הפתיח לא נטען ולא מתנגן, והכפתור מציע להפעיל", s.src === null && s.paused && s.btn && s.lab === "הפעלת הסרטון", s);
  await p.browserContext().close();
  // ----- סרטון הפתיח -----
  p = await open("index.html", 1440, 900); await sleep(2500);
  s = await p.evaluate(() => { const v = document.getElementById("herofilm"), b = document.getElementById("herobtn"); return { src: v.getAttribute("src"), paused: v.paused, t: v.currentTime, on: v.classList.contains("on"), muted: v.muted, loop: v.loop, lab: b.getAttribute("aria-label"), pressed: b.getAttribute("aria-pressed") }; });
  check("סרטון הפתיח: מתנגן לבד במחשב, בלי קול ובלולאה", s.src === "assets/hero-film.mp4" && !s.paused && s.t > 0.5 && s.on && s.muted && s.loop && s.lab === "עצירת הסרטון" && s.pressed === "false", s);
  await p.click("#herobtn"); await sleep(300);
  s = await p.evaluate(() => { const v = document.getElementById("herofilm"), b = document.getElementById("herobtn"); return { paused: v.paused, lab: b.getAttribute("aria-label"), pressed: b.getAttribute("aria-pressed") }; });
  check("סרטון הפתיח: כפתור העצירה עוצר ומחליף תווית", s.paused && s.lab === "הפעלת הסרטון" && s.pressed === "true", s);
  await p.click("#herobtn"); await sleep(400); await p.evaluate(() => document.getElementById("contact").scrollIntoView({ behavior: "instant" })); await sleep(700);
  s = await p.evaluate(() => document.getElementById("herofilm").paused);
  check("סרטון הפתיח: נעצר כשיוצא מהמסך", s === true, s);
  await p.browserContext().close();
  p = await open("index.html?lang=en", 390, 844); await sleep(2000);
  s = await p.evaluate(() => { const v = document.getElementById("herofilm"), b = document.getElementById("herobtn"), r = b.getBoundingClientRect(); return { src: v.getAttribute("src"), paused: v.paused, lab: b.getAttribute("aria-label"), w: r.width, h: r.height, inView: r.left >= 0 && r.right <= innerWidth }; });
  check("סרטון הפתיח בטלפון: קובץ קל, תווית באנגלית, כפתור בגודל מגע", s.src === "assets/hero-film-m.mp4" && !s.paused && s.lab === "Pause the video" && s.w >= 44 && s.h >= 44 && s.inView, s);
  await p.browserContext().close();
  p = await open("index.html", 1440, 900);
  s = await p.evaluate(async () => { const img = document.querySelector(".hero .ph img"); const a = getComputedStyle(img).transform; scrollTo(0, 500); await new Promise(r => setTimeout(r, 400)); return { name: getComputedStyle(img).animationName, a, b: getComputedStyle(img).transform }; });
  check("תנועה בגלילה: תמונת הפתיחה זזה עם הגלילה", s.name === "heroZoom" && s.a !== s.b, s);
  await p.browserContext().close();

  // ----- הצהרת נגישות -----
  for (const lang of ["he", "en", "fr"]) {
    p = await open("accessibility.html?lang=" + lang, 390, 844);
    s = await p.evaluate(() => ({ h1: document.querySelector("h1").textContent, title: document.title, tel: !!document.querySelector('main a[href="tel:+972543547192"]'), mail: !!document.querySelector('main a[href="mailto:alumelbaz@gmail.com"]'), name: /אילן אלבז|Ilan Elbaz/.test(document.querySelector("main").textContent), back: document.querySelector(".back").getAttribute("href") }));
    check("הצהרת נגישות " + lang + ": כותרת, רכז, טלפון ומייל", s.tel && s.mail && s.name && s.h1.length > 5 && (lang === "he" ? /[א-ת]/.test(s.title) : !/[א-ת]/.test(s.title)) && s.back === (lang === "he" ? "./" : "./?lang=" + lang), s);
    o = await overflow(p); check("הצהרת נגישות " + lang + ": בלי גלישה", o.over <= 0 && o.cut.length === 0, o);
    await axe(p, "הצהרת נגישות " + lang);
    if (lang === "he") await p.screenshot({ path: path.join(SHOTS, "site_statement_he.png") });
    await p.browserContext().close();
  }

  // ----- פרטיות וזכויות יוצרים, הטמעה באתר זר, טקסט מוגדל -----
  for (const lang of ["he", "en", "fr"]) {
    p = await open("privacy.html?lang=" + lang, 390, 844);
    s = await p.evaluate(() => { const m = document.querySelector("main").textContent; return { h1: document.querySelector("h1").textContent, title: document.title, he: /[א-ת]/.test(document.querySelector("main").textContent), h2: document.querySelectorAll("main h2").length, li: document.querySelectorAll("main li").length, who: /Google/.test(m) && /GoatCounter/.test(m), tel: !!document.querySelector('main a[href="tel:+972543547192"]'), mail: !!document.querySelector('main a[href^="mailto:"]'), foot: !!document.querySelector('footer a[href^="privacy.html"]') }; });
    check("פרטיות " + lang + ": כל הסעיפים, דרכי פנייה, וקישור בתחתית", s.h2 === 5 && s.li === 9 && s.who && s.tel && s.mail && s.foot && s.he === (lang === "he") && /[א-ת]/.test(s.title) === (lang === "he"), s);
    o = await overflow(p); check("פרטיות " + lang + ": בלי גלישה", o.over <= 0 && o.cut.length === 0, o);
    await axe(p, "פרטיות " + lang); await p.browserContext().close();
    p = await open("track.html?lang=" + lang, 390, 844); s = await p.evaluate(() => { const a = document.querySelector('.tr-priv a'); return { a: a && a.getAttribute("href"), t: document.querySelector(".tr-priv").textContent }; });
    check("אזור אישי " + lang + ": הודעת פרטיות ליד שדה הטלפון", /^privacy\.html/.test(s.a || "") && s.t.length > 40 && /[א-ת]/.test(s.t) === (lang === "he"), s); await p.browserContext().close();
    const wide = []; p = await open("accessibility.html?lang=" + lang, 1440, 900); await p.evaluate(() => document.documentElement.classList.add("fs2", "ul", "hc"));
    for (const w of [860, 1024, 1100, 1280, 1366, 1440, 1600, 1799, 1800, 1920]) { await p.setViewport({ width: w, height: 900 }); await sleep(80); const v = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (v > 1) wide.push(w + ":" + v); }
    await p.setViewport({ width: 1366, height: 900 }); s = await p.evaluate(() => { document.querySelector(".menu-btn").click(); return document.getElementById("mnav").getBoundingClientRect().height; });
    check("טקסט מוגדל " + lang + ": אין גלילה לרוחב במחשב, והתפריט המקופל נפתח", !wide.length && s > 100, { wide, s }); await p.browserContext().close();
  }
  { const ctx = await browser.createBrowserContext(); p = await ctx.newPage(); await p.setContent('<iframe src="' + BASE + 'index.html" width="900" height="500"></iframe>'); await sleep(1500);
    const f = p.frames()[1]; s = f ? await f.evaluate(() => ({ cls: document.documentElement.classList.contains("framed"), shown: document.body ? getComputedStyle(document.body).display : "" })).catch(() => ({ left: true })) : { left: true };
    check("הטמעה באתר זר: האתר לא מוצג בתוך מסגרת", s.left || (s.cls && s.shown === "none"), s); await ctx.close(); }

  // ----- עבודות לפי תחום -----
  for (const lang of ["he", "fr"]) { p = await open("index.html?lang=" + lang, 1440, 900); await scrollAll(p);
    s = await p.evaluate(() => { const im = [...document.querySelectorAll("main img, header img, footer img")]; const ci = [...document.querySelectorAll(".cat img")]; return { cats: document.querySelectorAll(".cat").length, pics: ci.length, broken: im.filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.src), noAlt: ci.filter(i => !i.alt || (document.documentElement.lang !== "he" && /[א-ת]/.test(i.alt))).length, old: im.filter(i => /\/(g[1-4]|u\d+)-/.test(i.src)).length, ratio: ci.map(i => { const r = i.getBoundingClientRect(); return Math.round(r.width / r.height * 100); }).filter(x => x !== 80).length }; });
    check("עבודות " + lang + ": 13 תחומים, 26 תמונות, כולן נטענות, עם תיאור בשפת הדף וביחס אחיד", s.cats === 13 && s.pics === 26 && s.broken.length === 0 && s.noAlt === 0 && s.old === 0 && s.ratio === 0, s);
    if (lang === "he") { await p.evaluate(() => document.getElementById("projects").scrollIntoView({ behavior: "instant" })); await sleep(600); await p.screenshot({ path: path.join(SHOTS, "site_works_desk.png") }); await p.screenshot({ path: path.join(SHOTS, "site_full_he.png"), fullPage: true }); }
    await p.browserContext().close(); }
  p = await open("index.html", 390, 844); await scrollAll(p); await p.evaluate(() => document.getElementById("projects").scrollIntoView({ behavior: "instant" })); await sleep(600); await p.screenshot({ path: path.join(SHOTS, "site_works_mob.png") }); await p.browserContext().close();
  // ----- כניסה לאתר מתחילה מלמעלה -----
  p = await open("index.html#projects", 390, 844); await sleep(1200);
  s = await p.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash }));
  check("כניסה עם #projects בכתובת (נשאר מלחיצה קודמת): הדף נפתח מלמעלה והכתובת מתנקה", s.y === 0 && s.hash === "", s);
  await p.click(".hero .btn.ghost"); await sleep(1500);
  s = await p.evaluate(() => ({ top: Math.round(document.getElementById("projects").getBoundingClientRect().top), hash: location.hash }));
  check("לחיצה על 'לפרויקטים שלנו': גולל לעבודות, בלי להשאיר # בכתובת", Math.abs(s.top) < 90 && s.hash === "", s);
  await p.reload({ waitUntil: "networkidle2" }); await sleep(1200);
  check("רענון באמצע הדף: נפתח שוב מלמעלה", (await p.evaluate(() => Math.round(scrollY))) === 0);
  await p.browserContext().close();
  // גלילה שלא באה מהגולש מיד אחרי הטעינה (כמו בדפדפן הפנימי של WhatsApp) מוחזרת למעלה
  { const ctx = await browser.createBrowserContext(); const q = await ctx.newPage(); await q.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await q.evaluateOnNewDocument(() => { const jump = () => { const el = document.getElementById("projects"); if (el) el.scrollIntoView(); }; document.addEventListener("DOMContentLoaded", () => { jump(); setTimeout(jump, 300); setTimeout(jump, 800); }); });
    await q.goto(BASE + "index.html", { waitUntil: "networkidle2" }); await sleep(1900);
    const y = await q.evaluate(() => Math.round(scrollY));
    check("קפיצה אוטומטית לעבודות מיד אחרי הטעינה: הדף חוזר לראש", y === 0, y);
    await q.touchscreen.tap(200, 400); await q.evaluate(() => scrollTo({ top: 1500, behavior: "instant" })); await sleep(400);
    check("אחרי השומר הגולש גולל חופשי", (await q.evaluate(() => Math.round(scrollY))) === 1500);
    const c2 = await browser.createBrowserContext(); const q2 = await c2.newPage(); await q2.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await q2.goto(BASE + "index.html", { waitUntil: "domcontentloaded" }); await q2.touchscreen.tap(200, 400); await q2.evaluate(() => scrollTo({ top: 900, behavior: "instant" })); await sleep(900);
    check("גולש שנוגע במסך מיד עם הטעינה: השומר לא מחזיר אותו למעלה", (await q2.evaluate(() => Math.round(scrollY))) === 900);
    await c2.close();
    await ctx.close(); }
  p = await open("accessibility.html", 390, 844); await p.click(".menu-btn"); await sleep(200);
  await Promise.all([p.waitForNavigation({ waitUntil: "networkidle2" }), p.click('#mnav a[href="./#contact"]')]); await sleep(1500);
  s = await p.evaluate(() => ({ top: Math.round(document.getElementById("contact").getBoundingClientRect().top), y: Math.round(scrollY) }));
  check("מעמוד ההצהרה ל'צור קשר': כן מגיע לסעיף", s.y > 500 && Math.abs(s.top) < 120, s);
  await p.browserContext().close();
  // ----- תצוגת תמונה מוגדלת -----
  p = await open("index.html", 1440, 900); await scrollAll(p);
  await p.evaluate(() => document.querySelectorAll(".zoom")[2].scrollIntoView({ behavior: "instant", block: "center" })); await sleep(300);
  await p.evaluate(() => document.querySelectorAll(".zoom")[2].focus()); await p.keyboard.press("Enter"); await sleep(700);
  const lbState = () => p.evaluate(() => { const lb = document.getElementById("lb"), im = document.getElementById("lb-img"), r = im.getBoundingClientRect(); return { open: lb.open, src: im.getAttribute("src"), ok: im.complete && im.naturalWidth > 0, alt: im.alt, cap: document.getElementById("lb-cap").textContent, n: document.getElementById("lb-n").textContent, inside: lb.contains(document.activeElement), lock: document.documentElement.classList.contains("lb-open"), fits: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 && r.width > 200, op: getComputedStyle(lb).opacity, back: document.activeElement === document.querySelectorAll(".zoom")[2] }; });
  const NV = JSON.parse(fs.readFileSync(path.join(__dirname, "gallery.json"), "utf8")).items, nVit = NV.vitrines.length, nSh = NV.showers.length;
  s = await lbState();
  check("הגדלה מעמוד הבית: נפתחת בתוך התחום שלה (ויטרינות), עם כיתוב, מונה של התחום ומיקוד בתוך החלון", s.open && /vitrines-001\.webp$/.test(s.src) && s.ok && s.alt === "ויטרינות 1" && s.cap === "ויטרינות" && s.n === "1 / " + nVit && s.inside && s.lock && s.fits && s.op === "1", s);
  await axe(p, "עם תמונה מוגדלת");
  await p.screenshot({ path: path.join(SHOTS, "site_lb_desk.png") });
  await p.keyboard.press("ArrowLeft"); await sleep(500); s = await lbState();
  check("הגדלה: חץ שמאלה בעברית עובר לתמונה הבאה", s.n === "2 / " + nVit && /vitrines-002\.webp$/.test(s.src) && s.ok, s);
  await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); await sleep(500); s = await lbState();
  check("הגדלה: חץ ימינה חוזר אחורה", s.n === nVit + " / " + nVit && s.ok, s);
  await p.click(".lb-prev"); await sleep(400); s = await lbState();
  check("הגדלה: כפתור הקודם, ומהראשונה ממשיכים לאחרונה", s.n === (nVit - 1) + " / " + nVit, s);
  await p.click(".lb-prev"); await sleep(400); s = await lbState();
  check("הגדלה: מעבר מעגלי לתמונה האחרונה", s.n === (nVit - 2) + " / " + nVit && s.ok, s);
  await p.keyboard.press("Escape"); await sleep(500); s = await lbState();
  check("הגדלה: Escape סוגר, משחרר את הגלילה ומחזיר את המיקוד לתמונה", !s.open && !s.lock && s.back, s);
  await p.evaluate(() => document.querySelectorAll(".zoom")[5].click()); await sleep(500);
  await p.mouse.click(8, 450); await sleep(500); s = await lbState();
  check("הגדלה: לחיצה על הרקע סוגרת", !s.open, s);
  await p.evaluate(() => document.querySelectorAll(".zoom")[5].click()); await sleep(400); await p.click(".lb-x"); await sleep(500); s = await lbState();
  check("הגדלה: כפתור הסגירה סוגר", !s.open && !s.lock, s);
  s = await p.evaluate(() => document.querySelector(".num").textContent);
  check("ספירה: המספר מסתיים על 12", s === "12", s);
  await p.browserContext().close();
  // טלפון + צרפתית
  p = await open("index.html?lang=fr", 390, 844); await scrollAll(p);
  s = await p.evaluate(() => ({ z: document.querySelectorAll(".zoom")[0].getAttribute("aria-label"), nx: document.querySelector(".lb-next").getAttribute("aria-label"), he: [...document.querySelectorAll(".zoom,.lb-b,#lb")].filter(e => /[א-ת]/.test(e.getAttribute("aria-label") || "")).length }));
  check("הגדלה fr: התוויות בצרפתית", /^Agrandir l'image: Fenêtres/.test(s.z) && s.nx === "Image suivante" && s.he === 0, s);
  await p.evaluate(() => { const z = document.querySelectorAll(".zoom")[10];   /* מקלחונים */ z.scrollIntoView({ behavior: "instant", block: "center" }); z.click(); }); await sleep(700);
  s = await p.evaluate(() => { const im = document.getElementById("lb-img").getBoundingClientRect(); const bs = [...document.querySelectorAll(".lb-b")].map(b => b.getBoundingClientRect()); return { fits: im.top >= 0 && im.bottom <= innerHeight + 1 && im.left >= 0 && im.right <= innerWidth + 1 && im.width > 250, btn: bs.every(r => r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth), over: document.documentElement.scrollWidth > innerWidth + 1, n: document.getElementById("lb-n").textContent }; });
  check("הגדלה בטלפון: התמונה והכפתורים בתוך המסך, כפתורים 44 פיקסלים לפחות", s.fits && s.btn && !s.over && s.n === "1 / " + nSh, s);
  await p.screenshot({ path: path.join(SHOTS, "site_lb_mob.png") });
  // החלקה באצבע: בכיוון שמאל-לימין (ltr) החלקה שמאלה = הבא
  await p.evaluate(() => { const lb = document.getElementById("lb"); const ev = (t, x) => { const e = new Event(t, { bubbles: true }); e.touches = t === "touchstart" ? [{ clientX: x }] : []; e.changedTouches = [{ clientX: x }]; lb.dispatchEvent(e); }; ev("touchstart", 300); ev("touchend", 120); }); await sleep(400);
  s = await p.evaluate(() => document.getElementById("lb-n").textContent);
  check("הגדלה בטלפון: החלקה שמאלה עוברת לתמונה הבאה", s === "2 / " + nSh, s);
  await p.browserContext().close();
  // הפחתת תנועה: אין ספירה ואין הזזה, התמונה עדיין נפתחת
  p = await open("index.html", 1440, 900, { reduce: true }); await scrollAll(p);
  await p.evaluate(() => document.querySelectorAll(".zoom")[0].click()); await sleep(400);
  s = await p.evaluate(() => ({ open: document.getElementById("lb").open, tf: getComputedStyle(document.getElementById("lb")).transform, num: document.querySelector(".num").textContent, h1: getComputedStyle(document.querySelector(".hero h1")).animationName }));
  check("הפחתת תנועה: התמונה נפתחת בלי הזזה, בלי ספירה ובלי כניסת כותרת", s.open && (s.tf === "none" || s.tf === "matrix(1, 0, 0, 1, 0, 0)") && s.num === "12" && s.h1 === "none", s);
  await p.browserContext().close();
  // ----- עמוד העבודות -----
  { const RAW = JSON.parse(fs.readFileSync(path.join(__dirname, "gallery.json"), "utf8")), G = RAW.items;   /* tree: תחומים ותתי-תחומים; items: התמונות לפי מפתח הקובץ */
    G.handles = JSON.parse(fs.readFileSync(path.join(__dirname, "handles.json"), "utf8")).reduce((a, f) => a.concat(f.items), []);   /* הידיות: קטלוג לפי סדרה, מקובץ נפרד */
    const keys = Object.keys(G).filter(c => G[c].length); const total = keys.reduce((a, c) => a + G[c].length, 0);
    const SUBS = {}; for (const [k, , subs] of RAW.tree) if (subs) { SUBS[k] = subs.map(x => x[0]); G[k] = SUBS[k].reduce((a, x) => a.concat(G[x]), []); }
    const cats = RAW.tree.map(x => x[0]).concat("handles");
    const miss = []; for (const c of keys) for (const it of G[c]) for (const sfx of ["", "-t"]) { const f = path.join(__dirname, "..", "assets", "g", c + "-" + String(it.n).padStart(3, "0") + sfx + ".webp"); if (!fs.existsSync(f) || fs.statSync(f).size < (c === "handles" ? 700 : 2000)) miss.push(f); }
    check("עבודות: לכל תמונה ברשימה יש קובץ ממוזער וקובץ גדול (" + total + " תמונות)", miss.length === 0 && total > 400, miss.slice(0, 5));
    { const V = JSON.parse(fs.readFileSync(path.join(__dirname, "gallery_videos.json"), "utf8")), cp = require("child_process"), bad = [];
      for (const n of [1, 2, 3]) { const f = path.join(__dirname, "..", "assets", "g", "pelec-v0" + n + ".mp4"); let t = "missing"; try { t = cp.execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", f]).toString().trim().replace(/\s+/g, ","); } catch (e) {} if (t !== "video") bad.push(n + ":" + t); }
      check("פרגולה חשמלית: שלושה סרטונים, בלי פס קול", V.pelec.length === 3 && bad.length === 0, bad); }
    for (const [lang, w, h] of [["he", 1440, 900], ["fr", 390, 844], ["en", 320, 700]]) {
      p = await open("works.html" + (lang === "he" ? "" : "?lang=" + lang), w, h);
      s = await p.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth + 1, secs: document.querySelectorAll(".gcat").length, vis: [...document.querySelectorAll(".gcat:not([hidden])")].map(x => x.dataset.g), imgs: document.querySelectorAll(".gcat img").length, pressed: [...document.querySelectorAll('.chip[data-cat][aria-pressed="true"]')].map(b => b.dataset.cat), he: document.documentElement.lang !== "he" ? [...document.querySelectorAll("main *")].filter(e => e.children.length === 0 && /[א-ת]/.test(e.textContent + (e.alt || "") + (e.getAttribute("aria-label") || ""))).length : 0, title: document.title, chipH: Math.min(...[...document.querySelectorAll(".chip")].filter(b => b.getClientRects().length).map(b => b.getBoundingClientRect().height)) }));
      check("עבודות " + lang + " " + w + ": כל התחומים והתמונות בדף, מוצג רק הראשון, בלי גלילה לרוחב", !s.over && s.secs === cats.length && s.imgs === total && s.vis.join() === cats[0] && s.pressed.join() === cats[0] && s.he === 0 && s.chipH >= 44 && (lang === "he" || !/[א-ת]/.test(s.title)), s);
      await scrollAll(p);
      s = await p.evaluate(() => { const im = [...document.querySelectorAll(".gcat:not([hidden]) img")]; return { n: im.length, bad: im.filter(i => !(i.complete && i.naturalWidth > 0)).length, sq: im.filter(i => { const r = i.parentElement.getBoundingClientRect(); return Math.abs(r.width - r.height) > 1.5; }).length }; });
      check("עבודות " + lang + ": כל התמונות של התחום המוצג נטענות, באריחים ריבועיים", s.n === G[cats[0]].length && s.bad === 0 && s.sq === 0, s);
      await axe(p, "עמוד העבודות " + lang);
      if (lang !== "en") await p.screenshot({ path: path.join(SHOTS, "site_works_page_" + lang + ".png") });
      await p.evaluate(() => { scrollTo({ top: 0, behavior: "instant" }); document.querySelector('.chip[data-cat="pergolas"]').click(); }); await sleep(300);
      s = await p.evaluate(() => ({ vis: [...document.querySelectorAll(".gcat:not([hidden])")].map(x => x.dataset.g).join(), url: location.search, pressed: document.querySelectorAll('.chip[data-cat][aria-pressed="true"]').length }));
      check("עבודות " + lang + ": לחיצה על תחום מחליפה את התצוגה ומעדכנת את הכתובת", s.vis === "pergolas" && /cat=pergolas/.test(s.url) && s.pressed === 1 && (lang === "he" || s.url.includes("lang=" + lang)), s);
      await p.browserContext().close(); }
    p = await open("works.html?cat=showers", 1440, 900);
    await p.evaluate(() => document.querySelector(".gcat:not([hidden]) .zoom").click()); await sleep(900);
    s = await p.evaluate(() => { const im = document.getElementById("lb-img"); return { vis: document.querySelector(".gcat:not([hidden])").dataset.g, open: document.getElementById("lb").open, src: im.getAttribute("src"), ok: im.complete && im.naturalWidth > 600, n: document.getElementById("lb-n").textContent, cap: document.getElementById("lb-cap").textContent }; });
    check("עבודות: קישור ישיר לתחום פותח אותו, וההגדלה מדפדפת רק בתוך התחום", s.vis === "showers" && s.open && /showers-001\.webp$/.test(s.src) && s.ok && s.n === "1 / " + G.showers.length && s.cap === "מקלחונים", s);
    await p.screenshot({ path: path.join(SHOTS, "site_works_lb.png") });
    await p.keyboard.press("ArrowRight"); await sleep(500); s = await p.evaluate(() => document.getElementById("lb-n").textContent);
    check("עבודות: דפדוף אחורה מהראשונה מגיע לאחרונה של אותו תחום", s === G.showers.length + " / " + G.showers.length, s);
    await p.browserContext().close();
    // תתי-תחומים: "הכול" כברירת מחדל, לחיצה על תת-תחום מציגה רק אותו, וההגדלה מדפדפת רק בו
    for (const lang of ["he", "fr"]) {
      p = await open("works.html?cat=windows" + (lang === "he" ? "" : "&lang=" + lang), 390, 844);
      s = await p.evaluate(() => { const sec = document.getElementById("g-windows"); return { chips: [...sec.querySelectorAll(".chip.sub")].map(b => b.dataset.sub).join(), on: [...sec.querySelectorAll('.chip.sub[aria-pressed="true"]')].map(b => b.dataset.sub).join(), shown: sec.querySelectorAll(".gsub:not([hidden])").length, cnt: [...sec.querySelectorAll(".chip.sub .cnt")].map(x => +x.textContent).join(), over: document.documentElement.scrollWidth > innerWidth + 1, he: document.documentElement.lang === "he" ? 0 : [...sec.querySelectorAll(".chip.sub,h3")].filter(e => /[א-ת]/.test(e.textContent + (e.getAttribute("aria-label") || ""))).length }; });
      check("תתי-תחומים " + lang + ": בחלונות יש כפתור לכל תת-תחום עם מספר התמונות, 'הכול' מסומן וכולם מוצגים", s.chips === [""].concat(SUBS.windows).join() && s.on === "" && s.shown === SUBS.windows.length && s.cnt === [G.windows.length].concat(SUBS.windows.map(k => G[k].length)).join() && !s.over && s.he === 0, s);
      await p.evaluate(() => document.querySelector('#g-windows .chip.sub[data-sub="wtilt"]').click()); await sleep(300);
      s = await p.evaluate(() => { const sec = document.getElementById("g-windows"); return { shown: [...sec.querySelectorAll(".gsub:not([hidden])")].map(x => x.dataset.sub).join(), on: [...sec.querySelectorAll('.chip.sub[aria-pressed="true"]')].map(b => b.dataset.sub).join(), q: location.search, imgs: [...sec.querySelectorAll("img")].filter(i => i.getClientRects().length).length }; });
      check("תתי-תחומים " + lang + ": לחיצה על תת-תחום מציגה רק אותו ומעדכנת את הכתובת", s.shown === "wtilt" && s.on === "wtilt" && /cat=windows/.test(s.q) && /sub=wtilt/.test(s.q) && s.imgs === G.wtilt.length && (lang === "he" || /lang=fr/.test(s.q)), s);
      await p.evaluate(() => document.querySelector("#g-wtilt .zoom").click()); await sleep(800);
      s = await p.evaluate(() => ({ n: document.getElementById("lb-n").textContent, src: document.getElementById("lb-img").getAttribute("src"), cap: document.getElementById("lb-cap").textContent }));
      check("תתי-תחומים " + lang + ": ההגדלה מדפדפת רק בתמונות של תת-התחום", s.n === "1 / " + G.wtilt.length && /wtilt-001\.webp$/.test(s.src) && s.cap === (lang === "he" ? "קיפ ודריי קיפ" : "Soufflet et oscillo-battant"), s);
      await p.browserContext().close(); }
    p = await open("works.html?cat=windows&sub=wfixed", 800, 700);
    s = await p.evaluate(() => [...document.querySelectorAll("#g-windows .gsub:not([hidden])")].map(x => x.dataset.sub).join());
    check("תתי-תחומים: כניסה ישירה עם ?sub= פותחת את תת-התחום", s === "wfixed", s);
    await p.evaluate(() => document.querySelector('.chip[data-cat="doors"]').click()); await sleep(200); await p.evaluate(() => document.querySelector('.chip[data-cat="windows"]').click()); await sleep(200);
    s = await p.evaluate(() => ({ n: document.querySelectorAll("#g-windows .gsub:not([hidden])").length, q: location.search }));
    check("תתי-תחומים: חזרה לתחום מציגה שוב את 'הכול'", s.n === SUBS.windows.length && !/sub=/.test(s.q), s); await p.browserContext().close();
    p = await open("index.html?view=works&cat=pelec&pic=2", 390, 844); await sleep(900);
    s = await p.evaluate(() => ({ vis: [...document.querySelectorAll("#wv .gcat:not([hidden])")].map(x => x.dataset.g).join(), sub: [...document.querySelectorAll("#g-pergolas .gsub:not([hidden])")].map(x => x.dataset.sub).join(), open: document.getElementById("lb").open, src: document.getElementById("lb-img").getAttribute("src"), vids: document.querySelectorAll("#g-pelec video").length, muted: [...document.querySelectorAll("#g-pelec video source")].map(x => x.getAttribute("src")).join(), wa: decodeURIComponent(document.getElementById("lb-wa").getAttribute("href")) }));
    check("קישור ישיר לתמונה בתת-תחום פותח את התחום, את תת-התחום ואת התמונה; שלושת סרטוני הפרגולה בדף", s.vis === "pergolas" && s.sub === "pelec" && s.open && /pelec-002\.webp$/.test(s.src) && s.vids === 3 && /cat=pelec&pic=2$/.test(s.wa) && /פרגולה חשמלית, תמונה 2\n/.test(s.wa), s);
    await p.browserContext().close();
    p = await open("index.html?view=works&cat=showers&img=12", 390, 844); await sleep(900);
    s = await p.evaluate(() => ({ open: document.getElementById("lb").open, vis: [...document.querySelectorAll("#wv .gcat:not([hidden])")].map(x => x.dataset.g).join() }));
    check("קישור ישן (img=, לפני סידור הגלריה מחדש): נפתח התחום בלי תמונה שגויה", !s.open && s.vis === "showers", s); await p.browserContext().close();
    p = await open("index.html?view=works&cat=belgian&img=3", 390, 844); await sleep(700);
    s = await p.evaluate(() => ({ open: document.getElementById("lb").open, vis: [...document.querySelectorAll("#wv .gcat:not([hidden])")].map(x => x.dataset.g).join() }));
    check("קישור ישן לתחום שכבר לא קיים: נפתחת הגלריה בתחום הראשון", !s.open && s.vis === cats[0], s); await p.browserContext().close();
    p = await open("works.html?cat=nonsense", 800, 700); s = await p.evaluate(() => [...document.querySelectorAll(".gcat:not([hidden])")].map(x => x.dataset.g).join());
    check("עבודות: תחום לא מוכר בכתובת מציג את התחום הראשון", s === cats[0], s); await p.browserContext().close();
    p = await open("index.html?lang=fr", 1440, 900);
    s = await p.evaluate(() => ({ href: document.querySelector(".more").getAttribute("href"), n: document.querySelectorAll(".more").length, txt: document.querySelector(".more").textContent }));
    check("בית fr: קישור 'כל התמונות' לכל תחום, שומר על השפה ועל התחום", s.href === "works.html?cat=" + cats[0] + "&lang=fr" && s.n === cats.length && /^Toutes les photos: Fenêtres \(\d+\)$/.test(s.txt), s);
    await p.click("#fsb"); await sleep(700);
    await p.evaluate(() => document.querySelectorAll(".more")[5].scrollIntoView({ block: "center", behavior: "instant" })); await sleep(300);
    await p.evaluate(() => document.querySelectorAll(".more")[5].click()); await sleep(700);
    const vs = () => p.evaluate(() => ({ path: location.pathname, q: location.search, fs: !!document.fullscreenElement, home: !document.getElementById("main").hidden, wv: !document.getElementById("wv").hidden, vis: [...document.querySelectorAll("#wv .gcat:not([hidden])")].map(x => x.dataset.g).join(), h1: document.querySelector("#wv h1").textContent, title: document.title, y: scrollY, lang: document.documentElement.lang }));
    s = await vs();
    check("בית fr: 'כל התמונות' מציג את התחום בתוך אותו עמוד, מתחילת הדף, ונשאר במסך מלא", /\/$/.test(s.path) && /view=works/.test(s.q) && /cat=showers/.test(s.q) && /lang=fr/.test(s.q) && s.fs && !s.home && s.wv && s.vis === "showers" && s.h1 === "Nos réalisations" && s.title === "Nos réalisations | Alum Elbaz" && s.y === 0 && s.lang === "fr", s);
    await p.evaluate(() => document.querySelector("#wv .gcat:not([hidden]) .zoom").click()); await sleep(800);
    s = await p.evaluate(() => ({ fs: !!document.fullscreenElement, open: document.getElementById("lb").open, n: document.getElementById("lb-n").textContent, src: document.getElementById("lb-img").getAttribute("src") }));
    check("בית fr: הגדלת תמונה מתוך כל העבודות נשארת במסך מלא ומדפדפת בתוך התחום", s.fs && s.open && /^1 \/ \d+$/.test(s.n) && /showers-001\.webp$/.test(s.src), s);
    await p.click(".lb-x"); await sleep(500);
    await p.evaluate(() => document.querySelector('#wv .chip[data-cat="pergolas"]').click()); await sleep(300); s = await vs();
    check("בית fr: החלפת תחום בתוך העמוד שומרת על התצוגה ועל מסך מלא", s.fs && s.wv && s.vis === "pergolas" && /view=works/.test(s.q) && /cat=pergolas/.test(s.q), s);
    await p.evaluate(() => document.querySelector("#wv .back").click()); await sleep(500); s = await vs();
    check("בית fr: 'חזרה לעמוד הבית' מחזיר את עמוד הבית בלי לצאת ממסך מלא", s.fs && s.home && !s.wv && !/view=|cat=/.test(s.q) && /lang=fr/.test(s.q) && /^Alum Elbaz/.test(s.title), s);
    await p.goBack(); await sleep(600); s = await vs();
    check("בית fr: כפתור 'אחורה' של הדפדפן מחזיר לתצוגת העבודות", s.wv && !s.home && s.vis === "pergolas", s);
    await p.evaluate(() => { const a = [...document.querySelectorAll('.nav .links a')].find(x => x.getAttribute("href") === "#contact"); a.click(); }); await sleep(900); s = await vs();
    check("בית fr: קישור בתפריט מתוך תצוגת העבודות חוזר לעמוד הבית", s.home && !s.wv, s);
    await p.browserContext().close();
    p = await open("index.html?view=works&cat=doors", 390, 844); s = await p.evaluate(() => ({ home: !document.getElementById("main").hidden, vis: [...document.querySelectorAll("#wv .gcat:not([hidden])")].map(x => x.dataset.g).join(), title: document.title, over: document.documentElement.scrollWidth > innerWidth + 1 }));
    check("בית: כניסה ישירה לקישור של תצוגת העבודות פותחת את התחום הנכון", !s.home && s.vis === "doors" && s.title === "העבודות שלנו | אלום אלבז" && !s.over, s);
    await axe(p, "עמוד הבית בתצוגת העבודות");
    await p.browserContext().close(); }
  // ----- מסך מלא + אינסטגרם -----
  for (const [w, h, lang] of [[1440, 900, "he"], [390, 844, "fr"], [820, 1180, "en"]]) {
    p = await open("index.html" + (lang === "he" ? "" : "?lang=" + lang), w, h);
    s = await p.evaluate(() => { const b = document.getElementById("fsb"), r = b.getBoundingClientRect(), ig = document.querySelector(".fab.ig").getBoundingClientRect(), wa = document.querySelector(".fab.wa").getBoundingClientRect(); const hit = (a, c) => !(a.right <= c.left || a.left >= c.right || a.bottom <= c.top || a.top >= c.bottom); const others = [...document.querySelectorAll(".nav a,.nav button,.hero .btn,.hero h1,.hero p")].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()); return { shown: !b.hidden && r.width > 0, left: r.left, top: r.top, h: r.height, txt: b.textContent.trim(), pressed: b.getAttribute("aria-pressed"), cover: others.some(o => hit(r, o) || hit(ig, o)), igAbove: ig.bottom <= wa.top && Math.abs(ig.left - wa.left) < 1, igHref: document.querySelector(".fab.ig").href, igLabel: document.querySelector(".fab.ig").getAttribute("aria-label") }; });
    check("מסך מלא " + lang + " " + w + ": הכפתור מוצג בשמאל למעלה ולא מכסה דבר; אינסטגרם מעל WhatsApp", s.shown && s.left === 16 && s.top === 88 && s.h >= 44 && s.txt === { he: "מסך מלא", fr: "Plein écran", en: "Full screen" }[lang] && s.pressed === "false" && !s.cover && s.igAbove && s.igHref === "https://www.instagram.com/alumelbazltd" && !(lang !== "he" && /[א-ת]/.test(s.igLabel)), s);
    await p.evaluate(() => scrollTo({ top: 1500, behavior: "instant" })); await sleep(300);
    s = await p.evaluate(() => { const r = document.getElementById("fsb").getBoundingClientRect(), ig = document.querySelector(".fab.ig").getBoundingClientRect(); return { top: r.top, left: r.left, igIn: ig.bottom <= innerHeight && ig.top > 0 }; });
    check("מסך מלא " + lang + ": הכפתור וכפתור האינסטגרם נשארים במקום בגלילה", s.top === 88 && s.left === 16 && s.igIn, s);
    await p.click("#fsb"); await sleep(900);
    s = await p.evaluate(() => ({ fs: !!document.fullscreenElement, txt: document.getElementById("fsb").textContent.trim(), pressed: document.getElementById("fsb").getAttribute("aria-pressed") }));
    check("מסך מלא " + lang + ": לחיצה נכנסת למסך מלא והכפתור מתחלף ליציאה", s.fs && s.pressed === "true" && s.txt === { he: "יציאה ממסך מלא", fr: "Quitter le plein écran", en: "Exit full screen" }[lang], s);
    if (lang === "he") { await p.click('.langs [data-lang="en"]'); await sleep(400); s = await p.evaluate(() => document.getElementById("fsb").textContent.trim()); check("מסך מלא: החלפת שפה בזמן מסך מלא שומרת על הכיתוב הנכון", s === "Exit full screen", s); }
    await p.click("#fsb"); await sleep(900);
    s = await p.evaluate(() => ({ fs: !!document.fullscreenElement, pressed: document.getElementById("fsb").getAttribute("aria-pressed") }));
    check("מסך מלא " + lang + ": לחיצה שנייה יוצאת ממסך מלא", !s.fs && s.pressed === "false", s);
    await p.browserContext().close(); }
  p = await open("index.html", 390, 844); await p.click(".menu-btn"); await sleep(300);
  s = await p.evaluate(() => getComputedStyle(document.getElementById("fsb")).display);
  check("מסך מלא: הכפתור מוסתר כשתפריט הטלפון פתוח", s === "none", s); await p.browserContext().close();
  // ----- כפתור "מתעניין" וקישור ישיר לתמונה -----
  p = await open("index.html?view=works&cat=showers&pic=12", 390, 844); await sleep(900);
  s = await p.evaluate(() => { const a = document.getElementById("lb-wa"), r = a.getBoundingClientRect(), im = document.getElementById("lb-img").getBoundingClientRect(); return { open: document.getElementById("lb").open, src: document.getElementById("lb-img").getAttribute("src"), href: a.getAttribute("href"), txt: decodeURIComponent(a.getAttribute("href").split("?text=")[1] || ""), rel: a.rel, inView: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && r.height >= 44, clear: im.bottom <= r.top + 1 }; });
  check("קישור ישיר ?cat=showers&pic=12 פותח את התמונה מוגדלת", s.open && /showers-012\.webp$/.test(s.src), s);
  check("כפתור 'מתעניין': הודעת WhatsApp עם התחום, מספר התמונה וקישור אליה, בתוך המסך ומתחת לתמונה", /^https:\/\/wa\.me\/972543547192\?text=/.test(s.href) && s.txt.split("\n").length === 3 && /מקלחונים, תמונה 12$/.test(s.txt.split("\n")[1]) && s.txt.split("\n")[2] === "https://alum-elbaz.co.il/?view=works&cat=showers&pic=12" && /noopener/.test(s.rel) && s.inView && s.clear, s);
  await p.keyboard.press("ArrowLeft"); await sleep(500);
  s = await p.evaluate(() => decodeURIComponent(document.getElementById("lb-wa").getAttribute("href")));
  check("כפתור 'מתעניין': הקישור מתעדכן כשמדפדפים לתמונה הבאה", /pic=13$/.test(s) && /תמונה 13\n/.test(s), s);
  await axe(p, "תמונה מוגדלת עם כפתור מתעניין");
  await p.browserContext().close();
  p = await open("index.html?view=works&cat=showers&pic=9999", 800, 700); await sleep(600);
  check("קישור ישיר למספר תמונה שלא קיים: לא נפתח כלום ואין שגיאה", await p.evaluate(() => !document.getElementById("lb").open && !document.getElementById("wv").hidden));
  await p.browserContext().close();
  // ----- לוגו -----
  for (const w of [320, 390, 1440]) { p = await open("index.html", w, 800); await scrollAll(p);
    s = await p.evaluate(() => { const m = document.querySelector(".logo img"), f = document.querySelector("footer .brand img"), r = m.getBoundingClientRect(); return { mark: m.complete && m.naturalWidth > 0, h: Math.round(r.height), inNav: r.top >= 0 && r.bottom <= 80, full: f.complete && f.naturalWidth > 0, fw: Math.round(f.getBoundingClientRect().width), name: document.querySelector(".logo").textContent.trim() }; });
    check("לוגו ברוחב " + w + ": הסמל בניווט והלוגו המלא בתחתית נטענים", s.mark && s.h === 52 && s.inNav && s.full && s.fw >= 180 && s.name === "ALUM ELBAZ", s);
    if (w === 1440) { await p.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" })); await sleep(500); await p.screenshot({ path: path.join(SHOTS, "site_footer_logo.png") }); }
    await p.browserContext().close(); }
  // ----- מדידת שימוש (GoatCounter) -----
  p = await open("index.html", 1440, 900);
  s = await p.evaluate(async () => {
    const got = [], g = window.goatcounter, url = g.url({ path: "x", event: true }), filt = g.filter();
    g.count = v => got.push(v.path + (v.event ? "" : "!"));
    document.addEventListener("click", e => { if (e.target.closest("a[href^='https://'],a[href^='tel:'],a[href^='mailto:']")) e.preventDefault(); });
    const cl = sel => { const el = document.querySelector(sel); if (el) el.click(); else got.push("MISSING " + sel); };
    cl("#top a[href^='https://wa.me/']"); cl("#contact a[href^='tel:']"); cl("#contact a[href^='mailto:']"); cl("#contact a[href*='instagram']"); cl(".fab.ig"); cl("#contact a[href*='easy.co.il']");
    cl(".langs button[data-lang='fr']"); cl("header a[href='#services']"); cl("a.more"); cl(".chip[data-cat='showers']"); cl("#g-showers .zoom"); cl(".lb-next"); cl("#lb-wa");
    document.querySelector("video:not(#herofilm)").dispatchEvent(new Event("play"));
    let blocked = 0; document.addEventListener("securitypolicyviolation", () => blocked++);
    try { await fetch("https://example.com/count?p=x", { mode: "no-cors" }); } catch (e) {}
    await new Promise(r => setTimeout(r, 300));
    return { got, url, filt, blocked, tag: document.querySelectorAll("script[data-goatcounter]").length };
  });
  check("מדידה: כל לחיצה חשובה נרשמת בשם הנכון", s.got.length === 14 && s.got.slice(0, 10).join(",") === "wa-hero,tel-contact,mail,ig-contact,ig-float,easy,lang-fr,nav-services,cat-windows,cat-showers" && /^photo-showers-\d+$/.test(s.got[10]) && /^photo-showers-\d+$/.test(s.got[11]) && s.got[10] !== s.got[11] && s.got[12] === s.got[11].replace("photo-", "wa-photo-") && /^video-[a-z]+-\d+$/.test(s.got[13]), s.got);
  check("מדידה: נשלחת רק לכתובת של GoatCounter, לא נספרת בסביבת הבדיקה, ושליחה לאתר אחר נחסמת", s.tag === 1 && /^https:\/\/[a-z0-9-]+\.goatcounter\.com\/count\?p=x&/.test(s.url) && /&e=true&/.test(s.url) && s.filt === "localhost" && s.blocked >= 1, s);
  await p.browserContext().close();
  // ----- עמוד מעקב ההזמנה (הכניסה עצמה נבדקת מול אמולטור, בבדיקות הפרטיות) -----
  for (const lang of ["he", "en", "fr"]) for (const [w, h] of [[320, 640], [390, 844], [900, 1000], [1440, 900]]) {
    p = await open("track.html?lang=" + lang, w, h, { reduce: true });
    await p.waitForFunction('!document.getElementById("tr-in").hidden', { timeout: 20000 }).catch(() => {});
    s = await p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll(".langs,script").forEach(e => e.remove());
      const vis = id => document.getElementById(id).getClientRects().length > 0;
      return { heb: document.documentElement.lang === "he" ? [] : (c.textContent.match(/[א-ת]{2,}/g) || []).slice(0, 5), form: vis("tr-in"), hid: ["tr-code", "tr-out", "tr-load", "tr-err"].filter(vis), bg: getComputedStyle(document.getElementById("tr-gate")).backgroundColor, title: document.title,
        small: [...document.querySelectorAll(".trk button, .trk input, .trk a.btn")].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 44).length,
        fabs: [...document.querySelectorAll(".fab.sh,.fab.ig")].filter(e => e.getClientRects().length).length }; });
    const o = await overflow(p);
    check("מעקב " + lang + " " + w + ": טופס הטלפון מוצג לבד, אין גלישה, אין שארית עברית, כפתורים בגודל מגע", s.form && !s.hid.length && s.bg === "rgb(255, 255, 255)" && o.over <= 1 && !o.cut.length && !s.heb.length && !s.small && !s.fabs && (lang === "he" ? /מעקב הזמנה/ : lang === "en" ? /Order tracking/ : /Suivi de commande/).test(s.title), { s, o });
    if (w === 390 || w === 1440) await axe(p, "מעקב " + lang + " " + w);
    if (lang === "fr" && w === 390) { await p.type("#tr-phone", "123"); await p.click("#tr-send"); await sleep(400);
      s = await p.evaluate(() => ({ t: document.getElementById("tr-err").textContent, vis: document.getElementById("tr-err").getClientRects().length > 0 }));
      check("מעקב: מספר לא תקין מציג שגיאה בשפת העמוד, בלי פנייה לרשת", s.vis && /pas valide/.test(s.t), s); }
    await p.browserContext().close();
  }
  { const h = fs.readFileSync(path.join(__dirname, "..", "track.html"), "utf8"), csp = (/Content-Security-Policy" content="([^"]*)"/.exec(h) || [])[1] || "", idx = (/Content-Security-Policy" content="([^"]*)"/.exec(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8")) || [])[1] || "";
    check("מעקב: ה-CSP מתיר רק את Firebase ו-reCAPTCHA, בלי כתובות מקומיות, ושאר העמודים מתירים רק את Firebase", /identitytoolkit\.googleapis\.com/.test(csp) && !/127\.0\.0\.1|localhost|unsafe/.test(csp) && /default-src 'none'/.test(csp) && /noindex/.test(h) && !/recaptcha|frame-src|gstatic|127\.0\.0\.1|localhost|unsafe/.test(idx) && (idx.match(/https:\/\/[^ ;]+/g) || []).every(u => /^https:\/\/((identitytoolkit|securetoken|firestore)\.googleapis\.com|alumelbaz\.goatcounter\.com\/count)$/.test(u)), csp); }
  // ----- עמוד ההדמיה התלת-ממדית -----
  for (const lang of ["he", "en", "fr"]) for (const [w, h] of [[320, 640], [390, 844], [900, 1000], [1440, 900]]) {
    p = await open("sim.html?lang=" + lang, w, h, { reduce: true });
    const okEng = await p.waitForFunction("window.__sim", { timeout: 120000 }).then(() => true).catch(() => false);
    s = await p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll(".langs,script").forEach(e => e.remove());
      return { heb: document.documentElement.lang === "he" ? [] : (c.textContent.match(/[א-ת]{2,}/g) || []).slice(0, 5), hebAttr: document.documentElement.lang === "he" ? [] : [...document.querySelectorAll("[aria-label],[title]")].map(e => (e.getAttribute("aria-label") || "") + (e.getAttribute("title") || "")).filter(t => /[א-ת]/.test(t)).slice(0, 3),
        sw: document.querySelectorAll("#sim-c .sw").length, bar: !document.getElementById("sim-bar").hidden, load: document.getElementById("sim-load").hidden, no: document.getElementById("sim-no").hidden, title: document.title, small: [...document.querySelectorAll(".simp button, .simp input, #sim-wa")].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 40).length }; });
    const o = await overflow(p);
    check("הדמיה " + lang + " " + w + ": המנוע נטען, 46 גוונים, אין גלישה, אין שארית עברית, כפתורים בגודל מגע", okEng && s.sw === 46 && s.bar && s.load && s.no && o.over <= 1 && !o.cut.length && !s.heb.length && !s.hebAttr.length && !s.small, { s, o });
    if (w === 390 || w === 1440) await axe(p, "הדמיה " + lang + " " + w);
    await p.browserContext().close();
  }
  p = await open("sim.html?p=ws&s=9000&n=3&w=240&h=130&c=40I&d=toright&g=frost&b=1", 390, 844, { reduce: true }); await p.waitForFunction("window.__sim", { timeout: 120000 });
  s = await p.evaluate(() => ({ p: document.querySelector('#sim-p [aria-pressed="true"]').dataset.v, ser: document.querySelector('#sim-s [aria-pressed="true"]').dataset.v, n: document.querySelector('#sim-n [aria-pressed="true"]').dataset.v, w: document.getElementById("sim-w").value, c: document.querySelector('#sim-c [aria-pressed="true"]').dataset.v, d: document.querySelector('#sim-d [aria-pressed="true"]').dataset.v, g: document.querySelector('#sim-g [aria-pressed="true"]').dataset.v, b: document.querySelector('#sim-b [aria-pressed="true"]').dataset.v, info: window.__sim.info(), wa: decodeURIComponent(document.getElementById("sim-wa").href.split("text=")[1]) }));
  check("הדמיה: קישור משחזר את כל הבחירות (מוצר, כנפיים, מידות, צבע, כיוון, זכוכית, ארגז)", s.p === "ws" && s.ser === "9000" && s.n === "3" && s.w === "240" && s.c === "40I" && s.d === "toright" && s.g === "frost" && s.b === "1" && s.info.wings === 3 && s.info.op === "slide", s);
  check("הדמיה: הודעת הוואטסאפ כוללת תיאור, צבע וקישור משחזר לאתר", s.wa.split("\n").length === 6 && /^ידית: שקועה, שחור$/.test(s.wa.split("\n")[3]) && /עם תריס גלילה חשמלי, הפעלה מימין/.test(s.wa) && /חלון הזזה, קליל 9000, 3 כנפיים, 240×130/.test(s.wa) && /גרפיט גס · 40I/.test(s.wa) && /^https:\/\/alum-elbaz\.co\.il\/sim\.html\?p=ws&s=9000&n=3&w=240&h=130&c=40I&d=toright&g=frost&b=1$/.test(s.wa.split("\n")[5]), s.wa);
  s = await p.evaluate(() => ({ shut: !document.getElementById("sim-shut").hidden, op: !document.getElementById("sim-fo").hidden, info: window.__sim.info() }));
  await p.click("#sim-shut"); await p.evaluate(() => window.__sim.whenIdle());
  s.down = await p.evaluate(() => ({ d: window.__sim.info().shutterDown, pressed: document.getElementById("sim-shut").getAttribute("aria-pressed") }));
  await p.evaluate(() => { document.querySelector('#sim-p [data-v="vit"]').click(); document.querySelector('#sim-b [data-v="1"]').click(); document.querySelector('#sim-o [data-v="rope"]').click(); document.querySelector('#sim-os [data-v="left"]').click(); });
  s.vit = await p.evaluate(() => ({ q: location.search, sh: window.__sim.info().shutter, wa: decodeURIComponent(document.getElementById("sim-wa").href.split("text=")[1]) }));
  check("הדמיה: תריס גלילה בכל מוצר (גם ויטרינה), כפתור הורדה והרמה, והפעלה חשמלית או ידנית שנכנסת לקישור ולהודעה", s.shut && s.op && s.info.shutter && s.down.d === 1 && s.down.pressed === "true" && s.vit.sh && /b=1&o=rope&os=left/.test(s.vit.q) && /ידני \(רצועה\), הפעלה משמאל/.test(s.vit.wa), s);
  await p.evaluate(() => document.querySelector('#sim-p [data-v="ws"]').click());
  await p.click("#sim-open"); await p.evaluate(() => window.__sim.whenIdle());
  await p.evaluate(() => document.querySelector('#sim-p [data-v="wh"]').click());
  s = await p.evaluate(() => ({ open: document.getElementById("sim-open").getAttribute("aria-pressed"), tilt: !document.getElementById("sim-tilt").hidden, dir: document.getElementById("sim-fd").hidden, n: [...document.querySelectorAll("#sim-n .chip")].filter(b => !b.hidden).map(b => b.dataset.v).join(","), q: location.search, info: window.__sim.info() }));
  check("הדמיה: החלפת מוצר מעדכנת את הפקדים (חלון ציר: קיפ מוצג, כיוון הזזה מוסתר, כנפיים 0/1/2) ואת הכתובת", s.tilt && s.dir && s.n === "0,1,2" && s.info.canTilt && /p=wh&s=4500&n=1/.test(s.q) && s.open === "false", s);
  s = await p.evaluate(() => { document.querySelector('#sim-p [data-v="vit"]').click(); const n = [...document.querySelectorAll("#sim-n .chip")].filter(b => !b.hidden).map(b => b.dataset.v).join(","); const ser = [...document.querySelectorAll("#sim-s .chip")].filter(b => !b.hidden).map(b => b.dataset.v).join(","); document.querySelector('#sim-s [data-v="2200"]').click(); return { n, ser, q: location.search, wa: decodeURIComponent(document.getElementById("sim-wa").href.split("text=")[1]) }; });
  check("הדמיה: בוויטרינה אין 6 כנפיים, ואפשר לבחור סדרת פרופיל שנכנסת לקישור ולהודעה", s.n === "2,3,4" && s.ser === "9000,9200,9400,2200,7300" && /s=2200/.test(s.q) && /קליל 2200/.test(s.wa), s);
  await p.browserContext().close();
  p = await open('sim.html?p=<img src=x onerror=alert(1)>&n=99&w=999999&h=-5&c="><script>alert(1)</script>&d=javascript:alert(1)&g=zz', 390, 844, { reduce: true }); await p.waitForFunction("window.__sim", { timeout: 120000 });
  s = await p.evaluate(() => ({ q: location.search, imgs: document.querySelectorAll('img[src="x"]').length, scripts: [...document.scripts].filter(x => !x.src).length, wa: decodeURIComponent(document.getElementById("sim-wa").href.split("text=")[1]), w: document.getElementById("sim-w").value }));
  check("הדמיה: ערכים זרים בכתובת מנוטרלים (רשימה סגורה וטווח מספרים), שום קוד לא נכנס לדף או להודעה", s.q === "?p=vit&s=9000&n=4&w=600&h=200&c=95F&d=center" && !s.imgs && !s.scripts && !/[<>]|javascript|script/i.test(s.wa) && s.w === "600", s);
  await p.browserContext().close();
  // מוצרים מיוחדים: קשתות, תריס רפפות ופרגולות. כל אחד: הפקדים הנכונים, מפרט בהודעה, קישור משחזר, תנועה, ובלי עברית בתרגום
  for (const lang of ["he", "en", "fr"]) {
    p = await open("sim.html?p=arw&a=point&lang=" + lang, 390, 844, { reduce: true }); await p.waitForFunction("window.__sim", { timeout: 120000 });
    s = await p.evaluate(async () => { const o = {}, pick = (g, v) => document.querySelector("#sim-" + g + ' [data-v="' + v + '"]').click(), vis = () => [...document.querySelectorAll(".sim-panel fieldset")].filter(f => !f.hidden && f.id).map(f => f.id.replace("sim-", "")).join(), bar = () => [...document.querySelectorAll("#sim-bar button")].filter(b => !b.hidden && b.id).map(b => b.id.replace("sim-", "")).join();
      const snap = async k => { const c = document.getElementById("sim-cv"); if (document.getElementById("sim-open").getAttribute("aria-pressed") !== "true") document.getElementById("sim-open").click(); await window.__sim.whenIdle(); o[k] = { vis: vis(), bar: bar(), mv: window.__sim.info().movable, open: window.__sim.info().open, q: location.search.replace(/&lang=\w+/, ""), wa: decodeURIComponent(document.getElementById("sim-wa").href.split("text=")[1]).split("\n"), over: document.documentElement.scrollWidth - innerWidth }; };
      await snap("arw"); pick("p", "ard"); pick("a", "round"); await snap("ard"); pick("p", "lou"); document.getElementById("sim-shut").click(); await window.__sim.whenIdle(); o.down = window.__sim.info().shutterDown; await snap("lou");
      pick("p", "pal"); pick("sp", "rods"); pick("sl", "wood"); await snap("pal"); pick("p", "pel"); pick("cl", "gray"); await snap("pel"); pick("rf", "louver"); await snap("pl2"); pick("p", "vit"); await snap("vit"); pick("d", "center"); pick("p", "pel"); pick("p", "vit"); o.keep = location.search; return o; });
    const all = JSON.stringify(s), W = "f-a,fs,fn,fg,fh,fhf";
    check("הדמיה " + lang + ": קשתות, תריס רפפות ופרגולות מציגים את הפקדים הנכונים, נפתחים ונשמרים בקישור", s.arw.vis === W && s.ard.vis === W && s.lou.vis === "fs,fn,fg" && s.pal.vis === "f-sp,f-sl" && s.pel.vis === "f-rf,f-cl" && s.pl2.vis === "f-rf" && !/f-/.test(s.vit.vis)
      && s.lou.bar === "open,shut,night" && s.down === 1 && !s.pal.mv && s.pal.bar === "night" && ["arw", "ard", "lou", "pel", "pl2", "vit"].every(k => s[k].mv && s[k].open === 1) && /p=arw&.*a=point/.test(s.arw.q) && /p=ard&.*a=round/.test(s.ard.q) && /^\?p=pal&w=450&h=260&dp=320&c=95F&sp=rods&sl=wood$/.test(s.pal.q) && /rf=fabric&cl=gray$/.test(s.pel.q) && /rf=louver$/.test(s.pl2.q) && !/[?&](a|rf|dp|sp)=/.test(s.vit.q) && /d=center/.test(s.keep), all);
    check("הדמיה " + lang + ": הודעת הצעת המחיר מתארת את המוצר המיוחד, בשפה הנכונה", Object.keys(s).every(k => k === "down" || k === "keep" || s[k].over <= 0) && (lang === "he" ? /^פרגולת אלומיניום, 450×320 ס״מ, גובה 260 ס״מ$/.test(s.pal.wa[1]) && s.pal.wa[2] === "נשיאה: תלויה במוטות" && s.arw.wa[2] === "צורת הקשת: אלאדין (מחודדת)" : !/[א-ת]/.test(all)), [s.pal.wa, s.arw.wa]);
    await axe(p, "הדמיה, מוצרים מיוחדים " + lang); await p.close();
    p = await open("sim.html?p=pel&w=600&h=290&dp=400&c=K001&rf=fabric&cl=dark&lang=" + lang, 390, 844, { reduce: true }); await p.waitForFunction("window.__sim", { timeout: 120000 });
    s = await p.evaluate(() => ({ q: location.search, dp: document.getElementById("sim-dp").value, cl: document.querySelector('#sim-cl [aria-pressed="true"]').dataset.v, lab: !document.getElementById("sim-ldp").hidden }));
    check("הדמיה " + lang + ": קישור של פרגולה משחזר מידות, עומק וגוון בד", /p=pel&w=600&h=290&dp=400&c=K001&rf=fabric&cl=dark/.test(s.q) && s.dp === "400" && s.cl === "dark" && s.lab, s); await p.close();
  }
  p = await open('sim.html?p=pel&rf=<img src=x>&cl="><script>&dp=99999&a=zz&sp=javascript:', 390, 844, { reduce: true }); await p.waitForFunction("window.__sim", { timeout: 120000 });
  s = await p.evaluate(() => ({ q: location.search, img: document.querySelectorAll('img[src="x"]').length })); check("הדמיה: ערכים זרים באפשרויות החדשות נדחים", /^\?p=pel&w=450&h=270&dp=500&c=95F&rf=fabric&cl=cream$/.test(s.q) && s.img === 0, s); await p.close();
  // תמונה לשיתוף, ותמונות הערב שנטענות רק לפי דרישה
  for (const lang of ["he", "fr"]) {
    p = await open("sim.html?p=ws&c=40I&lang=" + lang, 390, 844, { reduce: true }); await p.waitForFunction("window.__sim", { timeout: 120000 }); await sleep(600);
    s = await p.evaluate(async () => { const names = () => performance.getEntriesByType("resource").map(r => r.name).filter(n => /_eve/.test(n)).length, out = { eve0: names() };
      const mm = window.matchMedia; window.matchMedia = q => /coarse/.test(q) ? { matches: true } : mm.call(window, q);
      navigator.canShare = () => true; navigator.share = d => { window.__sh = d; return Promise.resolve(); };
      out.d0 = document.getElementById("sim-direct").hidden; out.one = !document.getElementById("sim-shot"); document.getElementById("sim-wa").click(); for (let i = 0; i < 50 && !window.__sh; i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 100)); out.d1 = !document.getElementById("sim-direct").hidden; out.same = !!window.__sh && decodeURIComponent(document.getElementById("sim-direct-a").href.split("text=")[1]) === window.__sh.text;
      const f = window.__sh && window.__sh.files[0]; if (f) { const bm = await createImageBitmap(f), c = document.createElement("canvas"); c.width = bm.width; c.height = bm.height; const x = c.getContext("2d"); x.drawImage(bm, 0, 0); const px = x.getImageData(0, 0, bm.width, bm.height - 250).data; let sum = 0; for (let i = 0; i < px.length; i += 4000) sum += px[i]; out.w = bm.width; out.lum = sum / (px.length / 4000); out.type = f.type; out.kb = f.size >> 10; out.text = window.__sh.text; }
      document.getElementById("sim-night").click(); await window.__sim.whenIdle(); out.eve1 = names(); out.time = window.__sim.info().time; out.busy = document.getElementById("sim-night").hasAttribute("aria-busy"); return out; });
    check("הדמיה " + lang + ": הצעת מחיר בטלפון משתפת תמונה לא ריקה עם המפרט וקישור משחזר, ואחריה קישור לצ'אט ישיר", s.one && s.d0 && s.d1 && s.same && s.w === 1200 && s.lum > 60 && s.type === "image/jpeg" && /https:\/\/alum-elbaz\.co\.il\/sim\.html\?p=ws&s=7000/.test(s.text) && (lang === "he" || !/[א-ת]/.test(s.text)), s);
    check("הדמיה " + lang + ": תמונות הערב לא נטענות בכניסה, ונטענות בלחיצה על ערב", s.eve0 === 0 && s.eve1 === 2 && s.time === "evening" && !s.busy, s);
    await p.browserContext().close();
  }
  p = await open("sim.html?p=ws", 1440, 900, { reduce: true }); await p.waitForFunction("window.__sim", { timeout: 120000 });
  s = await p.evaluate(async () => { const o = { note: !document.getElementById("sim-paste").hidden, order: [] }; let ok = true;
    const go = async () => { o.url = ""; document.getElementById("sim-wa").click(); for (let i = 0; i < 60 && !o.url; i++) await new Promise(r => setTimeout(r, 100)); await new Promise(r => setTimeout(r, 50)); };
    navigator.clipboard.write = async it => { const b = await it[0].getType("image/png"); if (!ok) throw new Error("x"); o.kb = b.size >> 10; o.order.push("copy"); }; window.open = u => { o.url = u; o.order.push("open"); return {}; };
    await go(); o.url1 = decodeURIComponent(o.url); o.busy = document.getElementById("sim-wa").hasAttribute("aria-busy"); ok = false; await go(); o.url2 = o.url; o.note2 = !document.getElementById("sim-paste").hidden; return o; });
  check("הדמיה במחשב: הצעת מחיר מעתיקה את התמונה ופותחת וואטסאפ ווב בצ'אט שלנו עם המפרט", s.note && s.kb > 50 && s.order.join() === "copy,open,open" && /^https:\/\/web\.whatsapp\.com\/send\?phone=972543547192&text=.*[\s\S]*sim\.html\?p=ws/.test(s.url1) && !s.busy, s);
  check("הדמיה במחשב: גם כשההעתקה נכשלת וואטסאפ נפתח עם המפרט", /^https:\/\/web\.whatsapp\.com\//.test(s.url2) && !s.note2, s);
  await p.browserContext().close();
  { const ctx = await browser.createBrowserContext(); p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844 });
    await p.evaluateOnNewDocument(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); }; });
    await p.goto(BASE + "sim.html", { waitUntil: "networkidle2" }); await sleep(800);
    s = await p.evaluate(() => ({ no: !document.getElementById("sim-no").hidden, load: document.getElementById("sim-load").hidden, cv: document.getElementById("sim-cv").hidden, eng: typeof AE3D, wa: document.getElementById("sim-wa").href.indexOf("https://wa.me/972543547192") === 0 }));
    check("הדמיה בלי WebGL: הודעה ברורה, המנוע לא נטען, וכפתור הוואטסאפ עדיין עובד", s.no && s.load && s.cv && s.eng === "undefined" && s.wa, s); await ctx.close(); }
  // ----- עמוד מניפת הגוונים -----
  for (const [lang, w, h] of [["he", 1440, 900], ["en", 390, 844], ["fr", 320, 700]]) {
    p = await open("colors.html?lang=" + lang, w, h, { reduce: true });
    const okFan = await p.waitForFunction("window.__fan", { timeout: 120000 }).then(() => true).catch(() => false); await sleep(900);
    s = await p.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth + 1, houses: document.querySelectorAll("#fan-h .chip").length, on: [...document.querySelectorAll('#fan-h .chip[aria-pressed="true"]')].map(b => b.dataset.v).join(), list: document.querySelectorAll("#fan-list .fsw").length, load: document.getElementById("fan-load").hidden, no: document.getElementById("fan-no").hidden, info: document.getElementById("fan-info").hidden, title: document.title, cvH: document.getElementById("fan-cv").getBoundingClientRect().height,
      small: [...document.querySelectorAll("#fan-h .chip,#fan-list .fsw")].filter(b => b.getBoundingClientRect().height < 44).length,
      he: document.documentElement.lang === "he" ? 0 : [...document.querySelectorAll("main *")].filter(e => e.children.length === 0 && /[א-ת]/.test(e.textContent + (e.getAttribute("aria-label") || ""))).length }));
    check("מניפה " + lang + " " + w + ": המניפה נטענת, חמישה בתי צבע, רשימת הגוונים של הבית, בלי גלילה לרוחב ובלי עברית בתרגום", okFan && !s.over && s.houses === 5 && s.on === "present" && s.list === 13 && s.load && s.no && s.info && s.cvH > 200 && s.small === 0 && s.he === 0 && (lang === "he" || !/[א-ת]/.test(s.title)), s);
    await p.evaluate(() => document.querySelector('#fan-list .fsw[data-v="40I"]').click()); await sleep(500);
    s = await p.evaluate(() => ({ info: !document.getElementById("fan-info").hidden, name: document.getElementById("fan-name").textContent, code: document.getElementById("fan-code").textContent, fin: document.getElementById("fan-fin").textContent, sim: document.getElementById("fan-sim").getAttribute("href"), wa: decodeURIComponent(document.getElementById("fan-wa").getAttribute("href")), rel: document.getElementById("fan-wa").rel, q: location.search, sel: window.__fan.selected(), back: !document.getElementById("fan-back").hidden, pressed: document.querySelectorAll('#fan-list .fsw[aria-pressed="true"]').length }));
    check("מניפה " + lang + ": בחירת גוון מציגה שם, קוד וגימור, מסמנת אותו במניפה ומכינה קישור להדמיה ולוואטסאפ", s.info && s.name === { he: "גרפיט גס", en: "Rough Graphite", fr: "Graphite brut" }[lang] && s.code === "40I" && /IRON/.test(s.fin) && /^sim\.html\?c=40I/.test(s.sim) && /^https:\/\/wa\.me\/972543547192\?text=/.test(s.wa) && /\(40I\)\nhttps:\/\/alum-elbaz\.co\.il\/colors\.html\?c=40I$/.test(s.wa) && /noopener/.test(s.rel) && /c=40I/.test(s.q) && s.sel === 4 && s.back && s.pressed === 1, s);
    await axe(p, "עמוד המניפה " + lang, "#fan-cv");
    await p.evaluate(() => document.getElementById("fan-back").click()); await sleep(300);
    await p.evaluate(() => document.querySelector('#fan-h .chip[data-v="forest"]').click()); await sleep(500);
    s = await p.evaluate(() => ({ info: document.getElementById("fan-info").hidden, list: document.querySelectorAll("#fan-list .fsw").length, q: location.search, sel: window.__fan.selected(), ht: document.getElementById("fan-ht").textContent }));
    check("מניפה " + lang + ": 'חזרה למניפה' סוגר את הגוון, והחלפת בית צבע מחליפה את המניפה ואת הרשימה", s.info && s.list === 6 && /h=forest/.test(s.q) && !/c=/.test(s.q) && s.sel === -1 && s.ht.length > 3, s);
    await p.browserContext().close(); }
  p = await open("colors.html?c=74I", 1440, 900, { reduce: true }); await p.waitForFunction("window.__fan", { timeout: 120000 }).catch(() => {}); await sleep(900);
  s = await p.evaluate(() => { const c = document.getElementById("fan-cv").getBoundingClientRect(); return { on: document.querySelector('#fan-h .chip[aria-pressed="true"]').dataset.v, name: document.getElementById("fan-name").textContent, sel: window.__fan.selected(), x: c.left + c.width / 2, y: c.top + c.height / 2 }; });
  check("מניפה: קישור ישיר ?c=74I פותח את הבית הנכון עם הגוון נבחר", s.on === "free" && s.name === "פלדה חלודה" && s.sel === 2, s);
  await p.mouse.click(s.x, s.y); await sleep(500);
  const cl = await p.evaluate(() => ({ sel: window.__fan.selected(), info: document.getElementById("fan-info").hidden }));
  check("מניפה: לחיצה על המניפה כשגוון פתוח מחזירה למניפה", cl.sel === -1 && cl.info, cl); await p.browserContext().close();
  p = await open("colors.html?h=neutral", 1440, 900, { reduce: true }); await p.waitForFunction("window.__fan", { timeout: 120000 }).catch(() => {}); await sleep(1200);
  { const hit = await p.evaluate(() => { const c = document.getElementById("fan-cv").getBoundingClientRect(); return { x: c.left + c.width * 0.5, y: c.top + c.height * 0.6 }; }); await p.mouse.click(hit.x, hit.y); await sleep(600);
    s = await p.evaluate(() => ({ sel: window.__fan.selected(), info: !document.getElementById("fan-info").hidden, code: document.getElementById("fan-code").textContent, q: location.search }));
    check("מניפה: לחיצה על פס במניפה התלת-ממדית בוחרת גוון ומציגה את הפרטים שלו", s.sel >= 0 && s.info && /^(K001|\d+[FI])$/.test(s.code) && s.q.indexOf("c=" + s.code) >= 0, s); }
  await p.browserContext().close();
  p = await open('colors.html?h=<img src=x onerror=alert(1)>&c="><script>alert(1)</script>', 390, 844, { reduce: true }); await p.waitForFunction("window.__fanReady", { timeout: 120000 }).catch(() => {}); await sleep(500);
  s = await p.evaluate(() => ({ imgs: document.querySelectorAll('img[src="x"]').length, scripts: [...document.scripts].filter(x => !x.src).length, on: document.querySelector('#fan-h .chip[aria-pressed="true"]').dataset.v, info: document.getElementById("fan-info").hidden }));
  check("מניפה: ערכים זרים בכתובת לא נכנסים לדף", s.imgs === 0 && s.scripts === 0 && s.on === "present" && s.info, s); await p.browserContext().close();
  { const ctx = await browser.createBrowserContext(); p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844 });
    await p.evaluateOnNewDocument(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); }; });
    await p.goto(BASE + "colors.html", { waitUntil: "networkidle2" }); await sleep(800);
    await p.evaluate(() => document.querySelector('#fan-list .fsw[data-v="95F"]').click()); await sleep(300);
    s = await p.evaluate(() => ({ no: !document.getElementById("fan-no").hidden, load: document.getElementById("fan-load").hidden, cv: document.getElementById("fan-cv").hidden, list: document.querySelectorAll("#fan-list .fsw").length, name: document.getElementById("fan-name").textContent, info: !document.getElementById("fan-info").hidden }));
    check("מניפה בלי WebGL: הודעה ברורה, והרשימה עדיין מאפשרת לבחור גוון ולראות את פרטיו", s.no && s.load && s.cv && s.list === 13 && s.info && s.name === "שחור מט", s); await ctx.close(); }
  p = await open("sim.html?c=74I", 390, 844, { reduce: true }); await p.waitForFunction("window.__sim", { timeout: 120000 }).catch(() => {});
  s = await p.evaluate(() => (document.querySelector('#sim-c .sw[aria-pressed="true"]') || { dataset: {} }).dataset.v);
  check("מניפה: 'לראות את הגוון על חלון' פותח את ההדמיה עם אותו גוון", s === "74I", s); await p.browserContext().close();
  // ----- כפתורי ההדמיה והמניפה בראש עמוד הבית -----
  for (const [lang, w, h] of [["he", 390, 844], ["en", 412, 915], ["fr", 1440, 900], ["fr", 362, 800], ["he", 764, 860]]) {
    p = await open("index.html" + (lang === "he" ? "" : "?lang=" + lang), w, h); await sleep(900);
    s = await p.evaluate(() => { const hit = (a, c) => !(a.right <= c.left || a.left >= c.right || a.bottom <= c.top || a.top >= c.bottom); const bs = [...document.querySelectorAll(".hero .hbtn")], rs = bs.map(e => e.getBoundingClientRect()), fl = [...document.querySelectorAll(".fab,#fsb,.acc-fab,#herobtn")].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()), ct = [...document.querySelectorAll(".hero .cta .btn")].map(e => e.getBoundingClientRect());
      return { hrefs: bs.map(e => e.getAttribute("href")).join(), txt: bs.map(e => e.textContent.trim()).join("|"), inView: rs.every(r => r.top >= 80 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth), minH: Math.min(...rs.map(r => r.height)), covered: rs.some(r => fl.some(f => hit(r, f)) || ct.some(f => hit(r, f))), oneLine: rs.every(r => r.height < 60), mid: innerWidth >= 860 ? 0 : Math.max(...rs.concat(ct).map(r => Math.abs((r.left + r.right) / 2 - innerWidth / 2) - (rs.concat(ct).filter(o => Math.abs(o.top - r.top) < 2).length > 1 ? 9999 : 0)).filter(v => v > -9000).concat(0)), over: document.documentElement.scrollWidth > innerWidth + 1, he: document.documentElement.lang === "he" ? 0 : [...document.querySelectorAll(".htools *")].filter(e => /[א-ת]/.test(e.textContent)).length }; });
    check("בית " + lang + " " + w + ": כפתורי ההדמיה והמניפה בראש העמוד, נראים בלי גלילה, לא מכוסים, ובטלפון ממורכזים", /^sim\.html(\?lang=\w+)?,colors\.html(\?lang=\w+)?$/.test(s.hrefs) && s.txt === { he: "הדמיה בתלת־ממד|מניפת הגוונים", en: "Build it in 3D|Color fan", fr: "Simulateur 3D|Nuancier" }[lang] && s.inView && s.minH >= 44 && !s.covered && s.oneLine && !s.over && s.he === 0 && s.mid <= 1.5, s);
    await p.browserContext().close(); }
  p = await open("index.html", 1440, 900);
  s = await p.evaluate(() => ({ nav: [...document.querySelectorAll('.nav .links a[href^="colors.html"]')].length, eng: [...document.scripts].some(x => /ae3d|colors\.js/.test(x.src)) }));
  check("עמוד הבית: קישור למניפת הגוונים בתפריט, והמנוע לא נטען בעמוד הבית", s.nav === 1 && !s.eng, s); await p.browserContext().close();
  p = await open("index.html", 1440, 900);
  s = await p.evaluate(() => ({ nav: [...document.querySelectorAll('.nav .links a[href^="sim.html"]')].length, cta: !!document.querySelector('.simcta a[href^="sim.html"]'), eng: [...document.scripts].some(x => /ae3d|sim\.js/.test(x.src)) }));
  check("עמוד הבית: קישור להדמיה בתפריט וכפתור בסעיף השירותים, והמנוע הכבד לא נטען בעמוד הבית", s.nav === 1 && s.cta && !s.eng, s);
  // ----- בעלי העסק מוציאים את עצמם מהספירה -----
  p = await open("index.html#no-count", 390, 800); await sleep(400);
  s = await p.evaluate(() => { const m = document.querySelector(".gcmsg"), r = m && m.getBoundingClientRect(); return { skip: localStorage.getItem("skipgc"), hash: location.hash, msg: m ? m.textContent : "", inView: !!r && r.left >= 0 && r.right <= innerWidth && r.top >= 0, filt: (() => { goatcounter.allow_local = true; return goatcounter.filter(); })() }; });
  check("#no-count: המכשיר מסומן, הספירה מדלגת עליו, מוצגת הודעה בעברית והכתובת מתנקה", s.skip === "t" && s.hash === "" && /הוצא מספירת המבקרים/.test(s.msg) && s.inView && /disabled/.test(String(s.filt)), s);
  await p.goto(BASE + "index.html#no-count"); await p.reload(); await sleep(300);
  s = await p.evaluate(() => localStorage.getItem("skipgc"));
  check("#no-count פעמיים: נשאר מוצא (לא מתהפך)", s === "t", s);
  await p.goto(BASE + "works.html#count-me"); await sleep(400);
  s = await p.evaluate(() => ({ skip: localStorage.getItem("skipgc"), msg: (document.querySelector(".gcmsg") || {}).textContent || "" }));
  check("#count-me: המכשיר חוזר להיספר", s.skip === null && /חזר להיספר/.test(s.msg), s);
  await p.browserContext().close();
  // ----- כפתור שיתוף -----
  for (const lang of ["he", "en", "fr"]) {
    p = await open("index.html?lang=" + lang, 390, 844);
    await p.evaluate(() => { window.__sh = null; navigator.share = d => { window.__sh = d; return Promise.resolve(); }; });
    await p.click("#share");
    s = await p.evaluate(() => { const b = document.getElementById("share"), r = b.getBoundingClientRect(), ig = document.querySelector(".fab.ig").getBoundingClientRect(); return { sh: window.__sh, label: b.getAttribute("aria-label"), size: r.width, above: r.bottom <= ig.top, heb: /[א-ת]/.test(b.getAttribute("aria-label") + (window.__sh ? window.__sh.text : "")) }; });
    check("שיתוף " + lang + ": בטלפון נפתח חלון השיתוף של המכשיר עם כותרת, טקסט וקישור לדף; הכפתור מעל אינסטגרם ובגודל מגע", !!s.sh && /^http[^#]*\/(\?lang=(he|en|fr))?$/.test(s.sh.url) && !/#/.test(s.sh.url) && s.sh.text.length > 10 && s.size >= 44 && s.above && (lang === "he" || !s.heb), s);
    await p.browserContext().close();
  }
  p = await open("sim.html?p=vit&s=9000", 1440, 900); await sleep(400);
  await p.evaluate(() => { window.__clip = null; try { Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); } catch (e) {} Object.defineProperty(navigator, "clipboard", { value: { writeText: v => { window.__clip = v; return Promise.resolve(); } }, configurable: true }); });
  await p.click("#share"); await sleep(400);
  s = await p.evaluate(() => ({ shown: !document.getElementById("shmsg").hidden, txt: document.getElementById("shmsg").textContent, clip: window.__clip }));
  check("שיתוף במחשב: הקישור של הדף הנוכחי מועתק ומוצגת הודעה", s.shown && /הועתק/.test(s.txt) && /sim\.html\?p=vit&s=9000/.test(s.clip || ""), s);
  await sleep(3500); check("שיתוף במחשב: ההודעה נעלמת לבד", await p.evaluate(() => document.getElementById("shmsg").hidden)); await p.browserContext().close();
  // ----- קישורים ואבטחה -----
  p = await open("index.html", 1440, 900);
  s = await p.evaluate(() => ({ ext: [...document.querySelectorAll('a[target="_blank"]')].map(a => a.rel + " " + a.href), wa: [...document.querySelectorAll('a[href^="https://wa.me/"]')].length, tel: document.querySelector('a[href^="tel:"]').getAttribute("href"), inlineScripts: [...document.scripts].filter(x => !x.src).length, inlineStyle: document.querySelectorAll("[style]").length, forms: document.forms.length, extRes: performance.getEntriesByType("resource").map(r => r.name).filter(n => !n.startsWith(location.origin)), csp: document.querySelector('meta[http-equiv="Content-Security-Policy"]').content }));
  check("קישורי WhatsApp וטלפון נכונים, וכל קישור חיצוני עם noopener", s.wa >= 3 && s.tel === "tel:+972543547192" && s.ext.every(x => /noopener/.test(x) && /wa\.me\/972543547192|www\.instagram\.com\/alumelbazltd$|^noopener noreferrer https:\/\/easy\.co\.il\/page\/10022152$/.test(x)) && s.ext.filter(x => /instagram/.test(x)).length === 2, s.ext);
  check("אין סקריפט או עיצוב בתוך הדף, אין טפסים, ואין שום משאב מאתר חיצוני", s.inlineScripts === 0 && s.inlineStyle === 0 && s.forms === 0 && s.extRes.length === 0, s);
  const inj = await p.evaluate(async () => { let blocked = 0; document.addEventListener("securitypolicyviolation", () => blocked++); const sc = document.createElement("script"); sc.textContent = "window.__x=1"; document.head.appendChild(sc); const im = new Image(); im.src = "https://example.com/x.png"; document.body.appendChild(im); await new Promise(r => setTimeout(r, 500)); return { ran: !!window.__x, blocked }; });
  check("CSP חוסם סקריפט מוזרק ותמונה מאתר זר", !inj.ran && inj.blocked >= 2, inj);
  await p.browserContext().close();
  const real = errors.filter(e => !/example\.com|Content Security Policy|securitypolicy/i.test(e));
  // ----- מדור הידיות: קטלוג לפי סדרה, לכל ידית שם, תמונה וגוונים -----
  { const H = JSON.parse(fs.readFileSync(path.join(__dirname, "handles.json"), "utf8")); const nH = H.reduce((a, f) => a + f.items.length, 0);
    for (const [lang, w] of [["he", 390], ["en", 320], ["fr", 1440]]) {
      const hp = await open("works.html?cat=handles&lang=" + lang, w, 800);
      const hs = await hp.evaluate(() => { const sec = document.getElementById("g-handles"), cards = [...sec.querySelectorAll(".hcard")];
        return { vis: !sec.hidden, fams: sec.querySelectorAll(".hfam").length, work: sec.querySelectorAll("#g-hwork .zoom img").length, workLast: !!sec.lastElementChild && sec.lastElementChild.id === "g-hwork", cards: cards.length, over: document.documentElement.scrollWidth > innerWidth + 1,
          bad: cards.filter(c => !c.querySelector(".zoom img") || !c.querySelector("h4").textContent.trim() || c.querySelectorAll("p span").length < 2).length,
          names: new Set(cards.map(c => c.querySelector("h4").textContent.trim())).size,
          heb: document.documentElement.lang === "he" ? 0 : [...sec.querySelectorAll("h2,h3,h4,p,span")].filter(e => /[א-ת]/.test(e.textContent)).length,
          old: [...document.querySelectorAll("img")].filter(i => /handles-\d+/.test(i.getAttribute("src")) && !i.closest(".hcard") && !i.closest(".cat")).length }; });
      check("ידיות " + lang + ": תמונות הידיות מעבודות מוצגות בסוף המדור, אחרי הקטלוג", hs.work === 4 && hs.workLast, hs);
      check("ידיות " + lang + " " + w + ": " + H.length + " סדרות, " + nH + " ידיות, לכל אחת שם וגוונים, בלי עברית בתרגום ובלי גלילה לרוחב",
        hs.vis && hs.fams === H.length + 1 && hs.cards === nH && hs.names === nH && hs.bad === 0 && hs.heb === 0 && !hs.over && hs.old === 0, hs);
      await hp.close(); } }
  check("אין שגיאות בדפדפן ואין קבצים חסרים", real.length === 0, real.slice(0, 5));
  console.log(out.join("\n")); console.log("\n" + (out.length - failed) + "/" + out.length + " passed");
  await browser.close(); process.exit(failed ? 1 : 0);
})().catch(e => { console.log(out.join("\n")); console.error("CRASH", e); process.exit(2); });
