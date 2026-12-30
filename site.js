// אלום אלבז: שפות, תפריט, נגישות, כניסה בגלילה. בלי ספריות חיצוניות.
(function () {
  "use strict";
  var AE = window.__AE || { lang: "he", prefs: { fs: 0, hc: false, ul: false, nomo: false } };
  var d = document.documentElement;
  /* כתובת נקייה: עמוד הבית מוצג בלי שם הקובץ */
  try { if (/\/index\.html$/.test(location.pathname) && /^https?:$/.test(location.protocol)) history.replaceState(history.state, "", location.pathname.replace(/index\.html$/, "") + location.search + location.hash); } catch (e) {}

  /* העברית נמצאת ב-HTML עצמו; כאן רק האנגלית והצרפתית. כל המחרוזות קבועות (לא קלט משתמש). */
  var T = {
    en: {
      "title": "Alum Elbaz | Premium aluminum windows, doors and glazing",
      "desc": "Alum Elbaz Ltd. designs, manufactures and installs aluminum windows, doors, glass walls, patio enclosures and shutters across Israel.",
      "skip": "Skip to main content", "menu": "Menu",
      "nav.what": "What we do", "nav.projects": "Projects", "nav.process": "Process", "nav.contact": "Contact",
      "cta.quote": "Get a quote", "cta.projects": "See our projects",
      "hero.h1": "Aluminum <em>finished to the standard</em> of a luxury home.",
      "hero.tools": "Want to design it yourself?", "hero.sim": "Build it in 3D", "hero.fan": "Color fan",
      "hero.p": "Windows, doors, glass walls and patio enclosures. Design, manufacturing and installation across Israel, with personal support through handover and beyond.",
      "svc.h2": "Every aluminum system, designed for your home.",
      "svc.lead": "From a single opening to an entire villa. The same care for clean lines, weather sealing and smooth operation.",
      "svc.1t": "Windows", "svc.1p": "Sliding, casement, tilt-and-turn and steel-look, with slim profiles",
      "svc.2t": "Aluminum doors", "svc.2p": "Entrance, balcony and large sliding doors",
      "svc.3t": "Glass walls", "svc.3p": "Wide openings with minimal framing",
      "svc.4t": "Patio enclosures", "svc.4p": "Balconies and pergolas you can use all year",
      "svc.5t": "Shutters", "svc.5p": "Electric and manual, matched to the facade",
      "facts.big": "years of aluminum experience",
      "facts.1t": "VIP service", "facts.1p": "One point of contact from measurement to installation, and afterward too.",
      "facts.2t": "Comprehensive warranty", "facts.2p": "On the product and on the installation, with professional support after handover.",
      "facts.3t": "Complex problems solved", "facts.3p": "Unusual openings, renovations and fixing work that went wrong.",
      "facts.4t": "Fast turnaround", "facts.4p": "From order to installation, among the fastest lead times in Israel.",
      "gal.h2": "Our work.", "gal.lead": "A selection of projects we designed, manufactured and installed, by category.",
      "h.col": "Finishes", "h.lead": "Klil handles by series. The finishes each handle comes in are listed under it.", "hf.bau": "Bauhaus", "hf.fine": "FINE", "hf.art": "Belgian Art", "hf.bold": "BOLD", "hf.belgi": "Belgian", "hf.basic": "BASIC", "hn.art01": "Art 01", "hn.duchifat": "Duchifat", "hn.dror": "Dror", "hn.chochit": "Chochit", "hn.nachlieli": "Nachlieli", "hn.efroni": "Efroni", "hn.pashosh": "Pashosh", "hn.tsufit": "Tsufit", "hn.snunit": "Snunit", "hn.zamir": "Zamir", "hc.black": "black", "hc.white": "white", "hc.chrome": "chrome", "hc.bchrome": "brushed chrome", "hc.silver": "silver", "hc.natural": "natural", "hc.bronze": "bronze", "hc.raw": "raw, for painting", "hc.ral1013": "RAL 1013", "hc.mf": "MF", "hc.abrass": "antique brass", "hc.rbrass": "rusted brass", "hc.mbrass": "matte brass", "hc.asilver": "antique silver", "hc.chr2": "chrome with brushed chrome", "hc.bchrblack": "brushed chrome with black", "g.windows": "Windows", "g.wslide": "Sliding windows", "g.wslidefix": "Sliding windows with a fixed pane", "g.wopenfix": "Casement windows with a fixed pane", "g.wtilt": "Tilt and tilt-and-turn", "g.wfixed": "Fixed windows", "g.wopen": "Casement windows", "g.vitrines": "Sliding glass walls", "g.doors": "Doors", "g.dmain": "Doors", "g.dopenfix": "Hinged doors with a fixed pane", "g.dinst": "Doors for institutions", "g.dslide": "Sliding doors", "g.shutters": "Shutters", "g.closures": "Winter enclosures", "g.showers": "Shower enclosures", "g.pergolas": "Pergolas", "g.palu": "Aluminum pergolas", "g.pelec": "Motorized pergolas", "g.fences": "Gates and fences", "g.office": "Interior partitions", "g.cladding": "Click-on aluminum cladding", "g.screens": "Pleated insect screens", "g.projects": "Project photos", "g.handles": "Handles", "g.hwork": "Handles", "h.work": "Handles in our projects", "g.all": "All", "wk.subs": "Types", "g.more": "All photos", "g.vid": "Video",
      "wk.title": "Our work | Alum Elbaz", "wk.h1": "Our work", "wk.lead": "All our photos, by category. Select a photo to enlarge it.", "wk.cats": "Categories",
      "proc.h2": "From measurement to the finished home.",
      "proc.1t": "On-site measurement", "proc.1p": "We come to you, measure every opening and learn what matters to you.",
      "proc.2t": "Design and quote", "proc.2p": "Together we choose the system, color and glazing. A clear, itemized quote.",
      "proc.3t": "Manufacturing", "proc.3p": "Made precisely to measure, with quality control before delivery.",
      "proc.4t": "Installation and support", "proc.4p": "A professional installation team, a thorough handover and service afterward.",
      "end.h2": "Planning a new home or a renovation? We'd love to see your plans.",
      "end.call": "Call us. We'd be happy to help :)", "end.mail": "Email", "end.igk": "Instagram", "end.easy": "Business page and reviews", "end.qr": "Scan the code with your phone to open our Instagram",
      "foot.co": "Alum Elbaz Ltd.", "foot.a11y": "Accessibility statement", "foot.priv": "Privacy and copyright", "tr.priv": "Giving your number is your choice. It is used only to sign you in and show you your order.",
      "pv.title": "Privacy and copyright | Alum Elbaz",
      "pv.h1": "Privacy and copyright",
      "pv.in": "This page explains what information the site collects, why, who receives it and what your rights are. Alum Elbaz Ltd. is responsible for the information.",
      "pv.h2a": "Browsing the site",
      "pv.la": "<li>You can browse without signing up and without giving any details. The site has no ads and no forms.</li><li>We count visits with a service called GoatCounter, without cookies. It receives the page viewed, the site you came from, your screen width and clicks on buttons such as WhatsApp and phone.</li><li>Your language and accessibility settings are kept only in your own browser.</li><li>The site is hosted by GitHub, which receives your device’s IP address, as any web server does.</li>",
      "pv.h2b": "My account",
      "pv.lb": "<li>To see an order you enter the phone number you gave us. You are not legally required to provide it. Without the number you cannot enter the account, but you can always ask about your order by phone.</li><li>The number is used to check whether there is an order on it, to send a sign-in code and to show you your own order only.</li><li>The number is passed to Google, which sends the code, protects against abuse (reCAPTCHA) and stores the order details for us.</li><li>An order contains your name, phone, address, a description of the work and its stages. The details are used to carry out the work, for service and for the warranty, and are not sold to anyone.</li><li>After you sign in, your browser remembers you. Signing out ends this.</li>",
      "pv.h2c": "3D view and WhatsApp",
      "pv.pc": "The picture of your design is created on your device and reaches us only if you send it. WhatsApp chats are covered by WhatsApp’s own privacy terms. We use what you write to us there to answer you and prepare a quote.",
      "pv.h2d": "Your rights",
      "pv.pd": "Under Israel’s Protection of Privacy Law you may see the information we hold about you and ask us to correct it. You may also ask us to delete it, and we will do so unless the law requires us to keep it. Contact Alum Elbaz Ltd. by phone at <a href=\"tel:+972543547192\">054-354-7192</a> or by email at <a href=\"mailto:alumelbaz@gmail.com\">alumelbaz@gmail.com</a>.",
      "pv.h2e": "Copyright",
      "pv.pe": "The photos, videos, 3D views, texts, design and logo on this site belong to Alum Elbaz Ltd. or are used with permission. They may not be copied, published or used commercially without our written consent. You are welcome to share a link to the site and any design you made for yourself. Product names and trademarks of other companies belong to their owners.",
      "pv.up": "This page was last updated on December 27, 2026.",
      "lb.label": "Image viewer", "lb.close": "Close", "lb.prev": "Previous image", "lb.next": "Next image", "lb.open": "Enlarge image", "lb.ask": "Interested? Send us this photo", "lb.msg": "Hi, I saw this project on your website and I'm interested in something similar:", "lb.pic": "photo",
      "hv.pause": "Pause the video", "hv.play": "Play the video", "fs.on": "Full screen", "fs.off": "Exit full screen", "wa.label": "Message us on WhatsApp", "sh.label": "Share this site", "sh.copied": "Link copied. Paste it anywhere to share.", "sh.text": "Alum Elbaz: premium aluminum windows, doors and glass walls", "ig.label": "Our Instagram page", "acc.open": "Accessibility menu",
      "acc.title": "Accessibility", "acc.fs": "Larger text", "acc.hc": "High contrast", "acc.ul": "Highlight links", "acc.nomo": "Stop animations", "acc.reset": "Reset", "acc.close": "Close",
      "st.title": "Accessibility statement | Alum Elbaz",
      "st.h1": "Accessibility statement",
      "st.intro": "Alum Elbaz Ltd. wants everyone to be able to use this website comfortably, including people with disabilities.",
      "st.h2a": "What we've done",
      "st.la": "<li>The site was built to Israeli Standard 5568, Level AA (based on WCAG 2.0).</li><li>Full keyboard navigation, with a visible focus indicator and a skip link.</li><li>Semantic structure for screen readers, in Hebrew, English and French.</li><li>An accessibility menu: larger text, high contrast, highlighted links and an option to stop animations.</li><li>The site respects your device's reduced-motion setting.</li>",
      "st.h2b": "Known limitations",
      "st.pb": "We keep checking and improving the site. Project photos are described by category only, not in full detail. The 3D view is visual: the choices themselves are made with accessible buttons, and the full description appears in the WhatsApp message. If you find a problem, please let us know and we'll fix it.",
      "st.h2c": "Accessibility of the service",
      "st.pc": "We provide our service at your home or construction site: measurement, consultation and installation take place where you are. You can reach us by phone, WhatsApp or email.",
      "st.h2d": "Accessibility coordinator",
      "st.pd": "Ilan Elbaz<br>Phone: <a href=\"tel:+972543547192\">054-354-7192</a><br>Email: <a href=\"mailto:alumelbaz@gmail.com\">alumelbaz@gmail.com</a>",
      "st.updated": "This statement was last updated on December 27, 2026.",
      "nav.fan": "Colors", "fan.title": "Color fan | Alum Elbaz", "fan.h1": "The color fan", "fan.lead": "Klil colors for aluminum profiles, arranged by the color houses of the fan. Select a color to see it up close.", "fan.houses": "Color houses", "fan.cv": "3D color fan", "fan.load": "Loading the color fan…", "fan.no": "This device cannot display 3D. You can pick a color from the list below.", "fan.back": "Back to the fan", "fan.hint": "Select a swatch to see that color on its own. Drag sideways to turn the fan.", "fan.tip": "Pick a color from the fan or from the list.", "fan.sim": "See this color on a window", "fan.wa": "Ask about this color on WhatsApp", "fan.note": "Colors follow the Klil color fan. On-screen color is an approximation and varies between screens!", "fan.fine": "FINE IRON finish, subtle metallic", "fan.iron": "IRON finish, textured", "fan.mat": "Matte finish", "fan.cover": "Klil colors", "fan.msg": "Hello, I saw this color on your website and would like more details:", "fan.h.neutral": "The Neutral House", "fan.h.present": "The Bold House", "fan.h.smart": "The Sophisticated House", "fan.h.forest": "The Woodland House", "fan.h.free": "The House of Freedom",
      "nav.sim": "3D designer",
      "nt.h": "There is an update on your order", "nt.go": "View my order", "nt.x": "Close", "nt.ord": "Order", "nt.done": "Step completed:", "nt.next": "Next step:", "nt.given": "Your order has been handed over. The warranty certificate is in your account.", "nt.sr": ", order update available", "nav.me": "My account", "nav.hi": "Hello,", "tr.wr.sub": "One-year warranty", "foot.track": "Order tracking", "tr.title": "Order tracking | Alum Elbaz", "tr.h1": "Order tracking", "tr.lead": "See which stage your order is at, from intake to handover.", "tr.load": "Loading…",
      "tr.phone": "The phone number you gave us", "tr.send": "Send me a code", "tr.note": "We will text you a one-time code. Your phone number is shared with Google for verification and abuse prevention.",
      "tr.otp": "The code from the text message", "tr.go": "Sign in", "tr.back": "Different number", "tr.none": "We found no active order under this number. If you ordered from us, message us and we will check.",
      "tr.call": "Call us", "tr.exit": "Sign out", "tr.ask": "Sign out of your personal area?", "tr.askb": "Next time you will need to enter your phone number again and get a new code by SMS.", "tr.stay": "Stay signed in",
      "tr.st1": "Order intake", "tr.st2": "Material and coating", "tr.st3": "Final measurements", "tr.st4": "Factory production", "tr.st5": "Ready for installation", "tr.st6": "On-site installation", "tr.st7": "Handover and warranty",
      "tr.done": "Done", "tr.cur": "In progress", "tr.wait": "Pending", "tr.ord": "Order", "tr.hello": "Hello,", "tr.prog": "Progress", "tr.delivered": "The project was handed over",
      "tr.upd": "Update from the company", "tr.eta": "Estimated installation (not final)", "tr.next": "Next step",
      "tr.wr": "Warranty certificate", "tr.wr.name": "Customer", "tr.wr.no": "Order number", "tr.wr.addr": "Address", "tr.wr.title": "Work description", "tr.wr.given": "Handover date", "tr.wr.until": "Warranty valid until",
      "tr.wr.x0": "The warranty does not cover:", "tr.wr.x1": "Breakage, cracks or scratches in the glass, and damage to the profiles or finish, caused after handover.", "tr.wr.x2": "Damage from unreasonable use of the product, from force or from an accident.", "tr.wr.x3": "Damage from burglary, fire, damp in the building, structural movement or exceptional weather.", "tr.wr.x4": "Repairs, changes or dismantling carried out by anyone not acting for Alum Elbaz.", "tr.wr.x5": "For warranty service, contact us by phone or WhatsApp with your order number.", "tr.job.view": "View", "tr.job.dl": "Download",
      "tr.job.fix": "Service call", "tr.job.proj": "Job", "tr.job.done": "Completed", "tr.job.open": "In progress", "tr.job.pics": "Photos of the work", "tr.job.inv": "Invoice", "tr.job.zoom": "Enlarge photo", "tr.job.pic": "Photo of the work", "tr.job.close": "Close", "tr.e.file": "The file did not load. Check your connection and try again.",
      "tr.wr.txt": "Alum Elbaz provides a one-year warranty from the handover date on the work carried out under this order.", "tr.wr.print": "Print or save as PDF",
      "tr.e.phone": "That phone number is not valid. Enter an Israeli mobile number, for example 050-1234567.", "tr.e.send": "We could not send a code right now. Try again in a few minutes, or message us on WhatsApp.",
      "tr.e.many": "Too many requests were sent from this device. Try again later.", "tr.e.code": "That code is not correct. Check the message and try again.", "tr.e.exp": "The code has expired. Request a new one.",
      "tr.e.load": "We could not load the order. Check your internet connection and try again.", "tr.sent": "We sent a code to", "tr.pctnote": "The percentage shows how many stages are complete. It is not a commitment about the time remaining.", "tr.e.none": "We found no order under this number, so no code was sent. Check that it is the number you gave us, or message us on WhatsApp.", "tr.wait1": "Sending…", "tr.wait2": "Checking…",
      "sim.title": "3D designer | Alum Elbaz",
      "sim.teaser": "Want to see how it will look in your home?",
      "sim.cta": "Build it in 3D",
      "sim.h1": "Design your window in 3D",
      "sim.lead": "Pick a product, size and color, open and close it, then send it to us for a quote.",
      "sim.cv": "3D view of the product",
      "sim.load": "Loading the 3D view…",
      "sim.no": "This device can't display 3D. You can browse our work in the gallery, or send us a message.",
      "sim.open": "Open",
      "sim.tilt": "Tilt",
      "sim.night": "Evening",
      "sim.vin": "Inside",
      "sim.vout": "Outside",
      "sim.vnear": "Close-up",
      "sim.hint": "Drag to rotate. Scroll or pinch to zoom.",
      "sim.prod": "Product",
      "sim.p.ws": "Sliding window",
      "sim.p.wh": "Casement / tilt-and-turn",
      "sim.p.be": "Steel-look window",
      "sim.p.vit": "Sliding glass wall",
      "sim.p.door": "Door", "sim.p.arw": "Arched window", "sim.p.ard": "Arched door", "sim.p.lou": "Louvered shutter", "sim.p.pal": "Aluminum pergola", "sim.p.pel": "Motorized pergola", "sim.louv": "Close slats",
      "sim.a": "Arch shape", "sim.a.r": "Round", "sim.a.p": "Pointed", "sim.rf": "Pergola roof", "sim.rf.f": "Retractable fabric", "sim.rf.l": "Rotating louvers", "sim.fb": "Fabric color", "sim.fb.c": "Cream", "sim.fb.g": "Gray", "sim.fb.d": "Dark gray",
      "sim.sp": "Support", "sim.sp.p": "Posts", "sim.sp.r": "Hung on rods", "sim.sl": "Slat color", "sim.sl.s": "Same as the profile", "sim.sl.w": "Wood look", "sim.dp": "Depth", "sim.h2": "height",
      "sim.ser": "Profile series (Klil)",
      "sim.ser2": "Klil",
      "sim.wn": "Panels",
      "sim.wn2": "panels",
      "sim.fixed": "Fixed",
      "sim.dir": "Opening direction",
      "sim.d.c": "From the center",
      "sim.d.r": "All to the right",
      "sim.d.l": "All to the left",
      "sim.size": "Size (cm)",
      "sim.w": "Width",
      "sim.h": "Height",
      "sim.cm": "cm",
      "sim.box": "Roller shutter",
      "sim.op": "Shutter operation",
      "sim.os": "Operation side (seen from inside)",
      "sim.osr": "Right",
      "sim.osl": "Left",
      "sim.osr2": "operated from the right",
      "sim.osl2": "operated from the left",
      "sim.oe": "Electric",
      "sim.or": "Manual, with strap",
      "sim.shut": "Shutter down",
      "sim.she": "With an electric roller shutter",
      "sim.shr": "With a manual roller shutter (strap)",
      "sim.b0": "None",
      "sim.b1": "With shutter",
      "sim.handle": "Handle", "sim.hd.recess": "Recessed", "sim.hd.pull": "Pull handle", "sim.hd.dror": "Dror", "sim.hfin": "Handle finish", "sim.hf.black": "Black", "sim.hf.chrome": "Chrome", "sim.hf.natural": "Natural anodised", "sim.hf.brass": "Antique brass", "sim.hf.white": "White",
      "sim.glass": "Glass",
      "sim.g.c": "Clear",
      "sim.g.f": "Frosted",
      "sim.g.t": "Tinted",
      "sim.color": "Profile color",
      "sim.col2": "Color",
      "sim.note": "Colors follow the Klil color fan. On-screen color is an approximation; choose the final shade from a physical sample.",
      "sim.send": "Send me a quote for this", "sim.illus": "For illustration only", "sim.paste": "WhatsApp Web will open with the details, and the picture will be copied. In the message box press Ctrl+V to attach it, then send.", "sim.direct": "Can’t find us in your contacts?", "sim.direct2": "Chat with us directly, without the picture",
      "sim.note2": "The 3D view is for illustration only. Final sizes and details are set when we measure on site.",
      "sim.msg": "Hi, I built a design on your website and would like a quote:",
      "st.back": "Back to the home page"
    },
    fr: {
      "title": "Alum Elbaz | Fenêtres, portes et baies vitrées en aluminium haut de gamme",
      "desc": "Alum Elbaz Ltd. conçoit, fabrique et pose des fenêtres, portes, baies vitrées, fermetures de terrasse et volets en aluminium dans tout Israël.",
      "skip": "Aller au contenu principal", "menu": "Menu",
      "nav.what": "Nos prestations", "nav.projects": "Réalisations", "nav.process": "Méthode", "nav.contact": "Contact",
      "cta.quote": "Demander un devis", "cta.projects": "Voir nos réalisations",
      "hero.h1": "L'aluminium, <em>aux finitions dignes</em> d'une maison de prestige.",
      "hero.tools": "Envie de concevoir votre projet ?", "hero.sim": "Simulateur 3D", "hero.fan": "Nuancier",
      "hero.p": "Fenêtres, portes, baies vitrées et fermetures de terrasse. Conception, fabrication et pose dans tout Israël, avec un suivi personnalisé, même après la fin du chantier.",
      "svc.h2": "Toutes vos menuiseries aluminium, conçues pour votre maison.",
      "svc.lead": "D'une seule ouverture à l'enveloppe complète d'une villa. Le même soin apporté aux lignes épurées, à l'étanchéité et à la fluidité du mouvement.",
      "svc.1t": "Fenêtres", "svc.1p": "Coulissantes, battantes, oscillo-battantes ou style atelier, à profilés fins",
      "svc.2t": "Portes en aluminium", "svc.2p": "Portes d'entrée, portes-fenêtres et grands coulissants",
      "svc.3t": "Baies vitrées", "svc.3p": "De larges ouvertures, un cadre réduit au minimum",
      "svc.4t": "Fermetures de terrasse", "svc.4p": "Balcons et pergolas, pour en profiter toute l'année",
      "svc.5t": "Volets", "svc.5p": "Électriques ou manuels, assortis à la façade",
      "facts.big": "ans d'expérience dans l'aluminium",
      "facts.1t": "Service VIP", "facts.1p": "Un interlocuteur unique, de la prise de mesures à la pose, qui reste disponible ensuite.",
      "facts.2t": "Garantie complète", "facts.2p": "Sur le produit et sur la pose, avec un suivi professionnel, même après la fin du chantier.",
      "facts.3t": "Solutions aux cas complexes", "facts.3p": "Ouvertures hors standard, rénovations et reprise de travaux mal réalisés.",
      "facts.4t": "Livraison rapide", "facts.4p": "De la commande à la pose, des délais parmi les plus courts d'Israël.",
      "gal.h2": "Nos réalisations.", "gal.lead": "Une sélection de projets que nous avons conçus, fabriqués et posés, par catégorie.",
      "h.col": "Finitions", "h.lead": "Poignées Klil par série. Les finitions disponibles sont indiquées sous chaque poignée.", "hf.bau": "Bauhaus", "hf.fine": "FINE", "hf.art": "Art belge", "hf.bold": "BOLD", "hf.belgi": "Belge", "hf.basic": "BASIC", "hn.art01": "Art 01", "hn.duchifat": "Duchifat", "hn.dror": "Dror", "hn.chochit": "Chochit", "hn.nachlieli": "Nachlieli", "hn.efroni": "Efroni", "hn.pashosh": "Pashosh", "hn.tsufit": "Tsufit", "hn.snunit": "Snunit", "hn.zamir": "Zamir", "hc.black": "noir", "hc.white": "blanc", "hc.chrome": "chrome", "hc.bchrome": "chrome brossé", "hc.silver": "argent", "hc.natural": "naturel", "hc.bronze": "bronze", "hc.raw": "brut, à peindre", "hc.ral1013": "RAL 1013", "hc.mf": "MF", "hc.abrass": "laiton antique", "hc.rbrass": "laiton rouillé", "hc.mbrass": "laiton mat", "hc.asilver": "argent antique", "hc.chr2": "chrome et chrome brossé", "hc.bchrblack": "chrome brossé et noir", "g.windows": "Fenêtres", "g.wslide": "Fenêtres coulissantes", "g.wslidefix": "Fenêtres coulissantes avec fixe", "g.wopenfix": "Fenêtres ouvrantes avec fixe", "g.wtilt": "Soufflet et oscillo-battant", "g.wfixed": "Fenêtres fixes", "g.wopen": "Fenêtres ouvrantes", "g.vitrines": "Baies vitrées coulissantes", "g.doors": "Portes", "g.dmain": "Portes", "g.dopenfix": "Portes battantes avec fixe", "g.dinst": "Portes pour établissements", "g.dslide": "Portes coulissantes", "g.shutters": "Volets", "g.closures": "Fermetures d'hiver", "g.showers": "Parois de douche", "g.pergolas": "Pergolas", "g.palu": "Pergolas en aluminium", "g.pelec": "Pergolas motorisées", "g.fences": "Portails et clôtures", "g.office": "Cloisons intérieures", "g.cladding": "Bardage aluminium à clipser", "g.screens": "Moustiquaires plissées", "g.projects": "Photos de projets", "g.handles": "Poignées", "g.hwork": "Poignées", "h.work": "Poignées sur nos réalisations", "g.all": "Tout", "wk.subs": "Types", "g.more": "Toutes les photos", "g.vid": "Vidéo",
      "wk.title": "Nos réalisations | Alum Elbaz", "wk.h1": "Nos réalisations", "wk.lead": "Toutes les photos, par catégorie. Cliquez sur une photo pour l'agrandir.", "wk.cats": "Catégories",
      "proc.h2": "De la prise de mesures à la maison terminée.",
      "proc.1t": "Prise de mesures sur place", "proc.1p": "Nous venons chez vous, mesurons chaque ouverture et cernons vos priorités.",
      "proc.2t": "Conception et devis", "proc.2p": "Nous choisissons ensemble le système, la teinte et le vitrage. Un devis clair et détaillé.",
      "proc.3t": "Fabrication", "proc.3p": "Une fabrication sur mesure, précise, avec contrôle qualité avant expédition.",
      "proc.4t": "Pose et suivi", "proc.4p": "Une équipe de pose professionnelle, une fin de chantier soignée et un service après-vente.",
      "end.h2": "Un projet de maison ou de rénovation ? Montrez-nous vos plans.",
      "end.call": "Appelez-nous, nous serons ravis de vous aider :)", "end.mail": "E-mail", "end.igk": "Instagram", "end.easy": "Fiche de l'entreprise et avis", "end.qr": "Scannez le code avec votre téléphone pour ouvrir notre Instagram",
      "foot.co": "Alum Elbaz Ltd.", "foot.a11y": "Déclaration d'accessibilité", "foot.priv": "Confidentialité et droits d’auteur", "tr.priv": "Donner votre numéro relève de votre choix. Il sert uniquement à vous connecter et à afficher votre commande.",
      "pv.title": "Confidentialité et droits d’auteur | Alum Elbaz",
      "pv.h1": "Confidentialité et droits d’auteur",
      "pv.in": "Cette page explique quelles informations le site recueille, pourquoi, à qui elles sont transmises et quels sont vos droits. Alum Elbaz Ltd. est responsable de ces informations.",
      "pv.h2a": "Navigation sur le site",
      "pv.la": "<li>Vous pouvez naviguer sans inscription et sans donner d’informations. Le site ne contient ni publicité ni formulaire.</li><li>Nous comptons les visites avec le service GoatCounter, sans cookies. Il reçoit la page consultée, le site d’où vous venez, la largeur de l’écran et les clics sur des boutons comme WhatsApp ou téléphone.</li><li>La langue et les réglages d’accessibilité sont conservés uniquement dans votre navigateur.</li><li>Le site est hébergé par GitHub, qui reçoit l’adresse IP de l’appareil, comme tout serveur web.</li>",
      "pv.h2b": "Espace client",
      "pv.lb": "<li>Pour voir une commande, vous saisissez le numéro de téléphone que vous nous avez donné. Aucune loi ne vous y oblige. Sans ce numéro, l’espace client n’est pas accessible, mais vous pouvez toujours nous interroger par téléphone.</li><li>Le numéro sert à vérifier s’il existe une commande, à envoyer un code de connexion et à vous montrer uniquement votre commande.</li><li>Le numéro est transmis à Google, qui envoie le code, protège contre les abus (reCAPTCHA) et héberge pour nous les données de commande.</li><li>Une commande contient le nom, le téléphone, l’adresse, la description des travaux et leurs étapes. Ces données servent à réaliser les travaux, au service et à la garantie, et ne sont vendues à personne.</li><li>Après la connexion, votre navigateur se souvient de vous. La déconnexion y met fin.</li>",
      "pv.h2c": "Simulation et WhatsApp",
      "pv.pc": "L’image de votre projet est créée sur votre appareil et ne nous parvient que si vous l’envoyez. Les échanges sur WhatsApp suivent les règles de confidentialité de WhatsApp. Ce que vous nous y écrivez sert à vous répondre et à préparer un devis.",
      "pv.h2d": "Vos droits",
      "pv.pd": "Selon la loi israélienne sur la protection de la vie privée, vous pouvez consulter les informations vous concernant et demander leur correction. Vous pouvez aussi demander leur suppression, sauf si la loi nous impose de les conserver. Contactez Alum Elbaz Ltd. par téléphone au <a href=\"tel:+972543547192\">054-354-7192</a> ou par e-mail à <a href=\"mailto:alumelbaz@gmail.com\">alumelbaz@gmail.com</a>.",
      "pv.h2e": "Droits d’auteur",
      "pv.pe": "Les photos, vidéos, simulations, textes, le design et le logo de ce site appartiennent à Alum Elbaz Ltd. ou sont utilisés avec autorisation. Ils ne peuvent être copiés, publiés ou utilisés à des fins commerciales sans notre accord écrit. Vous pouvez partager un lien vers le site et toute simulation créée pour vous-même. Les noms de produits et marques d’autres sociétés appartiennent à leurs propriétaires.",
      "pv.up": "Cette page a été mise à jour le 27 décembre 2026.",
      "lb.label": "Visionneuse d'images", "lb.close": "Fermer", "lb.prev": "Image précédente", "lb.next": "Image suivante", "lb.open": "Agrandir l'image", "lb.ask": "Intéressé(e) ? Envoyez-nous cette photo", "lb.msg": "Bonjour, j'ai vu cette réalisation sur votre site et j'aimerais un projet similaire :", "lb.pic": "photo",
      "hv.pause": "Mettre la vidéo en pause", "hv.play": "Lire la vidéo", "fs.on": "Plein écran", "fs.off": "Quitter le plein écran", "wa.label": "Écrivez-nous sur WhatsApp", "sh.label": "Partager le site", "sh.copied": "Lien copié. Collez-le pour le partager.", "sh.text": "Alum Elbaz : fenêtres, portes et baies vitrées en aluminium haut de gamme", "ig.label": "Notre page Instagram", "acc.open": "Menu d'accessibilité",
      "acc.title": "Accessibilité", "acc.fs": "Texte plus grand", "acc.hc": "Contraste élevé", "acc.ul": "Souligner les liens", "acc.nomo": "Arrêter les animations", "acc.reset": "Réinitialiser", "acc.close": "Fermer",
      "st.title": "Déclaration d'accessibilité | Alum Elbaz",
      "st.h1": "Déclaration d'accessibilité",
      "st.intro": "Alum Elbaz Ltd. souhaite que chacun puisse utiliser ce site confortablement, y compris les personnes en situation de handicap.",
      "st.h2a": "Ce que nous avons fait",
      "st.la": "<li>Le site a été conçu selon la norme israélienne 5568, niveau AA (fondée sur les WCAG 2.0).</li><li>Navigation complète au clavier, avec un indicateur de focus visible et un lien d'évitement.</li><li>Structure sémantique pour les lecteurs d'écran, en hébreu, anglais et français.</li><li>Un menu d'accessibilité : texte plus grand, contraste élevé, liens soulignés et arrêt des animations.</li><li>Le site respecte le réglage de réduction des animations de l'appareil.</li>",
      "st.h2b": "Limites connues",
      "st.pb": "Nous continuons à vérifier et à améliorer le site. Les photos de projets ne sont décrites que par catégorie, sans détail. La simulation 3D est visuelle : les choix se font avec des boutons accessibles et la description complète figure dans le message WhatsApp. Si vous rencontrez un problème, merci de nous le signaler : nous le corrigerons.",
      "st.h2c": "Accessibilité du service",
      "st.pc": "Nos prestations sont réalisées chez le client ou sur le chantier : la prise de mesures, le conseil et la pose se font chez vous. Vous pouvez nous joindre par téléphone, WhatsApp ou e-mail.",
      "st.h2d": "Référent accessibilité",
      "st.pd": "Ilan Elbaz<br>Téléphone : <a href=\"tel:+972543547192\">054-354-7192</a><br>E-mail : <a href=\"mailto:alumelbaz@gmail.com\">alumelbaz@gmail.com</a>",
      "st.updated": "Cette déclaration a été mise à jour le 27 décembre 2026.",
      "nav.fan": "Teintes", "fan.title": "Nuancier | Alum Elbaz", "fan.h1": "Le nuancier", "fan.lead": "Les teintes Klil pour profilés aluminium, classées selon les maisons de couleur du nuancier. Cliquez sur une teinte pour la voir de près.", "fan.houses": "Maisons de couleur", "fan.cv": "Nuancier en 3D", "fan.load": "Chargement du nuancier…", "fan.no": "Cet appareil n'affiche pas la 3D. Vous pouvez choisir une teinte dans la liste ci-dessous.", "fan.back": "Retour au nuancier", "fan.hint": "Cliquez sur une lame pour voir la teinte seule. Faites glisser sur le côté pour tourner le nuancier.", "fan.tip": "Choisissez une teinte dans le nuancier ou dans la liste.", "fan.sim": "Voir cette teinte sur une fenêtre", "fan.wa": "Poser une question sur WhatsApp", "fan.note": "Teintes du nuancier Klil. La couleur à l'écran est approximative et varie selon les écrans !", "fan.fine": "Finition FINE IRON, métallisé discret", "fan.iron": "Finition IRON, texturée", "fan.mat": "Finition mate", "fan.cover": "Teintes Klil", "fan.msg": "Bonjour, j'ai vu cette teinte sur votre site et j'aimerais en savoir plus :", "fan.h.neutral": "La maison neutre", "fan.h.present": "La maison affirmée", "fan.h.smart": "La maison raffinée", "fan.h.forest": "La maison des bois", "fan.h.free": "La maison de la liberté",
      "nav.sim": "Simulateur 3D",
      "nt.h": "Votre commande a avancé", "nt.go": "Voir ma commande", "nt.x": "Fermer", "nt.ord": "Commande", "nt.done": "Étape terminée :", "nt.next": "Étape suivante :", "nt.given": "Votre commande a été livrée. Le certificat de garantie est dans votre espace client.", "nt.sr": ", votre commande a avancé", "nav.me": "Espace client", "nav.hi": "Bonjour,", "tr.wr.sub": "Garantie d'un an", "foot.track": "Suivi de commande", "tr.title": "Suivi de commande | Alum Elbaz", "tr.h1": "Suivi de commande", "tr.lead": "Voyez à quelle étape se trouve votre commande, de la prise en charge à la remise.", "tr.load": "Chargement…",
      "tr.phone": "Le numéro de téléphone que vous nous avez donné", "tr.send": "Envoyez-moi un code", "tr.note": "Nous vous envoyons un code à usage unique par SMS. Votre numéro est transmis à Google pour la vérification et la prévention des abus.",
      "tr.otp": "Le code reçu par SMS", "tr.go": "Entrer", "tr.back": "Autre numéro", "tr.none": "Aucune commande active n'a été trouvée pour ce numéro. Si vous avez commandé chez nous, écrivez-nous et nous vérifierons.",
      "tr.call": "Appelez-nous", "tr.exit": "Se déconnecter", "tr.ask": "Se déconnecter de l’espace personnel ?", "tr.askb": "La prochaine fois, vous devrez saisir à nouveau votre numéro et recevoir un nouveau code par SMS.", "tr.stay": "Rester connecté",
      "tr.st1": "Prise en charge de la commande", "tr.st2": "Matériau et laquage", "tr.st3": "Mesures finales", "tr.st4": "Fabrication en usine", "tr.st5": "Prêt pour la pose", "tr.st6": "Pose sur place", "tr.st7": "Remise et garantie",
      "tr.done": "Terminé", "tr.cur": "En cours", "tr.wait": "En attente", "tr.ord": "Commande", "tr.hello": "Bonjour,", "tr.prog": "Avancement", "tr.delivered": "Le projet a été remis",
      "tr.upd": "Message de l'entreprise", "tr.eta": "Pose prévue (estimation, non définitive)", "tr.next": "Prochaine étape",
      "tr.wr": "Certificat de garantie", "tr.wr.name": "Client", "tr.wr.no": "Numéro de commande", "tr.wr.addr": "Adresse", "tr.wr.title": "Description des travaux", "tr.wr.given": "Date de remise", "tr.wr.until": "Garantie valable jusqu'au",
      "tr.wr.x0": "La garantie ne couvre pas :", "tr.wr.x1": "La casse, les fissures ou les rayures du vitrage, ni les dommages aux profilés ou à la finition, survenus après la remise.", "tr.wr.x2": "Les dommages dus à une utilisation anormale du produit, à un usage de la force ou à un accident.", "tr.wr.x3": "Les dommages dus à un cambriolage, un incendie, l’humidité du bâtiment, un mouvement de la structure ou des intempéries exceptionnelles.", "tr.wr.x4": "Les réparations, modifications ou démontages effectués par une personne n’agissant pas pour Alum Elbaz.", "tr.wr.x5": "Pour une intervention sous garantie, contactez-nous par téléphone ou WhatsApp avec votre numéro de commande.", "tr.job.view": "Voir", "tr.job.dl": "Télécharger",
      "tr.job.fix": "Intervention", "tr.job.proj": "Travaux", "tr.job.done": "Terminé", "tr.job.open": "En cours", "tr.job.pics": "Photos des travaux", "tr.job.inv": "Facture", "tr.job.zoom": "Agrandir la photo", "tr.job.pic": "Photo des travaux", "tr.job.close": "Fermer", "tr.e.file": "Le fichier ne s'est pas chargé. Vérifiez votre connexion et réessayez.",
      "tr.wr.txt": "Alum Elbaz accorde une garantie d'un an à compter de la date de remise sur les travaux réalisés dans le cadre de cette commande.", "tr.wr.print": "Imprimer ou enregistrer en PDF",
      "tr.e.phone": "Ce numéro n'est pas valide. Saisissez un numéro de mobile israélien, par exemple 050-1234567.", "tr.e.send": "Impossible d'envoyer un code pour le moment. Réessayez dans quelques minutes, ou écrivez-nous sur WhatsApp.",
      "tr.e.many": "Trop de demandes ont été envoyées depuis cet appareil. Réessayez plus tard.", "tr.e.code": "Ce code est incorrect. Vérifiez le message et réessayez.", "tr.e.exp": "Le code a expiré. Demandez-en un nouveau.",
      "tr.e.load": "Impossible de charger la commande. Vérifiez votre connexion et réessayez.", "tr.sent": "Nous avons envoyé un code au", "tr.pctnote": "Le pourcentage indique combien d'étapes sont terminées. Ce n'est pas un engagement sur le délai restant.", "tr.e.none": "Aucune commande n'a été trouvée pour ce numéro ; aucun code n'a donc été envoyé. Vérifiez qu'il s'agit du numéro que vous nous avez donné, ou écrivez-nous sur WhatsApp.", "tr.wait1": "Envoi…", "tr.wait2": "Vérification…",
      "sim.title": "Simulateur 3D | Alum Elbaz",
      "sim.teaser": "Envie de voir le résultat chez vous ?",
      "sim.cta": "Créez-le en 3D",
      "sim.h1": "Concevez votre fenêtre en 3D",
      "sim.lead": "Choisissez un produit, des dimensions et une teinte, ouvrez et fermez, puis envoyez-nous le tout pour un devis.",
      "sim.cv": "Vue 3D du produit",
      "sim.load": "Chargement de la vue 3D…",
      "sim.no": "Cet appareil n'affiche pas la 3D. Vous pouvez voir nos réalisations dans la galerie ou nous écrire.",
      "sim.open": "Ouvrir",
      "sim.tilt": "Oscillo",
      "sim.night": "Soir",
      "sim.vin": "Intérieur",
      "sim.vout": "Extérieur",
      "sim.vnear": "De près",
      "sim.hint": "Glissez pour pivoter. Molette ou pincement pour zoomer.",
      "sim.prod": "Produit",
      "sim.p.ws": "Fenêtre coulissante",
      "sim.p.wh": "Battante / oscillo-battante",
      "sim.p.be": "Fenêtre style atelier",
      "sim.p.vit": "Baie vitrée coulissante",
      "sim.p.door": "Porte", "sim.p.arw": "Fenêtre cintrée", "sim.p.ard": "Porte cintrée", "sim.p.lou": "Volet à lames", "sim.p.pal": "Pergola en aluminium", "sim.p.pel": "Pergola motorisée", "sim.louv": "Fermer les lames",
      "sim.a": "Forme de l'arc", "sim.a.r": "Plein cintre", "sim.a.p": "Ogive", "sim.rf": "Toit de la pergola", "sim.rf.f": "Toile rétractable", "sim.rf.l": "Lames orientables", "sim.fb": "Teinte de la toile", "sim.fb.c": "Crème", "sim.fb.g": "Gris", "sim.fb.d": "Gris foncé",
      "sim.sp": "Support", "sim.sp.p": "Sur poteaux", "sim.sp.r": "Suspendue par tirants", "sim.sl": "Teinte des lames", "sim.sl.s": "Comme le profilé", "sim.sl.w": "Aspect bois", "sim.dp": "Profondeur", "sim.h2": "hauteur",
      "sim.ser": "Série de profilés (Klil)",
      "sim.ser2": "Klil",
      "sim.wn": "Vantaux",
      "sim.wn2": "vantaux",
      "sim.fixed": "Fixe",
      "sim.dir": "Sens d'ouverture",
      "sim.d.c": "Depuis le centre",
      "sim.d.r": "Tous vers la droite",
      "sim.d.l": "Tous vers la gauche",
      "sim.size": "Dimensions (cm)",
      "sim.w": "Largeur",
      "sim.h": "Hauteur",
      "sim.cm": "cm",
      "sim.box": "Volet roulant",
      "sim.op": "Manœuvre du volet",
      "sim.os": "Côté de la manœuvre (vu de l'intérieur)",
      "sim.osr": "Droite",
      "sim.osl": "Gauche",
      "sim.osr2": "manœuvre à droite",
      "sim.osl2": "manœuvre à gauche",
      "sim.oe": "Électrique",
      "sim.or": "Manuelle, à sangle",
      "sim.shut": "Volet baissé",
      "sim.she": "Avec volet roulant électrique",
      "sim.shr": "Avec volet roulant manuel (sangle)",
      "sim.b0": "Sans",
      "sim.b1": "Avec volet",
      "sim.handle": "Poignée", "sim.hd.recess": "Encastrée", "sim.hd.pull": "Poignée de tirage", "sim.hd.dror": "Dror", "sim.hfin": "Finition de la poignée", "sim.hf.black": "Noir", "sim.hf.chrome": "Chrome", "sim.hf.natural": "Anodisé naturel", "sim.hf.brass": "Laiton vieilli", "sim.hf.white": "Blanc",
      "sim.glass": "Vitrage",
      "sim.g.c": "Clair",
      "sim.g.f": "Dépoli",
      "sim.g.t": "Teinté",
      "sim.color": "Teinte du profilé",
      "sim.col2": "Teinte",
      "sim.note": "Teintes du nuancier Klil. La couleur à l'écran est approximative ; le choix final se fait sur un échantillon réel.",
      "sim.send": "Recevoir un devis pour ce projet", "sim.illus": "Image non contractuelle", "sim.paste": "WhatsApp Web s’ouvrira avec le descriptif et l’image sera copiée. Dans la zone de message, appuyez sur Ctrl+V pour la joindre, puis envoyez.", "sim.direct": "Vous ne nous trouvez pas dans vos contacts ?", "sim.direct2": "Nous écrire directement, sans l’image",
      "sim.note2": "La vue 3D est donnée à titre indicatif. Les dimensions et détails définitifs sont fixés lors de la prise de mesures.",
      "sim.msg": "Bonjour, j'ai créé un projet sur votre site et j'aimerais un devis :",
      "st.back": "Retour à l'accueil"
    }
  };

  /* ---- שפות ---- */
  var orig = { text: new Map(), html: new Map(), attr: new Map(), title: document.title, desc: "" };
  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) orig.desc = metaDesc.getAttribute("content");
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  each("[data-i18n]", function (el) { orig.text.set(el, el.textContent); });
  each("[data-i18n-html]", function (el) { orig.html.set(el, el.innerHTML); });
  each("[data-i18n-label]", function (el) { orig.attr.set(el, el.getAttribute("aria-label")); });
  var heCat = {}; each("[data-i18n^='g.']", function (el) { heCat[el.getAttribute("data-i18n")] = el.textContent; });

  function setLang(lang, save) {
    if (["he", "en", "fr"].indexOf(lang) < 0) lang = "he";
    var dict = T[lang];
    d.lang = lang; d.dir = lang === "he" ? "rtl" : "ltr";
    each("[data-i18n]", function (el) { var k = el.getAttribute("data-i18n"); el.textContent = dict && dict[k] != null ? dict[k] : orig.text.get(el); });
    each("[data-i18n-html]", function (el) { var k = el.getAttribute("data-i18n-html"); el.innerHTML = dict && dict[k] != null ? dict[k] : orig.html.get(el); });
    each("[data-i18n-label]", function (el) { var k = el.getAttribute("data-i18n-label"); el.setAttribute("aria-label", dict && dict[k] != null ? dict[k] : orig.attr.get(el)); });
    each("img[data-i18n-alt]", function (el) { var k = el.getAttribute("data-i18n-alt"); el.alt = (dict && dict[k] != null ? dict[k] : heCat[k]) + " " + el.getAttribute("data-n"); });
    each(".zoom", function (b) { b.setAttribute("aria-label", (dict && dict["lb.open"] || "הגדלת התמונה") + ": " + b.firstElementChild.alt); });
    var tk = d.getAttribute("data-title-key") || "title";
    document.title = dict && dict[tk] ? dict[tk] : orig.title;
    if (metaDesc) metaDesc.setAttribute("content", dict && dict.desc ? dict.desc : orig.desc);
    each(".langs button", function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    each("a[data-keep-lang]", function (a) {
      var p = a.getAttribute("href").split("?"), q = (p[1] || "").split("&").filter(function (x) { return x && x.indexOf("lang=") !== 0; });
      if (lang !== "he") q.push("lang=" + lang);
      a.setAttribute("href", p[0] + (q.length ? "?" + q.join("&") : ""));
    });
    if (save) { try { localStorage.setItem("ae_lang", lang); } catch (e) {} }
    AE.lang = lang;
    syncFs();
  }
  function calm() { return d.classList.contains("nomo") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  /* החלפת שפה: הדף דוהה לרגע, כדי שהיפוך הכיוון לא ייראה כקפיצה */
  var langT = 0;
  each(".langs button", function (b) { b.addEventListener("click", function () {
    var l = b.getAttribute("data-lang"); clearTimeout(langT);
    if (calm() || l === AE.lang) { d.classList.remove("lg"); setLang(l, true); return; }
    d.classList.add("lg");
    langT = setTimeout(function () { setLang(l, true); d.classList.remove("lg"); }, 130);
  }); });
  setLang(AE.lang, false);
  /* אזור אישי: אחרי כניסה בעמוד המעקב נשמר במכשיר שם הלקוח, והכפתור בתפריט מציג "שלום, <שם>". השם נכתב כטקסט בלבד. */
  function me() {
    var n = ""; try { n = String(localStorage.getItem("ae_me") || "").slice(0, 60); } catch (e) {}
    each(".me", function (a) { var A = a.querySelector(".me-a"), B = a.querySelector(".me-b"), N = a.querySelector(".me-n"); if (!A || !B || !N) return; N.textContent = n; A.hidden = !!n; B.hidden = !n; });
  }
  me(); window.__aeMe = me;

  /* ---- קישורים פנימיים: גוללים לסעיף בלי להשאיר #סעיף בכתובת (אחרת כניסה חוזרת קופצת לשם) ---- */
  each('a[href^="#"]', function (a) {
    a.addEventListener("click", function (e) {
      var el = document.getElementById(a.getAttribute("href").slice(1)); if (!el) return;
      e.preventDefault();
      if (wv && !wv.hidden) setView(false, null, true);
      var calm = d.classList.contains("nomo") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    });
  });

  /* ---- תפריט בטלפון ---- */
  var mb = document.querySelector(".menu-btn"), mn = document.getElementById("mnav");
  if (mb && mn) {
    var closeMenu = function () { mn.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); };
    mb.addEventListener("click", function () { var o = !mn.classList.contains("open"); mn.classList.toggle("open", o); mb.setAttribute("aria-expanded", String(o)); });
    each("#mnav a", function (a) { a.addEventListener("click", closeMenu); });
  }

  /* ---- שיתוף האתר: חלון השיתוף של המכשיר; בלי תמיכה (רוב המחשבים) - העתקת הקישור והודעה קצרה ---- */
  (function () {
    var b = document.getElementById("share"), msg = document.getElementById("shmsg"), tx = document.getElementById("sh-text"), tm = 0;
    if (!b) return;
    function done() { msg.hidden = false; clearTimeout(tm); tm = setTimeout(function () { msg.hidden = true; }, 3200); }
    function manual(url) { try { window.prompt("", url); } catch (e) {} }
    b.addEventListener("click", function () {
      var url = location.href.split("#")[0], data = { title: document.title, text: tx ? tx.textContent : "", url: url };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(done, function () { manual(url); }); return; }
      manual(url);
    });
  })();

  /* ---- תפריט נגישות ---- */
  var ab = document.querySelector(".fab.acc"), ap = document.getElementById("acc-panel");
  function savePrefs() { try { localStorage.setItem("ae_a11y", JSON.stringify(AE.prefs)); } catch (e) {} }
  function applyPrefs() {
    var p = AE.prefs;
    d.classList.toggle("fs1", p.fs === 1); d.classList.toggle("fs2", p.fs === 2);
    d.classList.toggle("hc", p.hc); d.classList.toggle("ul", p.ul); d.classList.toggle("nomo", p.nomo);
    each("#acc-panel [data-opt][aria-pressed]", function (b) { var k = b.getAttribute("data-opt"); b.setAttribute("aria-pressed", String(k === "fs" ? p.fs > 0 : !!p[k])); });
    var lv = document.getElementById("acc-fs-level"); if (lv) lv.textContent = p.fs === 0 ? "" : (p.fs === 1 ? "112%" : "125%");
  }
  if (ab && ap) {
    var openAcc = function (o) { ap.hidden = !o; ab.setAttribute("aria-expanded", String(o)); if (o) { var f = ap.querySelector("button"); if (f) f.focus(); } else ab.focus(); };
    ab.addEventListener("click", function () { openAcc(ap.hidden); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ap.hidden) openAcc(false); });
    each("#acc-panel [data-opt]", function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-opt"), p = AE.prefs;
        if (k === "fs") p.fs = (p.fs + 1) % 3;
        else if (k === "reset") { p.fs = 0; p.hc = false; p.ul = false; p.nomo = false; }
        else if (k === "close") { openAcc(false); return; }
        else p[k] = !p[k];
        applyPrefs(); savePrefs();
      });
    });
    applyPrefs();
  }

  /* ---- מסך מלא ---- */
  var fsb = document.getElementById("fsb"), fsEl = document.documentElement;
  function fsNow() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function syncFs() {
    if (!fsb) return;
    var on = !!fsNow(), dict = T[AE.lang], k = on ? "fs.off" : "fs.on";
    fsb.setAttribute("aria-pressed", String(on));
    document.getElementById("fsb-t").textContent = dict && dict[k] ? dict[k] : (on ? "יציאה ממסך מלא" : "מסך מלא");
  }
  if (fsb && (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    fsb.hidden = false; syncFs();
    fsb.addEventListener("click", function () {
      try {
        if (fsNow()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else {
          var r = (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl); if (r && r.catch) r.catch(function () {});
          if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(["Escape"]).catch(function () {});
        }
      } catch (e) {}
    });
    document.addEventListener("fullscreenchange", syncFs); document.addEventListener("webkitfullscreenchange", syncFs);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !fsNow()) return;
      var lb = document.getElementById("lb"), ap = document.getElementById("acc-panel");
      if ((lb && lb.open) || (ap && !ap.hidden)) return;
      try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (er) {}
    });
  }

  /* ---- כל העבודות בתוך עמוד הבית: החלפת תצוגה בלי טעינת עמוד (מעבר עמוד היה מוציא ממסך מלא) ---- */
  var wv = document.getElementById("wv"), homeMain = document.getElementById("main"), homeTitle = orig.title, showCat = null;
  function setView(works, cat, push) {
    if (!wv) return;
    wv.hidden = !works; homeMain.hidden = works;
    if (works) { d.setAttribute("data-title-key", "wk.title"); orig.title = "העבודות שלנו | אלום אלבז"; if (showCat) showCat(cat, false); }
    else { d.removeAttribute("data-title-key"); orig.title = homeTitle; }
    var dict = T[AE.lang], tk = works ? "wk.title" : "title";
    document.title = dict && dict[tk] ? dict[tk] : orig.title;
    if (push) { try {
      var q = new URLSearchParams(location.search);
      q.delete("sub"); q.delete("pic"); q.delete("img"); if (works) { q.set("view", "works"); if (cat) q.set("cat", cat); else q.delete("cat"); } else { q.delete("view"); q.delete("cat"); }
      var s = q.toString(); history.pushState(null, "", location.pathname + (s ? "?" + s : ""));
    } catch (e) {} }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (works) wv.focus({ preventScroll: true });
  }
  function viewFromUrl() { try { var q = new URLSearchParams(location.search); setView(q.get("view") === "works", q.get("cat"), false); } catch (e) {} }
  if (wv) {
    each("a.more", function (a) { a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault(); var m = /[?&]cat=([a-z]+)/.exec(a.getAttribute("href")); setView(true, m ? m[1] : null, true);
    }); });
    each("#wv .back", function (a) { a.addEventListener("click", function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); setView(false, null, true); }); });
    window.addEventListener("popstate", viewFromUrl);
  }

  /* ---- עמוד העבודות: תחום אחד מוצג בכל פעם ---- */
  (function () {
    var chips = document.querySelectorAll(".chip[data-cat]"), secs = document.querySelectorAll(".gcat");   /* רק כפתורי התחומים; גם בעמוד ההדמיה יש כפתורים במראה הזה */
    if (!chips.length || !secs.length) return;
    /* c: תחום, או תת-תחום (ואז נפתח התחום שלו כשרק הוא מוצג). sub: תת-תחום; בלי ערך, בטעינה מהכתובת נקרא ?sub= */
    function show(c, push, sub) {
      var el = c && /^[a-z]+$/.test(c) ? document.getElementById("g-" + c) : null;
      if (el && !el.classList.contains("gcat")) { var par = el.closest(".gcat"); sub = el.getAttribute("data-sub") || ""; c = par ? par.getAttribute("data-g") : null; }
      var ok = false, cur = null; Array.prototype.forEach.call(secs, function (s) { if (s.getAttribute("data-g") === c) ok = true; });
      if (!ok) c = secs[0].getAttribute("data-g");
      if (sub === undefined && !push) { try { sub = new URLSearchParams(location.search).get("sub"); } catch (e) {} }
      Array.prototype.forEach.call(secs, function (s) { var on = s.getAttribute("data-g") === c; s.hidden = !on; if (on) cur = s; });
      var blocks = cur.querySelectorAll(".gsub"), has = false;
      Array.prototype.forEach.call(blocks, function (x) { if (x.getAttribute("data-sub") === sub) has = true; });
      if (!has) sub = "";
      Array.prototype.forEach.call(blocks, function (x) { x.hidden = !!sub && x.getAttribute("data-sub") !== sub; });
      Array.prototype.forEach.call(cur.querySelectorAll(".chip.sub"), function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-sub") === sub)); });
      Array.prototype.forEach.call(chips, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === c)); });
      if (push) { try { var q = new URLSearchParams(location.search); q.set("cat", c); if (sub) q.set("sub", sub); else q.delete("sub"); q.delete("pic"); q.delete("img"); history.replaceState(null, "", location.pathname + "?" + q.toString()); } catch (e) {} }
    }
    var first = null; try { first = new URLSearchParams(location.search).get("cat"); } catch (e) {}
    show(first, false); showCat = show;
    Array.prototype.forEach.call(chips, function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-cat"), true, ""); }); });
    Array.prototype.forEach.call(document.querySelectorAll(".chip.sub"), function (b) { b.addEventListener("click", function () { show(b.closest(".gcat").getAttribute("data-g"), true, b.getAttribute("data-sub")); }); });
  })();

  if (wv) { try { if (new URLSearchParams(location.search).get("view") === "works") viewFromUrl(); } catch (e) {} }

  /* ---- תצוגת תמונה מוגדלת ---- */
  (function () {
    var lb = document.getElementById("lb"), all = document.querySelectorAll(".zoom"), zs = all;
    if (!lb || !all.length || !lb.showModal) return;
    var im = document.getElementById("lb-img"), cap = document.getElementById("lb-cap"), cnt = document.getElementById("lb-n"), wa = document.getElementById("lb-wa"), cur = 0, x0 = null;
    function go(i) {
      cur = (i + zs.length) % zs.length;
      var src = zs[cur].firstElementChild, big = src.getAttribute("data-full");
      if (im.getAttribute("src") !== big) { im.classList.add("sw"); im.setAttribute("src", big); }
      var pm = /([a-z]+)-0*(\d+)\.webp$/.exec(big || ""); if (pm) hit("photo-" + pm[1] + "-" + pm[2]);
      im.alt = src.alt; cap.textContent = src.alt.replace(/ \d+$/, ""); cnt.textContent = (cur + 1) + " / " + zs.length;
      /* כפתור "מתעניין": הודעת WhatsApp מוכנה עם שם התחום, מספר התמונה וקישור שפותח אותה באתר */
      if (wa) {
        var m = /([a-z]+)-0*(\d+)\.webp$/.exec(big || ""), dict = T[AE.lang] || {}, NL = String.fromCharCode(10);
        var txt = (dict["lb.msg"] || "שלום, ראיתי באתר שלכם את העבודה הזאת ואני מתעניין במשהו דומה:") + NL + cap.textContent + ", " + (dict["lb.pic"] || "תמונה") + " " + (m ? m[2] : cur + 1)
          + (m ? NL + "https://alum-elbaz.co.il/?view=works&cat=" + m[1] + "&pic=" + m[2] : "");
        wa.setAttribute("href", "https://wa.me/972543547192?text=" + encodeURIComponent(txt));
      }
    }
    function step(n) { go(cur + n); }
    im.addEventListener("load", function () { im.classList.remove("sw"); });
    im.addEventListener("error", function () { im.classList.remove("sw"); });
    Array.prototype.forEach.call(all, function (z) { z.addEventListener("click", function () {
      var g = z.closest("[data-g]"), i = -1; zs = g ? g.querySelectorAll(".gsub:not([hidden]) .zoom, .hgrid .zoom, #g-hwork .zoom, :scope > .ggrid .zoom, :scope .pair .zoom") : all;
      /* תמונה מעמוד הבית: מדפדפים בכל התמונות של אותו תחום, לא בין התחומים */
      if (g && g.getAttribute("data-g") === "home") {
        var key = (z.firstElementChild.getAttribute("data-i18n-alt") || "").replace("g.", ""), full = z.firstElementChild.getAttribute("data-full");
        var sec = key ? document.getElementById("g-" + key) : null, cat = z.closest(".cat");
        zs = sec ? sec.querySelectorAll(".zoom") : (cat ? cat.querySelectorAll(".zoom") : zs);
        Array.prototype.forEach.call(zs, function (o, k) { if (i < 0 && o.firstElementChild.getAttribute("data-full") === full) i = k; });
      }
      go(i >= 0 ? i : Array.prototype.indexOf.call(zs, z)); d.classList.add("lb-open"); lb.showModal();
    }); });
    lb.addEventListener("close", function () { d.classList.remove("lb-open"); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.querySelector(".lb-x").addEventListener("click", function () { lb.close(); });
    lb.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { step(1); });
    /* החצים לפי כיוון הקריאה: בעברית "הבא" הוא שמאלה */
    lb.addEventListener("keydown", function (e) {
      var fwd = d.dir === "rtl" ? "ArrowLeft" : "ArrowRight", back = d.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
      if (e.key === fwd) { e.preventDefault(); step(1); } else if (e.key === back) { e.preventDefault(); step(-1); }
    });
    lb.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) step((dx > 0) === (d.dir === "rtl") ? 1 : -1);
    }, { passive: true });
    /* קישור ישיר לתמונה מסוימת: ?cat=showers&pic=12 פותח אותה מוגדלת. הפרמטר הישן img (לפני סידור הגלריה מחדש, 12/2026) לא נקרא: המספרים השתנו, ולכן קישור ישן פותח רק את התחום */
    try {
      var q = new URLSearchParams(location.search), qc = q.get("cat"), qi = parseInt(q.get("pic"), 10);
      if (qc && /^[a-z]+$/.test(qc) && qi > 0) {
        var sec = document.getElementById("g-" + qc), want = new RegExp("/" + qc + "-0*" + qi + "[.]webp$");
        if (sec && sec.offsetParent !== null) Array.prototype.some.call(sec.querySelectorAll(".zoom"), function (z) {
          if (!want.test(z.firstElementChild.getAttribute("data-full") || "")) return false; z.click(); return true; });
      }
    } catch (e) {}
  })();

  /* ---- ספירה של מספר השנים, פעם אחת כשהוא נכנס למסך ---- */
  (function () {
    var el = document.querySelector(".num[data-count]");
    if (!el || !("IntersectionObserver" in window)) return;
    var to = parseInt(el.getAttribute("data-count"), 10);
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; o.disconnect();
      if (calm()) return;
      var t0 = null, D = 900;
      el.textContent = "0";
      requestAnimationFrame(function f(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min(1, (ts - t0) / D), e = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(to * e));
        if (p < 1) requestAnimationFrame(f);
      });
    }, { threshold: 0.6 });
    o.observe(el);
  })();

  /* ---- כניסה בגלילה ---- */
  var rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    Array.prototype.forEach.call(rv, function (el) { io.observe(el); });
  } else Array.prototype.forEach.call(rv, function (el) { el.classList.add("on"); });

  /* ---- אישור לבעלי העסק: המכשיר הוצא מהספירה או חזר אליה (ראו boot.js). ההודעה בעברית בלבד, רק להם ---- */
  if (window.__AE_gc) {
    var gm = document.createElement("button"); gm.type = "button"; gm.className = "gcmsg"; gm.lang = "he"; gm.dir = "rtl"; gm.setAttribute("role", "status");
    gm.textContent = window.__AE_gc === "off"
      ? "המכשיר הזה הוצא מספירת המבקרים. כניסות מהדפדפן הזה לא ייספרו. (לחצו לסגירה)"
      : "המכשיר הזה חזר להיספר בספירת המבקרים. (לחצו לסגירה)";
    gm.addEventListener("click", function () { gm.remove(); });
    document.body.appendChild(gm);
  }

  /* ---- מדידת שימוש אנונימית (GoatCounter, בלי עוגיות ובלי פרטים מזהים): על מה לוחצים באתר ---- */
  function hit(name) { try { var g = window.goatcounter; if (g && g.count) g.count({ path: name, title: name, event: true }); } catch (e) {} }
  function zone(el) {
    if (el.closest(".fab")) return "float";
    if (el.closest("header")) return "menu";
    if (el.closest("#top")) return "hero";
    if (el.closest("#contact")) return "contact";
    return "page";
  }
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("a,button") : null; if (!t) return;
    var h = t.getAttribute("href") || "", m;
    if (h.indexOf("https://wa.me/") === 0) {
      if (t.id === "lb-wa") { m = /([a-z]+)-0*(\d+)\.webp$/.exec(document.getElementById("lb-img").getAttribute("src") || ""); hit(m ? "wa-photo-" + m[1] + "-" + m[2] : "wa-photo"); }
      else hit("wa-" + zone(t));
    }
    else if (h.indexOf("tel:") === 0) hit("tel-" + zone(t));
    else if (h.indexOf("mailto:") === 0) hit("mail");
    else if (h.indexOf("https://www.instagram.com/") === 0) hit("ig-" + zone(t));
    else if (h.indexOf("https://easy.co.il/") === 0) hit("easy");
    else if (t.hasAttribute("data-lang")) hit("lang-" + t.getAttribute("data-lang"));
    else if (t.classList.contains("chip") && (t.getAttribute("data-cat") || t.getAttribute("data-sub"))) hit("cat-" + (t.getAttribute("data-cat") || t.getAttribute("data-sub")));
    else if (t.classList.contains("more")) { m = /[?&]cat=([a-z]+)/.exec(h); hit("cat-" + (m ? m[1] : "all")); }
    else if (t.classList.contains("acc") && t.classList.contains("fab")) hit("acc-menu");
    else if (t.id === "fsb") hit("fullscreen");
    else if (h.charAt(0) === "#" && h.length > 1) hit("nav-" + h.slice(1));
  }, true);
  /* ---- סרטון הפתיח: מתנגן מעל תמונת הפתיח, בלי קול ובלולאה. נטען רק כשמותר תנועה, ונעצר כשיוצא מהמסך ---- */
  (function () {
    var v = document.getElementById("herofilm"), b = document.getElementById("herobtn");
    if (!v || !b || !v.canPlayType || !v.canPlayType("video/mp4")) return;
    var conn = navigator.connection, userStop = false, seen = true;
    function lbl() {
      var p = v.paused, dict = T[AE.lang], k = p ? "hv.play" : "hv.pause";
      b.setAttribute("aria-pressed", String(p));
      b.setAttribute("aria-label", dict && dict[k] ? dict[k] : (p ? "הפעלת הסרטון" : "עצירת הסרטון"));
    }
    function play() {
      if (!v.getAttribute("src")) v.src = v.getAttribute(window.matchMedia && matchMedia("(max-width:859px)").matches ? "data-m" : "data-d");
      var r = v.play(); if (r && r.catch) r.catch(function () {});
    }
    v.addEventListener("playing", function () { v.classList.add("on"); });
    v.addEventListener("play", lbl); v.addEventListener("pause", lbl);
    b.hidden = false; lbl();
    b.addEventListener("click", function () { if (v.paused) { userStop = false; play(); } else { userStop = true; v.pause(); } hit(v.paused ? "herofilm-pause" : "herofilm-play"); });
    if (!calm() && !(conn && conn.saveData)) play(); else userStop = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      seen = es[0].isIntersecting;
      if (!seen) v.pause(); else if (!userStop && !calm()) play();
    }, { threshold: 0.05 }).observe(v);
    if ("MutationObserver" in window) new MutationObserver(function () { if (calm() && !v.paused) { userStop = true; v.pause(); } lbl(); }).observe(d, { attributes: true, attributeFilter: ["lang", "class"] });
  })();
  each("video:not(#herofilm)", function (v) { v.addEventListener("play", function () {
    var m = /([a-z]+)-v0*(\d+)\.webp$/.exec(v.getAttribute("poster") || ""); hit(m ? "video-" + m[1] + "-" + m[2] : "video");
  }); });
})();
