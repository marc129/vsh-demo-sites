/* Ben Getman | scroll-scrubbed film (frame sequence on canvas), reveals, form. */
(function(){
const html=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const N=451;
/* smooth scroll (desktop wheel only; touch keeps native momentum) */
let lenis=null;
if(window.Lenis&&!reduce){lenis=new Lenis({lerp:.085,smoothWheel:true,syncTouch:false});window.__lenis=lenis;
 document.querySelectorAll('a[href^="#"],a[href*="index.html#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href').split('#')[1];const t=id&&document.getElementById(id);if(t&&location.pathname.split('/').pop()!=='homes'&&document.body.classList.contains('home')){e.preventDefault();lenis.scrollTo(t,{offset:-10,duration:1.6})}}))}
/* film */
const cv=document.getElementById('film'),poster=document.getElementById('poster');
let ctx,imgs=[],set='d',cur=0,target=0,lastDrawn=-1,cw=0,ch=0;
function pickSet(){return (innerWidth/innerHeight<.9||innerWidth<700)?'m':'d'}
function src(i){return 'media/f/'+set+'/'+String(i+1).padStart(3,'0')+'.webp'}
function load(){imgs=new Array(N);const order=[],seen=new Set();
 [32,16,8,4,2,1].forEach(s=>{for(let i=0;i<N;i+=s)if(!seen.has(i)){seen.add(i);order.push(i)}});if(!seen.has(N-1))order.push(N-1);
 let k=0,live=0;const MAX=6;
 const next=()=>{while(live<MAX&&k<order.length){const i=order[k++];const im=new Image();im.decoding='async';live++;
  im.onload=()=>{imgs[i]=im;live--;if(i===0||Math.abs(i-Math.round(cur))<20)lastDrawn=-1;next()};im.onerror=()=>{live--;next()};im.src=src(i)}};next()}
function size(){const d=Math.min(devicePixelRatio||1,2);cw=cv.width=Math.round(innerWidth*d);ch=cv.height=Math.round(innerHeight*d);lastDrawn=-1}
function nearest(i){if(imgs[i])return imgs[i];for(let o=1;o<N;o++){if(imgs[i-o])return imgs[i-o];if(imgs[i+o])return imgs[i+o]}return null}
function draw(f){const i=Math.max(0,Math.min(N-1,Math.round(f)));const im=nearest(i);if(!im)return;
 const iw=im.naturalWidth,ih=im.naturalHeight,s=Math.max(cw/iw,ch/ih),w=iw*s,h=ih*s;
 ctx.drawImage(im,(cw-w)/2,(ch-h)/2,w,h);if(poster&&!poster.classList.contains('gone'))poster.classList.add('gone')}
if(cv){ctx=cv.getContext('2d',{alpha:false});set=pickSet();if(set==='m'&&poster)poster.src='media/poster-m.jpg';size();load();
 let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const s=pickSet();size();if(s!==set){set=s;load()}},150)})}

/* Ben cutout: materializes bout of the night, burns away to light and dust as the camera enters, reappears on later beats. Scroll driven. */
const benEl=document.getElementById('ben'),benImg=document.getElementById('benimg'),dust=document.getElementById('bendust'),fx=document.getElementById('benfx');
let pts=null,dctx=null,fctx=null,bsrc=null,thr=null,FW=0,FH=0,bout=null,lastV=-1;
function vnoise(W,H,cell){const gw=Math.ceil(W/cell)+2,gh=Math.ceil(H/cell)+2,g=new Float32Array(gw*gh).map(()=>Math.random()),o=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const fx_=x/cell,fy=y/cell,ix=fx_|0,iy=fy|0,tx=fx_-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
  const a=g[iy*gw+ix],b=g[iy*gw+ix+1],c=g[(iy+1)*gw+ix],d=g[(iy+1)*gw+ix+1];o[y*W+x]=a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}return o}
function buildBen(){if(!benImg||reduce||!fx)return;FW=360;FH=Math.round(FW*benImg.naturalHeight/benImg.naturalWidth);
 const c=document.createElement('canvas');c.width=FW;c.height=FH;const x=c.getContext('2d');x.drawImage(benImg,0,0,FW,FH);
 try{bsrc=x.getImageData(0,0,FW,FH)}catch(e){return}
 const n1=vnoise(FW,FH,18),n2=vnoise(FW,FH,5);thr=new Float32Array(FW*FH);
 for(let y=0;y<FH;y++)for(let i=0;i<FW;i++){const k=y*FW+i;const dx=(i/FW-.52)/.62,dy=(y/FH-.36)/.75,rc=1-Math.min(1,Math.sqrt(dx*dx+dy*dy));thr[k]=.58*rc+.28*n1[k]+.14*n2[k]}
 fx.width=FW;fx.height=FH;fctx=fx.getContext('2d');bout=fctx.createImageData(FW,FH);
 pts=[];const d=bsrc.data;for(let k=0;k<FW*FH;k+=3){if(d[k*4+3]>150&&Math.random()<.5){const y=(k/FW)|0,i=k%FW;pts.push({x:i/FW,y:y/FH,t:thr[k],c:`${d[k*4]},${d[k*4+1]},${d[k*4+2]}`,vx:(Math.random()-.4)*.35,vy:-(.15+Math.random()*.5),s:.7+Math.random()*1.5,w:Math.random()<.35})}}
 dctx=dust.getContext('2d')}
if(benImg){benImg.complete&&benImg.naturalWidth?buildBen():benImg.addEventListener('load',buildBen)}
const bell=(d,a,b)=>{d=Math.abs(d);return d<=a?1:d>=b?0:1-(d-a)/(b-a)};
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
let benBorn=0;
function benVis(){const vh=innerHeight;let v=1-Math.min(1,Math.max(0,(scrollY-vh*.3)/(vh*.85)));
 const born=Math.min(1,(performance.now()-benBorn)/2200);v=Math.min(v,ease(born));
 document.querySelectorAll('[data-ben]').forEach(s=>{const r=s.getBoundingClientRect();const d=(r.top+r.height/2-vh/2)/vh;v=Math.max(v,bell(d,.12,.55))});return Math.max(0,Math.min(1,v))}
function benFrame(){if(!benEl)return;if(!benBorn&&benImg&&benImg.complete)benBorn=performance.now();if(!benBorn)return;
 const v=benVis();if(Math.abs(v-lastV)<.002)return;lastV=v;const u=1-v;
 if(reduce||!fctx){benEl.style.opacity=v.toFixed(3);return}
 benEl.style.opacity=v>0.001?1:0;
 const mob=innerWidth<=640;benEl.style.transform=(mob?'translateX(50%) ':'')+`translateY(${(-u*3).toFixed(2)}vh) scale(${(1+u*.04).toFixed(4)})`;
 const full=v>.998;benImg.style.opacity=full?1:0;fx.style.opacity=full?0:1;
 if(!full){const T=u*1.08-.04,G=.035,d=bsrc.data,o=bout.data;
  for(let k=0,n=FW*FH;k<n;k++){const j=k*4,a=d[j+3];if(!a){o[j+3]=0;continue}const t=thr[k];
   if(t<T){o[j+3]=0}else if(t<T+G){const e=1-(t-T)/G;o[j]=255;o[j+1]=226+e*20|0;o[j+2]=190+e*50|0;o[j+3]=a*(0.35+.5*e)}
   else{o[j]=d[j];o[j+1]=d[j+1];o[j+2]=d[j+2];o[j+3]=a}}
  fctx.putImageData(bout,0,0)}
 const W=dust.width=Math.round(dust.clientWidth*Math.min(devicePixelRatio,2)),Hh=dust.height=Math.round(dust.clientHeight*Math.min(devicePixelRatio,2));
 if(!full&&u<.999){const T=u*1.08-.04,ox=W*(.25/1.5),oy=Hh*(.25/1.35),iw=W/1.5,ih=Hh/1.35,sc=W/600;dctx.globalCompositeOperation='lighter';
  for(const p of pts){const k=(T-p.t)/.38;if(k<=0||k>=1)continue;const e=Math.pow(k,1.25),x=ox+(p.x+p.vx*e)*iw,y=oy+(p.y+p.vy*e)*ih,al=(1-k)*.9;
   dctx.fillStyle=p.w?`rgba(255,236,210,${al.toFixed(3)})`:`rgba(${p.c},${al.toFixed(3)})`;const s=p.s*sc*(p.w?1.3:1);dctx.fillRect(x,y,s,s)}}}
/* scroll state */
const nav=document.querySelector('.nav'),bar=document.getElementById('meterbar'),chap=document.getElementById('chap');
const chs=[...document.querySelectorAll('[data-chap]')],pars=[...document.querySelectorAll('[data-par]')];
function prog(){const max=document.documentElement.scrollHeight-innerHeight;return max>0?Math.min(1,Math.max(0,scrollY/max)):0}
let lastChap='';
function frame(t){if(lenis)lenis.raf(t);if(html.classList.contains("bc-open")){requestAnimationFrame(frame);return}
 const p=prog();
 /* film ends as the contact section arrives */
 const end=document.getElementById('contact');let fp=p;
 if(end){const stop=end.offsetTop-innerHeight*.2;fp=Math.min(1,Math.max(0,scrollY/stop))}
 target=fp*(N-1);cur+= (target-cur)*(reduce?1:.14);if(Math.abs(target-cur)<.01)cur=target;
 if(ctx){const r=Math.round(cur);if(r!==lastDrawn){draw(cur);lastDrawn=r}}
 benFrame();
 if(bar)bar.style.width=(p*100).toFixed(2)+'%';
 if(nav)nav.classList.toggle('solid',scrollY>innerHeight*.6);
 if(chap){let c=chs[0];for(const s of chs){if(s.getBoundingClientRect().top<innerHeight*.55)c=s}const v=c&&c.dataset.chap;if(v&&v!==lastChap){lastChap=v;chap.textContent=v}}
 if(!reduce)for(const el of pars){const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)continue;const d=(r.top+r.height/2-innerHeight/2)/innerHeight;el.style.translate='0 '+(d*-60).toFixed(1)+'px'}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
/* reveals */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
document.querySelectorAll('[data-r]').forEach(el=>io.observe(el));
setTimeout(()=>document.querySelectorAll('.hero [data-r],.d-hero [data-r]').forEach(el=>el.classList.add('in')),120);
/* count up */
const fmt=(n,pre)=>(pre||'')+Math.round(n).toLocaleString('en-US');
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,to=+el.dataset.count,pre=el.dataset.pre,t0=performance.now();if(reduce)return;
 const step=t=>{const k=Math.min(1,(t-t0)/1600),v=1-Math.pow(1-k,3);el.textContent=fmt(to*v,pre);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.6});
document.querySelectorAll('[data-count]').forEach(el=>co.observe(el));
/* reviews */
document.querySelectorAll('.rv .more').forEach(b=>b.addEventListener('click',()=>{const f=b.closest('.rv'),o=f.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Show less':'Read the full review';if(lenis)lenis.resize()}));
/* lead form: demo, opens a prefilled email to Ben */
const form=document.getElementById('lead');
if(form)form.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 form.querySelectorAll('[required]').forEach(i=>{const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));i.closest('.fld').classList.toggle('bad',bad);if(bad)ok=false});
 if(!ok)return;const d=new FormData(form);
 const body=`Hi Ben,\n\nI'd like to ${d.get('intent').toLowerCase()}.\n\n${d.get('msg')||''}\n\n${d.get('name')}\n${d.get('email')}\n${d.get('phone')||''}`;
 const m=document.getElementById('mailgo');m.href='mailto:ben@findrealestate.com?subject='+encodeURIComponent('Inquiry from '+d.get('name')+' ('+d.get('intent')+')')+'&body='+encodeURIComponent(body);
 form.querySelector('.ok').hidden=false;form.querySelector('button[type=submit]').textContent='Ready to send';
 try{(window.BEN_LEADS=window.BEN_LEADS||[]).push(Object.fromEntries(d))}catch(_){}})
})();
