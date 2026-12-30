# -*- coding: utf-8 -*-
# בונה עותק של האתר לאתר הבדיקה (מאגר נפרד ב-GitHub Pages): בלי מדידה, בלי אינדוקס בגוגל, בלי CNAME,
# ועם נתוני דוגמה בעמוד מעקב ההזמנה (track-demo.js) במקום פנייה לשרת.
# הרצה: python tools/build_test.py <תיקיית יעד>   (מתוך תיקיית האתר). בסיום האתר הרגיל נבנה מחדש כרגיל.
import io, os, re, shutil, subprocess, sys, time
BUILD = time.strftime("%Y%m%d-%H%M%S")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1])
assert os.path.basename(OUT) == "alum-elbaz-test", "תיקיית היעד חייבת להיקרא alum-elbaz-test"
env = dict(os.environ, AE_DEMO="1"); env.pop("AE_EMU", None)
subprocess.check_call([sys.executable, os.path.join(ROOT, "tools", "gen.py")], cwd=ROOT, env=env)
try:
    files = subprocess.check_output(["git", "ls-files"], cwd=ROOT).decode("utf-8").split("\n")
    for name in os.listdir(OUT) if os.path.isdir(OUT) else []:
        if name == ".git": continue
        q = os.path.join(OUT, name); shutil.rmtree(q) if os.path.isdir(q) else os.remove(q)
    skip = re.compile(r"^(tools/|CNAME$|google[0-9a-f]+\.html$|sitemap\.xml$|CLAUDE\.md$|\.gitignore$)")
    for f in files:
        f = f.strip().strip('"')
        if not f or skip.match(f) or not os.path.isfile(os.path.join(ROOT, f)): continue
        dst = os.path.join(OUT, f); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(os.path.join(ROOT, f), dst)
    for f in os.listdir(OUT):
        if not f.endswith(".html"): continue
        p = os.path.join(OUT, f); s = io.open(p, encoding="utf-8").read()
        if 'name="robots"' not in s: s = s.replace('<meta name="referrer"', '<meta name="robots" content="noindex, nofollow">\n<meta name="referrer"', 1)
        s = s.replace('<script type="module" src="notify.js', '<script src="track-demo.js"></script>\n<script type="module" src="notify.js', 1); assert "track-demo.js" in s or f.startswith("google"), f
        # רענון אוטומטי: GitHub שומר כל עמוד כעשר דקות בדפדפן. fresh.js בודק מול ver.txt אם העמוד ישן, ואם כן טוען אותו מחדש.
        if "connect-src" in s: s = s.replace("connect-src ", "connect-src 'self' ", 1)
        else: s = s.replace("font-src 'self';", "font-src 'self'; connect-src 'self';", 1)
        s = s.replace('<script src="boot.js', '<script src="fresh.js" data-b="%s"></script>\n<script src="boot.js' % BUILD, 1)
        assert "fresh.js" in s and "connect-src 'self'" in s, f
        io.open(p, "w", encoding="utf-8", newline="\n").write(s)
    io.open(os.path.join(OUT, "ver.txt"), "w", encoding="utf-8", newline="\n").write(BUILD)
    io.open(os.path.join(OUT, "fresh.js"), "w", encoding="utf-8", newline="\n").write(u'''/* אתר הבדיקה בלבד: אם העמוד שבדפדפן ישן מהגרסה שבשרת, טוענים אותו מחדש פעם אחת. */
(function () {
  "use strict";
  var b = document.currentScript.getAttribute("data-b");
  fetch("ver.txt?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (v) {
    v = v.trim(); if (!v || v === b) return;
    try { if (sessionStorage.getItem("ae_fresh") === v) return; sessionStorage.setItem("ae_fresh", v); } catch (e) { return; }
    location.reload();
  }).catch(function () {});
})();
''')
    io.open(os.path.join(OUT, "robots.txt"), "w", encoding="utf-8", newline="\n").write("User-agent: *\nDisallow: /\n")
    io.open(os.path.join(OUT, "track-demo.js"), "w", encoding="utf-8", newline="\n").write(u'''/* אתר הבדיקה בלבד: נתוני דוגמה לעמוד מעקב ההזמנה. הקובץ הזה לא קיים באתר האמיתי. הקוד לכניסה: 123456 */
(function () {
  "use strict";
  var DAY = 86400000, now = Date.now();
  function done(n, first) { var o = {}, i; for (i = 0; i < n; i++) o[i] = now - Math.max(0, first - i * 5) * DAY; return o; }
  function adv() { try { return Math.max(0, Math.min(3, parseInt(localStorage.getItem("ae_demo_adv"), 10) || 0)); } catch (e) { return 0; } }
  window.AE_TRACK_DEMO = function () {
    return [
      { no: "1003", name: "ישראל ישראלי", addr: "הרצל 1, אשדוד", title: "ויטרינה לסלון ודלת כניסה", done: done(4 + adv(), 24), upd: "הייצור הסתיים והמוצרים עברו בקרת איכות. ממתינים לתיאום מועד התקנה.", updAt: now - 2 * DAY, eta: "בעוד כשבועיים", next: "נציג החברה יתקשר לתאם יום התקנה", ua: now },
      { no: "1001", name: "ישראל ישראלי", addr: "הרצל 1, אשדוד", title: "חלונות לקומה שנייה", done: done(7, 60), upd: "", updAt: 0, eta: "", next: "", ua: now - 30 * DAY }
    ];
  };
  document.addEventListener("DOMContentLoaded", function () {
    var g = document.getElementById("tr-gate"); if (!g) return;
    var p = document.createElement("p"); p.className = "tr-note"; p.textContent = "אתר בדיקה: נתוני דוגמה בלבד, לא נשלחת הודעה. מקלידים כל מספר נייד, והקוד הוא 123456.";
    g.appendChild(p);
    /* במקום המנהל באפליקציה: כפתור שמקדם את הזמנה 1003 בשלב, כדי לראות את ההודעה הקופצת */
    var o = document.getElementById("tr-out"), b = document.createElement("button"), m = document.createElement("p");
    b.type = "button"; b.className = "btn ghost"; b.id = "demo-adv"; b.style.width = "100%"; b.style.marginTop = "18px"; b.textContent = "אתר בדיקה: לדמות שהמנהל סימן שלב נוסף";
    m.className = "tr-note"; m.textContent = "אפשר ללחוץ ולעבור מיד לעמוד אחר באתר. ההודעה תקפוץ שם. אם נשארים כאן, היא תקפוץ בתוך כמה שניות.";
    b.addEventListener("click", function () { var n = adv() + 1; try { localStorage.setItem("ae_demo_adv", String(n > 3 ? 0 : n)); } catch (e) {}
      m.textContent = n > 3 ? "ההזמנה חזרה לשלב ההתחלתי. לחצו שוב כדי לקדם אותה." : "סומן שלב נוסף. אפשר לעבור עכשיו לעמוד אחר באתר."; });
    o.appendChild(b); o.appendChild(m);
  });
})();
''')
    # עבודות וקריאות שירות לדוגמה באזור האישי: תמונה מהגלריה של האתר וחשבונית PDF לדוגמה, מוטמעות בקובץ ההדגמה
    import base64, tempfile, glob
    def _jpg(src, vf):
        t = os.path.join(tempfile.mkdtemp(), "x.jpg"); subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", vf, "-q:v", "6", t])
        return "data:image/jpeg;base64," + base64.b64encode(open(t, "rb").read()).decode("ascii")
    def _pdf(lines):
        objs = [b"<< /Type /Catalog /Pages 2 0 R >>", b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>", b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 420 300] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>"]
        txt = b"BT /F1 20 Tf 40 240 Td " + b" 0 -34 Td ".join(b"(" + l.encode("ascii") + b") Tj" for l in lines) + b" ET"
        objs += [b"<< /Length " + str(len(txt)).encode() + b" >>\nstream\n" + txt + b"\nendstream", b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
        out = b"%PDF-1.4\n"; offs = []
        for i, o in enumerate(objs): offs.append(len(out)); out += str(i + 1).encode() + b" 0 obj\n" + o + b"\nendobj\n"
        x = len(out); out += b"xref\n0 " + str(len(objs) + 1).encode() + b"\n0000000000 65535 f \n" + b"".join(("%010d 00000 n \n" % o).encode() for o in offs)
        out += b"trailer\n<< /Size " + str(len(objs) + 1).encode() + b" /Root 1 0 R >>\nstartxref\n" + str(x).encode() + b"\n%%EOF\n"
        return "data:application/pdf;base64," + base64.b64encode(out).decode("ascii")
    _src = sorted(f for f in glob.glob(os.path.join(ROOT, "assets", "g", "vitrines-0*.webp")) if not f.endswith("-t.webp"))[:2]
    _pics = [(_jpg(f, "scale=260:260:force_original_aspect_ratio=increase,crop=260:260"), _jpg(f, "scale=1000:-2")) for f in _src]
    _inv1, _inv2 = _pdf(["Alum Elbaz Ltd.", "Invoice 2041 (demo)", "Service call - wheels"]), _pdf(["Alum Elbaz Ltd.", "Invoice 2038 (demo)", "Advance payment"])
    io.open(os.path.join(OUT, "track-demo.js"), "a", encoding="utf-8", newline="\n").write(u'''
/* עבודות וקריאות שירות לדוגמה: תמונות שאושרו וחשבוניות */
(function () {
  "use strict";
  var DAY = 86400000, now = Date.now(), P = %s, I1 = "%s", I2 = "%s";
  window.AE_TRACK_DEMO_JOBS = function () {
    return [
      { id: "demojob0001", k: "fix", what: "החלפת גלגלים בוויטרינה", name: "ישראל ישראלי", addr: "הרצל 1, אשדוד", st: "done", at: now - 9 * DAY, oid: "",
        files: P.map(function (p, i) { return { id: "demopic000" + i, t: "pic", nm: "", th: p[0], full: p[1], ct: i + 1 }; }).concat([{ id: "demoinv0001", t: "inv", nm: "חשבונית 2041.pdf", th: "", full: I1, ct: 9 }]) },
      { id: "demojob0002", k: "fix", what: "החלפת מנעול בדלת הכניסה", name: "ישראל ישראלי", addr: "הרצל 1, אשדוד", st: "open", at: 0, oid: "", files: [] },
      { id: "demojob0003", k: "proj", what: "ויטרינה לסלון ודלת כניסה", name: "ישראל ישראלי", addr: "הרצל 1, אשדוד", st: "open", at: 0, oid: "1003",
        files: [{ id: "demoinv0002", t: "inv", nm: "חשבונית מקדמה 2038.pdf", th: "", full: I2, ct: 1 }] }
    ];
  };
})();
''' % (__import__("json").dumps([list(p) for p in _pics]), _inv1, _inv2))
    io.open(os.path.join(OUT, "README.md"), "w", encoding="utf-8", newline="\n").write(u"אתר בדיקה של אלום אלבז. לא האתר האמיתי. נבנה אוטומטית מ-tools/build_test.py.\n")
    open(os.path.join(OUT, ".nojekyll"), "a").close()
finally:
    env.pop("AE_DEMO"); subprocess.check_call([sys.executable, os.path.join(ROOT, "tools", "gen.py")], cwd=ROOT, env=env)
print("test site built:", OUT)
