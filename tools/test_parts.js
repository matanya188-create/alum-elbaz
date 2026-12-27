// מריץ את כל הבדיקות של test_site.js בארבעה חלקים במקביל, כל חלק בדפדפן משלו. הרצה: node tools/test_parts.js <אותה תיקייה כמו test_site.js>
// הקבצים הזמניים נכתבים ל-shots/ (מחוץ למאגר). כל חלק כולל גם את הבדיקה שאין שגיאות בדפדפן.
const fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const src = fs.readFileSync(path.join(__dirname, "test_site.js"), "utf8").replace(/\r\n/g, "\n"), dir = path.join(__dirname, "..", "shots"); fs.mkdirSync(dir, { recursive: true });
const cut = t => { const i = src.indexOf("  // ----- " + t); if (i < 0 || src.indexOf("  // ----- " + t, i + 1) > 0) throw new Error("כותרת חסרה או כפולה: " + t); return i; };
const a = cut("שפות ורוחב מסכים"), b = cut("עבודות לפי תחום"), c = cut("עמוד ההדמיה התלת-ממדית"), d = cut("עמוד מניפת הגוונים"), end = src.indexOf('  console.log(out.join("\\n"));'), last = src.lastIndexOf('  check("אין שגיאות בדפדפן', end);
const REAL = '  const real = errors.filter(e => !/example\\.com|Content Security Policy|securitypolicy/i.test(e));\n', ERR = src.slice(last, end), HEAD = src.slice(0, a).replace(/__dirname, "gallery|__dirname, "handles/g, m => m).replace(/__dirname/g, "TOOLS").replace("const out = []", "const out = []"), TAIL = src.slice(end);
const parts = [src.slice(a, b) + REAL + ERR, "  let p, s, o;\n" + src.slice(b, c) + REAL + ERR, "  let p, s, o;\n" + src.slice(c, d) + REAL + ERR, "  let p, s, o;\n" + src.slice(d, end)];
let total = 0, ok = 0, bad = 0;
Promise.all(parts.map((body, i) => new Promise(res => {
  const f = path.join(dir, "_part" + (i + 1) + ".js"); fs.writeFileSync(f, "const TOOLS = " + JSON.stringify(__dirname) + ";\n" + HEAD + body.replace(/__dirname/g, "TOOLS") + TAIL);
  const k = spawn(process.execPath, [f, process.argv[2]], { stdio: ["ignore", "pipe", "pipe"] }); let t = ""; k.stdout.on("data", x => t += x); k.stderr.on("data", x => t += x);
  k.on("close", code => { fs.unlinkSync(f); process.stdout.write(t); const m = /(\d+)\/(\d+) passed/.exec(t); if (m) { ok += +m[1]; total += +m[2]; } if (code || !m) bad++; res(); });
}))).then(() => { console.log("\nTOTAL " + ok + "/" + total + (bad ? ", חלקים שנכשלו: " + bad : ", all parts ok")); process.exit(bad ? 1 : 0); });
