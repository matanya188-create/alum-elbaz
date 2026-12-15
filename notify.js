/* הודעה קופצת "יש עדכון בהזמנה שלכם" בכל עמודי האתר, ונקודה אדומה ליד "שלום, <שם>" עד שנכנסים לאזור האישי.
   פועל רק אצל מי שכבר נכנס לאזור האישי במכשיר הזה (ae_me). אצל כל שאר הגולשים לא נטען Firebase ואין שום פנייה לשרת.
   במכשיר נשמר לכל הזמנה (ae_seen): k = כמה שלבים הושלמו לפי הבדיקה האחרונה, p = עד איזה שלב כבר קפצה הודעה, s = עד איזה שלב הלקוח ראה באזור האישי.
   כל טקסט נכתב כטקסט בלבד (textContent). */
const d = document, STAGES = 7, KEY = "ae_seen";
/* סביבת בדיקה: רק כשהעמוד מוגש מהמחשב המקומי ועם emu=1. באתר האמיתי התנאי לא יכול להתקיים. */
const EMU = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && /[?&]emu=1(&|$)/.test(location.search);
const CFG = EMU ? { apiKey: "demo-key", authDomain: "localhost", projectId: "demo-alum", appId: "demo" }
  : { apiKey: "AIzaSyDX19_rWMZ-BDyO0DjvsGViJR75xE1nKMY", authDomain: "alum-elbaz.firebaseapp.com", projectId: "alum-elbaz", appId: "1:631687751074:web:e8bf773dbfdb62200dfefb" };
const DOCS = (EMU ? "http://127.0.0.1:8085" : "https://firestore.googleapis.com") + "/v1/projects/" + CFG.projectId + "/databases/(default)/documents/teams/albaz";
/* אתר הבדיקה בלבד: track-demo.js (שלא קיים באתר האמיתי) מגדיר נתוני דוגמה, ואז אין פנייה לשרת. */
const DEMO = typeof window.AE_TRACK_DEMO === "function" ? window.AE_TRACK_DEMO : null;
const EVERY = DEMO || EMU ? 4000 : 60000, MAXRUNS = 120;

const get = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
const num = v => Math.min(STAGES, Math.max(0, Math.floor(+v) || 0));
function read() { const out = {}; try { const j = JSON.parse(get(KEY)) || {}; Object.keys(j).slice(0, 40).forEach(id => { const e = j[id]; if (e && typeof e === "object") out[id] = { k: num(e.k), p: num(e.p), s: num(e.s) }; }); } catch (e) {} return out; }
function write(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} dot(); }
function forget() { try { localStorage.removeItem(KEY); } catch (e) {} dot(); }
function dot() {
  const st = read(), on = !!get("ae_me") && Object.keys(st).some(id => st[id].k > st[id].s);
  d.querySelectorAll(".me,.menu-btn").forEach(a => a.classList.toggle("nw", on));
  d.querySelectorAll(".me-w").forEach(a => { a.hidden = !on; });
}
/* כמה שלבים הושלמו ברצף מההתחלה */
const steps = done => { let n = 0; while (n < STAGES && done && +done[n] > 0) n++; return n; };

const box = d.getElementById("nt"), list = d.getElementById("nt-l"), go = d.getElementById("nt-go"), inArea = !!d.querySelector("main.trk");
const tx = k => { const e = d.querySelector('#nt-t [data-k="' + k + '"]'); return e ? e.textContent : ""; };
let wait = null;
function popped() { if (!wait) return; const st = read(); wait.forEach(o => { if (st[o.id]) st[o.id].p = Math.max(st[o.id].p, o.n); }); wait = null; write(st); }
function pop(items) {
  wait = items;
  if (!box || !box.showModal) { popped(); return; }
  if (!box.open) {
    const a = d.activeElement, typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
    if (typing || d.fullscreenElement || d.querySelector("dialog[open]") || d.documentElement.classList.contains("trprt")) { wait = null; return; }   /* לא קוטעים: הבדיקה הבאה תנסה שוב */
  }
  list.textContent = "";
  items.forEach(o => {
    const li = d.createElement("li"), h = d.createElement("b"), no = d.createElement("bdi"), p = d.createElement("span");
    no.dir = "ltr"; no.textContent = "#" + o.no; h.append(tx("ord") + " ", no);
    p.textContent = o.n >= STAGES ? tx("given") : tx("done") + " " + tx("st" + o.n);
    li.append(h, p);
    if (o.n < STAGES) { const q = d.createElement("small"); q.textContent = tx("next") + " " + tx("st" + (o.n + 1)); li.append(q); }
    list.append(li);
  });
  if (!box.open) box.showModal();
}
if (box && window.MutationObserver) new MutationObserver(() => { if (box.open && wait) pop(wait); }).observe(d.documentElement, { attributes: true, attributeFilter: ["lang"] });
if (box) {
  if (inArea) go.hidden = true;
  box.addEventListener("close", popped);
  box.addEventListener("click", e => { if (e.target === box) box.close(); });
  d.getElementById("nt-x").addEventListener("click", () => box.close());
  go.addEventListener("click", popped);
}

/* orders = [{id, no, done}]. seen = הלקוח רואה עכשיו את ההזמנות באזור האישי. הזמנה שמופיעה לראשונה נרשמת בלי הודעה. */
function apply(orders, seen) {
  const old = read(), st = {}, news = [];
  orders.forEach(o => {
    const n = steps(o.done), e = old[o.id];
    if (!e) { st[o.id] = { k: n, p: n, s: n }; return; }
    st[o.id] = { k: n, p: Math.min(e.p, n), s: seen ? n : Math.min(e.s, n) };
    if (n > e.p) news.push({ id: o.id, no: o.no, n: n });
  });
  write(st);
  if (news.length) pop(news);
}

/* בדיקה חוזרת רק כשהעמוד מוצג על המסך, וגם כשחוזרים אליו */
function every(fn) {
  let last = Date.now(), runs = 0, busy = false;
  const run = async () => { if (busy || d.hidden || runs >= MAXRUNS) return; busy = true; runs++; last = Date.now(); try { await fn(); } catch (e) {} busy = false; };
  setInterval(run, EVERY);
  d.addEventListener("visibilitychange", () => { if (!d.hidden && Date.now() - last > Math.min(EVERY, 15000)) run(); });
}

/* קורא מהשרת רק את מספר ההזמנה ואת השלבים, ורק מסמכים שהמספר שלהם הוא המספר שאומת. השרת דוחה כל שאילתה אחרת. */
async function fetchSteps(user) {
  const r = await fetch(DOCS + ":runQuery", { method: "POST", headers: { "Authorization": "Bearer " + await user.getIdToken(), "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { select: { fields: [{ fieldPath: "no" }, { fieldPath: "d" }] }, from: [{ collectionId: "track" }], where: { fieldFilter: { field: { fieldPath: "phone" }, op: "EQUAL", value: { stringValue: user.phoneNumber } } }, limit: 20 } }) });
  if (!r.ok) throw new Error("http " + r.status);
  const out = [];
  (await r.json()).forEach(x => {
    const doc = x && x.document, f = doc && doc.fields; if (!f) return;
    let done = {}; try { done = JSON.parse(f.d.stringValue).done || {}; } catch (e) {}
    out.push({ id: String(doc.name).split("/").pop(), no: String((f.no && f.no.stringValue) || "").slice(0, 12), done: done });
  });
  return out;
}

async function start() {
  if (DEMO) { const run = () => apply(DEMO().map(o => ({ id: o.no, no: o.no, done: o.done })), false); run(); every(run); return; }
  const [A, B] = await Promise.all([import("./fb/firebase-app.js"), import("./fb/firebase-auth.js")]);
  const auth = B.initializeAuth(A.initializeApp(CFG), { persistence: [B.indexedDBLocalPersistence, B.browserLocalPersistence, B.browserSessionPersistence] });
  if (EMU) B.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  await auth.authStateReady();
  const check = async () => { const u = auth.currentUser; if (u && u.phoneNumber && get("ae_me")) apply(await fetchSteps(u), false); };
  if (!auth.currentUser) { try { localStorage.removeItem("ae_me"); } catch (e) {} forget(); if (window.__aeMe) window.__aeMe(); return; }   /* הכניסה פקעה: חוזרים ל"אזור אישי" */
  every(check); await check();
}

window.__aeNotify = { EMU, CFG, DOCS, DEMO, apply, every, forget };
dot();
window.addEventListener("storage", e => { if (e.key === KEY || e.key === "ae_me") dot(); });
/* אחרי שכל הסקריפטים רצו, כדי שהטקסט כבר יהיה בשפה שהגולש בחר */
if (!inArea && get("ae_me")) { const run = () => start().catch(() => {}); if (d.readyState === "complete") run(); else window.addEventListener("load", run, { once: true }); }
