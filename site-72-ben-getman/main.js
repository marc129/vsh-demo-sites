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
const A=TOUR.anchors,END=TOUR.end,FADE=.2;
let U=html.clientHeight,W0=innerWidth;
const track=document.getElementById('track');
function layout(){U=html.clientHeight;track.style.height=Math.ceil(END*U+innerHeight)+'px';if(lenis)lenis.resize()}
layout();
addEventListener('resize',()=>{if(innerWidth!==W0||Math.abs(html.clientHeight-U)>160){W0=innerWidth;const s=scrollY/U;layout();scrollTo(0,s*U)}});
const beats=[...document.querySelectorAll('.beat')].map(el=>({el,a:+el.dataset.a,b:+el.dataset.b,hold:el.hasAttribute('data-hold'),chap:el.dataset.chap,o:-1}));
function go(id){const b=beats.find(x=>x.el.id===id);if(!b)return false;const y=(b.a+FADE+.02)*U;lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y);return true}
document.querySelectorAll('a[href*="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href').split('#')[1];if(id&&go(id)){e.preventDefault();history.replaceState(null,'','#'+id)}}));
if(location.hash)setTimeout(()=>go(location.hash.slice(1)),60);
/* film: frame sequence with a playhead-centered loader. Only frames that are decoded get drawn; the playhead never jumps to a distant stand-in. */
const cv=document.getElementById('film'),poster=document.getElementById('poster');
const SETS={d:{dir:'d',n:451},m:{dir:'m24',n:721}};
let ctx,set,N,imgs,ready,state,cur=0,shown=-1,lastKey='',cw=0,ch=0,dir=1,touch=false,inflight=0,lastTarget=0;
const pickSet=()=>(innerWidth/innerHeight<.9||innerWidth<700)?'m':'d';
const MAXQ=matchMedia('(pointer:coarse)').matches?4:6;
function initSet(k){set=SETS[k];N=set.n;imgs=new Array(N);ready=new Uint8Array(N);state=new Uint8Array(N);inflight=0;shown=-1;lastKey='';pump()}
function want(){/* next missing frame: dense window ahead of the playhead in scroll direction, a little behind, then a coarse skeleton, then everything */
 const p=Math.round(cur);
 for(let o=0;o<90;o++){const i=p+dir*o;if(i>=0&&i<N&&!state[i])return i;if(o<16){const j=p-dir*o;if(j>=0&&j<N&&!state[j])return j}}
 for(let s of [24,8,1])for(let o=0;o<N;o+=s){const i=(p+dir*o+N*4)%N;if(!state[i]&&i%s===0)return i}
 for(let i=0;i<N;i++)if(!state[i])return i;return -1}
function pump(){while(inflight<MAXQ){const i=want();if(i<0)return;state[i]=1;inflight++;const k=set;const im=new Image();im.decoding='async';
 im.src='media/f/'+k.dir+'/'+String(i+1).padStart(3,'0')+'.webp';
 const done=ok=>{if(k!==set)return;inflight--;if(ok){imgs[i]=im;ready[i]=1;lastKey=''}else state[i]=0;pump()};
 (im.decode?im.decode():new Promise((r,j)=>{im.onload=r;im.onerror=j})).then(()=>done(true),()=>done(false))}}
function size(){const d=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.5:2);cw=cv.width=Math.round(innerWidth*d);ch=cv.height=Math.round(innerHeight*d);lastKey=''}
function blit(im,a){const iw=im.naturalWidth,ih=im.naturalHeight,s=Math.max(cw/iw,ch/ih),w=iw*s,h=ih*s;ctx.globalAlpha=a;ctx.drawImage(im,(cw-w)/2,(ch-h)/2,w,h)}
function render(f){/* advance toward f only through decoded frames */
 let i=Math.floor(f);if(!ready[i]){const from=shown<0?i:shown,st=i>from?-1:1;let k=i;while(k!==from&&!ready[k])k+=st;if(!ready[k]){let o=1;while(o<N&&!ready[i-o]&&!ready[i+o])o++;if(shown>=0||o>6)return;k=ready[i-o]?i-o:i+o}i=k;f=i}
 const fr=f-i,j=Math.min(N-1,i+1),blend=fr>.02&&ready[j]&&j!==i;const key=i+':'+(blend?Math.round(fr*20):0);if(key===lastKey)return;lastKey=key;
 blit(imgs[i],1);if(blend)blit(imgs[j],fr);ctx.globalAlpha=1;shown=i;if(poster&&!poster.classList.contains('gone'))poster.classList.add('gone')}
ctx=cv.getContext('2d',{alpha:false});let sk=pickSet();if(sk==='m'&&poster)poster.src='media/poster-m.jpg';size();initSet(sk);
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
/* loop */
const bar=document.getElementById('meterbar'),chap=document.getElementById('chap');let lastChap='';
function loop(t){if(lenis)lenis.raf(t);
 if(!html.classList.contains('bc-open')){
 const s=Math.max(0,scrollY/U);
 const target=frameAt(s)*(N-1);if(target!==lastTarget){dir=target>lastTarget?1:-1;lastTarget=target}
 const k=reduce?1:(touch?.6:.3);cur+=(target-cur)*k;if(Math.abs(target-cur)<.02)cur=target;
 render(Math.max(0,Math.min(N-1,cur)));if(inflight<MAXQ)pump();
 let act=null;
 for(const b of beats){let o;if(s<b.a||s>b.b&&!b.hold)o=0;else{const i=Math.min(1,(s-b.a)/FADE),e=b.hold?1:Math.min(1,(b.b-s)/FADE);o=Math.max(0,Math.min(i,e))}
  if(b.a===0)o=s<=b.b?Math.min(1,(b.b-s)/FADE):0;
  if(o>.5)act=b;
  if(Math.abs(o-b.o)>.003||(o===0&&b.o!==0)||(o===1&&b.o!==1)){b.o=o;const q=reduce?0:(1-o);const dir=(s<b.a+FADE)?1:-1;
   b.el.style.opacity=o.toFixed(3);b.el.style.transform=q?`translate3d(0,${(q*dir*34).toFixed(1)}px,0)`:'none';
   b.el.style.filter=q>.02&&!reduce?`blur(${(q*6).toFixed(1)}px)`:'none';b.el.classList.toggle('on',o>.05);countBeat(b,o)}}
 if(act&&act.chap!==lastChap){lastChap=act.chap;chap.textContent=act.chap}
 bar.style.width=(Math.min(1,s/END)*100).toFixed(2)+'%';
 html.classList.toggle('bc-hide',s<1.0);
}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.__film=()=>({shown,cur:+cur.toFixed(2),N,loaded:ready.reduce((a,b)=>a+b,0)});
})();
