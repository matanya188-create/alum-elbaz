# -*- coding: utf-8 -*-
# בונה את תמונות הגלריה (assets/g) ואת tools/gallery.json ישירות מהתיקיות של מתניה:
# כל תיקייה ב-SRC היא תחום או תת-תחום (TREE). תיקייה שלא מופיעה ב-TREE לא עולה לאתר (הכנות לקבלן, חומר איטום, מחזיר שמן, סרטונים כלליים).
# לכל תמונה: יישור לפי EXIF, הסרת פסים אחידים (שחור/לבן) וסרגלי טלפון מצילומי מסך, תמונה ממוזערת + תמונה גדולה ב-webp, בלי EXIF.
# סרטונים (VIDS): בלי פס הקול ובלי מטא-דאטה, עם תמונת פתיחה. הסרטונים של רשת הפליסה (screens-v01/02) נבנו ידנית ואינם נוגעים כאן.
# הרצה: python tools/gallery.py  ואחריה python tools/gen.py. קובצי הידיות (handles-*) לא נמחקים.
import os, json, io, re, subprocess
from PIL import Image, ImageOps
from watermark import mark, md5   # סימן המים
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = r"C:\Users\matan\Desktop\אלום אלבז\תמונות של עבודות"
OUT = os.path.join(ROOT, "assets", "g")
# (מפתח, שם באתר, תיקייה או רשימת תתי-תחומים). המפתחות הם אותיות לטיניות קטנות בלבד (הם חלק משם הקובץ ומהקישור).
TREE = [
    ("windows", "חלונות", [("wslide", "חלונות הזזה", "חלונות הזזה"), ("wslidefix", "חלון הזזה עם קבוע", "חלון הזזה עם קבוע"),
                           ("wopenfix", "חלונות פתיחה עם קבוע", "חלונות פתיחה עם קבוע"), ("wtilt", "קיפ ודריי קיפ", "קיפ ודריי קיפ"),
                           ("wfixed", "חלון קבוע", "חלון קבוע"), ("wopen", "חלון פתיחה", "חלון פתיחה")]),
    ("vitrines", "ויטרינות", "ויטרינות"),
    ("doors", "דלתות", [("dmain", "דלתות", "דלתות"), ("dopenfix", "דלתות פתיחה עם קבוע", "דלתות פתיחה עם קבוע"),
                        ("dinst", "דלתות למוסדות", "דלתות למוסדות"), ("dslide", "דלתות הזזה", "דלתות הזזה")]),
    ("shutters", "תריסים", "תריסים"),
    ("closures", "סגירות חורף", "סגירות חורף"),
    ("showers", "מקלחונים", "מקלחונים"),
    ("pergolas", "פרגולות", [("palu", "פרגולה אלומיניום", "פרגולה אלומניום"), ("pelec", "פרגולה חשמלית", "פרגולה חשמלית")]),
    ("fences", "שערים וגדרות", "שערים וגדרות"),
    ("office", "מחיצות פנים", "מחיצות פנים"),
    ("cladding", "חיפוי אלומיניום בקליק", "חיפוי אלומיניום בקליק"),
    ("screens", "רשת פליסה", "רשת פליסה"),
    ("projects", "תצלום פרוייקטים", "תצלום פרוייקטים"),
]
EXTRA = [("hwork", "ידיות")]   # תמונות ידיות מעבודות: מוצגות בסוף מדור הידיות, מתחת לקטלוג
# קבצים בתיקיות שעולות שאינם צילומי עבודה שלנו ולכן לא מתפרסמים: דפי קטלוג של ספקים, דוגמאות על שולחן המשרד, תרשים וצילום מסך מאתר אחר
EXCLUDE = {"Screenshot_20260628_174642_Chrome.jpg", "IMG-20250902-WA0011.jpg", "20250627_173737.jpg", "20250627_173830.jpg", "20250627_173834.jpg",
           "20250627_173845.jpg", "20250627_173854.jpg", "20250702_113712.jpg", "20250702_113718.jpg", "20250702_114110.jpg", "20250702_114112.jpg",
           "20250702_114256.jpg", "20250702_114259.jpg", "20250702_114302.jpg", "20250702_114315.jpg", "20250727_084028.jpg"}
# התמונות שמובילות את התחום (וגם מוצגות בעמוד הבית), לפי הסדר
LEAD = ["20260826_154455.jpg", "IMG-20241211-WA0191.jpg", "IMG-20260714-WA0093.jpg", "IMG-20241211-WA0132.jpg", "IMG-20260227-WA0052.jpg",
        "IMG-20241211-WA0057.jpg", "IMG-20241211-WA0079.jpg", "20241130_135651.jpg", "IMG-20241211-WA0175.jpg", "IMG-20260514-WA0034.jpg",
        "IMG-20241211-WA0200.jpg", "IMG-20250126-WA0021.jpg", "20251103_123308.jpg", "20251103_123302.jpg", "Screenshot_20250610_124155_WhatsApp.jpg",
        "IMG-20250703-WA0031.jpg"]
# חיתוך ידני (חלק מהגובה: מלמעלה, מלמטה) לצילומי מסך שסרגל הטלפון מונח בהם על התמונה עצמה
CROP = {"Screenshot_20261006_205305_WhatsAppBusiness.jpg": (0, .07), "Screenshot_20261006_211206_WhatsAppBusiness.jpg": (0, .07), "IMG-20241211-WA0073.jpg": (.05, 0)}
# אותו צילום פעמיים (צילום מסך של אותה תמונה או אותו סרטון)
DROP = {"IMG-20241211-WA0074.jpg", "IMG-20241211-WA0067.jpg"}
# סרטונים: מפתח -> תיקייה. כל קובצי ה-mp4 בתיקייה עולים, בלי קול.
VIDS = {"pelec": "פרגולה חשמלית"}
LEAVES = [(k, n, f) for k, n, f in TREE if isinstance(f, str)] + [s for _, _, f in TREE if not isinstance(f, str) for s in f] + [(k, n, n) for k, n in EXTRA]


def bands(g, axis):
    """מחזיר את הקטע הארוך ביותר של שורות/עמודות שאינן פס אחיד שחור או לבן."""
    w, h = g.size; n = h if axis == 0 else w
    px = g.load(); flat = []
    for i in range(n):
        vals = [px[x, i] for x in range(0, w, max(1, w // 48))] if axis == 0 else [px[i, y] for y in range(0, h, max(1, h // 48))]
        m = sum(vals) / len(vals); sd = (sum((v - m) ** 2 for v in vals) / len(vals)) ** .5
        flat.append(sd < 7 and (m < 22 or m > 236))
    runs = []; s = None
    for i, f in enumerate(flat + [True]):
        if not f and s is None: s = i
        if f and s is not None: runs.append([s, i]); s = None
    if not runs: return 0, n
    merged = [runs[0]]
    for r in runs[1:]:
        if r[0] - merged[-1][1] < n * .012: merged[-1][1] = r[1]
        else: merged.append(r)
    a, b = max(merged, key=lambda r: r[1] - r[0])
    return (a, b) if (b - a) < n * .96 else (0, n)


def prep(path, crop=None):
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    if crop: im = im.crop((0, round(im.height * crop[0]), im.width, round(im.height * (1 - crop[1]))))
    g = im.convert("L").resize((max(1, im.width // 4), max(1, im.height // 4)))
    y0, y1 = bands(g, 0); x0, x1 = bands(g, 1); t = False
    if (y0, y1, x0, x1) != (0, g.height, 0, g.width):
        im = im.crop((x0 * 4, y0 * 4, min(im.width, x1 * 4), min(im.height, y1 * 4))); t = True
    return im, t


def dhash(im):
    g = im.convert("L").resize((17, 16)); p = list(g.tobytes())
    return sum(1 << i for i in range(256) if p[(i // 16) * 17 + i % 16] > p[(i // 16) * 17 + i % 16 + 1])


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):   # נשארים: קטלוג הידיות וסרטוני רשת הפליסה
        if not f.startswith("handles-") and not re.match(r"screens-v\d\d\.", f): os.remove(os.path.join(OUT, f))
    marked = {}; man = {}; log = {"trim": [], "small": [], "dup": [], "skip": []}
    for key, name, folder in LEAVES:
        files = sorted(f for f in os.listdir(os.path.join(SRC, folder)) if f.lower().endswith((".jpg", ".jpeg", ".png")))
        files.sort(key=lambda f: LEAD.index(f) if f in LEAD else 999)
        out = []; hashes = []
        for f in files:
            if f in EXCLUDE or f in DROP: log["skip"].append(f); continue
            im, t = prep(os.path.join(SRC, folder, f), CROP.get(f))
            if t: log["trim"].append(f)
            if min(im.size) < 320: log["small"].append(f); continue
            h = dhash(im)
            if any(bin(h ^ o).count("1") <= 6 for o in hashes): log["dup"].append(f); continue
            hashes.append(h)
            n = len(out) + 1; big = im.copy(); big.thumbnail((1600, 1600), Image.LANCZOS)
            # הממוזערת מוצגת באריח ריבועי חתוך: הצד הקצר הוא שקובע את החדות, ולכן הוא 520 (בתמונה רחבה מאוד גובה 240 יצא מטושטש)
            k = min(1.0, 520.0 / min(im.size)); th = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            if max(th.size) > 1300: th.thumbnail((1300, 1300), Image.LANCZOS)
            mark(big).save(os.path.join(OUT, "%s-%03d.webp" % (key, n)), "WEBP", quality=80, method=5)
            mark(th, True, n <= 2).save(os.path.join(OUT, "%s-%03d-t.webp" % (key, n)), "WEBP", quality=72, method=5)
            it = {"n": n, "w": big.width, "h": big.height, "tw": th.width, "th": th.height, "src": f}
            if f in LEAD: it["lead"] = 1
            out.append(it)
        for q in out:
            for e in ("", "-t"): fn = "%s-%03d%s.webp" % (key, q["n"], e); marked[fn] = md5(os.path.join(OUT, fn))
        man[key] = out; print(key, len(out), flush=True)
    json.dump(dict(sorted(marked.items())), open(os.path.join(ROOT, "tools", "watermark.json"), "w", encoding="utf-8", newline="\n"), indent=0)
    tree = [[k, n, None if isinstance(f, str) else [[sk, sn] for sk, sn, _ in f]] for k, n, f in TREE]
    io.open(os.path.join(ROOT, "tools", "gallery.json"), "w", encoding="utf-8", newline="\n").write(json.dumps({"tree": tree, "items": man}, ensure_ascii=False, separators=(",", ":")))
    vp = os.path.join(ROOT, "tools", "gallery_videos.json"); vid = json.load(open(vp, encoding="utf-8"))
    for key, folder in VIDS.items():
        vs = []
        for n, f in enumerate(sorted(x for x in os.listdir(os.path.join(SRC, folder)) if x.lower().endswith(".mp4")), 1):
            src = os.path.join(SRC, folder, f); mp4 = os.path.join(OUT, "%s-v%02d.mp4" % (key, n)); jpg = mp4[:-4] + ".jpg"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-an", "-map", "0:v:0", "-c:v", "copy", "-map_metadata", "-1", "-movflags", "+faststart", mp4], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", mp4, "-frames:v", "1", "-q:v", "3", jpg], check=True)
            im = Image.open(jpg).convert("RGB"); im.save(mp4[:-4] + ".webp", "WEBP", quality=78, method=5); os.remove(jpg)
            vs.append({"n": n, "w": im.width, "h": im.height, "src": f})
        vid[key] = vs; print("video", key, len(vs))
    io.open(vp, "w", encoding="utf-8", newline="\n").write(json.dumps(vid, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps(log, ensure_ascii=False)); print(sum(len(v) for v in man.values()), "images", sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) // 1024 // 1024, "MB")
