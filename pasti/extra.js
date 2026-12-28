'use strict';
/* Porzioni pronte e «Cosa mi manca?»: solo dati e conti, nessuna rete. I pesi sono indicativi e modificabili; i valori nutrizionali restano quelli di foods.js. */
const EX=(()=>{
const SML=['Piccola','Media','Grande'];
/* pesi della parte che si mangia, in grammi: piccola, media, grande */
const PEZZI={banana:[100,120,135],mela:[150,180,220],'mela-golden':[150,180,220],'mela-fuji':[150,180,220],'mela-gala':[150,180,220],'mela-granny-smith':[150,180,220],pera:[150,180,230],arancia:[95,130,185],mandarino:[60,75,100],pesca:[130,150,175],'pesca-noce':[130,140,155],albicocca:[30,35,45],prugna:[50,65,80],kiwi:[60,70,90],pompelmo:[150,200,250],fichi:[40,50,65],cachi:[130,170,220],limone:[50,60,85],avocado:[100,140,200],mango:[150,200,300],
 patate:[100,170,250],'patata-dolce':[100,130,180],pomodori:[90,120,180],zucchine:[120,200,300],carote:[50,60,75],melanzane:[250,350,500],cetriolo:[150,200,300],cipolla:[70,110,150],finocchio:[150,200,300],'peperone-rosso':[75,120,165],'peperone-verde':[75,120,165],'peperone-giallo':[75,120,165],
 'uovo-intero':[40,50,60],'pizza-margherita':[150,300,400],'cappuccino-senza-zucchero':[110,145,220],'latte-macchiato-senza-zucchero':[145,220,300],'cornetto-al-burro':[35,50,70],'cornetto-integrale':[35,50,70],mozzarella:[50,100,125],'hamburger-di-manzo-con-pane-grattugiato':[80,110,150]};
const NOMI={'pizza-margherita':['Trancio','Intera','Grande']};
/* porzione media in grammi (a crudo se il cibo si cuoce): per alimento, altrimenti per gruppo */
const MEDIE=[[/^(pasta-fresca|pasta-agli-spinaci|tortellini)/,100],[/^gnocchi/,150],[/^(pane|baguette|panino|focaccia|piadina|tortilla)/,50],[/^(fiocchi-d-avena|cornflakes|granola|crusca|avena|weetabix|riso-soffiato|cereali)/,40],[/^(fette-biscottate|gallette|cracker|grissini|biscotti|frollini)/,30],
 [/^(ceci-in|fagioli-(bianchi|rossi)-in|edamame)/,150],[/^(tofu|tempeh)/,100],[/^(prosciutto|bresaola|speck|mortadella|salame|coppa|affettato|pastrami)/,50],[/^(yogurt|kefir)/,150],[/^(ricotta|fiocchi-di-latte|quark|mozzarella|formaggio-di-capra-fresco)/,100],[/^(parmigiano|pecorino|emmental|fontina|provolone|gorgonzola|brie|feta|cheddar|gouda|edam)/,50],
 [/^(mandorle|noci|nocciole|anacardi|pistacchi|arachidi|pinoli|semi-|frutta-secca)/,30],[/^(burro-di-arachidi|crema-di|tahina|crema-spalmabile)/,15],[/^olio/,10],[/^burro$/,10],[/^(tonno-|salmone-in|sardine-sott)/,80],[/^salmone-affumicato/,50],[/^(insalata|lattuga|rucola|radicchio|valeriana|indivia)/,80],[/^(cioccolato)/,30],[/^gelato/,100],[/^proteine-del-siero/,30],[/^albume$/,100],[/^(minestrone|zuppa)/,250],[/^(salsa-di-pomodoro|ragu)/,100],[/^pesto/,30],[/^pure-di-patate/,200],[/^patatine-fritte/,150],[/^torta|^crostata|^plumcake|^cheesecake|^strudel|^panettone/,100]];
const GRUPPI={c:80,l:50,m:100,f:150,v:200,r:150,p:200};
const id=f=>String(f.id).replace(/^x/,''),r5=x=>Math.max(5,Math.round(x/5)*5);
function porzioni(f,k){if(!f||f.g==='mio')return null;const i=id(f);let t=PEZZI[i];if(f.po)t=[r5(f.po*.7),r5(f.po),r5(f.po*1.35)];
  if(!t){const m=MEDIE.find(([r])=>r.test(i)),b=m?m[1]:GRUPPI[f.g];if(!b)return null;t=[r5(b*.75),b,r5(b*1.35)]}
  /* lo stesso piatto pesato da cotto: stesse calorie, peso diverso */
  if(k==='c'&&f.r&&f.c&&f.c[0]>0&&f.g!=='e')t=t.map(x=>r5(x*f.r[0]/f.c[0]));
  return t.map((g,j)=>({n:(NOMI[i]||SML)[j],g}))}
/* parola detta: «una banana grande» */
const taglia=s=>/\bpiccol[oaie]\b/.test(s)?0:/\bmedi[oae]?\b/.test(s)?1:/\bgrand[ei]\b/.test(s)?2:-1;

/* cibi proposti: [alimento, quantità massima sensata in g, tipo]. a = carne o pesce, l = uova e latticini, v = vegetale */
const IDEE={
 p:[['petto-di-pollo',200,'a'],['petto-di-tacchino',200,'a'],['manzo-macinato-magro-5',180,'a'],['merluzzo',250,'a'],['salmone-d-allevamento',180,'a'],['gamberi',200,'a'],['tonno-al-naturale-sgocciolato',120,'a'],['bresaola',80,'a'],['yogurt-greco-magro-0',300,'l'],['fiocchi-di-latte',200,'l'],['uovo-intero',150,'l'],['albume',200,'l'],['proteine-del-siero-in-polvere',40,'l'],['parmigiano',40,'l'],['tofu',200,'v'],['tempeh',150,'v'],['edamame',150,'v'],['lenticchie',90,'v'],['ceci-in-scatola-sgocciolati',200,'v']],
 c:[['riso-bianco',110,'v'],['pasta-di-semola',110,'v'],['patate',350,'v'],['patata-dolce',300,'v'],['pane-integrale',100,'v'],['fiocchi-d-avena',70,'v'],['gallette-di-riso',40,'v'],['banana',135,'v'],['mela',220,'v'],['ceci-in-scatola-sgocciolati',200,'v'],['farro-spelta',110,'v']],
 f:[['olio-extravergine-d-oliva',20,'v'],['avocado',140,'v'],['mandorle',40,'v'],['noci',40,'v'],['burro-di-arachidi',30,'v'],['olive-verdi',60,'v'],['semi-di-chia',25,'v'],['salmone-d-allevamento',180,'a'],['uovo-intero',150,'l'],['parmigiano',40,'l']]};
const POS={p:1,c:2,f:3};
function idee(macro,manca,kcal,byId,modo){const i=POS[macro],out=[];if(!(manca>0))return out;
  for(const[n,max,t]of IDEE[macro]){if(modo==='l'&&t==='a'||modo==='v'&&t!=='v')continue;const f=byId.get('x'+n);if(!f)continue;const k=f.r?'r':'c',v=f[k];if(!(v[i]>0))continue;
    const lim=kcal>0&&v[0]>0?Math.max(5,Math.floor(kcal/v[0]*20)*5):max,g=Math.min(max,lim,Math.max(5,Math.ceil(manca/v[i]*20)*5)),d=v[i]*g/100,e=v[0]*g/100;out.push({f,k,g,d,e,tutto:d>=manca-.5,oltre:kcal==null?0:Math.max(0,e-kcal)})}
  return out.sort((a,b)=>(a.oltre>25)-(b.oltre>25)||b.tutto-a.tutto||(a.tutto?a.e-b.e:b.d-a.d))}
/* scambio: famiglie di alimenti simili. m = cosa resta uguale (c carboidrati, p proteine, f grassi, k calorie) */
const FAM=[
 {m:'c',l:['pasta-di-semola','riso-bianco','patate','pane-integrale','pasta-integrale','riso-integrale','patata-dolce','couscous','quinoa','farro-spelta','pane-bianco','gallette-di-riso','polenta'],g:['c','p']},
 {m:'c',l:['fiocchi-d-avena','pane-integrale','fette-biscottate','gallette-di-riso','cornflakes','banana'],re:/avena|cereali|granola|cornflakes|fette-biscottate|gallette|muesli/},
 {m:'p',l:['yogurt-greco-magro-0','bfage-total-0','bfage-total-2','fiocchi-di-latte','ricotta-di-latte-intero','mozzarella','albume','proteine-del-siero-in-polvere','uovo-intero'],re:/yogurt|fage|skyr|kefir|fiocchi-di-latte|ricotta|mozzarella|quark|proteine-del-siero|albume|formaggio|parmigiano|feta|emmental/},
 {m:'p',l:['petto-di-pollo','petto-di-tacchino','manzo-macinato-magro-5','merluzzo','tonno-al-naturale-sgocciolato','btonno-al-naturale-rio-mare-sgocciolato','salmone-d-allevamento','gamberi','bresaola','uovo-intero','albume','tofu','fiocchi-di-latte'],g:['m','f','e'],re:/tonno|prosciutto|bresaola|tofu|tempeh|salmone|tacchino|pollo|uov/},
 {m:'p',l:['lenticchie','ceci','fagioli','ceci-in-scatola-sgocciolati','piselli','edamame','tofu'],g:['l'],re:/^(ceci|fagioli|lenticchie|edamame)/},
 {m:'c',l:['mela','banana','pera','arancia','kiwi','fragole','mirtilli','ananas','pesca','uva','melone','mango'],g:['r']},
 {m:'k',l:['zucchine','broccoli','spinaci','carote','pomodori','finocchio','fagiolini','melanzane','cavolfiore','peperone-rosso','asparagi'],g:['v']},
 {m:'f',l:['olio-extravergine-d-oliva','avocado','mandorle','noci','burro-di-arachidi','olive-verdi','semi-di-chia','burro'],re:/^olio|avocado|mandorle|noci|nocciole|anacardi|pistacchi|arachidi|semi-|^olive|^burro|maionese/}];
const SM={p:1,c:2,f:3,k:0};
function famiglia(f,v){const i=id(f);if(f.rt)return{m:'k',piatto:true};
  let r=FAM.find(a=>a.l.includes(i)&&(!a.g||f.g!=='o'))||FAM.find(a=>a.re&&a.re.test(i))||FAM.find(a=>a.g&&a.g.includes(f.g));if(r)return r;
  const e=[['p',v[1]*4],['c',v[2]*4],['f',v[3]*9]].sort((a,b)=>b[1]-a[1])[0];return e[1]>0?FAM[e[0]==='c'?0:e[0]==='p'?3:7]:null}
/* f pesato nello stato k con valori v (già sul peso g): quantità degli altri che danno lo stesso macro */
function scambi(f,k,g,byId,m,modo){const v=(f[k]||[]).map(a=>a*g/100);if(!v.length)return null;const F=famiglia(f,v);if(!F)return null;const mm=m||F.m,j=SM[mm],out=[];
  let L=F.piatto?[...byId.values()].filter(x=>x.rt&&x!==f&&x.r[0]>0).map(x=>({x,s:x.n.split(' ')[0]===f.n.split(' ')[0]?0:1,d:Math.abs(x.po*x.r[0]/100-v[0])})).sort((a,b)=>a.s-b.s||a.d-b.d).filter((o,i,A)=>o.s===1||i<6).slice(0,12).map(o=>o.x)
    :(mm===F.m||mm==='k'?F.l:IDEE[mm].map(a=>a[0])).map(i=>byId.get(i[0]==='b'&&byId.has(i)?i:'x'+i));
  if(v[j]>0)for(const c of L){if(!c||c===f||c.id===f.id)continue;const s=c[k]?k:c.r?'r':'c',w=c[s];if(!(w[j]>0))continue;let q=v[j]/w[j]*100;q=q>=20?r5(q):Math.max(1,Math.round(q));if(q>700)continue;out.push({f:c,k:s,g:q,v:w.map(a=>a*q/100),dk:w[0]*q/100-v[0]})}
  return{m:mm,base:F.m,v,l:out,piatto:!!F.piatto}}
/* abbinamenti che chiudono insieme calorie, proteine, carboidrati e grassi. [alimento, minimo, massimo, passo] in g */
const A={pollo:['petto-di-pollo',60,220,5],tacchino:['petto-di-tacchino',60,220,5],manzo:['manzo-macinato-magro-5',60,200,5],merluzzo:['merluzzo',80,280,5],salmone:['salmone-d-allevamento',60,200,5],tonno:['tonno-al-naturale-sgocciolato',50,160,5],uova:['uovo-intero',50,150,50],albume:['albume',50,250,10],yogurt:['yogurt-greco-magro-0',80,350,10],fiocchi:['fiocchi-di-latte',60,250,10],whey:['proteine-del-siero-in-polvere',10,40,5],tofu:['tofu',60,250,10],lenticchie:['lenticchie',30,110,5],ceci:['ceci-in-scatola-sgocciolati',60,250,10],
 riso:['riso-bianco',20,120,5],pasta:['pasta-di-semola',20,120,5],patate:['patate',80,450,10],pane:['pane-integrale',20,130,5],couscous:['couscous',20,110,5],avena:['fiocchi-d-avena',15,90,5],gallette:['gallette-di-riso',8,50,2],banana:['banana',50,240,10],
 olio:['olio-extravergine-d-oliva',3,25,1],avocado:['avocado',30,140,5],mandorle:['mandorle',5,45,5],noci:['noci',5,45,5],arachidi:['burro-di-arachidi',5,35,5]};
const ABB=[['a','pollo','riso','olio'],['a','merluzzo','patate','olio'],['a','tonno','pasta','olio'],['a','manzo','patate','olio'],['a','salmone','riso'],['a','salmone','albume','patate'],['a','tacchino','pane','avocado'],['a','tonno','pane','olio'],['l','uova','albume','pane'],['l','yogurt','avena','mandorle'],['l','whey','banana','arachidi'],['l','fiocchi','gallette','noci'],['l','yogurt','banana','noci'],['l','whey','avena','mandorle'],['v','tofu','riso','olio'],['v','lenticchie','riso','olio'],['v','ceci','couscous','olio'],['v','tofu','lenticchie','pane']];
/* r = [kcal,p,c,f] rimasti. Errore in calorie; sforare pesa più che restare sotto */
function abbina(r,byId,modo){const E=t=>{let e=0;[[0,.8,2.5],[1,4,1],[2,4,1.3],[3,9,1.3]].forEach(([i,w,su])=>{const d=(t[i]-r[i])*w;e+=d*d*(d>0?su*su:1)});return e},out=[];
  for(const[t,...n]of ABB){if(modo==='l'&&t==='a'||modo==='v'&&t!=='v')continue;let L=n.map(k=>{const[i,min,max,st]=A[k],f=byId.get('x'+i),k2=f&&(f.r?'r':'c');return{f,k:k2,v:f&&f[k2],min,max,st,g:0}});if(L.some(o=>!o.v))continue;
    const tot=()=>[0,1,2,3].map(i=>L.reduce((a,o)=>a+o.v[i]*o.g/100,0));
    const passa=()=>{for(let q=0;q<60;q++){let mosso=false;for(const o of L){let best=E(tot()),bg=o.g;const g0=o.g;for(let g=0;g<=o.max;g=g?g+o.st:o.min){o.g=g;const e=E(tot());if(e<best-1e-6){best=e;bg=g}}o.g=bg;if(bg!==g0)mosso=true}if(!mosso)break}};
    passa();L=L.filter(o=>o.g>0);if(L.length<2)continue;const v=tot();out.push({l:L.map(({f,k,g})=>({f,k,g})),v,e:E(v),t:n[0]})}
  out.sort((a,b)=>a.e-b.e);const c={};return out.filter(o=>(c[o.t]=(c[o.t]||0)+1)<=1).slice(0,6)}
/* proposte personali: vuote per tutte. Ognuna ha come preferiti i pasti che ha salvato */
const PREF=typeof PREFERITI==='undefined'?[]:PREFERITI;
/* preferiti + pasti salvati: quantità piene se ci stanno, altrimenti ridotte in proporzione alle calorie rimaste */
function preferiti(kcal,byId,modo,salvati,ora){const L=PREF.map(p=>({n:p.n,m:p.m,l:p.l.map(([i,g])=>{const f=byId.get(i)||byId.get('x'+i);return{f,k:f.r?'r':'c',g}})}));
  for(const p of salvati||[]){const l=p.items.map(e=>{const f=byId.get(e.f);return f&&{f,k:e.k||(f.r?'r':'c'),g:e.g}});if(l.length>1&&l.every(o=>o&&o.f[o.k]))L.push({n:p.n,m:p.m,l})}
  const no=f=>modo!=='t'&&('mf'.includes(f.g)||/pollo|tacchino|tonno|manzo|prosciutto|salmone|bresaola|carne|pesce/i.test(f.n+(f.rt||[]).join(' '))||modo==='v'&&('e'.includes(f.g)||/yogurt|fage|whey|latte|formaggio|mozzarella|ricotta|uov|album|burro$|siero|proteine|parmigiano|miele/i.test(f.n+(f.rt||[]).join(' '))));
  const val=l=>[0,1,2,3].map(i=>l.reduce((a,o)=>a+o.f[o.k][i]*o.g/100,0));
  return L.filter(p=>!p.l.some(o=>no(o.f))).map(p=>{const t=val(p.l)[0],q=t>kcal+30?kcal/t:1;if(q<.4)return null;const l=q===1?p.l:p.l.map(o=>({...o,g:o.g*q<25?Math.max(1,Math.round(o.g*q)):Math.round(o.g*q/5)*5}));return{n:p.n,m:p.m,l,v:val(l),rid:q<1}}).filter(Boolean).sort((a,b)=>(b.m===ora)-(a.m===ora)).slice(0,6)}
return{porzioni,taglia,idee,scambi,abbina,preferiti,FAM,IDEE,PEZZI}})();
if(typeof module!=='undefined')module.exports=EX;
