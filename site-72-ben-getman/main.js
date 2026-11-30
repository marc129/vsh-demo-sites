/* Ben Getman | scroll is the tour: pinned film (frame sequence on canvas) with timed typographic beats. */
(function(){
const html=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,TOUR=window.TOUR;
let lenis=null;
if(window.Lenis&&!reduce){lenis=new Lenis({lerp:.085,smoothWheel:true,syncTouch:false});window.__lenis=lenis}
/* detail pages: simple reveals */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
document.querySelectorAll('[data-r]').forEach(el=>io.observe(el));
setTimeout(()=>document.querySelectorAll('.d-hero [data-r]').forEach(el=>el.classList.add('in')),120);
if(!TOUR){if(lenis){const f=t=>{lenis.raf(t);requestAnimationFrame(f)};requestAnimationFrame(f)}return}
/* ---------- tour ---------- */
const A0=TOUR.anchors.map(x=>x.slice()),END0=TOUR.end,FADE=.2;let A=A0,END=END0;
let U=html.clientHeight,W0=innerWidth;
const track=document.getElementById('track');
const beats=[...document.querySelectorAll('.beat')].map(el=>({el,a0:+el.dataset.a,b0:+el.dataset.b,a:+el.dataset.a,b:+el.dataset.b,hold:el.hasAttribute('data-hold'),chap:el.dataset.chap,o:-1,ben:el.hasAttribute('data-ben'),appr:!!el.querySelector('.portrait')}));
const flows=[...document.querySelectorAll('.flow')].map(el=>({el,a:+el.dataset.a,b0:+el.dataset.b,chap:el.dataset.chap}));
function layout(){U=html.clientHeight;let tot=0;
 for(const f of flows){f.s=f.a+tot;f.el.style.top=Math.round(f.s*U+innerHeight)+'px';const dur=(innerHeight+f.el.offsetHeight)/U;f.d=dur-(f.b0-f.a);f.e=f.s+dur;tot+=f.d}
 const sh=x=>{let d=0;for(const f of flows)if(x>f.a+1e-6)d+=f.d;return d};
 for(const b of beats){b.a=b.a0+sh(b.a0);b.b=b.b0+sh(b.a0)}
 A=A0.map(([s,v])=>[s+sh(s),v]);END=END0+tot;
 track.style.height=Math.ceil(END*U+innerHeight)+'px';if(lenis)lenis.resize()}
layout();addEventListener('load',layout);if(document.fonts)document.fonts.ready.then(layout);
addEventListener('resize',()=>{if(innerWidth!==W0||Math.abs(html.clientHeight-U)>160){W0=innerWidth;const s=scrollY/U;layout();scrollTo(0,s*U)}});
function go(id){const f=flows.find(x=>x.el.id===id);if(f){const y=f.s*U+innerHeight*.85;lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y);return true}const b=beats.find(x=>x.el.id===id);if(!b)return false;const y=(b.a+FADE+.02)*U;lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y);return true}
document.querySelectorAll('a[href*="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href').split('#')[1];if(id&&go(id)){e.preventDefault();history.replaceState(null,'','#'+id)}}));
if(location.hash)setTimeout(()=>go(location.hash.slice(1)),60);
/* film: frame sequence with a playhead-centered loader. Only frames that are decoded get drawn; the playhead never jumps to a distant stand-in. */
const cv=document.getElementById('film'),poster=document.getElementById('poster');
/* scrub sets (smooth) + rest sets: same crop, same frame times, near 1:1 at full DPR. m9 (900x1542) and mh (1477x2532, Lanczos from the native 1260x2160 centre crop of the 4K film so a 390x844 DPR3 canvas draws 1:1): all 721 source frames. dh4: full 3840x2160 source frames. Each rest frame is the sharpest of its source frame and the two neighbours (only when >15% sharper), baked in at encode time. d19/dh: full frame, 451 frames at 15fps (source frame round(i*1.6)). */
const SETS={d:{dir:'d19',n:451,rest:[{dir:'dh3',w:3200,h:1800},{dir:'dh4',w:3840,h:2160}]},m:{dir:'m9',n:721,rest:[{dir:'mh',w:1477,h:2532}]}};
/* film rect: the rest frame is drawn pixel for pixel (scale exactly 1, integer offsets, no resampling) whenever its cover scale is 0.9 to 1; the scrub frame is drawn into the very same rect so nothing shifts when the sharp frame lands. */
let R={dir:'',x:0,y:0,w:0,h:0,one:false};
function pickRest(){let best=null;const c=set.rest.map(r=>({r,s:Math.max(cw/r.w,ch/r.h)}));
 best=c.find(o=>o.s>=.9&&o.s<=1)||c.filter(o=>o.s>1).pop()||c[0];
 const s=(best.s>=.9&&best.s<=1)?1:best.s,w=Math.round(best.r.w*s),h=Math.round(best.r.h*s);
 R={dir:best.r.dir,x:Math.round((cw-w)/2),y:Math.round((ch-h)/2),w,h,one:s===1}}
const hi=new Map();
function hiGet(i){if(i<0||i>=N)return null;const k=R.dir+'/'+i;let e=hi.get(k);if(e)return e;e={ok:0,i};hi.set(k,e);const im=new Image();im.decoding='async';im.fetchPriority='high';
 im.src='media/f/'+R.dir+'/'+String(i+1).padStart(3,'0')+'.webp';
 (im.decode?im.decode():new Promise((r,j)=>{im.onload=r;im.onerror=j})).then(()=>{e.im=im;e.ok=1;lastKey=''},()=>hi.delete(k));
 if(hi.size>10){for(const [kk,v] of hi){if(Math.abs(v.i-i)>2||!kk.startsWith(R.dir)){hi.delete(kk);if(hi.size<=10)break}}}
 return e}
let atRest=false,lastY=-1,restT=0;let ctx,set,N,imgs,ready,state,cur=0,shown=-1,lastKey='',cw=0,ch=0,dir=1,touch=false,inflight=0,lastTarget=0;
const pickSet=()=>(innerWidth/innerHeight<.9||innerWidth<700)?'m':'d';
const MAXQ=matchMedia('(pointer:coarse)').matches?4:6;
function initSet(k){set=SETS[k];N=set.n;pickRest();hi.clear();imgs=new Array(N);ready=new Uint8Array(N);state=new Uint8Array(N);inflight=0;shown=-1;lastKey='';pump()}
function want(){/* next missing frame: dense window ahead of the playhead in scroll direction, a little behind, then a coarse skeleton, then everything */
 const p=Math.round(cur);
 for(let o=0;o<90;o++){const i=p+dir*o;if(i>=0&&i<N&&!state[i])return i;if(o<16){const j=p-dir*o;if(j>=0&&j<N&&!state[j])return j}}
 for(let s of [24,8,1])for(let o=0;o<N;o+=s){const i=(p+dir*o+N*4)%N;if(!state[i]&&i%s===0)return i}
 for(let i=0;i<N;i++)if(!state[i])return i;return -1}
let hiWait=false;function pump(){while(!hiWait&&inflight<MAXQ){const i=want();if(i<0)return;state[i]=1;inflight++;const k=set;const im=new Image();im.decoding='async';
 im.src='media/f/'+k.dir+'/'+String(i+1).padStart(3,'0')+'.webp';
 const done=ok=>{if(k!==set)return;inflight--;if(ok){imgs[i]=im;ready[i]=1;if(lastKey[0]!=='H')lastKey=''}else state[i]=0;pump()};
 (im.decode?im.decode():new Promise((r,j)=>{im.onload=r;im.onerror=j})).then(()=>done(true),()=>done(false))}}
function size(){const d=Math.min(devicePixelRatio||1,3);cw=cv.width=Math.round(innerWidth*d);ch=cv.height=Math.round(innerHeight*d);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';lastKey='';if(set)pickRest()}
function blit(im,a){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.globalAlpha=a;ctx.drawImage(im,R.x,R.y,R.w,R.h)}
function blitHi(im){ctx.globalAlpha=1;if(R.one){ctx.imageSmoothingEnabled=false;ctx.drawImage(im,R.x,R.y)}else{ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,R.x,R.y,R.w,R.h)}}
function render(f){/* advance toward f only through decoded frames */
 let i=Math.floor(f);if(!ready[i]){const from=shown<0?i:shown,st=i>from?-1:1;let k=i;while(k!==from&&!ready[k])k+=st;if(!ready[k]){let o=1;while(o<N&&!ready[i-o]&&!ready[i+o])o++;if(shown>=0||o>6)return;k=ready[i-o]?i-o:i+o}i=k;f=i}
 if(atRest){i=Math.round(f);if(!ready[i])i=Math.floor(f);f=i;
  const e=hiGet(i);if(e&&e.ok){hiGet(i+1);hiGet(i-1);hiGet(i+2);hiGet(i-2)}
  if(e&&e.ok){const key='H'+i;if(key===lastKey)return;lastKey=key;blitHi(e.im);shown=i;if(poster&&!poster.classList.contains('gone'))poster.classList.add('gone');return}}
 const fr=f-i,j=Math.min(N-1,i+1),blend=fr>.02&&ready[j]&&j!==i;const key=i+':'+(blend?Math.round(fr*20):0);if(key===lastKey)return;lastKey=key;
 blit(imgs[i],1);if(blend)blit(imgs[j],fr);ctx.globalAlpha=1;shown=i;if(poster&&!poster.classList.contains('gone'))poster.classList.add('gone')}
ctx=cv.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';let sk=pickSet();if(sk==='m'&&poster)poster.src='media/poster-m.jpg';size();initSet(sk);setTimeout(()=>hiGet(Math.round(cur)),400);
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const s=pickSet();size();if(SETS[s]!==set){const fr=cur/(N-1);initSet(s);cur=fr*(N-1)}},150)});
addEventListener('touchstart',()=>{touch=true},{passive:true});addEventListener('wheel',()=>{touch=false},{passive:true});
function frameAt(s){/* anchors are in source frames of a 451 frame timeline; return 0..1 */
 let f;if(s<=A[0][0])f=A[0][1];else{f=A[A.length-1][1];for(let i=1;i<A.length;i++){if(s<=A[i][0]){const [s0,f0]=A[i-1],[s1,f1]=A[i];f=f0+(f1-f0)*(s-s0)/(s1-s0);break}}}return f/450}
/* count up: animates each time the stats beat comes into view */
const fmtN=(n,pre)=>(pre||'')+Math.round(n).toLocaleString('en-US');
function countBeat(b,o){const els=b.el.querySelectorAll('[data-count]');if(!els.length)return;
 if(o<.02){b.counted=false;if(!reduce)els.forEach(e=>e.textContent=fmtN(0,e.dataset.pre));return}
 if(b.counted||o<.25)return;b.counted=true;if(reduce){els.forEach(e=>e.textContent=fmtN(+e.dataset.count,e.dataset.pre));return}
 const t0=performance.now(),D=1900;const step=t=>{const k=Math.min(1,(t-t0)/D),v=1-Math.pow(1-k,4);els.forEach(e=>e.textContent=fmtN(+e.dataset.count*v,e.dataset.pre));if(k<1&&b.counted)requestAnimationFrame(step)};requestAnimationFrame(step)}
document.querySelectorAll('.rv .more').forEach(b=>b.addEventListener('click',()=>{const f=b.closest('.rv'),o=f.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Show less':'Read the full review';const y=scrollY;layout();scrollTo(0,y)}));
/* Ben's face (real photo, same size as the Approach portrait): materializes on the hero, burns away to light and dust as the film moves in, reappears on the quote and the close. Placed only where it clears the nav, text boxes, chat launcher and meter. */
const benEl=document.getElementById('ben'),benImg=document.getElementById('benimg'),dust=document.getElementById('bendust'),fx=document.getElementById('benfx');
let dctx=null,fctx=null,bsrc=null,thr=null,FW=0,FH=0,bout=null,pts=null,lastV=-1,benBorn=0,benPos=null,benKey='';
function vnoise(W,H,cell){const gw=Math.ceil(W/cell)+2,gh=Math.ceil(H/cell)+2,g=new Float32Array(gw*gh).map(()=>Math.random()),o=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const fx_=x/cell,fy=y/cell,ix=fx_|0,iy=fy|0,tx=fx_-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
  const a=g[iy*gw+ix],b=g[iy*gw+ix+1],c=g[(iy+1)*gw+ix],d=g[(iy+1)*gw+ix+1];o[y*W+x]=a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}return o}
function buildBen(){if(!benImg||reduce||!fx)return;FW=Math.min(288,benImg.naturalWidth);FH=Math.round(FW*benImg.naturalHeight/benImg.naturalWidth);
 const c=document.createElement('canvas');c.width=FW;c.height=FH;const x=c.getContext('2d');x.drawImage(benImg,0,0,FW,FH);
 try{bsrc=x.getImageData(0,0,FW,FH)}catch(e){return}
 const n1=vnoise(FW,FH,14),n2=vnoise(FW,FH,4);thr=new Float32Array(FW*FH);
 for(let y=0;y<FH;y++)for(let i=0;i<FW;i++){const k=y*FW+i;const dx=(i/FW-.5)/.62,dy=(y/FH-.4)/.75,rc=1-Math.min(1,Math.sqrt(dx*dx+dy*dy));thr[k]=.58*rc+.28*n1[k]+.14*n2[k]}
 fx.width=FW;fx.height=FH;fctx=fx.getContext('2d');bout=fctx.createImageData(FW,FH);
 pts=[];const d=bsrc.data;for(let k=0;k<FW*FH;k+=2){if(d[k*4+3]>150&&Math.random()<.5){const y=(k/FW)|0,i=k%FW;pts.push({x:i/FW,y:y/FH,t:thr[k],c:`${d[k*4]},${d[k*4+1]},${d[k*4+2]}`,vx:(Math.random()-.4)*.35,vy:-(.15+Math.random()*.5),s:.7+Math.random()*1.5,w:Math.random()<.35})}}
 dctx=dust.getContext('2d')}
if(benImg){benImg.complete&&benImg.naturalWidth?buildBen():benImg.addEventListener('load',buildBen)}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const ov=(a,b,m)=>a.l<b.r+m&&a.r>b.l-m&&a.t<b.b+m&&a.b>b.t-m;
function benPlace(src){/* first candidate that clears every visible box and the UI */
 const W=innerWidth,H=innerHeight,S=benEl.offsetWidth,mob=W<=640;
 const blocks=[];const nv=document.querySelector('.nav');if(nv){const r=nv.getBoundingClientRect();blocks.push({l:0,r:W,t:0,b:r.bottom})}
 const fab=document.querySelector('.bc-fab');if(fab){const r=fab.getBoundingClientRect();blocks.push({l:r.left,r:r.right,t:r.top,b:r.bottom})}
 blocks.push({l:0,r:W,t:H-64,b:H});
 for(const b of beats)if(b.o>.02){b.el.querySelectorAll(b.el.classList.contains('b-hero')?'.bi>*':'.bi,.portrait').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)blocks.push({l:r.left,r:r.right,t:r.top,b:r.bottom})})}
 let top=H;for(const b of beats)if(b.o>.02){const r=b.el.querySelector('.bi').getBoundingClientRect();top=Math.min(top,r.top)}const nb=blocks[0].b,above=[W/2-S/2,nb+Math.max(12,(top-nb-S)/2)];
 const pad=parseFloat(getComputedStyle(document.querySelector('.nav')).paddingRight)||24,edge=W-pad-S;
 const cands=mob?[above,[W/2-S/2,nb+16]]:[[W*.83-S/2,H*.42-S/2],[edge,H*.42-S/2],[W*.83-S/2,H*.24],[edge,H*.24],above,[W*.83-S/2,H*.6-S/2]];
 for(const [x,y] of cands){const r={l:x,r:x+S,t:y,b:y+S};if(!blocks.some(b=>ov(r,b,14)))return {x:Math.round(x),y:Math.round(y)}}
 return null}
function benFrame(s){if(!benEl)return;if(!benBorn&&benImg&&benImg.complete&&benImg.naturalWidth)benBorn=performance.now();if(!benBorn)return;
 let v=1-Math.min(1,Math.max(0,(s-.3)/.75));v=Math.min(v,ease(Math.min(1,(performance.now()-benBorn)/2200)));
 let src='hero',appr=0;for(const b of beats){if(b.ben&&b.o>v){v=b.o;src=b.el.dataset.chap+b.a0}if(b.appr)appr=Math.max(appr,b.o)}
 v*=1-Math.min(1,appr*4);v=Math.max(0,Math.min(1,v));
 if(v<.002){benPos=null;benKey=''}else if(!benPos||benKey!==src||benPos.chk++>20){const p=benPlace(src);if(!p){v=0;benPos=null}else{benPos={...p,chk:0};benKey=src}}
 const key=v.toFixed(3)+(benPos?benPos.x+','+benPos.y:'');if(key===lastV)return;lastV=key;const u=1-v;
 if(!benPos){benEl.style.opacity=0;return}
 if(reduce||!fctx){benEl.style.opacity=v.toFixed(3);benEl.style.transform=`translate3d(${benPos.x}px,${benPos.y}px,0)`;return}
 benEl.style.opacity=v>0.001?1:0;
 benEl.style.transform=`translate3d(${benPos.x}px,${(benPos.y-u*14).toFixed(1)}px,0) scale(${(1+u*.04).toFixed(4)})`;
 const full=v>.998;benImg.style.opacity=full?1:0;fx.style.opacity=full?0:1;
 if(!full){const T=u*1.08-.04,G=.035,d=bsrc.data,o=bout.data;
  for(let k=0,n=FW*FH;k<n;k++){const j=k*4,a=d[j+3];if(!a){o[j+3]=0;continue}const t=thr[k];
   if(t<T){o[j+3]=0}else if(t<T+G){const e=1-(t-T)/G;o[j]=255;o[j+1]=226+e*20|0;o[j+2]=190+e*50|0;o[j+3]=a*(0.35+.5*e)}
   else{o[j]=d[j];o[j+1]=d[j+1];o[j+2]=d[j+2];o[j+3]=a}}
  fctx.putImageData(bout,0,0)}
 const W=dust.width=Math.round(dust.clientWidth*Math.min(devicePixelRatio,2)),Hh=dust.height=Math.round(dust.clientHeight*Math.min(devicePixelRatio,2));
 if(!full&&u<.999){const T=u*1.08-.04,ox=W*(.25/1.5),oy=Hh*(.25/1.35),iw=W/1.5,ih=Hh/1.35,sc=W/220;dctx.globalCompositeOperation='lighter';
  for(const p of pts){const k=(T-p.t)/.38;if(k<=0||k>=1)continue;const e=Math.pow(k,1.25),x=ox+(p.x+p.vx*e)*iw,y=oy+(p.y+p.vy*e)*ih,al=(1-k)*.9;
   dctx.fillStyle=p.w?`rgba(255,236,210,${al.toFixed(3)})`:`rgba(${p.c},${al.toFixed(3)})`;const z=p.s*sc*(p.w?1.3:1);dctx.fillRect(x,y,z,z)}}}
/* loop */
const bar=document.getElementById('meterbar'),chap=document.getElementById('chap');let lastChap='';
function loop(t){if(lenis)lenis.raf(t);
 if(!html.classList.contains('bc-open')){
 const s=Math.max(0,scrollY/U);
 const target=frameAt(s)*(N-1);if(target!==lastTarget){dir=target>lastTarget?1:-1;lastTarget=target}
 const k=reduce?1:(touch?.6:.3);cur+=(target-cur)*k;if(Math.abs(target-cur)<.02)cur=target;
 if(scrollY!==lastY||cur!==target){lastY=scrollY;restT=t}atRest=t-restT>140;if(atRest!==html.classList.contains('film-rest'))html.classList.toggle('film-rest',atRest);if(!atRest&&t-restT>40&&Math.abs(target-cur)<.6)hiGet(Math.round(target));
 render(Math.max(0,Math.min(N-1,cur)));{const he=(atRest||t-restT>40)&&hi.get(R.dir+'/'+Math.round(cur));hiWait=!!(he&&!he.ok);if(inflight<MAXQ)pump()}
 let act=null;
 for(const b of beats){let o;if(s<b.a||s>b.b&&!b.hold)o=0;else{const i=Math.min(1,(s-b.a)/FADE),e=b.hold?1:Math.min(1,(b.b-s)/FADE);o=Math.max(0,Math.min(i,e))}
  if(b.a===0)o=s<=b.b?Math.min(1,(b.b-s)/FADE):0;
  if(o>.5)act=b;
  if(Math.abs(o-b.o)>.003||(o===0&&b.o!==0)||(o===1&&b.o!==1)){b.o=o;const q=reduce?0:(1-o);const dir=(s<b.a+FADE)?1:-1;
   b.el.style.opacity=o.toFixed(3);b.el.style.transform=q?`translate3d(0,${(q*dir*34).toFixed(1)}px,0)`:'none';
   b.el.classList.toggle('on',o>.05);countBeat(b,o)}}
 benFrame(s);
 if(!act)for(const f of flows)if(s>f.s+.6&&s<f.e-.3)act=f;
 if(act&&act.chap!==lastChap){lastChap=act.chap;chap.textContent=act.chap}
 bar.style.width=(Math.min(1,s/END)*100).toFixed(2)+'%';
 html.classList.toggle('bc-hide',s<1.0);
}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.__beats=()=>beats.map(b=>[b.el.dataset.chap,+b.a.toFixed(3),+b.b.toFixed(3),b.ben,b.appr]);
window.__ben=()=>{const r=benEl.getBoundingClientRect();return {v:lastV,op:getComputedStyle(benEl).opacity,fx:fx?getComputedStyle(fx).opacity:null,box:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],w:benEl.offsetWidth,h:benEl.offsetHeight,pos:benPos}};
window.__film=()=>({hi:lastKey[0]==='H',key:lastKey,rest:R,atRest,cw,ch,shown,cur:+cur.toFixed(2),N,loaded:ready.reduce((a,b)=>a+b,0)});
})();
