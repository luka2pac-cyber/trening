/* Lettura del testo nelle foto, tutta sul telefono: PaddleOCR (PP-OCR, Apache 2.0) con ONNX Runtime Web (MIT).
   Riceve {w,h,data} (RGBA) e restituisce le righe di testo con la posizione di ogni carattere. */
importScripts('ort.wasm.min.js','../etichetta.js');
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=self.location.href.replace(/[^/]*$/,'');
let det,det2,rec,dict,ready;
const opt={executionProviders:['wasm'],graphOptimizationLevel:'all'},get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);return r};
const say=p=>postMessage({p});
async function load(){
  const[a,b,t]=await Promise.all([get('trova.onnx').then(r=>r.arrayBuffer()),get('leggi.onnx').then(r=>r.arrayBuffer()),get('caratteri.txt').then(r=>r.text())]);
  dict=['',...t.replace(/\r/g,'').replace(/\n$/,'').split('\n'),' '];
  det=await ort.InferenceSession.create(a,opt);rec=await ort.InferenceSession.create(b,opt)}
const init=()=>ready=ready||load().catch(e=>{ready=null;throw e});

/* piramide di immagini dimezzate: rimpicciolire senza perdere le cifre piccole */
function half(m){const w=m.w>>1,h=m.h>>1,d=new Uint8ClampedArray(w*h*3),s=m.d,W=m.w*3;
  for(let y=0,k=0;y<h;y++)for(let x=0,i=2*y*W;x<w;x++,i+=6)for(let c=0;c<3;c++,k++)d[k]=(s[i+c]+s[i+3+c]+s[i+W+c]+s[i+W+3+c]+2)>>2;
  return{w,h,d}}
const pyr=m=>{const l=[m];while(Math.min(l[l.length-1].w,l[l.length-1].h)>64&&l.length<6)l.push(half(l[l.length-1]));return l};
function turn(m,q){const{w,h,d}=m,W=q===2?w:h,H=q===2?h:w,o=new Uint8ClampedArray(W*H*3);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=3){const X=q===1?h-1-y:q===2?w-1-x:y,Y=q===1?x:q===2?h-1-y:w-1-x,k=(Y*W+X)*3;o[k]=d[i];o[k+1]=d[i+1];o[k+2]=d[i+2]}
  return{w:W,h:H,d:o}}
/* ritaglia un rettangolo anche inclinato (origine + due lati) in un tensore BGR normalizzato */
function cut(P,ox,oy,ux,uy,vx,vy,w,h,W,mean,std){
  const sc=Math.max(Math.hypot(ux,uy)/w,Math.hypot(vx,vy)/h);let L=0;while(L+1<P.length&&sc/(1<<L)>=1.6)L++;
  const m=P[L],z=1/(1<<L),s=m.d,f=new Float32Array(3*h*W),n=h*W;
  const mw=m.w-1.001,mh=m.h-1.001;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(i+.5)/w,b=(j+.5)/h;
    let x=(ox+ux*a+vx*b)*z-.5,y=(oy+uy*a+vy*b)*z-.5;x=x<0?0:x>mw?mw:x;y=y<0?0:y>mh?mh:y;
    const X=x|0,Y=y|0,p=x-X,q=y-Y,k=(Y*m.w+X)*3,r=m.w*3,t=j*W+i;
    for(let c=0;c<3;c++){const v=(s[k+c]*(1-p)+s[k+3+c]*p)*(1-q)+(s[k+r+c]*(1-p)+s[k+r+3+c]*p)*q;f[(2-c)*n+t]=(v/255-mean[2-c])/std[2-c]}}
  return f}

function hull(p){p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),g=l=>{const h=[];for(const q of l){while(h.length>1&&c(h[h.length-2],h[h.length-1],q)<=0)h.pop();h.push(q)}h.pop();return h};return g(p).concat(g(p.reverse()))}
function rect(pts){const h=hull(pts);let best=null;
  for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;let c=(b[0]-a[0])/l,s=(b[1]-a[1])/l;
    // asse lungo tenuto tra -45 e 45 gradi
    if(Math.abs(c)<Math.abs(s)){const t=c;c=s;s=-t}if(c<0){c=-c;s=-s}
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of h){const x=p[0]*c+p[1]*s,y=-p[0]*s+p[1]*c;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const A=(x1-x0)*(y1-y0);if(!best||A<best.A)best={A,c,s,x0,x1,y0,y1}}
  return best}
/* trova le righe di testo dentro la zona R della foto */
async function find(P,R,side,D=det){
  const k=Math.min(3,side/Math.max(R.w,R.h)),w=Math.max(32,Math.round(R.w*k/32)*32),h=Math.max(32,Math.round(R.h*k/32)*32);
  const f=cut(P,R.x,R.y,R.w,0,0,R.h,w,h,w,[.406,.456,.485],[.225,.224,.229]);
  // i canali sono BGR: medie nello stesso ordine
  const r=await D.run({[D.inputNames[0]]:new ort.Tensor('float32',f,[1,3,h,w])}),m=r[D.outputNames[0]].data;
  const seen=new Uint8Array(w*h),st=new Int32Array(w*h),out=[];
  for(let i=0;i<m.length;i++){if(seen[i]||m[i]<.3)continue;let n=0,e=0,sum=0;st[n++]=i;seen[i]=1;const pts=[];
    while(e<n){const q=st[e++],x=q%w,y=(q/w)|0;sum+=m[q];let edge=0;
      for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h){edge=1;continue}const t=Y*w+X;if(m[t]<.3){edge=1;continue}if(!seen[t]){seen[t]=1;st[n++]=t}}
      if(edge)pts.push([x,y],[x+1,y],[x,y+1],[x+1,y+1])}
    if(n<12||sum/n<.5)continue;const b=rect(pts);if(!b)continue;const W=b.x1-b.x0,H=b.y1-b.y0;if(Math.min(W,H)<3)continue;
    const u=W*H*1.6/(2*(W+H)),x0=b.x0-u,y0=b.y0-u,ww=W+2*u,hh=H+2*u,kx=R.w/w,ky=R.h/h;
    out.push({ox:R.x+(x0*b.c-y0*b.s)*kx,oy:R.y+(x0*b.s+y0*b.c)*ky,ux:ww*b.c*kx,uy:ww*b.s*ky,vx:-hh*b.s*kx,vy:hh*b.c*ky})}
  return out}
async function read(P,b){
  const L=Math.hypot(b.ux,b.uy),H=Math.hypot(b.vx,b.vy),w=Math.max(16,Math.min(2400,Math.round(48*L/H))),W=Math.max(64,Math.ceil(w/16)*16);
  const f=cut(P,b.ox,b.oy,b.ux,b.uy,b.vx,b.vy,w,48,W,[.5,.5,.5],[.5,.5,.5]);
  const r=await rec.run({[rec.inputNames[0]]:new ort.Tensor('float32',f,[1,3,48,W])}),o=r[rec.outputNames[0]],[,T,N]=o.dims,d=o.data;
  let t='',q=0,last=0;const X=[];let sum=0;
  for(let i=0;i<T;i++){let a=0,v=-1e9;for(let j=0,k=i*N;j<N;j++,k++)if(d[k]>v){v=d[k];a=j}
    if(a&&a!==last){const c=dict[a]||'';for(const z of c){t+=z;X.push((i+.5)/T*W/w)}sum+=v;q++}last=a}
  return{t,s:q?sum/q:0,X,L,H,...b}}
const TAB=/kcal|kj\b|energ|prote[ií]|beljak|eiwei|carboid|carbohy|ogljik|kohlenh|ugljik|glucid|grassi|\bfat\b|ma[sš][cč]|fett|sale\b|salt\b|\bsol\b|salz|100 ?(g|ml)/i;
const hits=l=>l.filter(x=>TAB.test(x.t)).length;
async function all(P,R,side,a,z,D){const B=await find(P,R,side,D),o=[];B.sort((p,q)=>p.oy-q.oy);
  for(let i=0;i<B.length;i++){const r=await read(P,B[i]);if(r.t.trim()&&r.s>.35)o.push(r);if(!(i%4))say(a+(z-a)*i/B.length)}return o}
async function run(m){
  let P=pyr(m);const full=()=>({x:0,y:0,w:P[0].w,h:P[0].h});
  // testo in verticale: gira la foto
  let B=await find(P,full(),960);const tall=B.reduce((s,b)=>{const L=Math.hypot(b.ux,b.uy),H=Math.hypot(b.vx,b.vy);return s+(H>L*1.5?H:L>H*1.5?-L:0)},0);
  if(tall>0)P=pyr(turn(P[0],1));
  const pack=l=>l.map(b=>({t:b.t,s:b.s,x:b.ox+b.vx/2,y:b.oy+b.vy/2,ux:b.ux,uy:b.uy,h:b.H,X:b.X})),tries=[],log=[];
  const eat=l=>{log.push(pack(l));const o=Etichetta.parse(log[log.length-1]);if(o)tries.push(o);return sure()},sure=()=>tries.some(o=>o.ok&&o.kOk&&o.per100);
  let l=await all(P,full(),1280,.05,.4);
  if(hits(l)<3){const Q=pyr(turn(P[0],2)),n=await all(Q,full(),1280,.4,.5);if(hits(n)>hits(l)){P=Q;l=n}}
  // zona della tabella
  const zone=l=>{const K=l.filter(x=>TAB.test(x.t));if(K.length<2)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const hh=K.map(b=>b.H).sort((a,b)=>a-b)[K.length>>1];
    for(const b of K)for(const[p,q]of[[0,0],[1,0],[0,1],[1,1]]){const x=b.ox+b.ux*p+b.vx*q,y=b.oy+b.uy*p+b.vy*q;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    const ex=Math.max(hh*6,(x1-x0)*.6),g=(a,b,c)=>Math.max(b,Math.min(c,a)),W=P[0].w,H=P[0].h,z=(l,t,r,b)=>{l=g(l,0,W);t=g(t,0,H);return{x:l,y:t,w:g(r,0,W)-l,h:g(b,0,H)-t}};
    return{big:z(x0-ex,y0-hh*5,x1+ex,y1+hh*6),view:z(x0-hh*2,y0-hh*2,x1+hh*2,y1+hh*2)}};
  let Z=zone(l);
  if(!eat(l)){
    // più da vicino, poi con il secondo modello, poi a un'altra scala
    const k0=1280/Math.max(P[0].w,P[0].h),R=Z?Z.big:full(),k1=Math.min(3,1280/Math.max(R.w,R.h));let done=false;
    if(Z&&k1>k0*1.2){const n=await all(P,R,1280,.5,.65);done=eat(n);const z=zone(n);if(z&&hits(n)>=hits(l))Z=z}
    if(!done){det2=det2||await ort.InferenceSession.create(await(await get('trova2.onnx')).arrayBuffer(),opt);done=eat(await all(P,R,1280,.65,.8,det2))}
    if(!done)eat(await all(P,R,k1>=2.9?900:1700,.8,1))}
  tries.sort((a,b)=>b.ok-a.ok||b.kOk-a.kOk||b.per100-a.per100||b.n-a.n);
  let o=tries[0]||null;
  // se nessuna lettura è completa, i buchi si riempiono con le altre letture e si ricontrolla il conto
  if(o&&!o.ok){let best=null;const F=w=>{const v=[...new Set(tries.map(t=>t[w]).filter(x=>x!==null))];return v.length?v:[null]};
    for(const k of F('k'))for(const p of F('p'))for(const c of F('c'))for(const f of F('f'))for(const b of[...F('b'),null]){const q={k,p,c,f,b};if([k,p,c,f].some(x=>x===null))continue;const g=Etichetta.gap(q);if(p+c+f+(b||0)<=101&&(!best||g<best.g))best={g,q}}
    if(best&&best.g<=Math.max(5,best.q.k*.035))o={...o,...best.q,ok:true,kOk:tries.some(t=>t.kOk&&t.k===best.q.k)};
    else{o={...o};for(const w of'kpcfb')if(o[w]===null)for(const t of tries)if(t[w]!==null){o[w]=t[w];break}}
    o.per100=tries.some(t=>t.per100);o.n=['k','p','c','f'].filter(w=>o[w]!==null).length}
  // ritaglio della tabella da mostrare per il confronto
  let v=Z?Z.view:full(),L=0;while(L+1<P.length&&Math.max(v.w,v.h)/(1<<L)>1500)L++;
  const m0=P[L],q=1<<L,X=Math.floor(v.x/q),Y=Math.floor(v.y/q),w=Math.max(1,Math.min(m0.w-X,Math.round(v.w/q))),h=Math.max(1,Math.min(m0.h-Y,Math.round(v.h/q))),im=new Uint8ClampedArray(w*h*4);
  for(let y=0,i=0;y<h;y++)for(let x=0,k=((Y+y)*m0.w+X)*3;x<w;x++,k+=3,i+=4){im[i]=m0.d[k];im[i+1]=m0.d[k+1];im[i+2]=m0.d[k+2];im[i+3]=255}
  return{o,log,img:{w,h,data:im}}}
onmessage=async e=>{const d=e.data;try{await init();if(!d.data){postMessage({ok:1});return}
    say(.02);const n=d.w*d.h,s=d.data,o=new Uint8ClampedArray(n*3);for(let i=0,j=0,k=0;i<n;i++,j+=4){o[k++]=s[j];o[k++]=s[j+1];o[k++]=s[j+2]}
    const t=Date.now(),r=await run({w:d.w,h:d.h,d:o});
    postMessage({r:{o:r.o,img:r.img,log:d.log?r.log:null,ms:Date.now()-t}},[r.img.data.buffer])}
  catch(x){postMessage({err:String(x&&x.message||x)})}};
