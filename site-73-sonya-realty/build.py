#!/usr/bin/env python3
"""Builds index.html and listing pages for site-73 (Sonya Rafie, Sonya Realty) from verified public data. Run: python3 build.py"""
import json, html
from pathlib import Path
D = Path(__file__).parent
E = html.escape

PHONE, TEL, EMAIL = "(972) 948-9200", "+19729489200", "Sonya@SonyaRealty.com"
OFFICE = "1306 Wall St, Dallas, TX 75216"
HOURS = "Mon to Fri, 9:00 AM to 6:00 PM"
LOGO = '<svg class="find sr" role="img" aria-label="Sonya Realty" viewBox="0 0 300 64" xmlns="http://www.w3.org/2000/svg"><text x="0" y="30" fill="currentColor" font-family="Instrument Sans, sans-serif" font-weight="600" font-size="30" letter-spacing="7">SONYA</text><text x="0" y="60" fill="currentColor" font-family="Instrument Sans, sans-serif" font-weight="400" font-size="21" letter-spacing="9.6">REALTY</text></svg>'
SITE = "https://sonyarealty.com/"
RH = "https://www.realtyhop.com/profile/sonya-rafie-tx"
HAR = "https://www.har.com/sonya-rafie/agent_ntreis-0330549"
lk = lambda u, t: f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
AV = "Availability and price can change; ask Sonya for the current status."
LISTINGS = [
 dict(slug="celina-dallas-north-tollway-9-26-acres", n="9.26 Acres, Dallas North Tollway", u="Land", city="Celina", zip="75009",
      status="Listed for sale", price="$12,500,000", acres="9.26", beds="", baths="", sqft="", kind="Land", role="Listed by Sonya Rafie.",
      frame=352, notes=["9.26 acres", "Dallas North Tollway, Celina", "Celina, Collin County"],
      src=f'Listing as shown on {lk(RH,"RealtyHop")} and {lk(HAR,"HAR.com")}. {AV}'),
 dict(slug="sherman-preston-road-151-acres", n="151 Acres, Preston Road", u="Land", city="Sherman", zip="75092",
      status="Listed for sale", price="$18,900,000", acres="151", beds="", baths="", sqft="", kind="Land", role="Listed by Sonya Rafie.",
      frame=372, notes=["151 acres", "Preston Road, Sherman", "Grayson County"],
      src=f'Listing as shown on {lk(RH,"RealtyHop")}. {AV}'),
 dict(slug="gunter-fm-121-123-acres", n="123 Acres, FM 121", u="Land", city="Gunter", zip="76271",
      status="Listed for sale", price="$11,999,000", acres="123", beds="", baths="", sqft="", kind="Land", role="Listed by Sonya Rafie.",
      frame=388, notes=["123 acres", "FM 121, Gunter", "Grayson County"],
      src=f'Listing as shown on {lk(RH,"RealtyHop")}. {AV}'),
 dict(slug="dallas-820-n-zang-blvd", n="820 N Zang Blvd", u="Lot", city="Dallas", zip="75208",
      status="Listed for sale", price="$1,695,000", acres="0.32", beds="", baths="", sqft="", kind="Land", role="Listed by Sonya Rafie.",
      frame=196, notes=["0.32 acre lot", "North Zang Boulevard, Dallas 75208", "Suite 120 in the same address is also offered for lease"],
      src=f'Listing as shown on {lk(RH,"RealtyHop")} and {lk(HAR,"HAR.com")}. {AV}'),
 dict(slug="dallas-820-n-zang-blvd-120", n="820 N Zang Blvd #120", u="Lease space", city="Dallas", zip="75208",
      status="Listed for lease", price="$3,570 / month", acres="", beds="", baths="", sqft="", kind="Lease", role="Listed by Sonya Rafie.",
      frame=262, notes=["Suite 120", "North Zang Boulevard, Dallas 75208"],
      src=f'Listing as shown on {lk(RH,"RealtyHop")}. {AV}'),
 dict(slug="mesquite-3525-susan-dr", n="3525 Susan Drive", u="Single family home", city="Mesquite", zip="75150",
      status="Listed for sale", price="$310,000", acres="", beds="3", baths="1", sqft="1,051", kind="Residential", role="Listed by Sonya Rafie.",
      frame=60, notes=["Three bedrooms, one bath", "1,051 square feet", "Mesquite, Dallas County"],
      src=f'Listing as shown on {lk(RH,"RealtyHop")} and {lk(HAR,"HAR.com")}. {AV}'),
 dict(slug="howe-877-melton-rd", n="877 Melton Road", u="Seller represented", city="Howe", zip="75459",
      status="Sold", price="$3,588,000", acres="", beds="", baths="", sqft="", kind="Land", role="Sonya represented the seller.",
      frame=330, notes=["Melton Road, Howe", "Grayson County"],
      src=f'Sale as shown in the transaction history on {lk(RH,"RealtyHop")}.'),
]
SOLD = [("22300 State Hwy 56", "Southmayd", "$3,000,000"), ("5277 County Road 52", "Celina", "$3,000,000"),
        ("19 Acres, Hwy 82", "Bells", "$775,000"), ("24533 State Highway 56", "Whitesboro", "$725,000"),
        ("10.5 Acres, O'Hanlon Road", "Whitesboro", "$420,000"), ("5609 SMU Blvd #301", "Dallas", "$334,000")]
REVIEW = dict(q="Sonya delivered exceptional results with expert guidance. We couldn\u2019t have asked for a better partner!", who="Park Dental")

def facts(l):
    out = []
    if l["acres"]: out.append((l["acres"], "Acres" if l["acres"] != "1" else "Acre"))
    if l["beds"]: out.append((l["beds"], "Bedrooms" if l["beds"] != "1" else "Bedroom"))
    if l["baths"]: out.append((l["baths"], "Baths" if l["baths"] != "1" else "Bath"))
    if l["sqft"]: out.append((l["sqft"], "Sq ft"))
    return out

def card(l, pre=""):
    f = " · ".join(f"{a} {b.lower()}" for a, b in facts(l))
    return f'''<a class="lcard" href="{pre}homes/{l["slug"]}.html" data-r>
<span class="lc-img"><img src="{pre}media/f/d/{l["frame"]:03d}.webp" alt="" loading="lazy"><span class="lc-st">{E(l["status"])}</span></span>
<span class="lc-b"><span class="lc-p">{E(l["price"])}</span><span class="lc-a">{E(l["n"])}</span><span class="lc-u">{E(l["kind"])} · {E(l["city"])}, TX</span><span class="lc-f">{E(f)}</span></span></a>'''

HEAD = lambda title, desc, pre: f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#0b0c0c"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{pre}media/poster.jpg">
<link rel="icon" href="{pre}media/icon.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}styles.css">
</head>'''

NAV = lambda pre: f'''<header class="nav"><a class="brand" href="{pre}index.html#top" aria-label="Sonya Realty">{LOGO}</a>
<a class="call" href="tel:{TEL}">{PHONE}</a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu"><span class="mb-t">Menu</span><i aria-hidden="true"></i></button>
<nav class="menu" id="site-menu" aria-label="Site menu" hidden><a href="{pre}index.html#homes">Properties</a><a href="{pre}index.html#areas">Areas</a><a href="{pre}index.html#story">Sonya's story</a><a href="{pre}index.html#reviews">Clients</a><a href="{pre}index.html#contact">Contact</a><a class="m-tel" href="tel:{TEL}"><span>Call</span>{PHONE}</a></nav></header>'''

FOOT = lambda pre: f'''<footer class="foot"><div class="f-logo">{LOGO}</div>
<div class="f-cols"><div><b>Sonya Rafie</b><span>Founder and broker, Sonya Realty, LLC</span><span>Texas license #0330549</span></div>
<div><b>Office</b><span>{OFFICE}</span><span>{HOURS}</span></div><div><b>Reach Sonya</b><a href="tel:{TEL}">{PHONE}</a><a href="mailto:{EMAIL}">{EMAIL}</a></div></div>
<p class="legal">Equal Housing Opportunity. Listing and sale details come from public sources (sonyarealty.com, RealtyHop, HAR.com) and are deemed reliable but not guaranteed. Texas law requires brokers to provide the Information About Brokerage Services notice and the Consumer Protection Notice; ask Sonya Realty for copies. Atmospheric film and imagery are for mood and do not depict a specific listing.</p><p class="f-powered"><a href="https://studio.vshmedia.com" aria-label="Powered by VSH Media Studio"><span class="pw-by">Powered by</span><span class="pw-name">VSH Media Studio</span></a></p></footer>'''

CHAT = lambda pre: f'''<script>window.BEN_PRE="{pre}"</script><script src="{pre}chat.js" defer></script>'''

def index():
    beats = []; t = [0.0]
    def beat(html, dur, cls="", chap="", bid="", gap=.12, hold=False):
        s = t[0]; beats.append(dict(id=bid, a=round(s, 3), b=round(s + dur, 3), html=html, cls=cls, chap=chap, hold=hold)); t[0] = s + dur + gap
    anchors = [(0, 0)]
    # 1 residential exterior with the SOLD sign
    beat(f'''<p class="eyebrow">Founder and broker, Sonya Realty</p>
<h1 class="mega"><span>Sonya</span><span>Rafie</span></h1>
<p class="lede">Homes, commercial property and land across Dallas-Fort Worth and North Texas.</p>
<div class="cta"><a class="btn" href="tel:{TEL}">Call {PHONE}</a><button class="btn ghost" type="button" data-chat="">Ask Sonya's AI concierge</button></div>
<p class="cue">Scroll to tour</p>''', 1.05, "b-hero", "01 / Residential", "top", gap=.35)
    anchors.append((t[0], 70))
    beat(f'''<p class="eyebrow">Residential</p><h2 class="big">Homes and condos, bought and sold with a clear read on the market.</h2>
<p class="body">From starter homes to family houses, Sonya searches the market, negotiates on your behalf and guides you through every step.</p><p class="src">Services as described on {lk(SITE,"sonyarealty.com")}</p>''', 1.2, "b-left", "01 / Residential")
    beat(f'''<div class="stats"><div><b data-count="40">40</b><span>Years in real estate</span></div><div><b>Over $50M</b><span>Total value of sales</span></div><div><b data-count="43">43</b><span>Sales in the last five years</span></div></div>
<p class="src">Years and sales value as stated on {lk(SITE,"sonyarealty.com")}. Recent sales count from {lk(HAR,"HAR.com")}.</p>''', 1.2, "b-low b-stats", "01 / Residential")
    # 2 interior: Sonya's story with real portrait
    anchors.append((t[0], 120))
    beat('''<p class="eyebrow">Sonya's story</p><h2 class="big">Raised on vision, hard work and integrity.</h2>
<p class="body">Sonya grew up watching her father, Mostafa Rafie, turn raw land into thriving opportunities after the family came to America. Those lessons still guide how Sonya Realty works with every client.</p><!--out--><figure class="portrait"><span class="pface"><picture><source type="image/webp" srcset="media/sonya-portrait-1x.webp 1x, media/sonya-portrait-2x.webp 2x, media/sonya-portrait-3x.webp 3x"><img id="pimg" src="media/sonya-portrait-2x.png" width="112" height="112" alt="Sonya Rafie"></picture><canvas id="pfx" aria-hidden="true"></canvas><canvas id="pdust" aria-hidden="true"></canvas></span><figcaption>Sonya Rafie<span>Founder and broker</span></figcaption></figure>''', 1.3, "b-left", "02 / Story", "story")
    beat(f'''<blockquote class="q">"We're here to help you build your future, one piece of land at a time."</blockquote><p class="src">Sonya Realty mission, {lk(SITE + "our-story/","sonyarealty.com")}</p>''', 1.1, "b-center", "02 / Story")
    # 3 commercial sign and office
    anchors.append((t[0], 185))
    beat(f'''<p class="eyebrow">Commercial</p><h2 class="big">Industrial, retail, office and mixed use.</h2>
<p class="body">Acquisitions, dispositions and leasing strategy for investors, developers and business owners, backed by market analysis and valuations.</p><p class="src">From {lk(SITE + "our-services/","sonyarealty.com")}</p>''', 1.2, "b-left", "03 / Commercial")
    anchors.append((t[0], 250))
    def line(l):
        f = " · ".join(f"{a} {b.lower()}" for a, b in facts(l))
        return f'<a class="hl" href="homes/{l["slug"]}.html"><span class="hp">{E(l["price"])}</span><span class="ha">{E(l["n"])}</span><span class="hm">{E(l["status"])} · {E(l["city"])}, TX{" · " + E(f) if f else ""}</span></a>'
    avail = [l for l in LISTINGS if l["status"] != "Sold"]
    beat(f'''<p class="eyebrow">Listed by Sonya</p><div class="hls">{"".join(line(l) for l in avail[:4])}</div>
<p class="src">As shown on RealtyHop and HAR.com. {AV} The film is atmospheric and does not show these properties.</p>''', 1.45, "b-low", "03 / Properties", "homes")
    beat(f'''<p class="eyebrow">Also available</p><div class="hls">{"".join(line(l) for l in avail[4:])}</div>
<p class="src">As shown on RealtyHop and HAR.com. {AV}</p>''', 1.2, "b-low", "03 / Properties")
    # 4 investment land
    anchors.append((t[0], 318))
    sold = "".join(f'<a class="hl" href="{RH}" target="_blank" rel="noopener"><span class="hp">{E(p)}</span><span class="ha">{E(a)}</span><span class="hm">Sold · {E(c)}, TX · Seller represented</span></a>' for a, c, p in SOLD[:4])
    beat(f'''<p class="eyebrow">Investment land</p><h2 class="big">Land is where Sonya's story started.</h2>
<p class="body">Guidance on lots and acreage to develop or hold, with a clear view of market value and growth potential.</p>''', 1.15, "b-left", "04 / Land")
    beat(f'''<p class="eyebrow">Recent sales, seller represented</p><div class="hls"><a class="hl" href="homes/howe-877-melton-rd.html"><span class="hp">$3,588,000</span><span class="ha">877 Melton Road</span><span class="hm">Sold · Howe, TX · Seller represented</span></a>{sold}</div>
<p class="src">Transaction history as shown on {lk(RH,"RealtyHop")}.</p>''', 1.4, "b-low", "04 / Land")
    # 5 areas over the open field
    anchors.append((t[0], 346))
    beat(f'''<p class="eyebrow">Where Sonya works</p><ul class="nb"><li>Dallas &amp; Mesquite</li><li>Celina &amp; Collin County</li><li>Sherman, Gunter &amp; Howe</li><li>Whitesboro, Southmayd &amp; Grayson County</li></ul>
<p class="body">From Dallas city lots to tracts of more than 100 acres in Grayson County.</p><p class="src">Based on listings and sales shown on RealtyHop, HAR.com and Crexi</p>
<button class="tl" type="button" data-chat="Where does Sonya work?">Ask about an area</button>''', 1.35, "b-left", "05 / Areas", "areas")
    # 6 client words, monument sign rising
    anchors.append((t[0], 368))
    beat(f'''<p class="eyebrow">In a client's words</p><blockquote class="q">"{E(REVIEW["q"])}"</blockquote><p class="src">{E(REVIEW["who"])}, as shown on {lk(SITE,"sonyarealty.com")}</p>''', 1.15, "b-center", "06 / Clients", "reviews")
    anchors.append((t[0], 392))
    beat('''<p class="eyebrow">Sonya Realty</p><h2 class="mega2">Build your future.</h2><p class="body">Residential, commercial and land. One call, start to finish.</p>''', 1.1, "b-left", "07 / Next")
    anchors.append((t[0], 436))
    beat(f'''<div class="cta"><a class="btn" href="tel:{TEL}">Call {PHONE}</a><a class="btn ghost" href="#contact">Send Sonya a note</a></div>''', 1.0, "b-low b-end", "07 / Next")
    end = t[0]; anchors.append((end, 450))
    ld = {"@context": "https://schema.org", "@type": "RealEstateAgent", "name": "Sonya Realty", "founder": {"@type": "Person", "name": "Sonya Rafie"},
          "telephone": "+1-972-948-9200", "email": EMAIL, "url": SITE, "openingHours": "Mo-Fr 09:00-18:00",
          "address": {"@type": "PostalAddress", "streetAddress": "1306 Wall St", "addressLocality": "Dallas", "addressRegion": "TX", "postalCode": "75216"},
          "areaServed": ["Dallas", "Mesquite", "Celina", "Sherman", "Gunter", "Howe", "Whitesboro", "Southmayd", "Grayson County", "Collin County"]}
    sec = lambda b: f'<section class="beat {b["cls"]}"{" id=" + chr(34) + b["id"] + chr(34) if b["id"] else ""} data-a="{b["a"]}" data-b="{b["b"]}" data-chap="{b["chap"]}"{" data-hold" if b["hold"] else ""}><div class="bi">{b["html"].split("<!--out-->")[0]}</div>{b["html"].split("<!--out-->")[1] if "<!--out-->" in b["html"] else ""}</section>'
    bhtml = "\n".join(sec(b) for b in beats)
    tl = json.dumps(dict(anchors=anchors, end=round(end, 3)))
    return HEAD("Sonya Rafie | Sonya Realty | Dallas-Fort Worth and North Texas Real Estate", "Sonya Rafie, founder and broker of Sonya Realty in Dallas. Residential, commercial and investment land across Dallas-Fort Worth and Grayson County.", "") + f'''
<body class="home tour"><script type="application/ld+json">{json.dumps(ld)}</script>
<div class="stage" aria-hidden="true"><canvas id="film"></canvas><img class="poster" id="poster" src="media/poster.jpg" alt=""><div class="scrim"></div><div class="grain"></div></div>
<div class="meter" aria-hidden="true"><i id="meterbar"></i><span id="chap">01 / Residential</span></div>
{NAV("")}
<main class="beats">{bhtml}</main>
<div id="track"></div>
<section class="contact-blk" id="contact" data-chap="08 / Contact"><div class="bi"><div class="c-l"><p class="eyebrow">Contact Sonya</p><h2 class="big">Buying, selling, leasing or investing? Start with a conversation.</h2>
<div class="cl"><a href="tel:{TEL}"><span>Call</span>{PHONE}</a><a href="mailto:{EMAIL}"><span>Email</span>{EMAIL}</a><p><span>Office</span>{OFFICE}</p><p><span>Hours</span>{HOURS}</p></div>
<div class="cta"><button class="btn ghost" type="button" data-chat="Talk to Sonya">Ask Sonya's AI concierge</button></div></div>
<form class="lead" id="lead" novalidate>
<fieldset class="seg"><legend>I'd like to</legend><label><input type="radio" name="intent" value="Buy" checked><span>Buy</span></label><label><input type="radio" name="intent" value="Sell"><span>Sell</span></label><label><input type="radio" name="intent" value="Rent"><span>Rent</span></label></fieldset>
<label class="fld"><span>Name</span><input name="name" required autocomplete="name"></label>
<label class="fld"><span>Email</span><input name="email" type="email" required autocomplete="email"></label>
<label class="fld"><span>Phone</span><input name="phone" type="tel" autocomplete="tel"></label>
<label class="fld"><span>Property type, area or timing</span><textarea name="msg" rows="3"></textarea></label>
<button class="btn" type="submit">Send to Sonya</button>
<p class="ok" role="status" hidden>Thank you. Your note is ready for Sonya. <a id="mailgo" href="#">Open it in your email</a> to send, or call {PHONE}.</p>
</form></div></section>
{FOOT("")}
<script>window.TOUR={tl}</script>
<script src="lenis.min.js"></script><script src="main.js" defer></script>{CHAT("")}
</body></html>'''

def detail(l):
    pre = "../"
    fx = "".join(f"<div><b>{E(a)}</b><span>{E(b)}</span></div>" for a, b in facts(l))
    notes = "".join(f"<li>{E(x)}</li>" for x in l["notes"])
    q = f'{l["n"]}, {l["city"]}, TX {l["zip"]}'
    others = "\n".join(card(o, pre) for o in LISTINGS if o is not l)
    return HEAD(f'{l["n"]}, {l["city"]} | Sonya Rafie | Sonya Realty', f'{l["n"]}, {l["city"]}, TX. {l["status"]}, {l["price"]}. Sonya Rafie, Sonya Realty.', pre) + f'''
<body class="detail"><div class="stage still" aria-hidden="true"><img class="poster on" src="{pre}media/f/d/{l["frame"]:03d}.webp" alt=""><div class="scrim"></div></div>
{NAV(pre)}
<main>
<section class="d-hero"><a class="back" href="{pre}index.html#homes">All properties</a>
<p class="eyebrow" data-r>{E(l["status"])} · {E(l["city"])}, TX</p><h1 class="mega d" data-r>{E(l["n"])}</h1><p class="lede" data-r>{E(l["u"])}, {E(l["city"])}, TX {E(l["zip"])}</p>
<p class="d-price" data-r>{E(l["price"])}</p></section>
<section class="panel d-body"><div class="d-grid">
<div><div class="d-facts" data-r>{fx}<div><b>{E(l["kind"])}</b><span>Type</span></div></div>
<h2 class="mid" data-r>Highlights</h2><ul class="d-notes" data-r>{notes}</ul><p class="body" data-r>{E(l["role"])}</p>
<p class="src" data-r>{l["src"]} Photo is atmospheric and does not show this property.</p></div>
<aside class="d-side" data-r><div class="map"><iframe title="Map of {E(q)}" loading="lazy" src="https://www.google.com/maps?q={E(q).replace(' ', '+')}&amp;output=embed"></iframe></div>
<a class="btn" href="{pre}index.html#contact">Ask Sonya about this property</a><button class="btn ghost" type="button" data-chat="Tell me about {E(l["n"])}">Ask the AI concierge</button>
<a class="tl" href="tel:{TEL}">Call {PHONE}</a></aside></div></section>
<section class="panel more-homes"><h2 class="mid">More from Sonya</h2><div class="lgrid">{others}</div></section>
</main>{FOOT(pre)}<script src="{pre}main.js" defer></script>{CHAT(pre)}</body></html>'''

(D / "index.html").write_text(index())
(D / "homes").mkdir(exist_ok=True)
for l in LISTINGS: (D / "homes" / f'{l["slug"]}.html').write_text(detail(l))
print("built", len(LISTINGS), "properties")
