#!/usr/bin/env python3
"""Sonya Realty (site-73), luxury edition. Builds index.html and estates/*.html from verified public data
(RealtyHop, HAR.com, Crexi). Map plates rendered from OpenStreetMap data. Run: python3 build.py"""
import json, html
from pathlib import Path
from urllib.parse import quote_plus
D = Path(__file__).parent
E = html.escape
BASE = "https://marc129.github.io/vsh-demo-sites/site-73-sonya-realty/"
PHONE, TEL, EMAIL = "(972) 948-9200", "+19729489200", "Sonya@SonyaRealty.com"
ADDR = "1306 Wall St, Dallas, TX 75216"
HOURS = "Monday to Friday, 9 AM to 6 PM"
RH, HAR, CREXI = "https://www.realtyhop.com/profile/sonya-rafie-tx", "https://www.har.com/sonya-rafie/agent_ntreis-0330549", "https://www.crexi.com/profile/sonya-rafie-sonyaraf"
OSM = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors<span class="vh"> (opens in a new tab)</span></a>'
ext = lambda u, t: f'<a href="{u}" target="_blank" rel="noopener">{t}<span class="vh"> (opens in a new tab)</span></a>'
COUNTY = {"Dallas": "Dallas County", "Mesquite": "Dallas County", "Celina": "Collin County", "Gunter": "Grayson County", "Howe": "Grayson County",
          "Sherman": "Grayson County", "Southmayd": "Grayson County", "Whitesboro": "Grayson County", "Bells": "Grayson County", "Collinsville": "Grayson County"}
AV = "Price and availability can change. Please confirm the current status with Sonya."
L = [
 dict(slug="celina-dallas-north-tollway", name="Dallas North Tollway", city="Celina", zip="75009", kind="land", kindl="Land",
      status="Exclusive listing", price="$12,500,000", spec=[("9.26", "Acres"), ("Land", "Type"), ("Dallas North Tollway", "Road")], plat="celina", town=True, src=[("RealtyHop", RH), ("HAR.com", HAR)]),
 dict(slug="sherman-preston-road", name="Preston Road", city="Sherman", zip="75092", kind="land", kindl="Land",
      status="Exclusive listing", price="$18,900,000", spec=[("151", "Acres"), ("Land", "Type"), ("Preston Road", "Road")], plat="sherman", town=True, src=[("RealtyHop", RH)]),
 dict(slug="gunter-fm-121", name="FM 121", city="Gunter", zip="76271", kind="land", kindl="Land",
      status="Exclusive listing", price="$11,999,000", spec=[("123", "Acres"), ("Land", "Type"), ("FM 121", "Road")], plat="gunter", town=True, src=[("RealtyHop", RH)]),
 dict(slug="dallas-820-n-zang-blvd", name="820 N Zang Blvd", city="Dallas", zip="75208", kind="commercial", kindl="Commercial land",
      status="Exclusive listing", price="$1,695,000", spec=[("0.32", "Acres"), ("Land", "Type"), ("North Zang Boulevard", "Road")], plat="zang", town=False, src=[("RealtyHop", RH), ("HAR.com", HAR)]),
 dict(slug="dallas-820-n-zang-blvd-suite-120", name="820 N Zang Blvd, Suite 120", city="Dallas", zip="75208", kind="commercial", kindl="For lease",
      status="For lease", price="$3,570 per month", spec=[("Suite 120", "Unit"), ("Lease", "Type"), ("North Zang Boulevard", "Road")], plat="zang", town=False, src=[("RealtyHop", RH)]),
 dict(slug="mesquite-3525-susan-drive", name="3525 Susan Drive", city="Mesquite", zip="75150", kind="residential", kindl="Residential",
      status="Exclusive listing", price="$310,000", spec=[("3", "Bedrooms"), ("1", "Bath"), ("1,051", "Sq ft")], plat="susan", town=False, src=[("RealtyHop", RH), ("HAR.com", HAR)]),
 dict(slug="howe-877-melton-road", name="877 Melton Road", city="Howe", zip="75459", kind="sold", kindl="Land",
      status="Sold", price="$3,588,000", spec=[("Seller", "Represented"), ("Land", "Type"), ("Melton Road", "Road")], plat="melton", town=True, src=[("RealtyHop", RH)]),
]
SOLD = [("22300 State Hwy 56", "Southmayd", "$3,000,000", "southmayd", "Seller represented"), ("5277 County Road 52", "Celina", "$3,000,000", "celina", "Seller represented"),
        ("19 Acres, Hwy 82", "Bells", "$775,000", "bells", "Seller represented"), ("24533 State Highway 56", "Whitesboro", "$725,000", "whitesboro", "Seller represented"),
        ("10.5 Acres, O'Hanlon Road", "Whitesboro", "$420,000", "whitesboro", "Seller represented"), ("13.846 Acres, Winn Road", "Collinsville", "$405,000", "collinsville", "Buyer represented")]
MARKETS = [("Dallas", "Dallas County", "City lots and commercial sites, from North Zang Boulevard to the office on Wall Street.", "mk-dallas", "#dallas"),
           ("Celina", "Collin County", "Acreage on the Dallas North Tollway as the corridor grows north.", "mk-celina", ""),
           ("Sherman", "Grayson County", "Large tracts along Preston Road in the county seat.", "mk-sherman", ""),
           ("Gunter and Howe", "Grayson County", "Ranch scale land on FM 121 and near US 75.", "mk-gunter", ""),
           ("Whitesboro and Southmayd", "Grayson County", "Closed land sales along State Highway 56.", "mk-whitesboro", ""),
           ("Mesquite", "Dallas County", "Single family homes east of Dallas.", "mk-mesquite", "")]
QUOTE = ("Sonya delivered exceptional results with expert guidance. We couldn\u2019t have asked for a better partner!", "Park Dental")

def head(title, desc, pre, path):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<link rel="canonical" href="{BASE}{path}"><meta name="theme-color" content="#0e0d0c">
<meta property="og:type" content="website"><meta property="og:site_name" content="Sonya Realty">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{BASE}{path}">
<meta property="og:image" content="{BASE}media/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Sonya Realty sign in front of a Texas home">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{E(title)}"><meta name="twitter:description" content="{E(desc)}"><meta name="twitter:image" content="{BASE}media/img/og.jpg">
<link rel="icon" href="{pre}media/favicon.svg" type="image/svg+xml"><link rel="icon" href="{pre}media/favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="{pre}media/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Instrument+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="{pre}css/luxe.css">
</head>'''

MARK = '<span class="mark"><span class="mark-n">Sonya Rafie</span><span class="mark-s">Sonya Realty</span></span>'
SIDE = [("Properties", "properties"), ("Recent Sales", "sales"), ("Markets", "markets"), ("Meet Sonya", "about"), ("Client Praise", "praise"), ("Private Consultation", "consult")]
def topbar(pre, solid):
    l = [("Properties", "properties"), ("Markets", "markets")]; r = [("About", "about"), ("Contact", "consult")]
    li = lambda xs: "".join(f'<li><a href="{pre}index.html#{i}">{t}</a></li>' for t, i in xs)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="bar{' bar-solid' if solid else ''}" id="bar">
<div class="bar-in">
<a class="bar-call" href="tel:{TEL}" aria-label="Call {PHONE}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6.6 3.5h3l1.4 4.2-2 1.4a12 12 0 0 0 5.9 5.9l1.4-2 4.2 1.4v3a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></a>
<nav class="bar-nav bar-l" aria-label="Primary"><ul>{li(l)}</ul></nav>
<a class="bar-mark" href="{pre}index.html" aria-label="Sonya Realty, home">{MARK}</a>
<div class="bar-rt"><nav class="bar-nav bar-r" aria-label="Secondary"><ul>{li(r)}</ul></nav>
<a class="bar-tel" href="tel:{TEL}"><span class="vh">Call </span>{PHONE}</a>
<button class="bar-menu" type="button" aria-expanded="false" aria-controls="side" aria-label="Open menu"><span class="bar-lines" aria-hidden="true"><i></i><i></i></span></button></div>
</div></header>
<div class="side" id="side" hidden><div class="side-shade" data-close></div>
<aside class="side-panel" aria-label="Menu"><button class="side-x" type="button" data-close aria-label="Close menu"><span aria-hidden="true"></span></button>
<p class="micro">Sonya Realty</p><ul class="side-list">{li(SIDE)}</ul>
<div class="side-foot"><p class="micro">Office</p><p>{ADDR}<br>{HOURS}</p><p><a href="tel:{TEL}">{PHONE}</a><br><a href="mailto:{EMAIL}">{EMAIL}</a></p></div></aside></div>'''

def assistant(pre):
    return f'''<div class="ai" id="ai" data-pre="{pre}">
<div class="ai-tease" id="ai-tease" role="dialog" aria-labelledby="ai-tq" hidden><button class="ai-tx" id="ai-tx" type="button" aria-label="Dismiss"><span aria-hidden="true"></span></button><p class="micro">Sonya Realty concierge</p><p class="ai-tq" id="ai-tq"></p><div class="ai-tc" id="ai-tc"></div></div>
<button class="ai-l" id="ai-l" type="button" aria-expanded="false" aria-controls="ai-p" aria-label="Open the Sonya Realty concierge"><span class="ai-halo" aria-hidden="true"></span><svg class="ai-em" viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><path d="M24 3 45 24 24 45 3 24Z" fill="none" stroke="#c9a976" stroke-width="1"/><path d="M24 11 37 24 24 37 11 24Z" fill="none" stroke="#c9a976" stroke-width=".8" opacity=".7"/><path d="M24 3V45M3 24H45" stroke="#c9a976" stroke-width=".6" opacity=".55"/><path d="M24 17 27 24 24 31 21 24Z" fill="#c9a976"/></svg><span class="ai-lb" aria-hidden="true">Ask Sonya Realty</span></button>
<section class="ai-p" id="ai-p" role="dialog" aria-modal="false" aria-labelledby="ai-h" hidden>
<header class="ai-hd"><div><p class="micro">Sonya Realty assistant</p><h2 id="ai-h" class="ai-t">How may we help?</h2></div><button class="ai-back" id="ai-back" type="button">Return to page</button><button class="ai-x" id="ai-x" type="button" aria-label="Close assistant"><span aria-hidden="true"></span></button></header>
<div class="ai-en" id="ai-en" hidden><p class="micro">One moment before you go</p><p class="ai-enh">Before you go, can Sonya Realty help you find the right property?</p><p class="ai-ens">Ask anything about land, commercial or residential property in Dallas and North Texas. Sonya's concierge answers right here.</p></div>
<div class="ai-log" id="ai-log" role="log" tabindex="0" aria-label="Conversation" aria-live="polite" aria-relevant="additions"></div>
<div class="ai-q" id="ai-q"></div>
<form class="ai-f" id="ai-f" autocomplete="on"><label class="vh" for="ai-in">Your message</label><input id="ai-in" name="q" type="text" placeholder="Ask about a property, selling land, or a consultation"><button type="submit" class="ai-s">Send</button></form>
<p class="ai-n">Answers come only from Sonya Realty's published listings and office details. For anything else, Sonya will reply personally.</p>
</section></div>'''

def footer(pre):
    return f'''<footer class="foot"><div class="shell">
<a class="foot-mark" href="{pre}index.html" aria-label="Sonya Realty, home">{MARK}</a>
<div class="foot-cols">
<div><p class="micro">Office</p><p>{ADDR}</p><p>{HOURS}</p></div>
<div><p class="micro">Direct</p><p><a href="tel:{TEL}">{PHONE}</a></p><p><a href="mailto:{EMAIL}">{EMAIL}</a></p></div>
<div><p class="micro">Broker</p><p>Sonya Rafie, Sonya Realty, LLC</p><p>Texas license 0330549</p></div>
<div><p class="micro">Navigate</p><p><a href="{pre}index.html#properties">Properties</a></p><p><a href="{pre}index.html#markets">Markets</a></p><p><a href="{pre}index.html#about">About</a></p></div>
</div>
<p class="foot-legal">Equal Housing Opportunity. Texas law requires brokers to provide the Information About Brokerage Services notice and the Consumer Protection Notice; copies are available from the office. Listing and sale details come from public sources (RealtyHop, HAR.com) and are deemed reliable but not guaranteed. Map plates use data from {OSM}. Film and photography are for atmosphere and do not show a specific property.</p>
<p class="foot-pw"><a href="https://studio.vshmedia.com">Powered by VSH Media Studio.</a></p>
</div></footer>
{assistant(pre)}
<script src="{pre}js/luxe.js" defer></script>
<script src="{pre}js/sr-facts.js" defer></script>
<script src="{pre}js/assistant.js" defer></script>'''

def card(p, pre=""):
    sp = "".join(f'<span><b>{E(a)}</b> {E(b)}</span>' for a, b in p["spec"])
    return f'''<li class="pc" data-k="{p["kind"]}"><a href="{pre}estates/{p["slug"]}.html" class="pc-a">
<span class="pc-img"><img src="{pre}media/plat/{p["plat"]}-sm.webp" alt="Map plate of {E(p["city"])}, Texas{" around the property" if not p["town"] else ""}" width="800" height="500" loading="lazy"><span class="pc-st">{E(p["status"])}</span></span>
<span class="pc-b"><span class="pc-p">{E(p["price"])}</span><span class="pc-n">{E(p["name"])}</span><span class="pc-c">{E(p["city"])}, Texas {E(p["zip"])}</span><span class="pc-s">{sp}</span></span></a></li>'''

def sold_card(s):
    a, c, pr, plat, rep = s
    return f'''<li class="pc" data-k="sold"><div class="pc-a">
<span class="pc-img"><img src="media/plat/{plat}-sm.webp" alt="Map plate of {E(c)}, Texas" width="800" height="500" loading="lazy"><span class="pc-st">Sold</span></span>
<span class="pc-b"><span class="pc-p">{E(pr)}</span><span class="pc-n">{E(a)}</span><span class="pc-c">{E(c)}, Texas</span><span class="pc-s"><span>{E(rep)}</span></span></span></div></li>'''

TESTIMONIALS = [("Sonya Realty exceeded our expectations with their expertise and service. An outstanding partner in real estate!", "Client of Sonya Realty", "Shared on the Sonya Realty site"),
                (QUOTE[0], QUOTE[1], "Client of Sonya Realty"),
                ("She turned a complex process into a smooth experience. Her dedication and knowledge made all the difference.", "Client of Sonya Realty", "Shared on the Sonya Realty site")]
def index():
    praise_slides = "".join(f'''<figure class="praise-s" role="group" aria-roledescription="slide" aria-label="Testimonial {i + 1} of {len(TESTIMONIALS)}"><span class="praise-m" aria-hidden="true">&ldquo;</span><blockquote><p>{E(q)}</p></blockquote><figcaption><span class="praise-rule" aria-hidden="true"></span><span class="praise-who">{E(who)}</span><span class="praise-rel">{E(rel)}</span></figcaption></figure>''' for i, (q, who, rel) in enumerate(TESTIMONIALS))
    n = len(TESTIMONIALS)
    praise_ctl = (f'<div class="praise-nav"><button type="button" class="praise-b" data-d="-1" aria-label="Previous testimonial"><span aria-hidden="true">&larr;</span></button><span class="praise-c"><span id="praise-i">01</span> / {n:02d}</span><button type="button" class="praise-b" data-d="1" aria-label="Next testimonial"><span aria-hidden="true">&rarr;</span></button></div>' if n > 1 else "")
    active = "\n".join(card(p) for p in L if p["kind"] != "sold")
    sold = card([p for p in L if p["kind"] == "sold"][0]) + "\n".join(sold_card(s) for s in SOLD)
    flt = "".join(f'<button type="button" class="fl" data-f="{k}" aria-pressed="{"true" if k == "all" else "false"}">{t}</button>' for k, t in [("all", "All"), ("land", "Land"), ("commercial", "Commercial"), ("residential", "Residential")])
    mk = "".join(f'''<li class="mk"><img src="media/img/{img}.webp" alt="" width="1152" height="864" loading="lazy"><div class="mk-t"><p class="micro">{E(cty)}</p><h3 class="mk-h">{E(n)}</h3><p>{E(t)}</p></div></li>''' for n, cty, t, img, _ in MARKETS)
    ld = {"@context": "https://schema.org", "@type": "RealEstateAgent", "name": "Sonya Realty", "url": BASE, "image": BASE + "media/img/og.jpg", "founder": {"@type": "Person", "name": "Sonya Rafie"},
          "telephone": "+1-972-948-9200", "email": EMAIL, "openingHours": "Mo-Fr 09:00-18:00",
          "address": {"@type": "PostalAddress", "streetAddress": "1306 Wall St", "addressLocality": "Dallas", "addressRegion": "TX", "postalCode": "75216", "addressCountry": "US"},
          "areaServed": ["Dallas County", "Collin County", "Grayson County"], "sameAs": [RH, HAR, CREXI]}
    return head("Sonya Rafie | Sonya Realty | Dallas and North Texas Land, Commercial and Residential Real Estate",
                "Sonya Rafie, founder and broker of Sonya Realty in Dallas. Forty years in land, commercial and residential real estate across Dallas and North Texas.", "", "") + f'''
<body class="pg-home">
<script type="application/ld+json">{json.dumps(ld)}</script>
{topbar("", False)}
<main id="main">
<section class="cine" aria-labelledby="cine-h">
<video class="cine-v" id="cinev" autoplay muted loop playsinline preload="auto" poster="media/hero-poster.jpg" aria-hidden="true" tabindex="-1" data-pd="media/hero-poster.jpg" data-d="media/hero-1080.mp4" data-m="media/hero-mobile.mp4" data-pm="media/hero-poster-m.jpg"></video>
<script>(function(){{var v=document.getElementById("cinev"),m=matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)").matches,s=document.createElement("source");if(m)v.poster=v.getAttribute("data-pm");s.src=v.getAttribute(m?"data-m":"data-d");s.type="video/mp4";v.appendChild(s);v.muted=true;}})();</script>
<div class="cine-veil"></div>
<div class="cine-c">
<div class="cine-tx" id="cinetx">
<p class="micro micro-lt">Sonya Realty &middot; Dallas and North Texas</p>
<h1 id="cine-h" class="cine-h">Sonya Rafie</h1>
<p class="cine-s">Land, commercial and residential real estate, one piece of land at a time.</p>
</div>
<div class="cine-a"><a class="b b-lt" href="#properties">Explore properties</a><a class="b b-ghost" href="#consult">Private consultation</a></div>
</div>
<button class="cine-pp" type="button" id="cinepp" aria-pressed="false"><span class="pp-i" aria-hidden="true"></span><span class="pp-l">Pause</span></button>
<a class="cine-down" href="#intro"><span class="vh">Scroll to introduction</span><i aria-hidden="true"></i></a>
</section>

<section class="intro" id="intro" aria-label="Introduction"><div class="shell intro-in">
<p class="micro">Founder and broker</p>
<p class="intro-q">Forty years of guiding investors, developers, business owners and families through Texas real estate, from a first home to hundreds of acres.</p>
<span class="rule" aria-hidden="true"></span>
<p class="intro-s">Sonya Realty, LLC &middot; Texas license 0330549</p>
</div></section>

<section class="props" id="properties" aria-labelledby="props-h"><span id="sales" class="anchor" aria-hidden="true"></span><div class="shell">
<div class="props-top"><div><p class="micro">The portfolio</p><h2 id="props-h" class="h-xl">Exclusive listings</h2></div>
<div class="props-ctl"><div class="seg" role="group" aria-label="Show">
<button type="button" class="seg-b" data-v="active" aria-pressed="true">Exclusive listings</button><button type="button" class="seg-b" data-v="sold" aria-pressed="false">Recent sales</button></div>
<div class="fls" role="group" aria-label="Filter by type">{flt}</div></div></div>
<ul class="pgrid" id="pg-active">{active}</ul>
<ul class="pgrid" id="pg-sold" hidden>{sold}</ul>
<p class="fine" id="pg-note">Listings as shown on {ext(RH, "RealtyHop")} and {ext(HAR, "HAR.com")}. {AV} Map plates show the property area; tracts without a street address show the town.</p>
</div></section>

<section class="nums" aria-label="By the numbers"><div class="shell nums-in">
<div class="num"><span class="num-v">40</span><span class="num-l">Years in real estate</span></div>
<div class="num"><span class="num-v">$50M+</span><span class="num-l">Total value of sales</span></div>
<div class="num"><span class="num-v num-w">DFW</span><span class="num-l">Dallas and North Texas</span></div>
</div></section>

<section class="meet" id="about" aria-labelledby="meet-h">
<div class="meet-img"><picture><source srcset="media/img/sonya-editorial.webp" type="image/webp"><img src="media/img/sonya-editorial.jpg" alt="Sonya Rafie, founder and broker of Sonya Realty" width="864" height="1152" loading="lazy"></picture></div>
<div class="meet-t"><p class="micro">Meet the broker</p><h2 id="meet-h" class="h-xl">Sonya Rafie</h2>
<p class="meet-role">Founder and Broker, Sonya Realty</p>
<p class="meet-lede">Her journey began with her father, Mostafa Rafie.</p>
<p>After the family came to America following the political instability in Iran, Sonya grew up watching her father invest in property and turn raw land into thriving opportunities. It sparked her passion for real estate and taught her the value of vision, hard work and integrity.</p>
<p>Today Sonya Realty, which she founded in Dallas, carries those principles into every transaction: residential homes, investment land, and commercial property including industrial, retail and mixed use. She is a proud mother of three and passes the same values to the next generation.</p>
<blockquote class="meet-q"><p>&ldquo;Build your future, one piece of land at a time.&rdquo;</p></blockquote>
<dl class="meet-dl"><div><dt>License</dt><dd>Texas 0330549</dd></div><div><dt>Firm</dt><dd>Sonya Realty, LLC</dd></div><div><dt>Office</dt><dd>1306 Wall St, Dallas</dd></div></dl></div>
</section>

<section class="mkts" id="markets" aria-labelledby="mk-h"><div class="shell">
<div class="mkts-top"><p class="micro micro-lt">Where Sonya works</p><h2 id="mk-h" class="h-xl h-lt">North Texas markets</h2>
<p class="mkts-s">From Dallas city lots north along the Tollway, Preston Road and US 75 into Grayson County.</p></div>
<ul class="mgrid">{mk}</ul>
<p class="fine fine-lt">Markets drawn from listings and sales shown on {ext(RH, "RealtyHop")}, {ext(HAR, "HAR.com")} and {ext(CREXI, "Crexi")}. Photography is atmospheric.</p>
</div></section>

<section class="praise" id="praise" aria-labelledby="praise-h"><div class="shell">
<div class="praise-fr">
<div class="praise-top"><p class="micro" id="praise-h">Client praise</p>{praise_ctl}</div>
<div class="praise-track" id="praise-track" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Client testimonials, scroll sideways">{praise_slides}</div>
</div></div></section>

<section class="consult" id="consult" aria-labelledby="co-h"><div class="shell consult-in">
<div class="co-l"><p class="micro micro-lt">Private consultation</p><h2 id="co-h" class="h-xl h-lt">Begin a conversation</h2>
<p class="co-s">Whether you are acquiring land, positioning a commercial property or selling a home, Sonya will respond personally.</p>
<dl class="co-dl"><div><dt>Direct</dt><dd><a href="tel:{TEL}">{PHONE}</a></dd></div><div><dt>Email</dt><dd><a href="mailto:{EMAIL}">{EMAIL}</a></dd></div><div><dt>Office</dt><dd>{ADDR}</dd></div><div><dt>Hours</dt><dd>{HOURS}</dd></div></dl></div>
<form class="xf" id="xf" novalidate aria-describedby="xf-n">
<div class="xf-r"><div class="xf-f"><input id="x-first" name="first" required autocomplete="given-name" placeholder=" " aria-describedby="x-first-e"><label for="x-first">First name</label><p class="xf-e" id="x-first-e" hidden>Please enter your first name.</p></div>
<div class="xf-f"><input id="x-last" name="last" autocomplete="family-name" placeholder=" "><label for="x-last">Last name</label></div></div>
<div class="xf-r"><div class="xf-f"><input id="x-email" name="email" type="email" required autocomplete="email" placeholder=" " aria-describedby="x-email-e"><label for="x-email">Email</label><p class="xf-e" id="x-email-e" hidden>Please enter a valid email address.</p></div>
<div class="xf-f"><input id="x-phone" name="phone" type="tel" autocomplete="tel" placeholder=" "><label for="x-phone">Phone</label></div></div>
<div class="xf-f xf-sel"><select id="x-int" name="interest"><option>Acquiring land</option><option>Selling land</option><option>Commercial property</option><option>Leasing</option><option>Buying a home</option><option>Selling a home</option></select><label for="x-int">Interest</label></div>
<div class="xf-f"><textarea id="x-msg" name="msg" rows="3" placeholder=" "></textarea><label for="x-msg">Message</label></div>
<div class="xf-go"><button class="b b-gold" type="submit">Request consultation</button><p class="fine fine-lt" id="xf-n">Opens your email with the request addressed to {EMAIL}. Nothing is sent until you press send.</p></div>
<p class="xf-ok" id="xf-ok" role="status" tabindex="-1" hidden>Thank you. Your request is ready in your email app. If it did not open, <a id="xf-mail" href="mailto:{EMAIL}">write to Sonya directly</a> or call {PHONE}.</p>
</form></div></section>
</main>
{footer("")}
</body></html>'''

def detail(p):
    pre = "../"
    q = f'{p["city"]}, Texas' if p["town"] else f'{p["name"]}, {p["city"]}, TX {p["zip"]}'
    rows = [(b, a) for a, b in p["spec"]] + [("City", f'{p["city"]}, Texas {p["zip"]}'), ("County", COUNTY[p["city"]]), ("Status", p["status"]), ("Price", p["price"]),
            ("Representation", "Sonya represented the seller" if p["kind"] == "sold" else "Listed by Sonya Rafie")]
    dl = "".join(f'<div><dt>{E(a)}</dt><dd>{E(b)}</dd></div>' for a, b in rows)
    more = "\n".join(card(o, pre) for o in L if o is not p and o["kind"] != "sold")[:]
    lead = p["spec"][0]
    return head(f'{p["name"]}, {p["city"]} | Sonya Realty', f'{p["name"]}, {p["city"]}, Texas. {p["status"]}, {p["price"]}. Sonya Rafie, Sonya Realty.', pre, f'estates/{p["slug"]}.html') + f'''
<body class="pg-estate">
{topbar(pre, True)}
<main id="main">
<section class="es-hero"><img src="{pre}media/plat/{p["plat"]}.webp" alt="Map plate of {E(p["city"])}, Texas" width="1600" height="1000"><div class="es-veil"></div>
<div class="shell es-c"><nav class="crumb" aria-label="Breadcrumb"><ol><li><a href="{pre}index.html">Home</a></li><li><a href="{pre}index.html#properties">Properties</a></li><li aria-current="page">{E(p["name"])}</li></ol></nav>
<p class="micro micro-lt">{E(p["status"])} &middot; {E(p["kindl"])}</p><h1 class="es-h">{E(p["name"])}</h1><p class="es-l">{E(p["city"])}, Texas {E(p["zip"])}</p>
<div class="es-k"><div><span class="es-kv">{E(p["price"])}</span><span class="es-kl">{"Sold price" if p["kind"] == "sold" else ("Monthly rent" if "month" in p["price"] else "Offered at")}</span></div><div><span class="es-kv">{E(lead[0])}</span><span class="es-kl">{E(lead[1])}</span></div></div></div></section>
<section class="es-body"><div class="shell es-grid">
<div><p class="micro">Property details</p><h2 class="h-l">The particulars</h2><dl class="es-dl">{dl}</dl>
<p class="fine">Source: {" and ".join(ext(u, n) for n, u in p["src"])}. {AV if p["kind"] != "sold" else ""}</p></div>
<aside class="es-side"><div class="es-map"><iframe title="Map of {E(q)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q={E(quote_plus(q))}&amp;output=embed"></iframe></div>
<p class="fine">{"This tract has no single street address, so the map shows the town. Ask Sonya for the exact location." if p["town"] else "Map location from the listing address."}</p>
<div class="es-cta"><p class="micro">Inquire</p><p class="es-cta-t">Request details or a private showing.</p><a class="b b-dk" href="{pre}index.html?re={p["slug"]}#consult">Request information</a><a class="es-tel" href="tel:{TEL}">{PHONE}</a></div></aside>
</div></section>
<section class="es-more"><div class="shell"><p class="micro">The portfolio</p><h2 class="h-l">More exclusive listings</h2><ul class="pgrid">{more}</ul></div></section>
</main>
{footer(pre)}
</body></html>'''

(D / "index.html").write_text(index())
(D / "estates").mkdir(exist_ok=True)
for p in L: (D / "estates" / f'{p["slug"]}.html').write_text(detail(p))
(D / "js" / "estates.json").write_text(json.dumps({p["slug"]: f'{p["name"]}, {p["city"]}' for p in L}))
print("built", len(L))

FACTS = {"listings": [{"slug": p["slug"], "name": p["name"], "city": p["city"], "zip": p["zip"], "kind": p["kind"], "type": p["kindl"], "status": p["status"], "price": p["price"],
          "sum": ", ".join(f"{a} {b.lower()}" for a, b in p["spec"] if a[0].isdigit())} for p in L],
         "sold": [{"name": a, "city": b, "price": c, "role": e} for a, b, c, _, e in SOLD],
         "markets": [m[0] for m in MARKETS]}
(D / "js" / "sr-facts.js").write_text("window.SR_FACTS=" + json.dumps(FACTS) + ";")
