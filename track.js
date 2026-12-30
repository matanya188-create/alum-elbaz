/* עמוד מעקב ההזמנה: הלקוח מזין את מספר הטלפון שלו, מקבל קוד ב-SMS (Firebase Auth), ורואה רק הזמנות שרשומות על המספר שאומת.
   הנתונים נקראים מעותק מצומצם (teams/albaz/track) שהשרת מגיש רק למי שהמספר שבאסימון שלו זהה למספר שבמסמך.
   כל טקסט שמגיע מהשרת נכתב לדף כטקסט בלבד (textContent), אף פעם לא כ-HTML. */
import { initializeApp } from "./fb/firebase-app.js";
import { getAuth, connectAuthEmulator, RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut } from "./fb/firebase-auth.js";

const d = document, $ = id => d.getElementById(id);
/* ההגדרות וההודעה הקופצת משותפות לכל עמודי האתר: notify.js, שנטען לפני הקובץ הזה */
const N = window.__aeNotify, EMU = N.EMU, CFG = N.CFG, DEMO = N.DEMO, DOCS = N.DOCS;
const STAGES = 7;
const REST = DOCS + ":runQuery";
/* לפני שליחת קוד: בודקים שיש הזמנה על המספר, כדי לא לשלוח SMS למי שאין לו הזמנה. true = יש, false = אין, null = לא הצלחנו לבדוק. */
async function hasOrder(p) { try { const r = await fetch(DOCS + "/trackidx/" + p.replace(/\D/g, "") + (EMU ? "" : "?key=" + CFG.apiKey)); return r.status === 200 ? true : r.status === 404 ? false : null; } catch (e) { return null; } }

const tx = k => { const e = d.querySelector('#tr-t [data-k="' + k + '"]'); return e ? e.textContent : ""; };
const el = (tag, cls, text) => { const e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const day = ms => { const t = new Date(ms); return ("0" + t.getDate()).slice(-2) + "." + ("0" + (t.getMonth() + 1)).slice(-2) + "." + t.getFullYear(); };
const yearAfter = ms => { const t = new Date(ms); t.setFullYear(t.getFullYear() + 1); return t.getTime(); };
/* נייד ישראלי בלבד: 05X-XXXXXXX או ‎+9725XXXXXXXX */
function normPhone(v) {
  const s = String(v || "").replace(/[\s().-]/g, "");
  let m = /^0(5\d{8})$/.exec(s); if (m) return "+972" + m[1];
  m = /^\+?972(5\d{8})$/.exec(s); return m ? "+972" + m[1] : "";
}
const showPhone = p => "0" + p.slice(4, 6) + "-" + p.slice(6);

const box = { load: $("tr-load"), fin: $("tr-in"), fcode: $("tr-code"), out: $("tr-out"), err: $("tr-err"), gate: $("tr-gate") };
function show(which) { ["load", "fin", "fcode", "out"].forEach(k => { box[k].hidden = k !== which; }); box.gate.hidden = which === "out"; }
function fail(key) { box.err.textContent = key ? tx(key) : ""; box.err.hidden = !key; }
function busy(btn, on, key) { btn.disabled = on; if (on) { btn.dataset.t = btn.textContent; btn.textContent = tx(key); } else if (btn.dataset.t) { btn.textContent = btn.dataset.t; delete btn.dataset.t; } }

const app = initializeApp(CFG), auth = getAuth(app);
if (EMU) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); auth.settings.appVerificationDisabledForTesting = true; }
let verifier = null, pending = null, orders = [], jobs = [], phone = "", urls = [];
/* שם הלקוח נשמר במכשיר שלו בלבד, כדי שכפתור "אזור אישי" בתפריט יציג "שלום, <שם>" בכל עמודי האתר. נמחק ביציאה. */
function setMe(name) { try { if (name) localStorage.setItem("ae_me", String(name).slice(0, 60)); else localStorage.removeItem("ae_me"); } catch (e) {} if (window.__aeMe) window.__aeMe(); if (!name) N.forget(); }
/* מעדכן את ההודעה הקופצת והנקודה האדומה: הלקוח רואה עכשיו את ההזמנות */
const demo = () => DEMO(phone).map(o => Object.assign({ id: o.no }, o));
const demoJobs = () => typeof window.AE_TRACK_DEMO_JOBS === "function" ? window.AE_TRACK_DEMO_JOBS(phone) : [];
const myName = () => orders.length ? orders[0].name : jobs.length ? jobs[0].name : "";
const told = () => { if (orders.length) N.apply(orders.map(o => ({ id: o.id, no: o.no, done: o.done })), true); };

function authErr(e) {
  const c = (e && e.code) || "";
  if (c === "auth/invalid-phone-number" || c === "auth/missing-phone-number") return "e.phone";
  if (c === "auth/too-many-requests" || c === "auth/quota-exceeded") return "e.many";
  if (c === "auth/invalid-verification-code" || c === "auth/missing-verification-code") return "e.code";
  if (c === "auth/code-expired") return "e.exp";
  return "e.send";
}

box.fin.addEventListener("submit", async ev => {
  ev.preventDefault(); fail("");
  const p = normPhone($("tr-phone").value), btn = $("tr-send");
  if (!p) { fail("e.phone"); $("tr-phone").focus(); return; }
  if (DEMO) { phone = p; $("tr-sent").textContent = tx("sent") + " " + showPhone(p) + "."; $("tr-otp").value = ""; show("fcode"); $("tr-otp").focus(); return; }
  busy(btn, true, "wait1");
  const has = await hasOrder(p);
  if (has !== true) { busy(btn, false); fail(has === false ? "e.none" : "e.send"); return; }
  try {
    auth.languageCode = ["he", "en", "fr"].indexOf(d.documentElement.lang) >= 0 ? d.documentElement.lang : "he";
    if (!verifier) verifier = new RecaptchaVerifier(auth, "tr-send", { size: "invisible" });
    pending = await signInWithPhoneNumber(auth, p, verifier);
    phone = p; $("tr-sent").textContent = tx("sent") + " " + showPhone(p) + "."; $("tr-otp").value = "";
    show("fcode"); $("tr-otp").focus();
  } catch (e) { fail(authErr(e)); try { if (verifier) { verifier.clear(); } } catch (x) {} verifier = null; }
  busy(btn, false);
});
box.fcode.addEventListener("submit", async ev => {
  ev.preventDefault(); fail("");
  const code = $("tr-otp").value.replace(/\D/g, ""), btn = $("tr-go");
  if (DEMO) { if (code !== "123456") { fail("e.code"); $("tr-otp").focus(); return; } orders = demo(); jobs = demoJobs(); render(); show("out"); setMe(myName()); told(); try { localStorage.setItem("ae_demo_ph", phone); } catch (e) {} return; }
  if (code.length !== 6 || !pending) { fail("e.code"); $("tr-otp").focus(); return; }
  busy(btn, true, "wait2");
  try { await pending.confirm(code); pending = null; } catch (e) { const k = authErr(e); fail(k === "e.send" ? "e.code" : k); $("tr-otp").focus(); }
  busy(btn, false);
});
$("tr-back").addEventListener("click", () => { pending = null; fail(""); show("fin"); $("tr-phone").focus(); });
/* יציאה: מנקים את המסך ואת השם השמור, מתנתקים, וחוזרים לעמוד הבית (השפה נשמרת במכשיר). */
const ask = $("tr-ask");
$("tr-exit").addEventListener("click", () => { if (ask.showModal) ask.showModal(); else leave(); });
$("tr-ask-no").addEventListener("click", () => ask.close());
ask.addEventListener("click", ev => { if (ev.target === ask) ask.close(); });
$("tr-ask-yes").addEventListener("click", () => { ask.close(); leave(); });
async function leave() {
  orders = []; jobs = []; $("tr-list").textContent = ""; $("tr-phone").value = ""; setMe("");
  if (DEMO) { try { localStorage.removeItem("ae_demo_ph"); } catch (e) {} } else { try { await signOut(auth); } catch (e) {} }
  location.assign("./");
}

/* קריאה אחת מהשרת: רק מסמכים שהמספר שלהם הוא המספר שאומת. השרת דוחה כל שאילתה אחרת. */
async function load(user) {
  const token = await user.getIdToken();
  const r = await fetch(REST, { method: "POST", headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "track" }], where: { fieldFilter: { field: { fieldPath: "phone" }, op: "EQUAL", value: { stringValue: user.phoneNumber } } }, limit: 20 } }) });
  if (!r.ok) throw new Error("http " + r.status);
  const rows = await r.json(), out = [];
  (Array.isArray(rows) ? rows : []).forEach(x => {
    const f = x && x.document && x.document.fields; if (!f) return;
    const str = k => (f[k] && typeof f[k].stringValue === "string") ? f[k].stringValue : "";
    let dd = {}; try { dd = JSON.parse(str("d")) || {}; } catch (e) {}
    const done = {}; if (dd.done && typeof dd.done === "object") for (let i = 0; i < STAGES; i++) { const v = +dd.done[i]; if (v > 0) done[i] = v; }
    const txt = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
    out.push({ id: String(x.document.name).split("/").pop(), no: str("no").slice(0, 12), name: str("name").slice(0, 100), addr: str("addr").slice(0, 200), title: str("title").slice(0, 200),
      done: done, upd: txt(dd.upd, 600), updAt: +dd.updAt || 0, eta: txt(dd.eta, 120), next: txt(dd.next, 200), ua: Date.parse((f.ua && f.ua.timestampValue) || "") || 0 });
  });
  out.sort((a, b) => b.ua - a.ua);
  return out;
}

/* עבודות וקריאות שירות: עותק מצומצם (cjobs) שהשרת מגיש רק למי שהמספר שלו אומת, ולכל עבודה רשימת הקבצים שלה:
   תמונות שהחברה אישרה להציג, וחשבוניות. הקובץ עצמו נטען רק בלחיצה. */
const IDOK = /^[a-z0-9]{6,40}$/;
const fstr = (f, k, n) => (f[k] && typeof f[k].stringValue === "string") ? f[k].stringValue.slice(0, n) : "";
const fint = (f, k) => +(f[k] && f[k].integerValue) || 0;
async function loadJobs(user) {
  const H = { "Authorization": "Bearer " + await user.getIdToken() };
  const r = await fetch(REST, { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, H),
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "cjobs" }], where: { fieldFilter: { field: { fieldPath: "phone" }, op: "EQUAL", value: { stringValue: user.phoneNumber } } }, limit: 30 } }) });
  if (!r.ok) throw new Error("http " + r.status);
  const rows = await r.json(), out = [];
  for (const x of (Array.isArray(rows) ? rows : [])) {
    const f = x && x.document && x.document.fields; if (!f) continue;
    const id = String(x.document.name).split("/").pop(); if (!IDOK.test(id)) continue;
    const j = { id: id, k: fstr(f, "k", 8) === "fix" ? "fix" : "proj", what: fstr(f, "what", 200), name: fstr(f, "name", 100), addr: fstr(f, "addr", 200), st: fstr(f, "st", 8) === "done" ? "done" : "open", at: fint(f, "at"), oid: fstr(f, "oid", 40), files: [] };
    try {
      const fr = await fetch(DOCS + "/cjobs/" + id + "/files?pageSize=60", { headers: H });
      if (fr.ok) ((await fr.json()).documents || []).forEach(dc => { const g = dc.fields || {}, fid = String(dc.name).split("/").pop(), t = fstr(g, "t", 4);
        if (IDOK.test(fid) && (t === "pic" || t === "inv")) j.files.push({ id: fid, t: t, nm: fstr(g, "nm", 120), th: fstr(g, "th", 60000), ct: fint(g, "ct") }); });
    } catch (e) {}
    j.files.sort((a, b) => a.ct - b.ct); out.push(j);
  }
  out.sort((a, b) => (b.at || 9e15) - (a.at || 9e15));
  return out;
}
/* קובץ מהשרת מוצג רק דרך כתובת זמנית של הדפדפן (blob), ורק אם הוא תמונה או PDF. PDF יורד כקובץ ולא נפתח בתוך האתר. */
function blobUrl(data) {
  const m = /^data:(image\/jpeg|image\/png|image\/webp|application\/pdf);base64,([A-Za-z0-9+/=]+)$/.exec(data || ""); if (!m) return "";
  try { const b = atob(m[2]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: m[1] })); } catch (e) { return ""; }
}
async function getFile(j, f) {
  if (DEMO) return f.full || f.th || "";
  const u = auth.currentUser; if (!u) return "";
  const r = await fetch(DOCS + "/cjobs/" + j.id + "/blob/" + f.id, { headers: { "Authorization": "Bearer " + await u.getIdToken() } }); if (!r.ok) return "";
  const x = await r.json(); return (x.fields && x.fields.d && typeof x.fields.d.stringValue === "string") ? x.fields.d.stringValue : "";
}
/* mode: "view" = צפייה (תמונה נפתחת בחלון באתר; PDF נפתח בלשונית חדשה, במציג של הדפדפן או של הטלפון), "dl" = הורדה כקובץ.
   הלשונית נפתחת מיד בלחיצה, לפני שהקובץ הגיע מהשרת: אחרת הדפדפן חוסם אותה כחלון קופץ. */
async function openFile(j, f, btn, mode) {
  let w = null; if (mode === "view" && f.t === "inv" && !f.th) { try { w = window.open("", "_blank"); } catch (e) {} }
  btn.disabled = true; let data = ""; try { data = await getFile(j, f); } catch (e) {} btn.disabled = false;
  const u = blobUrl(data), pdf = /^data:application\/pdf/.test(data);
  if (!u) { if (w) w.close(); fail("e.file"); return; } fail("");
  if (mode === "view" && pdf && w) { try { w.location.replace(u); setTimeout(() => URL.revokeObjectURL(u), 300000); return; } catch (e) { try { w.close(); } catch (x) {} } }
  else if (w) w.close();
  if (mode === "dl" || pdf) { const a = d.createElement("a"); a.href = u; a.download = (f.nm || "invoice").replace(/\.(pdf|jpe?g|png|webp)$/i, "").replace(/[\\/:*?"<>|]/g, "_") + (pdf ? ".pdf" : ".jpg"); d.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return; }
  const dg = $("tr-pv"), im = $("tr-pv-img"); if (im.dataset.u) URL.revokeObjectURL(im.dataset.u); im.dataset.u = u; im.src = u; if (dg.showModal) dg.showModal();
}
$("tr-pv-x").addEventListener("click", () => $("tr-pv").close());
$("tr-pv").addEventListener("click", ev => { if (ev.target === $("tr-pv")) $("tr-pv").close(); });
function filesSheet(j) {
  const pics = j.files.filter(f => f.t === "pic" && f.th), inv = j.files.filter(f => f.t === "inv"); if (!pics.length && !inv.length) return null;
  const sh = el("div", "tr-sheet tr-files");
  if (pics.length) { sh.appendChild(el("h3", "tr-fh", tx("job.pics"))); const g = el("div", "tr-pics");
    pics.forEach(f => { const u = blobUrl(f.th); if (!u) return; urls.push(u); const b = el("button", "tr-pic"), im = d.createElement("img"); b.type = "button"; b.setAttribute("aria-label", tx("job.zoom")); im.alt = ""; im.src = u; b.appendChild(im); b.addEventListener("click", () => openFile(j, f, b, "view")); g.appendChild(b); });
    sh.appendChild(g); }
  if (inv.length) { sh.appendChild(el("h3", "tr-fh", tx("job.inv"))); inv.forEach(f => { const row = el("div", "tr-invrow"), v = el("button", "btn ghost tr-inv", tx("job.view")), dl = el("button", "btn ghost tr-dl", tx("job.dl")); v.type = dl.type = "button";
      row.appendChild(el("b", "", f.nm || tx("job.inv"))); row.appendChild(v); row.appendChild(dl);
      v.addEventListener("click", () => openFile(j, f, v, "view")); dl.addEventListener("click", () => openFile(j, f, dl, "dl")); sh.appendChild(row); }); }
  return sh;
}
function jobSec(j) {
  const sec = el("section", "tr-ord tr-job"), panel = el("div", "tr-panel"), pt = el("div", ""); panel.appendChild(icon("tool"));
  pt.appendChild(el("h2", "", tx(j.k === "fix" ? "job.fix" : "job.proj"))); if (j.what) pt.appendChild(el("p", "tr-title", j.what)); panel.appendChild(pt); sec.appendChild(panel);
  const sh = el("div", "tr-sheet"); sh.appendChild(el("p", "tr-hello", tx("hello") + " " + j.name));
  sh.appendChild(el("p", "tr-now", j.st === "done" ? tx("job.done") + (j.at ? " · " + day(j.at) : "") : tx("job.open")));
  if (j.addr) sh.appendChild(el("p", "tr-small", j.addr)); sec.appendChild(sh);
  const fs = filesSheet(j); if (fs) sec.appendChild(fs); return sec;
}

/* אייקונים קבועים (לא נתונים מהשרת) */
const IC = { upd: "M4 5h16v11H9l-5 4z", eta: "M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 10h16M9 3v4M15 3v4", next: "M19 12H5M11 6l-6 6 6 6", cube: "M3 7.5l9-4.5 9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9", tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.300-6.300a4 4 0 0 0 5.400-5.400l-2.700 2.700-2.300-.700-.700-2.300z", shield: "M12 3l7 3v5.5c0 4.300-2.900 7.700-7 9.500-4.100-1.800-7-5.200-7-9.500V6zM8.800 12l2.300 2.300 4.300-4.600" };
function icon(k) { const NS = "http://www.w3.org/2000/svg", v = d.createElementNS(NS, "svg"), p = d.createElementNS(NS, "path");
  v.setAttribute("viewBox", "0 0 24 24"); v.setAttribute("fill", "none"); v.setAttribute("stroke", "currentColor"); v.setAttribute("stroke-width", "1.6"); v.setAttribute("stroke-linecap", "round"); v.setAttribute("stroke-linejoin", "round"); v.setAttribute("aria-hidden", "true");
  p.setAttribute("d", IC[k]); v.appendChild(p); return v; }
function kv(key, text, extra) { const w = el("div", "tr-kv"), ic = el("div", "tr-ic"), t = el("div", ""); ic.appendChild(icon(key)); t.appendChild(el("h3", "", tx(key) + (extra ? " · " + extra : ""))); t.appendChild(el("p", "", text)); w.appendChild(ic); w.appendChild(t); return w; }
function render() {
  const list = $("tr-list"); list.textContent = "";
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  $("tr-none").hidden = orders.length > 0 || jobs.length > 0;
  const used = {};
  orders.forEach(o => {
    let cur = STAGES; for (let i = 0; i < STAGES; i++) if (!o.done[i]) { cur = i; break; }
    const n = Object.keys(o.done).length, pct = Math.round(n / STAGES * 100), given = o.done[STAGES - 1];
    const sec = el("section", "tr-ord");
    const panel = el("div", "tr-panel"), pt = el("div", ""); panel.appendChild(icon("cube"));
    const h = el("h2", "", tx("ord") + " "); const no = el("bdi", "", "#" + o.no); no.dir = "ltr"; h.appendChild(no); pt.appendChild(h);
    if (o.title) pt.appendChild(el("p", "tr-title", o.title));
    panel.appendChild(pt); sec.appendChild(panel);
    const sh = el("div", "tr-sheet");
    sh.appendChild(el("p", "tr-hello", tx("hello") + " " + o.name));
    sh.appendChild(el("div", "tr-plabel", tx("prog")));
    const prog = el("div", "tr-prog"); prog.appendChild(el("span", "tr-pct", pct + "%"));
    const bar = el("div", "tr-bar"), fill = el("i"); fill.style.width = pct + "%"; bar.appendChild(fill); prog.appendChild(bar); sh.appendChild(prog);
    sh.appendChild(el("p", "tr-now", cur >= STAGES ? tx("delivered") : tx("st" + (cur + 1))));
    const ol = el("ol", "tr-tl");
    for (let i = 0; i < STAGES; i++) {
      const at = o.done[i], li = el("li", at ? "done" : i === cur ? "cur" : ""), row = el("div", "tr-row");
      li.appendChild(el("span", "tr-dot"));
      const img = d.createElement("img"); img.src = "assets/track/s" + (i + 1) + ".webp"; img.alt = ""; img.width = 60; img.height = 60; img.loading = "lazy"; row.appendChild(img);
      row.appendChild(el("b", "", (i + 1) + ". " + tx("st" + (i + 1))));
      const side = el("span", "tr-side"); side.appendChild(el("span", "tr-badge", tx(at ? "done" : i === cur ? "cur" : "wait"))); if (at) side.appendChild(el("time", "", day(at))); row.appendChild(side);
      if (i === cur) li.setAttribute("aria-current", "step");
      li.appendChild(row); ol.appendChild(li);
    }
    sh.appendChild(ol); sh.appendChild(el("p", "tr-small", tx("pctnote"))); sec.appendChild(sh);
    if (o.upd || (o.eta && !given) || o.next) {
      const info = el("div", "tr-sheet tr-info");
      if (o.upd) info.appendChild(kv("upd", o.upd, o.updAt ? day(o.updAt) : ""));
      if (o.eta && !given) info.appendChild(kv("eta", o.eta));
      if (o.next) info.appendChild(kv("next", o.next));
      sec.appendChild(info);
    }
    if (given) {
      const wr = el("div", "tr-sheet tr-wr"), wh = el("div", "tr-wrhead"), wt = el("div", ""), body = el("div", "tr-wrbody");
      const lg = d.createElement("img"); lg.src = "assets/logo-mark.png"; lg.alt = ""; lg.width = 56; lg.height = 48; wh.appendChild(lg);
      wt.appendChild(el("h3", "", tx("wr"))); wt.appendChild(el("p", "", "Alum Elbaz Ltd. · " + tx("wr.sub"))); wh.appendChild(wt); wh.appendChild(icon("shield")); wr.appendChild(wh);
      const until = el("div", "tr-until"); until.appendChild(el("span", "", tx("wr.until"))); until.appendChild(el("b", "", day(yearAfter(given)))); body.appendChild(until);
      const dl = el("dl", "");
      [["wr.name", o.name], ["wr.no", o.no], ["wr.addr", o.addr], ["wr.title", o.title], ["wr.given", day(given)]].forEach(r => { if (!r[1]) return; const row = el("div", ""); row.appendChild(el("dt", "", tx(r[0]))); row.appendChild(el("dd", "", r[1])); dl.appendChild(row); });
      body.appendChild(dl); body.appendChild(el("p", "tr-wrtxt", tx("wr.txt")));
      body.appendChild(el("h4", "tr-wrno", tx("wr.x0"))); const xl = el("ul", "tr-wrlist"); for (let i = 1; i <= 4; i++) xl.appendChild(el("li", "", tx("wr.x" + i))); body.appendChild(xl);
      body.appendChild(el("p", "tr-wrtxt", tx("wr.x5")));
      body.appendChild(el("p", "tr-sign", "Alum Elbaz Ltd."));
      const b = el("button", "btn ghost tr-print", tx("wr.print")); b.type = "button";
      b.addEventListener("click", () => { d.querySelectorAll(".tr-ord.prt").forEach(x => x.classList.remove("prt")); sec.classList.add("prt"); d.documentElement.classList.add("trprt"); window.print(); });
      body.appendChild(b); wr.appendChild(body); sec.appendChild(wr);
    }
    jobs.forEach(j => { if (j.oid && j.oid === o.id) { used[j.id] = 1; const fs = filesSheet(j); if (fs) sec.appendChild(fs); } });
    list.appendChild(sec);
  });
  jobs.forEach(j => { if (!used[j.id]) list.appendChild(jobSec(j)); });
}
window.addEventListener("afterprint", () => { d.documentElement.classList.remove("trprt"); });
if (window.MutationObserver) new MutationObserver(() => { if (!box.out.hidden) render(); }).observe(d.documentElement, { attributes: true, attributeFilter: ["lang"] });

/* אתר הבדיקה: נשארים מחוברים בין עמודים, כמו שהכניסה האמיתית נשמרת במכשיר עד "יציאה". */
if (DEMO) { let sp = ""; try { sp = normPhone(localStorage.getItem("ae_demo_ph") || "") || (localStorage.getItem("ae_me") ? "+972500000000" : ""); } catch (e) {}
  if (sp) { phone = sp; orders = demo(); jobs = demoJobs(); render(); show("out"); setMe(myName()); told(); } else show("fin"); }
else onAuthStateChanged(auth, async user => {
  fail("");
  if (!user || !user.phoneNumber) { orders = []; jobs = []; $("tr-list").textContent = ""; setMe(""); show("fin"); return; }
  show("load");
  try { orders = await load(user); try { jobs = await loadJobs(user); } catch (e) { jobs = []; } render(); show("out"); setMe(myName()); told(); }
  catch (e) { show("out"); orders = []; jobs = []; render(); $("tr-none").hidden = true; fail("e.load"); }
  if (EMU) window.__track = { n: orders.length, jobs: jobs.length, token: await user.getIdToken() };   /* לבדיקות המקומיות בלבד */
});
/* האזור האישי פתוח: בודקים מדי פעם אם יש עדכון, ומציירים מחדש רק אם משהו השתנה */
N.every(async () => {
  if (box.out.hidden || (!orders.length && !jobs.length) || d.documentElement.classList.contains("trprt") || $("tr-pv").open) return;
  const u = auth.currentUser; if (!DEMO && !u) return;
  const fresh = DEMO ? demo() : await load(u); let fj = jobs; try { fj = DEMO ? demoJobs() : await loadJobs(u); } catch (e) {}
  if (box.out.hidden) return;
  if (JSON.stringify(fresh) !== JSON.stringify(orders) || JSON.stringify(fj) !== JSON.stringify(jobs)) { orders = fresh; jobs = fj; render(); }
  told();
});
