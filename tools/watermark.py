# -*- coding: utf-8 -*-
# סימן מים: הלוגו, שקוף למחצה, על תמונות הגלריה שלנו. gallery.py קורא ל-mark() בזמן בניית התמונות.
# הרצה ישירה מסמנת פעם אחת תמונות קיימות ב-assets/g. watermark.json שומר טביעת אצבע של כל קובץ שסומן, כך שהרצה חוזרת לא מסמנת פעמיים.
# לא מסומנים: handles-* (תמונות מקטלוג היצרן, לא עבודות שלנו).
import glob, hashlib, json, os, re
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "g"); LOG = os.path.join(ROOT, "tools", "watermark.json"); SKIP = ("handles-",)
WHITE, DARK = 0.72, 0.45   # אטימות הלוגו הלבן והצל שמאחוריו
_logo = None
def mark(im, thumb=False, home=False):
    """מחזיר עותק של התמונה עם הלוגו בפינה השמאלית התחתונה. thumb: הממוזערת מוצגת באריח ריבועי שחותך את הקצוות, ולכן הפינה היא של הריבוע המרכזי.
    home: שתי התמונות הראשונות בכל תחום מוצגות גם בעמוד הבית, באריח צר יותר (4:5), ולכן הלוגו נכנס עוד קצת פנימה"""
    global _logo
    if _logo is None: _logo = Image.open(os.path.join(ROOT, "assets", "logo-full.png")).convert("RGBA").getchannel("A"); _logo = _logo.crop(_logo.getbbox())
    w, h = im.size; m = min(w, h); lw = round(m * (0.22 if thumb else 0.19)); lh = round(lw * _logo.height / _logo.width); g = round(m * 0.035)
    x, y = ((w - (min(w, round(h * 0.8)) if home else m)) // 2 + g, (h + m) // 2 - g - lh) if thumb else (g, h - g - lh)
    a = _logo.resize((lw, lh), Image.LANCZOS)
    pad = max(4, lw // 12); full = Image.new("L", (lw + 2 * pad, lh + 2 * pad), 0); full.paste(a, (pad, pad))
    out = im.convert("RGB").copy(); box = (x - pad, y - pad)
    out.paste((0, 0, 0), box, full.filter(ImageFilter.GaussianBlur(max(1.5, lw / 45))).point(lambda v: min(255, round(v * 1.6 * DARK))))
    out.paste((255, 255, 255), box, full.point(lambda v: round(v * WHITE)))
    return out
def md5(p): return hashlib.md5(open(p, "rb").read()).hexdigest()
def one(p):
    im = Image.open(p).convert("RGB"); mark(im, p.endswith("-t.webp"), bool(re.search(r"-00[12]-t\.webp$", p))).save(p, "WEBP", quality=74 if p.endswith("-t.webp") else 82, method=5); return os.path.basename(p), md5(p)
if __name__ == "__main__":
    log = json.load(open(LOG, encoding="utf-8")) if os.path.exists(LOG) else {}
    vids = {os.path.basename(v)[:-4] + ".webp" for v in glob.glob(os.path.join(OUT, "*.mp4"))}   # תמונות פתיחה של סרטונים נשארות זהות לסרטון
    todo = [p for p in sorted(glob.glob(os.path.join(OUT, "*.webp"))) if not os.path.basename(p).startswith(SKIP) and os.path.basename(p) not in vids and log.get(os.path.basename(p)) != md5(p)]
    with ProcessPoolExecutor(8) as ex: log.update(dict(ex.map(one, todo, chunksize=8)))
    json.dump(dict(sorted(log.items())), open(LOG, "w", encoding="utf-8", newline="\n"), indent=0); print("marked", len(todo), "total", len(log))
