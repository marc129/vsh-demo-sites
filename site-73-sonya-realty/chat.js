/* Sonya's AI concierge. Adapted from the VSH demo concierge: client-side and scripted, answers only from Sonya Realty's published facts, no network calls. */
(function(){
const PRE=window.BEN_PRE||"";
const F={phone:"(972) 948-9200",tel:"+19729489200",email:"Sonya@SonyaRealty.com",office:"1306 Wall St, Dallas, TX 75216",hours:"Monday to Friday, 9:00 AM to 6:00 PM"};
const H=s=>PRE+"homes/"+s+".html";
const greet=["Hi, I'm Sonya Rafie's AI concierge.","I can walk you through Sonya's listings and recent sales, the areas she works in, her services for homes, commercial property and land, or set up a call with Sonya."];
const sugg=["Land for sale","Commercial property","Where does Sonya work?","Recent sales","I want to sell","Talk to Sonya"];
const R=[
[["celina","tollway","9.26"],["9.26 Acres on the Dallas North Tollway in Celina: shown on RealtyHop and HAR.com at $12,500,000, listed by Sonya.","Availability can change, so Sonya will confirm. Want her to reach out?",{link:["Open the Celina listing",H("celina-dallas-north-tollway-9-26-acres")]},{lead:"tour"}]],
[["preston","151"],["151 Acres on Preston Road in Sherman: shown on RealtyHop at $18,900,000, listed by Sonya.",{link:["Open the Preston Road listing",H("sherman-preston-road-151-acres")]},{lead:"tour"}]],
[["gunter","fm 121","fm-121","123"],["123 Acres on FM 121 in Gunter: shown on RealtyHop at $11,999,000, listed by Sonya.",{link:["Open the Gunter listing",H("gunter-fm-121-123-acres")]},{lead:"tour"}]],
[["zang","lease","leasing","suite"],["820 N Zang Blvd in Dallas 75208: a 0.32 acre lot shown at $1,695,000, and Suite 120 at the same address shown for lease at $3,570 a month on RealtyHop.","Want Sonya to confirm availability?",{link:["Open 820 N Zang Blvd",H("dallas-820-n-zang-blvd")]},{lead:"tour"}]],
[["mesquite","susan","house","home for sale","3 bed","bedroom"],["3525 Susan Drive in Mesquite: 3 bedrooms, 1 bath, 1,051 sq ft, shown at $310,000 on RealtyHop and HAR.com, listed by Sonya.",{link:["Open 3525 Susan Drive",H("mesquite-3525-susan-dr")]},{lead:"tour"}]],
[["land","acre","acreage","lot","ranch","develop","investment"],["Land is Sonya's specialty. Current listings shown on RealtyHop include 9.26 acres on the Dallas North Tollway in Celina, 151 acres on Preston Road in Sherman and 123 acres on FM 121 in Gunter.","Her recent land sales include 877 Melton Road in Howe at $3,588,000, where she represented the seller.",{link:["See all properties",PRE+"index.html#homes"]},{lead:"buy"}]],
[["commercial","retail","office","industrial","mixed","business"],["Sonya Realty handles commercial acquisitions, dispositions and leasing for investors, developers and business owners, including industrial, retail, office and mixed use property.","Tell me what you're looking for and I'll pass it to Sonya.",{lead:"buy"}]],
[["melton","sale","sold","record","track","numbers","deal","recent"],["Sonya's own site cites 40 years in real estate and over $50M in total sales. HAR.com shows 43 sales in the last five years.","Recent seller sides on RealtyHop include 877 Melton Road in Howe ($3,588,000), 22300 State Hwy 56 in Southmayd ($3,000,000) and 5277 County Road 52 in Celina ($3,000,000).",{link:["See recent sales",PRE+"index.html#homes"]}]],
[["sell","selling","worth","value","valuation","list my"],["Sonya has represented sellers of homes, commercial sites and large land tracts across Dallas and Grayson County.","Want her to call you about your property?",{lead:"sell"}]],
[["buy","buying","purchase","looking","search","first"],["Sonya helps buyers find homes that fit their needs and budget, and negotiates on their behalf from search to closing.","Tell me a little about what you need and I'll pass it to Sonya.",{lead:"buy"}]],
[["where","area","county","grayson","dallas","sherman","whitesboro","southmayd","howe"],["Sonya works across Dallas-Fort Worth and North Texas: Dallas and Mesquite, Celina in Collin County, and Sherman, Gunter, Howe, Whitesboro and Southmayd in Grayson County."]],
[["review","client","testimonial","say","reputation","trust"],["Park Dental, quoted on sonyarealty.com: \"Sonya delivered exceptional results with expert guidance. We couldn't have asked for a better partner!\""]],
[["who","about","experience","years","background","story","sonya","broker","license"],["Sonya Rafie founded Sonya Realty, LLC in Dallas and is a licensed Texas broker (license #0330549). Her site cites 40 years in real estate.","She grew up watching her father, Mostafa Rafie, turn raw land into opportunity, and those values of vision, hard work and integrity guide the company today."]],
[["contact","call","phone","email","office","talk","reach","human","meet","hours"],["You can reach Sonya at "+F.phone+" or "+F.email+". The office is at "+F.office+", open "+F.hours+".","Want me to have her call you?",{lead:"call"}]]];
const fb=["Good question. That one is best answered by Sonya herself, and I don't want to guess.","I can share her listings and recent sales, the areas she works in, or have her call you."];
const L={buy:["What are you looking for: property type, area and budget?","Thanks. What's your name?","Best phone or email for Sonya to reach you?"],sell:["What's the property address?","Thanks. What's your name?","Best phone or email for Sonya to reach you?"],tour:["Wonderful. What's your name?","Best phone or email to confirm with you?","Any days or times that work best?"],call:["What's your name?","Best number for Sonya to call?","Anything specific you'd like to discuss?"]};
const done=n=>"Thank you"+(n?", "+n:"")+". On the live site this goes straight to Sonya. (Demo: nothing was sent.) You can also call her at "+F.phone+".";
let lead=null,step=0,ans=[],opened=false,busy=false;
const css=`.bc-fab{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:calc(48px + env(safe-area-inset-bottom));z-index:9000;display:flex;align-items:center;gap:14px;height:58px;padding:0 22px 0 8px;background:#fff;color:#151717;border:0;font:600 12px/1 "Instrument Sans",system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;box-shadow:0 24px 50px -18px rgba(0,0,0,.7);transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .4s}
.bc-fab:hover{transform:translateY(-3px)}
.bc-mark{width:42px;height:42px;flex:none;background:#151717;display:grid;place-items:center;position:relative}
.bc-mark svg{width:16px;height:16px}.bc-mark:after{content:"";position:absolute;right:-3px;top:-3px;width:9px;height:9px;background:#3fd17a;border:2px solid #fff;border-radius:50%}
.bc-open .bc-fab{opacity:0;pointer-events:none;transform:translateY(20px)}
.bc-panel{box-sizing:border-box;overflow:hidden;position:fixed;right:max(20px,env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));z-index:2147483000;width:min(410px,calc(100vw - 24px));height:min(640px,calc(100dvh - 40px));display:flex;flex-direction:column;background:#101212;color:#ededed;border:1px solid rgba(237,237,237,.16);font:400 15px/1.55 "Instrument Sans",system-ui,sans-serif;box-shadow:0 50px 100px -30px rgba(0,0,0,.85);transform:translateY(24px);opacity:0;pointer-events:none;transition:transform .55s cubic-bezier(.2,.9,.2,1),opacity .35s}
.bc-open .bc-panel{transform:none;opacity:1;pointer-events:auto}
.bc-head{display:flex;align-items:center;gap:14px;padding:16px 16px 16px 18px;border-bottom:1px solid rgba(237,237,237,.12)}
.bc-head img{width:40px;height:40px;object-fit:cover;filter:grayscale(1)}
.bc-head b{display:block;font-weight:600;font-size:15px;color:#fff}.bc-head small{color:#b3b3b3;font-size:12px}.bc-head small:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#3fd17a;margin-right:7px;vertical-align:1px}
.bc-x{margin-left:auto;font-size:26px;line-height:1;color:#b3b3b3;min-width:44px;min-height:44px;background:none;border:0;cursor:pointer}
.bc-msgs{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:20px 26px 12px 18px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;-ms-overflow-style:none}.bc-msgs::-webkit-scrollbar{display:none;width:0;height:0}
.bc-m{max-width:86%;box-sizing:border-box;overflow-wrap:anywhere;padding:12px 15px;animation:bcin .45s cubic-bezier(.2,.8,.2,1) both}
.bc-b{background:#1b1e1e;border-left:2px solid #fff}.bc-u{align-self:flex-end;background:#fff;color:#151717}
.bc-m a{display:inline-block;margin-top:2px;color:#fff;border-bottom:1px solid #b3b3b3;font-weight:600}
@keyframes bcin{from{opacity:0;transform:translateY(8px)}}
.bc-typing{display:flex;gap:5px;padding:16px 15px}.bc-typing i{width:6px;height:6px;border-radius:50%;background:#b3b3b3;animation:bcdot 1s infinite}.bc-typing i:nth-child(2){animation-delay:.15s}.bc-typing i:nth-child(3){animation-delay:.3s}@keyframes bcdot{50%{transform:translateY(-4px);opacity:.4}}
.bc-dock{position:relative;flex:none}
.bc-sug{position:absolute;left:0;right:0;bottom:100%;z-index:2;padding:6px 18px 4px;background:#101212;border-top:1px solid rgba(237,237,237,.16);box-shadow:0 -24px 40px -10px rgba(0,0,0,.6);transform:translateY(12px);opacity:0;visibility:hidden;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .25s,visibility 0s .35s}
.bc-sugopen .bc-sug{transform:none;opacity:1;visibility:visible;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .25s}
.bc-sug button:first-child{border-top:0}
.bc-pull{display:flex;width:100%;align-items:center;justify-content:space-between;padding:12px 18px;background:#101212;border:0;border-top:1px solid rgba(237,237,237,.12);color:#c9c9c9;font:600 11px/1 "Instrument Sans",system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.bc-pull[hidden]{display:none}.bc-pull i{font-style:normal;font-size:14px;letter-spacing:0;transition:transform .3s}.bc-sugopen .bc-pull i{transform:rotate(180deg)}.bc-pull:hover{color:#fff}.bc-sug button{display:flex;width:100%;justify-content:space-between;align-items:center;padding:12px 0;background:none;border:0;border-top:1px solid rgba(237,237,237,.1);color:#ededed;font:500 14px/1.2 "Instrument Sans",system-ui,sans-serif;cursor:pointer;text-align:left}
.bc-sug button:after{content:"→";color:#b3b3b3;transition:transform .3s}.bc-sug button:hover:after{transform:translateX(4px);color:#fff}
.bc-form{flex:none;display:grid;grid-template-columns:minmax(0,1fr) 56px;align-items:stretch;border-top:1px solid rgba(237,237,237,.12);margin:0}.bc-form input{display:block;width:100%;min-width:0;height:56px;box-sizing:border-box;border:0;outline:0;border-radius:0;-webkit-appearance:none;appearance:none;background:transparent;color:#fff;font:400 16px/1.2 "Instrument Sans",system-ui,sans-serif;padding:0 14px 0 18px;text-overflow:ellipsis}
.bc-form input::placeholder{color:#7d8181}.bc-form button{width:56px;height:56px;padding:0;border-radius:0;border:0;background:#fff;color:#151717;font-size:18px;cursor:pointer}
.bc-note{flex:none;font-size:10.5px;color:#7d8181;text-align:center;padding:8px 0 10px}
.bc-hide .bc-fab{opacity:0;pointer-events:none;transform:translateY(120%)}
html.bc-open,html.bc-open body{overflow:hidden!important;scrollbar-width:none}html.bc-open::-webkit-scrollbar,html.bc-open body::-webkit-scrollbar{display:none;width:0}
@media(max-width:640px){.bc-panel{inset:0;right:0;bottom:0;left:0;top:0;width:100%;max-width:none;height:100vh;height:100dvh;border:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}html.bc-open,html.bc-open body{position:fixed;inset:0;width:100%;height:100%;touch-action:none}html.bc-open .bc-panel{touch-action:pan-y}.bc-head{padding-top:12px}.bc-fab{right:14px;bottom:calc(40px + env(safe-area-inset-bottom));height:52px;padding:0 6px}.bc-fab .bc-l{display:none}.bc-mark{width:40px;height:40px}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const root=document.createElement("div");root.innerHTML=`<button class="bc-fab" type="button" aria-label="Open Sonya's AI concierge"><span class="bc-mark"><svg viewBox="0 0 400 400"><path fill="#fff" d="M0 0"/><text x="200" y="250" text-anchor="middle" font-size="150" font-family="Georgia,serif" fill="#fff">SR</text></svg></span><span class="bc-l">Ask Sonya's AI</span></button>
<div class="bc-panel" role="dialog" aria-label="Sonya Rafie AI concierge"><div class="bc-head"><img src="${PRE}media/sonya.png" alt=""><div><b>Sonya Rafie · AI concierge</b><small>Replies instantly · Sonya Realty</small></div><button class="bc-x" aria-label="Close">×</button></div>
<div class="bc-msgs" aria-live="polite"></div><div class="bc-dock"><div class="bc-sug" id="bcsug"></div><button class="bc-pull" type="button" aria-expanded="false" aria-controls="bcsug" hidden><span>Suggested questions</span><i>▴</i></button><form class="bc-form"><input aria-label="Message" autocomplete="off" placeholder="Ask about homes, land or commercial"><button aria-label="Send">↑</button></form></div><div class="bc-note">AI demo concierge · answers from Sonya's published info · nothing is sent</div></div>`;
document.body.appendChild(root);
const $=s=>root.querySelector(s),msgs=$(".bc-msgs");const sugEl=$(".bc-sug"),pull=$(".bc-pull");const sheet=o=>{root.classList.toggle("bc-sugopen",o);pull.setAttribute("aria-expanded",o)};pull.onclick=()=>sheet(!root.classList.contains("bc-sugopen"));msgs.addEventListener("click",()=>sheet(false));
const add=(t,c)=>{const d=document.createElement("div");d.className="bc-m "+c;d.textContent=t;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function say(t){const d=document.createElement("div");d.className="bc-m bc-b bc-typing";d.innerHTML="<i></i><i></i><i></i>";msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;await wait(Math.min(1300,420+t.length*8));d.remove();add(t,"bc-b")}
function link(t,h){const d=document.createElement("div");d.className="bc-m bc-b";const a=document.createElement("a");a.href=h;a.textContent=t+" →";a.onclick=()=>close();d.appendChild(a);msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight}
function suggest(list){const c=sugEl;c.innerHTML="";(list||[]).forEach(x=>{const b=document.createElement("button");b.type="button";b.textContent=x;b.onclick=()=>{sheet(false);send(x)};c.appendChild(b)});pull.hidden=!(list&&list.length);if(pull.hidden)sheet(false)}
async function hello(){busy=true;suggest([]);for(const g of greet)await say(g);suggest(sugg);busy=false}
async function run(seq){for(const x of seq){if(typeof x==="string")await say(x);else if(x.link)link(x.link[0],x.link[1]);else if(x.lead){lead=x.lead;step=0;ans=[];await say(L[lead][0]);suggest([]);return}}suggest(sugg)}
async function send(q){q=(q||"").trim();if(!q||busy)return;busy=true;add(q,"bc-u");suggest([]);
 if(lead){ans.push(q);step++;if(step<L[lead].length)await say(L[lead][step]);else{const n=(lead==="buy"||lead==="sell")?ans[1]:ans[0];await say(done((n||"").split(" ")[0]));
  try{(window.SONYA_LEADS=window.SONYA_LEADS||[]).push({type:lead,answers:ans.slice(),at:new Date().toISOString()})}catch(e){}lead=null;suggest(sugg)}busy=false;return}
 const s=q.toLowerCase();let hit=R.find(r=>r[0].some(k=>s.includes(k)));
 if(/talk to sonya/.test(s))hit=R.find(r=>r[0].includes("contact"));
 await run(hit?hit[1]:fb.concat([]));busy=false}
let saveY=0;function lock(on){const h=document.documentElement;if(on){saveY=scrollY;if(window.__lenis)window.__lenis.stop();h.classList.add("bc-open");if(innerWidth<=640)document.body.style.top=-saveY+"px"}else{h.classList.remove("bc-open");if(document.body.style.top){document.body.style.top="";scrollTo(0,saveY)}if(window.__lenis)window.__lenis.start()}}
function open(){lock(true);if(!opened){opened=true;hello()}if(matchMedia("(hover:hover)").matches)setTimeout(()=>$(".bc-form input").focus({preventScroll:true}),400)}
function close(){lock(false)}
$(".bc-fab").onclick=open;$(".bc-x").onclick=close;
document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
$(".bc-form").onsubmit=e=>{e.preventDefault();sheet(false);const i=$(".bc-form input");send(i.value);i.value=""};
document.querySelectorAll("[data-chat]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();open();const q=a.dataset.chat;if(q)setTimeout(()=>{const w=setInterval(()=>{if(!busy){clearInterval(w);send(q)}},200)},300)}));
window.SonyaChat={open,send,close};
if(!window.TOUR){/* detail pages: launcher always available */}
})();
