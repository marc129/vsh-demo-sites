/* Ben's AI concierge. Adapted from the VSH demo concierge (wells-chat.js): client-side and scripted, answers only from Ben's published facts, no network calls. */
(function(){
const PRE=window.BEN_PRE||"";
const F={phone:"646 801 8081",tel:"+16468018081",email:"ben@findrealestate.com",office:"5 West 37th Street, 12th Floor, New York, NY 10018"};
const H=s=>PRE+"homes/"+s+".html";
const greet=["Hi, I'm Ben Getman's AI concierge.","I can walk you through Ben's recent sales and listings, the neighborhoods he works in, what his clients say, or set up a call with Ben."];
const sugg=["Recent sales","Homes available now","Where does Ben work?","What do clients say?","I want to sell","Talk to Ben"];
const R=[
[["350","82nd","15a"],["350 East 82nd Street, Residence 15A, Upper East Side: a corner condo with three exposures, 3 bedrooms, 3 full baths and 1,608 sq ft, only three units on the floor.","Ben represented the seller. Zillow reports the sale at $2,675,000, and MyStateMLS records $2,750,000 on February 2, 2026.",{link:["Open 350 East 82nd Street",H("350-e-82nd-st-15a")]}]],
[["515","72nd","4b"],["515 East 72nd Street, Residence 4B: 2 bedrooms, 2 baths, 1,122 sq ft on the Upper East Side. Ben represented the seller; Zillow reports the sale at $1,550,000.",{link:["Open 515 East 72nd Street",H("515-e-72nd-st-4b")]}]],
[["170","94th","5e"],["170 East 94th Street, Residence 5E: a one bedroom, one bath on the Upper East Side. Ben represented the seller; Zillow reports the sale at $570,000.",{link:["Open 170 East 94th Street",H("170-e-94th-st-5e")]}]],
[["325","79th","1a","patio"],["325 East 79th Street, Unit 1A: shown on Zillow at $780,000, 1,175 sq ft with a garden patio, listed by Ben.","Listings move quickly, so Ben can confirm the current status. Want to arrange a showing?",{link:["Open 325 East 79th Street",H("325-e-79th-st-1a")]},{lead:"tour"}]],
[["152","35th","3h"],["152 East 35th Street, Residence 3H in Murray Hill: shown on Zillow for rent at $3,300 a month, listed by Ben.","Want me to ask Ben whether it is still available?",{link:["Open 152 East 35th Street",H("152-e-35th-st-3h")]},{lead:"tour"}]],
[["401","86th"],["Ben has represented six sellers at 401 East 86th Street in Yorkville, according to RealtyHop's transaction history, including 17G, 9D, 16D and 14F.","If you own in the building, he knows it well. Want a call about selling?",{lead:"sell"}]],
[["available","for sale","rent","listing","now","renting","apartment"],["Two of Ben's listings appear on Zillow: 325 East 79th Street, Unit 1A at $780,000 with a garden patio, and 152 East 35th Street, Residence 3H for rent at $3,300 a month.","Availability can change, so Ben will confirm. Tell me what you're looking for?",{link:["See all homes",PRE+"index.html#homes"]},{lead:"buy"}]],
[["sale","sold","record","track","stat","average","numbers","deal"],["On his FIND Real Estate profile Ben shows an average sold price of $1,393,750 and an average rented price of $3,698.","Recent sales include 350 East 82nd Street #15A, 515 East 72nd Street #4B and 170 East 94th Street #5E, all on the Upper East Side, where he represented the seller.",{link:["See recent sales",PRE+"index.html#homes"]}]],
[["sell","selling","worth","value","valuation","list my"],["Ben has represented many sellers on the Upper East Side, including six homes at 401 East 86th Street.","He is direct about pricing: good or bad, you get the facts. Want him to call you about your home?",{lead:"sell"}]],
[["buy","buying","purchase","looking","search","first"],["Ben guides buyers end to end, or lets you sit back until it is time for a decision. Clients often mention that he knows the buildings themselves, not just the listings.","Tell me a little about what you need and I'll pass it to Ben.",{lead:"buy"}]],
[["co-op","coop","board"],["Ben says he knows which co-op boards are reasonable and which buildings have had issues. One client, Kirstin Maryott, wrote that he guided her through renting in a co-op \"soup to nuts.\"","Want to talk through a specific building?",{lead:"call"}]],
[["yorkville"],["Yorkville sits east of Third Avenue in the upper 70s to 90s. Ben has represented six sellers at 401 East 86th Street alone."]],
[["carnegie"],["Carnegie Hill covers the upper 80s and 90s near Museum Mile. Ben's record there includes a sale at 115 East 87th Street, #39D."]],
[["murray","kips"],["FIND lists Murray Hill and Kips Bay among the areas where Ben has closed deals recently. He currently shows a rental at 152 East 35th Street on Zillow."]],
[["upper east","ues","east side","lenox"],["The Upper East Side is Ben's home market. In his words: \"I know nearly every property from the East 60s to 80s. Not just the listings, but the personalities.\"","Recent sales there include East 72nd, East 82nd and East 94th Streets."]],
[["where","area","neighborhood","neighbourhood","west side","manhattan"],["Ben focuses on the Upper East Side, including Yorkville, Carnegie Hill and Lenox Hill, and FIND also lists Murray Hill and Kips Bay among his recent deals.","One client, Sana R., noted he showed her both east and west side homes."]],
[["review","client","testimonial","say","reputation","trust"],["Ben has 14 reviews on his FIND Real Estate profile, every one five stars.","Sherri S. wrote: \"He really knows the market and he really knows all the buildings.\" Daniel L. called him \"smart, extremely knowledgeable about the NYC real estate market\" and said he \"works tirelessly for his clients.\"",{link:["Read all 14 reviews",PRE+"index.html#reviews"]}]],
[["who","about","experience","years","background","ben"],["Ben Getman is a Licensed Associate Real Estate Broker with FIND Real Estate (license #10301216790), and has spent over 20 years building relationships in Manhattan.","His promise: \"Above all else, I am LOYAL.\" He works for your interests, not his own, and is direct about the facts."]],
[["find","brokerage","company","firm","level group"],["Ben is with FIND Real Estate, an agent-owned New York brokerage formed in December 2025 when Oxford Property Group, Spire Group and Level Group came together. Ben was previously with Level Group.","FIND's head office is at "+F.office+"."]],
[["contact","call","phone","email","office","talk","reach","human","meet"],["You can reach Ben directly at "+F.phone+" or "+F.email+". His office is at "+F.office+".","Want me to have him call you?",{lead:"call"}]],
[["mortgage","lender","attorney","lawyer"],["One client, Lori M., mentioned that Ben knows mortgage lenders and real estate attorneys personally and can recommend them. Ask him directly for introductions.",{lead:"call"}]]];
const fb=["Good question. That one is best answered by Ben himself, and I don't want to guess.","I can share his recent sales, the neighborhoods he works in, client reviews, or have him call you."];
const L={buy:["What are you looking for: neighborhood, size and budget?","Thanks. What's your name?","Best phone or email for Ben to reach you?"],sell:["What's the building address?","Thanks. What's your name?","Best phone or email for Ben to reach you?"],tour:["Wonderful. What's your name?","Best phone or email to confirm with you?","Any days or times that work best?"],call:["What's your name?","Best number for Ben to call?","Anything specific you'd like to discuss?"]};
const done=n=>"Thank you"+(n?", "+n:"")+". On the live site this goes straight to Ben. (Demo: nothing was sent.) You can also call him at "+F.phone+".";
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
const root=document.createElement("div");root.innerHTML=`<button class="bc-fab" type="button" aria-label="Open Ben's AI concierge"><span class="bc-mark"><svg viewBox="0 0 400 400"><path fill="#fff" d="M215.96 297.21h-80.5l70.89-96.8-70.9-96.82h80.51l70.9 96.81-70.9 96.81Z"/></svg></span><span class="bc-l">Ask Ben's AI</span></button>
<div class="bc-panel" role="dialog" aria-label="Ben Getman AI concierge"><div class="bc-head"><img src="${PRE}media/ben.png" alt=""><div><b>Ben Getman · AI concierge</b><small>Replies instantly · FIND Real Estate</small></div><button class="bc-x" aria-label="Close">×</button></div>
<div class="bc-msgs" aria-live="polite"></div><div class="bc-dock"><div class="bc-sug" id="bcsug"></div><button class="bc-pull" type="button" aria-expanded="false" aria-controls="bcsug" hidden><span>Suggested questions</span><i>▴</i></button><form class="bc-form"><input aria-label="Message" autocomplete="off" placeholder="Ask about homes or buildings"><button aria-label="Send">↑</button></form></div><div class="bc-note">AI demo concierge · answers from Ben's published info · nothing is sent</div></div>`;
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
  try{(window.BEN_LEADS=window.BEN_LEADS||[]).push({type:lead,answers:ans.slice(),at:new Date().toISOString()})}catch(e){}lead=null;suggest(sugg)}busy=false;return}
 const s=q.toLowerCase();let hit=R.find(r=>r[0].some(k=>s.includes(k)));
 if(/talk to ben/.test(s))hit=R.find(r=>r[0].includes("contact"));
 await run(hit?hit[1]:fb.concat([]));busy=false}
let saveY=0;function lock(on){const h=document.documentElement;if(on){saveY=scrollY;if(window.__lenis)window.__lenis.stop();h.classList.add("bc-open");if(innerWidth<=640)document.body.style.top=-saveY+"px"}else{h.classList.remove("bc-open");if(document.body.style.top){document.body.style.top="";scrollTo(0,saveY)}if(window.__lenis)window.__lenis.start()}}
function open(){lock(true);if(!opened){opened=true;hello()}if(matchMedia("(hover:hover)").matches)setTimeout(()=>$(".bc-form input").focus({preventScroll:true}),400)}
function close(){lock(false)}
$(".bc-fab").onclick=open;$(".bc-x").onclick=close;
document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
$(".bc-form").onsubmit=e=>{e.preventDefault();sheet(false);const i=$(".bc-form input");send(i.value);i.value=""};
document.querySelectorAll("[data-chat]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();open();const q=a.dataset.chat;if(q)setTimeout(()=>{const w=setInterval(()=>{if(!busy){clearInterval(w);send(q)}},200)},300)}));
window.BenChat={open,send,close};
if(!window.TOUR){/* detail pages: launcher always available */}
})();
