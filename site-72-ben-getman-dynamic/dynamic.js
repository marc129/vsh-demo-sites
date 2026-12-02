/* VSH Media Studio dynamic-site demo for Ben Getman.
   1) The page reshapes itself per visitor intent (buy / sell / browse), remembers returning visitors and shifts with local time.
   2) A chameleon concierge character appears in context and takes actions.
   Everything runs in the browser: rule-based and scripted, no network calls, no AI service, nothing is sent. */
(function(){
"use strict";
const PRE=window.BEN_PRE||"",html=document.documentElement,body=document.body,isHome=body.classList.contains("home");
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,coarse=matchMedia("(pointer:coarse)").matches;
const Q=new URLSearchParams(location.search),KEY="benDyn.v1";
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const TEL="+16468018081",PHONE="646 801 8081";
/* ---------- memory ---------- */
let st={intent:null,src:null,visits:0,viewed:[],homes:[],saved:[],clicks:[],lastChap:"",lastY:0,leads:[]};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
let ss={};try{ss=JSON.parse(sessionStorage.getItem(KEY))||{}}catch(e){}
const ssave=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(ss))}catch(e){}};
if(!ss.started){ss.started=1;ss.ret=st.visits>0?1:0;st.visits++;save()}
if(Q.get("demo")==="1")ss.demo=1;if(Q.get("demo")==="0")ss.demo=0;ssave();
let returning=!!ss.ret;
const HOMES={"350-e-82nd-st-15a":{n:"350 East 82nd Street",k:"350 82nd",av:0,line:"A corner home with three exposures on East 82nd Street. Ben represented the seller."},
 "515-e-72nd-st-4b":{n:"515 East 72nd Street",k:"515 72nd",av:0,line:"Two bedrooms near the East River, 1,122 square feet. Ben represented the seller."},
 "170-e-94th-st-5e":{n:"170 East 94th Street",k:"170 94th",av:0,line:"A one bedroom between Lexington and Third. Ben represented the seller."},
 "325-e-79th-st-1a":{n:"325 East 79th Street",k:"325 79th",av:1,line:"A garden patio on East 79th Street, listed by Ben."},
 "152-e-35th-st-3h":{n:"152 East 35th Street",k:"152 35th",av:1,line:"Murray Hill, minutes from FIND's Midtown office. Listed for rent by Ben."}};
const slugOf=h=>{const m=(h||"").match(/homes\/([a-z0-9-]+)\.html/);return m&&HOMES[m[1]]?m[1]:null};
const pushU=(arr,v,max)=>{const i=arr.indexOf(v);if(i>=0)arr.splice(i,1);arr.push(v);while(arr.length>(max||8))arr.shift()};
/* ---------- time ---------- */
const periodOf=h=>h>=5&&h<11?"morning":h>=11&&h<16?"day":h>=16&&h<19?"golden":"night";
let timeOverride=["morning","day","golden","night"].includes(Q.get("time"))?Q.get("time"):(ss.time||null);
const hourNow=()=>new Date().getHours();
/* film grading follows the time in Manhattan (the film is Manhattan); the "late night" playful mood follows the visitor's own clock */
const nyH=()=>{try{return +new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hour:"numeric",hourCycle:"h23"}).format(new Date())}catch(e){return hourNow()}};
const period=()=>timeOverride||periodOf(nyH());
const late=()=>timeOverride?timeOverride==="night":(hourNow()>=22||hourNow()<5);
/* ---------- intent ---------- */
function detect(){const i=(Q.get("intent")||"").toLowerCase();
 if(/^(sell|seller|selling|value)/.test(i))return["sell","url"];if(/^(buy|buyer|buying|rent|tour)/.test(i))return["buy","url"];if(/^(browse|look|inspir)/.test(i))return["browse","url"];
 const u=["utm_campaign","utm_term","utm_content","utm_source","utm_medium"].map(k=>Q.get(k)||"").join(" ").toLowerCase();
 if(/value|valuation|sell|worth|cma|list-?my/.test(u))return["sell","utm"];if(/buy|tour|rent|apartment|condo|search|first-?time/.test(u))return["buy","utm"];if(/inspir|brand|awareness|reel|video/.test(u))return["browse","utm"];
 if(st.intent)return[st.intent,st.src];
 const r=(document.referrer||"").toLowerCase();
 if(/zillow|streeteasy|realtor\.com|trulia|redfin|renthop|realtyhop|apartments\.com/.test(r))return["buy","referrer"];
 if(/instagram|facebook|pinterest|tiktok|youtube|threads/.test(r))return["browse","referrer"];
 return[null,null]}
let [intent,src]=detect();
const P={buy:"buying",sell:"selling",browse:"just looking"};
/* persona from URL / demo session */
const persona0=Q.get("persona")||ss.persona;
/* ---------- copy ---------- */
const GREET={morning:"Good morning",day:"Good afternoon",golden:"Golden hour",night:"Good evening"};
const LEDE_T={morning:"Manhattan wakes up one building at a time.",day:"Manhattan, one building at a time.",golden:"Manhattan at golden hour, one building at a time.",night:"Manhattan after dark, one building at a time."};
const C={
 none:{eyebrow:"Licensed Associate Real Estate Broker",lede:null,sub:"",p:["Call "+PHONE,"tel"],s:["Ask Ben's AI concierge","chat"],area:["Ask about a neighborhood","areas"],fin:"Talk to a real human. Get clarity. Move forward."},
 sell:{eyebrow:"For sellers",lede:"Know what your home is worth, building by building.",sub:"Direct pricing from a broker who has represented six sellers at 401 East 86th Street alone.",p:["What's my home worth?","value"],s:["Call "+PHONE,"tel"],area:["What would my building sell for?","value"],fin:"Good or bad, you get the facts. Then it's your decision."},
 buy:{eyebrow:"For buyers and renters",lede:"Find the building before you find the apartment.",sub:"Ben knows the doormen, the boards and the personalities from the East 60s to the 80s.",p:["Plan a private tour","tour"],s:["See homes available now","homes"],area:["Tour a neighborhood with Ben","tour"],fin:"Talk to a real human. See it in person. Move forward."},
 browse:{eyebrow:"Take the tour",lede:null,sub:"Scroll the film and save what catches your eye. The concierge remembers it for next time.",p:["Start the tour","next"],s:["Save for later","save"],area:["Ask about a neighborhood","areas"],fin:"No pressure. When something moves you, Ben is a call away."}};
/* ---------- actions ---------- */
const go=id=>{if(window.__go&&window.__go(id))return;location.href=PRE+"index.html#"+id};
const chatReady=f=>{const t=setInterval(()=>{if(window.BenChat){clearInterval(t);f(window.BenChat)}},60)};
function ctxIntro(){const h=st.homes.slice(-1)[0];return h&&HOMES[h]?"Picking up from "+HOMES[h].n+".":null}
const ACT={
 tel:()=>{location.href="tel:"+TEL},
 move:()=>chatReady(c=>{const x=window.BenLoc&&BenLoc.ctx;c.lead("move",[(x&&x.city&&x.kind!=="manhattan"&&x.kind!=="nyc"?"Moving from "+x.city+"? Exciting.":"Moving to New York? Exciting."),"Ben can line up the right buildings before you ever land."])}),
 near:()=>{go("homes");const n=window.BenLoc&&BenLoc.nearest()[0];if(n)setTimeout(()=>say({t:"Sorted by distance from you. Closest: "+n.n+", "+(BenLoc.ctx.precise?"":"about ")+BenLoc.fmtMi(n.d)+" away.",a:[["Plan a tour","tour"]],x:"happy"},true),1600)},
 precise:()=>window.BenLoc&&BenLoc.precise(),
 chat:()=>chatReady(c=>c.open()),
 value:()=>chatReady(c=>c.lead("value",mood()==="sell"?"Of course. A few details and Ben will give you a straight read on value.":"Happy to. A few details and Ben will give you a straight read on value.")),
 tour:()=>chatReady(c=>c.lead("tour",[ctxIntro(),"Lovely. Ben can show you his listings, or open doors in buildings that fit."].filter(Boolean))),
 call:()=>chatReady(c=>c.lead("call")),
 homes:()=>go("homes"),areas:()=>go("areas"),reviews:()=>go("reviews"),contact:()=>go("contact"),
 next:()=>{const y=Math.round(innerHeight*1.75);window.__lenis?window.__lenis.scrollTo(y,{duration:2.2}):scrollTo({top:y,behavior:reduce?"auto":"smooth"})},
 save:()=>{st.lastY=scrollY;st.lastChap=curChap();save();say({t:"Saved. Next visit, I'll pick up right here.",x:"happy"},true)},
 resume:()=>{const y=st.lastY||0;if(window.__lenis)window.__lenis.scrollTo(y,{duration:2});else scrollTo({top:y,behavior:reduce?"auto":"smooth"})},
 ask:q=>chatReady(c=>{c.open();setTimeout(()=>c.send(q),900)}),
 buy:()=>setIntent("buy","choice"),sell:()=>setIntent("sell","choice"),browse:()=>setIntent("browse","choice")};
const run=a=>{if(typeof a==="function")return a();const [k,arg]=[].concat(a);ACT[k]&&ACT[k](arg)};
/* ---------- apply to page ---------- */
const swapEls=()=>$$(".dyn-x,.rgrid");
function transition(f){if(reduce||!isHome){f();return}html.classList.add("dyn-swap");setTimeout(()=>{f();requestAnimationFrame(()=>requestAnimationFrame(()=>html.classList.remove("dyn-swap")))},340)}
const bSales=$("#homes.beat"),bList=$("#dyn-listed"),biSales=bSales&&bSales.querySelector(".bi"),biList=bList&&bList.querySelector(".bi");
const RV_ORDER={buy:["Sherri S.","Sana R.","Sidney O.","KIRSTIN Maryott","Lori L."],sell:["Daniel L.","Garry P.","Sonia","Joan Silverman"]};
let rvOrig=null;
function reorderReviews(i){const g=$(".rgrid");if(!g)return;const figs=$$(".rgrid > figure",g);if(!rvOrig)rvOrig=figs.slice();
 const want=RV_ORDER[i]||[];const name=f=>(f.querySelector("figcaption b")||{}).textContent;
 const ord=rvOrig.slice().sort((a,b)=>{const ia=want.indexOf(name(a)),ib=want.indexOf(name(b));return (ia<0?99:ia)-(ib<0?99:ib)||rvOrig.indexOf(a)-rvOrig.indexOf(b)});
 ord.forEach(f=>{f.classList.add("in");g.appendChild(f)});if(window.__layout)window.__layout()}
function setBtn(el,[label,act]){if(!el)return;el.textContent=label;el.dataset.act=act;if(act==="tel")el.setAttribute("href","tel:"+TEL);else el.setAttribute("href","#")}
function applyCopy(){const c=C[intent]||C.none,p=period();
 const g=$("#dyn-greet");if(g)g.textContent=(returning?"Welcome back":(late()&&!timeOverride?"Up late":GREET[p]))+" · ";
 const e=$("#dyn-eyebrow");if(e)e.textContent=c.eyebrow;
 const l=$("#dyn-lede");if(l)l.textContent=c.lede||LEDE_T[p];
 let sub=c.sub;if(returning){const h=st.homes.slice(-1)[0];if(h&&HOMES[h])sub="Last time you looked at "+HOMES[h].n+". Pick up there, or ask Ben for its current status.";else if(st.lastChap)sub="Pick up where you left off, at "+st.lastChap.replace(/^\d+ \/ /,"")+"."}
 const s=$("#dyn-sub");if(s)s.textContent=sub;
 setBtn($("#dyn-primary"),returning&&(st.lastY>innerHeight)?["Pick up where I left off","resume"]:c.p);setBtn($("#dyn-secondary"),c.s);setBtn($("#dyn-area"),c.area);
 const LC=window.BenLoc&&BenLoc.copy&&BenLoc.copy();
 if(LC){if(g)g.textContent=returning?"Welcome back · ":"";if(e)e.textContent=LC.eyebrow;if(l)l.textContent=LC.lede;
  const h=st.homes.slice(-1)[0];if(s)s.textContent=(returning&&h&&HOMES[h]?"Last time you looked at "+HOMES[h].n+". ":"")+LC.sub.replace(/\s+/g," ").trim();
  const lab={near:"See homes near me",tour:"Plan a tour",move:"Plan my move to New York",homes:"See the homes"};
  setBtn($("#dyn-primary"),intent==="sell"&&src!=="inferred"?["What's my home worth?","value"]:LC.cta[0]);setBtn($("#dyn-secondary"),LC.cta[1]);html.classList.remove("loc-wait")}
 const f=$("#dyn-final");if(f)f.textContent=c.fin;
 if(biSales&&biList){const want=intent==="buy"?[biList,biSales]:[biSales,biList];if(bSales.firstElementChild!==want[0]){bSales.replaceChildren(want[0]);bList.replaceChildren(want[1])}}
 reorderReviews(intent);
 const r=$('#lead input[name=intent][value="'+(intent==="sell"?"Sell":"Buy")+'"]');if(r&&intent)r.checked=true;
 const ask=$("#dyn-ask");if(ask){ask.classList.toggle("set",!!intent);$(".ask-q",ask).textContent=intent?(src==="choice"||src==="memory"||src==="demo"?"Tailored for you. Switch anytime:":"Tailored from how you arrived. Switch anytime:"):"Buying, selling, or just looking?";
  $$("button",ask).forEach(b=>b.setAttribute("aria-pressed",b.dataset.intent===intent))}
 html.dataset.intent=intent||"none"}
function applyTime(){html.dataset.time=period();html.classList.toggle("dyn-late",late());applyCopy();paintAvatar()}
function setIntent(i,how,quiet){if(how==="choice"||how==="demo")returning=false;if(i===intent&&how!=="choice"){return}const prev=intent;intent=i;src=how;if(how!=="demo"){st.intent=i;st.src=how;save()}
 transition(()=>{applyCopy();paintAvatar()});
 if(!quiet&&i!==prev||how==="choice"&&!quiet)say(intentLine(i,how),true)}
function intentLine(i,how){const inf=how==="inferred";
 if(i==="sell")return{t:inf?"Seems like you're weighing a sale, so Ben's recent sales are up front now.":"Seller view on. Ben's recent sales are up front, and a home value request is one tap away.",a:[["What's my home worth?","value"]],x:"happy"};
 if(i==="buy")return{t:inf?"Looks like you're house hunting, so the homes available now are up front.":"Buyer view on. The homes available now are up front.",a:[["Plan a tour","tour"],["See them","homes"]],x:"happy"};
 return{t:"Enjoy the tour. Save anything you like and I'll remember it.",a:[["Start the tour","next"]],x:"happy"}}
/* ---------- demo switcher ---------- */
function demoPersona(p){ss.persona=p;ssave();
 if(p==="fresh"){try{localStorage.removeItem(KEY)}catch(e){}st={intent:null,src:null,visits:1,viewed:[],homes:[],saved:[],clicks:[],lastChap:"",lastY:0,leads:[]};save();returning=false;intent=null;src=null;ss.persona=null;ssave();transition(()=>{applyCopy();paintAvatar()});say(helloLine(),true);return}
 if(p==="returning"){returning=true;if(!st.homes.length)st.homes=["325-e-79th-st-1a"];if(!st.lastChap)st.lastChap="05 / Neighborhoods";if(!intent){intent="buy";src="memory"}transition(()=>{applyCopy();paintAvatar()});say(returnLine(),true);return}
 returning=false;setIntent({buyer:"buy",seller:"sell",browsing:"browse"}[p],"demo")}
function buildDemo(){if(!ss.demo||!isHome)return;const d=document.createElement("div");d.className="dm";
 const per=[["buyer","Buyer"],["seller","Seller"],["browsing","Browsing"],["returning","Returning"],["fresh","Reset"]],tm=[["auto","Auto"],["morning","Morning"],["day","Day"],["golden","Golden"],["night","Night"]];
 d.innerHTML='<button class="dm-pill" type="button" aria-expanded="false"><i></i>Demo</button><div class="dm-p" hidden><p>Persona</p><div class="dm-r" data-k="p">'+per.map(([k,l])=>'<button type="button" data-v="'+k+'">'+l+'</button>').join("")+'</div><p>Time of day</p><div class="dm-r" data-k="t">'+tm.map(([k,l])=>'<button type="button" data-v="'+k+'">'+l+'</button>').join("")+'</div><p>Visitor location</p><div class="dm-r" data-k="l">'+[["auto","Live"],["ues","Upper East Side"],["brooklyn","Brooklyn"],["chicago","Chicago"],["miami","Miami"],["la","Los Angeles"],["london","London"],["paris","Paris"]].map(([k,l])=>'<button type="button" data-v="'+k+'">'+l+'</button>').join("")+'</div><p>Manhattan weather</p><div class="dm-r" data-k="w">'+[["live","Live"],["clear","Clear"],["rain","Rain"],["snow","Snow"]].map(([k,l])=>'<button type="button" data-v="'+k+'">'+l+'</button>').join("")+'</div><small>Simulates the live personalization for showing prospects.</small></div>';
 body.appendChild(d);const pill=$(".dm-pill",d),pan=$(".dm-p",d);
 const mark=()=>{$$('[data-k="p"] button',d).forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===(returning?"returning":{buy:"buyer",sell:"seller",browse:"browsing"}[intent])));$$('[data-k="t"] button',d).forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===(timeOverride||"auto")));if(window.BenLoc){$$('[data-k="l"] button',d).forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===BenLoc.preset));$$('[data-k="w"] button',d).forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===BenLoc.wxMode))}};
 document.addEventListener('click',e=>{if(!d.contains(e.target)&&!pan.hidden){pan.hidden=true;pill.setAttribute('aria-expanded',false)}});pill.onclick=()=>{const o=pan.hidden;pan.hidden=!o;pill.setAttribute("aria-expanded",o);mark()};
 d.addEventListener("click",e=>{const b=e.target.closest(".dm-r button");if(!b)return;const k=b.parentNode.dataset.k,v=b.dataset.v;
  if(k==="l"){locSay=true;window.BenLoc&&BenLoc.setPreset(v==="auto"?null:v)}else if(k==="w"){locSay=true;window.BenLoc&&BenLoc.setWx(v==="live"?null:v)}else if(k==="p")demoPersona(v);else{timeOverride=v==="auto"?null:v;ss.time=timeOverride;ssave();applyTime();say(timeLine(),true)}setTimeout(mark,60)});
 window.BenDemo={persona:demoPersona,time:v=>{timeOverride=v;applyTime()}}}
/* ---------- the concierge character ---------- */
const mood=()=>late()?"night":(intent||"none");
const ACC={none:"#ededed",sell:"#cdb27a",buy:"#eba57f",browse:"#9fc8b6",night:"#a3adff"};
let cm,bub,bt,ba,av,lastSay=0,count=0,dismiss=0,hideT=0,quiet=!!ss.hush;
function buildAvatar(){cm=document.createElement("div");cm.className="cm";cm.innerHTML=
 '<div class="cm-bub" role="status" aria-live="polite" hidden><button class="cm-x" type="button" aria-label="Dismiss">×</button><p class="cm-t"></p><div class="cm-a"></div></div>'+
 '<button class="cm-av" type="button" aria-label="Open Ben\'s AI concierge"><span class="cm-glow"></span><svg viewBox="0 0 64 64" aria-hidden="true">'+
 '<rect class="cm-body" x="6" y="6" width="52" height="52" rx="26"/><rect class="cm-line" x="9.5" y="9.5" width="45" height="45" rx="22.5"/>'+
 '<g class="cm-cheeks"><circle cx="18" cy="38" r="4"/><circle cx="46" cy="38" r="4"/></g>'+
 '<g class="cm-eyes"><g class="cm-eye"><ellipse cx="24" cy="29" rx="3.2" ry="4.2"/></g><g class="cm-eye"><ellipse cx="40" cy="29" rx="3.2" ry="4.2"/></g></g>'+
 '<path class="cm-happy" d="M20.5 30q3.5-4.5 7 0M36.5 30q3.5-4.5 7 0"/>'+
 '<path class="cm-mouth" d="M26 39.5q6 5 12 0"/>'+
 '<path class="cm-tie" d="M28 49l4 2.2 4-2.2v4.6l-4-2.2-4 2.2z"/>'+
 '<g class="cm-moon"><path d="M51 4.5a6.5 6.5 0 1 0 6.8 8.6 5.2 5.2 0 1 1-6.8-8.6z"/><circle cx="44" cy="5" r=".9"/><circle cx="60" cy="20" r=".8"/></g>'+
 '<g class="cm-shades"><rect x="17" y="24.5" width="13" height="8" rx="2.5"/><rect x="34" y="24.5" width="13" height="8" rx="2.5"/><path d="M30 27.5h4"/></g>'+'<g class="cm-beanie"><path d="M12.5 21q19.5-24 39 0z"/><rect x="11" y="18.5" width="42" height="5.5" rx="2.75"/><circle cx="32" cy="5.5" r="3.4"/></g>'+'<g class="cm-umb"><path d="M38 9a13 13 0 0 1 26 0z"/><path class="cm-umb-h" d="M51 9v11q0 3-3 3"/></g>'+'<g class="cm-spark"><path d="M53 8l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z"/></g>'+
 '</svg></button>';
 body.appendChild(cm);bub=$(".cm-bub",cm);bt=$(".cm-t",cm);ba=$(".cm-a",cm);av=$(".cm-av",cm);
 $(".cm-x",cm).onclick=e=>{e.stopPropagation();hide();dismiss++;lastSay=Date.now()+25000;if(dismiss>=2){quiet=true;ss.hush=1;ssave()}};
 av.onclick=()=>{hide();chatReady(c=>c.open())};
 av.addEventListener("dblclick",e=>{e.preventDefault();expr("wink");say({t:"A double tap. Very efficient. Very New York.",x:"wink"},true)});
 bub.addEventListener("mouseenter",()=>clearTimeout(hideT));bub.addEventListener("mouseleave",()=>{hideT=setTimeout(hide,4000)});
 ba.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;hide();run(b._a)});
 if(!reduce&&!coarse)addEventListener("pointermove",e=>{const r=av.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/400)*2.2;cm.style.setProperty("--ex",(dx/d*k).toFixed(2)+"px");cm.style.setProperty("--ey",(dy/d*k).toFixed(2)+"px")},{passive:true});
 if(!reduce)(function blink(){setTimeout(()=>{cm.classList.add("blink");setTimeout(()=>cm.classList.remove("blink"),160);blink()},3200+Math.random()*4200)})();
 paintAvatar()}
function paintAvatar(){if(!cm)return;const m=mood();cm.dataset.mood=m;cm.dataset.sec=secKey(curChap());const la=window.BenLoc&&BenLoc.accent&&BenLoc.accent(),acc=m==="night"?ACC.night:(la||ACC[m]);cm.style.setProperty("--acc",acc);html.style.setProperty("--loc-acc",la||"#f6c343");const w=window.BenLoc&&BenLoc.wx&&BenLoc.wx.nyc;cm.dataset.wx=w&&w.k?(w.k==="storm"?"rain":w.k==="clear"&&w.day?"sun":w.k):"";
 const r=$(".cm-body",cm),l=$(".cm-line",cm),rx={none:26,sell:10,buy:26,browse:18,night:26}[m];r.setAttribute("rx",rx);l.setAttribute("rx",Math.max(0,rx-3.5));
 if(!reduce){cm.classList.remove("morph");void cm.offsetWidth;cm.classList.add("morph")}}
let exT=0;function expr(x){if(!cm)return;cm.dataset.x=x||"";clearTimeout(exT);if(x)exT=setTimeout(()=>{cm.dataset.x=""},x==="wink"?900:2600)}
function hide(){if(!bub)return;bub.classList.remove("on");clearTimeout(hideT);setTimeout(()=>{if(!bub.classList.contains("on"))bub.hidden=true},reduce?0:320)}
function say(o,force){if(!cm||!o)return false;const now=Date.now();
 if(window.BenChat&&window.BenChat.isOpen&&window.BenChat.isOpen())return false;if(html.classList.contains("menu-open"))return false;
 if(!force&&(quiet||now-lastSay<22000||count>=7))return false;
 lastSay=now;count++;bt.textContent=o.t;ba.innerHTML="";(o.a||[]).forEach(([lab,a])=>{const b=document.createElement("button");b.type="button";b.textContent=lab;b._a=a;ba.appendChild(b)});
 bub.hidden=false;requestAnimationFrame(()=>bub.classList.add("on"));expr(o.x||"talk");clearTimeout(hideT);hideT=setTimeout(hide,o.a&&o.a.length?11000:8000);return true}
/* lines */
function helloLine(){const m=mood(),p=period();const cl=window.BenLoc&&BenLoc.cityLine&&BenLoc.cityLine();
 if(cl){const lab={near:"Homes near me",tour:"Plan a tour",move:"Moving to New York",homes:"See the homes"};return{t:cl,a:BenLoc.act().map(k=>[lab[k],k]),x:"happy"}}
 if(m==="night")return{t:"Up late? So is New York. I'm Ben's AI concierge, and I don't sleep either.",a:[["Buying","buy"],["Selling","sell"],["Just looking","browse"]]};
 const t={morning:"Good morning. Coffee first, then apartments.",day:"Hello. I'm Ben's AI concierge, here if you need me.",golden:"Golden hour. The best light for looking at homes.",night:"Good evening. The city looks good from up here."}[p];
 if(intent==="sell")return{t:t+" Curious what your home would bring?",a:[["What's my home worth?","value"]]};
 if(intent==="buy")return{t:t+" Want to see something in person?",a:[["Plan a tour","tour"],["Homes available","homes"]]};
 if(intent==="browse")return{t:t+" Take your time. I'll remember what you like.",a:[["Start the tour","next"]]};
 return{t:t+" Buying, selling, or just looking?",a:[["Buying","buy"],["Selling","sell"],["Just looking","browse"]]}}
function returnLine(){const h=st.homes.slice(-1)[0];
 if(h&&HOMES[h])return{t:"Welcome back. Last time you were looking at "+HOMES[h].n+". Want to pick up there?",a:HOMES[h].av?[["Plan a tour","tour"],["Ask about it",["ask",HOMES[h].k]]]:[["Ask about it",["ask",HOMES[h].k]],["What's mine worth?","value"]],x:"happy"};
 return{t:"Welcome back. Good to see you again.",a:st.lastY?[["Pick up where I left off","resume"]]:[["Start the tour","next"]],x:"happy"}}
function timeLine(){return{t:{morning:"Morning light. Everything looks a little more possible.",day:"Midday. Bright, honest light for honest pricing.",golden:"Golden hour. Manhattan's most flattering angle.",night:"Night mode. The city that never sleeps, and apparently neither do we."}[period()],x:"happy"}}
const secKey=c=>(c||"").replace(/^\d+ \/ /,"").toLowerCase().split(" ")[0]||"top";
function chapLine(c){const k=secKey(c),m=mood(),avFirst=intent==="buy";
 const L={
  terrace:{sell:"Twenty-plus years of doormen, supers and board members. That network is what you hire.",buy:"Ben knows which buildings actually have outdoor space. Ask him.",night:"Terraces look even better after dark. Just saying.",any:"Doormen, supers, board members. Ben knows them by name."},
  living:{sell:"\"Good or bad, I am direct.\" Useful words when you're setting a price.",buy:"Ben can guide every step, or let you sit back until it's time to decide.",night:"Loyal, direct, and awake at this hour? That's two out of three for me.",any:"Loyalty is Ben's motto. Short answers are mine."},
  kitchen:avFirst?{any:"These are on the market now. Want to see one in person?",a:[["Plan a tour","tour"]]}:{sell:"Ben represented the seller on each of these. Curious what yours would bring?",any:"Recent sales tell you what buildings really trade for.",a:intent==="sell"?[["What's my home worth?","value"]]:[["Ask about one",["ask","Recent sales"]]]},
  dining:avFirst?{any:"Recent sales on the Upper East Side, all with Ben representing the seller.",a:[["Ask about them",["ask","Recent sales"]]]}:{sell:"These are listed by Ben right now. Yours could be next.",buy:"Listed by Ben. Want to see one?",any:"Listed by Ben. Availability changes, so ask him for the current status.",a:intent==="sell"?[["Talk to Ben","call"]]:[["Plan a tour","tour"]]},
  neighborhoods:{any:"Upper East Side, Yorkville, Carnegie Hill. Pick one and I'll tell you what Ben knows.",night:"Yorkville at night, Carnegie Hill by day. Pick a favorite.",a:[["Ask about a neighborhood",["ask","Where does Ben work?"]]]},
  clients:{any:"Fourteen reviews, every one five stars. I'd blush if I could.",x:"happy",a:[["Read them","reviews"]]},
  next:{any:"Nearly the end of the tour. Want Ben to call you?",a:[["Have Ben call me","call"]]},
  contact:{any:"End of the tour. In Ben's words: \"always available, so don't hesitate to call.\"",a:[["Call "+PHONE,"tel"]]}};
 const o=L[k];if(!o)return null;return{t:o[m]||o[intent]||o.any,a:o.a,x:o.x}}
function homeLine(slug){const h=HOMES[slug];if(!h)return null;const saved=st.saved.includes(slug);
 const a=h.av?[["Plan a tour","tour"]]:(intent==="sell"?[["What's mine worth?","value"]]:[]);a.push(["Ask about it",["ask",h.k]]);if(!saved)a.push(["Save",()=>{pushU(st.saved,slug,12);save();say({t:"Saved "+h.n+". I'll remember it.",x:"happy"},true)}]);
 return{t:h.line,a}}
function idleLine(){const m=mood();
 if(m==="night")return{t:"It's late. Save your place and I'll remember it tomorrow.",a:[["Save for later","save"]]};
 if(intent==="sell")return{t:"No rush. A home value request takes about a minute when you're ready.",a:[["What's my home worth?","value"]]};
 if(intent==="buy")return{t:"Want me to ask Ben to line up a few homes for a tour?",a:[["Plan a tour","tour"]]};
 return{t:"Take your time. Manhattan wasn't built in a day either.",a:[["Save for later","save"]]}}
/* ---------- context for the chat (used by chat.js on open) ---------- */
window.BenDyn={
 chatContext(){const m=mood(),g=[];const x=window.BenLoc&&BenLoc.ctx;
  g.push({sell:"Hello. I'm Ben Getman's AI concierge.",buy:"Hi there. I'm Ben Getman's AI concierge.",browse:"Hi, I'm Ben Getman's AI concierge.",night:"Hi, night owl. I'm Ben Getman's AI concierge.",none:"Hi, I'm Ben Getman's AI concierge."}[m]);
  const hs=st.homes.slice(-2).filter(h=>HOMES[h]).map(h=>HOMES[h].n);
  const chs=st.viewed.slice(-3).map(c=>c.replace(/^\d+ \/ /,"")).filter(c=>!/manhattan|contact/i.test(c));
  if(x&&(x.kind==="us"||x.kind==="intl")&&x.city)g.push("Hello to "+x.city+". If you're planning a move to New York, I can help you start with the right building.");else if(x&&(x.kind==="manhattan"||x.kind==="nyc"))g.push("Looks like you're nearby"+(x.hood?", around "+x.hood:"")+". I can point you to Ben's homes closest to you.");
  if(hs.length)g.push("I see you were looking at "+hs.join(" and ")+". Want details, a tour, or something similar?");
  else if(chs.length)g.push("You've toured "+chs.join(", ").toLowerCase()+" so far.");
  g.push(intent==="sell"?"I can start a home value request, walk you through Ben's recent sales, or have him call you.":intent==="buy"?"I can tell you what's available, set up a tour, or share what Ben knows about a building.":"I can walk you through Ben's sales and listings, the neighborhoods he works in, or set up a call.");
  const sugg=intent==="sell"?["What's my home worth?","Recent sales","What do clients say?","Talk to Ben"]:intent==="buy"?["Homes available now","Plan a tour","Where does Ben work?","Talk to Ben"]:["Recent sales","Homes available now","Where does Ben work?","What do clients say?","Talk to Ben"];
  hs.slice(-1).forEach(n=>sugg.unshift(n));if(x&&(x.kind==="us"||x.kind==="intl"))sugg.unshift("I'm moving to New York");return{greet:g,sugg}},
 act:k=>run(k),onLead(t){st.leads.push({t,at:Date.now()});save()},
 setIntent:(i)=>setIntent(i,"choice"),state:()=>({intent,src,returning,period:period(),late:late(),mood:mood(),st})};
/* ---------- observe the visitor ---------- */
const chapEl=$("#chap");const curChap=()=>chapEl?chapEl.textContent.trim():"";
let chapSince=Date.now(),chapSaid={},lastC="";
function onChap(){const c=curChap();if(c===lastC)return;lastC=c;chapSince=Date.now();if(c&&!/^01/.test(c)){pushU(st.viewed,c,10);st.lastChap=c;st.lastY=scrollY;save()}if(cm){cm.dataset.sec=secKey(c);if(/clients/i.test(c))expr("happy")}}
let lastInput=Date.now(),idleSaid=0,bottomSaid=false;
["pointermove","keydown","wheel","touchstart","scroll"].forEach(ev=>addEventListener(ev,()=>{lastInput=Date.now()},{passive:true}));
let scoreB=0,scoreS=0;
function signal(kind,w){if(intent&&src!=="referrer")return;kind==="buy"?scoreB+=w:scoreS+=w;
 if(scoreB>=2&&scoreB>scoreS)setIntent("buy","inferred");else if(scoreS>=2&&scoreS>scoreB)setIntent("sell","inferred")}
document.addEventListener("click",e=>{const a=e.target.closest("a,button");if(!a||a.closest(".cm,.dm,.bc-panel"))return;
 const label=(a.textContent||"").trim().slice(0,40);if(st.clicks.length<12){st.clicks.push(label);save()}
 const slug=slugOf(a.getAttribute("href"));if(slug){pushU(st.homes,slug,6);save();signal(HOMES[slug].av?"buy":"sell",HOMES[slug].av?2:1)}
 const h=a.getAttribute("href")||"";if(/#homes$/.test(h))signal("buy",1);if(/#reviews$/.test(h))signal("sell",.5)},true);
/* hero + section buttons */
$$("#dyn-primary,#dyn-secondary,#dyn-area").forEach(b=>b.addEventListener("click",e=>{const k=b.dataset.act;if(!k)return;if(k==="tel")return;e.preventDefault();e.stopPropagation();run(k)}));
$$("#dyn-ask button").forEach(b=>b.addEventListener("click",()=>setIntent(b.dataset.intent,"choice")));
/* listing hover */
let hovT=0;document.addEventListener("pointerover",e=>{const a=e.target.closest&&e.target.closest("a.hl,a.lcard");if(!a||coarse)return;clearTimeout(hovT);const slug=slugOf(a.getAttribute("href"));if(!slug)return;
 hovT=setTimeout(()=>{pushU(st.homes,slug,6);save();if(Date.now()-lastSay>9000)say(homeLine(slug),true);if(cm)cm.dataset.x="look"},1100)});
document.addEventListener("pointerout",e=>{if(e.target.closest&&e.target.closest("a.hl,a.lcard"))clearTimeout(hovT)});
/* NYC easter eggs: type "nyc" anywhere outside a field; a taxi crosses at the end of the tour */
let keys="";addEventListener("keydown",e=>{if(e.target.closest&&e.target.closest("input,textarea"))return;keys=(keys+e.key.toLowerCase()).slice(-12);
 if(keys.endsWith("nyc")){skyline();say({t:"The city that never sleeps says hello.",x:"happy"},true)}
 if(keys.endsWith("taxi")){taxi(true)}});
function skyline(){if(reduce)return;let s=$(".egg-sky");if(!s){s=document.createElement("div");s.className="egg-sky";s.setAttribute("aria-hidden","true");
 s.innerHTML='<svg viewBox="0 0 600 80" preserveAspectRatio="xMidYMax meet"><path d="M0 80V58h22V44h16v14h14V30h10V18h4v12h10v50h12V52h18v-8h10v36h16V36l9-14 9 14v44h14V48h20v32h10V26h6V8h3V0h2v8h3v18h6v54h14V40h22v40h12V56h16V34h18v46h10V50h14v30h16V44h12v-12h6v12h12v36h20V58h18v22h16V46h20v34h14V62h24v18z"/></svg><i></i><i></i><i></i><i></i><i></i><i></i>';body.appendChild(s)}
 s.classList.remove("on");void s.offsetWidth;s.classList.add("on")}
function taxi(force){if(reduce&&!force)return;const t=document.createElement("div");t.className="egg-taxi";t.setAttribute("aria-hidden","true");
 t.innerHTML='<svg viewBox="0 0 64 24"><path class="tb" d="M6 15c0-3 2-4 5-4l7-5h20l8 5h8c3 0 5 1.5 5 4v3H6z"/><rect class="tl" x="27" y="2.5" width="9" height="3.5" rx="1"/><path class="tw" d="M20 7.6h7.5v3.4H16.5zM30 7.6h7l5 3.4H30z"/><circle class="tc" cx="18" cy="18.5" r="3.6"/><circle class="tc" cx="49" cy="18.5" r="3.6"/></svg>';
 body.appendChild(t);setTimeout(()=>t.remove(),9000)}
/* ---------- loop ---------- */
function tick(){onChap();const now=Date.now(),open=window.BenChat&&window.BenChat.isOpen&&window.BenChat.isOpen();if(open){lastInput=now;return}
 const c=lastC;if(c&&!/^01/.test(c)&&now-chapSince>5500&&!chapSaid[c]&&now-lastInput>1500){const o=chapLine(c);if(o&&say(o))chapSaid[c]=1}
 if(now-lastInput>26000&&now-idleSaid>90000){if(say(idleLine()))idleSaid=now}
 const foot=$(".foot");if(foot&&!bottomSaid&&foot.getBoundingClientRect().top<innerHeight*.85){bottomSaid=true;taxi();if(!chapSaid["08 / Contact"]){chapSaid["08 / Contact"]=1;say(chapLine("08 / Contact"),true)}}}
/* ---------- detail pages ---------- */
function detailInit(){const slug=slugOf(location.pathname.replace(/^.*\//,"homes/"));if(slug){pushU(st.homes,slug,6);save();if(HOMES[slug].av)signal("buy",2)}
 setTimeout(()=>{if(slug)say({t:HOMES[slug].av?"Like what you see? Ben can show it to you in person.":"Sold, with Ben representing the seller. Curious about similar homes, or what yours would bring?",a:HOMES[slug].av?[["Plan a tour","tour"],["Ask about it",["ask",HOMES[slug].k]]]:[["Ask about it",["ask",HOMES[slug].k]],["What's mine worth?","value"]]},true)},4500)}
/* ---------- boot ---------- */
let locSay=false;
document.addEventListener("benloc",()=>{if(!isHome){paintAvatar();return}transition(()=>{applyCopy();paintAvatar()});if(locSay){locSay=false;setTimeout(()=>say(helloLine(),true),400)}});
function boot(){if(window.BenLoc&&isHome&&!window.BenLoc.ctx){html.classList.add("loc-wait");const e=$("#dyn-eyebrow");if(e)e.textContent="Tuning in to where you are";setTimeout(()=>{if(html.classList.contains("loc-wait")){html.classList.remove("loc-wait");applyCopy()}},4000)}
 if(persona0&&isHome&&["buyer","seller","browsing"].includes(persona0)){intent={buyer:"buy",seller:"sell",browsing:"browse"}[persona0];src="demo"}
 if(persona0==="returning"&&isHome){returning=true;if(!st.homes.length)st.homes=["325-e-79th-st-1a"];if(!st.lastChap)st.lastChap="05 / Neighborhoods";if(!intent){intent="buy";src="memory"}}
 html.dataset.time=period();html.classList.toggle("dyn-late",late());
 if(isHome)applyCopy();buildAvatar();buildDemo();
 if(isHome){const hi=()=>say(returning?returnLine():helloLine(),true);if(innerWidth<=640){/* phones: wait until the hero is scrolled, so the bubble never covers the hero buttons */const w=()=>{if(scrollY>innerHeight*.5){removeEventListener('scroll',w);setTimeout(hi,600)}};addEventListener('scroll',w,{passive:true})}else setTimeout(hi,returning?2200:3800);setInterval(tick,700)}else{detailInit();setInterval(tick,1000)}
 window.__dyn=()=>({intent,src,returning,period:period(),mood:mood(),count,quiet,loc:window.BenLoc&&BenLoc.ctx&&{kind:BenLoc.ctx.kind,city:BenLoc.ctx.city,hood:BenLoc.ctx.hood,src:BenLoc.ctx.src},wx:window.BenLoc&&BenLoc.wx,fx:window.BenLoc&&BenLoc.fx})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
