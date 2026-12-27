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
/* la pesca Booty Builder sulla linea: si pompa fino all'obiettivo, se lo supera scoppia */
let gCur=0,gAnim;const mix=(a,b,t)=>a+(b-a)*t,F1=x=>x.toFixed(1);
const CROWN='<path d="M-18 -2L-22 -22L-10 -13L0 -27L10 -13L22 -22L18 -2Z"/><rect x="-19" y="-3" width="38" height="5" rx="2"/><circle cx="-22" cy="-22.5" r="3"/><circle cy="-27" r="3"/><circle cx="22" cy="-22.5" r="3"/>';
const STAR=(a,b,r)=>`<path d="M${a} ${b-r}Q${a} ${b} ${a+r} ${b}Q${a} ${b} ${a} ${b+r}Q${a} ${b} ${a-r} ${b}Q${a} ${b} ${a} ${b-r}Z" fill="#FFCF9E"/>`;
const LEAF='M0 0C4 -9 13 -10 18 -6C14 1 6 4 0 0Z';
function pesca(f,hot){
  const n=F1,u=Math.pow(Math.max(0,Math.min(1,f)),1.1),W=mix(14,29,u),yT=mix(-31,-39,u),hu=mix(2,9,u),ym=mix(-19,-27,u),lx=W*.36,low=mix(-7,-9,u),king=f>=.95;
  const body=`M0 ${n(yT)}C${n(W*.26)} ${n(yT-hu)} ${n(W*.93)} ${n(yT-hu*.6)} ${n(W)} ${n(ym)}C${n(W*1.04)} ${n(low)} ${n(lx+W*.3)} 0 ${n(lx)} 0H${n(-lx)}C${n(-lx-W*.3)} 0 ${n(-W*1.04)} ${n(low)} ${n(-W)} ${n(ym)}C${n(-W*.93)} ${n(yT-hu*.6)} ${n(-W*.26)} ${n(yT-hu)} 0 ${n(yT)}Z`;
  return (king?`<g transform="translate(0 ${n(yT-3)}) scale(.5)" fill="#fff">${CROWN}</g>`:[1,-1].map(k=>`<path d="${LEAF}" transform="translate(0 ${n(yT+1)}) scale(${n(k*mix(.65,.9,u))} ${n(mix(.65,.9,u))}) rotate(-14)" fill="${k>0?'#9BD8B6':'#74BF97'}"/>`).join(''))
   +`<path d="${body}" fill="url(#pg)"/>${hot?`<path d="${body}" fill="#FF1F4B" opacity="${n(hot*.6)}"/>`:''}<path d="M0 ${n(yT+.5)}C${n(mix(-2,-5.5,u))} ${n(yT*.68)} ${n(mix(-2,-5.5,u))} ${n(yT*.25)} -1 -1.5" fill="none" stroke="#4A0F20" stroke-opacity=".5" stroke-width="1.9" stroke-linecap="round"/><ellipse cx="${n(-W*.58)}" cy="${n(ym-5*u)}" rx="${n(W*.12)}" ry="${n(W*.2)}" transform="rotate(24 ${n(-W*.58)} ${n(ym-5*u)})" fill="#fff" opacity="${n(.15+.6*u)}"/>`
   +(king&&!hot?STAR(-35,-40,5)+STAR(-37,-20,4)+STAR(20,-55,4.5):'')}
/* resta il nocciolo in una pozza di succo, con la corona caduta */
const nocciolo=t=>`<ellipse cy="4" rx="${F1(34*t)}" ry="${F1(5.5*t)}" fill="#FF9486"/><ellipse cx="-9" cy="3" rx="${F1(13*t)}" ry="${F1(2*t)}" fill="#FFC79B"/><g transform="translate(0 ${F1(-26*Math.sin(Math.PI*Math.min(1,t)))}) rotate(${F1(mix(-300,0,t))} 0 -11)"><path d="M0 -25C9 -21 12 -13 10 -6C8 1 3 3 0 3C-3 3 -8 1 -10 -6C-12 -13 -9 -21 0 -25Z" fill="#9A5638"/><path d="M0 -21C-3 -14 -3 -6 0 0M-5.500 -16C-7 -10 -6 -5 -4 -2M5.500 -16C7 -10 6 -5 4 -2" fill="none" stroke="#5E2E1D" stroke-width="1.600" stroke-linecap="round"/></g>`;
const CH=[...Array(22)].map((_,i)=>{const a=-Math.PI*(.04+.92*((i*7)%22)/21),v=95+((i*37)%60);return{x:Math.cos(a)*v,y:Math.sin(a)*v,r:2.5+(i*5)%6,s:(i%2?1:-1)*(200+i*30),c:['#FF9486','#FFC79B','#FF5C93'][i%3],d:i%4===0}});
function scoppio(t){ // t in secondi dallo scoppio
  const o=Math.max(0,1-t/1.25),n=F1;let x='';
  if(t<.3)x+=`<circle cy="-22" r="${n(20+t*300)}" fill="none" stroke="#fff" stroke-width="${n(9*(1-t/.3))}" opacity="${n(1-t/.3)}"/>`;
  if(t<.14)x+=`<path d="${[...Array(18)].map((_,i)=>{const a=i*Math.PI/9,r=i%2?26:58;return(i?'L':'M')+n(r*Math.cos(a))+' '+n(-22+r*Math.sin(a))}).join('')}Z" fill="#FFF3D9"/>`;
  x+=CH.map(c=>{const X=c.x*t*1.25,Y=-22+c.y*t*1.25+150*t*t;return c.d?`<circle cx="${n(X)}" cy="${n(Y)}" r="${n(c.r*.8)}" fill="${c.c}" opacity="${o.toFixed(2)}"/>`:`<path d="M${-c.r} 0Q0 ${n(-c.r*2)} ${c.r} 0Q0 ${n(c.r*.8)} ${-c.r} 0Z" transform="translate(${n(X)} ${n(Y)}) rotate(${n(c.s*t)})" fill="${c.c}" opacity="${o.toFixed(2)}"/>`}).join('');
  const k=Math.min(1,t/.95);
  x+=nocciolo(Math.min(1,Math.max(0,(t-.12)/.75)));
  x+=`<g transform="translate(${n(-44*k)} ${n(-46*(1-k)-85*Math.sin(Math.PI*k)*(k<1?1:0)+2*k)}) rotate(${n(-385*k)}) scale(.5)" fill="#fff">${CROWN}</g>`;
  return x+`<path d="${LEAF}" transform="translate(${n(24*k)} ${n(-40*(1-k)-50*Math.sin(Math.PI*k)*(k<1?1:0)+2*k)}) rotate(${n(360*k)}) scale(.8)" fill="#9BD8B6"/>`}
function pista(kcal){
  const goal=S.goal&&S.goal.k,B=$('glu');cancelAnimationFrame(gAnim);
  if(!goal){B.innerHTML='<button class="lk" id="gSet">Imposta l\'obiettivo per far partire la pesca</button>';$('gSet').onclick=openSet;gCur=0;return}
  const f=Math.round(kcal)/goal,over=f>1,X0=30,X1=270,X2=330,XF=303,Y=66,xx=v=>X0+(X1-X0)*Math.min(1,v),n=F1;
  const say=f===0?'Pronta a partire':f<.3?'Ancora piatta':f<.7?'Comincia a pomparsi':f<.95?'Quasi al massimo':f<=1?'Pompata al massimo!':'È scoppiata!';
  B.innerHTML=`<button id="gTap" aria-label="${say} ${n0(f*100)}% dell'obiettivo"><svg viewBox="0 0 350 84" aria-hidden="true"><defs><radialGradient id="pg" cx=".32" cy=".3" r=".85"><stop offset="0" stop-color="#FFC79B"/><stop offset=".55" stop-color="#FF9486"/><stop offset="1" stop-color="#FF5C93"/></radialGradient></defs><path d="M${X0} ${Y+4}H${X2}" stroke="rgba(247,230,225,.2)" stroke-width="8" stroke-linecap="round"/><path id="gTr" stroke="#FF5C93" stroke-width="8" stroke-linecap="round"/>${[.25,.5,.75].map(v=>`<path d="M${xx(v)} ${Y+1}v6" stroke="#4A0F20" stroke-width="2"/>`).join('')}<g id="gFl"><path d="M${XF} ${Y+8}V${Y-32}" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M${XF} ${Y-32}h17l-4.5 5.5 4.5 5.5h-17z" fill="#FFCF9E"/></g><g id="gBo"></g></svg></button><p><b id="gSay">${say}</b><span>${n0(f*100)}% di ${n0(goal)} kcal</span></p>`;
  const G=$('gBo'),put=(v,inner,tr)=>{G.setAttribute('transform',`translate(${n(xx(v))} ${Y}) ${tr||''}`);G.innerHTML=inner;$('gTr').setAttribute('d',`M${X0} ${Y+4}H${n(xx(v))}`)};
  const end=()=>{$('gTr').setAttribute('d',`M${X0} ${Y+4}H${X2}`);$('gFl').setAttribute('transform',`rotate(16 ${XF} ${Y+8})`);put(1,scoppio(3));$('gTr').setAttribute('d',`M${X0} ${Y+4}H${X2}`);$('gSay').textContent=say;gCur=1};
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,pk=day+'|'+goal;
  const play=from=>{cancelAnimationFrame(gAnim);const to=Math.min(1,f),walk=Math.abs(to-from)<.005?0:1100,t0=performance.now();let boom=false;$('gFl').removeAttribute('transform');if(over)$('gSay').textContent='Attenzione…';
    const step=now=>{if(!G.isConnected)return;const t=Math.max(0,now-t0);
      if(t<walk){const k=t/walk;gCur=from+(to-from)*(1-Math.pow(1-k,3));put(gCur,pesca(gCur),`rotate(${n(Math.sin(t/75)*7*(1-k))})`)}
      else if(!over){const k=Math.min(1,(t-walk)/700),j=Math.sin(k*Math.PI*4)*.13*(1-k);gCur=to;put(to,pesca(to),`scale(${(1+j).toFixed(3)} ${(1-j).toFixed(3)})`);if(k>=1)return}
      else{const w=t-walk;if(w<950){const k=w/950;put(1,pesca(1,k),`translate(${n(Math.sin(w/16)*3.2*k)} 0) scale(${(1+.55*k*k+Math.sin(w/45)*.03).toFixed(3)})`)}
        else{const q=(w-950)/1000;if(!boom){boom=true;flag('pop',pk);$('gSay').textContent=say;$('gFl').setAttribute('transform',`rotate(16 ${XF} ${Y+8})`);if(navigator.vibrate)navigator.vibrate([60,40,120]);const H=document.querySelector('.hero .wrap');if(H.animate)H.animate([0,-7,6,-4,3,0].map((d,i)=>({transform:`translate(${d}px,${i%2?3:0}px)`})),{duration:380})}
          put(1,scoppio(q));$('gTr').setAttribute('d',`M${X0} ${Y+4}H${X2}`);if(q>=1.3){end();return}}}
      gAnim=requestAnimationFrame(step)};gAnim=requestAnimationFrame(step)};
  if(over){if(calm||flag('pop')===pk)end();else{if(scrollY>40)scrollTo({top:0,behavior:'smooth'});put(gCur,pesca(gCur));play(gCur)}}
  else{if((flag('pop')||'').startsWith(day+'|'))flag('pop',null);if(calm){gCur=f;put(f,pesca(f))}else{put(gCur,pesca(gCur));play(gCur)}}
  $('gTap').onclick=()=>{if(!calm)play(over?.8:f)};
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
  const f=it.food;let h=`<div class="it" data-i="${i}"><div class="h"><b>${f&&it.sure?esc(f.n)+(f.s?` <em>${esc(f.s)}</em>`:''):`«${esc(it.phrase)}»`}</b><button data-x="chg" aria-label="Cambia alimento"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>${editing?'':`<button data-x="rm" aria-label="Togli"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`}</div>`;
  if(it.meal&&!editing&&it.meal!==rMeal)h+=`<div class="mu">${MN[it.meal]}</div>`;
  if(!f)return h+`<div class="msg">Non è nella banca dati. Cercalo tra i prodotti confezionati o crealo con i valori dell'etichetta.</div><div class="chips"><button data-x="off">Cerca prodotto</button><button data-x="pho">Fotografa l'etichetta</button><button data-x="new">Scrivi i valori</button></div></div>`;
  if(!it.sure)return h+`<div class="msg">Quale intendi?</div><div class="chips">${[f,...it.alts].map((a,j)=>`<button data-x="pick" data-j="${j}">${esc(a.n)}${a.s?` <em>${esc(a.s)}</em>`:''}</button>`).join('')}<button data-x="chg">Altro…</button></div></div>`;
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
    if(x==='chg')openSearch(rMeal,cb,back,it.sure?'':it.phrase);if(x==='off')openOff(it.phrase,cb,back);if(x==='new')openNew({n:it.phrase},cb,back);if(x==='pho')openPhoto({n:it.phrase},cb,back)}});
function openEdit(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const f=BYID.get(e.f)||{id:e.f,n:e.n,g:'mio',r:e.v};
  const ff=e.k&&f[e.k]?f:e.k?{...f,[e.k]:e.v}:f;const k=e.k||(f.r?'r':'c');
  editing=id;rMeal=e.m;heard=null;items=[{food:ff,sure:true,alts:[],phrase:e.n,key:'',want:e.k,q:null,meal:null,g:e.g,approx:null,k,need:false,miss:false}];drawReview()}

/* ---------- ricerca ---------- */
const STAPLE=['petto-di-pollo','riso-bianco','uovo-intero','albume','pasta-di-semola','fiocchi-d-avena','petto-di-tacchino','manzo-macinato','salmone-d-allevamento','merluzzo','tonno-al-naturale-sgocciolato','yogurt-greco-magro-0','proteine-del-siero-in-polvere','patate','patata-dolce','gallette-di-riso','pane-integrale','broccoli','zucchine','banana','burro-di-arachidi','mandorle','avocado','olio-extravergine-d-oliva','bresaola','fiocchi-di-latte'].map(x=>'x'+x);
function openSearch(meal,cb,back,q0){
  rMeal=meal||nowMeal();cb=cb||(f=>{heard=null;editing=null;items=[mkItem({food:f,sure:true})];const l=[...S.entries].reverse().find(e=>e.f===f.id);if(l){items[0].g=l.g;if(!items[0].k&&l.k){items[0].k=l.k;items[0].want=l.k}}drawReview()});
  if(!back)items=[];
  sheet('Cerca un alimento',`<input class="inp" id="sq" type="search" placeholder="Es. petto di pollo" autocomplete="off" value="${esc(q0||'')}"><div class="chips"><button id="bPho">Fotografa l'etichetta</button><button id="bOff">Codice a barre</button><button id="bNew">Crea alimento</button></div><div id="res"></div><div id="onl"></div>`,back?'<button class="go alt" id="bk" style="margin:0">Torna indietro</button>':'');
  if(back)$('bk').onclick=back;
  const row=f=>`<button class="row" data-f="${esc(f.id)}"><span class="t"><b>${esc(f.n)}${f.s?` <em>${esc(f.s)}</em>`:''}</b><small>${['r','c'].filter(k=>f[k]).map(k=>`${showSeg(f)?(k==='r'?'a crudo ':'a cotto '):''}${n0(f[k][0])} kcal`).join(', ')} per 100 g</small></span></button>`;
  const draw=()=>{const q=$('sq').value.trim();let l,t='';
    if(q)l=pre(q);else{const seen=new Set();l=[];for(const e of[...S.entries].reverse()){if(seen.has(e.f))continue;seen.add(e.f);const f=BYID.get(e.f);if(f)l.push(f);if(l.length>14)break}const rows=t+(l.length?'<h3>Usati di recente</h3>'+l.map(row).join(''):'')+'<h3>Cibi base</h3>'+STAPLE.map(i=>BYID.get(i)).filter(f=>f&&!seen.has(f.id)).map(row).join('');$('res').innerHTML=rows;return}
    $('res').innerHTML=l.map(row).join('')+(q&&!l.length?'<p>Nessun risultato. Cerca tra i prodotti confezionati o crea l\'alimento.</p>':'')};
  /* prima i generici, poi le varianti, infine le voci specifiche della banca dati; a parità, quelli già usati */
  const used=new Map();S.entries.forEach(e=>used.set(e.f,(used.get(e.f)||0)+1));
  const pre=q=>{let Q=P.norm(q).trim();const core=Q.replace(/\b(alla|al|ai|in) (griglia|piastra|padella|forno|vapore|ferri)\b|\b(cott[oaie]|crud[oaie]|bollit[oaie]|less[oaie]|grigliat[oaie]|normal[ei])\b/g,' ').replace(/\s+/g,' ').trim();if(core&&!/^(prosciutto|salame)\b/.test(Q))Q=core;const w=Q.split(/[^a-z0-9%]+/).filter(Boolean),out=[];if(!w.length)return[];
    for(const f of ALL){const N=P.norm(f.n),al=(f.a||[]).map(x=>P.norm(x)),ws=[N,...al,f.p||''].join(' ').split(/[^a-z0-9%]+/);if(!w.every(x=>ws.some(y=>y.startsWith(x))))continue;
      const exact=N===Q||al.includes(Q)||f.p===Q,start=N.startsWith(Q)||al.some(a=>a.startsWith(Q))||(f.p||'').startsWith(Q);
      const t=f.b&&exact?0:f.b&&start?1:exact&&f.g!=='z'?2:f.g==='z'?(N.startsWith(Q)?6:7):N.startsWith(Q)?3:start?4:5;out.push({f,t,u:used.get(f.id)||0})}
    out.sort((a,b)=>a.t-b.t||(P.norm(b.f.n)===Q)-(P.norm(a.f.n)===Q)||b.u-a.u||a.f.n.length-b.f.n.length);const l=out.slice(0,40).map(x=>x.f),have=new Set(l);
    if(l.length<6)P.find(IDX,q,12).forEach(x=>{if(x.s>.5&&!have.has(x.f))l.push(x.f)});return l};
  let ot,oq='';const online=()=>{clearTimeout(ot);const q=$('sq').value.trim(),O=$('onl');if(q.length<3){O.innerHTML='';oq='';return}if(q===oq)return;O.innerHTML='<p class="mu">Cerco anche tra i prodotti confezionati…</p>';
    ot=setTimeout(async()=>{let l;try{l=await offSearch(q)}catch(e){l=null}if(!O.isConnected||$('sq').value.trim()!==q)return;oq=q;O.innerHTML=l&&l.length?'<h3>Prodotti confezionati</h3>'+offRows(l)+'<p class="mu">Da Open Food Facts: confrontali con l\'etichetta.</p>':l?'':'<p class="mu">Prodotti confezionati non raggiungibili ora.</p>';O.onclick=e=>{const b=e.target.closest('[data-o]');if(b)cb(addOff(l[b.dataset.o]))}},900)};
  $('sq').oninput=()=>{draw();online()};if(q0)online();$('res').onclick=e=>{const b=e.target.closest('[data-f]');if(b)cb(BYID.get(b.dataset.f))};
  const again=()=>openSearch(meal,cb,back,$('sq')?$('sq').value:q0);const q=()=>$('sq').value.trim();
  $('bPho').onclick=()=>openPhoto({n:q()},cb,again);$('bOff').onclick=()=>openOff(q(),cb,again);$('bNew').onclick=()=>openNew({n:q()},cb,again);
  draw();if(!q0)$('sq').focus({preventScroll:true});
}
/* ---------- alimento personale ---------- */
const num=id=>{const v=parseFloat($(id).value.replace(',','.'));return isNaN(v)?null:v};
function openNew(o,cb,back){
  const F=[['k','Calorie (kcal)'],['p','Proteine (g)'],['c','Carboidrati (g)'],['f','Grassi (g)'],['b','Fibre (g), se indicate']];
  sheet('Crea alimento',`${o.img?`<img class="ph" src="${o.img}" alt="Etichetta fotografata">`:''}${o.note?`<div class="msg" style="margin:0 0 6px">${o.note}</div>`:'<p class="mu">Copia i valori per 100 g dall\'etichetta, o fotografala.</p>'}<div class="chips"><button id="nPh">${o.img?'Rifai la foto':'Fotografa l\'etichetta'}</button></div><label class="f">Nome<input class="inp" id="nn" value="${esc(o.n||'')}"></label><div class="g2">${F.map(([k,l])=>`<label class="f">${l}<input class="inp" id="n_${k}" inputmode="decimal" value="${o[k]!=null?String(o[k]).replace('.',','):''}"></label>`).join('')}</div><div id="nm"></div>`,'<button class="go" id="nok">Salva alimento</button><button class="go alt" id="bk">Torna indietro</button>');
  $('bk').onclick=back;$('nPh').onclick=()=>openPhoto({n:$('nn').value.trim(),code:o.code},cb,()=>openNew(o,cb,back));let forced=false;
  $('nok').onclick=()=>{const n=$('nn').value.trim(),v=['n_k','n_p','n_c','n_f'].map(num),b=num('n_b')||0,err=m=>{$('nm').innerHTML=`<div class="msg">${m}</div>`};
    if(!n)return err('Scrivi il nome.');if(v.some(x=>x===null||x<0))return err('Compila calorie, proteine, carboidrati e grassi.');
    if(v[1]+v[2]+v[3]>101||v[0]>902)return err('Valori impossibili per 100 g: ricontrolla l\'etichetta.');
    const e=4*v[1]+4*v[2]+9*v[3]+2*b;if(!forced&&Math.abs(e-v[0])>Math.max(25,v[0]*.2)){forced=true;return err(`I macronutrienti danno circa ${n0(e)} kcal, non ${n0(v[0])}. Ricontrolla, oppure salva di nuovo se l'etichetta dice proprio così.`)}
    cb(addFood(n,[...v,b],o.code))}}
function addFood(n,v,code){const id='m'+(code||uid());S.foods=S.foods.filter(f=>f.id!==id);const f={id,n,g:'mio',r:v.map(x=>Math.round(x*10)/10)};S.foods.unshift(f);save();reindex();return f}
/* ---------- foto dell'etichetta: lettura sul telefono, la foto non viene inviata ---------- */
const KW={p:/protein|beljakovin|eiwei|proteines/,c:/carboidrat|carbohydrat|ogljikov|kohlenhydrat|glucides|glucidi/,f:/grassi|fat\b|ma\S{1,4}ob|fett\b|matieres grasses|lipidi/,b:/fibr|vlaknin|ballast|fiber/};
function parseLabel(txt){
  let t=P.norm(txt).replace(/acidi\s+grassi/g,'saturi').replace(/od\s+tega\s+\S+\s+ma\S{1,4}ob\S*/g,'od tega').replace(/(\d)\s*[.,]\s*(\d)/g,'$1.$2').replace(/\bo([.,]\d)/g,'0$1').replace(/<\s*/g,' ').replace(/\d+(\.\d+)?\s*%/g,' ');
  const h=t.search(/(per|je|na|pro)?\s*100\s*(g|ml)/),po=t.search(/porzion|porcij|portion|serving/),en=t.search(/energ|valore|kcal/),col=h>=0&&po>=0&&po<h&&h<(t.search(/grassi|fat\b|mascob|fett\b/)+1||1e9)?1:0;
  const pick=(l)=>l.length?l[Math.min(col,l.length-1)]:null,o={};
  const kc=[...t.matchAll(/(\d{1,4}(?:\.\d+)?)\s*k?cal/g)].map(m=>+m[1]).filter(v=>v<=902),kj=[...t.matchAll(/(\d{2,4}(?:\.\d+)?)\s*kj/g)].map(m=>+m[1]).filter(v=>v<=3800);
  o.k=kc.length?pick(kc):kj.length?Math.round(pick(kj)/4.184):null;
  const stop=/di cui|of which|od tega|davon|dont|satur|zuccher|sugar|sladkor|zucker|\bsale\b|\bsalt\b|\bsol\b|salz|\bsel\b/;
  for(const w of'pcfb'){const m=t.match(KW[w]);o[w]=null;if(!m)continue;let seg=t.slice(m.index+m[0].length,m.index+m[0].length+90);
    let cut=seg.search(stop);for(const z of'pcfb'){if(z===w)continue;const x=seg.search(KW[z]);if(x>=0&&(cut<0||x<cut))cut=x}if(cut>=0)seg=seg.slice(0,cut);
    const l=[...seg.matchAll(/(\d{1,3})(\.\d{1,2})?\s*(g|9\b)?/g)].map(x=>{let v=x[1]+(x[2]||'');if(!x[3]&&x[2]&&x[2].length===3&&/9$/.test(v))v=v.slice(0,-1);let n=+v;if(n>100&&/[90]$/.test(v))n=+v.slice(0,-1);return n}).filter(v=>v<=100);o[w]=pick(l)}
  return o}
const gapOf=o=>Math.abs(4*o.p+4*o.c+9*o.f+2*(o.b||0)-o.k),coerente=o=>['k','p','c','f'].every(w=>o[w]!==null)&&o.p+o.c+o.f<=101&&gapOf(o)<=Math.max(7,o.k*.07);
let ocrW=null;
async function readLabel(file,prog){
  const url=URL.createObjectURL(file),im=new Image();im.src=url;await im.decode();
  const z=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*z);c.height=Math.round(im.naturalHeight*z);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
  const view=c.toDataURL('image/jpeg',.7),d=x.getImageData(0,0,c.width,c.height),a=d.data,hist=new Uint32Array(256);
  for(let i=0;i<a.length;i+=4){const g=(a[i]*77+a[i+1]*150+a[i+2]*29)>>8;a[i]=g;hist[g]++}
  const N=a.length/4;let lo=0,hi=255,s=0;while((s+=hist[lo])<N*.02)lo++;s=0;while((s+=hist[hi])<N*.02)hi--;const k=255/Math.max(30,hi-lo);
  for(let i=0;i<a.length;i+=4){const g=Math.max(0,Math.min(255,(a[i]-lo)*k));a[i]=a[i+1]=a[i+2]=g}x.putImageData(d,0,0);
  if(!window.Tesseract)await new Promise((ok,no)=>{const e=document.createElement('script');e.src='ocr/tesseract.min.js';e.onload=ok;e.onerror=no;document.head.append(e)});
  const abs=p=>new URL(p,location.href).href;let say=prog;
  if(!ocrW)ocrW=await Tesseract.createWorker('ita',1,{workerPath:abs('ocr/worker.min.js'),corePath:abs('ocr/core.wasm.js'),langPath:abs('ocr'),workerBlobURL:false,logger:m=>readLabel.p&&readLabel.p(m)});
  // più letture: tra i valori letti vince la combinazione che torna con le calorie
  const cand={k:[],p:[],c:[],f:[],b:[]};let best=null;
  const choose=()=>{const L=w=>cand[w].length?cand[w]:[null];let top=null;for(const k of L('k'))for(const p of L('p'))for(const c of L('c'))for(const f of L('f'))for(const b of L('b')){const o={k,p,c,f,b},miss=[k,p,c,f].filter(x=>x===null).length,gap=miss?1e3*miss:gapOf(o),rank=['k','p','c','f','b'].reduce((a,w)=>a+cand[w].indexOf(o[w]),0)*.01;if(!top||gap+rank<top.s)top={s:gap+rank,o}}return top.o};
  for(const psm of['6','4','11']){await ocrW.setParameters({tessedit_pageseg_mode:psm,preserve_interword_spaces:'1'});const o=parseLabel((await ocrW.recognize(c)).data.text);
    for(const w of'kpcfb')if(o[w]!==null&&!cand[w].includes(o[w]))cand[w].push(o[w]);
    best=choose();if(coerente(best))break}
  return{...best,img:view}}
function openPhoto(o,cb,back){
  let i=$('phI');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.id='phI';i.hidden=true;document.body.append(i)}
  i.value='';i.onchange=async()=>{const f=i.files[0];if(!f)return;
    sheet('Leggo l\'etichetta','<div class="pg"><i id="pgI"></i></div><p id="pgT">Preparo la lettura. La prima volta ci vuole un po\' di più.</p><p class="mu">La foto resta sul telefono.</p>','<button class="go alt" id="bk" style="margin:0">Annulla</button>');let off=false;$('bk').onclick=()=>{off=true;back()};const box=$('pgI');
    readLabel.p=m=>{if(box.isConnected){box.style.width=(m.status==='recognizing text'?40+60*m.progress:40*(m.progress||0))+'%';if(m.status==='recognizing text')$('pgT').textContent='Leggo i valori…'}};
    let v;try{v=await readLabel(f)}catch(e){if(!off&&box.isConnected)openNew({...o,note:'Non sono riuscito a leggere la foto. Scrivi tu i valori, oppure riprova più da vicino.'},cb,back);return}
    if(off||!box.isConnected)return;const mm=[['k','calorie'],['p','proteine'],['c','carboidrati'],['f','grassi']].filter(([k])=>v[k]===null).map(x=>x[1]);
    openNew({...o,...v,note:mm.length===4?'Non ho trovato la tabella. Inquadra solo i valori nutrizionali, da vicino e dritti, e riprova.':mm.length?`Non ho letto bene: ${mm.join(', ')}. Completa guardando la foto.`:!coerente(v)?'I valori letti non tornano tra loro: correggili guardando la foto.':'Ho letto questi valori per 100 g. Confrontali con la foto prima di salvare.'},cb,back)};
  i.click()}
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
const offRows=l=>l.map((o,i)=>`<button class="row" data-o="${i}"><span class="t"><b>${esc(o.n)}</b><small>${n0(o.k)} kcal, P ${n1(o.p)} &ensp;C ${n1(o.c)} &ensp;G ${n1(o.f)} per 100 g</small></span></button>`).join('');
const addOff=o=>addFood(o.n,[o.k,o.p,o.c,o.f,o.b||0],o.code);
function openOff(q,cb,back){
  sheet('Prodotti confezionati',`<input class="inp" id="oq" type="search" enterkeyhint="search" placeholder="Nome e marca, o codice a barre" value="${esc(q||'')}"><div class="chips"><button id="oGo" class="on">Cerca</button><button id="oCam">Inquadra il codice a barre</button></div><div id="oV"></div><div id="oR"></div><p class="mu">Dati di Open Food Facts, inseriti dagli utenti: confrontali con l'etichetta.</p>`,'<button class="go alt" id="bk" style="margin:0">Torna indietro</button>');
  $('bk').onclick=back;const R=$('oR'),again=()=>openOff($('oq')?$('oq').value:q,cb,back);
  const list=l=>{R.innerHTML=offRows(l);R.onclick=e=>{const b=e.target.closest('[data-o]');if(b)cb(addOff(l[b.dataset.o]))}};
  const miss=(m,o)=>{R.innerHTML=`<p>${m}</p><button class="go alt" id="oP">Fotografa l'etichetta</button><button class="lk" id="oN" style="display:block;margin:10px auto 0">Scrivi i valori</button>`;$('oN').onclick=()=>openNew(o||{n:''},cb,again);$('oP').onclick=()=>openPhoto({n:(o&&o.n)||'',code:o&&o.code},cb,again)};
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
let rec=null,parts=[],interim='',act=false,empty=0,lMeal=null,quick=0;
flag('sr',null);flag('srok',null); // vecchio blocco permanente: tolto
/* solo se iOS dice due volte di fila che il servizio non esiste si passa subito alla tastiera, e si riprova dopo un giorno */
const blocked=()=>{const[n,t]=(flag('voce')||'0|0').split('|').map(Number);return n>=2&&Date.now()-t<864e5};
const said=()=>(parts.join(' , ')+(interim?' '+interim:'')).trim();
function lisDraw(){const t=said();$('lisT').innerHTML=t?esc(t.replace(/ , /g,', ')):'<span class="ex">«120 grammi di pasta a crudo, 150 grammi di petto di pollo a cotto e un cucchiaio d\'olio»<br><br>Puoi fare pause. Quando hai finito tocca Fatto.</span>';$('lisT').scrollTop=1e6}
function lisState(on,msg){$('lis').classList.toggle('pau',!on);$('lisH').textContent=on?'Dimmi cosa hai mangiato':said()?'Mi sono fermato':'Non ti sento';$('lisM').textContent=msg||'';$('lisGo').hidden=on;$('lisOk').hidden=!on&&!said()}
function listen(meal){lMeal=meal||nowMeal();
  if(!SR||(IOS&&blocked())){openText('',IOS?DIC:'Questo browser non riconosce la voce da solo: usa il microfono della tastiera.',!!SR);return}
  parts=[];$('lis').classList.add('on');history.pushState({sh:1},'');resume()}
/* va chiamata direttamente dal tocco: iOS non avvia il microfono altrimenti */
function resume(){interim='';act=true;empty=0;quick=0;const o=rec;rec=null;if(o)try{o.abort()}catch(e){}lisDraw();lisState(true);start()}
function pause(msg,code){act=false;const o=rec;rec=null;if(o)try{o.abort()}catch(e){}if(interim){parts.push(interim);interim=''}lisDraw();lisState(false,msg+(code?` (${code})`:''))}
function start(){let r;try{r=rec=new SR()}catch(e){pause('Il microfono non si avvia.',e.name);return}
  r.lang='it-IT';r.interimResults=true;r.continuous=IOS;r.maxAlternatives=1;let fin='',err=null,alive=false;const t0=Date.now();
  setTimeout(()=>{if(rec===r&&!alive&&act)pause('Il microfono non risponde. Se iPhone ti ha chiesto il permesso, tocca Consenti e riprova. Se succede ancora, chiudi l\'app dal selettore e riaprila.','nessuna risposta')},12000);
  r.onstart=r.onaudiostart=()=>{alive=true};
  r.onresult=ev=>{if(rec!==r)return;alive=true;flag('voce',null);let f='',t='';for(const x of ev.results)(x.isFinal?f+=x[0].transcript+' ':t+=x[0].transcript+' ');fin=f.trim();interim=(f+t).trim();lisDraw()};
  r.onerror=e=>{err=e.error||'errore'};
  r.onend=()=>{if(rec!==r)return;rec=null;const got=interim||fin;interim='';if(got){parts.push(got);empty=0}else empty++;
    if(!act){finish();return}
    if(err==='service-not-allowed'&&!got&&!parts.length){const n=+(flag('voce')||'0').split('|')[0]+1;flag('voce',n+'|'+Date.now());pause('iPhone non concede la voce a questa app. Usa la tastiera: tocca il suo microfono e parla.',err);return}
    if(err&&MIC[err]){parts.length&&err==='not-allowed'?pause('Tocca Riprendi per continuare, o Fatto se hai finito.'):pause(MIC[err],err);return}
    // sessione precedente non ancora chiusa: un secondo tentativo, poi pausa
    if(!got&&Date.now()-t0<1200){if(quick++<1){setTimeout(()=>{if(act&&!rec)start()},350);return}pause('Il microfono si è chiuso subito. Tocca per riprovare.',err||'chiuso');return}
    if(empty>=(IOS?1:3)){pause(parts.length?'Tocca Riprendi per continuare, o Fatto se hai finito.':'Tocca Riprendi e parla vicino al telefono.');return}
    start()};
  try{r.start()}catch(e){rec=null;pause('Il microfono non si avvia.',e.name)}}
function lisHide(){if($('lis').classList.contains('on')){$('lis').classList.remove('on');if(history.state&&history.state.sh)history.replaceState(null,'')}}
function finish(){const t=said();if(t){lisHide();openReview(t,lMeal)}else pause('Tocca Riprendi e parla vicino al telefono.')}
function endListen(ok){const r=rec;act=false;if(!ok){rec=null;if(r)try{r.abort()}catch(e){}$('lis').classList.remove('on');return}if(r){try{r.stop()}catch(e){}setTimeout(()=>{if(rec===r){rec=null;try{r.abort()}catch(e){}finish()}},1500)}else finish()}
$('lisOk').onclick=()=>endListen(true);$('lisGo').onclick=resume;$('lisNo').onclick=()=>{endListen(false);if(history.state&&history.state.sh)history.back()};
$('mic').onclick=()=>listen();$('lisKb').onclick=()=>{const t=said();endListen(false);if(history.state&&history.state.sh)history.replaceState(null,'');openText(t,IOS?DIC:'')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&act)pause('Tocca Riprendi per continuare.')});
function openText(t,msg,retry){items=[];sheet('Scrivi cosa hai mangiato',(msg?`<div class="msg" style="margin:0 0 12px">${msg}</div>`:'')+`<textarea class="heard" id="tx" rows="5" placeholder="120 grammi di pasta a crudo, 150 grammi di petto di pollo a cotto e un cucchiaio d'olio"></textarea>`,`<button class="go" id="txk">Continua</button>${retry?'<button class="lk" id="txr" style="display:block;margin:8px auto 0">Prova il microfono dell\'app</button>':''}`);
  if(retry)$('txr').onclick=()=>{flag('voce',null);hide();if(history.state&&history.state.sh)history.replaceState(null,'');listen(lMeal)};
  $('tx').value=t;$('txk').onclick=()=>{const v=$('tx').value.trim();if(v)openReview(v,lMeal||nowMeal())};$('tx').focus()}
$('txB').onclick=()=>{lMeal=nowMeal();openText('')};$('srB').onclick=()=>openSearch();

/* ---------- settimana ---------- */
$('wkB').onclick=()=>{items=[];const D=[...Array(7)].map((_,i)=>addD(day,i-6)),T=D.map(d=>sum(ofDay(d))),L=T.filter((_,i)=>ofDay(D[i]).length),g=S.goal&&S.goal.k,mx=Math.max(g||0,...T.map(t=>t[0]),1)*1.05,H=160;
  const av=i=>L.length?L.reduce((a,t)=>a+t[i],0)/L.length:0;
  sheet('Ultimi 7 giorni',`<div class="wk">${g?`<hr style="bottom:${24+g/mx*(H-22)}px">`:''}${D.map((d,i)=>`<button data-d="${d}" class="${d===day?'now':''}" aria-label="${dayName(d)}, ${n0(T[i][0])} kcal">${T[i][0]?n0(T[i][0]):''}<i style="height:${T[i][0]/mx*(H-22)}px"></i>${dt(d).toLocaleDateString('it-IT',{weekday:'short'})}</button>`).join('')}</div>${g?`<p class="mu">La linea tratteggiata è il tuo obiettivo, ${n0(g)} kcal.</p>`:''}<h3>Media al giorno</h3><div class="av">${[['kcal',0],['g proteine',1],['g carboidrati',2],['g grassi',3]].map(([n,i])=>`<div><b>${n0(av(i))}</b><span>${n}</span></div>`).join('')}</div><p class="mu">${L.length?`Calcolata sui ${L.length===1?'dati di 1 giorno':L.length+' giorni'} con almeno un pasto segnato.`:'Segna il primo pasto per vedere la media.'}</p>`);
  $('bd').querySelector('.wk').onclick=e=>{const b=e.target.closest('[data-d]');if(b){day=b.dataset.d;close();render()}}};

/* ---------- obiettivi ---------- */
const LAF=[['1.45','Poco movimento'],['1.6','Attività leggera'],['1.75','Mi alleno spesso'],['2.1','Attività intensa']];
function calcGoal(p){const mb=10*p.w+6.25*p.h-5*p.a+(p.s==='m'?5:-161),t=mb*p.l;let k=t*(p.o==='giu'?.85:p.o==='su'?1.1:1);k=Math.max(k,mb);k=Math.round(k/10)*10;const pr=Math.round(p.w*p.g),f=Math.round(k*.3/9);return{mb,t,k,p:pr,f,c:Math.max(0,Math.round((k-4*pr-9*f)/4))}}
/* macro legati alle calorie. Base: 25% proteine, 45% carboidrati, 30% grassi */
function fixM(k,m){if(!m||4*m.p+4*m.c+9*m.f<=0)m={p:k*.25/4,c:k*.45/4,f:k*.3/9};const p=Math.min(Math.round(m.p),Math.floor(k*.6/4)),left=k-4*p,o=4*m.c+9*m.f,f=Math.round(left*(o>0?9*m.f/o:.4)/9);return{p,f,c:Math.max(0,Math.round((left-9*f)/4))}}
/* proteine: carboidrati e grassi si dividono il resto nella stessa proporzione; carboidrati o grassi: si compensano tra loro, le proteine restano */
function moveM(k,m,w,v){if(w==='p')return fixM(k,{...m,p:Math.max(0,v)});const left=k-4*m.p;if(w==='c'){const c=Math.min(v,Math.floor(left/4));return{p:m.p,c,f:Math.max(0,Math.round((left-4*c)/9))}}const f=Math.min(v,Math.floor(left/9));return{p:m.p,f,c:Math.max(0,Math.round((left-9*f)/4))}}
$('setB').onclick=openSet;
function openSet(){items=[];const G=S.goal||{},p=S.prof||{s:'f',l:1.6,o:'pari',g:1.6};let th='auto';try{th=localStorage.getItem('pasti_tema')||'auto'}catch(e){}
  const inp=(id,l,v)=>`<label class="f">${l}<input class="inp" id="${id}" inputmode="decimal" value="${v!=null?String(v).replace('.',','):''}"></label>`,sel=(id,l,o,v)=>`<label class="f">${l}<select class="inp" id="${id}">${o.map(([a,b])=>`<option value="${a}" ${String(v)===String(a)?'selected':''}>${b}</option>`).join('')}</select></label>`;
  sheet('Obiettivi',`<h3>Obiettivo giornaliero</h3><label class="f">Calorie (kcal)<input class="inp kc" id="gk" inputmode="numeric" placeholder="es. 2000" value="${G.k||''}"></label><div id="gm"></div><div id="mcs">${[['p','Proteine','--dp'],['c','Carboidrati','--dc'],['f','Grassi','--df']].map(([k,l,c])=>`<div class="mc"><div><b>${l}</b><span class="pc" id="pc_${k}"></span><label class="gr"><input id="g${k}" inputmode="numeric" aria-label="${l} in grammi">g</label></div><input type="range" id="r${k}" min="0" step="1" aria-label="${l}" style="--c:var(${c})"></div>`).join('')}</div><p class="mu">Muovi un macro e gli altri si sistemano da soli per restare nelle calorie.</p>
  <h3>Calcolalo per me</h3><div class="g2">${sel('cs','Sesso',[['f','Donna'],['m','Uomo']],p.s)}${inp('ca','Età',p.a)}${inp('ch','Altezza (cm)',p.h)}${inp('cw','Peso (kg)',p.w)}</div>${sel('cl','Attività',LAF,p.l)}<div class="g2">${sel('co','Obiettivo',[['pari','Mantenere'],['giu','Definizione (−15%)'],['su','Massa (+10%)']],p.o)}${inp('cg','Proteine (g per kg)',p.g)}</div><button class="go alt" id="cGo">Calcola</button><div id="cm"></div>
  <h3>Aspetto</h3><div class="chips" id="thm">${[['auto','Automatico'],['light','Chiaro'],['dark','Scuro']].map(([a,b])=>`<button data-t="${a}" class="${a===th?'on':''}">${b}</button>`).join('')}</div>
  <h3>I tuoi dati</h3><p class="mu">Il diario resta solo su questo telefono. Salva una copia ogni tanto: se cancelli i dati del browser si perde.</p><div class="chips"><button id="ex">Salva una copia</button><button id="im">Ripristina una copia</button></div><input type="file" id="fi" accept=".json,application/json" hidden>
  <h3>Da dove vengono i valori</h3><p class="mu">Banca dati svizzera dei valori nutritivi (USAV) e, dove manca, USDA SR Legacy tramite TempoLife (tempolife.app, CC BY 4.0). Prodotti confezionati: Open Food Facts (ODbL). Pesi di cucchiai, uova e porzioni: LARN. Fabbisogno: formula di Mifflin-St Jeor per il livello di attività. È una stima, non sostituisce un nutrizionista.</p>`,'<button class="go" id="gs">Salva obiettivo</button>');
  let M=G.k?fixM(G.k,G.p!=null&&G.c!=null&&G.f!=null?{p:G.p,c:G.c,f:G.f}:null):null,K=G.k||0;
  const show=skip=>{$('mcs').style.display=M?'':'none';if(!M)return;const mx={p:Math.floor(K*.6/4),c:Math.floor((K-4*M.p)/4),f:Math.floor((K-4*M.p)/9)};
    for(const k of'pcf'){if(skip!=='g'+k)$('g'+k).value=M[k];const R=$('r'+k);R.max=Math.max(1,mx[k]);R.value=M[k];R.style.setProperty('--v',Math.min(100,M[k]/Math.max(1,mx[k])*100)+'%');$('pc_'+k).textContent=n0(M[k]*(k==='f'?9:4)/K*100)+'%'}};
  const setK=(k,skip)=>{if(!(k>=800&&k<=8000)){if(!k){K=0;M=null;show()}return}
    M=M&&K?fixM(k,{p:M.p*k/K,c:M.c*k/K,f:M.f*k/K}):fixM(k,null);K=k;$('gm').innerHTML='';show(skip)};
  $('gk').oninput=()=>setK(Math.round(num('gk')||0));
  for(const k of'pcf'){$('r'+k).oninput=e=>{M=moveM(K,M,k,+e.target.value);show()};$('g'+k).oninput=()=>{const v=num('g'+k);if(v!==null&&v>=0){M=moveM(K,M,k,Math.round(v));show('g'+k)}};$('g'+k).onblur=()=>show()}
  show();
  $('gs').onclick=()=>{const k=Math.round(num('gk')||0);if(k&&(k<800||k>8000)){$('gm').innerHTML='<div class="msg">Inserisci un obiettivo tra 800 e 8.000 kcal.</div>';$('bd').scrollTop=0;return}
    if(k&&k!==K)setK(k);S.goal=k?{k,...M}:null;save();close();render();toast(k?'Obiettivo salvato':'Obiettivo tolto')};
  $('cGo').onclick=()=>{const q={s:$('cs').value,a:num('ca'),h:num('ch'),w:num('cw'),l:+$('cl').value,o:$('co').value,g:num('cg')};const er=m=>{$('cm').innerHTML=`<div class="msg">${m}</div>`};
    if(!(q.a>=18&&q.a<=100))return er('Il calcolo vale per adulti: inserisci un\'età tra 18 e 100.');if(!(q.h>=120&&q.h<=230))return er('Inserisci l\'altezza in centimetri.');if(!(q.w>=35&&q.w<=250))return er('Inserisci il peso in chili.');if(!(q.g>=.8&&q.g<=2.5))return er('Proteine: inserisci un valore tra 0,8 e 2,5 g per kg.');
    const r=calcGoal(q);S.prof=q;save();$('gk').value=r.k;K=r.k;M=fixM(K,{p:r.p,c:r.c,f:r.f});show();$('bd').scrollTo({top:0,behavior:'smooth'});$('cm').innerHTML=`<p>Metabolismo basale ${n0(r.mb)} kcal, fabbisogno ${n0(r.t)} kcal. Obiettivo impostato qui sopra: ${n0(r.k)} kcal. Salvalo quando va bene.</p>`};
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
