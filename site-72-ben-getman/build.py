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
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Lora:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}styles.css"></head>'''

NAV = lambda pre: f'''<header class="nav"><a class="brand" href="{pre}index.html#top" aria-label="Ben Getman, FIND Real Estate">{LOGO}<span class="bn">Ben Getman</span></a>
<nav class="links"><a href="{pre}index.html#homes">Homes</a><a href="{pre}index.html#areas">Neighborhoods</a><a href="{pre}index.html#reviews">Reviews</a><a href="{pre}index.html#contact">Contact</a></nav>
<a class="call" href="tel:{TEL}">{PHONE}</a></header>'''

FOOT = lambda pre: f'''<footer class="foot"><div class="f-logo">{LOGO}</div>
<div class="f-cols"><div><b>Ben Getman</b><span>Licensed Associate Real Estate Broker</span><span>FIND Real Estate · licensed with FIND Properties</span><span>License #10301216790</span></div>
<div><b>Office</b><span>{OFFICE}</span></div><div><b>Reach Ben</b><a href="tel:{TEL}">{PHONE}</a><a href="mailto:{EMAIL}">{EMAIL}</a></div></div>
<p class="legal">Equal Housing Opportunity. FIND Real Estate supports the Fair Housing Act. Sales and listing details come from public sources (FIND Real Estate, Zillow, RealtyHop, MyStateMLS) and are deemed reliable but not guaranteed. Atmospheric film and imagery are for mood and do not depict a specific listing. Concept site by VSH Media.</p></footer>'''

CHAT = lambda pre: f'''<script>window.BEN_PRE="{pre}"</script><script src="{pre}chat.js" defer></script>'''

def index():
    revs = "\n".join(rev(i, r) for i, r in enumerate(reviews))
    cards = "\n".join(card(l) for l in LISTINGS)
    rec = "\n".join(f'<li data-r><span class="ra">{E(a)}</span><span class="ru">#{E(u)}</span><span class="rh">{E(h)}</span><span class="rp">{E(p) if p else "Sold"}</span></li>' for a, u, p, h in RECORD)
    ld = {"@context": "https://schema.org", "@type": "RealEstateAgent", "name": "Ben Getman", "jobTitle": "Licensed Associate Real Estate Broker",
          "telephone": "+1-646-801-8081", "email": EMAIL, "image": "media/ben.png", "worksFor": {"@type": "RealEstateAgent", "name": "FIND Real Estate", "url": "https://www.findrealestate.com"},
          "address": {"@type": "PostalAddress", "streetAddress": "5 West 37th Street, 12th Floor", "addressLocality": "New York", "addressRegion": "NY", "postalCode": "10018"},
          "areaServed": ["Upper East Side", "Yorkville", "Carnegie Hill", "Murray Hill", "Kips Bay"],
          "aggregateRating": {"@type": "AggregateRating", "ratingValue": 5, "reviewCount": len(reviews)},
          "review": [{"@type": "Review", "author": {"@type": "Person", "name": r["name"]}, "datePublished": datetime.datetime.strptime(r["date"], "%B %d, %Y").strftime("%Y-%m-%d"), "reviewRating": {"@type": "Rating", "ratingValue": r["rating"]}, "reviewBody": r["comment"]} for r in reviews]}
    return HEAD("Ben Getman | Manhattan Real Estate | FIND Real Estate", "Ben Getman, Licensed Associate Real Estate Broker with FIND Real Estate. Upper East Side sales and rentals, one building at a time. 14 five-star client reviews.", "") + f'''
<body class="home"><script type="application/ld+json">{json.dumps(ld)}</script>
<div class="stage" aria-hidden="true"><canvas id="film"></canvas><img class="poster" id="poster" src="media/poster.jpg" alt=""><div class="scrim"></div><div class="grain"></div></div>
<div class="ben" id="ben" aria-hidden="true"><img id="benimg" src="media/ben-cutout.webp" srcset="media/ben-cutout.webp 400w, media/ben-cutout@2x.webp 799w" sizes="(max-width:640px) 80vw, 50vw" width="799" height="786" alt="" fetchpriority="high"><canvas id="benfx"></canvas><canvas id="bendust"></canvas></div>
<div class="meter" aria-hidden="true"><i id="meterbar"></i><span id="chap">01 / Manhattan</span></div>
{NAV("")}
<main id="top">
<section class="hero ch" data-chap="01 / Manhattan">
  <p class="eyebrow" data-r>Licensed Associate Real Estate Broker · FIND Real Estate</p>
  <h1 class="mega" data-r><span>Ben</span><span>Getman</span></h1>
  <p class="lede" data-r>Manhattan, one building at a time.</p>
  <div class="hero-cta" data-r><a class="btn" href="#contact">Start a conversation</a><button class="btn ghost" type="button" data-chat="">Ask Ben's AI concierge</button></div>
  <p class="cue" aria-hidden="true">Scroll to move through the city</p>
</section>

<section class="ch intro" data-chap="02 / Arrival">
  <p class="eyebrow" data-r>In his words</p>
  <h2 class="big" data-r data-par>"I know nearly every property from the East 60s to 80s. Not just the listings, but the personalities."</h2>
  <p class="body" data-r>Ben has spent over 20 years building relationships with Manhattan. The doormen, the supers, the board members, the neighbors who have been there since the 90s. He remembers how blocks looked before the renovations, which buildings had issues, and which co-op boards are reasonable. That street-level knowledge becomes your advantage.</p>
  <p class="src" data-r>From Ben's own site, thenewyorkagent.com</p>
</section>

<section class="ch stats" data-chap="03 / Record">
  <div class="sgrid">
    <div data-r><b data-count="1393750" data-pre="$">$1,393,750</b><span>Average sold price</span></div>
    <div data-r><b data-count="14">14</b><span>Five-star client reviews</span></div>
    <div data-r><b data-count="3698" data-pre="$">$3,698</b><span>Average rented price</span></div>
    <div data-r><b>4 + 2</b><span>Homes sold and rented with FIND</span></div>
  </div>
  <p class="src" data-r>Figures from Ben's FIND Real Estate agent profile.</p>
</section>

<section class="ch approach" data-chap="04 / Approach">
  <div class="ap-l">
    <p class="eyebrow" data-r>How Ben works</p>
    <h2 class="big" data-r data-par>Above all else, loyal.</h2>
    <figure class="portrait" data-r><img src="media/ben.png" alt="Ben Getman" width="200" height="200"><figcaption>Ben Getman<br><span>Associate Real Estate Broker</span></figcaption></figure>
  </div>
  <ol class="steps">
    <li data-r><span>01</span><div><h3>Your side of the table</h3><p>"Have my loyalties and fiduciary responsibilities belong to YOU!" Any real estate experience in New York can be tiresome, time-consuming, even terrifying. Ben takes the pressure and responsibility off of you.</p></div></li>
    <li data-r><span>02</span><div><h3>The facts, good or bad</h3><p>"I believe in reality! Good or bad, I am direct because it's your decision. YOU need the facts."</p></div></li>
    <li data-r><span>03</span><div><h3>Your pace</h3><p>He can guide you through every step, or you can simply sit back until it is time for a decision or a signature.</p></div></li>
    <li data-r><span>04</span><div><h3>For the long run</h3><p>"Your referrals next month, next year and over the course of our lives is how I succeed."</p></div></li>
  </ol>
</section>

<section class="ch homes panel" id="homes" data-chap="05 / Homes">
  <div class="sec-h"><p class="eyebrow" data-r>Homes</p><h2 class="big" data-r>Recent sales and listings</h2>
  <p class="body" data-r>A selection of Ben's recent work on the Upper East Side and in Murray Hill. Open any home for the details.</p></div>
  <div class="lgrid">{cards}</div>
  <p class="src">Details from Zillow and RealtyHop public records. Photography shown is atmospheric and does not depict these homes.</p>
</section>

<section class="ch record panel" data-chap="06 / Buildings">
  <div class="sec-h"><p class="eyebrow" data-r>Building by building</p><h2 class="big" data-r data-par>Sellers he has represented</h2>
  <p class="body" data-r>Earlier sales where Ben represented the seller, including six homes at 401 East 86th Street.</p></div>
  <ul class="rlist">{rec}</ul>
  <p class="src" data-r>Source: <a href="{RH}" target="_blank" rel="noopener">RealtyHop</a> transaction history, filed under Ben's prior firm, Level Group, which joined FIND Real Estate in December 2025.</p>
</section>

<section class="ch areas" id="areas" data-chap="07 / Neighborhoods">
  <div class="sec-h"><p class="eyebrow" data-r>Neighborhoods</p><h2 class="big" data-r>Where Ben works</h2></div>
  <div class="agrid">
    <article data-r><h3>Upper East Side</h3><p>His home market. The East 60s through the 80s, building by building, with recent sales on East 72nd, East 82nd and East 94th Streets.</p><button type="button" class="tl" data-chat="Tell me about the Upper East Side">Ask about the Upper East Side</button></article>
    <article data-r><h3>Yorkville</h3><p>East of Third Avenue in the upper 70s to 90s. Ben has represented six sellers at 401 East 86th Street alone.</p><button type="button" class="tl" data-chat="Tell me about Yorkville">Ask about Yorkville</button></article>
    <article data-r><h3>Carnegie Hill</h3><p>Upper 80s and 90s near Museum Mile, including a sale at 115 East 87th Street.</p><button type="button" class="tl" data-chat="Tell me about Carnegie Hill">Ask about Carnegie Hill</button></article>
    <article data-r><h3>Murray Hill &amp; Kips Bay</h3><p>Named by FIND among the areas where Ben has recently closed deals, close to FIND's office on West 37th Street.</p><button type="button" class="tl" data-chat="Tell me about Murray Hill">Ask about Murray Hill</button></article>
  </div>
</section>

<section class="ch quote" data-chap="08 / Clients" data-ben>
  <figure data-r data-par><blockquote>"He really knows the market and he really knows all the buildings."</blockquote><figcaption>Sherri S. · November 2, 2025</figcaption></figure>
</section>

<section class="ch reviews panel" id="reviews" data-chap="08 / Clients">
  <div class="sec-h"><p class="eyebrow" data-r>Client reviews</p><h2 class="big" data-r>Fourteen reviews. Every one five stars.</h2>
  <p class="body" data-r>Every review from Ben's FIND Real Estate profile, shown in full and in the clients' own words.</p></div>
  <div class="rgrid">{revs}</div>
  <p class="src">Source: <a href="https://www.findrealestate.com/agents/bengetman" target="_blank" rel="noopener">findrealestate.com/agents/bengetman</a>. Ben also has reviews on <a href="{ZIL}" target="_blank" rel="noopener">Zillow</a>.</p>
</section>

<section class="ch moves" data-chap="09 / Next" data-ben>
  <p class="eyebrow" data-r>The FIND way</p>
  <h2 class="mega2" data-r data-par>Find what moves you.</h2>
  <div class="three"><div data-r><span>01</span><b>Talk to a real human.</b></div><div data-r><span>02</span><b>Get clarity.</b></div><div data-r><span>03</span><b>Move forward.</b></div></div>
</section>

<section class="ch contact panel" id="contact" data-chap="10 / Contact">
  <div class="c-l"><p class="eyebrow" data-r>Contact</p><h2 class="big" data-r>"I am at your service and always available, so don't hesitate to call."</h2>
    <div class="c-lines" data-r><a href="tel:{TEL}"><span>Call</span>{PHONE}</a><a href="mailto:{EMAIL}"><span>Email</span>{EMAIL}</a><p><span>Office</span>{OFFICE}</p></div></div>
  <form class="lead" id="lead" novalidate data-r>
    <fieldset class="seg"><legend>I'd like to</legend><label><input type="radio" name="intent" value="Buy" checked><span>Buy</span></label><label><input type="radio" name="intent" value="Sell"><span>Sell</span></label><label><input type="radio" name="intent" value="Rent"><span>Rent</span></label></fieldset>
    <label class="fld"><span>Name</span><input name="name" required autocomplete="name"></label>
    <label class="fld"><span>Email</span><input name="email" type="email" required autocomplete="email"></label>
    <label class="fld"><span>Phone</span><input name="phone" type="tel" autocomplete="tel"></label>
    <label class="fld"><span>Neighborhood, building or timing</span><textarea name="msg" rows="3"></textarea></label>
    <button class="btn" type="submit">Send to Ben</button>
    <p class="ok" role="status" hidden>Thank you. Your note is ready for Ben. <a id="mailgo" href="#">Open it in your email</a> to send, or call {PHONE}.</p>
  </form>
</section>
</main>
{FOOT("")}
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
(D / "homes").mkdir(exist_ok=True)
for l in LISTINGS: (D / "homes" / f'{l["slug"]}.html').write_text(detail(l))
json.dump([dict(slug=l["slug"], n=l["n"], u=l["u"], hood=l["hood"], status=l["status"], price=l["price"], beds=l["beds"], baths=l["baths"], sqft=l["sqft"]) for l in LISTINGS], open(D / "media/listings.json", "w"))
print("built", len(reviews), "reviews,", len(LISTINGS), "homes")
