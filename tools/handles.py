# -*- coding: utf-8 -*-
# מדור הידיות: תמונות המוצר מקטלוג הידיות של קליל (2024-25), לפי משפחות. לכל ידית: שם, תמונה והגוונים שבהם היא מגיעה.
# המקור: src-img/handles/cat/x<מספר>.png (התמונות כפי שחולצו מה-PDF; התיקייה לא במאגר).
# הפלט: assets/g/handles-NNN.webp (+ -t) על רקע לבן ריבועי, ו-tools/handles.json שממנו gen.py בונה את המדור.
# הרצה: python tools/handles.py   (ואחריה python tools/gen.py)
import io, json, os
from PIL import Image, ImageChops
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src-img", "handles", "cat"); OUT = os.path.join(ROOT, "assets", "g")
# גוונים: מפתח -> עברית (אנגלית וצרפתית ב-site.js תחת hc.<מפתח>)
COL = {"black": "שחור", "white": "לבן", "chrome": "כרום", "bchrome": "כרום מוברש", "silver": "כסף", "natural": "טבעי", "bronze": "ברונזה",
       "raw": "גולמי לצביעה", "ral1013": "RAL 1013", "mf": "MF", "abrass": "פליז עתיק", "rbrass": "פליז חלוד", "mbrass": "פליז מט", "asilver": "כסף עתיק",
       "chr2": "כרום עם כרום מוברש", "bchrblack": "כרום מוברש עם שחור"}
B6 = ["ral1013", "white", "black", "abrass", "rbrass", "asilver"]; B4 = ["black", "abrass", "rbrass", "asilver"]; B3 = ["black", "abrass", "asilver"]
# משפחות לפי סדר הקטלוג: (מפתח, שם בעברית, [(מפתח-שם או None, שם, [תמונות], [גוונים])])
FAM = [
    ("bau", "באוהאוס", [
        (None, "BAU 05", [75], ["black", "bchrome"]), (None, "BAU 05XL", [71], ["black", "bchrome"]),
        (None, "BAU 10", [116], ["black", "chrome"]), (None, "BAU 18", [120], ["black", "bchrome"]),
        (None, "BAU 33", [163], ["black", "bchrome"]), (None, "BAU 33XL", [159], ["black", "bchrome"]),
        (None, "BAU 56", [208], ["black", "white", "silver", "raw"]), (None, "BAU 56XL", [244], ["black", "bchrome"]),
        (None, "BAU 66", [248], ["black", "chrome"]), (None, "BAU 66XL", [295], ["black", "chrome"]),
        (None, "BAU 76", [299], ["black", "silver", "white", "mf"]), (None, "BAU 77", [342], ["black", "chr2"]),
        (None, "BAU 99", [338], ["black", "bchrome"])]),
    ("fine", "FINE", [(None, "FINE K-1", [397], ["black", "bchrome"]), (None, "FINE K-2", [393], ["black", "bchrome"])]),
    ("art", "בלגי ארט", [("art01", "ארט 01", [454, 450, 446], ["black", "white", "bchrome", "abrass", "mbrass", "asilver"])]),
    ("bold", "BOLD", [(None, "EASY XL", [525], ["black", "natural", "white"])]),
    ("belgi", "בלגי", [
        ("duchifat", "דוכיפת", [588], B6), ("dror", "דרור", [584], B6), ("chochit", "חוחית", [640], B4), ("nachlieli", "נחליאלי", [642], B3),
        ("efroni", "עפרוני", [684], B3), ("pashosh", "פשוש", [688], B4), ("tsufit", "צופית", [736], B4), ("snunit", "סנונית", [744], B4),
        ("zamir", "זמיר", [816], B6)]),
    ("basic", "BASIC", [
        (None, "ASTRA", [859], ["black", "bchrome"]), (None, "CLASSIC", [863], ["black", "chrome"]),
        (None, "CLAUDIA", [892], ["black", "white", "natural", "bronze", "raw", "ral1013"]), (None, "COSI", [937], ["black", "natural"]),
        (None, "LAPIA", [941], ["chr2", "bchrblack"]), (None, "MAXIMA", [992], ["black"]), (None, "LASER-XL", [996], ["black", "bchrome"]),
        (None, "LASER", [1015], ["black", "chr2"]), (None, "Q-10", [1034], ["black", "chrome"]), (None, "ROMBO", [1077], ["black", "bchrome"]),
        (None, "ROSITA", [1081], ["black", "white", "natural", "bronze"]), (None, "SASHA", [1140], ["black", "chr2"]),
        (None, "ZED", [1136], ["black", "natural"])]),
]


def square(xs):
    ims = [Image.open(os.path.join(SRC, "x%d.png" % x)).convert("RGB") for x in xs]
    if len(ims) > 1:   # כמה גוונים של אותה ידית זה לצד זה
        ims = [i.crop(ImageChops.difference(i, Image.new("RGB", i.size, (255, 255, 255))).point(lambda v: 255 if v > 12 else 0).getbbox()) for i in ims]   # בלי השוליים הלבנים
        gap = 46; h = max(i.height for i in ims); w = sum(i.width for i in ims) + gap * (len(ims) + 1); row = Image.new("RGB", (w, h + 2 * gap), (255, 255, 255)); x = gap
        for i in ims: row.paste(i, (x, gap + (h - i.height) // 2)); x += i.width + gap
        ims = [row]
    im = ims[0]; s = max(im.size); sq = Image.new("RGB", (s, s), (255, 255, 255)); sq.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    return sq


if __name__ == "__main__":
    for f in os.listdir(OUT):
        if f.startswith("handles-"): os.remove(os.path.join(OUT, f))
    fams = []; n = 0
    for fk, fname, items in FAM:
        out = []
        for nk, name, xs, cols in items:
            n += 1; big = square(xs); big.thumbnail((1000, 1000), Image.LANCZOS); th = big.copy(); th.thumbnail((520, 520), Image.LANCZOS)
            big.save(os.path.join(OUT, "handles-%03d.webp" % n), "WEBP", quality=88, method=5)
            th.save(os.path.join(OUT, "handles-%03d-t.webp" % n), "WEBP", quality=84, method=5)
            out.append({"n": n, "w": big.width, "h": big.height, "tw": th.width, "th": th.height, "name": name, "nk": nk, "cols": [[c, COL[c]] for c in cols]})
        fams.append({"k": fk, "t": fname, "items": out})
    io.open(os.path.join(ROOT, "tools", "handles.json"), "w", encoding="utf-8", newline="\n").write(json.dumps(fams, ensure_ascii=False, separators=(",", ":")))
    print(n, "handles in", len(fams), "families")
