/* VSH dynamic-site demo: the site reshapes around WHERE the visitor is.
   Free, keyless services only: get.geojs.io then ipwho.is (IP city), Open-Meteo (live weather), open.er-api.com (FX).
   Fallback: browser time zone. Exact location only when the visitor taps "Use my exact location". Nothing is stored server-side. */
(function(){
"use strict";
const Q=new URLSearchParams(location.search),html=document.documentElement,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const SK="benDyn.v1";let ss={};try{ss=JSON.parse(sessionStorage.getItem(SK))||{}}catch(e){}
const ssave=()=>{try{const cur=JSON.parse(sessionStorage.getItem(SK))||{};Object.assign(cur,{loc:ss.loc,wx:ss.wx});sessionStorage.setItem(SK,JSON.stringify(cur))}catch(e){}};
const NYC={lat:40.7736,lon:-73.9566};
const PRESETS={
 ues:{city:"New York",hood:"Upper East Side",boro:"Manhattan",cc:"US",lat:40.7736,lon:-73.9566,tz:"America/New_York",lang:"en-US",precise:1,label:"Upper East Side local"},
 brooklyn:{city:"Brooklyn",hood:"Park Slope",boro:"Brooklyn",cc:"US",lat:40.6710,lon:-73.9814,tz:"America/New_York",lang:"en-US",precise:1,label:"Brooklyn local"},
 chicago:{city:"Chicago",cc:"US",lat:41.8781,lon:-87.6298,tz:"America/Chicago",lang:"en-US",label:"Chicago"},
 miami:{city:"Miami",cc:"US",lat:25.7617,lon:-80.1918,tz:"America/New_York",lang:"en-US",label:"Miami"},
 la:{city:"Los Angeles",cc:"US",lat:34.0522,lon:-118.2437,tz:"America/Los_Angeles",lang:"en-US",label:"Los Angeles"},
 london:{city:"London",cc:"GB",lat:51.5074,lon:-0.1278,tz:"Europe/London",lang:"en-GB",label:"London"},
 paris:{city:"Paris",cc:"FR",lat:48.8566,lon:2.3522,tz:"Europe/Paris",lang:"fr-FR",label:"Paris"}};
/* neighborhood centroids (approximate) used only to name where a visitor is */
const HOODS=[["Upper East Side","Manhattan",40.7736,-73.9566],["Yorkville","Manhattan",40.7762,-73.9492],["Carnegie Hill","Manhattan",40.7845,-73.9550],["Lenox Hill","Manhattan",40.7662,-73.9602],["Upper West Side","Manhattan",40.7870,-73.9754],["Harlem","Manhattan",40.8116,-73.9465],["Washington Heights","Manhattan",40.8417,-73.9394],["Midtown","Manhattan",40.7549,-73.9840],["Murray Hill","Manhattan",40.7479,-73.9757],["Kips Bay","Manhattan",40.7420,-73.9800],["Gramercy","Manhattan",40.7368,-73.9845],["Chelsea","Manhattan",40.7465,-74.0014],["Greenwich Village","Manhattan",40.7336,-74.0027],["East Village","Manhattan",40.7265,-73.9815],["SoHo","Manhattan",40.7233,-74.0030],["Tribeca","Manhattan",40.7163,-74.0086],["Lower East Side","Manhattan",40.7150,-73.9843],["Financial District","Manhattan",40.7075,-74.0113],
 ["Park Slope","Brooklyn",40.6710,-73.9814],["Williamsburg","Brooklyn",40.7081,-73.9571],["DUMBO","Brooklyn",40.7033,-73.9881],["Brooklyn Heights","Brooklyn",40.6960,-73.9936],["Greenpoint","Brooklyn",40.7304,-73.9515],["Bushwick","Brooklyn",40.6944,-73.9213],["Bed-Stuy","Brooklyn",40.6872,-73.9418],["Crown Heights","Brooklyn",40.6694,-73.9422],["Carroll Gardens","Brooklyn",40.6795,-73.9991],["Fort Greene","Brooklyn",40.6892,-73.9742],
 ["Astoria","Queens",40.7644,-73.9235],["Long Island City","Queens",40.7447,-73.9485],["Forest Hills","Queens",40.7181,-73.8448],["Flushing","Queens",40.7675,-73.8331],["Riverdale","the Bronx",40.8900,-73.9126],["Mott Haven","the Bronx",40.8091,-73.9229]];
const BOROS={"brooklyn":"Brooklyn","queens":"Queens","bronx":"the Bronx","the bronx":"the Bronx","staten island":"Staten Island","manhattan":"Manhattan","new york":"New York","new york city":"New York"};
const TZC={"America/Chicago":["Chicago",41.8781,-87.6298],"America/Los_Angeles":["Los Angeles",34.0522,-118.2437],"America/Denver":["Denver",39.7392,-104.9903],"America/Phoenix":["Phoenix",33.4484,-112.074],"America/Toronto":["Toronto",43.6532,-79.3832],"Europe/London":["London",51.5074,-0.1278],"Europe/Paris":["Paris",48.8566,2.3522],"Europe/Berlin":["Berlin",52.52,13.405],"Europe/Madrid":["Madrid",40.4168,-3.7038],"Europe/Rome":["Rome",41.9028,12.4964],"Asia/Tokyo":["Tokyo",35.6762,139.6503],"Asia/Dubai":["Dubai",25.2048,55.2708],"Australia/Sydney":["Sydney",-33.8688,151.2093],"Asia/Singapore":["Singapore",1.3521,103.8198],"Asia/Hong_Kong":["Hong Kong",22.3193,114.1694]};
/* Ben's homes, geocoded from their street addresses (OpenStreetMap Nominatim) */
const HOMES={"350-e-82nd-st-15a":["350 East 82nd Street",40.77471,-73.95248],"515-e-72nd-st-4b":["515 East 72nd Street",40.76676,-73.95312],"170-e-94th-st-5e":["170 East 94th Street",40.78398,-73.95106],"325-e-79th-st-1a":["325 East 79th Street",40.77299,-73.95350],"152-e-35th-st-3h":["152 East 35th Street",40.74651,-73.97847]};
const CUR={GB:"GBP",IE:"EUR",FR:"EUR",DE:"EUR",ES:"EUR",IT:"EUR",NL:"EUR",BE:"EUR",PT:"EUR",AT:"EUR",FI:"EUR",GR:"EUR",CA:"CAD",AU:"AUD",NZ:"NZD",JP:"JPY",CH:"CHF",MX:"MXN",BR:"BRL",IN:"INR",CN:"CNY",HK:"HKD",SG:"SGD",KR:"KRW",AE:"AED",IL:"ILS",SE:"SEK",NO:"NOK",DK:"DKK",ZA:"ZAR"};
const HELLO={fr:"Bonjour",es:"Hola",de:"Hallo",it:"Ciao",pt:"Olá",nl:"Hallo",ja:"こんにちは",zh:"你好",ko:"안녕하세요",he:"שלום",ar:"مرحبا",sv:"Hej",da:"Hej",no:"Hei"};
const ACCENT={Chicago:"#5cc3ea",Miami:"#ff8a70","Los Angeles":"#ffab5e",London:"#e8484c",Paris:"#7f9cff",Toronto:"#ff6b6b",local:"#f6c343",metro:"#9fc8b6"};
/* ---------- math ---------- */
const rad=d=>d*Math.PI/180;
function miles(a,b){const R=3958.8,dl=rad(b.lat-a.lat),dn=rad(b.lon-a.lon),x=Math.sin(dl/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function tzOffset(tz,d){try{const p=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).formatToParts(d||new Date()).reduce((o,x)=>(o[x.type]=x.value,o),{});return (Date.UTC(+p.year,p.month-1,+p.day,+p.hour,+p.minute)-Math.floor((d||new Date()).getTime()/60000)*60000)/60000}catch(e){return null}}
const fmtTime=(tz)=>{try{return new Intl.DateTimeFormat("en-US",{timeZone:tz,hour:"numeric",minute:"2-digit"}).format(new Date())}catch(e){return ""}};
const nyHour=()=>+new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hour:"numeric",hourCycle:"h23"}).format(new Date());
/* ---------- state ---------- */
const L={ctx:null,wx:{nyc:null,them:null,sim:false},fx:null,subs:[]};
const emit=()=>{L.subs.forEach(f=>{try{f(L)}catch(e){}});document.dispatchEvent(new CustomEvent("benloc"))};
function classify(c){if(!c)return null;c=Object.assign({},c);
 if(c.lat!=null){c.mi=miles(c,NYC);
  if(c.mi<14){let best=null,bd=9;for(const h of HOODS){const d=miles(c,{lat:h[2],lon:h[3]});if(d<bd){bd=d;best=h}}
   if(best&&(c.precise?bd<1.6:false)){c.hood=c.hood||best[0];c.boro=c.boro||best[1]}
   if(!c.boro){c.boro=BOROS[(c.city||"").toLowerCase()]||"New York"}
   c.kind=c.boro==="Manhattan"?"manhattan":"nyc"}
  else if(c.mi<70)c.kind="metro";else c.kind=c.cc==="US"?"us":"intl"}
 else c.kind=c.cc&&c.cc!=="US"?"intl":"unknown";
 c.cur=CUR[c.cc]||null;c.l=(c.lang||navigator.language||"en").slice(0,2);return c}
function tzFallback(){const tz=Intl.DateTimeFormat().resolvedOptions().timeZone,lang=navigator.language||"en-US";const t=TZC[tz];
 if(t)return{city:t[0],lat:t[1],lon:t[2],tz,lang,cc:/^(America\/(Chicago|Los_Angeles|Denver|Phoenix))/.test(tz)?"US":(lang.split("-")[1]||"").toUpperCase()||null,src:"timezone"};
 return{tz,lang,cc:(lang.split("-")[1]||"").toUpperCase()||null,src:"timezone"}}
const getJSON=(u,ms)=>Promise.race([fetch(u,{cache:"no-store"}).then(r=>{if(!r.ok)throw 0;return r.json()}),new Promise((_,j)=>setTimeout(()=>j("t"),ms||3500))]);
async function ipLookup(){let g=null;try{const d=await getJSON("https://get.geojs.io/v1/ip/geo.json");if(d&&d.latitude)g={city:d.city||d.region,region:d.region,cc:d.country_code,lat:+d.latitude,lon:+d.longitude,tz:d.timezone,src:"ip"};if(g&&g.city)return g}catch(e){}
 try{const d=await getJSON("https://ipwho.is/");if(d&&d.success)return{city:d.city,region:d.region,cc:d.country_code,lat:+d.latitude,lon:+d.longitude,tz:d.timezone&&d.timezone.id,src:"ip"}}catch(e){}if(g){const t=TZC[g.tz||Intl.DateTimeFormat().resolvedOptions().timeZone];g.city=g.city||(t&&miles({lat:t[1],lon:t[2]},g)<60?t[0]:null)||g.region||(g.cc==="US"?"your city":null)}return g}
const wxKind=c=>c==null?null:c===0?"clear":c<=2?"partly":c===3?"cloudy":c===45||c===48?"fog":(c>=71&&c<=77)||c===85||c===86?"snow":c>=95?"storm":"rain";
const WXW={clear:"clear",partly:"partly cloudy",cloudy:"cloudy",fog:"foggy",rain:"raining",snow:"snowing",storm:"stormy"};
async function weather(){const c=L.ctx,pts=[NYC];const far=c&&c.lat!=null&&c.mi>14;if(far)pts.push(c);
 try{const d=await getJSON("https://api.open-meteo.com/v1/forecast?latitude="+pts.map(p=>p.lat.toFixed(3)).join(",")+"&longitude="+pts.map(p=>p.lon.toFixed(3)).join(",")+"&current=temperature_2m,weather_code,is_day",5000);
  const arr=Array.isArray(d)?d:[d];const m=x=>x&&x.current?{c:x.current.temperature_2m,k:wxKind(x.current.weather_code),day:x.current.is_day}:null;
  L.wx.nyc=m(arr[0]);L.wx.them=far?m(arr[1]):null}catch(e){}
 applyWxOverride()}
function applyWxOverride(){const o=ss.wx;L.wx.sim=!!o;if(!o)return;const t={snow:-2,rain:8,clear:null}[o];L.wx.nyc=Object.assign({},L.wx.nyc||{c:6,day:1},{k:o});if(t!=null)L.wx.nyc.c=t}
async function fx(){const c=L.ctx;L.fx=null;if(!c||!c.cur)return;try{const d=await getJSON("https://open.er-api.com/v6/latest/USD",5000);if(d&&d.rates&&d.rates[c.cur])L.fx={cur:c.cur,rate:d.rates[c.cur],at:d.time_last_update_utc}}catch(e){}}
async function resolve(){let c=null;const pk=Q.get("loc")||ss.loc;if(pk&&PRESETS[pk]){c=Object.assign({src:"demo",key:pk},PRESETS[pk]);ss.loc=pk}
 if(Q.get("wx"))ss.wx=["snow","rain","clear"].includes(Q.get("wx"))?Q.get("wx"):null;ssave();
 if(!c)c=await ipLookup();if(!c)c=tzFallback();if(!c.lang)c.lang=navigator.language||"en-US";if(!c.tz)c.tz=Intl.DateTimeFormat().resolvedOptions().timeZone;
 if(!c.city)c.city=c.region||"your city";L.ctx=classify(c);await Promise.all([weather(),fx()]);paint();emit()}
/* ---------- public helpers ---------- */
const unitF=()=>!L.ctx||L.ctx.cc==="US"||!L.ctx.cc;
const deg=c=>c==null?"":Math.round(unitF()?c*9/5+32:c)+(unitF()?"°":"°C");
function wxPhrase(w,where){if(!w||!w.k)return"";let word=WXW[w.k];if(w.k==="clear"&&!w.day)word="clear";return deg(w.c)+" and "+word+" "+where}
function tzLine(){const c=L.ctx;if(!c||!c.tz)return"";const ny="It's "+fmtTime("America/New_York")+" here in New York";const a=tzOffset("America/New_York"),b=tzOffset(c.tz);if(a==null||b==null)return ny+".";const h=(a-b)/60;
 if(Math.abs(h)<.01)return ny+(c.kind==="manhattan"||c.kind==="nyc"?".":", same as "+c.city+".");const n=Math.abs(h),u=(n%1?n.toFixed(1):n)+(n===1?" hour":" hours");return ny+", "+u+(h>0?" ahead of ":" behind ")+c.city+"."}
function wxCompare(){const n=L.wx.nyc,t=L.wx.them,c=L.ctx;if(!n)return"";const a=wxPhrase(n,"in Manhattan");if(t&&c&&c.city)return"Right now it's "+a+", "+wxPhrase(t,"in "+c.city)+".";return"Right now it's "+a+"."}
function nearest(){const c=L.ctx;if(!c||c.lat==null)return[];return Object.entries(HOMES).map(([s,h])=>({s,n:h[0],d:miles(c,{lat:h[1],lon:h[2]})})).sort((a,b)=>a.d-b.d)}
const fmtMi=d=>(d<.95?d.toFixed(1):d<10?d.toFixed(1):Math.round(d).toLocaleString("en-US"))+" mi";
function flight(){const c=L.ctx;if(!c||!c.mi||c.mi<220)return"";const m=Math.round((c.mi/500*60+35)/5)*5,h=Math.floor(m/60),mm=m%60;return"≈ "+(h?h+" h ":"")+(mm?mm+" min":"")}
function fxFmt(usd){if(!L.fx)return"";try{return"≈ "+new Intl.NumberFormat(L.ctx.lang||"en",{style:"currency",currency:L.fx.cur,notation:usd>=1e5?"compact":"standard",...(usd>=1e5?{maximumSignificantDigits:3}:{maximumFractionDigits:usd<100?2:0})}).format(usd*L.fx.rate)}catch(e){return""}}
function hello(){const c=L.ctx;return HELLO[c.l]||"Hello"}
function copy(){const c=L.ctx;if(!c||c.kind==="unknown")return null;const nr=nearest()[0],ap=c.precise?"":"≈ ",wxl=wxCompare(),place=c.hood||c.boro||c.city;
 const near=nr?"Ben's closest home to you is "+nr.n+", "+ap+fmtMi(nr.d)+" away.":"";
 if(c.kind==="manhattan")return{eyebrow:"Hello, neighbor · "+(c.hood||"Manhattan"),lede:"Homes near you, one building at a time.",sub:near+" "+wxl,cta:[["See homes near me","near"],["Walk a building with Ben","tour"]]};
 if(c.kind==="nyc"&&c.boro==="New York")return{eyebrow:"Hello, New York",lede:"Homes near you, one building at a time.",sub:"Ben's homes are sorted by distance from your area. "+near+" "+wxl,cta:[["See homes near me","near"],["Plan a tour","tour"]]};
 if(c.kind==="nyc")return{eyebrow:"Hello, "+(c.hood&&c.boro!=="New York"?c.hood+", "+c.boro:place),lede:"From "+(c.hood||c.boro)+" to the Upper East Side, one building at a time.",sub:"Ben's homes are sorted by distance from you. "+near+" "+wxl,cta:[["See homes by distance","near"],["Plan a tour","tour"]]};
 if(c.kind==="metro")return{eyebrow:"Hello, "+c.city,lede:"Close enough to see homes this weekend.",sub:"You're about "+fmtMi(c.mi)+" from Manhattan. "+wxl,cta:[["Plan a Saturday of tours","tour"],["See the homes","homes"]]};
 if(c.kind==="us")return{eyebrow:(c.city==="your city"?"Hello from out of town":"Hello, "+c.city)+" · Greetings from Manhattan",lede:"Moving to New York? Start with the building.",sub:tzLine()+" "+wxl,cta:[["Plan my move to New York","move"],["See the homes","homes"]]};
 return{eyebrow:hello()+", "+(c.city||"friend")+" · Greetings from Manhattan",lede:"From "+(c.city||"abroad")+" to Manhattan, one building at a time.",sub:tzLine()+" "+(L.fx?"Prices below show approximate "+L.fx.cur+" conversions. ":"")+wxl,cta:[["Plan my move to New York","move"],["See the homes","homes"]]}}
/* ---------- painting ---------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let hlOrig=null;
function paintHomes(){const c=L.ctx;if(!hlOrig)hlOrig=$$(".hls").map(g=>[g,[...g.children]]);
 const local=c&&(c.kind==="manhattan"||c.kind==="nyc");const ds={};nearest().forEach(x=>ds[x.s]=x.d);
 hlOrig.forEach(([g,kids])=>{const ord=local?kids.slice().sort((a,b)=>(ds[slug(a)]||0)-(ds[slug(b)]||0)):kids;ord.forEach(k=>g.appendChild(k))});
 $$(".hl").forEach(a=>{const s=slug(a);let d=a.querySelector(".hdist");if(local&&ds[s]!=null){if(!d){d=document.createElement("span");d.className="hdist";a.querySelector(".hm").appendChild(d)}d.textContent=" · "+(c.precise?"":"≈ ")+fmtMi(ds[s])+" from you"}else if(d)d.remove();
  let f=a.querySelector(".hfx");const usd=+((a.querySelector(".hp")||{}).firstChild||{}).textContent.replace(/[^0-9]/g,"");const t=L.fx&&usd?fxFmt(usd)+(/month/.test(a.textContent)?" / mo":""):"";
  if(t){if(!f){f=document.createElement("span");f.className="hfx";a.querySelector(".hp").appendChild(f)}f.textContent=t+" (approx.)"}else if(f)f.remove()});
 const e1=$("#homes .eyebrow"),e2=$("#dyn-listed .eyebrow");[e1,e2].forEach(e=>{if(!e)return;if(!e.dataset.o)e.dataset.o=e.textContent;e.textContent=e.dataset.o+(local?", closest to you first":"")})}
const slug=a=>((a.getAttribute("href")||"").match(/homes\/([a-z0-9-]+)\.html/)||[])[1];
function paintWx(){const n=L.wx.nyc;html.dataset.wx=n&&n.k?n.k:"none";startParticles(n&&n.k)}
function paint(){const c=L.ctx;html.dataset.loc=c?c.kind:"unknown";paintWx();paintHomes();paintCard()}
/* location card */
function paintCard(){const el=$("#loc-card");if(!el)return;const c=L.ctx;if(!c||c.kind==="unknown"){el.hidden=true;return}el.hidden=false;
 const local=c.kind==="manhattan"||c.kind==="nyc";const n=L.wx.nyc,t=L.wx.them;
 const wxRow=n?'<div class="lc-r lc-wx"><span>Weather</span><b>'+(t?esc(c.city)+" "+deg(t.c)+" "+WXW[t.k]+" · ":"")+"Manhattan "+deg(n.c)+" "+WXW[n.k]+(L.wx.sim?" (demo)":"")+"</b></div>":"";
 if(local){const list=nearest().slice(0,3);
  el.innerHTML='<div class="lc-h"><span class="lc-dot"></span>Near you · '+esc(c.hood||c.boro||"New York")+'</div><canvas class="lc-map lc-radar" aria-hidden="true"></canvas><ol class="lc-near">'+list.map(x=>'<li><a href="homes/'+x.s+'.html">'+esc(x.n)+'</a><span>'+(c.precise?"":"≈ ")+fmtMi(x.d)+'</span></li>').join("")+'</ol>'+wxRow+(!c.precise&&navigator.geolocation?'<button type="button" class="lc-btn" data-precise>Use my exact location</button>':'')+'<p class="lc-src">'+(c.src==="demo"?"Simulated location (demo)":c.precise?"Exact location, used only in your browser":"Approximate, from your internet connection")+'</p>';
  drawRadar(el.querySelector(".lc-radar"),list)}
 else{const tline=c.tz?esc(c.city)+" "+fmtTime(c.tz)+" · New York "+fmtTime("America/New_York"):"";
  el.innerHTML='<div class="lc-h"><span class="lc-dot"></span>'+esc(c.city==="your city"?"You":c.city||"You")+' <i>→</i> Manhattan</div>'+(c.lat!=null?'<canvas class="lc-map" aria-hidden="true"></canvas>':'')+
  (c.mi?'<div class="lc-r"><span>Distance</span><b>'+fmtMi(c.mi)+(flight()?' · '+flight()+' nonstop (est.)':'')+'</b></div>':'')+(tline?'<div class="lc-r"><span>Local time</span><b>'+tline+'</b></div>':'')+wxRow+
  (L.fx?'<div class="lc-r lc-cur"><span>Currency</span><b>$1 ≈ '+fxFmt(1).replace("≈ ","")+' · live rate</b></div>':'')+
  '<button type="button" class="lc-btn" data-move>Moving to New York →</button><p class="lc-src">'+(c.src==="demo"?"Simulated location (demo)":c.src==="timezone"?"Estimated from your time zone":"Approximate, from your internet connection")+'</p>';
  if(c.lat!=null)drawArc(el.querySelector(".lc-map"),c)}
 const pb=el.querySelector("[data-precise]");if(pb)pb.onclick=precise;const mb=el.querySelector("[data-move]");if(mb)mb.onclick=()=>window.BenDyn&&BenDyn.act("move")}
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
function sizeCanvas(cv){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,3);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);const x=cv.getContext("2d");x.setTransform(d,0,0,d,0,0);return[x,r.width,r.height]}
let land=null;function landBits(){if(land)return land;const L0=window.BEN_LAND;if(!L0)return null;const s=atob(L0.b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);land={w:L0.w,h:L0.h,lat0:L0.lat0,u};return land}
const isLand=(lx,ly)=>{const b=land;const i=ly*b.w+lx;return (b.u[i>>3]>>(7-(i&7)))&1};
let arcRAF=0;function drawArc(cv,c){if(!cv||!landBits())return;cancelAnimationFrame(arcRAF);const [x,W,H]=sizeCanvas(cv);
 const A={lon:c.lon,lat:c.lat},B=NYC;let lo0=Math.min(A.lon,B.lon),lo1=Math.max(A.lon,B.lon),la0=Math.min(A.lat,B.lat),la1=Math.max(A.lat,B.lat);
 if(A.lon<-50&&A.lon>-130&&A.lat>15){lo0=-127;lo1=-62;la0=22;la1=51}else{const pw=Math.max(10,(lo1-lo0)*.22),ph=Math.max(8,(la1-la0)*.5);lo0-=pw;lo1+=pw;la0-=ph;la1+=ph*1.6}
 const asp=W/H;let sw=lo1-lo0,sh=la1-la0;if(sw/sh<asp){const k=sh*asp-sw;lo0-=k/2;lo1+=k/2;sw=lo1-lo0}else{const k=sw/asp-sh;la0-=k/2;la1+=k/2;sh=la1-la0}
 const P=(lon,lat)=>[(lon-lo0)/sw*W,(la1-lat)/sh*H];const step=Math.max(1,Math.round(sw/W*5.2));const r=Math.max(.7,Math.min(1.6,W/sw*step*.28));
 const dots=document.createElement("canvas");dots.width=cv.width;dots.height=cv.height;const dx=dots.getContext("2d");dx.setTransform(cv.width/W,0,0,cv.height/H,0,0);dx.fillStyle="rgba(255,255,255,.26)";
 for(let lat=Math.ceil(la0);lat<=la1;lat+=step){const ly=Math.floor(land.lat0-lat);if(ly<0||ly>=land.h)continue;for(let lon=Math.floor(lo0);lon<=lo1;lon+=step){let lx=Math.floor(((lon+180)%360+360)%360);if(isLand(lx,ly)){const [px,py]=P(lon+.5,lat-.5);dx.beginPath();dx.arc(px,py,r,0,7);dx.fill()}}}
 const a=P(A.lon,A.lat),b=P(B.lon,B.lat),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dd=Math.hypot(b[0]-a[0],b[1]-a[1]),cx=mx,cy=my-dd*.32;
 const acc=getComputedStyle(document.documentElement).getPropertyValue("--loc-acc").trim()||"#f6c343";
 const t0=performance.now(),D=reduce?0:1800;
 const frame=now=>{const k=D?Math.min(1,(now-t0)/D):1,e=1-Math.pow(1-k,3);if(k>=1&&scrollY>innerHeight*1.5){arcRAF=requestAnimationFrame(frame);return}x.clearRect(0,0,W,H);x.drawImage(dots,0,0,W,H);
  x.strokeStyle=acc;x.lineWidth=1.6;x.setLineDash([]);x.beginPath();const N=60;for(let i=0;i<=N*e;i++){const t=i/N,px=(1-t)*(1-t)*a[0]+2*(1-t)*t*cx+t*t*b[0],py=(1-t)*(1-t)*a[1]+2*(1-t)*t*cy+t*t*b[1];i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();
  const pin=(p,lab,main)=>{x.fillStyle=main?acc:"#fff";x.beginPath();x.arc(p[0],p[1],main?4:3.2,0,7);x.fill();if(main&&!reduce){const ph=((now/1000)%1.6)/1.6;x.strokeStyle=acc;x.globalAlpha=1-ph;x.beginPath();x.arc(p[0],p[1],4+ph*14,0,7);x.stroke();x.globalAlpha=1}
   const o=p===a?b:a,left=p[0]<o[0];x.font="600 10.5px 'Instrument Sans',system-ui";x.fillStyle="#fff";const tx=lab.toUpperCase(),tw=x.measureText(tx).width;let lx=left?p[0]-9-tw:p[0]+9;lx=Math.max(4,Math.min(W-tw-4,lx));x.textAlign="left";x.fillText(tx,lx,Math.max(12,Math.min(H-4,p[1]+(main?14:-7))))};
  pin(a,c.city||"You",false);if(e>.98)pin(b,"Manhattan",true);
  if(k<1||!reduce)arcRAF=requestAnimationFrame(frame)};arcRAF=requestAnimationFrame(frame)}
function drawRadar(cv,list){if(!cv)return;const [x,W,H]=sizeCanvas(cv);const c=L.ctx;const cx=W/2,cy=H/2,R=Math.min(W,H)/2-14;const max=Math.max(.5,...list.map(l=>l.d))*1.15;
 x.strokeStyle="rgba(255,255,255,.14)";x.lineWidth=1;for(let i=1;i<=3;i++){x.beginPath();x.arc(cx,cy,R*i/3,0,7);x.stroke()}
 x.fillStyle="rgba(255,255,255,.5)";x.font="500 9.5px 'Instrument Sans',system-ui";x.textAlign="left";x.fillText(fmtMi(max),cx+R*.72,cy-R*.72);
 const acc=getComputedStyle(html).getPropertyValue("--loc-acc").trim()||"#f6c343";
 const used=[];list.forEach(l=>{const h=HOMES[l.s];const dy=(h[1]-c.lat)*69,dxm=(h[2]-c.lon)*69*Math.cos(rad(c.lat)),s=R/max;const px=cx+dxm*s,py=cy-dy*s;x.fillStyle="#fff";x.beginPath();x.arc(px,py,3.2,0,7);x.fill();x.font="600 9.5px 'Instrument Sans',system-ui";if(H<120)return;const tx=h[0].replace(" Street","").toUpperCase(),tw=x.measureText(tx).width;let lx=px>cx?px+8:px-8-tw,ly=py+3;while(used.some(u=>Math.abs(u[1]-ly)<11&&lx<u[0]+u[2]&&lx+tw>u[0]))ly+=11;used.push([lx,ly,tw]);lx=Math.max(2,Math.min(W-tw-2,lx));x.textAlign="left";x.fillText(tx,lx,ly)});
 x.fillStyle=acc;x.beginPath();x.arc(cx,cy,4.5,0,7);x.fill();x.strokeStyle=acc;x.globalAlpha=.4;x.beginPath();x.arc(cx,cy,10,0,7);x.stroke();x.globalAlpha=1;x.fillStyle="#fff";x.font="600 9.5px 'Instrument Sans',system-ui";x.textAlign="right";x.fillText("YOU",cx-9,cy+15)}
function precise(){if(!navigator.geolocation)return;const b=$("[data-precise]");if(b){b.textContent="Locating…";b.disabled=true}
 navigator.geolocation.getCurrentPosition(p=>{L.ctx=classify(Object.assign({},L.ctx,{lat:p.coords.latitude,lon:p.coords.longitude,precise:1,src:"gps",hood:null,boro:null}));weather().then(()=>{paint();emit()})},()=>{if(b){b.textContent="Location not shared";}},{enableHighAccuracy:false,timeout:8000,maximumAge:600000})}
/* weather particles over the film (snow / rain), paused when hidden; none with reduced motion */
let pRAF=0,pk=null;function startParticles(k){const cv=document.getElementById("wx");if(!cv)return;cancelAnimationFrame(pRAF);pk=(k==="snow"||k==="rain"||k==="storm")&&!reduce?k:null;const x=cv.getContext("2d");
 if(!pk){x.clearRect(0,0,cv.width,cv.height);return}
 let W,H,d;const fit=()=>{d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)};fit();addEventListener("resize",fit);
 const snow=pk==="snow",N=Math.round((snow?140:180)*Math.min(1,W*H/(1440*900))+30);const ps=Array.from({length:N},()=>({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*.7,s:Math.random()*6.28}));
 let last=performance.now();const f=now=>{const dt=Math.min(50,now-last)/16.7;last=now;x.clearRect(0,0,W,H);
  if(snow){for(const p of ps){p.y+=(.5+p.z*1.3)*dt;p.s+=.02*dt;p.x+=Math.sin(p.s)*.4*p.z*dt;if(p.y>H+4){p.y=-4;p.x=Math.random()*W}x.globalAlpha=.35+p.z*.5;x.fillStyle="#fff";x.beginPath();x.arc(p.x,p.y,.6+p.z*1.9,0,7);x.fill()}}
  else{x.strokeStyle="rgba(200,215,235,.32)";x.lineWidth=1;x.beginPath();for(const p of ps){p.y+=(9+p.z*9)*dt;p.x-=1.6*dt;if(p.y>H){p.y=-20;p.x=Math.random()*(W+60)}x.moveTo(p.x,p.y);x.lineTo(p.x+2.4*p.z,p.y-14*p.z)}x.stroke()}
  x.globalAlpha=1;if(!document.hidden)pRAF=requestAnimationFrame(f);else{const v=()=>{if(!document.hidden){document.removeEventListener("visibilitychange",v);last=performance.now();pRAF=requestAnimationFrame(f)}};document.addEventListener("visibilitychange",v)}};pRAF=requestAnimationFrame(f)}
/* city/weather flavor for the concierge */
function accent(){const c=L.ctx;if(!c)return null;if(c.kind==="manhattan"||c.kind==="nyc")return ACCENT.local;if(c.kind==="metro")return ACCENT.metro;return ACCENT[c.city]||null}
function cityLine(){const c=L.ctx;if(!c||c.kind==="unknown")return null;const n=L.wx.nyc;
 const W=n&&n.k==="snow"?" It's snowing in Manhattan, but the lobbies are warm.":n&&(n.k==="rain"||n.k==="storm")?" It's raining in Manhattan. Doormen were invented for days like this.":"";
 const T={Chicago:"Hello, Chicago. Deep dish or the New York slice? We can settle it on a tour.",Miami:"Hi, Miami. Swapping Biscayne Bay for the East River? Ben can show you the view from this side.","Los Angeles":"Hey, LA. Here the commute can be a walk to the corner. Ben can tell you which corner.",London:"Hello, London. You say flat, we say apartment. Ben speaks both.",Paris:"Bonjour, Paris. Different river, same love of a good building. Ben can show you his.",Boston:"Hi, Boston. We'll keep the rivalry on the field. Ben's buildings are neutral territory.",Toronto:"Hi, Toronto. Fellow fan of tall buildings? Ben knows the Upper East Side ones by name."};
 let t;if(c.kind==="manhattan")t="Hello, neighbor"+(c.hood?" on the "+c.hood.replace(/^Upper East Side$/,"Upper East Side"):"")+". In Ben's words, he knows nearly every building from the East 60s to the 80s.";
 else if(c.kind==="nyc")t="Hey, "+(c.boro==="New York"?"New York":c.hood||c.boro)+". Crossing the river is a big move by New York standards. Ben can make the Upper East Side feel like home.";
 else if(c.kind==="metro")t="Hi, "+c.city+". Close enough to see a few homes on a Saturday. Want to plan one?";
 else t=T[c.city]||(c.kind==="intl"?hello()+", "+(c.city||"friend")+". Welcome to New York, from "+fmtMi(c.mi||0).replace(" mi"," miles")+" away.":(c.city==="your city"?"Hello from out of town. ":"Hello, "+c.city+". ")+fmtMi(c.mi).replace(" mi"," miles")+" to Manhattan. Ben can make it feel a lot closer.");
 return t+W}
function act(){const c=L.ctx;if(!c)return["homes"];return c.kind==="manhattan"||c.kind==="nyc"?["near","tour"]:c.kind==="metro"?["tour","homes"]:["move","homes"]}
window.BenLoc={get ctx(){return L.ctx},get wx(){return L.wx},get fx(){return L.fx},on:f=>L.subs.push(f),copy,cityLine,accent,nearest,fmtMi,fxFmt,tzLine,act,precise,PRESETS,nyHour,
 ready:null,setPreset(k){ss.loc=k&&PRESETS[k]?k:null;ssave();L.ctx=null;return (L.ready=resolve())},setWx(k){ss.wx=k||null;ssave();return weather().then(()=>{paint();emit()})},get preset(){return ss.loc||"auto"},get wxMode(){return ss.wx||"live"}};
window.BenLoc.ready=resolve();
addEventListener("resize",()=>{clearTimeout(window.__lcT);window.__lcT=setTimeout(paintCard,200)});
})();
