# -*- coding: utf-8 -*-
# מייצר את index.html ואת accessibility.html מאותם חלקים משותפים (ראש, ניווט, תחתית).
# הרצה: python tools/gen.py  (מתוך תיקיית האתר)
import io, os, json, hashlib, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WA = "https://wa.me/972543547192"
# מדידת שימוש אנונימית (GoatCounter, בלי עוגיות). GC = שם החשבון; ריק = בלי מדידה. gc.js הוא עותק של https://gc.zgo.at/count.js
GC = "" if os.environ.get("AE_DEMO") == "1" else "alumelbaz"   # AE_DEMO=1: עותק לאתר הבדיקה, בלי מדידה (ראו tools/build_test.py)
GCURL = "https://%s.goatcounter.com/count" % GC if GC else ""

HEAD = '''<!DOCTYPE html>
<html lang="he" dir="rtl"{tk}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; font-src 'self';{csp_gc} base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#111315">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://alum-elbaz.co.il/{page}">
<meta property="og:site_name" content="אלום אלבז">
<meta property="og:locale" content="he_IL">
<meta property="og:image" content="https://alum-elbaz.co.il/assets/hero-1280.jpg">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="720">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://alum-elbaz.co.il/{page}">
<link rel="icon" href="favicon.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="favicon.png">
<link rel="preload" href="fonts/plex-hebrew-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="styles.css?v={vcss}">
<script src="boot.js?v={vboot}"></script>
</head>
<body>
<a class="skip" href="#main" data-i18n="skip">דילוג לתוכן הראשי</a>
'''

LINKS = '''      <li><a href="{h}#services" data-i18n="nav.what">מה אנחנו עושים</a></li>
      <li><a href="{h}#projects" data-i18n="nav.projects">פרויקטים</a></li>
      <li><a href="{h}#process" data-i18n="nav.process">התהליך</a></li>
      <li><a href="sim.html" data-keep-lang data-i18n="nav.sim">הדמיה</a></li>
      <li><a href="colors.html" data-keep-lang data-i18n="nav.fan">גוונים</a></li>
      <li><a href="{h}#contact" data-i18n="nav.contact">צור קשר</a></li>
      <li><a class="me" href="track.html" data-keep-lang><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20.500c1.600-3.500 4.500-5 8-5s6.400 1.500 8 5"/></svg><span class="me-a" data-i18n="nav.me">אזור אישי</span><span class="me-b" hidden><span data-i18n="nav.hi">שלום,</span> <bdi class="me-n"></bdi><span class="sr me-w" hidden data-i18n="nt.sr">, יש עדכון בהזמנה</span></span></a></li>
'''

NAV = '''<header class="nav">
  <div class="wrap">
    <a class="logo" href="{h}#top"><img src="assets/logo-mark.png" width="206" height="176" alt=""><span class="wm" lang="en">ALUM ELBAZ</span></a>
    <nav aria-label="תפריט" data-i18n-label="menu"><ul class="links">
{links}    </ul></nav>
    <div class="side">
      <div class="langs" role="group" aria-label="Language">
        <button type="button" data-lang="he" lang="he" aria-pressed="true">עב</button>
        <button type="button" data-lang="en" lang="en" aria-pressed="false">EN</button>
        <button type="button" data-lang="fr" lang="fr" aria-pressed="false">FR</button>
      </div>
      <a class="btn primary" href="{wa}" target="_blank" rel="noopener noreferrer" data-i18n="cta.quote">הצעת מחיר</a>
      <button type="button" class="menu-btn" aria-expanded="false" aria-controls="mnav" aria-label="תפריט" data-i18n-label="menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    </div>
  </div>
  <ul class="mnav" id="mnav">
{links}  </ul>
</header>
'''

TAIL = '''<footer><div class="wrap brand"><img src="assets/logo-full.png" width="656" height="560" alt="Alum Elbaz Ltd." loading="lazy" decoding="async"></div><div class="wrap"><span>&copy; <span dir="ltr">2014-2026</span> <span data-i18n="foot.co">אלום אלבז בע״מ</span></span><a href="accessibility.html" data-keep-lang data-i18n="foot.a11y">הצהרת נגישות</a><a href="privacy.html" data-keep-lang data-i18n="foot.priv">פרטיות וזכויות יוצרים</a><a href="track.html" data-keep-lang data-i18n="foot.track">מעקב הזמנה</a></div></footer>

<button type="button" class="fsb" id="fsb" aria-pressed="false" hidden><svg class="i-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><svg class="i-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg><span id="fsb-t">מסך מלא</span></button>
<button type="button" class="fab sh" id="share" aria-label="שיתוף האתר" data-i18n-label="sh.label"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7l7.4-4.3M8.3 13.3l7.4 4.3"/></svg></button>
<p class="shmsg" id="shmsg" role="status" hidden><span data-i18n="sh.copied">הקישור הועתק. אפשר להדביק ולשלוח.</span></p><span hidden id="sh-text" data-i18n="sh.text">אלום אלבז: חלונות, דלתות וויטרינות אלומיניום ברמת גימור של בית יוקרה</span>
<a class="fab ig" href="https://www.instagram.com/alumelbazltd" target="_blank" rel="noopener noreferrer" aria-label="עמוד האינסטגרם שלנו" data-i18n-label="ig.label"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg></a>
<a class="fab wa" href="{wa}" target="_blank" rel="noopener noreferrer" aria-label="שלחו לנו הודעה ב-WhatsApp" data-i18n-label="wa.label"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.300-.200-3 .800.800-2.900-.200-.300A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.200-.100-1.500-.700-1.700-.800s-.400-.100-.600.100-.600.800-.800 1-.300.200-.500.100a6.700 6.700 0 0 1-3.300-2.900c-.200-.400.200-.400.600-1.200a.400.400 0 0 0 0-.400c-.100-.100-.600-1.400-.800-1.900s-.400-.400-.600-.400h-.500a1 1 0 0 0-.700.300 2.900 2.900 0 0 0-.900 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.700 2.300.800 3.100.600a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .200-1.200c-.100-.100-.300-.200-.500-.300Z"/></svg></a>
<button type="button" class="fab acc" aria-expanded="false" aria-controls="acc-panel" aria-label="תפריט נגישות" data-i18n-label="acc.open"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4.500" r="2"/><path d="M20 8.500c-2.700.700-5.300 1-8 1s-5.300-.300-8-1l.500-1.900c2.500.600 5 .900 7.500.900s5-.300 7.500-.900ZM9.500 10h5v4.500l2 6.500-1.900.600-2.200-6h-.800l-2.200 6-1.900-.600 2-6.500Z"/></svg></button>
<div class="acc-panel" id="acc-panel" role="dialog" aria-labelledby="acc-h" hidden>
  <h2 id="acc-h" data-i18n="acc.title">נגישות</h2>
  <div class="opts">
    <button type="button" data-opt="fs" aria-pressed="false"><span data-i18n="acc.fs">הגדלת טקסט</span><span id="acc-fs-level" aria-live="polite"></span></button>
    <button type="button" data-opt="hc" aria-pressed="false"><span data-i18n="acc.hc">ניגודיות גבוהה</span></button>
    <button type="button" data-opt="ul" aria-pressed="false"><span data-i18n="acc.ul">הדגשת קישורים</span></button>
    <button type="button" data-opt="nomo" aria-pressed="false"><span data-i18n="acc.nomo">עצירת אנימציות</span></button>
    <button type="button" data-opt="reset"><span data-i18n="acc.reset">איפוס</span></button>
    <a class="st" href="accessibility.html" data-keep-lang data-i18n="foot.a11y">הצהרת נגישות</a>
    <button type="button" data-opt="close"><span data-i18n="acc.close">סגירה</span></button>
  </div>
</div>
{gcs}<script src="site.js?v={vsite}" defer></script>
</body>
</html>
'''


def ver(name):
    return hashlib.md5(open(os.path.join(ROOT, name), "rb").read()).hexdigest()[:8]


def nav(home):
    h = "" if home else "./"
    return NAV.format(h=h, wa=WA, links=LINKS.format(h=h))


MAN = json.load(open(os.path.join(ROOT, "tools", "photos.json")))


def pic(n, eager=False, sizes="100vw", alt="", extra=""):
    m = MAN[n]; ss = sorted(m["s"])
    tail = ' fetchpriority="high"' if eager else ' loading="lazy" decoding="async"'
    return ('<img src="assets/{n}-{sm}.jpg" srcset="{set}" '
            'sizes="{s}" width="{w}" height="{h}" alt="{alt}"{x}{t}>').format(n=n, sm=ss[0], set=", ".join("assets/%s-%d.jpg %dw" % (n, v, v) for v in ss), s=sizes, w=m["w"], h=m["h"], alt=alt, x=extra, t=tail)


def li(items, cls="rv"):
    return "\n".join('      <li class="{c}"><h3 data-i18n="{k}t">{t}</h3><p data-i18n="{k}p">{p}</p></li>'.format(c=cls, k=k, t=t, p=p)
                     for k, t, p in items)


T1 = "אלום אלבז | חלונות, דלתות וויטרינות אלומיניום ברמת יוקרה"
D1 = "אלום אלבז בע״מ: תכנון, ייצור והתקנה של חלונות, דלתות אלומיניום, ויטרינות, סגירות חורף ותריסים בכל הארץ. 12 שנות ניסיון ושירות VIP."
SVC = [("windows", "svc.1", "חלונות", "הזזה, ציר, קיפ ובלגי, בפרופילים דקים"),
       ("doors", "svc.2", "דלתות אלומיניום", "כניסה, מרפסת והזזה גדולה"),
       ("vitrines", "svc.3", "ויטרינות", "פתחים רחבים עם מינימום מסגרת"),
       ("winter", "svc.4", "סגירות חורף", "מרפסות ופרגולות לשימוש כל השנה"),
       ("shutters", "svc.5", "תריסים", "חשמליים וידניים, בהתאמה לחזית")]
FACTS = [("facts.1", "שירות VIP", "איש קשר אחד מהמדידה ועד ההתקנה, וזמין גם אחריה."),
         ("facts.2", "אחריות מקיפה", "על המוצר ועל ההתקנה, עם ליווי מקצועי גם אחרי המסירה."),
         ("facts.3", "פתרון בעיות מורכבות", "פתחים חריגים, שיפוצים ותיקון עבודות שלא הצליחו."),
         ("facts.4", "אספקה מהירה", "מהזמנה ועד התקנה, בזמני אספקה מהמהירים בארץ.")]
STEPS = [("proc.1", "מדידה באתר", "מגיעים אליך, מודדים כל פתח ומבינים מה חשוב לך."),
         ("proc.2", "תכנון והצעת מחיר", "בוחרים יחד מערכת, גוון וזיגוג. הצעה ברורה ומפורטת."),
         ("proc.3", "ייצור", "ייצור מדויק לפי המידות, עם בקרת איכות לפני יציאה."),
         ("proc.4", "התקנה וליווי", "צוות התקנה מקצועי, מסירה מסודרת ושירות גם אחרי.")]

tiles = "\n".join(
    '      <li class="tile rv"{i}>{img}<div><h3 data-i18n="{k}t">{t}</h3><p data-i18n="{k}p">{p}</p></div></li>'.format(
        i=(' data-i="%d"' % i) if i else "", img=pic(n, sizes="(min-width:860px) 60vw, 100vw"), k=k, t=t, p=p)
    for i, (n, k, t, p) in enumerate(SVC))
_G = json.load(io.open(os.path.join(ROOT, "tools", "gallery.json"), encoding="utf-8"))
GAL = _G["items"]   # מפתח של תחום או תת-תחום -> התמונות שלו
SUBS = {k: subs for k, _, subs in _G["tree"] if subs}   # תחום -> [(מפתח, שם)] של תתי-התחומים, לפי התיקיות של מתניה (tools/gallery.py)
CATS = [(k, n) for k, n, _ in _G["tree"]] + [("handles", "ידיות")]
# הידיות: לא תמונות עבודות אלא קטלוג, לפי משפחות, עם שם וגוונים (tools/handles.py). בסוף המדור: תמונות ידיות מעבודות (hwork)
HND = json.load(io.open(os.path.join(ROOT, "tools", "handles.json"), encoding="utf-8"))
GAL["handles"] = [it for f in HND for it in f["items"]]
HPICK = [next(it for it in GAL["handles"] if it["name"] == n) for n in ("BAU 05", "דרור")]   # שתי התמונות בעמוד הבית
# סרטונים שמוצגים בסוף התחום בעמוד העבודות. בלי קול, חוץ מ-screens-v02 (עם קול, אחרי חיתוך הפנייה בשם ללקוח בתחילתו, 1.22 שניות)
VID = json.load(io.open(os.path.join(ROOT, "tools", "gallery_videos.json"), encoding="utf-8"))


def leaves(c):
    """התמונות של תחום כזוגות (מפתח הקובץ, שם, פריט); בתחום עם תתי-תחומים: של כולם, לפי הסדר."""
    if c in SUBS: return [(sk, sn, it) for sk, sn in SUBS[c] for it in GAL[sk]]
    return [(c, dict(CATS)[c], it) for it in GAL[c]]


def total(c):
    return len(leaves(c)) + (len(GAL["hwork"]) if c == "handles" else 0)


def pair(c):
    """שתי התמונות של התחום בעמוד הבית: המסומנות כמובילות, ואם אין - הראשונות."""
    if c == "handles": return [("handles", "ידיות", it) for it in HPICK]
    L = leaves(c); lead = [x for x in L if x[2].get("lead")]
    return (lead + [x for x in L if not x[2].get("lead")])[:2]


CATS = [(c, n) for c, n in CATS if total(c)]


def gvids(c):
    return "".join('\n      <li class="vid"><video controls playsinline preload="none" poster="assets/g/{c}-v{n:02d}.webp" width="{w}" height="{h}" aria-label="סרטון" data-i18n-label="g.vid">'
                   '<source src="assets/g/{c}-v{n:02d}.mp4" type="video/mp4"></video></li>'.format(c=c, n=v["n"], w=v["w"], h=v["h"]) for v in VID.get(c, []))


def gimg(c, name, it, sizes):
    f = "assets/g/%s-%03d" % (c, it["n"]); alt = "%s %d" % (name, it["n"])
    return ('<button type="button" class="zoom" aria-haspopup="dialog" aria-label="הגדלת התמונה: {alt}"><img src="{f}-t.webp" data-full="{f}.webp" '
            'sizes="{s}" width="{w}" height="{h}" alt="{alt}" data-i18n-alt="g.{c}" data-n="{n}" loading="lazy" decoding="async"></button>'
            ).format(alt=alt, f=f, s=sizes, w=it["tw"], h=it["th"], c=c, n=it["n"])


HSZ = "(min-width:860px) 16vw, 46vw"
gal = "\n".join(
    ('      <li class="cat rv"><h3 data-i18n="g.{c}">{t}</h3><div class="pair">{a}</div>'
     '<a class="more" href="works.html?cat={c}" data-keep-lang><span data-i18n="g.more">לכל התמונות</span><span class="sr">: </span><span class="sr" data-i18n="g.{c}">{t}</span> <span dir="ltr">({n})</span></a></li>'
     ).format(c=c, t=t_, n=total(c), a="".join(gimg(k, n_, it, HSZ) for k, n_, it in pair(c)))
    for c, t_ in CATS)

chips = "\n".join('      <button type="button" class="chip" data-cat="{c}" aria-pressed="false"><span data-i18n="g.{c}">{t}</span> <span class="cnt" dir="ltr">{n}</span></button>'.format(c=c, t=t_, n=total(c)) for c, t_ in CATS)
GSZ = "(min-width:1200px) 230px, (min-width:860px) 24vw, (min-width:600px) 32vw, 48vw"


def hcard(it):
    name = ('<h4 data-i18n="hn.%s">%s</h4>' % (it["nk"], it["name"])) if it["nk"] else ('<h4><bdi>%s</bdi></h4>' % it["name"])
    cols = ", ".join('<span data-i18n="hc.%s">%s</span>' % (k, t) for k, t in it["cols"])
    return '      <li class="hcard">' + gimg("handles", "ידיות", it, GSZ) + name + '<p><span data-i18n="h.col">גוונים</span>: ' + cols + '</p></li>'


def ggrid(c, t_):
    return '<ul class="ggrid">\n{items}\n    </ul>'.format(items="\n".join("      <li>" + gimg(c, t_, it, GSZ) + "</li>" for it in GAL[c]) + gvids(c))


def gsec(c, t_):
    head = '    <section class="gcat" id="g-{c}" data-g="{c}" aria-labelledby="gh-{c}"><h2 id="gh-{c}" data-i18n="g.{c}">{t}</h2>'.format(c=c, t=t_)
    if c == "handles":
        return head + '<p class="hlead" data-i18n="h.lead">ידיות קליל לפי סדרה. מתחת לכל ידית מופיעים הגוונים שבהם היא מגיעה.</p>\n' + "\n".join(
            '    <h3 class="hfam" data-i18n="hf.{k}">{t}</h3><ul class="ggrid hgrid">\n{items}\n    </ul>'.format(k=f["k"], t=f["t"], items="\n".join(hcard(it) for it in f["items"])) for f in HND) + (
            '\n    <div id="g-hwork"><h3 class="hfam" data-i18n="h.work">ידיות בעבודות שלנו</h3>' + ggrid("hwork", "ידיות") + '</div>' if GAL.get("hwork") else "") + "</section>"
    if c in SUBS:   # תחום עם תתי-תחומים: שורת כפתורים ("הכול" + כל תת-תחום), ומתחתיה כל תת-תחום בבלוק משלו
        subs = [(sk, sn) for sk, sn in SUBS[c] if GAL.get(sk)]
        bar = ('<div class="chips subchips" role="group" aria-label="סוגים" data-i18n-label="wk.subs">\n'
               '      <button type="button" class="chip sub" data-sub="" aria-pressed="true"><span data-i18n="g.all">הכול</span> <span class="cnt" dir="ltr">{n}</span></button>\n{b}\n    </div>'
               ).format(n=total(c), b="\n".join('      <button type="button" class="chip sub" data-sub="{k}" aria-pressed="false"><span data-i18n="g.{k}">{t}</span> <span class="cnt" dir="ltr">{n}</span></button>'.format(k=sk, t=sn, n=len(GAL[sk])) for sk, sn in subs))
        return head + bar + "\n" + "\n".join('    <div class="gsub" id="g-{k}" data-sub="{k}"><h3 class="hfam" data-i18n="g.{k}">{t}</h3>{g}</div>'.format(k=sk, t=sn, g=ggrid(sk, sn)) for sk, sn in subs) + "</section>"
    return head + ggrid(c, t_) + "</section>"


gsecs = "\n".join(gsec(c, t_) for c, t_ in CATS)

WORKS = '''
<main id="main" class="works">
  <div class="wrap">
    <h1 data-i18n="wk.h1">העבודות שלנו</h1>
    <p class="lead" data-i18n="wk.lead">כל התמונות, לפי תחום. לחיצה על תמונה מגדילה אותה.</p>
    <div class="chips" role="group" aria-label="תחומים" data-i18n-label="wk.cats">
{chips}
    </div>
{gsecs}
    <a class="back" href="./" data-keep-lang data-i18n="st.back">חזרה לעמוד הבית</a>
  </div>
</main>

'''

MAIN = '''
<main id="main">
<div class="hero" id="top">
  <div class="ph">{hero}<video id="herofilm" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-d="assets/hero-film.mp4" data-m="assets/hero-film-m.mp4"></video><button type="button" id="herobtn" class="herobtn" aria-pressed="false" aria-label="עצירת הסרטון" hidden><span></span></button></div>
  <div class="wrap in">
    <h1 data-i18n-html="hero.h1">אלומיניום <em>ברמת גימור</em> של בית יוקרה.</h1>
    <p data-i18n="hero.p">חלונות, דלתות, ויטרינות וסגירות חורף. תכנון, ייצור והתקנה בכל הארץ, עם ליווי אישי עד אחרי המסירה.</p>
    <div class="cta"><a class="btn primary" href="{wa}" target="_blank" rel="noopener noreferrer" data-i18n="cta.quote">הצעת מחיר</a><a class="btn ghost" href="#projects" data-i18n="cta.projects">לפרויקטים שלנו</a></div>
    <div class="htools"><span class="htools-t" data-i18n="hero.tools">רוצים לעצב את החלום שלכם?</span><span class="htools-b"><a class="hbtn" href="sim.html" data-keep-lang><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4l8-4.6z"/><path d="M4 7.4l8 4.6 8-4.6"/><path d="M12 12v9.2"/></svg><span data-i18n="hero.sim">הדמיה בתלת־ממד</span></a><a class="hbtn" href="colors.html" data-keep-lang><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20 3.2 9.6a11.4 11.4 0 0 1 17.6 0L12 20z"/><path d="M12 20 8.3 6.2"/><path d="M12 20l3.7-13.8"/></svg><span data-i18n="hero.fan">מניפת הגוונים</span></a></span></div>
  </div>
</div>

<section id="services">
  <div class="wrap">
    <h2 class="rv" data-i18n="svc.h2">כל מערכת אלומיניום, מתוכננת לבית שלך.</h2>
    <p class="lead rv" data-i18n="svc.lead">מפתח בודד ועד מעטפת שלמה של וילה. אותה הקפדה על קווים נקיים, איטום ותנועה חלקה.</p>
    <ul class="grid">
{tiles}
    </ul>
    <p class="simcta rv"><span data-i18n="sim.teaser">רוצים לראות איך זה ייראה אצלכם?</span> <a class="btn ghost" href="sim.html" data-keep-lang data-i18n="sim.cta">בנו הדמיה בתלת־ממד</a></p>
  </div>
</section>

<section class="facts" id="why">
  <div class="wrap cols">
    <p class="big rv"><span class="num" data-count="12">12</span><small data-i18n="facts.big">שנות ניסיון באלומיניום</small></p>
    <ul class="list">
{facts}
    </ul>
  </div>
</section>

<section id="projects">
  <div class="wrap">
    <h2 class="rv" data-i18n="gal.h2">עבודות שביצענו.</h2>
    <p class="lead rv" data-i18n="gal.lead">מבחר מתוך פרויקטים שתכננו, ייצרנו והתקנו, לפי תחום.</p>
    <ul class="cats" data-g="home">
{gal}
    </ul>
  </div>
</section>

<section id="process">
  <div class="wrap">
    <h2 class="rv" data-i18n="proc.h2">מהמדידה ועד הבית הגמור.</h2>
    <ol class="steps">
{steps}
    </ol>
  </div>
</section>

<div class="end" id="contact">
  <div class="ph">{endimg}</div>
  <div class="wrap in">
    <div class="end-a">
      <h2 class="rv" data-i18n="end.h2">מתכננים בית או שיפוץ? נשמח לראות את התוכניות.</h2>
      <div class="cta"><a class="btn primary" href="{wa}" target="_blank" rel="noopener noreferrer" data-i18n="cta.quote">הצעת מחיר</a></div>
    </div>
    <address class="end-card rv">
      <ul class="ways">
        <li class="tel"><a href="tel:+972543547192"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3.5h2.5l1.5 4.2-2 1.5a12.5 12.5 0 0 0 6.2 6.2l1.5-2 4.2 1.5v2.5a2.1 2.1 0 0 1-2.3 2.1A16.6 16.6 0 0 1 4.5 5.8a2.1 2.1 0 0 1 2.1-2.3z"/></svg></span><span class="tx"><span class="k" data-i18n="end.call">התקשרו ונשמח להפוך את החלום לחלון&nbsp;(:</span><span class="v"><bdi dir="ltr">054-354-7192</bdi></span></span></a></li>
        <li><a href="mailto:alumelbaz@gmail.com"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></svg></span><span class="tx"><span class="k" data-i18n="end.mail">אימייל</span><span class="v"><bdi dir="ltr">alumelbaz@gmail.com</bdi></span></span></a></li>
        <li><a href="https://www.instagram.com/alumelbazltd" target="_blank" rel="noopener noreferrer"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/></svg></span><span class="tx"><span class="k" data-i18n="end.igk">אינסטגרם</span><span class="v"><bdi dir="ltr">@alumelbazltd</bdi></span></span></a></li>
        <li><a href="https://easy.co.il/page/10022152" target="_blank" rel="noopener noreferrer"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9 6.75 19.6l1-5.8L3.5 9.7l5.9-.9z"/></svg></span><span class="tx"><span class="k" data-i18n="end.easy">דף העסק והביקורות</span><span class="v"><bdi dir="ltr">easy.co.il</bdi></span></span></a></li>
      </ul>
      <figure class="qrb"><img class="qr" src="assets/ig-qr.png" width="548" height="641" alt="QR: instagram.com/alumelbazltd" loading="lazy" decoding="async"><figcaption data-i18n="end.qr">סרקו את הקוד בטלפון ועברו לאינסטגרם שלנו</figcaption></figure>
    </address>
  </div>
</div>
</main>

'''

LB = '''<dialog class="lb" id="lb" aria-label="תצוגת תמונה" data-i18n-label="lb.label">
  <button type="button" class="lb-b lb-x" aria-label="סגירה" data-i18n-label="lb.close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <button type="button" class="lb-b lb-prev" aria-label="התמונה הקודמת" data-i18n-label="lb.prev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  <figure><img id="lb-img" src="assets/g/wslide-001-t.webp" alt="" width="960" height="1200" loading="lazy"><figcaption><span id="lb-cap"></span><span id="lb-n" dir="ltr"></span></figcaption><a class="btn primary lb-wa" id="lb-wa" href="https://wa.me/972543547192" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.300-.200-3 .800.800-2.900-.200-.300A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.200-.100-1.500-.700-1.700-.800s-.400-.100-.600.100-.600.800-.800 1-.300.200-.500.100a6.700 6.700 0 0 1-3.300-2.900c-.200-.400.200-.400.600-1.200a.400.400 0 0 0 0-.400c-.100-.100-.600-1.400-.800-1.900s-.400-.400-.600-.400h-.500a1 1 0 0 0-.700.300 2.900 2.900 0 0 0-.900 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.700 2.300.800 3.100.600a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .200-1.200c-.100-.100-.300-.200-.500-.300Z"/></svg><span data-i18n="lb.ask">מתעניין? שלחו לנו את התמונה</span></a></figure>
  <button type="button" class="lb-b lb-next" aria-label="התמונה הבאה" data-i18n-label="lb.next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
</dialog>
'''

DOC = '''
<main id="main" class="doc">
  <div class="wrap">
    <h1 data-i18n="st.h1">הצהרת נגישות</h1>
    <p data-i18n="st.intro">אלום אלבז בע״מ רוצה שכל אדם יוכל להשתמש באתר הזה בנוחות, כולל אנשים עם מוגבלות.</p>
    <h2 data-i18n="st.h2a">מה עשינו</h2>
    <ul data-i18n-html="st.la"><li>האתר נבנה לפי התקן הישראלי ת״י 5568 ברמה AA (מבוסס על WCAG 2.0).</li><li>ניווט מלא במקלדת, עם סימון ברור של המיקום ועם קישור דילוג לתוכן.</li><li>מבנה סמנטי לקוראי מסך, בעברית, באנגלית ובצרפתית.</li><li>תפריט נגישות: הגדלת טקסט, ניגודיות גבוהה, הדגשת קישורים ועצירת אנימציות.</li><li>האתר מכבד את הגדרת המכשיר להפחתת תנועה.</li></ul>
    <h2 data-i18n="st.h2b">מגבלות ידועות</h2>
    <p data-i18n="st.pb">אנחנו ממשיכים לבדוק ולשפר את האתר. תמונות העבודות מתוארות לפי תחום בלבד, בלי תיאור מפורט. ההדמיה התלת-ממדית היא תצוגה חזותית: הבחירות עצמן נעשות בכפתורים נגישים, והתיאור המלא מופיע בהודעה שנשלחת ב-WhatsApp. אם נתקלת בבעיה, נשמח שתספר לנו ונתקן.</p>
    <h2 data-i18n="st.h2c">נגישות השירות</h2>
    <p data-i18n="st.pc">השירות שלנו ניתן בבית הלקוח או באתר הבנייה: המדידה, הייעוץ וההתקנה נעשים אצלך. אפשר לפנות אלינו בטלפון, ב-WhatsApp או במייל.</p>
    <h2 data-i18n="st.h2d">רכז הנגישות</h2>
    <p data-i18n-html="st.pd">אילן אלבז<br>טלפון: <a href="tel:+972543547192" dir="ltr">054-354-7192</a><br>מייל: <a href="mailto:alumelbaz@gmail.com" dir="ltr">alumelbaz@gmail.com</a></p>
    <p data-i18n="st.updated">ההצהרה עודכנה לאחרונה ב-27 בדצמבר 2026.</p>
    <a class="back" href="./" data-keep-lang data-i18n="st.back">חזרה לעמוד הבית</a>
  </div>
</main>

'''

PRIV = '''
<main id="main" class="doc">
  <div class="wrap">
    <h1 data-i18n="pv.h1">פרטיות וזכויות יוצרים</h1>
    <p data-i18n="pv.in">כאן מוסבר איזה מידע האתר אוסף, למה, למי הוא נמסר ומה הזכויות שלכם. האחראית למידע היא אלום אלבז בע״מ.</p>
    <h2 data-i18n="pv.h2a">גלישה באתר</h2>
    <ul data-i18n-html="pv.la"><li>אפשר לגלוש באתר בלי להירשם ובלי למסור פרטים. אין באתר פרסומות ואין טפסים.</li><li>אנחנו סופרים כניסות בעזרת השירות GoatCounter, בלי עוגיות. נשלחים אליו העמוד שנצפה, האתר שממנו הגעתם, רוחב המסך ולחיצות על כפתורים כמו WhatsApp וטלפון.</li><li>השפה והעדפות הנגישות נשמרות בדפדפן שלכם בלבד.</li><li>האתר מאוחסן ב-GitHub, שמקבל את כתובת ה-IP של המכשיר, כמו כל שרת אינטרנט.</li></ul>
    <h2 data-i18n="pv.h2b">האזור האישי</h2>
    <ul data-i18n-html="pv.lb"><li>כדי לראות הזמנה מקלידים את מספר הטלפון שמסרתם לנו. אין חובה חוקית למסור אותו. בלי המספר אי אפשר להיכנס לאזור האישי, אבל תמיד אפשר לברר את מצב ההזמנה בטלפון.</li><li>המספר משמש כדי לבדוק אם יש עליו הזמנה, לשלוח קוד כניסה ולהציג לכם את ההזמנה שלכם בלבד.</li><li>המספר נמסר ל-Google, ששולחת את הקוד, מגינה מפני שימוש לרעה (reCAPTCHA) ומאחסנת עבורנו את פרטי ההזמנה.</li><li>בהזמנה שמורים השם, הטלפון, הכתובת, תיאור העבודה והשלבים שלה. הפרטים משמשים לביצוע העבודה, לשירות ולאחריות, ולא נמכרים לאף אחד.</li><li>אחרי הכניסה הדפדפן זוכר אתכם. לחיצה על ״התנתק״ מבטלת את זה.</li></ul>
    <h2 data-i18n="pv.h2c">הדמיה ו-WhatsApp</h2>
    <p data-i18n="pv.pc">תמונת ההדמיה נוצרת במכשיר שלכם, ומגיעה אלינו רק אם אתם שולחים אותה. שיחה ב-WhatsApp מתנהלת לפי תנאי הפרטיות של WhatsApp. הפרטים שתכתבו לנו שם ישמשו כדי לענות לכם ולהכין הצעת מחיר.</p>
    <h2 data-i18n="pv.h2d">הזכויות שלכם</h2>
    <p data-i18n-html="pv.pd">אתם רשאים לעיין במידע ששמור עליכם ולבקש לתקן אותו, לפי חוק הגנת הפרטיות. אפשר גם לבקש למחוק מידע, ונעשה זאת אם אין חובה בדין לשמור אותו. פונים לאלום אלבז בע״מ בטלפון <a href="tel:+972543547192" dir="ltr">054-354-7192</a> או במייל <a href="mailto:alumelbaz@gmail.com" dir="ltr">alumelbaz@gmail.com</a>.</p>
    <h2 data-i18n="pv.h2e">זכויות יוצרים</h2>
    <p data-i18n="pv.pe">התמונות, הסרטונים, ההדמיות, הטקסטים, העיצוב והלוגו באתר שייכים לאלום אלבז בע״מ או שמותר לנו להשתמש בהם. אין להעתיק, לפרסם או להשתמש בהם לצורך מסחרי בלי אישור בכתב מאיתנו. מותר לשתף קישור לאתר, ולשתף הדמיה שבניתם לעצמכם. שמות מוצרים וסימני מסחר של חברות אחרות שייכים לבעליהם.</p>
    <p data-i18n="pv.up">העמוד עודכן לאחרונה ב-27 בדצמבר 2026.</p>
    <a class="back" href="./" data-keep-lang data-i18n="st.back">חזרה לעמוד הבית</a>
  </div>
</main>

'''

# AE_EMU=1 מוסיף לכל העמודים את כתובות האמולטור המקומי, לבדיקות בלבד. לא לפרסם קובץ שנוצר כך.
EMU = os.environ.get("AE_EMU") == "1"
FB_HOSTS = "https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com" + (" http://127.0.0.1:9099 http://127.0.0.1:8085" if EMU else "")
# כל העמודים: לקוח שמחובר לאזור האישי מקבל הודעה קופצת על התקדמות בהזמנה (notify.js), ולכן מותרת פנייה ל-Firebase
CSP_GC = " connect-src %s;" % " ".join(x for x in (GCURL, FB_HOSTS) if x)
STG = ["קליטת הזמנה", "הכנת חומר וצביעה", "מדידות סופיות", "ייצור במפעל", "מוכן להתקנה", "התקנה בשטח", "מסירה ואחריות"]
NT = '''<dialog id="nt" aria-labelledby="nt-h">
  <h2 id="nt-h" data-i18n="nt.h">יש עדכון בהזמנה שלכם</h2>
  <ul id="nt-l"></ul>
  <a class="btn" id="nt-go" href="track.html" data-keep-lang data-i18n="nt.go">לצפייה בהזמנה</a>
  <button type="button" class="btn" id="nt-x" data-i18n="nt.x">סגירה</button>
</dialog>
<div id="nt-t" hidden><span data-k="ord" data-i18n="nt.ord">הזמנה</span><span data-k="done" data-i18n="nt.done">הושלם השלב:</span><span data-k="next" data-i18n="nt.next">השלב הבא:</span><span data-k="given" data-i18n="nt.given">ההזמנה נמסרה, ותעודת האחריות מחכה לכם באזור האישי.</span>''' + "".join('<span data-k="st%d" data-i18n="tr.st%d">%s</span>' % (i, i, t) for i, t in enumerate(STG, 1)) + "</div>\n"
assert TAIL.count('<script src="site.js') == 1
TAIL = TAIL.replace('<script src="site.js', NT + '<script type="module" src="notify.js?v=%s"></script>\n<script src="site.js' % ver("notify.js"))
GCS = ('<script data-goatcounter="%s" src="gc.js?v=%s" defer></script>\n' % (GCURL, ver("gc.js"))) if GC else ""
index = (HEAD.format(page="", title=T1, desc=D1, tk="", vcss=ver("styles.css"), vboot=ver("boot.js"), csp_gc=CSP_GC) + nav(True)
         + MAIN.format(hero=pic("hero", eager=True), wa=WA, tiles=tiles, facts=li(FACTS), gal=gal, steps=li(STEPS), endimg=pic("contact"))
         # אותה גלריה מוטמעת גם בעמוד הבית (מוסתרת), כך שהקישורים "לכל התמונות" מחליפים תצוגה בלי לטעון עמוד
         + WORKS.format(chips=chips, gsecs=gsecs).replace('<main id="main" class="works">', '<section id="wv" class="works" tabindex="-1" hidden>').replace("</main>", "</section>")
         + LB + TAIL.format(wa=WA, vsite=ver("site.js"), gcs=GCS))
acc = (HEAD.format(page="accessibility.html", title="הצהרת נגישות | אלום אלבז", desc="הצהרת הנגישות של אתר אלום אלבז בע״מ.", tk=' data-title-key="st.title"', vcss=ver("styles.css"), vboot=ver("boot.js"), csp_gc=CSP_GC)
       + nav(False) + DOC + TAIL.format(wa=WA, vsite=ver("site.js"), gcs=GCS))
works = (HEAD.format(page="works.html", title="העבודות שלנו | אלום אלבז", desc="כל תמונות העבודות של אלום אלבז בע״מ לפי תחום: חלונות, ויטרינות, דלתות, מקלחונים, פרגולות ועוד.", tk=' data-title-key="wk.title"', vcss=ver("styles.css"), vboot=ver("boot.js"), csp_gc=CSP_GC)
         + nav(False) + WORKS.format(chips=chips, gsecs=gsecs) + LB + TAIL.format(wa=WA, vsite=ver("site.js"), gcs=GCS))
io.open(os.path.join(ROOT, "works.html"), "w", encoding="utf-8", newline="\n").write(works)
io.open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8", newline="\n").write(index)
priv = (HEAD.format(page="privacy.html", title="פרטיות וזכויות יוצרים | אלום אלבז", desc="איזה מידע האתר של אלום אלבז בע״מ אוסף, למה, ומה הזכויות שלכם.", tk=' data-title-key="pv.title"', vcss=ver("styles.css"), vboot=ver("boot.js"), csp_gc=CSP_GC)
        + nav(False) + PRIV + TAIL.format(wa=WA, vsite=ver("site.js"), gcs=GCS))
io.open(os.path.join(ROOT, "privacy.html"), "w", encoding="utf-8", newline="\n").write(priv)
io.open(os.path.join(ROOT, "accessibility.html"), "w", encoding="utf-8", newline="\n").write(acc)
# ---- עמוד ההדמיה התלת-ממדית ----
def chips(gid, items):
    return '<div class="chips" id="%s">' % gid + "".join('<button type="button" class="chip" data-v="%s" aria-pressed="false"%s>%s</button>' % (v, (' data-i18n="%s"' % k) if k else "", lab) for v, k, lab in items) + "</div>"

SIMP = '''
<main id="main" class="simp">
  <div class="wrap">
    <h1 data-i18n="sim.h1">בנו את החלון שלכם בתלת־ממד</h1>
    <p class="lead" data-i18n="sim.lead">בוחרים מוצר, מידות וצבע, פותחים וסוגרים, ושולחים לנו לקבלת הצעת מחיר.</p>
    <div class="sim-grid">
      <div class="sim-stage" id="sim-stage">
        <canvas id="sim-cv" role="img" aria-label="הדמיה תלת־ממדית של המוצר" data-i18n-label="sim.cv" data-engine="ae3d.min.js?v=%(veng)s"></canvas>
        <p class="sim-msg" id="sim-load" data-i18n="sim.load">טוען את ההדמיה…</p>
        <p class="sim-msg" id="sim-no" hidden data-i18n="sim.no">המכשיר הזה לא מציג תלת־ממד. אפשר לראות את העבודות שלנו בגלריה, או לשלוח לנו הודעה.</p>
        <div class="sim-bar" id="sim-bar" hidden>
          <button type="button" class="chip" id="sim-open" aria-pressed="false" data-i18n="sim.open">פתיחה</button>
          <button type="button" class="chip" id="sim-tilt" aria-pressed="false" hidden data-i18n="sim.tilt">קיפ</button>
          <button type="button" class="chip" id="sim-shut" aria-pressed="false" hidden><span id="sim-sh1" data-i18n="sim.shut">תריס למטה</span><span id="sim-sh2" hidden data-i18n="sim.louv">סגירת הרפפות</span></button>
          <button type="button" class="chip" id="sim-night" aria-pressed="false" data-i18n="sim.night">ערב</button>
          <button type="button" class="chip" data-view="in" data-i18n="sim.vin">מבפנים</button>
          <button type="button" class="chip" data-view="out" data-i18n="sim.vout">מבחוץ</button>
          <button type="button" class="chip" data-view="near" data-i18n="sim.vnear">מקרוב</button>
        </div>
        <p class="sim-hint" data-i18n="sim.hint">גוררים כדי לסובב. גלגלת או צביטה כדי להתקרב.</p>
      </div>
      <div class="sim-panel">
        <fieldset><legend data-i18n="sim.prod">מוצר</legend>%(prod)s</fieldset>
        <fieldset id="sim-f-a"><legend data-i18n="sim.a">צורת הקשת</legend>%(xa)s</fieldset>
        <fieldset id="sim-f-rf"><legend data-i18n="sim.rf">גג הפרגולה</legend>%(xrf)s</fieldset>
        <fieldset id="sim-f-cl"><legend data-i18n="sim.fb">גוון הבד</legend>%(xfb)s</fieldset>
        <fieldset id="sim-f-sp"><legend data-i18n="sim.sp">נשיאה</legend>%(xsp)s</fieldset>
        <fieldset id="sim-f-sl"><legend data-i18n="sim.sl">גוון השלבים</legend>%(xsl)s</fieldset>
        <fieldset id="sim-fs"><legend data-i18n="sim.ser">סדרת פרופיל (קליל)</legend>%(series)s</fieldset>
        <fieldset id="sim-fn"><legend data-i18n="sim.wn">כנפיים</legend>%(wings)s</fieldset>
        <fieldset id="sim-fd"><legend data-i18n="sim.dir">כיוון פתיחה</legend>%(dirs)s</fieldset>
        <fieldset><legend data-i18n="sim.size">מידות (ס״מ)</legend>
          <label class="rng"><span data-i18n="sim.w">רוחב</span><input type="range" id="sim-w" min="60" max="600" step="5" value="400"><output id="sim-wo" for="sim-w" dir="ltr">400</output></label>
          <label class="rng"><span data-i18n="sim.h">גובה</span><input type="range" id="sim-h" min="50" max="270" step="5" value="240"><output id="sim-ho" for="sim-h" dir="ltr">240</output></label>
          <label class="rng" id="sim-ldp" hidden><span data-i18n="sim.dp">עומק</span><input type="range" id="sim-dp" min="150" max="500" step="5" value="320"><output id="sim-dpo" for="sim-dp" dir="ltr">320</output></label>
        </fieldset>
        <fieldset id="sim-fb"><legend data-i18n="sim.box">תריס גלילה</legend>%(box)s</fieldset>
        <fieldset id="sim-fo"><legend data-i18n="sim.op">הפעלת התריס</legend>%(shop)s</fieldset>
        <fieldset id="sim-fos"><legend data-i18n="sim.os">צד ההפעלה (במבט מבפנים)</legend>%(shside)s</fieldset>
        <fieldset id="sim-fg"><legend data-i18n="sim.glass">זכוכית</legend>%(glass)s</fieldset>
        <fieldset id="sim-fh"><legend data-i18n="sim.handle">ידית</legend>%(handle)s</fieldset>
        <fieldset id="sim-fhf"><legend data-i18n="sim.hfin">גוון הידית</legend>%(hfin)s</fieldset>
        <fieldset><legend><span data-i18n="sim.color">צבע פרופיל</span><span class="cn" id="sim-cn"></span></legend>
          <div class="sws" id="sim-c"></div>
          <p class="sim-note" data-i18n="sim.note">הגוונים לפי מניפת קליל. הצבע על המסך הוא קירוב בלבד; לבחירה סופית רואים מניפה אמיתית.</p>
        </fieldset>
        <a class="btn primary" id="sim-wa" href="%(wa)s" target="_blank" rel="noopener noreferrer" data-i18n="sim.send">שלחו לי הצעת מחיר על זה</a>
        <p class="sim-note" id="sim-paste" hidden data-i18n="sim.paste">ייפתח וואטסאפ ווב עם המפרט, ותמונת ההדמיה תועתק. בחלון ההודעה לוחצים Ctrl+V כדי לצרף אותה, ושולחים.</p>
        <p class="sim-note" id="sim-direct" role="status" hidden><span data-i18n="sim.direct">לא מצאתם אותנו ברשימת אנשי הקשר?</span> <a id="sim-direct-a" href="%(wa)s" target="_blank" rel="noopener noreferrer" data-i18n="sim.direct2">לצ׳אט ישיר איתנו, בלי תמונה</a></p>
        <p class="sim-note" data-i18n="sim.note2">ההדמיה להמחשה בלבד. המידות והפרטים הסופיים נקבעים במדידה אצלכם.</p>
        <span hidden id="sim-t-illus" data-i18n="sim.illus">להמחשה בלבד</span><span hidden id="sim-t-handle" data-i18n="sim.handle">ידית</span><span hidden id="sim-t-msg" data-i18n="sim.msg">שלום, בניתי הדמיה באתר שלכם ואשמח לקבל הצעת מחיר:</span><span hidden id="sim-t-wings" data-i18n="sim.wn2">כנפיים</span><span hidden id="sim-t-fixed" data-i18n="sim.fixed">קבוע</span><span hidden id="sim-t-h" data-i18n="sim.h2">גובה</span><span hidden id="sim-t-cm" data-i18n="sim.cm">ס״מ</span><span hidden id="sim-t-color" data-i18n="sim.col2">צבע</span><span hidden id="sim-t-osr" data-i18n="sim.osr2">הפעלה מימין</span><span hidden id="sim-t-osl" data-i18n="sim.osl2">הפעלה משמאל</span><span hidden id="sim-t-ser" data-i18n="sim.ser2">קליל</span><span hidden id="sim-t-she" data-i18n="sim.she">עם תריס גלילה חשמלי</span><span hidden id="sim-t-shr" data-i18n="sim.shr">עם תריס גלילה ידני (רצועה)</span>
      </div>
    </div>
    <a class="back" href="./" data-keep-lang data-i18n="st.back">חזרה לעמוד הבית</a>
  </div>
</main>

''' % dict(veng=ver("ae3d.min.js"), wa=WA,
    prod=chips("sim-p", [("ws", "sim.p.ws", "חלון הזזה"), ("wh", "sim.p.wh", "חלון ציר ודריי קיפ"), ("be", "sim.p.be", "חלון בלגי"), ("vit", "sim.p.vit", "ויטרינה"), ("door", "sim.p.door", "דלת"), ("arw", "sim.p.arw", "חלון קשת"), ("ard", "sim.p.ard", "דלת קשת"), ("lou", "sim.p.lou", "תריס רפפות"), ("pal", "sim.p.pal", "פרגולת אלומיניום"), ("pel", "sim.p.pel", "פרגולה חשמלית")]),
    xa=chips("sim-a", [("round", "sim.a.r", "עגולה"), ("point", "sim.a.p", "אלאדין (מחודדת)")]),
    xrf=chips("sim-rf", [("fabric", "sim.rf.f", "בד מתקפל"), ("louver", "sim.rf.l", "רפפות מסתובבות")]),
    xfb=chips("sim-cl", [("cream", "sim.fb.c", "שמנת"), ("gray", "sim.fb.g", "אפור"), ("dark", "sim.fb.d", "אפור כהה")]),
    xsp=chips("sim-sp", [("posts", "sim.sp.p", "על עמודים"), ("rods", "sim.sp.r", "תלויה במוטות")]),
    xsl=chips("sim-sl", [("same", "sim.sl.s", "כמו הפרופיל"), ("wood", "sim.sl.w", "דמוי עץ")]),
    wings=chips("sim-n", [("0", "sim.fixed", "קבוע")] + [(str(n), "", str(n)) for n in (1, 2, 3, 4)]),
    series=chips("sim-s", [(c, "", c) for c in ("7000", "9000", "9200", "9400", "2200", "1700", "7300", "4500", "5500", "5600", "4300", "4100")]),
    dirs=chips("sim-d", [("center", "sim.d.c", "מהאמצע"), ("toright", "sim.d.r", "כולן לימין"), ("toleft", "sim.d.l", "כולן לשמאל")]),
    box=chips("sim-b", [("0", "sim.b0", "בלי"), ("1", "sim.b1", "עם תריס")]),
    shside=chips("sim-os", [("right", "sim.osr", "ימין"), ("left", "sim.osl", "שמאל")]),
    shop=chips("sim-o", [("electric", "sim.oe", "חשמלי"), ("rope", "sim.or", "ידני, עם רצועה")]),
    handle=chips("sim-hd", [("q10", "", "Q-10"), ("laser", "", "LASER"), ("astra", "", "ASTRA"), ("bauhaus", "", "BAUHAUS"), ("qmini", "", "Q-Mini"), ("dror", "sim.hd.dror", "דרור"), ("xl-bauhaus", "", "BAUHAUS 3479"), ("xl-laser", "", "LASER 3477"), ("xl-qmini", "", "Q-Mini 3492"), ("recess", "sim.hd.recess", "שקועה"), ("pull", "sim.hd.pull", "ידית משיכה")]),
    hfin=chips("sim-hf", [("black", "sim.hf.black", "שחור"), ("chrome", "sim.hf.chrome", "כרום"), ("natural", "sim.hf.natural", "אלגון טבעי"), ("brass", "sim.hf.brass", "פליז עתיק"), ("white", "sim.hf.white", "לבן")]),
    glass=chips("sim-g", [("clear", "sim.g.c", "שקופה"), ("frost", "sim.g.f", "חלבית"), ("tint", "sim.g.t", "כהה")]))
simpage = (HEAD.format(page="sim.html", title="הדמיה בתלת־ממד | אלום אלבז", desc="בנו חלון, ויטרינה, דלת, תריס או פרגולת אלומיניום בתלת־ממד: בחרו מידות וצבע מקליל, פתחו וסגרו, ושלחו לקבלת הצעת מחיר.", tk=' data-title-key="sim.title"', vcss=ver("styles.css"), vboot=ver("boot.js"), csp_gc=CSP_GC)
           + nav(False) + SIMP + TAIL.format(wa=WA, vsite=ver("site.js"), gcs=GCS).replace('<script src="site.js', '<script src="sim.js?v=%s" defer></script>\n<script src="site.js' % ver("sim.js")))
io.open(os.path.join(ROOT, "sim.html"), "w", encoding="utf-8", newline="\n").write(simpage)
# ---- עמוד מניפת הגוונים ----
FANP = '''
<main id="main" class="simp fanp">
  <div class="wrap">
    <h1 data-i18n="fan.h1">מניפת הגוונים</h1>
    <p class="lead" data-i18n="fan.lead">גווני קליל לפרופילי האלומיניום, לפי בתי הצבע של המניפה. לוחצים על גוון כדי לראות אותו מקרוב.</p>
    <div class="chips" id="fan-h" role="group" aria-label="בתי הצבע" data-i18n-label="fan.houses">%(houses)s</div>
    <div class="fan-grid">
      <div class="fan-stage">
        <canvas id="fan-cv" role="img" aria-label="מניפת גוונים תלת־ממדית" data-i18n-label="fan.cv" data-engine="ae3d.min.js?v=%(veng)s"></canvas>
        <p class="sim-msg" id="fan-load" data-i18n="fan.load">טוען את המניפה…</p>
        <p class="sim-msg" id="fan-no" hidden data-i18n="fan.no">המכשיר הזה לא מציג תלת־ממד. אפשר לבחור גוון מהרשימה שלמטה.</p>
        <button type="button" class="chip fan-back" id="fan-back" hidden data-i18n="fan.back">חזרה למניפה</button>
        <p class="sim-hint" id="fan-hint" data-i18n="fan.hint">לוחצים על פס כדי לראות את הגוון לבדו. גוררים לצדדים כדי לסובב את המניפה.</p>
      </div>
      <div class="fan-panel">
        <h2 class="fan-ht" id="fan-ht"></h2>
        <p class="fan-tip" id="fan-tip" data-i18n="fan.tip">בחרו גוון מהמניפה או מהרשימה.</p>
        <div class="fan-info" id="fan-info" hidden aria-live="polite">
          <span class="fan-chip" id="fan-chip"></span>
          <div><p class="fan-name" id="fan-name"></p><p class="fan-meta"><bdi id="fan-code"></bdi> · <span id="fan-fin"></span></p></div>
          <a class="btn primary" id="fan-sim" href="sim.html" data-keep-lang data-i18n="fan.sim">לראות את הגוון על חלון</a>
          <a class="btn ghost" id="fan-wa" href="%(wa)s" target="_blank" rel="noopener noreferrer" data-i18n="fan.wa">לשאול על הגוון ב-WhatsApp</a>
        </div>
        <div class="fan-list" id="fan-list"></div>
        <p class="sim-note fan-note"><span data-i18n="fan.note">הגוונים לפי מניפת קליל. הצבע על המסך הוא קירוב בלבד ומשתנה בין מסכים!</span> <svg class="warn" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v4.5"/><path d="M12 17.6v.1"/></svg></p>
        <span hidden id="fan-t-fine" data-i18n="fan.fine">גימור FINE IRON, מטאלי עדין</span><span hidden id="fan-t-iron" data-i18n="fan.iron">גימור IRON, מחוספס</span><span hidden id="fan-t-mat" data-i18n="fan.mat">גימור מט</span><span hidden id="fan-t-cover" data-i18n="fan.cover">גווני קליל</span><span hidden id="fan-t-msg" data-i18n="fan.msg">שלום, ראיתי באתר שלכם את הגוון הזה ואשמח לקבל פרטים:</span>
      </div>
    </div>
    <a class="back" href="./" data-keep-lang data-i18n="st.back">חזרה לעמוד הבית</a>
  </div>
</main>

''' % dict(veng=ver("ae3d.min.js"), wa=WA,
    houses="".join('<button type="button" class="chip" data-v="%s" aria-pressed="false"><span class="hn" data-i18n="fan.h.%s">%s</span></button>' % (k, k, t) for k, t in
                   [("neutral", "הבית הניטרלי"), ("present", "הבית הנוכח"), ("smart", "הבית המתוחכם"), ("forest", "הבית בחורש"), ("free", "בית של חופש")]))
fanpage = (HEAD.format(page="colors.html", title="מניפת הגוונים | אלום אלבז", desc="מניפת גווני קליל לחלונות ודלתות אלומיניום בתלת־ממד: בחרו בית צבע, פתחו את המניפה וראו כל גוון מקרוב.", tk=' data-title-key="fan.title"', vcss=ver("styles.css"), vboot=ver("boot.js"), csp_gc=CSP_GC)
           + nav(False) + FANP + TAIL.format(wa=WA, vsite=ver("site.js"), gcs=GCS).replace('<script src="site.js', '<script src="colors.js?v=%s" defer></script>\n<script src="site.js' % ver("colors.js")))
io.open(os.path.join(ROOT, "colors.html"), "w", encoding="utf-8", newline="\n").write(fanpage)
# קבצים למנועי חיפוש
TRACKP = '''
<main id="main" class="trk">
  <header class="tr-hero">
    <h1 data-i18n="tr.h1">מעקב הזמנה</h1>
    <p data-i18n="tr.lead">כאן רואים באיזה שלב ההזמנה שלכם, מקליטת ההזמנה ועד המסירה.</p>
  </header>
  <div class="tr-wrap">
    <section class="tr-sheet tr-first" id="tr-gate">
      <p class="tr-msg" id="tr-load" role="status" data-i18n="tr.load">טוען…</p>
      <form class="tr-form" id="tr-in" hidden novalidate>
        <label for="tr-phone" data-i18n="tr.phone">מספר הטלפון שמסרתם לנו</label>
        <input id="tr-phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" maxlength="20" placeholder="050-1234567" aria-describedby="tr-note tr-err">
        <button type="submit" class="btn primary" id="tr-send" data-i18n="tr.send">שלחו לי קוד</button>
        <p class="tr-note" id="tr-note" data-i18n="tr.note">נשלח אליכם קוד חד־פעמי בהודעת SMS. מספר הטלפון נמסר ל-Google לצורך האימות ולמניעת שימוש לרעה.</p>
        <p class="tr-note tr-priv"><span data-i18n="tr.priv">מסירת המספר תלויה ברצונכם, והוא משמש רק לכניסה ולהצגת ההזמנה שלכם.</span> <a href="privacy.html" data-keep-lang data-i18n="foot.priv">פרטיות וזכויות יוצרים</a></p>
      </form>
      <form class="tr-form" id="tr-code" hidden novalidate>
        <p class="tr-sent" id="tr-sent" role="status"></p>
        <label for="tr-otp" data-i18n="tr.otp">הקוד שקיבלתם בהודעה</label>
        <input id="tr-otp" type="text" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="6" pattern="[0-9]*" aria-describedby="tr-err">
        <button type="submit" class="btn primary" id="tr-go" data-i18n="tr.go">כניסה</button>
        <button type="button" class="btn ghost" id="tr-back" data-i18n="tr.back">מספר אחר</button>
      </form>
      <p class="tr-err" id="tr-err" role="alert" hidden></p>
    </section>
    <div id="tr-out" hidden>
      <p class="tr-sheet tr-first tr-msg" id="tr-none" hidden data-i18n="tr.none">לא מצאנו הזמנה פעילה על המספר הזה. אם הזמנתם אצלנו, כתבו לנו ונבדוק.</p>
      <div id="tr-list"></div>
      <div class="tr-acts">
        <a href="tel:+972543547192"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h3l2 5-2.5 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/></svg><span data-i18n="tr.call">התקשרו אלינו</span></a>
        <a class="wa" href="%(wa)s" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.400-4.200A8 8 0 1 1 8.300 19z"/><path d="M9 9c0 3 3 6 6 6l1-1.500-2-1-1 .800c-.800-.400-1.600-1.200-2-2l.800-1-1-2z"/></svg><span>WhatsApp</span></a>
        <button type="button" id="tr-exit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/></svg><span data-i18n="tr.exit">התנתק/י</span></button>
      </div>
      <dialog id="tr-ask" aria-labelledby="tr-ask-h">
        <h2 id="tr-ask-h" data-i18n="tr.ask">להתנתק מהאזור האישי?</h2>
        <p data-i18n="tr.askb">בכניסה הבאה תצטרכו להקליד שוב את מספר הטלפון ולקבל קוד חדש ב-SMS.</p>
        <div class="tr-askb">
          <button type="button" class="btn primary" id="tr-ask-no" data-i18n="tr.stay">להישאר מחובר/ת</button>
          <button type="button" class="btn" id="tr-ask-yes" data-i18n="tr.exit">התנתק/י</button>
        </div>
      </dialog>
      <dialog id="tr-pv" aria-label="תמונה מהעבודה" data-i18n-label="tr.job.pic">
        <button type="button" class="btn" id="tr-pv-x" data-i18n="tr.job.close">סגירה</button>
        <img id="tr-pv-img" alt="">
      </dialog>
    </div>
    <div id="tr-t" hidden>%(spans)s<span data-k="wr.x0" data-i18n="tr.wr.x0">האחריות אינה חלה על:</span><span data-k="wr.x1" data-i18n="tr.wr.x1">שבר, סדק או שריטה בזכוכית, ופגיעה בפרופילים או בצבע, שנגרמו אחרי המסירה.</span><span data-k="wr.x2" data-i18n="tr.wr.x2">נזק משימוש לא סביר במוצר, מהפעלת כוח או מתאונה.</span><span data-k="wr.x3" data-i18n="tr.wr.x3">נזק מפריצה, שריפה, רטיבות במבנה, תזוזה של המבנה או פגעי מזג אוויר חריגים.</span><span data-k="wr.x4" data-i18n="tr.wr.x4">תיקון, שינוי או פירוק שבוצעו על ידי מי שאינו מטעם אלום אלבז.</span><span data-k="wr.x5" data-i18n="tr.wr.x5">לקבלת שירות במסגרת האחריות פונים אלינו בטלפון או ב-WhatsApp, עם מספר ההזמנה.</span><span data-k="job.view" data-i18n="tr.job.view">צפייה</span><span data-k="job.dl" data-i18n="tr.job.dl">הורדה</span><span data-k="job.fix" data-i18n="tr.job.fix">קריאת שירות</span><span data-k="job.proj" data-i18n="tr.job.proj">עבודה</span><span data-k="job.done" data-i18n="tr.job.done">בוצע</span><span data-k="job.open" data-i18n="tr.job.open">בטיפול</span><span data-k="job.pics" data-i18n="tr.job.pics">תמונות מהעבודה</span><span data-k="job.inv" data-i18n="tr.job.inv">חשבונית</span><span data-k="job.zoom" data-i18n="tr.job.zoom">הגדלת התמונה</span><span data-k="e.file" data-i18n="tr.e.file">הקובץ לא נטען. בדקו את החיבור לאינטרנט ונסו שוב.</span></div>
  </div>
</main>

''' % dict(wa=WA, spans='''<span data-k="st1" data-i18n="tr.st1">קליטת הזמנה</span><span data-k="st2" data-i18n="tr.st2">הכנת חומר וצביעה</span><span data-k="st3" data-i18n="tr.st3">מדידות סופיות</span><span data-k="st4" data-i18n="tr.st4">ייצור במפעל</span><span data-k="st5" data-i18n="tr.st5">מוכן להתקנה</span><span data-k="st6" data-i18n="tr.st6">התקנה בשטח</span><span data-k="st7" data-i18n="tr.st7">מסירה ואחריות</span><span data-k="done" data-i18n="tr.done">הושלם</span><span data-k="cur" data-i18n="tr.cur">בתהליך</span><span data-k="wait" data-i18n="tr.wait">ממתין</span><span data-k="ord" data-i18n="tr.ord">הזמנה</span><span data-k="hello" data-i18n="tr.hello">שלום,</span><span data-k="prog" data-i18n="tr.prog">התקדמות</span><span data-k="delivered" data-i18n="tr.delivered">הפרויקט נמסר</span><span data-k="upd" data-i18n="tr.upd">עדכון מהחברה</span><span data-k="eta" data-i18n="tr.eta">צפי להתקנה (משוער, לא סופי)</span><span data-k="next" data-i18n="tr.next">הפעולה הבאה</span><span data-k="wr" data-i18n="tr.wr">תעודת אחריות</span><span data-k="wr.name" data-i18n="tr.wr.name">שם הלקוח</span><span data-k="wr.no" data-i18n="tr.wr.no">מספר הזמנה</span><span data-k="wr.addr" data-i18n="tr.wr.addr">כתובת</span><span data-k="wr.title" data-i18n="tr.wr.title">תיאור העבודה</span><span data-k="wr.given" data-i18n="tr.wr.given">תאריך המסירה</span><span data-k="wr.until" data-i18n="tr.wr.until">האחריות בתוקף עד</span><span data-k="wr.txt" data-i18n="tr.wr.txt">אלום אלבז מעניקה אחריות לשנה אחת מיום המסירה על העבודה שבוצעה בהזמנה זו.</span><span data-k="wr.print" data-i18n="tr.wr.print">הדפסה או שמירה כ-PDF</span><span data-k="e.phone" data-i18n="tr.e.phone">מספר הטלפון לא תקין. מקלידים מספר נייד ישראלי, למשל 050-1234567.</span><span data-k="e.send" data-i18n="tr.e.send">לא הצלחנו לשלוח קוד כרגע. נסו שוב בעוד כמה דקות, או כתבו לנו ב-WhatsApp.</span><span data-k="e.many" data-i18n="tr.e.many">נשלחו יותר מדי בקשות מהמכשיר הזה. נסו שוב מאוחר יותר.</span><span data-k="e.code" data-i18n="tr.e.code">הקוד לא נכון. בדקו את ההודעה ונסו שוב.</span><span data-k="e.exp" data-i18n="tr.e.exp">תוקף הקוד פג. בקשו קוד חדש.</span><span data-k="e.load" data-i18n="tr.e.load">לא הצלחנו לטעון את ההזמנה. בדקו את החיבור לאינטרנט ונסו שוב.</span><span data-k="sent" data-i18n="tr.sent">שלחנו קוד למספר</span><span data-k="pctnote" data-i18n="tr.pctnote">האחוז מראה כמה שלבים הושלמו, ואינו התחייבות לזמן שנותר.</span><span data-k="wr.sub" data-i18n="tr.wr.sub">אחריות לשנה</span><span data-k="e.none" data-i18n="tr.e.none">לא מצאנו הזמנה על המספר הזה, ולכן לא נשלח קוד. בדקו שזה המספר שמסרתם לנו, או כתבו לנו ב-WhatsApp.</span><span data-k="wait1" data-i18n="tr.wait1">שולח…</span><span data-k="wait2" data-i18n="tr.wait2">בודק…</span>''')
# עמוד המעקב: הלקוח נכנס בקוד SMS (Firebase Auth) ורואה רק הזמנות שרשומות על המספר שלו. רק כאן מותרות פניות ל-Firebase ול-reCAPTCHA.
trackhead = HEAD.format(page="track.html", title="מעקב הזמנה | אלום אלבז", desc="מעקב אחרי שלבי ההזמנה שלכם באלום אלבז, מקליטת ההזמנה ועד המסירה.", tk=' data-title-key="tr.title"', vcss=ver("styles.css"), vboot=ver("boot.js"),
                        csp_gc=" connect-src %s %s;" % (GCURL, FB_HOSTS) if GC else " connect-src %s;" % FB_HOSTS)
trackhead = trackhead.replace("script-src 'self';", "script-src 'self' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; frame-src https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/;").replace("img-src 'self';", "img-src 'self' blob:;").replace('<meta name="referrer"', '<meta name="robots" content="noindex">\n<meta name="referrer"')
trackpage = (trackhead + nav(False) + TRACKP + TAIL.format(wa=WA, vsite=ver("site.js"), gcs=GCS).replace('<script src="site.js', '<script type="module" src="track.js?v=%s"></script>\n<script src="site.js' % ver("track.js")))
io.open(os.path.join(ROOT, "track.html"), "w", encoding="utf-8", newline="\n").write(trackpage)

SITE = "https://alum-elbaz.co.il/"
def lastmod(f): return datetime.date.fromtimestamp(os.path.getmtime(os.path.join(ROOT, f))).isoformat()
sm = "\n".join(['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
               + ["  <url><loc>%s%s</loc><lastmod>%s</lastmod></url>" % (SITE, pg, lastmod(f)) for pg, f in [("", "index.html"), ("works.html", "works.html"), ("sim.html", "sim.html"), ("colors.html", "colors.html"), ("privacy.html", "privacy.html"), ("accessibility.html", "accessibility.html")]]
               + ["</urlset>", ""])
io.open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8", newline="\n").write(sm)
io.open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8", newline="\n").write("\n".join(["User-agent: *", "Allow: /", "", "# איסוף תוכן לאימון מודלים: לא מאושר (לא משפיע על חיפוש Google)"] + ["User-agent: " + b for b in ("GPTBot", "ClaudeBot", "CCBot", "Google-Extended", "Applebot-Extended", "Bytespider", "Meta-ExternalAgent", "Amazonbot")] + ["Disallow: /", "", "Sitemap: " + SITE + "sitemap.xml", ""]))
print("ok", len(index), len(acc))
