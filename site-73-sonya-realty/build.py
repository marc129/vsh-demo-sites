#!/usr/bin/env python3
"""Sonya Realty (site-73). Generates index.html and properties/*.html from verified public data.
Sources: sonyarealty.com, RealtyHop, HAR.com, Crexi. Run: python3 build.py"""
import json, html
from urllib.parse import quote_plus
from pathlib import Path
D = Path(__file__).parent
E = html.escape
BASE = "https://marc129.github.io/vsh-demo-sites/site-73-sonya-realty/"
PHONE, TEL, EMAIL = "(972) 948-9200", "+19729489200", "Sonya@SonyaRealty.com"
OFFICE1, OFFICE2 = "1306 Wall St", "Dallas, TX 75216"
HOURS = "Monday to Friday, 9 AM to 6 PM"
SITE, RH, HAR, CREXI = "https://sonyarealty.com/", "https://www.realtyhop.com/profile/sonya-rafie-tx", "https://www.har.com/sonya-rafie/agent_ntreis-0330549", "https://www.crexi.com/profile/sonya-rafie-sonyaraf"
ext = lambda u, t: f'<a href="{u}" target="_blank" rel="noopener">{t}<span class="sr-only"> (opens in a new tab)</span></a>'

# City positions for the territory map (lon, lat of each town centre)
TOWNS = {"Dallas": (-96.797, 32.777), "Mesquite": (-96.599, 32.767), "Celina": (-96.784, 33.325),
         "McKinney": (-96.640, 33.197), "Gunter": (-96.747, 33.448), "Howe": (-96.612, 33.509), "Sherman": (-96.609, 33.636),
         "Southmayd": (-96.692, 33.624), "Whitesboro": (-96.906, 33.657), "Bells": (-96.411, 33.610), "Collinsville": (-96.911, 33.560)}
COUNTY = {"Dallas": "Dallas County", "Mesquite": "Dallas County", "Celina": "Collin County", "Gunter": "Grayson County", "Howe": "Grayson County",
          "Sherman": "Grayson County", "Southmayd": "Grayson County", "Whitesboro": "Grayson County", "Bells": "Grayson County", "Collinsville": "Grayson County"}
AV = "Price and availability can change. Ask Sonya for the current status."
P = [
 dict(slug="celina-dallas-north-tollway-9-26-acres", title="9.26 acres on the Dallas North Tollway", addr="Dallas North Tollway", city="Celina", zip="75009",
      cat="land", status="For sale", price="$12,500,000", size="9.26", unit="acres", road="Dallas North Tollway", type="Land", role="Listed by Sonya Rafie",
      src=[("RealtyHop", RH), ("HAR.com", HAR)]),
 dict(slug="sherman-preston-road-151-acres", title="151 acres on Preston Road", addr="Preston Road", city="Sherman", zip="75092",
      cat="land", status="For sale", price="$18,900,000", size="151", unit="acres", road="Preston Road", type="Land", role="Listed by Sonya Rafie",
      src=[("RealtyHop", RH)]),
 dict(slug="gunter-fm-121-123-acres", title="123 acres on FM 121", addr="FM 121", city="Gunter", zip="76271",
      cat="land", status="For sale", price="$11,999,000", size="123", unit="acres", road="FM 121", type="Land", role="Listed by Sonya Rafie",
      src=[("RealtyHop", RH)]),
 dict(slug="dallas-820-n-zang-blvd", title="820 N Zang Blvd", addr="820 N Zang Blvd", city="Dallas", zip="75208",
      cat="commercial", status="For sale", price="$1,695,000", size="0.32", unit="acres", road="North Zang Boulevard", type="Land, Dallas city lot", role="Listed by Sonya Rafie",
      src=[("RealtyHop", RH), ("HAR.com", HAR)]),
 dict(slug="dallas-820-n-zang-blvd-suite-120", title="820 N Zang Blvd, Suite 120", addr="820 N Zang Blvd #120", city="Dallas", zip="75208",
      cat="lease", status="For lease", price="$3,570 a month", size="", unit="", road="North Zang Boulevard", type="Lease space", role="Listed by Sonya Rafie",
      src=[("RealtyHop", RH)]),
 dict(slug="mesquite-3525-susan-drive", title="3525 Susan Drive", addr="3525 Susan Drive", city="Mesquite", zip="75150",
      cat="residential", status="For sale", price="$310,000", size="1,051", unit="sq ft", road="Susan Drive", type="Single family home, 3 bedrooms, 1 bath", role="Listed by Sonya Rafie",
      src=[("RealtyHop", RH), ("HAR.com", HAR)]),
 dict(slug="howe-877-melton-road", title="877 Melton Road", addr="877 Melton Road", city="Howe", zip="75459",
      cat="sold", status="Sold", price="$3,588,000", size="", unit="", road="Melton Road", type="Land", role="Sonya represented the seller",
      src=[("RealtyHop", RH)]),
]
CLOSED = [("877 Melton Road", "Howe", "$3,588,000", "howe-877-melton-road"), ("22300 State Hwy 56", "Southmayd", "$3,000,000", ""),
          ("5277 County Road 52", "Celina", "$3,000,000", ""), ("19 acres, Hwy 82", "Bells", "$775,000", ""),
          ("24533 State Highway 56", "Whitesboro", "$725,000", ""), ("10.5 acres, O'Hanlon Road", "Whitesboro", "$420,000", ""),
          ("13.846 acres, Winn Road (buyer side)", "Collinsville", "$405,000", ""), ("5609 SMU Blvd #301", "Dallas", "$334,000", "")]
QUOTE = ("Sonya delivered exceptional results with expert guidance. We couldn\u2019t have asked for a better partner!", "Park Dental")

def head(title, desc, pre, path, img="media/img/og.jpg"):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{BASE}{path}">
<meta name="theme-color" content="#f4efe6">
<meta property="og:type" content="website"><meta property="og:site_name" content="Sonya Realty">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{BASE}{path}"><meta property="og:image" content="{BASE}{img}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Sonya Realty yard sign in front of a Texas home">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{E(title)}"><meta name="twitter:description" content="{E(desc)}"><meta name="twitter:image" content="{BASE}{img}">
<link rel="icon" href="{pre}media/favicon.svg" type="image/svg+xml"><link rel="icon" href="{pre}media/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{pre}media/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400&family=Instrument+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="{pre}assets/site.css">
</head>'''

WORD = '<span class="wm"><span class="wm-a">Sonya</span><span class="wm-b">Realty</span></span>'
def header(pre, solid=False):
    links = [("Register", "register"), ("Practice", "practice"), ("Sonya", "legacy"), ("Territory", "territory"), ("Contact", "contact")]
    nav = "".join(f'<li><a href="{pre}index.html#{i}">{t}</a></li>' for t, i in links)
    return f'''<a class="skip" href="#main">Skip to content</a>
<div class="util"><div class="wrap util-in"><span>Sonya Realty, LLC</span><span class="util-mid">Texas license #0330549</span><a href="tel:{TEL}">{PHONE}</a></div></div>
<header class="hd{' is-solid' if solid else ''}" data-hd><div class="wrap hd-in">
<a class="brand" href="{pre}index.html" aria-label="Sonya Realty home">{WORD}</a>
<nav class="nav" aria-label="Main"><ul id="navlist">{nav}</ul></nav>
<a class="hd-call" href="tel:{TEL}">Call Sonya</a>
<button class="burger" type="button" aria-expanded="false" aria-controls="drawer"><span class="burger-l">Menu</span><span class="burger-i" aria-hidden="true"><i></i><i></i></span></button>
</div>
<div class="drawer" id="drawer" hidden><div class="wrap"><ul>{nav}</ul><div class="drawer-foot"><a href="tel:{TEL}">{PHONE}</a><a href="mailto:{EMAIL}">{EMAIL}</a></div></div></div>
</header>'''

def footer(pre):
    return f'''<footer class="ft"><div class="wrap">
<div class="ft-top"><a class="brand ft-brand" href="{pre}index.html" aria-label="Sonya Realty home">{WORD}</a>
<p class="ft-line">Residential, commercial and investment land across Dallas and North Texas.</p></div>
<div class="ft-grid">
<div><h2 class="ft-h">Office</h2><p>{OFFICE1}<br>{OFFICE2}<br>{HOURS}</p></div>
<div><h2 class="ft-h">Reach Sonya</h2><p><a href="tel:{TEL}">{PHONE}</a><br><a href="mailto:{EMAIL}">{EMAIL}</a></p></div>
<div><h2 class="ft-h">Broker</h2><p>Sonya Rafie, founder<br>Sonya Realty, LLC<br>Texas license #0330549</p></div>
<div><h2 class="ft-h">Texas notices</h2><p>Texas law requires brokers to give the Information About Brokerage Services notice and the Consumer Protection Notice. Ask the office for copies.</p></div>
</div>
<p class="legal">Equal Housing Opportunity. Listing and sale details come from public sources (sonyarealty.com, RealtyHop, HAR.com) and are deemed reliable but not guaranteed. Film and photography are for atmosphere and do not show a specific listing.</p>
<p class="powered"><a href="https://studio.vshmedia.com">Powered by VSH Media Studio.</a></p>
</div></footer>
<script>window.SR_PRE="{pre}"</script>
<script src="{pre}assets/site.js" defer></script><script src="{pre}assets/concierge.js" defer></script>'''

W, H, LON0, LON1, LAT0, LAT1 = 520, 620, -97.08, -96.30, 32.66, 33.76
def xy(t):
    lon, lat = TOWNS[t]; return round((lon - LON0) / (LON1 - LON0) * W, 1), round((LAT1 - lat) / (LAT1 - LAT0) * H, 1)
def territory_svg():
    marks = []
    active = {p["city"] for p in P}
    closed = {c for _, c, _, _ in CLOSED}
    for t in TOWNS:
        x, y = xy(t); cls = "t-act" if t in active else ("t-cl" if t in closed else "t-ref")
        anchor = "end" if t in ("Whitesboro", "Collinsville", "Southmayd", "Celina") else "start"
        dx = -10 if anchor == "end" else 10
        marks.append(f'<g class="town {cls}" data-town="{E(t)}"><circle cx="{x}" cy="{y}" r="{6 if cls=="t-act" else 4}"/><text x="{x+dx}" y="{y+4}" text-anchor="{anchor}">{E(t)}</text></g>')
    us75 = " ".join(f"{(lon-LON0)/(LON1-LON0)*W:.1f},{(LAT1-lat)/(LAT1-LAT0)*H:.1f}" for lon, lat in [(-96.797, 32.777), (-96.770, 32.90), (-96.70, 33.02), (-96.640, 33.197), (-96.60, 33.33), (-96.612, 33.509), (-96.609, 33.636)])
    return f'''<svg class="terr" viewBox="0 0 {W} {H}" role="img" aria-labelledby="terr-t terr-d"><title id="terr-t">Map of the towns where Sonya lists and sells</title>
<desc id="terr-d">Schematic map from Dallas north to Grayson County. Filled dots mark towns with a current listing, outlined dots mark towns with a recent sale.</desc>
<polyline class="hwy" points="{us75}"/><text class="hwy-l" x="{(-96.66-LON0)/(LON1-LON0)*W:.0f}" y="{(LAT1-33.10)/(LAT1-LAT0)*H:.0f}">US 75</text>
<text class="cty" x="20" y="40">GRAYSON</text><text class="cty" x="20" y="{(LAT1-33.30)/(LAT1-LAT0)*H:.0f}">COLLIN</text><text class="cty" x="20" y="{(LAT1-32.86)/(LAT1-LAT0)*H:.0f}">DALLAS</text>
<line class="cl" x1="0" x2="{W}" y1="{(LAT1-33.405)/(LAT1-LAT0)*H:.0f}" y2="{(LAT1-33.405)/(LAT1-LAT0)*H:.0f}"/><line class="cl" x1="0" x2="{W}" y1="{(LAT1-32.99)/(LAT1-LAT0)*H:.0f}" y2="{(LAT1-32.99)/(LAT1-LAT0)*H:.0f}"/>
{"".join(marks)}</svg>'''

def srcs(p): return " and ".join(ext(u, n) for n, u in p["src"])
def row(p, pre=""):
    size = f'<span class="r-n">{E(p["size"])}</span><span class="r-u">{E(p["unit"])}</span>' if p["size"] else '<span class="r-n r-dash" aria-hidden="true">&middot;</span><span class="r-u">Size on request</span>'
    return f'''<li class="r" data-cat="{p["cat"]}" data-town="{E(p["city"])}"><a class="r-a" href="{pre}properties/{p["slug"]}.html">
<span class="r-size">{size}</span>
<span class="r-main"><span class="r-t">{E(p["title"])}</span><span class="r-loc">{E(p["city"])}, {E(COUNTY.get(p["city"],""))}</span></span>
<span class="r-road"><span class="r-k">Road</span>{E(p["road"])}</span>
<span class="r-st"><span class="r-k">Status</span>{E(p["status"])}</span>
<span class="r-p">{E(p["price"])}</span><span class="r-go" aria-hidden="true">&rarr;</span></a></li>'''

def index():
    rows = "\n".join(row(p) for p in P if p["cat"] != "sold")
    closed = "\n".join(f'<tr><th scope="row">{f"<a href={chr(34)}properties/{s}.html{chr(34)}>{E(a)}</a>" if s else E(a)}</th><td>{E(c)}</td><td>{E(pr)}</td></tr>' for a, c, pr, s in CLOSED)
    tabs = "".join(f'<button type="button" class="tab" data-f="{k}" aria-pressed="{"true" if k=="all" else "false"}">{t}</button>' for k, t in [("all", "All"), ("land", "Land"), ("commercial", "Commercial"), ("residential", "Residential"), ("lease", "Lease")])
    ld = {"@context": "https://schema.org", "@type": "RealEstateAgent", "name": "Sonya Realty", "url": BASE, "image": BASE + "media/img/og.jpg",
          "founder": {"@type": "Person", "name": "Sonya Rafie"}, "telephone": "+1-972-948-9200", "email": EMAIL,
          "address": {"@type": "PostalAddress", "streetAddress": OFFICE1, "addressLocality": "Dallas", "addressRegion": "TX", "postalCode": "75216", "addressCountry": "US"},
          "openingHours": "Mo-Fr 09:00-18:00", "areaServed": sorted({*COUNTY.values()}) + sorted(TOWNS), "sameAs": [SITE, RH, HAR, CREXI]}
    return head("Sonya Realty | Land, commercial and residential real estate in Dallas and North Texas",
                "Sonya Rafie, founder and broker of Sonya Realty in Dallas. Investment land, commercial property and homes across Dallas, Collin and Grayson County.", "", "") + f'''
<body class="home">
<script type="application/ld+json">{json.dumps(ld)}</script>
{header("")}
<main id="main">
<section class="hero" aria-labelledby="hero-h">
<div class="hero-media"><video class="hero-v" id="herov" autoplay muted loop playsinline preload="auto" poster="media/hero-poster.jpg" aria-hidden="true" tabindex="-1" data-d="media/hero-1080.mp4" data-m="media/hero-mobile.mp4" data-pm="media/hero-poster-m.jpg"></video><script>(function(){{var v=document.getElementById("herov"),m=matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)").matches,s=document.createElement("source");if(m)v.poster=v.getAttribute("data-pm");s.src=v.getAttribute(m?"data-m":"data-d");s.type="video/mp4";v.appendChild(s);v.muted=true;}})();</script><noscript><style>.vctl{{display:none}}</style></noscript><div class="hero-scrim"></div></div>
<div class="wrap hero-in">
<p class="kicker">Sonya Rafie &middot; Founder and broker</p>
<h1 id="hero-h" class="display">One piece of land<br>at a time.</h1>
<p class="hero-sub">Investment land, commercial property and homes across Dallas, Collin and Grayson County, from a broker with 40 years in Texas real estate.</p>
<div class="hero-cta"><a class="btn btn-solid" href="#register">See the land register</a><a class="btn btn-line" href="tel:{TEL}">Call {PHONE}</a></div>
</div>
<button class="vctl" type="button" id="vctl" aria-pressed="false"><span class="vctl-i" aria-hidden="true"></span><span class="vctl-l">Pause film</span></button>
</section>

<section class="record" aria-label="Track record"><div class="wrap rec-grid">
<div class="rec"><span class="rec-n" data-count="40">40</span><span class="rec-l">years in real estate</span></div>
<div class="rec"><span class="rec-n">Over $50M</span><span class="rec-l">total value of sales</span></div>
<div class="rec"><span class="rec-n" data-count="43">43</span><span class="rec-l">sales in the last five years</span></div>
<p class="rec-src">Years and sales value as stated on {ext(SITE, "sonyarealty.com")}. Recent sales count from {ext(HAR, "HAR.com")}.</p>
</div></section>

<section class="reg" id="register" aria-labelledby="reg-h"><div class="wrap">
<div class="sec-head"><p class="label">The register</p><h2 id="reg-h" class="h2">What Sonya has on the market now.</h2>
<p class="lead">Land first, because that is where most of her listings are. Select a row for the map, the road and the source.</p></div>
<div class="reg-grid">
<div class="reg-list"><div class="tabs" role="group" aria-label="Filter properties">{tabs}</div>
<ol class="rows" id="rows">{rows}</ol>
<p class="note" id="rows-empty" hidden>Nothing in this category right now. Ask Sonya what is coming up.</p>
<p class="note">As shown on {ext(RH, "RealtyHop")} and {ext(HAR, "HAR.com")}. {AV}</p></div>
<figure class="reg-map">{territory_svg()}<figcaption><span class="key key-a"></span>Current listing <span class="key key-c"></span>Recent sale</figcaption></figure>
</div></div></section>

<section class="practice" id="practice" aria-labelledby="pr-h"><div class="wrap">
<div class="sec-head"><p class="label">The practice</p><h2 id="pr-h" class="h2">Three kinds of ground.</h2></div>
<div class="pr-grid">
<article class="pr pr-land"><img src="media/img/investment.webp" alt="Tall grass on open land at sunset" width="1280" height="720" loading="lazy"><div class="pr-b"><h3 class="h3">Investment land</h3><p>Lots and acreage to develop or hold, with a clear view of market value and growth potential, and guidance through each step of the acquisition.</p></div></article>
<article class="pr"><img src="media/img/commercial.webp" alt="Steel lettering reading Commercial on a glass office building" width="1280" height="720" loading="lazy"><div class="pr-b"><h3 class="h3">Commercial property</h3><p>Industrial, retail, office and mixed use. Acquisitions, dispositions and leasing strategy for investors, developers and business owners.</p></div></article>
<article class="pr"><img src="media/img/residential.webp" alt="Stone and timber house with a landscaped front walk" width="1280" height="720" loading="lazy"><div class="pr-b"><h3 class="h3">Residential</h3><p>Starter homes to family houses. Sonya searches the market, negotiates on your behalf and stays with you through closing.</p></div></article>
</div>
<p class="note">Services as described on {ext(SITE + "our-services/", "sonyarealty.com")}.</p></div></section>

<section class="legacy" id="legacy" aria-labelledby="lg-h"><div class="wrap lg-grid">
<figure class="lg-photo"><picture><source srcset="media/img/sonya-rafie.webp" type="image/webp"><img src="media/img/sonya-rafie.jpg" alt="Portrait of Sonya Rafie" width="300" height="300" loading="lazy"></picture><figcaption>Sonya Rafie, founder of Sonya Realty</figcaption></figure>
<div class="lg-text"><p class="label">The legacy</p><h2 id="lg-h" class="h2">It started with her father and a piece of raw land.</h2>
<p>When Sonya's family came to America after the political instability in Iran, she grew up watching her father, Mostafa Rafie, invest in property and turn raw land into thriving opportunities. That is where her passion for real estate began.</p>
<p>The lessons were vision, hard work and integrity. Sonya now passes them to her three children, and they guide how Sonya Realty works with every client.</p>
<blockquote class="lg-q"><p>&ldquo;We&rsquo;re here to help you build your future, one piece of land at a time.&rdquo;</p><footer>Sonya Realty mission</footer></blockquote>
<p class="note">From {ext(SITE + "our-story/", "Sonya's Story on sonyarealty.com")}.</p></div>
</div></section>

<section class="closed" aria-labelledby="cl-h"><div class="wrap cl-grid">
<div><p class="label">Recently closed</p><h2 id="cl-h" class="h2">Sold, seller represented.</h2><p class="lead">A sample of closings from Sonya's public transaction history.</p></div>
<div class="cl-table"><table><caption class="sr-only">Recent sales</caption><thead><tr><th scope="col">Property</th><th scope="col">Town</th><th scope="col">Price</th></tr></thead><tbody>{closed}</tbody></table>
<p class="note">Transaction history as shown on {ext(RH, "RealtyHop")}. Sonya represented the seller unless noted.</p></div>
</div></section>

<section class="terr-s" id="territory" aria-labelledby="tr-h"><div class="wrap tr-grid">
<div><p class="label">Territory</p><h2 id="tr-h" class="h2">From Dallas city lots to Grayson County acreage.</h2></div>
<div class="tr-cols">
<div><h3 class="h4">Dallas County</h3><p>Dallas, Mesquite</p></div>
<div><h3 class="h4">Collin County</h3><p>Celina</p></div>
<div><h3 class="h4">Grayson County</h3><p>Sherman, Gunter, Howe, Whitesboro, Southmayd, Bells, Collinsville</p></div>
</div>
<p class="note tr-note">Based on listings and sales shown on {ext(RH, "RealtyHop")}, {ext(HAR, "HAR.com")} and {ext(CREXI, "Crexi")}.</p>
</div></section>

<section class="word" aria-label="Client testimonial"><div class="wrap"><figure><blockquote><p>&ldquo;{E(QUOTE[0])}&rdquo;</p></blockquote><figcaption>{E(QUOTE[1])} <span>as shown on {ext(SITE, "sonyarealty.com")}</span></figcaption></figure></div></section>

<section class="contact" id="contact" aria-labelledby="ct-h"><div class="wrap ct-grid">
<div class="ct-l"><p class="label">Contact</p><h2 id="ct-h" class="h2">Tell Sonya about the ground you have in mind.</h2>
<dl class="ct-dl"><div><dt>Call</dt><dd><a href="tel:{TEL}">{PHONE}</a></dd></div><div><dt>Email</dt><dd><a href="mailto:{EMAIL}">{EMAIL}</a></dd></div>
<div><dt>Office</dt><dd>{OFFICE1}, {OFFICE2}</dd></div><div><dt>Hours</dt><dd>{HOURS}</dd></div></dl>
<button type="button" class="btn btn-line btn-dark" data-ask="">Ask the office concierge</button></div>
<form class="lf" id="lf" novalidate aria-describedby="lf-note">
<fieldset class="lf-intent"><legend>I want to</legend>
<label class="opt"><input type="radio" name="intent" value="Buy" checked><span><b>Buy</b><small>Land, a building or a home</small></span></label>
<label class="opt"><input type="radio" name="intent" value="Sell"><span><b>Sell</b><small>Get a read on value</small></span></label>
<label class="opt"><input type="radio" name="intent" value="Lease"><span><b>Lease</b><small>Commercial or retail space</small></span></label>
<label class="opt"><input type="radio" name="intent" value="Invest"><span><b>Invest</b><small>Acreage to develop or hold</small></span></label>
</fieldset>
<div class="lf-row">
<div class="f"><label for="f-type">Property type</label><select id="f-type" name="type"><option>Land</option><option>Commercial</option><option>Residential</option><option>Not sure yet</option></select></div>
<div class="f"><label for="f-acre">Size</label><select id="f-acre" name="size"><option value="">Any size</option><option>Under 1 acre</option><option>1 to 10 acres</option><option>10 to 50 acres</option><option>50 acres or more</option></select></div>
</div>
<div class="f"><label for="f-area">Area, road or address <span class="opt-t">(optional)</span></label><input id="f-area" name="area" autocomplete="off"></div>
<div class="lf-row">
<div class="f"><label for="f-name">Name</label><input id="f-name" name="name" required autocomplete="name" aria-describedby="e-name"><p class="err" id="e-name" hidden>Please add your name.</p></div>
<div class="f"><label for="f-phone">Phone <span class="opt-t">(optional)</span></label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
</div>
<div class="f"><label for="f-email">Email</label><input id="f-email" name="email" type="email" required autocomplete="email" aria-describedby="e-email"><p class="err" id="e-email" hidden>Please add a valid email address.</p></div>
<div class="f"><label for="f-msg">Anything else <span class="opt-t">(optional)</span></label><textarea id="f-msg" name="msg" rows="3"></textarea></div>
<button class="btn btn-solid lf-go" type="submit">Prepare my note to Sonya</button>
<p class="note" id="lf-note">This opens your email app with your note addressed to {EMAIL}. Nothing is sent until you press send.</p>
<div class="lf-ok" id="lf-ok" role="status" tabindex="-1" hidden><p><b>Your note is ready.</b> If your email app did not open, <a id="lf-mail" href="mailto:{EMAIL}">open it here</a> or call {PHONE}.</p></div>
</form>
</div></section>
</main>
{footer("")}
</body></html>'''

def detail(p):
    pre = "../"
    tract = not p["addr"][0].isdigit()
    q = f'{p["city"]}, TX {p["zip"]}' if tract else f'{p["addr"]}, {p["city"]}, TX {p["zip"]}'
    mapnote = "This tract has no single street address, so the map shows the town. Ask Sonya for the exact location." if tract else "Map location from the listing address."
    h1 = f'{p["road"]}, {p["city"]}' if p["size"] and p["title"].startswith(p["size"]) else p["title"]
    facts = [("Size", f'{p["size"]} {p["unit"]}' if p["size"] else "Ask Sonya"), ("Road", p["road"]), ("Town", f'{p["city"]}, TX {p["zip"]}'), ("County", COUNTY.get(p["city"], "")),
             ("Type", p["type"]), ("Status", p["status"]), ("Price", p["price"]), ("Representation", p["role"])]
    dl = "".join(f'<div><dt>{E(a)}</dt><dd>{E(b)}</dd></div>' for a, b in facts)
    others = "\n".join(row(o, pre) for o in P if o is not p and o["cat"] != "sold")
    big = f'<p class="pd-size"><span>{E(p["size"])}</span> {E(p["unit"])}</p>' if p["size"] else ""
    return head(f'{p["title"]}, {p["city"]} TX | Sonya Realty', f'{p["title"]}, {p["city"]}, Texas. {p["status"]}, {p["price"]}. {p["role"]}, Sonya Realty.', pre, f'properties/{p["slug"]}.html') + f'''
<body class="pd">
{header(pre, True)}
<main id="main">
<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="{pre}index.html">Home</a></li><li><a href="{pre}index.html#register">Register</a></li><li aria-current="page">{E(h1)}</li></ol></nav></div>
<section class="pd-top"><div class="wrap pd-grid">
<div class="pd-l"><p class="label">{E(p["status"])} &middot; {E(p["city"])}, {E(COUNTY.get(p["city"], ""))}</p>
<h1 class="h1">{E(h1)}</h1>{big}<p class="pd-price">{E(p["price"])}</p>
<div class="pd-cta"><a class="btn btn-solid" href="{pre}index.html?p={p["slug"]}#contact">Ask Sonya about this property</a><a class="btn btn-line btn-dark" href="tel:{TEL}">Call {PHONE}</a></div></div>
<div class="pd-map"><iframe title="Map of {E(q)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q={E(quote_plus(q))}&amp;output=embed"></iframe><p class="note">{mapnote}</p></div>
</div></section>
<section class="pd-facts"><div class="wrap"><h2 class="h3">The facts</h2><dl class="facts">{dl}</dl>
<p class="note">Source: {srcs(p)}. {AV if p["cat"] != "sold" else ""}</p>
<button type="button" class="btn btn-line btn-dark" data-ask="Tell me about {E(p["title"])}">Ask the office concierge</button></div></section>
<section class="pd-more"><div class="wrap"><h2 class="h3">More from the register</h2><ol class="rows">{others}</ol></div></section>
</main>
{footer(pre)}
</body></html>'''

(D / "index.html").write_text(index())
(D / "properties").mkdir(exist_ok=True)
for p in P: (D / "properties" / f'{p["slug"]}.html').write_text(detail(p))
(D / "assets" / "listings.json").write_text(json.dumps([{k: p[k] for k in ("slug", "title", "city", "status", "price", "size", "unit", "road", "type", "role", "cat")} for p in P], indent=1))
print("built", len(P), "properties")
