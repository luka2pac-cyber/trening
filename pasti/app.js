'use strict';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MEALS=[['colazione','Colazione'],['pranzo','Pranzo'],['cena','Cena'],['spuntini','Spuntini']],MN=Object.fromEntries(MEALS);
const KEY='pasti_v1';
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),HOME=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const flag=(k,v)=>{try{if(v===undefined)return localStorage.getItem('pasti_'+k);v===null?localStorage.removeItem('pasti_'+k):localStorage.setItem('pasti_'+k,v)}catch(e){}return null};
document.addEventListener('touchstart',()=>{},{passive:true}); // attiva :active su iOS
/* la tastiera di iOS copre la pagina senza ridimensionarla: il foglio segue l'area visibile */
const VV=window.visualViewport;function fit(){if(!VV)return;const st=document.documentElement.style,kb=innerHeight-VV.height>120;st.setProperty('--vh',VV.height+'px');st.setProperty('--vt',Math.max(0,VV.offsetTop)+'px');document.documentElement.classList.toggle('kb',kb)}
if(VV){VV.addEventListener('resize',fit);VV.addEventListener('scroll',fit);fit()}
let lockY=0;function lock(on){const b=document.body;if(on&&!b.classList.contains('lock')){lockY=scrollY;b.style.top=-lockY+'px';b.classList.add('lock')}else if(!on&&b.classList.contains('lock')){b.classList.remove('lock');b.style.top='';scrollTo(0,lockY)}}
let S={entries:[],foods:[],goal:null,prof:null,memo:{},pieces:{}};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){toast('Spazio del telefono pieno: il dato non è stato salvato');return false}}
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dt=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c,12)},addD=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date());
let day=today(),ALL,IDX,BYID;
function reindex(){ALL=S.foods.concat(FOODS);IDX=P.Index(ALL);BYID=new Map(ALL.map(f=>[f.id,f]))}reindex();
const n0=x=>Math.round(x).toLocaleString('it-IT',{useGrouping:'always'}),n1=x=>(Math.round(x*10)/10).toLocaleString('it-IT');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const val=e=>e.v.map(x=>x*e.g/100);
const sum=l=>l.reduce((a,e)=>val(e).map((x,i)=>a[i]+x),[0,0,0,0,0]);
const ofDay=d=>S.entries.filter(e=>e.d===d);
let tt;function toast(m,undo){const t=$('toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent='Annulla';b.onclick=()=>{undo();t.classList.remove('on')};t.append(b)}t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),undo?6000:3800)}

/* ---------- giornata ---------- */
function dayName(d){const t=today();if(d===t)return'Oggi';if(d===addD(t,-1))return'Ieri';if(d===addD(t,1))return'Domani';return dt(d).toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'long'})}
const A0=-120,A1=120;let lastA=A0;
function dial(kcal){
  const goal=S.goal&&S.goal.k;let max=goal?Math.ceil(goal*1.2/250)*250:2500;while(kcal>max)max+=500;
  const c=170,R=150,pt=(a,r)=>[c+r*Math.sin(a*Math.PI/180),c-r*Math.cos(a*Math.PI/180)].map(x=>x.toFixed(1));
  const ang=v=>A0+(A1-A0)*v/max,step=max>4000?100:50;let s='';
  for(let v=0;v<=max;v+=step){const big=v%500===0,mid=v%250===0,a=ang(v),p=pt(a,R),q=pt(a,R-(big?20:mid?14:9)),on=v<=kcal&&kcal>0;
    s+=`<path d="M${p}L${q}" stroke="${on?'#FF5C93':'rgba(247,230,225,.42)'}" stroke-width="${big?3:2}" stroke-linecap="round"/>`;
    if(big){const l=pt(a,R-35);s+=`<text x="${l[0]}" y="${+l[1]+4}" fill="#E3B7BC" font-size="12.5" font-weight="600" text-anchor="middle">${n0(v)}</text>`}}
  if(goal){const a=ang(goal);s+=`<path d="M${pt(a,R+4)}L${pt(a-3.4,R+16)}L${pt(a+3.4,R+16)}Z" fill="#FFCF9E"/>`}
  const a=ang(Math.min(kcal,max));
  const lab=goal?(kcal<=goal?`restano ${n0(goal-kcal)}<br>su ${n0(goal)} kcal`:`${n0(kcal-goal)} in più<br>su ${n0(goal)} kcal`):'kcal';
  $('dial').innerHTML=`<svg viewBox="0 0 340 262" aria-hidden="true">${s}<g id="needle" style="transform:rotate(${lastA}deg)"><path d="M170 ${c-R+3}l5 21h-10z" fill="#fff"/></g></svg><div class="read"><b>${n0(kcal)}</b><span>${lab}</span></div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const n=$('needle');if(n)n.style.transform=`rotate(${a}deg)`}));lastA=a;
}
/* il gluteo sulla linea: 0 = partenza, 1 = obiettivo; piatto, poi pompato, moscio se si supera */
let gCur=0,gAnim;const mix=(a,b,t)=>a+(b-a)*t;
function gluteo(f){
  const over=f>1.0001,u=over?1:Math.pow(Math.max(0,f),1.15),s=over?Math.min(1,.55+(f-1)/.15*.45):0;
  const W=mix(mix(14,27,u),21,s),top=-46,ym=mix(mix(-29,-29,u),-15,s),bot=mix(mix(-15,-12,u),-1,s),cl=mix(mix(-18,-20,u),-15,s),ww=mix(11.5,12.5,s),n=x=>x.toFixed(1);
  const hip=mix(mix(.5,1.02,u),.42,s)*W+mix(5,0,Math.max(u,s)),lx=W*mix(.5,.56,s),up=mix(-41,-30,s);
  const side=k=>`C${n(k*hip)} ${n(up)} ${n(k*W)} ${n(ym-9)} ${n(k*W)} ${n(ym)}`;
  const body=`M0 ${top}L${n(ww)} ${top}${side(1)}C${n(W)} ${n(mix(ym+11,bot-1,s))} ${n(W*.8)} ${n(bot)} ${n(lx)} ${n(bot)}C${n(W*.2)} ${n(bot)} 1 ${n(mix(cl+5,cl+9,s))} 0 ${n(cl)}C-1 ${n(mix(cl+5,cl+9,s))} ${n(-W*.2)} ${n(bot)} ${n(-lx)} ${n(bot)}C${n(-W*.8)} ${n(bot)} ${n(-W)} ${n(mix(ym+11,bot-1,s))} ${n(-W)} ${n(ym)}C${n(-W)} ${n(ym-9)} ${n(-hip)} ${n(up)} ${n(-ww)} ${top}Z`;
  const legs=k=>`<path d="M${n(k*W*.86)} -20L${n(k*W*.72)} 0H${n(k*3)}L${n(k*1.5)} -20Z" fill="#F2B79F"/>`;
  let x=legs(1)+legs(-1)+`<path d="${body}" fill="${over?'#C9708E':'#FF5C93'}"/><path d="M${-ww-.6} ${top-1}h${n(2*ww+1.2)}v6h${n(-2*ww-1.2)}z" fill="${over?'#EBC9D3':'#fff'}"/><path d="M0 ${top+9}Q${n(mix(-1.6,0,s))} ${n((top+cl)/2)} 0 ${n(cl)}" fill="none" stroke="#4A0F20" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>`;
  if(!over&&u>.3)x+=[-1,1].map(k=>`<ellipse cx="${n(k*W*.56+2)}" cy="${n(ym-3)}" rx="${n(W*.13)}" ry="${n(W*.2)}" transform="rotate(${k*18} ${n(k*W*.56+2)} ${n(ym-3)})" fill="#fff" opacity="${n((u-.3)*.8)}"/>`).join('');
  if(over)x+=[-1,1].map(k=>`<path d="M${n(k*W*.25)} ${n(bot-7)}q${n(k*W*.28)} 4 ${n(k*W*.55)} -.5M${n(k*W*.3)} ${n(bot-13)}q${n(k*W*.22)} 3 ${n(k*W*.42)} 0" fill="none" stroke="#4A0F20" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round"/>`).join('');
  if(!over&&f>=.9)x+=[[-34,-42,5],[27,-55,5],[-36,-22,4]].map(([a,b,r])=>`<path d="M${a} ${b-r}Q${a} ${b} ${a+r} ${b}Q${a} ${b} ${a} ${b+r}Q${a} ${b} ${a-r} ${b}Q${a} ${b} ${a} ${b-r}Z" fill="#FFCF9E"/>`).join('');
  return x}
function pista(kcal){
  const goal=S.goal&&S.goal.k,B=$('glu');
  if(!goal){B.innerHTML='<button class="lk" id="gSet">Imposta l\'obiettivo per far partire il gluteo</button>';$('gSet').onclick=openSet;gCur=0;return}
  const f=Math.round(kcal)/goal,X0=30,X1=270,X2=330,XF=300,Y=66,xx=v=>v<=1?X0+(X1-X0)*v:X1+(X2-X1)*Math.min(1,(v-1)/.15);
  const say=f===0?'Pronto a partire':f<.3?'Ancora piatto':f<.7?'Comincia a pomparsi':f<.9?'Quasi al massimo':f<=1?'Pompato al massimo':'È diventato moscio';
  B.innerHTML=`<svg viewBox="0 0 350 84" role="img" aria-label="${say}: ${n0(f*100)}% dell'obiettivo"><path d="M${X0} ${Y+4}H${X2}" stroke="rgba(247,230,225,.2)" stroke-width="8" stroke-linecap="round"/><path d="M${XF} ${Y+4}H${X2}" stroke="#C9708E" stroke-opacity=".5" stroke-width="8" stroke-linecap="round"/><path id="gTr" stroke-width="8" stroke-linecap="round"/>${[.25,.5,.75].map(v=>`<path d="M${xx(v)} ${Y+1}v6" stroke="#4A0F20" stroke-width="2"/>`).join('')}<path d="M${XF} ${Y+8}V${Y-32}" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M${XF} ${Y-32}h17l-4.5 5.5 4.5 5.5h-17z" fill="#FFCF9E"/><g id="gBo"></g></svg><p><b>${say}</b><span>${n0(f*100)}% di ${n0(goal)} kcal</span></p>`;
  const draw=v=>{const g=$('gBo');if(!g)return;g.setAttribute('transform',`translate(${xx(v).toFixed(1)} ${Y})`);g.innerHTML=gluteo(v);$('gTr').setAttribute('d',`M${X0} ${Y+4}H${xx(v).toFixed(1)}`);$('gTr').setAttribute('stroke',v>1?'#C9708E':'#FF5C93')};
  cancelAnimationFrame(gAnim);const from=gCur,to=Math.min(1.15,f),t0=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1200;
  draw(from);const step=now=>{const k=dur?Math.max(0,Math.min(1,(now-t0)/dur)):1;gCur=k<1?from+(to-from)*(1-Math.pow(1-k,3)):to;draw(gCur);if(k<1)gAnim=requestAnimationFrame(step)};gAnim=requestAnimationFrame(step);
}
function render(){
  $('day').textContent=dayName(day);
  const E=ofDay(day),T=sum(E),G=S.goal||{};
  dial(T[0]);pista(T[0]);
  $('mac').innerHTML=[['Proteine',T[1],G.p,'#FF5C93'],['Carboidrati',T[2],G.c,'#FFCF9E'],['Grassi',T[3],G.f,'#9BD8B6']].map(([n,v,g,c])=>`<div><b>${n0(v)}${g?` <small>/ ${n0(g)} g</small>`:' <small>g</small>'}</b>${n}<i><u style="background:${c};width:${g?Math.min(100,v/g*100):(T[1]+T[2]+T[3]>0?v/(T[1]+T[2]+T[3])*100:0)}%"></u></i></div>`).join('');
  $('meals').innerHTML=(IOS&&!HOME&&!flag('inst')?`<aside class="inst"><b>Installala prima di iniziare</b><p>Tocca <svg class="i" viewBox="0 0 24 24" aria-label="Condividi"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg> Condividi e poi «Aggiungi alla schermata Home». Usa sempre l'icona sulla Home: lì il diario è separato da quello di Safari, che può cancellare i dati.</p><button class="lk" data-inst>Ho capito</button></aside>`:'')+MEALS.map(([m,n])=>{const l=E.filter(e=>e.m===m),y=S.entries.filter(e=>e.d===addD(day,-1)&&e.m===m);
    return`<section class="meal"><div class="mh"><h2>${n}</h2>${l.length?`<span>${n0(sum(l)[0])} kcal</span>`:''}<button class="plus" data-add="${m}" aria-label="Aggiungi a ${n}"><svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div>`+
    (l.length?l.map(e=>{const v=val(e);return`<button class="row" data-ed="${e.id}"><span class="t"><b>${esc(e.n)}</b><small>${n1(e.g)} g${e.k==='c'?' a cotto':e.k==='r'?' a crudo':''} <span class="nb">P ${n1(v[1])}</span> <span class="nb">C ${n1(v[2])}</span> <span class="nb">G ${n1(v[3])}</span></small></span><span class="k">${n0(v[0])}</span></button>`}).join(''):`<div class="none"><span>Ancora niente</span>${y.length?`<button class="lk" data-rep="${m}">Ripeti ${dayName(addD(day,-1)).toLowerCase()}</button>`:''}</div>`)+'</section>'}).join('');
}
$('meals').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.inst!==undefined){flag('inst','1');render()}
  else if(b.dataset.add)openSearch(b.dataset.add);
  else if(b.dataset.ed)openEdit(b.dataset.ed);
  else if(b.dataset.rep){const add=S.entries.filter(e=>e.d===addD(day,-1)&&e.m===b.dataset.rep).map(e=>({...e,id:uid(),d:day}));commit(add)}};
function commit(add){S.entries.push(...add);save();render();const ids=new Set(add.map(e=>e.id));toast(add.length===1?`${add[0].n} aggiunto`:`${add.length} alimenti aggiunti`,()=>{S.entries=S.entries.filter(e=>!ids.has(e.id));save();render()})}
$('pv').onclick=()=>{day=addD(day,-1);render()};$('nx').onclick=()=>{day=addD(day,1);render()};$('day').onclick=()=>{day=today();render()};
function nowMeal(){const h=new Date().getHours()+new Date().getMinutes()/60;return h<10.5?'colazione':h<15?'pranzo':h<18.5?'spuntini':h<23.5?'cena':'spuntini'}

/* ---------- foglio ---------- */
let onClose=null;
function sheet(title,body,foot){$('toast').classList.remove('on');if(onClose){onClose();onClose=null}$('shT').textContent=title;$('bd').innerHTML=body;$('ft').innerHTML=foot||'';$('ft').style.display=foot?'':'none';$('bd').scrollTop=0;
  if(!$('ov').classList.contains('on')){$('ov').classList.add('on');lock(true);history.pushState({sh:1},'')}}
function hide(){if(onClose){onClose();onClose=null}$('ov').classList.remove('on');lock(false)}
function close(){if($('ov').classList.contains('on')){hide();if(history.state&&history.state.sh)history.back()}}
addEventListener('popstate',()=>{if($('lis').classList.contains('on'))endListen(false);else hide()});
$('shX').onclick=close;$('ov').onclick=e=>{if(e.target===$('ov')&&!items.length)close()};
addEventListener('keydown',e=>{if(e.key==='Escape')close()});

/* ---------- controllo prima di salvare ---------- */
let items=[],heard='',rMeal='pranzo',editing=null;
function mkItem(x){const it={food:x.food,sure:x.sure,alts:x.alts||[],phrase:x.phrase||'',key:x.key||'',want:x.state||null,q:x.q||null,meal:x.meal||null,g:null,approx:null};quant(it);stato(it);return it}
function quant(it){const r=P.grams(it.q,it.food,S.pieces);it.g=r.g==null?null:Math.round(r.g*10)/10;it.approx=r.approx||null;it.why=r.why||null;it.unit=it.q&&(it.q.u||'pezzo')}
function stato(it){const s=P.stateOf(it.food,it.want);it.k=s.k;it.need=!!s.need;it.miss=!!s.miss}
const ready=it=>it.food&&it.sure&&it.k&&it.g>0&&it.g<=5000;
const showSeg=f=>f&&((f.r&&f.c)||'mfclp'.includes(f.g)||f.only);
function vals(it){return it.food&&it.k&&it.g?P.calc(it.food,it.k,it.g):null}
const V=v=>`<b>${n0(v[0])} kcal</b>, proteine ${n1(v[1])}\u00a0g, carboidrati ${n1(v[2])}\u00a0g, grassi ${n1(v[3])}\u00a0g`;
function itemHTML(it,i){
  const f=it.food;let h=`<div class="it" data-i="${i}"><div class="h"><b>${f&&it.sure?esc(f.n):`«${esc(it.phrase)}»`}</b><button data-x="chg" aria-label="Cambia alimento"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>${editing?'':`<button data-x="rm" aria-label="Togli"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`}</div>`;
  if(it.meal&&!editing&&it.meal!==rMeal)h+=`<div class="mu">${MN[it.meal]}</div>`;
  if(!f)return h+`<div class="msg">Non è nella banca dati. Cercalo tra i prodotti confezionati o crealo con i valori dell'etichetta.</div><div class="chips"><button data-x="off">Cerca prodotto</button><button data-x="new">Crea alimento</button></div></div>`;
  if(!it.sure)return h+`<div class="msg">Quale intendi?</div><div class="chips">${[f,...it.alts].map((a,j)=>`<button data-x="pick" data-j="${j}">${esc(a.n)}</button>`).join('')}<button data-x="chg">Altro…</button></div></div>`;
  h+=`<div class="ctl"><label class="gr ${it.g>0?'':'need'}"><input inputmode="decimal" data-g value="${it.g!=null?String(it.g).replace('.',','):''}" placeholder="0" aria-label="Grammi">g</label>`;
  if(showSeg(f))h+=`<div class="seg ${it.k?'':'need'}" role="group" aria-label="Peso a crudo o a cotto"><button data-x="r" class="${it.k==='r'?'on':''}" aria-pressed="${it.k==='r'}" ${f.r?'':'disabled'}>A crudo</button><button data-x="c" class="${it.k==='c'?'on':''}" aria-pressed="${it.k==='c'}" ${f.c?'':'disabled'}>A cotto</button></div>`;
  h+='</div><div data-live>'+live(it)+'</div>';return h+'</div>';
}
function live(it){let h='';const f=it.food;
  if(it.miss)h+=`<div class="msg">Per questo alimento esiste solo il valore ${f.r?'a crudo':'a cotto'}. Inserisci il peso ${f.r?'a crudo':'a cotto'} oppure scegli un altro alimento.</div>`;
  else if(!it.k)h+=`<div class="msg">L'hai pesato a crudo o a cotto?</div>`;
  if(!(it.g>0)){const u=it.unit||'pezzo',n=it.q&&it.q.n;h+=`<div class="msg">${it.q&&it.why==='pezzo'?`Quanto pesa${n>1?'no in tutto':''} ${n1(n)} ${u==='pezzo'?'×':esc(u)} ${esc(f.n)}? La prossima volta me lo ricordo.`:'Quanti grammi?'}</div>`}
  else if(it.g>5000)h+='<div class="msg">Sono più di 5 kg: controlla il peso.</div>';
  const v=vals(it);if(v&&it.g<=5000)h+=`<div class="val">${V(v)}</div>`;
  if(it.approx==='larn')h+=`<div class="val">${n1(it.q.n)} ${it.q.u||'×'} ≈ ${n1(it.g)} g, porzione standard LARN. Correggi se lo hai pesato.</div>`;
  if(it.approx==='tuo')h+=`<div class="val">Peso calcolato da quello che mi hai detto l'altra volta.</div>`;
  return h}
function openReview(text,meal){text=text.replace(/\s+,/g,',');heard=text;rMeal=meal||rMeal;editing=null;
  items=P.parse(text,IDX,{memo:S.memo}).map(mkItem);const ms=[...new Set(items.map(i=>i.meal).filter(Boolean))];
  if(ms.length&&items.every(i=>i.meal===ms[0])){rMeal=ms[0];items.forEach(i=>i.meal=null)}drawReview()}
function drawReview(){
  const one=editing!==null;
  sheet(one?'Modifica':'Controlla e aggiungi',
   (one||heard===null?'':`<textarea class="heard" id="hd" rows="2" aria-label="Testo riconosciuto">${esc(heard)}</textarea><button class="lk" id="re" hidden>Rileggi il testo corretto</button>`)+
   `<div class="chips four" id="ml">${MEALS.map(([m,n])=>`<button data-m="${m}" class="${m===rMeal?'on':''}" aria-pressed="${m===rMeal}">${n}</button>`).join('')}</div>`+
   (items.length?items.map(itemHTML).join(''):`<p>Non ho riconosciuto alimenti. Prova così: «120 grammi di pasta a crudo e 150 grammi di petto di pollo a cotto».</p>`)+
   (one?'':`<button class="lk" id="more" style="margin-top:12px">Aggiungi un altro alimento</button>`),
   `<button class="go" id="ok"></button>${one?'<button class="go del" id="del">Elimina dal diario</button>':''}`);
  foot();
  if(!one&&heard!==null){const t=$('hd');t.style.height=Math.min(150,t.scrollHeight)+'px';t.oninput=()=>{$('re').hidden=false};$('re').onclick=()=>openReview(t.value,rMeal)}
  $('ml').onclick=e=>{const b=e.target.closest('button');if(!b)return;rMeal=b.dataset.m;items.forEach(i=>i.meal=null);drawKeep()};
  if(!one)$('more').onclick=()=>{const keep=items,h=heard;openSearch(rMeal,f=>{items=keep;heard=h;items.push(mkItem({food:f,sure:true}));drawReview()},()=>{items=keep;heard=h;drawReview()})};
  if(one)$('del').onclick=()=>{const e=S.entries.find(x=>x.id===editing);S.entries=S.entries.filter(x=>x!==e);save();done();render();toast(`${e.n} eliminato`,()=>{S.entries.push(e);save();render()})};
  $('ok').onclick=confirmItems;
}
function drawKeep(){const y=$('bd').scrollTop;drawReview();$('bd').scrollTop=y}
function foot(){const ok=items.length&&items.every(ready),tot=items.reduce((a,i)=>a+((vals(i)||[0])[0]),0),left=items.filter(i=>!ready(i)).length;
  $('ok').disabled=!ok;$('ok').textContent=editing!==null?'Salva modifiche':ok?`Aggiungi ${n0(tot)} kcal`:items.length?`${left===1?'Manca un dato':`Mancano dati in ${left} alimenti`}`:'Niente da aggiungere'}
function done(){items=[];editing=null;close()}
function confirmItems(){
  if(!items.length||!items.every(ready))return;
  items.forEach(it=>{if(it.key&&it.learn)S.memo[it.key]=it.food.id;if(it.q&&it.why==='pezzo'&&it.q.n>0)S.pieces[it.food.id+'|'+it.unit]=Math.round(it.g/it.q.n*10)/10});
  const add=items.map(it=>({id:uid(),d:day,m:it.meal||rMeal,f:it.food.id,n:it.food.n,k:showSeg(it.food)?it.k:null,g:it.g,v:it.food[it.k]}));
  if(editing!==null){const i=S.entries.findIndex(e=>e.id===editing);if(i>=0)S.entries[i]={...add[0],id:editing,d:S.entries[i].d};save();done();render();toast('Modifica salvata')}
  else{done();commit(add)}
}
$('bd').addEventListener('input',e=>{if(e.target.dataset.g===undefined)return;const box=e.target.closest('.it'),it=items[box.dataset.i];const v=parseFloat(e.target.value.replace(',','.'));it.g=v>0?v:null;it.approx=null;if(it.g&&it.q&&it.q.u===null&&it.why!=='pezzo')it.q=null;
  e.target.parentNode.classList.toggle('need',!(it.g>0));box.querySelector('[data-live]').innerHTML=live(it);foot()});
$('bd').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const box=b.closest('.it');if(!box)return;const i=+box.dataset.i,it=items[i],x=b.dataset.x;
  const set=f=>{it.food=f;it.sure=true;it.learn=!!it.key;if(it.q)quant(it);stato(it)};
  if(x==='r'||x==='c'){it.want=x;it.miss=false;it.k=x;it.need=false;drawKeep()}
  else if(x==='rm'){items.splice(i,1);drawKeep()}
  else if(x==='pick'){set([it.food,...it.alts][+b.dataset.j]);drawKeep()}
  else{const keep=items,h=heard,ed=editing,back=()=>{items=keep;heard=h;editing=ed;drawReview()},cb=f=>{items=keep;heard=h;editing=ed;set(f);drawReview()};
    if(x==='chg')openSearch(rMeal,cb,back,it.sure?'':it.phrase);if(x==='off')openOff(it.phrase,cb,back);if(x==='new')openNew({n:it.phrase},cb,back)}});
function openEdit(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const f=BYID.get(e.f)||{id:e.f,n:e.n,g:'mio',r:e.v};
  const ff=e.k&&f[e.k]?f:e.k?{...f,[e.k]:e.v}:f;const k=e.k||(f.r?'r':'c');
  editing=id;rMeal=e.m;heard=null;items=[{food:ff,sure:true,alts:[],phrase:e.n,key:'',want:e.k,q:null,meal:null,g:e.g,approx:null,k,need:false,miss:false}];drawReview()}

/* ---------- ricerca ---------- */
function openSearch(meal,cb,back,q0){
  rMeal=meal||nowMeal();cb=cb||(f=>{heard=null;editing=null;items=[mkItem({food:f,sure:true})];const l=[...S.entries].reverse().find(e=>e.f===f.id);if(l){items[0].g=l.g;if(!items[0].k&&l.k){items[0].k=l.k;items[0].want=l.k}}drawReview()});
  if(!back)items=[];
  sheet('Cerca un alimento',`<input class="inp" id="sq" type="search" placeholder="Es. petto di pollo" autocomplete="off" value="${esc(q0||'')}"><div class="chips"><button id="bOff">Prodotti confezionati</button><button id="bNew">Crea alimento</button></div><div id="res"></div>`,back?'<button class="go alt" id="bk" style="margin:0">Torna indietro</button>':'');
  if(back)$('bk').onclick=back;
  const draw=()=>{const q=$('sq').value.trim();let l,t='';
    if(q)l=pre(q);else{const seen=new Set();l=[];for(const e of[...S.entries].reverse()){if(seen.has(e.f))continue;seen.add(e.f);const f=BYID.get(e.f);if(f)l.push(f);if(l.length>14)break}if(l.length)t='<h3>Usati di recente</h3>'}
    $('res').innerHTML=t+l.map(f=>`<button class="row" data-f="${esc(f.id)}"><span class="t"><b>${esc(f.n)}</b><small>${['r','c'].filter(k=>f[k]).map(k=>`${showSeg(f)?(k==='r'?'a crudo ':'a cotto '):''}${n0(f[k][0])} kcal`).join(', ')} per 100 g</small></span></button>`).join('')+(q&&!l.length?'<p>Nessun risultato. Cerca tra i prodotti confezionati o crea l\'alimento.</p>':'')};
  // mentre si digita: anche inizi di parola
  const pre=q=>{const a=P.find(IDX,q,25).filter(x=>x.s>.4).map(x=>x.f),w=P.norm(q).split(/\s+/),s=new Set(a);const b=ALL.filter(f=>!s.has(f)&&w.every(x=>P.norm([f.n,...(f.a||[])].join(' ')).split(/[^a-z0-9]+/).some(y=>y.startsWith(x)))).slice(0,25);return a.length&&P.find(IDX,q,1)[0].s>.9?a.concat(b).slice(0,30):b.concat(a).slice(0,30)};
  $('sq').oninput=draw;$('res').onclick=e=>{const b=e.target.closest('[data-f]');if(b)cb(BYID.get(b.dataset.f))};
  const again=()=>openSearch(meal,cb,back,$('sq')?$('sq').value:q0);const q=()=>$('sq').value.trim();
  $('bOff').onclick=()=>openOff(q(),cb,again);$('bNew').onclick=()=>openNew({n:q()},cb,again);
  draw();if(!q0)$('sq').focus({preventScroll:true});
}
/* ---------- alimento personale ---------- */
const num=id=>{const v=parseFloat($(id).value.replace(',','.'));return isNaN(v)?null:v};
function openNew(o,cb,back){
  const F=[['k','Calorie (kcal)'],['p','Proteine (g)'],['c','Carboidrati (g)'],['f','Grassi (g)'],['b','Fibre (g), se indicate']];
  sheet('Crea alimento',`<p class="mu">Copia i valori per 100 g dall'etichetta.</p><label class="f">Nome<input class="inp" id="nn" value="${esc(o.n||'')}"></label><div class="g2">${F.map(([k,l])=>`<label class="f">${l}<input class="inp" id="n_${k}" inputmode="decimal" value="${o[k]!=null?String(o[k]).replace('.',','):''}"></label>`).join('')}</div><div id="nm"></div>`,'<button class="go" id="nok">Salva alimento</button><button class="go alt" id="bk">Torna indietro</button>');
  $('bk').onclick=back;let forced=false;
  $('nok').onclick=()=>{const n=$('nn').value.trim(),v=['n_k','n_p','n_c','n_f'].map(num),b=num('n_b')||0,err=m=>{$('nm').innerHTML=`<div class="msg">${m}</div>`};
    if(!n)return err('Scrivi il nome.');if(v.some(x=>x===null||x<0))return err('Compila calorie, proteine, carboidrati e grassi.');
    if(v[1]+v[2]+v[3]>101||v[0]>902)return err('Valori impossibili per 100 g: ricontrolla l\'etichetta.');
    const e=4*v[1]+4*v[2]+9*v[3]+2*b;if(!forced&&Math.abs(e-v[0])>Math.max(25,v[0]*.2)){forced=true;return err(`I macronutrienti danno circa ${n0(e)} kcal, non ${n0(v[0])}. Ricontrolla, oppure salva di nuovo se l'etichetta dice proprio così.`)}
    cb(addFood(n,[...v,b],o.code))}}
function addFood(n,v,code){const id='m'+(code||uid());S.foods=S.foods.filter(f=>f.id!==id);const f={id,n,g:'mio',r:v.map(x=>Math.round(x*10)/10)};S.foods.unshift(f);save();reindex();return f}
/* ---------- prodotti confezionati (Open Food Facts) ---------- */
const FL='code,product_name,product_name_it,brands,nutriments';
async function jget(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||12000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok&&r.status!==404)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}}
function prod(p){const n=p.nutriments||{},g=k=>{const v=n[k+'_100g'];return v===undefined||v===''||v===null?null:+v};let k=g('energy-kcal');if(k===null&&g('energy')!==null)k=g('energy')/4.184;
  const br=String((Array.isArray(p.brands)?p.brands[0]:(p.brands||'').split(',')[0])||'').replace(/^[a-z]{2}:/,'').replace(/-/g,' ').trim().replace(/^./,c=>c.toUpperCase());const nm=(p.product_name_it||p.product_name||'').trim();
  return{code:p.code,n:nm?nm+(br&&!nm.toLowerCase().includes(br.toLowerCase())?' '+br.trim():''):'',k:k===null?null:Math.round(k),p:g('proteins'),c:g('carbohydrates'),f:g('fat'),b:g('fiber')}}
const full=o=>o.n&&[o.k,o.p,o.c,o.f].every(x=>x!==null&&x>=0&&isFinite(x))&&o.p+o.c+o.f<=101&&Math.abs(4*o.p+4*o.c+9*o.f+2*(o.b||0)-o.k)<=Math.max(25,o.k*.15);
async function offSearch(q){const e=encodeURIComponent(q);let l;
  try{l=(await jget(`https://search.openfoodfacts.org/search?q=${e}&langs=it&page_size=24&fields=${FL}`)).hits}catch(x){l=(await jget(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${e}&search_simple=1&action=process&json=1&page_size=24&lc=it&fields=${FL}`,20000)).products}
  return(l||[]).map(prod).filter(full)}
function openOff(q,cb,back){
  sheet('Prodotti confezionati',`<input class="inp" id="oq" type="search" enterkeyhint="search" placeholder="Nome e marca, o codice a barre" value="${esc(q||'')}"><div class="chips"><button id="oGo" class="on">Cerca</button><button id="oCam">Inquadra il codice a barre</button></div><div id="oV"></div><div id="oR"></div><p class="mu">Dati di Open Food Facts, inseriti dagli utenti: confrontali con l'etichetta.</p>`,'<button class="go alt" id="bk" style="margin:0">Torna indietro</button>');
  $('bk').onclick=back;const R=$('oR'),again=()=>openOff($('oq')?$('oq').value:q,cb,back);
  const list=l=>{R.innerHTML=l.map((o,i)=>`<button class="row" data-o="${i}"><span class="t"><b>${esc(o.n)}</b><small>${n0(o.k)} kcal, P ${n1(o.p)}  C ${n1(o.c)}  G ${n1(o.f)} per 100 g</small></span></button>`).join('');R.onclick=e=>{const b=e.target.closest('[data-o]');if(b){const o=l[b.dataset.o];cb(addFood(o.n,[o.k,o.p,o.c,o.f,o.b||0],o.code))}}};
  const miss=(m,o)=>{R.innerHTML=`<p>${m}</p><button class="lk" id="oN">Crea alimento dall'etichetta</button>`;$('oN').onclick=()=>openNew(o||{n:''},cb,again)};
  const run=async()=>{const t=$('oq').value.trim();if(!t)return;R.onclick=null;R.innerHTML='<p>Cerco…</p>';
    try{if(/^\d{8,14}$/.test(t)){const j=await jget(`https://world.openfoodfacts.org/api/v2/product/${t}.json?fields=${FL}`);if(!R.isConnected)return;if(!j.product)return miss('Questo codice non è presente.',{n:'',code:t});const o=prod({...j.product,code:t});full(o)?list([o]):miss('Il prodotto c\'è, ma i valori sono incompleti o non tornano.',o)}
      else{const l=await offSearch(t);if(!R.isConnected)return;l.length?list(l):miss('Nessun prodotto con valori completi.',{n:t})}}
    catch(e){if(R.isConnected)miss(navigator.onLine?'Open Food Facts non risponde. Riprova tra poco.':'Serve internet per cercare i prodotti.',{n:/^\d+$/.test(t)?'':t})}};
  $('oGo').onclick=run;$('oq').onkeydown=e=>{if(e.key==='Enter'){e.target.blur();run()}};
  $('oCam').onclick=async()=>{if($('vid'))return;$('oV').innerHTML='<video id="vid" playsinline muted></video>';let rd;
    try{if(!window.ZXing)await new Promise((a,b)=>{const s=document.createElement('script');s.src='zxing.js';s.onload=a;s.onerror=b;document.head.append(s)});
      if(!$('vid'))return;rd=new ZXing.BrowserMultiFormatReader();const stop=()=>{try{rd.reset()}catch(e){}if($('oV'))$('oV').innerHTML=''};onClose=stop;
      await rd.decodeFromConstraints({video:{facingMode:'environment',width:{ideal:1280}}},$('vid'),r=>{if(r&&/^\d{8,14}$/.test(r.getText())){onClose=null;stop();$('oq').value=r.getText();if(navigator.vibrate)navigator.vibrate(40);run()}})}
    catch(e){if($('oV'))$('oV').innerHTML='<div class="msg">Non riesco a usare la fotocamera. Controlla il permesso nel browser o scrivi il codice a barre.</div>'}};
  if(q)run();
}

/* ---------- voce ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const DIC='Tocca il microfono sulla tastiera e parla. Se non c\'è: Impostazioni, Generali, Tastiera, Abilita dettatura.';
const MIC={'not-allowed':'Il microfono non è autorizzato. Abilitalo nelle impostazioni del sito, oppure usa il microfono della tastiera.','service-not-allowed':'Il riconoscimento vocale qui non è disponibile. Usa il microfono della tastiera.','network':'Il riconoscimento vocale ha bisogno di internet.','audio-capture':'Non riesco a usare il microfono: forse lo usa un\'altra app.','language-not-supported':'Il riconoscimento vocale in italiano non è disponibile su questo telefono.'};
let rec=null,parts=[],interim='',act=false,empty=0,lMeal=null;
const said=()=>(parts.join(' , ')+(interim?' '+interim:'')).trim();
function lisDraw(){const t=said();$('lisT').innerHTML=t?esc(t.replace(/ , /g,', ')):'<span class="ex">«120 grammi di pasta a crudo, 150 grammi di petto di pollo a cotto e un cucchiaio d\'olio»<br><br>Puoi fare pause. Quando hai finito tocca Fatto.</span>';$('lisT').scrollTop=1e6}
function listen(meal){lMeal=meal||nowMeal();
  if(!SR||(IOS&&flag('sr')==='no')){openText('',IOS?DIC:'Questo browser non riconosce la voce da solo: usa il microfono della tastiera.',!!SR);return}
  parts=[];interim='';act=true;empty=0;lisDraw();$('lis').classList.add('on');history.pushState({sh:1},'');start()}
function start(){const r=rec=new SR();r.lang='it-IT';r.interimResults=true;r.continuous=IOS;r.maxAlternatives=1;let fin='',err=null,alive=false;
  const giveUp=()=>{if(rec!==r)return;rec=null;act=false;try{r.abort()}catch(e){}const t=said();lisHide();if(t){openReview(t,lMeal);return}flag('sr','no');openText('',DIC,true)};
  if(IOS)setTimeout(()=>{if(!alive&&act)giveUp()},flag('srok')?4000:20000);
  r.onstart=r.onaudiostart=()=>{alive=true};
  r.onresult=ev=>{alive=true;if(IOS){flag('sr',null);flag('srok','1')}let f='',t='';for(const x of ev.results)(x.isFinal?f+=x[0].transcript+' ':t+=x[0].transcript+' ');fin=f.trim();interim=(f+t).trim();if(act)lisDraw()};
  r.onerror=e=>{err=e.error};
  r.onend=()=>{if(rec!==r)return;rec=null;const got=fin||interim;interim='';if(got){parts.push(got);empty=0}else empty++;
    if(!act){finish();return}lisDraw();
    if(err&&MIC[err]){const t=said();act=false;lisHide();if(t)openReview(t,lMeal);else if(IOS&&err!=='network'){flag('sr','no');openText('',DIC,true)}else openText('',MIC[err]);return}
    if(empty>=(IOS?1:3)){if(parts.length){act=false;finish()}else{act=false;lisHide();if(IOS)openText('',DIC,true);else toast('Non ho sentito niente. Tocca il microfono e riprova.')}return}
    try{start()}catch(e){act=false;finish()}};
  try{r.start()}catch(e){rec=null;act=false;lisHide();openText('',IOS?DIC:'Non riesco ad avviare il microfono. Usa quello della tastiera.',IOS)}}
function lisHide(){if($('lis').classList.contains('on')){$('lis').classList.remove('on');if(history.state&&history.state.sh)history.replaceState(null,'')}}
function finish(){const t=said();lisHide();if(t)openReview(t,lMeal);else toast('Non ho sentito niente. Tocca il microfono e riprova.')}
function endListen(ok){act=false;const r=rec;if(!ok){rec=null;if(r)try{r.abort()}catch(e){}$('lis').classList.remove('on');return}if(r){try{r.stop()}catch(e){}setTimeout(()=>{if(rec===r){rec=null;finish()}},1500)}else finish()}
$('lisOk').onclick=()=>endListen(true);$('lisNo').onclick=()=>{endListen(false);if(history.state&&history.state.sh)history.back()};
$('mic').onclick=()=>listen();$('lisKb').onclick=()=>{const t=said();endListen(false);if(history.state&&history.state.sh)history.replaceState(null,'');openText(t,IOS?DIC:'')};
function openText(t,msg,retry){items=[];sheet('Scrivi cosa hai mangiato',(msg?`<div class="msg" style="margin:0 0 12px">${msg}</div>`:'')+`<textarea class="heard" id="tx" rows="5" placeholder="120 grammi di pasta a crudo, 150 grammi di petto di pollo a cotto e un cucchiaio d'olio"></textarea>`,`<button class="go" id="txk">Continua</button>${retry?'<button class="lk" id="txr" style="display:block;margin:8px auto 0">Prova il microfono dell\'app</button>':''}`);if(retry)$('txr').onclick=()=>{const m=lMeal;flag('sr',null);close();setTimeout(()=>listen(m),350)};$('tx').value=t;$('txk').onclick=()=>{const v=$('tx').value.trim();if(v)openReview(v,lMeal||nowMeal())};$('tx').focus()}
$('txB').onclick=()=>{lMeal=nowMeal();openText('')};$('srB').onclick=()=>openSearch();

/* ---------- settimana ---------- */
$('wkB').onclick=()=>{items=[];const D=[...Array(7)].map((_,i)=>addD(day,i-6)),T=D.map(d=>sum(ofDay(d))),L=T.filter((_,i)=>ofDay(D[i]).length),g=S.goal&&S.goal.k,mx=Math.max(g||0,...T.map(t=>t[0]),1)*1.05,H=160;
  const av=i=>L.length?L.reduce((a,t)=>a+t[i],0)/L.length:0;
  sheet('Ultimi 7 giorni',`<div class="wk">${g?`<hr style="bottom:${24+g/mx*(H-22)}px">`:''}${D.map((d,i)=>`<button data-d="${d}" class="${d===day?'now':''}" aria-label="${dayName(d)}, ${n0(T[i][0])} kcal">${T[i][0]?n0(T[i][0]):''}<i style="height:${T[i][0]/mx*(H-22)}px"></i>${dt(d).toLocaleDateString('it-IT',{weekday:'short'})}</button>`).join('')}</div>${g?`<p class="mu">La linea tratteggiata è il tuo obiettivo, ${n0(g)} kcal.</p>`:''}<h3>Media al giorno</h3><div class="av">${[['kcal',0],['g proteine',1],['g carboidrati',2],['g grassi',3]].map(([n,i])=>`<div><b>${n0(av(i))}</b><span>${n}</span></div>`).join('')}</div><p class="mu">${L.length?`Calcolata sui ${L.length===1?'dati di 1 giorno':L.length+' giorni'} con almeno un pasto segnato.`:'Segna il primo pasto per vedere la media.'}</p>`);
  $('bd').querySelector('.wk').onclick=e=>{const b=e.target.closest('[data-d]');if(b){day=b.dataset.d;close();render()}}};

/* ---------- obiettivi ---------- */
const LAF=[['1.45','Poco movimento'],['1.6','Attività leggera'],['1.75','Mi alleno spesso'],['2.1','Attività intensa']];
function calcGoal(p){const mb=10*p.w+6.25*p.h-5*p.a+(p.s==='m'?5:-161),t=mb*p.l;let k=t*(p.o==='giu'?.85:p.o==='su'?1.1:1);k=Math.max(k,mb);k=Math.round(k/10)*10;const pr=Math.round(p.w*p.g),f=Math.round(k*.3/9);return{mb,t,k,p:pr,f,c:Math.max(0,Math.round((k-4*pr-9*f)/4))}}
$('setB').onclick=openSet;
function openSet(){items=[];const G=S.goal||{},p=S.prof||{s:'f',l:1.6,o:'pari',g:1.6};let th='auto';try{th=localStorage.getItem('pasti_tema')||'auto'}catch(e){}
  const inp=(id,l,v)=>`<label class="f">${l}<input class="inp" id="${id}" inputmode="decimal" value="${v!=null?String(v).replace('.',','):''}"></label>`,sel=(id,l,o,v)=>`<label class="f">${l}<select class="inp" id="${id}">${o.map(([a,b])=>`<option value="${a}" ${String(v)===String(a)?'selected':''}>${b}</option>`).join('')}</select></label>`;
  sheet('Obiettivi',`<h3>Obiettivo giornaliero</h3><div class="g2">${inp('gk','Calorie (kcal)',G.k)}${inp('gp','Proteine (g)',G.p)}${inp('gc','Carboidrati (g)',G.c)}${inp('gf','Grassi (g)',G.f)}</div><div id="gm" class="val"></div>
  <h3>Calcolalo per me</h3><div class="g2">${sel('cs','Sesso',[['f','Donna'],['m','Uomo']],p.s)}${inp('ca','Età',p.a)}${inp('ch','Altezza (cm)',p.h)}${inp('cw','Peso (kg)',p.w)}</div>${sel('cl','Attività',LAF,p.l)}<div class="g2">${sel('co','Obiettivo',[['pari','Mantenere'],['giu','Definizione (−15%)'],['su','Massa (+10%)']],p.o)}${inp('cg','Proteine (g per kg)',p.g)}</div><button class="go alt" id="cGo">Calcola</button><div id="cm"></div>
  <h3>Aspetto</h3><div class="chips" id="thm">${[['auto','Automatico'],['light','Chiaro'],['dark','Scuro']].map(([a,b])=>`<button data-t="${a}" class="${a===th?'on':''}">${b}</button>`).join('')}</div>
  <h3>I tuoi dati</h3><p class="mu">Il diario resta solo su questo telefono. Salva una copia ogni tanto: se cancelli i dati del browser si perde.</p><div class="chips"><button id="ex">Salva una copia</button><button id="im">Ripristina una copia</button></div><input type="file" id="fi" accept=".json,application/json" hidden>
  <h3>Da dove vengono i valori</h3><p class="mu">Banca dati svizzera dei valori nutritivi (USAV) e, dove manca, USDA SR Legacy tramite TempoLife (tempolife.app, CC BY 4.0). Prodotti confezionati: Open Food Facts (ODbL). Pesi di cucchiai, uova e porzioni: LARN. Fabbisogno: formula di Mifflin-St Jeor per il livello di attività. È una stima, non sostituisce un nutrizionista.</p>`,'<button class="go" id="gs">Salva obiettivo</button>');
  const chk=()=>{const k=num('gk'),a=num('gp'),b=num('gc'),c=num('gf');$('gm').textContent=a!==null&&b!==null&&c!==null?`Questi macronutrienti fanno ${n0(4*a+4*b+9*c)} kcal.`:''};['gk','gp','gc','gf'].forEach(i=>$(i).oninput=chk);chk();
  $('gs').onclick=()=>{const k=num('gk');if(k!==null&&(k<800||k>8000)){$('gm').innerHTML='<div class="msg">Inserisci un obiettivo tra 800 e 8.000 kcal.</div>';$('bd').scrollTop=0;return}
    S.goal=k?{k,p:num('gp'),c:num('gc'),f:num('gf')}:null;save();close();render();toast(k?'Obiettivo salvato':'Obiettivo tolto')};
  $('cGo').onclick=()=>{const q={s:$('cs').value,a:num('ca'),h:num('ch'),w:num('cw'),l:+$('cl').value,o:$('co').value,g:num('cg')};const er=m=>{$('cm').innerHTML=`<div class="msg">${m}</div>`};
    if(!(q.a>=18&&q.a<=100))return er('Il calcolo vale per adulti: inserisci un\'età tra 18 e 100.');if(!(q.h>=120&&q.h<=230))return er('Inserisci l\'altezza in centimetri.');if(!(q.w>=35&&q.w<=250))return er('Inserisci il peso in chili.');if(!(q.g>=.8&&q.g<=2.5))return er('Proteine: inserisci un valore tra 0,8 e 2,5 g per kg.');
    const r=calcGoal(q);S.prof=q;save();$('gk').value=r.k;$('gp').value=r.p;$('gc').value=r.c;$('gf').value=r.f;chk();$('cm').innerHTML=`<p>Metabolismo basale ${n0(r.mb)} kcal, fabbisogno ${n0(r.t)} kcal. Ho compilato l'obiettivo qui sopra: ${n0(r.k)} kcal. Controllalo e salva.</p>`};
  $('thm').onclick=e=>{const b=e.target.closest('button');if(!b)return;try{localStorage.setItem('pasti_tema',b.dataset.t)}catch(x){}theme();[...$('thm').children].forEach(c=>c.classList.toggle('on',c===b))};
  $('ex').onclick=async()=>{const f=new File([JSON.stringify(S)],`pasti-${today()}.json`,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
  $('im').onclick=()=>$('fi').click();$('fi').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text());const okE=x=>x&&typeof x.d==='string'&&MN[x.m]&&x.g>0&&Array.isArray(x.v)&&x.v.length===5&&x.v.every(Number.isFinite);if(!Array.isArray(o.entries)||!o.entries.every(okE)||!Array.isArray(o.foods))throw 0;if(!confirm(`La copia contiene ${o.entries.length} voci e sostituisce il diario attuale. Continuo?`))return;S={entries:o.entries,foods:o.foods,goal:o.goal||null,prof:o.prof||null,memo:o.memo||{},pieces:o.pieces||{}};save();reindex();close();render();toast('Copia ripristinata')}catch(x){toast('Questo file non è una copia di Pasti')}};
}
function theme(){let t='auto';try{t=localStorage.getItem('pasti_tema')||'auto'}catch(e){}document.documentElement.dataset.theme=(t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches))?'dark':'light'}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
let seenDay=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==seenDay){if(day===seenDay)day=today();seenDay=today();render()}});
render();
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
