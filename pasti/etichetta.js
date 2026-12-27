/* Dalle righe di testo di una foto ai valori per 100 g. Nessun valore inventato: se una cifra non si legge resta null.
   Ingresso: righe {t,x,y,ux,uy,h,X} (x,y = inizio della mezzeria, u = lato lungo, X = posizione 0..1 di ogni carattere). */
(function(G){
const nz=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
/* parole della tabella: italiano, sloveno, croato, tedesco, inglese, francese, spagnolo */
const WORDS=[
 ['x','di cui|dl cui|davon|of which|od tega|od toga|od cega|dont|de las cuales|satur|nasicen|zasicen|gesatt|fettsaur|acidi|fatty|zuccher|sugar|sladkor|secer|zucker|sucre|azucar|poliol|polyol|monoins|polins|amido|starch|starke'],
 ['e','energ|valore energ|brennwert|kalori|calori'],
 ['p','prote|bjelancev|bjelanc|beljak|be[li1]jak|\\be[il1]{0,2}wei|eiweis'],
 ['c','carboidr|carbohy|carbohi|ogljik|ugljik|ugljikoh|kohlenh|kohlehy|kohenh|glucid|glucide|hidrat|hydrat'],
 ['b','fibr|fiber|vlaknin|vlakna|ballast'],
 ['f','gras[s5]|\\bfat\\b|\\bfats\\b|\\bfet[tn]?\\b|fett\\b|mascob|mast\\b|masti|matieres|lipid|grasas'],
 ['s','\\bsale\\b|\\bsalt\\b|\\bsol\\b|\\bsalz\\b|\\bsel\\b|sodio|sodium|natrij|vitamin|calcio|calcium|kalcij|ferro|magnes|potass|zinco|omega|acqua|ceneri|umidit']];
const RX=WORDS.map(([k,r])=>[k,new RegExp(r,'g')]);
/* una lettera sbagliata nelle parole lunghe si perdona */
const LONG={p:['proteine','proteina','protein','beljakovine','bjelancevine','eiweiss'],c:['carboidrati','carbohydrate','ogljikovi','kohlenhydrate','ugljikohidrati','glucides'],f:['maschobe','mascobe','grassi'],b:['fibre','vlaknine','ballaststoffe'],e:['energia','energija','energijska','brennwert','energie'],x:['zuccheri','sladkorji','saturi','nasicene','zucker']};
function near(a,b){const M=b.length>9?2:1;if(Math.abs(a.length-b.length)>M)return false;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]<=M}
function keys(s){const o=[];for(const[k,r]of RX)for(const m of s.matchAll(r))o.push({k,i:m.index});
  for(const m of s.matchAll(/[a-z0-9]{6,}/g))if(!o.some(q=>q.i>=m.index&&q.i<m.index+m[0].length))for(const k in LONG)if(LONG[k].some(w=>w.length>5&&near(m[0],w))){o.push({k,i:m.index});break}
  return o.sort((a,b)=>a.i-b.i)}

function parse(lines){
  const L=lines.filter(l=>l.t.trim());if(!L.length)return null;
  // inclinazione comune
  const an=L.filter(l=>Math.hypot(l.ux,l.uy)>l.h*3).map(l=>[Math.atan2(l.uy,l.ux),Math.hypot(l.ux,l.uy)]).sort((a,b)=>a[0]-b[0]);let sk=0;
  if(an.length){const T=an.reduce((s,a)=>s+a[1],0);let s=0;for(const a of an){s+=a[1];if(s>=T/2){sk=a[0];break}}}
  const C=Math.cos(sk),S=Math.sin(sk),rot=(x,y)=>[x*C+y*S,-x*S+y*C];
  // etichette con l'unità davanti al numero ("g 8,2"): la g iniziale può essere letta 9
  const pre0=L.filter(l=>/^\s*g\s?\d/i.test(l.t)).length>1;
  const N=[],K=[],H=[];let k100=false;
  for(const l of L){
    const at=i=>{const a=l.X[Math.max(0,Math.min(l.X.length-1,i))]||0;return rot(l.x+l.ux*a,l.y+l.uy*a)};
    // la normalizzazione toglie gli accenti senza cambiare le posizioni
    let s=[...l.t].map(c=>c==='ß'?'s':(nz(c)[0]||' ')).join('');
    s=s.replace(/，/g,',').replace(/[‚·]/g,'.').replace(/[（]/g,'(');
    s=s.replace(/\bo(?=\s?[.,]\s?\d)/g,'0').replace(/(\d[.,])o/g,'$10').replace(/(^|\s)o(?= ?g\b)/g,'$10').replace(/(\d)[lit](?=\s?[.,]\d)/g,'$11').replace(/(^|\s)[li](?=[.,]\d)/g,'$11').replace(/kca[1i]/g,'kcal').replace(/kc[ao]l?\b/g,'kcal').replace(/(\d ?)kal\b/g,'$1kcal').replace(/(\d ?)k[i1l|3](?=[^a-z0-9]|$)/g,'$1kj').replace(/(\d ?)k3(?=\/)/g,'$1kj');
    const pg=pre0&&/^\s*[g9]\s?(?=\d)/.test(s);if(pg)s=s.replace(/^\s*[g9]\s?(?=\d)/,m=>' '.repeat(m.length));
    // intestazioni delle colonne
    const used=[];
    for(const m of s.matchAll(/(?:per|je|na|pro|v|\/|auf|pour|por|je)?\s*\b10[0o]\s*(?:g|m[l1i]|9)(?![a-z0-9])/g)){const n=m.index+m[0].search(/1/);H.push({k:'100',p:at(n+1),h:l.h});k100=true;used.push([m.index,m.index+m[0].length])}
    for(const m of s.matchAll(/porz|portion|porcij|serving|racion|\bris\b|rwz|\bar\b|\*\*?\s*$|%/g))if(!/^\d/.test(s.slice(Math.max(0,m.index-3)).trim())||m[0]!=='%')H.push({k:m[0]==='%'?'%':'po',p:at(m.index+1),h:l.h});
    for(const m of s.matchAll(/(?:porz|portion|porcij|serving|racion)[^\d]{0,14}\d+(?:[.,]\d+)?\s*(?:g|ml)?/g))used.push([m.index,m.index+m[0].length]);
    for(const m of s.matchAll(/\(\s*\d+(?:[.,]\d+)?\s*(?:g|ml)\s*\)/g))used.push([m.index,m.index+m[0].length]);
    const ks=keys(s);for(const q of ks)K.push({...q,l,p:at(q.i),h:l.h});if(!ks.length&&/[a-z]{4,}/.test(s.replace(/kcal/g,'')))K.push({k:'?',l,p:at(0),h:l.h,i:0});
    for(const m of s.matchAll(/(\d{1,4})(?:\s?([.,])\s?(\d{1,3})(?!\d))?\s*(kj|kcal|cal\b|mg|ug|µg|mcg|g|%|ml)?/g)){
      if(used.some(([a,b])=>m.index<b&&m.index+m[0].length>a))continue;const pre=s[m.index-1]||' ';if(/[a-z\d]/.test(pre)&&!/kj|kcal|\/$/.test(s.slice(0,m.index).slice(-4)))continue;
      const u=m[4]||(pg?'g':'');if(m[1]==='100'&&!m[3]&&/(per|na|pro|je|por|pour)\s?$/.test(s.slice(0,m.index)))continue;let v=+(m[1]+(m[3]?'.'+m[3]:''));if(u==='%'||u==='mg'||u==='ug'||u==='µg'||u==='mcg'||u==='ml')continue;
      // 1.567 kJ o 1,567 kJ: separatore delle migliaia
      if(u==='kj'&&m[3]&&m[3].length===3)v=+(m[1]+m[3]);
      // la "g" letta come 9 o 8: 3,3 g -> 3,39
      const alt=[];if(!u&&/[986]$/.test(m[3]||'')&&m[3].length>1)alt.push(+(m[1]+'.'+m[3].slice(0,-1)));else if(!u&&!m[3]&&/.[98]$/.test(m[1]))alt.push(+m[1].slice(0,-1));
      N.push({v,u,alt,p:at(m.index+(m[1].length>>1)),i:m.index,l,h:l.h,before:s.slice(Math.max(0,m.index-6),m.index)})}
  }
  // colonna dei 100 g: tra i numeri di una riga vince quello sotto l'intestazione giusta
  const h100=H.filter(h=>h.k==='100'),hot=H.filter(h=>h.k!=='100');
  const top=Math.min(...K.filter(k=>'epcfb'.includes(k.k)).map(k=>k.p[1]),1e9);
  let c100=null;if(h100.length){const b=h100.filter(h=>h.p[1]<top+h.h*3);c100=(b.length?b:h100).sort((a,b)=>Math.abs(a.p[1]-top)-Math.abs(b.p[1]-top))[0]}
  const col=(n)=>c100?Math.abs(n.p[0]-c100.p[0]):n.p[0];
  const nearOther=n=>c100&&hot.some(h=>h.p[1]<top+h.h*3&&Math.abs(h.p[1]-c100.p[1])<c100.h*5&&Math.abs(n.p[0]-h.p[0])<col(n)*.6);
  // con i polioli i carboidrati valgono da 2,4 a 4 kcal
  const pol=L.some(l=>/pol[yil1]+ol|maltitol|eritritol|erythrit/.test(nz(l.t))),gapP=o=>{const g=gap(o);if(!pol)return g;const hi=4*o.p+4*o.c+9*o.f+2*(o.b||0),lo=4*o.p+2.4*o.c+9*o.f;return o.k>hi?o.k-hi:o.k<lo?lo-o.k:0};
  const cand={k:[],p:[],c:[],f:[],b:[]},add=(w,v,c)=>{if(v==null||isNaN(v))return;const e=cand[w].find(x=>x.v===v);if(e){e.c=Math.min(e.c,c);e.n++}else cand[w].push({v,c,n:1})};
  // --- calorie: prima le coppie kJ/kcal che tornano tra loro
  const E=K.filter(k=>k.k==='e'),nE=n=>E.length?Math.min(...E.map(e=>Math.abs(n.p[1]-e.p[1])/Math.max(e.h,n.h))):9;
  const kc=N.filter(n=>/^k?cal$/.test(n.u)||/kcal[^\d]{0,3}$/.test(n.before)),kj=N.filter(n=>n.u==='kj'||/kj[^\d]{0,3}$/.test(n.before)),free=N.filter(n=>!n.u&&nE(n)<2.6&&n.v>=5);
  let kOk=null;const pair=[];
  for(const a of[...kc,...free])for(const b of[...kj,...free]){if(a===b||b.v<=a.v||a.v>902)continue;const r=b.v/a.v;if(Math.abs(r-4.184)>.09+3/a.v)continue;const d=(Math.abs(a.p[1]-b.p[1])+Math.abs(a.p[0]-b.p[0])*.15)/a.h;pair.push({v:a.v,a,b,c:col(a)+d*a.h*.5+(nearOther(a)?1e4:0)+(a.u?0:50)})}
  pair.sort((x,y)=>x.c-y.c);if(pair.length){kOk=pair[0].v;pair.forEach((p,i)=>add('k',p.v,i*.6))}
  kc.filter(n=>n.v<=902).sort((a,b)=>col(a)-col(b)).forEach((n,i)=>add('k',n.v,1+i*.6));
  if(!cand.k.length){kj.filter(n=>n.v<=3800).sort((a,b)=>col(a)-col(b)).forEach((n,i)=>add('k',Math.round(n.v/4.184),2+i*.6));if(!cand.k.length)free.filter(n=>n.v<=902&&n.v>=10).sort((a,b)=>col(a)-col(b)).forEach((n,i)=>add('k',n.v,4+i))}
  // letture possibili di un numero: com'è, senza la "g" letta come cifra, con la virgola persa (8,0 g -> 80 g o 809)
  const hyp=(w,n,c)=>{const dec=(v,c)=>{if(v>=10&&Number.isInteger(v)&&!/\D/.test(String(v)))add(w,v/10,c+(v%10?1.3:.8))};
    if(n.v<=100)add(w,n.v,c+(n.alt.length?.5:0));if(!n.alt.length)dec(n.v,c);n.alt.forEach(a=>{if(a<=100)add(w,a,c);dec(a,c)})};
  // --- macro: ogni numero va alla scritta più vicina in altezza
  K.sort((a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0]);
  // le righe senza parola nota continuano quella sopra (nomi lunghi o in più lingue)
  K.forEach((k,i)=>{if(k.k!=='?')return;for(let j=i-1;j>=0;j--){const q=K[j];if(k.p[1]-q.p[1]>k.h*1.7)break;if(q.k!=='?'&&Math.abs(q.p[0]-k.p[0])<k.h*5){k.k=q.k;k.cont=true;break}}});
  const lab=K.filter(k=>k.k!=='?');
  const g=N.filter(n=>(n.u===''||n.u==='g')&&(n.v<=999||(!n.u&&n.alt.length&&n.v<=9999)));
  // inclinazione delle righe della tabella: quella in cui numeri e scritte combaciano meglio, vicino a quella del testo
  const far=g.filter(n=>!lab.some(k=>k.l===n.l)&&lab.some(k=>k.p[0]<n.p[0])),en=[...kc,...kj].filter(n=>!lab.some(k=>k.l===n.l)),eL=lab.filter(k=>k.k==='e');
  const res=(n,k,a,b)=>Math.abs(n.p[1]-k.p[1]-(n.p[0]-k.p[0])*(a+b*(n.p[1]-ym)/yh))/Math.max(k.h,n.h);
  const ys=lab.map(k=>k.p[1]),ym=ys.length?(Math.min(...ys)+Math.max(...ys))/2:0,yh=ys.length?Math.max(1,(Math.max(...ys)-Math.min(...ys))/2):1;
  let slopes=[[0,0]];
  if(far.length>2&&lab.length>2){const al=[],mL=lab.filter(k=>'pcfbs'.includes(k.k)&&!k.cont);for(let a=-.2;a<=.2001;a+=.004)for(let b=-.06;b<=.0601;b+=.02){let e=0,q=0;for(const n of far){let m=1;for(const k of lab)if(k.p[0]<n.p[0]){const d=res(n,k,a,b);if(d<m)m=d}e+=m}
      e/=far.length;for(const k of mL){let m=1;for(const n of far)if(k.p[0]<n.p[0]){const d=res(n,k,a,b);if(d<m)m=d}q+=m}e+=mL.length?q/mL.length:0;
      if(eL.length&&en.length){let z=0;for(const n of en)z+=Math.min(1.2,...eL.map(k=>Math.max(0,res(n,k,a,b)-.35)));e+=z/en.length}
      al.push([a,b,e+Math.abs(a)*3+Math.abs(b)*2])}
    al.sort((x,y)=>x[2]-y[2]);slopes=[];for(const q of al){if(slopes.every(z=>Math.abs(z[0]-q[0])>.03))slopes.push(q);if(slopes.length>2)break}}
  let win=null;const base={};for(const w in cand)base[w]=cand[w].map(x=>({...x}));
  for(const[S0,S1,e0]of slopes){for(const w in cand)cand[w]=base[w].map(x=>({...x}));for(const n of g){n.w=null;n.d=9}
  for(const n of g){
    const same=lab.filter(k=>k.l===n.l&&k.i<n.i).pop();
    let best=null;
    if(same)best={k:same,d:0};
    else for(const k of lab){if(k.p[0]>n.p[0]+n.h||k.l===n.l)continue;const d=res(n,k,S0,S1)+(k.cont?.25:0);if(!best||d<best.d)best={k,d}}
    if(!best||best.d>1.05||!'pcfb'.includes(best.k.k))continue;
    n.w=best.k.k;n.d=best.d+(nearOther(n)?5:0)}
  // in ogni riga ordina per vicinanza alla colonna dei 100 g (o da sinistra)
  for(const w of'pcfb'){const l=g.filter(n=>n.w===w).sort((a,b)=>(a.d>=5)-(b.d>=5)||(c100?col(a)-col(b):a.p[0]-b.p[0]));
    l.forEach((n,i)=>{const c=i*.8+(n.d>=5?6:n.d)+(n.u==='g'?0:.15);hyp(w,n,c)})}
  // testo di seguito, senza tabella: il numero dopo la parola, anche a capo
  {const ev=[...K.map(k=>({k:k.k,p:k.p,h:k.h})),...g.map(n=>({n,p:n.p,h:n.h}))].sort((a,b)=>a.p[1]-b.p[1]),rows=[];
    for(const e of ev){const r=rows.find(r=>Math.abs(r.y-e.p[1])<e.h*.5);if(r){r.l.push(e);r.y+=(e.p[1]-r.y)*.3}else rows.push({y:e.p[1],l:[e]})}
    const q=rows.sort((a,b)=>a.y-b.y).flatMap(r=>r.l.sort((a,b)=>a.p[0]-b.p[0]));
    q.forEach((e,i)=>{if(!e.k||!'pcfb'.includes(e.k))return;let j=i+1;while(q[j]&&q[j].k==='?')j++;const n=q[j]&&q[j].n;if(!n||Math.abs(n.p[1]-e.p[1])>e.h*3.2)return;
      hyp(e.k,n,1.1)})}
  // valori sotto le parole (tabelline orizzontali)
  for(const w of'pcfb')if(!cand[w].length)for(const k of lab.filter(k=>k.k===w&&!k.cont)){const l=g.filter(n=>!n.w&&n.p[1]>k.p[1]+k.h*.5&&n.p[1]<k.p[1]+k.h*4&&Math.abs(n.p[0]-k.p[0]-k.h)<k.h*4).sort((a,b)=>a.p[1]-b.p[1]);if(l[0]&&l[0].v<=100)add(w,l[0].v,2)}
  // --- scegli la combinazione in cui i macronutrienti danno le calorie
  const l=w=>{const a=cand[w].sort((x,y)=>x.c-y.c).slice(0,w==='k'?6:8);return a.length?a:[{v:null,c:0}]};let bst=null;const all=[];
  for(const k of l('k'))for(const p of l('p'))for(const c of l('c'))for(const f of l('f'))for(const b of[...l('b'),{v:null,c:cand.b.length?1.2:0}]){
    const o={k:k.v,p:p.v,c:c.v,f:f.v,b:b.v};let s=k.c+p.c+c.c+f.c+b.c;
    if([k,p,c,f].every(x=>x.v!==null)){const gp=gapP(o),t=Math.max(6,o.k*.05);s+=o.p+o.c+o.f+(o.b||0)>101?30:gp<=t?gp/t*1.5:Math.min(12,3+gp/t);if(gp<=t&&o.p+o.c+o.f+(o.b||0)<=101)all.push({s,o})}
    if(!bst||s<bst.s)bst={s,o,cs:{p:p.c,c:c.c,f:f.c}}}
  bst.s+=((e0||0)-(slopes[0][2]||0))*4;if(!win||bst.s<win.s)win={...bst,all}}
  const o=win.o,ok=['k','p','c','f'].every(w=>o[w]!==null)&&o.p+o.c+o.f+(o.b||0)<=101&&gapP(o)<=Math.max(6,o.k*.045)&&'pcf'.split('').every(w=>win.cs[w]<4);
  // due spiegazioni diverse quasi ugualmente buone: non è una lettura sicura
  const dub=win.all.some(x=>x.s<win.s+1.2&&(Math.abs(x.o.p-o.p)>Math.max(.5,o.p*.12)||Math.abs(x.o.k-o.k)>Math.max(3,o.k*.02)));
  return{...o,k:o.k===null?null:Math.round(o.k),dub,ok:ok&&!dub&&(pair.some(p=>p.v===o.k)||kc.some(n=>n.v===o.k)||kj.some(n=>Math.round(n.v/4.184)===o.k)),kOk:o.k!==null&&pair.some(p=>p.v===o.k),per100:k100,n:['k','p','c','f'].filter(w=>o[w]!==null).length,kw:new Set(lab.map(k=>k.k)).size}}
const gap=o=>Math.abs(4*o.p+4*o.c+9*o.f+2*(o.b||0)-o.k);
G.Etichetta={parse,gap,keys};if(typeof module!=='undefined')module.exports=G.Etichetta;
})(typeof self!=='undefined'?self:globalThis);
