#!/usr/bin/env python3
"""Builds index.html and listing pages for site-72 from verified data. Run: python3 build.py"""
import json, html, datetime
from pathlib import Path
D = Path(__file__).parent
E = html.escape
reviews = json.load(open(D / "media/reviews.json"))
def fdate(s):
    d = datetime.datetime.strptime(s, "%B %d, %Y"); return f"{d:%B} {d.day}, {d.year}"

PHONE, TEL, EMAIL = "646 801 8081", "+16468018081", "ben@findrealestate.com"
OFFICE = "5 West 37th Street, 12th Floor, New York, NY 10018"
LOGO = (D / "media/find-logo.svg").read_text().replace("<svg ", '<svg class="find" role="img" aria-label="FIND Real Estate" ')
ZIL = "https://www.zillow.com/profile/BEN038"
RH = "https://www.realtyhop.com/profile/ben-getman-ny"
LISTINGS = [
 dict(slug="350-e-82nd-st-15a", n="350 East 82nd Street", u="Residence 15A", hood="Upper East Side", zip="10028",
      status="Sold", price="$2,675,000", beds="3", baths="3", sqft="1,608", kind="Condominium", role="Ben represented the seller.",
      frame=60,
      notes=["Corner home with three exposures", "Three bedrooms and three full baths, with only three units on the floor",
             "High ceilings and oversized windows", "Washer and dryer in the home, and a fireplace on a switch",
             "Set on the inner side of the building, away from the avenue"],
      src=f'Sale price as reported on <a href="{ZIL}" target="_blank" rel="noopener">Zillow</a>. <a href="https://www.mystatemls.com/property/350-east-82nd-street-new-york-ny-10028/11611256/" target="_blank" rel="noopener">MyStateMLS</a> records this sale at $2,750,000 on February 2, 2026. Home details from the MLS listing description.'),
 dict(slug="515-e-72nd-st-4b", n="515 East 72nd Street", u="Residence 4B", hood="Upper East Side", zip="10021",
      status="Sold", price="$1,550,000", beds="2", baths="2", sqft="1,122", kind="Residence", role="Ben represented the seller.",
      frame=200, notes=["Two bedrooms, two baths", "1,122 square feet", "East 72nd Street, near the East River"],
      src=f'Sale details as reported on <a href="{ZIL}" target="_blank" rel="noopener">Zillow</a> and <a href="{RH}" target="_blank" rel="noopener">RealtyHop</a>.'),
 dict(slug="170-e-94th-st-5e", n="170 East 94th Street", u="Residence 5E", hood="Upper East Side", zip="10128",
      status="Sold", price="$570,000", beds="1", baths="1", sqft="", kind="Residence", role="Ben represented the seller.",
      frame=300, notes=["One bedroom, one bath", "East 94th Street, between Lexington and Third"],
      src=f'Sale details as reported on <a href="{ZIL}" target="_blank" rel="noopener">Zillow</a> and <a href="{RH}" target="_blank" rel="noopener">RealtyHop</a>.'),
 dict(slug="325-e-79th-st-1a", n="325 East 79th Street", u="Unit 1A", hood="Upper East Side", zip="10075",
      status="Listed for sale", price="$780,000", beds="3", baths="3", sqft="1,175", kind="Listed on Zillow as Office 1A", role="Listed by Ben Getman.",
      frame=380, notes=["Three rooms and three baths as listed", "1,175 square feet", "Garden patio"],
      src=f'Listing details as shown on <a href="{ZIL}" target="_blank" rel="noopener">Zillow</a>. Availability can change; ask Ben for the current status.'),
 dict(slug="152-e-35th-st-3h", n="152 East 35th Street", u="Residence 3H", hood="Murray Hill", zip="10016",
      status="Listed for rent", price="$3,300 / month", beds="", baths="1", sqft="", kind="Rental", role="Listed by Ben Getman.",
      frame=430, notes=["One bath", "East 35th Street in Murray Hill", "Minutes from FIND's Midtown office"],
      src=f'Listing details as shown on <a href="{ZIL}" target="_blank" rel="noopener">Zillow</a>. Availability can change; ask Ben for the current status.'),
]
RECORD = [("115 East 87th Street", "39D", "$2,761,000", "Carnegie Hill"), ("333 East 68th Street", "7D", "$1,430,000", "Lenox Hill"),
 ("401 East 86th Street", "17G", "$1,500,000", "Yorkville"), ("401 East 86th Street", "9D", "$735,000", "Yorkville"),
 ("401 East 86th Street", "16D", "$720,000", "Yorkville"), ("401 East 86th Street", "14F", "$687,500", "Yorkville"),
 ("401 East 86th Street", "14E", "", "Yorkville"), ("401 East 86th Street", "20L", "", "Yorkville"),
 ("301 East 69th Street", "5D", "", "Lenox Hill"), ("301 East 63rd Street", "6B", "", "Lenox Hill"), ("201 East 66th Street", "17M", "", "Lenox Hill")]

def facts(l):
    out = []
    if l["beds"]: out.append((l["beds"], "Bedrooms" if l["beds"] != "1" else "Bedroom"))
    if l["baths"]: out.append((l["baths"], "Baths" if l["baths"] != "1" else "Bath"))
    if l["sqft"]: out.append((l["sqft"], "Sq ft"))
    return out

def card(l, pre=""):
    f = " · ".join(f"{a} {b.lower()}" for a, b in facts(l))
    return f'''<a class="lcard" href="{pre}homes/{l["slug"]}.html" data-r>
<span class="lc-img"><img src="{pre}media/f/d/{l["frame"]:03d}.webp" alt="" loading="lazy"><span class="lc-st">{E(l["status"])}</span></span>
<span class="lc-b"><span class="lc-p">{E(l["price"])}</span><span class="lc-a">{E(l["n"])}</span><span class="lc-u">{E(l["u"])} · {E(l["hood"])}</span><span class="lc-f">{E(f)}</span></span></a>'''

def rev(i, r):
    c = r["comment"]; long = len(c) > 420
    return f'''<figure class="rv{' long' if long else ''}" data-r><blockquote><p>{E(c)}</p></blockquote>
{'<button class="more" type="button" aria-expanded="false">Read the full review</button>' if long else ''}
<figcaption><b>{E(r["name"])}</b><span>{fdate(r["date"])}</span></figcaption></figure>'''

HEAD = lambda title, desc, pre: f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#0b0c0c"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{pre}media/poster.jpg">
<link rel="icon" href="{pre}media/icon.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}styles.css">
'''+FB+'''
</head>'''

NAV = lambda pre: f'''<header class="nav"><a class="brand" href="{pre}index.html#top" aria-label="FIND Real Estate">{LOGO}</a>
<a class="call" href="tel:{TEL}">{PHONE}</a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu"><span class="mb-t">Menu</span><i aria-hidden="true"></i></button>
<nav class="menu" id="site-menu" aria-label="Site menu" hidden><a href="{pre}index.html#homes">Homes</a><a href="{pre}index.html#areas">Neighborhoods</a><a href="{pre}index.html#reviews">Reviews</a><a href="{pre}index.html#contact">Contact</a><a class="m-tel" href="tel:{TEL}"><span>Call</span>{PHONE}</a></nav></header>'''

FOOT = lambda pre: f'''<footer class="foot"><div class="f-logo">{LOGO}</div>
<div class="f-cols"><div><b>Ben Getman</b><span>Licensed Associate Real Estate Broker</span><span>FIND Real Estate · licensed with FIND Properties</span><span>License #10301216790</span></div>
<div><b>Office</b><span>{OFFICE}</span></div><div><b>Reach Ben</b><a href="tel:{TEL}">{PHONE}</a><a href="mailto:{EMAIL}">{EMAIL}</a></div></div>
<p class="legal">Equal Housing Opportunity. FIND Real Estate supports the Fair Housing Act. Sales and listing details come from public sources (FIND Real Estate, Zillow, RealtyHop, MyStateMLS) and are deemed reliable but not guaranteed. Atmospheric film and imagery are for mood and do not depict a specific listing.</p><p class="f-powered"><a href="https://studio.vshmedia.com" aria-label="Powered by VSH Media Studio"><span class="pw-by">Powered by</span><span class="pw-name">VSH Media Studio</span></a></p></footer>'''

FB = open(D / 'feedbucket.html').read()
CHAT = lambda pre: f'''<script>window.BEN_PRE="{pre}"</script><script src="{pre}chat.js" defer></script>'''

import re as _re
def chunks(text, limit=520):
    parts = _re.findall(r'.+?(?:[.!?](?:\s+|$)|$)', text, flags=_re.S)
    parts = [p for p in parts if p]
    out, cur = [], ""
    for p in parts:
        if cur and len(cur) + len(p) > limit: out.append(cur); cur = p
        else: cur += p
    if cur: out.append(cur)
    assert "".join(out) == text
    return out

def index():
    beats = []   # (id, start, end, html, cls, chap)
    t = [0.0]
    def beat(html, dur, cls="", chap="", bid="", gap=.12, hold=False, flow=False):
        s = t[0]; e = s + dur; beats.append(dict(id=bid, a=round(s, 3), b=round(e, 3), html=html, cls=cls, chap=chap, hold=hold, flow=flow)); t[0] = e + gap; return s
    anchors = [(0, 0)]
    # 1 aerial: name + FIND
    beat(f'''<p class="eyebrow">Licensed Associate Real Estate Broker</p>
<h1 class="mega"><span>Ben</span><span>Getman</span></h1>
<p class="lede">Manhattan, one building at a time.</p>
<div class="cta"><a class="btn" href="tel:{TEL}">Call {PHONE}</a><button class="btn ghost" type="button" data-chat="">Ask Ben's AI concierge</button></div>
<p class="cue">Scroll to tour</p>''', 1.05, "b-hero", "01 / Manhattan", "top", gap=.35)
    # 2 terrace
    anchors.append((t[0], 90))
    beat('''<p class="eyebrow">Upper East Side · FIND Real Estate</p><h2 class="big">Over 20 years, building relationships with Manhattan.</h2>
<p class="body">The doormen. The supers. The board members. The neighbors who have been there since the 90s.</p><p class="src">From Ben's own site, thenewyorkagent.com</p>''', 1.25, "b-left", "02 / Terrace")
    beat('''<div class="stats"><div><b data-count="1393750" data-pre="$">$1,393,750</b><span>Average sold price</span></div><div><b data-count="14">14</b><span>Five-star client reviews</span></div><div><b data-count="3698" data-pre="$">$3,698</b><span>Average rented price</span></div></div>
<p class="src">Figures from Ben's FIND Real Estate agent profile</p>''', 1.25, "b-low b-stats", "02 / Terrace")
    # 3 living: approach + quote
    anchors.append((t[0], 150))
    beat('''<p class="eyebrow">How Ben works</p><h2 class="big">"Above all else, I am LOYAL."</h2>
<p class="body">"I believe in reality! Good or bad, I am direct because it's your decision." He can guide you through every step, or you can sit back until it is time for a decision or a signature.</p><!--out--><figure class="portrait"><span class="pface"><picture><source type="image/webp" srcset="media/ben-portrait-1x.webp 1x, media/ben-portrait-2x.webp 2x, media/ben-portrait-3x.webp 3x"><img id="pimg" src="media/ben-portrait-2x.png" width="112" height="112" alt="Ben Getman"></picture><canvas id="pfx" aria-hidden="true"></canvas><canvas id="pdust" aria-hidden="true"></canvas></span><figcaption>Ben Getman<span>Associate Real Estate Broker</span></figcaption></figure>''', 1.3, "b-left", "03 / Living")
    beat('''<blockquote class="q">"I know nearly every property from the East 60s to 80s. Not just the listings, but the personalities."</blockquote><p class="src">Ben Getman</p>''', 1.2, "b-center", "03 / Living")
    # 4 kitchen / dining: homes as lines
    anchors.append((t[0], 212))
    def line(l):
        f = " · ".join(f"{a} {b.lower()}" for a, b in facts(l))
        return f'<a class="hl" href="homes/{l["slug"]}.html"><span class="hp">{E(l["price"])}</span><span class="ha">{E(l["n"])}, {E(l["u"])}</span><span class="hm">{E(l["status"])} · {E(l["hood"])}{" · " + E(f) if f else ""}</span></a>'
    sold = [l for l in LISTINGS if l["status"] == "Sold"]; avail = [l for l in LISTINGS if l["status"] != "Sold"]
    beat(f'''<p class="eyebrow">Recent sales, seller represented</p><div class="hls">{"".join(line(l) for l in sold)}</div>
<p class="src">Per Zillow and RealtyHop. The film is atmospheric and does not show these homes.</p>''', 1.5, "b-low", "04 / Kitchen", "homes")
    beat(f'''<p class="eyebrow">Listed by Ben</p><div class="hls">{"".join(line(l) for l in avail)}</div>
<p class="src">As shown on Zillow. Availability can change; ask Ben for the current status.</p>''', 1.35, "b-low", "04 / Dining")
    # 5 neighborhoods
    anchors.append((t[0], 288))
    beat('''<p class="eyebrow">Neighborhoods</p><ul class="nb"><li>Upper East Side</li><li>Yorkville</li><li>Carnegie Hill</li><li>Murray Hill &amp; Kips Bay</li></ul>
<p class="body">Six sellers represented at 401 East 86th Street alone.</p><p class="src">RealtyHop transaction history and FIND Real Estate</p>
<button class="tl" type="button" data-chat="Where does Ben work?">Ask about a neighborhood</button>''', 1.4, "b-left", "05 / Neighborhoods", "areas")
    # 6 reviews, one at a time
    anchors.append((t[0], 302))
    revs = "\n".join(rev(i, r) for i, r in enumerate(reviews))
    beat(f'''<div class="sec-h"><p class="eyebrow">Client reviews</p><h2 class="big">Fourteen reviews. Every one five stars.</h2>
<p class="body">Every review from Ben's FIND Real Estate profile, shown in full and in the clients' own words.</p></div>
<div class="rgrid">{revs}</div>
<p class="src">Source: <a href="https://www.findrealestate.com/agents/bengetman" target="_blank" rel="noopener">findrealestate.com/agents/bengetman</a>. Ben also has reviews on <a href="{ZIL}" target="_blank" rel="noopener">Zillow</a>.</p>''', 6.0, "flow", "06 / Clients", "reviews", gap=.15, flow=True)
    anchors.append((t[0], 432))
    beat('''<p class="eyebrow">The FIND way</p><h2 class="mega2">Find what moves you.</h2><p class="body">Talk to a real human. Get clarity. Move forward.</p>''', 1.1, "b-left", "07 / Next")
    end = t[0]
    anchors.append((end, 450))
    revs_ld = [{"@type": "Review", "author": {"@type": "Person", "name": r["name"]}, "datePublished": datetime.datetime.strptime(r["date"], "%B %d, %Y").strftime("%Y-%m-%d"), "reviewRating": {"@type": "Rating", "ratingValue": r["rating"]}, "reviewBody": r["comment"]} for r in reviews]
    ld = {"@context": "https://schema.org", "@type": "RealEstateAgent", "name": "Ben Getman", "jobTitle": "Licensed Associate Real Estate Broker", "telephone": "+1-646-801-8081", "email": EMAIL,
          "worksFor": {"@type": "RealEstateAgent", "name": "FIND Real Estate", "url": "https://www.findrealestate.com"},
          "address": {"@type": "PostalAddress", "streetAddress": "5 West 37th Street, 12th Floor", "addressLocality": "New York", "addressRegion": "NY", "postalCode": "10018"},
          "areaServed": ["Upper East Side", "Yorkville", "Carnegie Hill", "Murray Hill", "Kips Bay"], "aggregateRating": {"@type": "AggregateRating", "ratingValue": 5, "reviewCount": len(reviews)}, "review": revs_ld}
    sec = lambda b: f'<section class="{"flow" if b["flow"] else "beat " + b["cls"]}"{" id=" + chr(34) + b["id"] + chr(34) if b["id"] else ""} data-a="{b["a"]}" data-b="{b["b"]}" data-chap="{b["chap"]}"{" data-hold" if b["hold"] else ""}><div class="bi">{b["html"].split("<!--out-->")[0]}</div>{b["html"].split("<!--out-->")[1] if "<!--out-->" in b["html"] else ""}</section>'
    bhtml = "\n".join(sec(b) for b in beats if not b["flow"])
    fhtml = "\n".join(sec(b) for b in beats if b["flow"])
    tl = json.dumps(dict(anchors=anchors, end=round(end, 3)))
    return HEAD("Ben Getman | Manhattan Real Estate | FIND Real Estate", "Ben Getman, Licensed Associate Real Estate Broker with FIND Real Estate. Upper East Side sales and rentals, one building at a time. 14 five-star client reviews.", "") + f'''
<body class="home tour"><script type="application/ld+json">{json.dumps(ld)}</script>
<div class="stage" aria-hidden="true"><canvas id="film"></canvas><img class="poster" id="poster" src="media/poster.jpg" alt=""><div class="scrim"></div><div class="grain"></div></div>
<div class="meter" aria-hidden="true"><i id="meterbar"></i><span id="chap">01 / Manhattan</span></div>
{NAV("")}
<main class="beats">{bhtml}</main>
<div id="track">{fhtml}</div>
<section class="contact-blk" id="contact" data-chap="08 / Contact"><div class="bi"><div class="c-l"><p class="eyebrow">Contact Ben</p><h2 class="big">"I am at your service and always available, so don't hesitate to call."</h2>
<div class="cl"><a href="tel:{TEL}"><span>Call</span>{PHONE}</a><a href="mailto:{EMAIL}"><span>Email</span>{EMAIL}</a><p><span>Office</span>{OFFICE}</p></div>
<div class="cta"><button class="btn ghost" type="button" data-chat="Talk to Ben">Ask Ben's AI concierge</button></div></div>
<form class="lead" id="lead" novalidate>
<fieldset class="seg"><legend>I'd like to</legend><label><input type="radio" name="intent" value="Buy" checked><span>Buy</span></label><label><input type="radio" name="intent" value="Sell"><span>Sell</span></label><label><input type="radio" name="intent" value="Rent"><span>Rent</span></label></fieldset>
<label class="fld"><span>Name</span><input name="name" required autocomplete="name"></label>
<label class="fld"><span>Email</span><input name="email" type="email" required autocomplete="email"></label>
<label class="fld"><span>Phone</span><input name="phone" type="tel" autocomplete="tel"></label>
<label class="fld"><span>Neighborhood, building or timing</span><textarea name="msg" rows="3"></textarea></label>
<button class="btn" type="submit">Send to Ben</button>
<p class="ok" role="status" hidden>Thank you. Your note is ready for Ben. <a id="mailgo" href="#">Open it in your email</a> to send, or call {PHONE}.</p>
</form></div></section>
{FOOT("")}
<script>window.TOUR={tl}</script>
<script src="lenis.min.js"></script><script src="main.js" defer></script>{CHAT("")}
</body></html>'''


def detail(l):
    pre = "../"
    fx = "".join(f"<div><b>{E(a)}</b><span>{E(b)}</span></div>" for a, b in facts(l))
    notes = "".join(f"<li>{E(x)}</li>" for x in l["notes"])
    q = f'{l["n"]}, New York, NY {l["zip"]}'
    others = "\n".join(card(o, pre) for o in LISTINGS if o is not l)[:]
    return HEAD(f'{l["n"]} {l["u"]} | Ben Getman | FIND Real Estate', f'{l["n"]}, {l["u"]}, {l["hood"]}. {l["status"]}, {l["price"]}. Ben Getman, FIND Real Estate.', pre) + f'''
<body class="detail"><div class="stage still" aria-hidden="true"><img class="poster on" src="{pre}media/f/d/{l["frame"]:03d}.webp" alt=""><div class="scrim"></div></div>
{NAV(pre)}
<main>
<section class="d-hero"><a class="back" href="{pre}index.html#homes">All homes</a>
<p class="eyebrow" data-r>{E(l["status"])} · {E(l["hood"])}</p><h1 class="mega d" data-r>{E(l["n"])}</h1><p class="lede" data-r>{E(l["u"])}, New York, NY {E(l["zip"])}</p>
<p class="d-price" data-r>{E(l["price"])}</p></section>
<section class="panel d-body"><div class="d-grid">
<div><div class="d-facts" data-r>{fx}<div><b>{E(l["kind"])}</b><span>Type</span></div></div>
<h2 class="mid" data-r>Highlights</h2><ul class="d-notes" data-r>{notes}</ul><p class="body" data-r>{E(l["role"])}</p>
<p class="src" data-r>{l["src"]}</p></div>
<aside class="d-side" data-r><div class="map"><iframe title="Map of {E(q)}" loading="lazy" src="https://www.google.com/maps?q={E(q).replace(' ', '+')}&amp;output=embed"></iframe></div>
<a class="btn" href="{pre}index.html#contact">Ask Ben about this home</a><button class="btn ghost" type="button" data-chat="Tell me about {E(l["n"])}">Ask the AI concierge</button>
<a class="tl" href="tel:{TEL}">Call {PHONE}</a></aside></div></section>
<section class="panel more-homes"><h2 class="mid">More of Ben's homes</h2><div class="lgrid">{others}</div></section>
</main>{FOOT(pre)}<script src="{pre}main.js" defer></script>{CHAT(pre)}</body></html>'''

(D / "index.html").write_text(index())
def reviews_page():
    items = "\n".join(f'<figure class="ar" data-r><blockquote class="rq m">{E(r["comment"])}</blockquote><p class="who"><b>{E(r["name"])}</b><span>{fdate(r["date"])}</span><span>Five stars</span></p></figure>' for r in reviews)
    return HEAD("Client reviews | Ben Getman | FIND Real Estate", "All 14 five-star client reviews of Ben Getman from his FIND Real Estate profile.", "") + f'''
<body class="detail reviews-page"><div class="stage still" aria-hidden="true"><img class="poster on" src="media/f/d/330.webp" alt=""><div class="scrim"></div></div>
{NAV("")}
<main><section class="d-hero"><a class="back" href="index.html#reviews">Back to the tour</a><p class="eyebrow" data-r>Client reviews</p><h1 class="mega d" data-r>Fourteen reviews.</h1><p class="lede" data-r>Every one five stars, shown in full.</p></section>
<section class="d-body allrev">{items}<p class="src">Source: <a href="https://www.findrealestate.com/agents/bengetman" target="_blank" rel="noopener">findrealestate.com/agents/bengetman</a></p></section></main>
{FOOT("")}<script src="main.js" defer></script>{CHAT("")}</body></html>'''
(D / "reviews.html").write_text(reviews_page())
(D / "homes").mkdir(exist_ok=True)
for l in LISTINGS: (D / "homes" / f'{l["slug"]}.html').write_text(detail(l))
json.dump([dict(slug=l["slug"], n=l["n"], u=l["u"], hood=l["hood"], status=l["status"], price=l["price"], beds=l["beds"], baths=l["baths"], sqft=l["sqft"]) for l in LISTINGS], open(D / "media/listings.json", "w"))
print("built", len(reviews), "reviews,", len(LISTINGS), "homes")
