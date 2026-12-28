/* Dal parlato italiano a una lista di alimenti. Nessuna rete, nessuna IA: solo regole verificabili. */
(function(root){
const NUM={zero:0,un:1,uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,undici:11,dodici:12,tredici:13,quattordici:14,quindici:15,sedici:16,diciassette:17,diciotto:18,diciannove:19,mezzo:.5,mezza:.5};
const TENS={venti:20,trenta:30,quaranta:40,cinquanta:50,sessanta:60,settanta:70,ottanta:80,novanta:90};
const ONES=['','uno','due','tre','quattro','cinque','sei','sette','otto','nove'];
const W2N=Object.assign({},NUM,TENS);
for(const [t,v] of Object.entries(TENS))for(let i=1;i<10;i++){const o=ONES[i];W2N[(/^[uo]/.test(o)?t.slice(0,-1):t)+o]=v+i}
(function(){const low=Object.entries(W2N).filter(([,v])=>v>=1&&v<100&&Number.isInteger(v));
  for(let h=1;h<10;h++){const p=(h===1?'':ONES[h])+'cento';W2N[p]=h*100;for(const [w,v] of low){if(w==='un'||w==='una')continue;W2N[p+w]=h*100+v;if(/^o/.test(w))W2N[p.slice(0,-1)+w]=h*100+v}}
  W2N.mille=1000})();
const UNIT={g:'g',gr:'g',grammo:'g',grammi:'g',kg:'kg',chilo:'kg',chili:'kg',chilogrammo:'kg',chilogrammi:'kg',etto:'hg',etti:'hg',hg:'hg',ml:'ml',millilitro:'ml',millilitri:'ml',cl:'cl',centilitri:'cl',dl:'dl',decilitri:'dl',l:'l',litro:'l',litri:'l',
 cucchiaio:'cucchiaio',cucchiai:'cucchiaio',cucchiaino:'cucchiaino',cucchiaini:'cucchiaino',tazza:'tazza',tazze:'tazza',tazzina:'tazzina',tazzine:'tazzina',bicchiere:'bicchiere',bicchieri:'bicchiere',bicchierino:'bicchierino',bicchierini:'bicchierino',fetta:'fetta',fette:'fetta',fettina:'fetta',pezzo:'pezzo',pezzi:'pezzo',vasetto:'vasetto',vasetti:'vasetto',scatoletta:'scatoletta',scatolette:'scatoletta',lattina:'lattina',lattine:'lattina',bustina:'bustina',bustine:'bustina',pacchetto:'pacchetto',pacchetti:'pacchetto',porzione:'porzione',porzioni:'porzione',piatto:'piatto',piatti:'piatto',ciotola:'ciotola',ciotole:'ciotola',manciata:'manciata',misurino:'misurino',misurini:'misurino',scoop:'misurino',bottiglia:'bottiglia',quadratino:'quadratino',quadratini:'quadratino',cubetto:'cubetto',cubetti:'cubetto'};
const METRIC={g:1,kg:1000,hg:100},VOL={ml:1,cl:10,dl:100,l:1000};
const MEAL={colazione:'colazione',pranzo:'pranzo',cena:'cena',merenda:'spuntini',spuntino:'spuntini',spuntini:'spuntini',snack:'spuntini'};
const COOKED=/^(cott[oaie]|bollit[oaie]|less[oaie]|lessat[oaie]|grigliat[oaie]|arrostit[oaie]|arrosto|scottat[oaie]|saltat[oaie]|stufat[oaie]|sod[oaie])$/,RAW=/^(crud[oaie])$/;
const STOP=new Set('e ed di del dello della dei degli delle d al allo alla ai agli alle a il lo la i gli le l in nel nella ho mangiato mangiati mangiate mangiata bevuto bevuti preso presi presa mi sono fatto fatta fatti aggiungi aggiungimi segna segnami segnamelo inserisci metti mettimi scrivi oggi anche ancora circa quasi po di\' pesato pesata pesati pesate peso pesando della\' erano era sono che e\' stamattina stasera poi infine quindi allora ok con'.split(' '));
const FILL=new Set('fresco fresca freschi fresche bio biologico biologica biologici italiano italiana sgocciolato sgocciolata sgocciolati sgocciolate scolato scolata scolati piccolo piccola piccoli piccole medio media medi medie grande grandi buono buona normale normali semplice semplici'.split(' '));
const SPECIAL={uovo:'uov',uova:'uov',pesce:'pescefish',pesci:'pescefish',cacao:'cacaop',te:'te',ali:'ali',mais:'mais'};

const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`´]/g,"'");
function stem(w){if(SPECIAL[w])return SPECIAL[w];let s=w.replace(/(ch|gh)[ei]$/,m=>m[0]).replace(/[aeiou]+$/,'');return s.length<2?w:s}
const words=s=>norm(s).replace(/(\d+)\s*(%|per cento)/g,' pc$1 ').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
const key=(s)=>words(s).filter(w=>!STOP.has(w)).map(stem);

/* ---------- ricerca ---------- */
function lev1(a,b){if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1||Math.min(la,lb)<5)return false;let i=0,j=0,d=0;while(i<la&&j<lb){if(a[i]===b[j]){i++;j++;continue}if(++d>1)return false;if(la>lb)i++;else if(lb>la)j++;else{i++;j++}}return d+(la-i)+(lb-j)<=1}
function Index(foods){
  const rows=[];
  foods.forEach(f=>{[f.n,...(f.a||[])].forEach(a=>{const k=key(f.g==='z'?words(a).filter(w=>!COOKED.test(w)&&!RAW.test(w)&&!/^(forno|griglia|vapore|preparat[oaie])$/.test(w)).join(' '):a);if(k.length)rows.push({f,k,main:f.g!=='z'})})});
  /* nomi di piatti di più parole («pasta e fagioli», «panna cotta»): si riconoscono interi, prima di dividere la frase */
  rows.piatti=[];foods.forEach(f=>{if(f.rt)[f.n,...(f.a||[])].forEach(a=>{const w=norm(a).replace(/[^a-z0-9]+/g,' ').trim();if(w.includes(' ')||w==='parmigiana')rows.piatti.push({f,w,re:new RegExp('(^|[^a-z0-9])'+w.split(' ').join("[ ']+")+'(?![a-z0-9])','g'),
    /* con un peso davanti il numero può riferirsi al solo ingrediente: in quel caso si divide come sempre */
    amb:/ (e|con|col|coi) |bianco|(patat|verdur|grigliat).*|cotto$/.test(w)})})});
  rows.piatti.sort((a,b)=>b.w.length-a.w.length);
  return rows;
}
const PESO=/\d\s*(g|gr|grammi|grammo|kg|etti|etto|hg)( di| d)?\s*$/;
function interi(t,index){t=norm(t);if(!/\d/.test(t))t=t.replace(/,\s*(?=\S)/g,' ,');
  (index.piatti||[]).forEach((p,i)=>{t=t.replace(p.re,(m,b,at)=>p.amb&&PESO.test(t.slice(0,at)+b)?m:b+' zzp'+i+' ')});return t}
function find(index,text,limit){
  let q=key(text);const fq=q.filter(w=>FILLS.has(w));const q2=q.filter(w=>!FILLS.has(w));if(q2.length)q=q2;
  if(!q.length)return[];
  const best=new Map();
  for(const r of index){
    let k=r.k;const k2=k.filter(w=>!FILLS.has(w)||q.includes(w));if(k2.length)k=k2;
    let hit=0;const left=k.slice();
    for(const w of q){let i=left.indexOf(w);if(i>=0){hit+=1;left.splice(i,1);continue}i=left.findIndex(x=>lev1(x,w));if(i>=0){hit+=.85;left.splice(i,1)}}
    if(!hit)continue;
    let s=.62*hit/q.length+.38*hit/k.length;if(!r.main)s-=.02;for(const w of r.k)if(FILLS.has(w))s+=fq.includes(w)?.012:-.03;if(r.f.g==='mio')s+=.03;if(r.f.b)s+=.0005;
    const o=best.get(r.f);if(!o||s>o)best.set(r.f,s);
  }
  return[...best].map(([f,s])=>({f,s})).sort((a,b)=>b.s-a.s||a.f.n.length-b.f.n.length).slice(0,limit||8);
}
const FILLS=new Set([...FILL].map(stem));
const SURE=.975;

/* ---------- testo -> voci ---------- */
function pre(t){
  t=' '+norm(t).replace(/\n/g,' , ')+' ';
  t=t.replace(/(\d)[.,](\d)/g,'$1.$2').replace(/(\d+)\s*(%|per cento)/g,' pc$1 ');
  t=t.replace(/\b1\s*\/\s*2\b/g,' 0.5 ').replace(/(\d)([a-z])/g,(m,a,b)=>a+' '+b).replace(/\bpc (\d)/g,'pc$1');
  t=t.replace(/[;:!?]|\.(?!\d)/g,' , ').replace(/,/g,' , ').replace(/'/g,' ');
  t=t.replace(/\s+/g,' ');
  // nomi in cui "cotto/crudo", "fette", "con" fanno parte dell'alimento
  t=t.replace(/\b(prosciutto|salame) (cotto|crudo)\b/g,'$1_$2').replace(/\bfett[ae] biscottat([ae])\b/g,'fette_biscottate')
     .replace(/\bcon (la )?pelle\b/g,'con_pelle').replace(/\bcon (il )?pane\b/g,'con pane')
     .replace(/\bcorn flakes\b/g,'cornflakes').replace(/\b(quattro|4) (formaggi|stagioni)\b/g,'quattro_$2').replace(/\b(yogurt greco|coca cola|coca|pepsi|yogurt) (zero|0|pc0)( grassi)?\b/g,(m,a)=>/yog/.test(a)?a+' magro':a+' zero_').replace(/\bsenza grassi\b/g,'magro')
     .replace(/\bun po( di)?\b/g,' ').replace(/\b(piu|pi) o meno\b/g,' ').replace(/\ba testa\b/g,' ');
  t=t.replace(/\b(?:alla|in|ai|al|a) (?:griglia|piastra|padella|forno|vapore|ferri|bollore|microonde)\b/g,' cotto ');
  t=t.replace(/\b(cento|\w+cento) (?!\w*cento)(\w+)\b/g,(m,a,b)=>W2N[a]>=100&&W2N[b]&&W2N[b]>=1&&W2N[b]<100&&!/^un/.test(b)?String(W2N[a]+W2N[b]):m);
  return t.trim();
}
function tokens(t){
  const w=t.split(' ').filter(Boolean),out=[];
  for(let i=0;i<w.length;i++){
    const x=w[i],nx=w[i+1];
    if(x===','){out.push({t:'X',strong:true});continue}
    if(x==='e'||x==='ed'||x==='piu'||x==='con'||x==='poi'){
      if((x==='e'||x==='ed')&&(nx==='mezzo'||nx==='mezza')){const q=[...out].reverse().find(o=>o.t==='Q'||o.t==='X');const af=w[i+2];const last=out[out.length-1];if(q&&q.t==='Q'&&(last===q||af===undefined||af===',')){q.n+=.5;i++;continue}}
      out.push({t:'X',w:x});continue}
    if(MEAL[x]){while(out.length&&out[out.length-1].t==='P')out.pop();out.push({t:'M',m:MEAL[x]});continue}
    if(COOKED.test(x)){dropPrep(out);out.push({t:'S',s:'c'});continue}
    if(RAW.test(x)){dropPrep(out);out.push({t:'S',s:'r'});continue}
    if((x==='secco'||x==='secca'||x==='secchi'||x==='secche')){out.push({t:'W',w:x,dry:true});continue}
    let n=/^\d+(\.\d+)?$/.test(x)?parseFloat(x):W2N[x];
    if(n!==undefined){
      let q={t:'Q',n,word:/^un[oa]?$/.test(x)};
      if(nx!==undefined&&UNIT[nx]){q.u=UNIT[nx];i++}
      else if(nx==='mezzo'&&UNIT[w[i+2]]){q.n+=.5;q.u=UNIT[w[i+2]];i+=2}
      const pv=w[i-(q.u?2:1)];q.each=pv==='da';
      out.push(q);continue}
    if(UNIT[x]&&!['l','g'].includes(x)&&x!=='pezzo'){ // "cucchiaio d'olio" senza numero = 1
      if(['fettina','fetta','fette'].includes(x)&&!nx){out.push({t:'W',w:x});continue}
      out.push({t:'Q',n:1,u:UNIT[x],word:true});continue}
    if(x==='tutto'||x==='tutti'||x==='tutte'){out.push({t:'A'});continue}
    if(/^(a|da|per|di|al)$/.test(x)){out.push({t:'P',w:x});continue}
    if(STOP.has(x))continue;
    out.push({t:'W',w:x.replace(/_$/,'').replace(/_/g,' ')});
  }
  return out.filter(o=>o.t!=='P');
}
function dropPrep(o){while(o.length&&o[o.length-1].t==='P')o.pop()}
function parse(text,index,opt){
  opt=opt||{};
  const tk=tokens(pre(interi(text,index))),segs=[];let cur={x:null,k:[]};
  for(const k of tk){if(k.t==='X'){segs.push(cur);cur={x:k,k:[]}}else cur.k.push(k)}segs.push(cur);
  let glob=null;const list=[];let meal=null,firstMealAt=-1;
  const fresh=()=>({q:null,w:[],s:null,meal});
  for(const sg of segs){
    let ks=sg.k;if(!ks.length)continue;
    const ai=ks.findIndex(k=>k.t==='A');
    if(ai>=0){const st=ks.slice(ai).find(k=>k.t==='S');if(st){glob=st.s;ks=ks.slice(0,ai);if(!ks.length)continue}else ks=ks.filter(k=>k.t!=='A')}
    const first=ks.find(k=>k.t==='Q'||k.t==='W');
    const qFirst=first&&first.t==='Q';let e=fresh(),done=[];
    const push=()=>{if(e.q||e.w.length||e.s)done.push(e);e=fresh()};
    for(let i=0;i<ks.length;i++){const k=ks[i];
      if(k.t==='M'){if(e.w.length)push();meal=k.m;if(firstMealAt<0)firstMealAt=list.length+done.length;e.meal=meal;continue}
      if(k.t==='Q'){
        const tgt=e.w.length||e.q?e:done[done.length-1];
        if(k.each&&tgt&&tgt.q&&tgt.w.length&&(k.u in METRIC||k.u in VOL)){tgt.q={n:tgt.q.n*k.n,u:k.u};continue}
        if(qFirst){if(e.w.length||e.q)push();e.q=k}
        else{if(e.q)push();e.q=k}
        continue}
      if(k.t==='S'){if(!e.w.length&&!e.q&&done.length)done[done.length-1].s=k.s;else e.s=k.s;continue}
      if(k.t==='W'){if(!qFirst&&e.q)push();e.w.push(k.w);if(k.dry)e.dry=true}
    }
    push();
    // "ricotta e spinaci", "prosciutto e funghi": unisci solo se esiste davvero un alimento con quel nome
    if(sg.x&&!sg.x.strong&&done.length===1&&done[0].w.length&&list.length&&(!done[0].q||!list[list.length-1].q&&!qFirst)){
      const p=list[list.length-1],j=p.w.concat(done[0].w).join(' ');
      if(p.w.length){const a=find(index,j,1)[0];/* un piatto pronto non assorbe un peso dato al solo ingrediente: «80 g di pasta con tonno» resta due voci */
        const pesato=p.q&&(p.q.u in METRIC||p.q.u in VOL||!p.q.u&&p.q.n>=20);if(a&&a.s>=SURE&&!(a.f.rt&&(pesato||p.s||done[0].s||done[0].q))){p.w=p.w.concat(done[0].w);if(done[0].s)p.s=done[0].s;if(done[0].q)p.q=done[0].q;continue}}
    }
    // solo stato ("... , crudo") o solo quantità ("pasta, 120 grammi") riferiti alla voce precedente
    for(const d of done){const p=list[list.length-1];
      if(!d.w.length&&p){if(d.s&&!d.q){if(!p.s)p.s=d.s;continue}if(d.q&&!p.q){p.q=d.q;if(d.s)p.s=d.s;continue}}
      list.push(d)}
  }
  if(meal&&firstMealAt>0)for(let i=0;i<firstMealAt&&i<list.length;i++)if(!list[i].meal)list[i].meal=list[firstMealAt]?null:meal;
  return list.filter(e=>e.w.length).map(e=>resolve(e,index,glob,opt));
}
function resolve(e,index,glob,opt){
  const hit=e.w.map(w=>/^zzp(\d+)$/.exec(w)).find(Boolean),pt=hit&&index.piatti[+hit[1]];
  const phrase=e.w.map(w=>/^zzp\d+$/.test(w)?index.piatti[+w.slice(3)].w:w).join(' '),memo=opt.memo||{};
  let c=find(index,phrase,6);
  const mk=key(phrase).join(' '),m=memo[mk];
  let food=null,sure=false;
  if(m&&(food=index.map(r=>r.f).find(f=>f.id===m)))sure=true;
  else if(c.length&&c[0].s>=.45){food=c[0].f;sure=c[0].s>=SURE&&!(c[1]&&c[1].s>=c[0].s-.0001&&c[1].f.g!=='z')}
  if(pt){food=pt.f;sure=true}
  let st=e.s||glob||null;
  /* «80 g di pasta al pesto a crudo»: il peso è della pasta, non del piatto. Meglio chiedere */
  if(food&&food.rt&&(st==='r'||e.q&&e.q.u in METRIC&&e.q.n*METRIC[e.q.u]<food.po*.5))sure=false;
  if(!st&&e.dry&&food&&'clp'.includes(food.g))st='r';
  return{phrase,key:mk,food,sure,alts:(food&&food.rt&&!sure?find(index,phrase.split(' ')[0],1):[]).concat(c).map(x=>x.f).filter((f,i,A)=>f!==food&&A.indexOf(f)===i).slice(0,3),state:st,q:e.q?{n:e.q.n,u:e.q.u||null}:null,meal:e.meal||null};
}
/* quantità -> grammi. approx = stima da porzioni LARN o da un peso ricordato */
function grams(q,food,mem){
  if(!q)return{g:null};
  if(q.u in METRIC)return{g:q.n*METRIC[q.u]};
  if(q.u in VOL){if(food&&food.d)return{g:q.n*VOL[q.u]*food.d};return{g:null,why:'vol'}}
  const u=q.u||'pezzo';
  const m=mem&&food&&mem[food.id+'|'+u];if(m)return{g:q.n*m,approx:'tuo'};
  if(food&&food.u){let v=food.u[u];if(v){let g=typeof v==='string'?parseFloat(v)*(food.d||1):v;return{g:q.n*g,approx:'larn'}}}
  if(!q.u&&q.n>=20)return{g:q.n};
  return{g:null,why:'pezzo',u};
}
const ASK='mfclp';
/* stato effettivo: {k:'r'|'c'|null, need:true se va scelto, miss:true se il valore richiesto non esiste} */
function stateOf(food,want){
  if(!food)return{k:null};
  const r=!!food.r,c=!!food.c,ask=ASK.includes(food.g)||!!food.only;
  if(want){if(food[want])return{k:want};if(ask)return{k:null,need:true,miss:true};return{k:r?'r':'c'}}
  if(ask)return{k:null,need:true};
  return{k:r?'r':'c'};
}
function calc(food,k,g){const v=food[k];return v.map(x=>x*g/100)}
const API={parse,find,Index,grams,stateOf,calc,key,norm,SURE};
if(typeof module!=='undefined')module.exports=API;else root.P=API;
})(typeof window!=='undefined'?window:globalThis);
