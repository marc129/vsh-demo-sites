/* Ben Getman | scroll is the tour: pinned film (frame sequence on canvas) with timed typographic beats. */
(function(){
const html=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,TOUR=window.TOUR;
let lenis=null;
if(window.Lenis&&!reduce){lenis=new Lenis({lerp:.085,smoothWheel:true,syncTouch:false});window.__lenis=lenis}
/* collapsed site menu (every width): full-viewport overlay that grows from the Menu button */
(function(){const btn=document.querySelector('.menu-btn'),menu=document.getElementById('site-menu');if(!btn||!menu)return;const lab=btn.querySelector('.mb-t');let t=0;
 const isOpen=()=>btn.getAttribute('aria-expanded')==='true';
 const origin=()=>{const r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;menu.style.setProperty('--mx',x+'px');menu.style.setProperty('--my',y+'px');menu.style.setProperty('--mr',Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+40)+'px')};
 const lock=o=>{if(lenis)o?lenis.stop():lenis.start();html.style.overflow=o?'hidden':'';document.body.style.overflow=o?'hidden':''};
 const set=o=>{clearTimeout(t);btn.setAttribute('aria-expanded',o);lab.textContent=o?'Close':'Menu';html.classList.toggle('menu-open',o);lock(o);
  if(o){origin();menu.hidden=false;menu.getBoundingClientRect();requestAnimationFrame(()=>menu.classList.add('open'));const f=menu.querySelector('a');f&&f.focus({preventScroll:true})}
  else{menu.classList.remove('open');t=setTimeout(()=>{if(!isOpen())menu.hidden=true},reduce?0:560)}};
 btn.addEventListener('click',e=>{e.stopPropagation();set(!isOpen())});
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
 menu.addEventListener('click',e=>{if(!e.target.closest('a'))set(false)});
 addEventListener('resize',()=>{if(isOpen())origin()});
 document.addEventListener('keydown',e=>{if(!isOpen())return;if(e.key==='Escape'){set(false);btn.focus();return}
  if(e.key==='Tab'){const f=[btn,...menu.querySelectorAll('a')],i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
 document.addEventListener('click',e=>{if(isOpen()&&!menu.contains(e.target)&&!btn.contains(e.target)){e.preventDefault();e.stopPropagation();set(false)}},true)})();
/* Buy / Sell / Rent note to Ben (from the first version) */
const form=document.getElementById('lead');
if(form)form.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 form.querySelectorAll('[required]').forEach(i=>{const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));i.closest('.fld').classList.toggle('bad',bad);if(bad)ok=false});
 if(!ok)return;const d=new FormData(form);
 const body=`Hi Ben,\n\nI'd like to ${d.get('intent').toLowerCase()}.\n\n${d.get('msg')||''}\n\n${d.get('name')}\n${d.get('email')}\n${d.get('phone')||''}`;
 const m=document.getElementById('mailgo');m.href='mailto:ben@findrealestate.com?subject='+encodeURIComponent('Inquiry from '+d.get('name')+' ('+d.get('intent')+')')+'&body='+encodeURIComponent(body);
 form.querySelector('.ok').hidden=false;form.querySelector('button[type=submit]').textContent='Ready to send';
 try{(window.BEN_LEADS=window.BEN_LEADS||[]).push(Object.fromEntries(d))}catch(_){}});
/* detail pages: simple reveals */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
document.querySelectorAll('[data-r]').forEach(el=>io.observe(el));
setTimeout(()=>document.querySelectorAll('.d-hero [data-r]').forEach(el=>el.classList.add('in')),120);
if(!TOUR){if(lenis){const f=t=>{lenis.raf(t);requestAnimationFrame(f)};requestAnimationFrame(f)}return}
/* ---------- tour ---------- */
const A0=TOUR.anchors.map(x=>x.slice()),END0=TOUR.end,FADE=.2;let A=A0,END=END0;
let U=html.clientHeight,W0=innerWidth;
const track=document.getElementById('track');
const beats=[...document.querySelectorAll('.beat')].map(el=>({el,a0:+el.dataset.a,b0:+el.dataset.b,a:+el.dataset.a,b:+el.dataset.b,hold:el.hasAttribute('data-hold'),chap:el.dataset.chap,o:-1,appr:!!el.querySelector('.portrait')}));
const flows=[...document.querySelectorAll('.flow')].map(el=>({el,a:+el.dataset.a,b0:+el.dataset.b,chap:el.dataset.chap}));
function layout(){U=html.clientHeight;let tot=0;
 for(const f of flows){f.s=f.a+tot;f.el.style.top=Math.round(f.s*U+innerHeight)+'px';const dur=(innerHeight+f.el.offsetHeight)/U;f.d=dur-(f.b0-f.a);f.e=f.s+dur;tot+=f.d}
 const sh=x=>{let d=0;for(const f of flows)if(x>f.a+1e-6)d+=f.d;return d};
 for(const b of beats){b.a=b.a0+sh(b.a0);b.b=b.b0+sh(b.a0)}
 A=A0.map(([s,v])=>[s+sh(s),v]);END=END0+tot;
 track.style.height=Math.ceil(END*U+innerHeight)+'px';if(lenis)lenis.resize()}
layout();addEventListener('load',layout);if(document.fonts)document.fonts.ready.then(layout);
addEventListener('resize',()=>{if(innerWidth!==W0||Math.abs(html.clientHeight-U)>160){W0=innerWidth;const s=scrollY/U;layout();scrollTo(0,s*U)}});
function go(id){const f=flows.find(x=>x.el.id===id);if(f){const y=f.s*U+innerHeight*.85;lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y);return true}const b=beats.find(x=>x.el.id===id);if(!b){const el=document.getElementById(id);if(!el||!el.classList.contains('contact-blk'))return false;const y=el.getBoundingClientRect().top+scrollY-(innerWidth<=640?64:80);lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y);return true}const y=(b.a+FADE+.02)*U;lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y);return true}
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
let atRest=false,lastY=-1,restT=0;let hctx,hcv=null,hcvOn=false,lowRes=false,Q=1,sizeKey='',bm=[],bmSet=new Set(),bmBusy=null,bmInfl=0,prevT=0;let ctx,set,N,imgs,ready,state,cur=0,shown=-1,lastKey='',cw=0,ch=0,dir=1,touch=false,inflight=0,lastTarget=0;
const pickSet=()=>(innerWidth/innerHeight<.9||innerWidth<700)?'m':'d';
const MAXQ=matchMedia('(pointer:coarse)').matches?4:6;
function initSet(k){for(const i of bmSet){try{bm[i].close()}catch(_){}}bmSet.clear();bm=new Array(SETS[k].n);bmBusy=new Uint8Array(SETS[k].n);bmInfl=0;set=SETS[k];N=set.n;pickRest();hi.clear();imgs=new Array(N);ready=new Uint8Array(N);state=new Uint8Array(N);inflight=0;shown=-1;lastKey='';pump()}
function want(){/* next missing frame: dense window ahead of the playhead in scroll direction, a little behind, then a coarse skeleton, then everything */
 const p=Math.round(cur);
 for(let o=0;o<90;o++){const i=p+dir*o;if(i>=0&&i<N&&!state[i])return i;if(o<16){const j=p-dir*o;if(j>=0&&j<N&&!state[j])return j}}
 for(let s of [24,8,1])for(let o=0;o<N;o+=s){const i=(p+dir*o+N*4)%N;if(!state[i]&&i%s===0)return i}
 for(let i=0;i<N;i++)if(!state[i])return i;return -1}
let hiWait=false;function pump(){while(!hiWait&&inflight<MAXQ){const i=want();if(i<0)return;state[i]=1;inflight++;const k=set;const im=new Image();im.decoding='async';
 im.src='media/f/'+k.dir+'/'+String(i+1).padStart(3,'0')+'.webp';
 const done=ok=>{if(k!==set)return;inflight--;if(ok){imgs[i]=im;ready[i]=1;if(lastKey[0]!=='H')lastKey=''}else state[i]=0;pump()};
 (im.decode&&!(lowRes&&Math.abs(i-cur)>40)?im.decode():new Promise((r,j)=>{im.onload=r;im.onerror=j})).then(()=>done(true),()=>done(false))}}
function size(){const d=Math.min(devicePixelRatio||1,3),nw=Math.round((cv.clientWidth||innerWidth)*d),nh=Math.round((cv.clientHeight||innerHeight)*d),q=lowRes?Math.min(d,2)/d:1,key=nw+'x'+nh+'/'+q;
 if(key===sizeKey)return;sizeKey=key;cw=nw;ch=nh;Q=q;/* scrub canvas: phones draw it at most 2x (frames are ~1.2x at that size); the full-res canvas only paints the sharp rest frame */
 cv.width=Math.round(nw*q);cv.height=Math.round(nh*q);ctx.setTransform(q,0,0,q,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=lowRes?'low':'high';
 if(q<1){if(!hcv){hcv=document.createElement('canvas');hcv.id='filmhi';hcv.setAttribute('aria-hidden','true');cv.after(hcv)}hcv.width=nw;hcv.height=nh;hctx=hcv.getContext('2d',{alpha:false});hcv.style.visibility='hidden'}
 else{hctx=ctx;if(hcv){hcv.width=hcv.height=1;hcv.style.visibility='hidden'}}
 hcvOn=false;lastKey='';if(set)pickRest()}
function blit(im,a){ctx.globalAlpha=a;ctx.drawImage(im,R.x,R.y,R.w,R.h)}
function blitHi(im){const c=hctx;c.globalAlpha=1;if(R.one){c.imageSmoothingEnabled=false;c.drawImage(im,R.x,R.y)}else{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,R.x,R.y,R.w,R.h)}if(hcv&&!hcvOn){hcvOn=true;hcv.style.visibility='visible'}}
function render(f){/* advance toward f only through decoded frames */
 let i=lowRes?Math.round(f):Math.floor(f);if(i>N-1)i=N-1;if(!ready[i]){const from=shown<0?i:shown,st=i>from?-1:1;let k=i;while(k!==from&&!ready[k])k+=st;if(!ready[k]){let o=1;while(o<N&&!ready[i-o]&&!ready[i+o])o++;if(shown>=0||o>6)return;k=ready[i-o]?i-o:i+o}i=k;f=i}
 if(atRest){i=Math.round(f);if(!ready[i])i=Math.floor(f);f=i;
  const e=hiGet(i);if(e&&e.ok){hiGet(i+1);hiGet(i-1);hiGet(i+2);hiGet(i-2)}
  if(e&&e.ok){const key='H'+i;if(key===lastKey)return;lastKey=key;blitHi(e.im);shown=i;if(poster&&!poster.classList.contains('gone'))poster.classList.add('gone');return}}
 if(lowRes&&!bm[i])for(let o=1;o<=3;o++){const a=i+dir*o,b=i-dir*o;if(a>=0&&a<N&&bm[a]){i=a;break}if(b>=0&&b<N&&bm[b]){i=b;break}}
 const fr=lowRes?0:f-i,j=Math.min(N-1,i+1),blend=fr>.02&&ready[j]&&j!==i;const key=i+':'+(blend?Math.round(fr*20):0);if(key===lastKey)return;lastKey=key;
 if(hcvOn){hcvOn=false;hcv.style.visibility='hidden'}
 blit(bm[i]||imgs[i],1);if(blend)blit(imgs[j],fr);ctx.globalAlpha=1;shown=i;if(poster&&!poster.classList.contains('gone'))poster.classList.add('gone')}
ctx=cv.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';let sk=pickSet();lowRes=sk==='m';if(sk==='m'&&poster)poster.src='media/poster-m.jpg';size();initSet(sk);setTimeout(()=>hiGet(Math.round(cur)),400);
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const s=pickSet();lowRes=s==='m';size();if(SETS[s]!==set){const fr=cur/(N-1);initSet(s);cur=fr*(N-1)}},150)});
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
/* Approach portrait (real photo, 112/96): materializes as the Approach beat arrives and burns away to light and dust as it leaves. Driven by the film scroll. */
const pImg=document.getElementById('pimg'),pfx=document.getElementById('pfx'),pdust=document.getElementById('pdust');
let dctx=null,fctx=null,bsrc=null,thr=null,FW=0,FH=0,bout=null,pts=null,lastPV='';
function vnoise(W,H,cell){const gw=Math.ceil(W/cell)+2,gh=Math.ceil(H/cell)+2,g=new Float32Array(gw*gh).map(()=>Math.random()),o=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const fx_=x/cell,fy=y/cell,ix=fx_|0,iy=fy|0,tx=fx_-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
  const a=g[iy*gw+ix],b=g[iy*gw+ix+1],c=g[(iy+1)*gw+ix],d=g[(iy+1)*gw+ix+1];o[y*W+x]=a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}return o}
function buildP(){if(!pImg||reduce||!pfx)return;FW=Math.min(288,pImg.naturalWidth);FH=Math.round(FW*pImg.naturalHeight/pImg.naturalWidth);
 const c=document.createElement('canvas');c.width=FW;c.height=FH;const x=c.getContext('2d');x.drawImage(pImg,0,0,FW,FH);
 try{bsrc=x.getImageData(0,0,FW,FH)}catch(e){return}
 const n1=vnoise(FW,FH,14),n2=vnoise(FW,FH,4);thr=new Float32Array(FW*FH);
 for(let y=0;y<FH;y++)for(let i=0;i<FW;i++){const k=y*FW+i;const dx=(i/FW-.5)/.62,dy=(y/FH-.4)/.75,rc=1-Math.min(1,Math.sqrt(dx*dx+dy*dy));thr[k]=.58*rc+.28*n1[k]+.14*n2[k]}
 pfx.width=FW;pfx.height=FH;fctx=pfx.getContext('2d');bout=fctx.createImageData(FW,FH);
 pts=[];const d=bsrc.data;for(let k=0;k<FW*FH;k+=2){if(d[k*4+3]>150&&Math.random()<.5){const y=(k/FW)|0,i=k%FW;pts.push({x:i/FW,y:y/FH,t:thr[k],c:`${d[k*4]},${d[k*4+1]},${d[k*4+2]}`,vx:(Math.random()-.4)*.35,vy:-(.1+Math.random()*.3),s:.7+Math.random()*1.5,w:Math.random()<.35})}}
 dctx=pdust.getContext('2d');lastPV=''}
if(pImg){pImg.complete&&pImg.naturalWidth?buildP():pImg.addEventListener('load',buildP)}
const pBeat=beats.find(b=>b.appr);
function portraitFrame(s){if(!pBeat||!pImg)return;
 const R=.35,vin=Math.min(1,Math.max(0,(s-pBeat.a-.05)/R)),vout=Math.min(1,Math.max(0,(pBeat.b-FADE-s)/R));let v=Math.min(vin,vout);
 const key=v.toFixed(3);if(key===lastPV)return;lastPV=key;
 if(reduce||!fctx){pImg.style.opacity=v.toFixed(3);return}
 const u=1-v,full=v>.998,none=v<.002;pImg.style.opacity=full?1:0;pfx.style.opacity=full||none?0:1;
 if(!full&&!none){const T=u*1.08-.04,G=.035,d=bsrc.data,o=bout.data;
  for(let k=0,n=FW*FH;k<n;k++){const j=k*4,a=d[j+3];if(!a){o[j+3]=0;continue}const t=thr[k];
   if(t<T){o[j+3]=0}else if(t<T+G){const e=1-(t-T)/G;o[j]=255;o[j+1]=226+e*20|0;o[j+2]=190+e*50|0;o[j+3]=a*(0.35+.5*e)}
   else{o[j]=d[j];o[j+1]=d[j+1];o[j+2]=d[j+2];o[j+3]=a}}
  fctx.putImageData(bout,0,0)}
 const W=Math.round(pdust.clientWidth*Math.min(devicePixelRatio,2)),Hh=Math.round(pdust.clientHeight*Math.min(devicePixelRatio,2));if(pdust.width!==W||pdust.height!==Hh){pdust.width=W;pdust.height=Hh}else dctx.clearRect(0,0,W,Hh);
 if(!full&&!none){const T=u*1.08-.04,ox=W*(.25/1.5),oy=Hh*(.10/1.2),iw=W/1.5,ih=Hh/1.2,sc=W/220;dctx.globalCompositeOperation='lighter';
  for(const p of pts){const k=(T-p.t)/.38;if(k<=0||k>=1)continue;const e=Math.pow(k,1.25),x=ox+(p.x+p.vx*e)*iw,y=oy+(p.y+p.vy*e)*ih,al=(1-k)*.9;
   dctx.fillStyle=p.w?`rgba(255,236,210,${al.toFixed(3)})`:`rgba(${p.c},${al.toFixed(3)})`;const z=p.s*sc*(p.w?1.3:1);dctx.fillRect(x,y,z,z)}}}
/* phones: keep a small sliding window of pre-decoded ImageBitmaps around the playhead (the browser throws decoded <img> data away, which turns every draw into a main-thread decode) */
const BM_B=4,BM_A=20,BM_KB=8,BM_KA=28;
function bmPump(){if(!lowRes||!window.createImageBitmap)return;const p=Math.round(cur),k=set;
 for(const i of bmSet){const d=(i-p)*dir;if(d<-BM_KB||d>BM_KA){bm[i].close();bm[i]=null;bmSet.delete(i)}}
 for(let o=0;o<=BM_A&&bmInfl<2;o++)for(const i of o===0?[p]:o<=BM_B?[p+dir*o,p-dir*o]:[p+dir*o]){if(bmInfl>=2)break;if(i<0||i>=N||!ready[i]||bm[i]||bmBusy[i])continue;
  bmBusy[i]=1;bmInfl++;fetch(imgs[i].src).then(r=>r.blob()).then(bl=>createImageBitmap(bl)).then(b=>{if(k!==set){b.close();return}bmInfl--;bmBusy[i]=0;const d=(i-Math.round(cur))*dir;if(d<-BM_KB||d>BM_KA){b.close();return}bm[i]=b;bmSet.add(i)},()=>{if(k===set){bmInfl--;bmBusy[i]=0}})}}
/* loop */
const cblk=document.getElementById('contact');let cTop=1e9;const calcC=()=>{cTop=cblk?cblk.getBoundingClientRect().top+scrollY:1e9};calcC();addEventListener('load',calcC);if(document.fonts)document.fonts.ready.then(calcC);addEventListener('resize',()=>setTimeout(calcC,200));let lastBar='',lastTH='';const bar=document.getElementById('meterbar'),chap=document.getElementById('chap');let lastChap='';
function loop(t){if(lenis)lenis.raf(t);if(track.style.height!==lastTH){lastTH=track.style.height;calcC()}
 if(!html.classList.contains('bc-open')){
 const s=Math.max(0,scrollY/U);
 const target=frameAt(s)*(N-1);if(target!==lastTarget){dir=target>lastTarget?1:-1;lastTarget=target}
 const dtf=Math.min(4,Math.max(.25,(t-(prevT||t-16.7))/16.7));prevT=t;const kb=reduce?1:(touch?.6:.3),k=kb>=1?1:1-Math.pow(1-kb,dtf);cur+=(target-cur)*k;if(Math.abs(target-cur)<.02)cur=target;
 if(scrollY!==lastY||cur!==target){lastY=scrollY;restT=t}atRest=t-restT>140;if(atRest!==html.classList.contains('film-rest'))html.classList.toggle('film-rest',atRest);if(!atRest&&t-restT>40&&Math.abs(target-cur)<.6)hiGet(Math.round(target));
 render(Math.max(0,Math.min(N-1,cur)));bmPump();{const he=(atRest||t-restT>40)&&hi.get(R.dir+'/'+Math.round(cur));hiWait=!!(he&&!he.ok);if(inflight<MAXQ)pump()}
 let act=null;
 for(const b of beats){let o;if(s<b.a||s>b.b&&!b.hold)o=0;else{const i=Math.min(1,(s-b.a)/FADE),e=b.hold?1:Math.min(1,(b.b-s)/FADE);o=Math.max(0,Math.min(i,e))}
  if(b.a===0)o=s<=b.b?Math.min(1,(b.b-s)/FADE):0;
  if(o>.5)act=b;
  if(Math.abs(o-b.o)>.003||(o===0&&b.o!==0)||(o===1&&b.o!==1)){b.o=o;const q=reduce?0:(1-o);const dir=(s<b.a+FADE)?1:-1;
   b.el.style.opacity=o.toFixed(3);b.el.style.transform=q?`translate3d(0,${(q*dir*34).toFixed(1)}px,0)`:'none';
   b.el.classList.toggle('on',o>.05);countBeat(b,o)}}
 portraitFrame(s);
 if(!act)for(const f of flows)if(s>f.s+.6&&s<f.e-.3)act=f;
 if(!act&&cblk&&cTop-scrollY<innerHeight*.6)act={chap:'08 / Contact'};
 if(act&&act.chap!==lastChap){lastChap=act.chap;chap.textContent=act.chap}
 {const bw=(Math.min(1,s/END)*100).toFixed(2)+'%';if(bw!==lastBar){lastBar=bw;bar.style.width=bw}}
 html.classList.toggle('bc-hide',s<1.0);
}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.__beats=()=>beats.map(b=>[b.el.dataset.chap,+b.a.toFixed(3),+b.b.toFixed(3),b.appr]);
window.__portrait=()=>{const r=document.querySelector('.pface').getBoundingClientRect(),i=pImg.getBoundingClientRect();return {v:lastPV,img:getComputedStyle(pImg).opacity,fx:getComputedStyle(pfx).opacity,beat:getComputedStyle(pBeat.el).opacity,face:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],imgw:Math.round(i.width),imgh:Math.round(i.height)}};
window.__film=()=>({hi:lastKey[0]==='H',key:lastKey,rest:R,atRest,cw,ch,shown,cur:+cur.toFixed(2),N,loaded:ready.reduce((a,b)=>a+b,0)});
})();
