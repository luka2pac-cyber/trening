'use strict';
/* pagina vecchia rimasta in memoria con il codice nuovo: si ricarica una volta sola */
if(!document.querySelector('button#dial')){let gia=true;try{gia=sessionStorage.getItem('ric');sessionStorage.setItem('ric','1')}catch(e){}if(!gia)location.reload();throw new Error('pagina da ricaricare')}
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
let S={entries:[],foods:[],goal:null,prof:null,memo:{},pieces:{},meals:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
/* funzioni nuove: false per spegnerne una */
const ON=Object.assign({personaggi:true,scambia:true,prodotti:true,media:true},typeof ACCESE==='undefined'?{}:ACCESE);
if(!Array.isArray(S.meals))S.meals=[];
if(!Array.isArray(S.prod))S.prod=typeof PRODOTTI==='undefined'?[]:PRODOTTI.map(([f,g])=>({f,g,k:null}));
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
const ROSSO='#FF6B5E';let ultimo={},tOltre;
function dial(kcal){
  const goal=S.goal&&S.goal.k;let max=goal?Math.ceil(goal*1.2/250)*250:2500;while(kcal>max)max+=500;
  const c=170,R=150,pt=(a,r)=>[c+r*Math.sin(a*Math.PI/180),c-r*Math.cos(a*Math.PI/180)].map(x=>x.toFixed(1));
  const ang=v=>A0+(A1-A0)*v/max,step=max>4000?100:50;let s='';
  for(let v=0;v<=max;v+=step){const big=v%500===0,mid=v%250===0,a=ang(v),p=pt(a,R),q=pt(a,R-(big?20:mid?14:9)),on=v<=kcal&&kcal>0,hot=on&&goal&&Math.round(kcal)>goal&&v>goal,q2=hot?pt(a,R-(big?27:mid?21:16)):q;
    s+=`<path d="M${p}L${q2}" stroke="${hot?ROSSO:on?'#FF5C93':'rgba(247,230,225,.42)'}" stroke-width="${hot?5:big?3:2}" stroke-linecap="round"/>`;}
  /* oltre l'obiettivo: zona rossa ferma dall'obiettivo in poi, al posto del triangolo */
  if(goal&&Math.round(kcal)>goal){const a=ang(goal);s+=`<path d="M${pt(a,R+9)}A${R+9} ${R+9} 0 ${A1-a>180?1:0} 1 ${pt(A1,R+9)}" fill="none" stroke="${ROSSO}" stroke-width="6" stroke-linecap="round"/>`}
  else if(goal){const a=ang(goal);s+=`<path d="M${pt(a,R+4)}L${pt(a-3.4,R+16)}L${pt(a+3.4,R+16)}Z" fill="#FFCF9E"/>`}
  const a=ang(Math.min(kcal,max));
  /* al centro: quanto resta (grande) e l'obiettivo. Un tocco apre «Cosa mi manca?», o gli obiettivi se non ci sono */
  const k=Math.round(kcal),piu=goal&&k>goal,tx=(y,z,c,t,x='')=>`<text x="170" y="${y}" font-size="${z}" fill="${c}" ${x}>${t}</text>`,N='class="n"',B='font-weight="700"',num=(piu?'+':'')+n0(goal?Math.abs(goal-k):k);
  /* le kcal mangiate viaggiano con la freccia, all'interno; ai lati un po' più dentro, per non toccare la punta */
  const cy=55+(n0(k).length>4?12:8)*Math.abs(Math.sin(a*Math.PI/180)),ago=`<path d="M170 ${c-R+3}l5 21h-10z" fill="#fff"/>`+(goal?`<g id="nt" style="transform-origin:170px ${F1(cy)}px;transform:rotate(${-lastA}deg)"><text x="170" y="${F1(cy+5)}" font-size="15.5" font-weight="800" fill="#FF8DB4">${n0(k)}</text></g>`:'');
  $('dial').setAttribute('aria-label',goal?`${n0(k)} kcal mangiate, ${piu?'in più':'restano'} ${num.replace('+','')}, obiettivo ${n0(goal)}. Cosa mi manca?`:`${num} kcal mangiate. Imposta l'obiettivo`);
  $('dial').innerHTML=`<svg viewBox="0 0 340 262" aria-hidden="true"><g id="dg">${s}<g id="trem"><g id="needle" style="transform:rotate(${lastA}deg)">${ago}</g></g>`+tx(95.5,19,piu?ROSSO:'#F0CFCB',goal?(piu?'In più':'Restano'):'Mangiate',B)+`<g id="num">${tx(168,piu?(num.length>4?62:74):num.length>4?80:96,piu?ROSSO:'#fff',num,N)}</g>`+`<path d="M110 186H230" stroke="#8F6470"/>`+(goal?tx(208,15,'#F0CFCB','Obiettivo',B)+tx(243,38,'#FFCF9E',n0(goal),N):tx(214,17,'#FFCF9E',"Imposta l'obiettivo",B+' text-decoration="underline"'))+'</g></svg>';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const n=$('needle');if(n)n.style.transform=`rotate(${a}deg)`;const t=$('nt');if(t)t.style.transform=`rotate(${-a}deg)`}));lastA=a;
  /* si è appena aggiunto qualcosa e si è oltre: il contatore dà uno scossone, poi numero e freccia vibrano per 5 secondi. Colore e «+» restano */
  const D=$('dial'),su=piu&&ultimo.d===day&&ultimo.g===goal&&k>ultimo.k;ultimo={d:day,g:goal,k};clearTimeout(tOltre);D.classList.remove('oltre');
  if(su){if(scrollY>40)scrollTo({top:0,behavior:'smooth'});tOltre=setTimeout(()=>{D.classList.add('oltre');tOltre=setTimeout(()=>D.classList.remove('oltre'),5000)},700)}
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
/* mascotte a scelta: pesca, maialino (magro, poi tondo, oltre l'obiettivo bacon), atleta bikini (sempre più in forma, oltre l'obiettivo off-season) */
const PIG='#FFAFC2',PIGD='#F2849F';
function maiale(f,hot){const n=F1,u=Math.max(0,Math.min(1,f)),king=f>=.95,felice=f>=.7,rx=mix(16,25,u),ry=mix(6.5,17,u),cy=-(8+ry),hr=mix(.8,1,u),lw=mix(2,4,u),L=mix(12,10,u);
  const leg=(x,c)=>`<path d="M${n(x-lw)} ${n(-L)}h${n(2*lw)}V0h${n(-2*lw)}z" fill="${c}"/><path d="M${n(x-lw)} -3h${n(2*lw)}V0h${n(-2*lw)}z" fill="#8E3B55"/>`;
  return `<g><path d="M${n(-rx-2)} ${n(cy-2)}c-6 1 -8 -5 -4 -6.500c4 -1 4 5 -1 5" fill="none" stroke="${PIGD}" stroke-width="2.200" stroke-linecap="round"/>${leg(-rx*.3,PIGD)}${leg(rx*.62,PIGD)}<ellipse cx="-2" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${PIG}"/>${u<.22?`<path d="M-9 ${n(cy-3)}q-2 3 0 6M-4 ${n(cy-3.5)}q-2 3.500 0 7M1 ${n(cy-3)}q-2 3 0 6" fill="none" stroke="${PIGD}" stroke-width="1.300" stroke-linecap="round"/>`:`<ellipse cx="${n(-rx*.35)}" cy="${n(cy-ry*.6)}" rx="${n(rx*.35)}" ry="${n(ry*.17)}" transform="rotate(-9 ${n(-rx*.35)} ${n(cy-ry*.6)})" fill="#fff" opacity=".45"/>`}${leg(-rx*.62,PIG)}${leg(rx*.3,PIG)}
  <g transform="translate(${n(rx*.82)} ${n(cy-ry*.35)}) scale(${n(hr)}) translate(-16 26)"><path d="M8 -34l-1 -9.500q7 0 9 6z" fill="${PIGD}"/><circle cx="16" cy="-26" r="12.500" fill="${PIG}"/><path d="M17 -36.500l5.500 -8q4.500 5 2 11z" fill="${PIGD}"/>
  ${felice?'<path d="M16.500 -26.500q2 -3 4 0" fill="none" stroke="#4A0F20" stroke-width="1.800" stroke-linecap="round"/>':'<circle cx="18.500" cy="-28" r="1.900" fill="#4A0F20"/><circle cx="19.200" cy="-28.700" r=".6" fill="#fff"/>'}<ellipse cx="13.500" cy="-21" rx="3.200" ry="2.200" fill="#FF5C93" opacity=".45"/><ellipse cx="27" cy="-23.500" rx="4.600" ry="5.400" fill="${PIGD}"/><ellipse cx="25.800" cy="-24" rx=".9" ry="1.500" fill="#8E3B55"/><ellipse cx="28.600" cy="-24" rx=".9" ry="1.500" fill="#8E3B55"/><path d="M17 -17.500q3.500 ${felice?4:2} 7 .5" fill="none" stroke="#4A0F20" stroke-width="1.600" stroke-linecap="round"/>${king?`<g transform="translate(15 -38) scale(.42)" fill="#fff">${CROWN}</g>`:''}</g>
  ${hot?`<ellipse cx="3" cy="${n(cy-2)}" rx="${n(rx+9)}" ry="${n(ry+4)}" fill="#FF1F4B" opacity="${n(hot*.4)}"/>`:''}</g>`+(king&&!hot?STAR(-34,-40,5)+STAR(-37,-16,4)+STAR(-14,-52,4.5):'')}
/* maialino in hip thrust: schiena sulla panca, bilanciere sui fianchi. h = 0 giù, 1 su */
function maialeHip(f,h){const n=F1,u=Math.max(0,Math.min(1,f)),w=mix(13,23,u),hx=9,hy=-(w/2+1)-h*(20-w*.35),sx=-15,sy=-(14+w*.42),t=mix(5,8,u);
  return `<rect x="-29" y="-14" width="21" height="5" rx="2" fill="#fff"/><path d="M-25 -9V0M-12 -9V0" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><path d="M${hx} ${n(hy)}L24 ${n(-15-h*2)}L24 -3" fill="none" stroke="${PIGD}" stroke-width="${n(t)}" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.500 -3h7.500v3h-7.500z" fill="#8E3B55"/><path d="M${sx} ${n(sy)}L${hx} ${n(hy)}" stroke="${PIG}" stroke-width="${n(w)}" stroke-linecap="round"/>
  <g transform="translate(${sx-11} ${n(sy-5)})"><circle r="10.500" fill="${PIG}"/><path d="M-9 -4l-6 -6q7 -3 10 1z" fill="${PIGD}"/><ellipse cx="4" cy="-9" rx="4.600" ry="3.800" transform="rotate(20 4 -9)" fill="${PIGD}"/><circle cx="2.800" cy="-9.600" r=".9" fill="#8E3B55"/><circle cx="5.500" cy="-8.800" r=".9" fill="#8E3B55"/>${h>.6?'<path d="M-3.500 -2.500l3 1.200l-3 1.400" fill="none" stroke="#4A0F20" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="-2" cy="-2" r="1.600" fill="#4A0F20"/>'}<ellipse cx="3" cy="2.500" rx="2.600" ry="1.900" fill="#FF5C93" opacity=".45"/></g>
  <path d="M-10 ${n(sy-w*.2)}L${hx-3} ${n(hy-w/2-2)}" stroke="${PIGD}" stroke-width="3.600" stroke-linecap="round"/><circle cx="${hx}" cy="${n(hy-w/2-3)}" r="9" fill="#FFCF9E"/><circle cx="${hx}" cy="${n(hy-w/2-3)}" r="5.500" fill="none" stroke="#C98245" stroke-width="1.300"/><circle cx="${hx}" cy="${n(hy-w/2-3)}" r="2" fill="#4A0F20"/>`}
const nuvola=(t,y)=>t<.7?[[-22,-12],[-8,-26],[10,-30],[24,-14],[2,-10]].map(([x,b],i)=>`<circle cx="${F1(x*(1+t))}" cy="${F1((b+y)*(1+t*.6))}" r="${F1(15*(1-t*.4)-i%2*3)}" fill="#fff" opacity="${(.95*(1-t/.7)).toFixed(2)}"/>`).join(''):'';
/* tre fette di bacon che sfrigolano */
const bacon=t=>{const k=Math.min(1,Math.max(.01,(t-.1)/.4)),w='q5 -6 10 0t10 0t10 0t10 0t10 0',fetta=(y,r)=>`<g transform="translate(-25 ${y}) rotate(${r} 25 0)" fill="none" stroke-linecap="round"><path d="M0 0${w}" stroke="#A8323E" stroke-width="11"/><path d="M0 -1.500${w}" stroke="#FFD3C4" stroke-width="3.200"/><path d="M0 3${w}" stroke="#E06A62" stroke-width="2"/></g>`;
  return `<g transform="scale(${F1(k*10)/10})">${fetta(-6,0)}${fetta(-20,-5)}${fetta(-34,4)}<circle cx="-6" cy="-21" r="2" fill="#4A0F20"/><circle cx="6" cy="-22" r="2" fill="#4A0F20"/><path d="M-3.500 -17.500q3.500 3.500 7 -.4" fill="none" stroke="#4A0F20" stroke-width="1.700" stroke-linecap="round"/><path d="M-14 -46q-3 -4 0 -7t0 -7M2 -47q-3 -4 0 -7t0 -7M17 -45q-3 -4 0 -7t0 -7" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".55"/></g>`+nuvola(t,0)};
const PEL='#D99A6C',PELD='#A9673F',CAP='#5B2A1C';
const testa=(y,riso)=>`<path d="M-6.500 ${y}q-1 -8 6.500 -8t6.500 8q1 6 2.500 9h-18q1.500 -3 2.500 -9z" fill="${CAP}"/><rect x="-1.800" y="${y+4}" width="3.600" height="5" fill="${PELD}"/><ellipse cy="${y}" rx="4.900" ry="5.600" fill="${PEL}"/><path d="M-5 ${y-1}q1 -5 6 -4.700q3.500 .4 4 4.700q-2 -3 -5 -3q-3 .2 -5 3z" fill="${CAP}"/><circle cx="-1.900" cy="${y+.3}" r=".8" fill="#3A121F"/><circle cx="1.900" cy="${y+.3}" r=".8" fill="#3A121F"/><path d="M-1.900 ${y+2.6}q1.900 ${riso?2.4:1.4} 3.800 0" fill="${riso?'#fff':'none'}" stroke="#B0274F" stroke-width=".9" stroke-linecap="round"/>`;
/* atleta bikini in posa frontale: spalle, braccia e gambe crescono con l'avanzare */
function atleta(f){const n=F1,u=Math.max(0,Math.min(1,f)),king=f>=.95,sh=mix(6.2,11.5,u),wa=mix(4.6,5,u),hp=mix(5.6,9,u),aw=mix(2.4,5,u),dl=mix(1.7,4,u),th=mix(0,3,u),ca=mix(0,1.7,u);
  const gamba=s=>`<path d="M${n(s*.5)} -22L${n(s*hp)} -25C${n(s*(hp+th))} -20 ${n(s*(6+th*.6))} -14 ${s*5.6} -11.500C${n(s*(6.4+ca))} -8 ${s*5.6} -4 ${s*4.9} -1.500H${s*2.9}C${n(s*(2.4-ca*.5))} -6 ${s*2.4} -9 ${s*2.6} -11.500C${n(s*(1.6-th*.3))} -15 ${s*.8} -19 ${s*.5} -22Z" fill="${PEL}"/>${u>.45?`<path d="M${n(s*(hp*.62))} -21Q${n(s*(hp*.7+th*.4))} -17 ${s*4.4} -13.500" fill="none" stroke="${PELD}" stroke-width=".8" stroke-linecap="round" opacity="${n(u)}"/>`:''}<path d="M${s*2.6} -2h${s*2.8}l${s*1.4} 2h${s*-4.2}z" fill="#FF5C93"/>`;
  const braccio=(s,su)=>{const X=sh+mix(2.2,4.5,u),g=su?`L${n(s*(X+2.5))} -42L${n(s*(X+1))} -52`:`L${n(s*X)} -31L${n(s*(hp-.5))} -26`;return `<path d="M${n(s*(sh-.6))} -39.500${g}" fill="none" stroke="${PEL}" stroke-width="${n(aw*.78)}" stroke-linecap="round" stroke-linejoin="round"/>${su?'':`<path d="M${n(s*sh)} -39L${n(s*(X-.5))} -33" stroke="${PEL}" stroke-width="${n(aw)}" stroke-linecap="round"/>`}<circle cx="${n(s*sh)}" cy="-39.500" r="${n(dl)}" fill="${PEL}"/>${u>.55?`<path d="M${n(s*(sh-dl*.7))} -37.500q${n(s*dl*.7)} 1.500 ${n(s*dl*1.4)} .2" fill="none" stroke="${PELD}" stroke-width=".8" stroke-linecap="round"/>`:''}`};
  return `<g>${gamba(-1)}${gamba(1)}${braccio(-1,false)}${braccio(1,king)}<path d="M${n(-sh)} -41.500Q0 -43.500 ${n(sh)} -41.500Q${n(sh*.95)} -36 ${n(wa)} -30.500Q${n(wa+.6)} -27.500 ${n(hp)} -25Q${n(hp*.7)} -21.500 0 -20.500Q${n(-hp*.7)} -21.500 ${n(-hp)} -25Q${n(-wa-.6)} -27.500 ${n(-wa)} -30.500Q${n(-sh*.95)} -36 ${n(-sh)} -41.500Z" fill="${PEL}"/>
  ${u>.35?`<path d="M0 -34v7M-2.600 -32.500h5.200M-2.500 -30h5" stroke="${PELD}" stroke-width=".8" stroke-linecap="round" opacity="${n(Math.min(1,u))}"/>`:''}<path d="M${n(-sh*.78)} -37Q${n(-sh*.4)} -33.200 0 -35.800Q${n(sh*.4)} -33.200 ${n(sh*.78)} -37Q${n(sh*.55)} -40.600 1.300 -39.400L0 -37.800L-1.300 -39.400Q${n(-sh*.55)} -40.600 ${n(-sh*.78)} -37Z" fill="#FF5C93"/><path d="M-1.500 -39L-2 -42.500M1.500 -39L2 -42.500" stroke="#FF5C93" stroke-width=".8"/><path d="M${n(-hp)} -25.300Q0 -22.500 ${n(hp)} -25.300L${n(hp*.9)} -23.500Q3 -22 0 -20.300Q-3 -22 ${n(-hp*.9)} -23.500Z" fill="#FF5C93"/>
  ${testa(-50,f>=.7)}${king?`<g transform="translate(0 -56) scale(.28)" fill="#fff">${CROWN}</g><path d="M-3 -42L0 -34L3 -42" fill="none" stroke="#fff" stroke-width="1"/><circle cy="-33" r="2.600" fill="#FFCF9E"/>`:''}</g>`+(king?STAR(-27,-46,5)+STAR(-30,-24,4)+STAR(27,-30,4.5):'')}
/* oltre l'obiettivo: finita la gara, felpa e ciambella */
const offseason=t=>`<g><path d="M-7 -16h6v14h-6zM1 -16h6v14h-6z" fill="#8E3B55"/><path d="M-9 0q0 -4 4 -4h4v4zM9 0q0 -4 -4 -4h-4v4z" fill="#FFCF9E"/><path d="M-10 -40Q0 -45 10 -40Q15 -36 16 -24Q14 -21 11.500 -23L11 -15Q0 -12 -11 -15L-11.500 -23Q-14 -21 -16 -24Q-15 -36 -10 -40Z" fill="#F7E6E1"/><path d="M-6 -21h12l-1.500 4h-9zM-11 -23L-10 -32M11 -23L10 -32" fill="#EBCFC8" stroke="#D9B4AC" stroke-width=".9" stroke-linecap="round"/><path d="M-2 -41v5M2 -41v5" stroke="#D9B4AC" stroke-width=".9" stroke-linecap="round"/>${testa(-50,true)}<circle cx="19" cy="-27" r="4.600" fill="none" stroke="#C98245" stroke-width="4.400"/><circle cx="19" cy="-27.400" r="4.600" fill="none" stroke="#FF5C93" stroke-width="2.800"/><path d="M15 -29l1 1M22 -31l1 -1M23 -25l1 .6M17 -23.500l-.6 .8" stroke="#fff" stroke-width="1" stroke-linecap="round"/></g>${t<.7?nuvola(t,-10):''}`;
const MASC={pesca:{n:'Pesca',d:pesca,o:scoppio,s:['Pronta a partire','Ancora piatta','Comincia a pomparsi','Quasi al massimo','Pompata al massimo!','È scoppiata!']},
 maiale:{n:'Maialino',d:maiale,o:bacon,s:['Magro come un chiodo','Mette su qualcosina','Bello paffuto','Tondo e felice','Al traguardo!','È diventato bacon!']},
 atleta:{n:'Atleta bikini',d:atleta,o:offseason,s:['Inizia la preparazione','Primi risultati','I muscoli si vedono','Quasi pronta per il palco','Pronta per il palco!','Off-season!']}};
const quale=()=>{const k=flag('mascotte');return ON.personaggi&&MASC[k]?k:'pesca'};
const mscHTML=()=>`<div class="msc" id="msc">${Object.entries(MASC).map(([a,b])=>`<button data-k="${a}" class="${a===quale()?'on':''}" aria-pressed="${a===quale()}"><svg viewBox="-40 -60 80 64" aria-hidden="true">${b.d(.85)}</svg>${b.n}</button>`).join('')}</div>`;
function mscOn(dopo){if(!$('msc'))return;$('msc').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;flag('mascotte',b.dataset.k);$('msc').querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});if(dopo)dopo();gCur=0;render()}}
function openMasc(){items=[];sheet('Scegli il personaggio',mscHTML()+'<p class="mu">Puoi cambiarlo quando vuoi: il diario resta uguale.</p>');mscOn(close)}
let gHip=false;
function pista(kcal){
  const goal=S.goal&&S.goal.k,B=$('glu');cancelAnimationFrame(gAnim);
  /* senza obiettivo la pesca c'è lo stesso, ferma alla partenza: un tocco apre gli obiettivi */
  if(!goal){B.innerHTML=`<button id="gTap" aria-label="Imposta l'obiettivo"><svg viewBox="0 0 350 84" aria-hidden="true"><defs><radialGradient id="pg" cx=".32" cy=".3" r=".85"><stop offset="0" stop-color="#FFC79B"/><stop offset=".55" stop-color="#FF9486"/><stop offset="1" stop-color="#FF5C93"/></radialGradient></defs><path d="M30 70H330" stroke="rgba(247,230,225,.2)" stroke-width="8" stroke-linecap="round"/><path d="M303 74V34" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M303 34h17l-4.5 5.5 4.5 5.5h-17z" fill="#FFCF9E"/><g transform="translate(34 66)">${MASC[quale()].d(.5)}</g></svg></button><p><button class="cam" id="gCam" ${ON.personaggi?'':'hidden'} aria-label="Cambia personaggio">cambia</button></p>`;$('gCam').onclick=openMasc;$('gTap').onclick=openSet;gCur=0;return}
  const f=Math.round(kcal)/goal,MQ=MASC[quale()],masc=MQ.d,over=f>1,X0=30,X1=270,X2=330,XF=303,Y=66,xx=v=>X0+(X1-X0)*Math.min(1,v),n=F1;
  const say=MQ.s[f===0?0:f<.3?1:f<.7?2:f<.95?3:f<=1?4:5];
  B.innerHTML=`<button id="gTap" aria-label="${say} ${n0(f*100)}% dell'obiettivo"><svg viewBox="0 0 350 84" aria-hidden="true"><defs><radialGradient id="pg" cx=".32" cy=".3" r=".85"><stop offset="0" stop-color="#FFC79B"/><stop offset=".55" stop-color="#FF9486"/><stop offset="1" stop-color="#FF5C93"/></radialGradient></defs><path d="M${X0} ${Y+4}H${X2}" stroke="rgba(247,230,225,.2)" stroke-width="8" stroke-linecap="round"/><path id="gTr" stroke="#FF5C93" stroke-width="8" stroke-linecap="round"/>${[.25,.5,.75].map(v=>`<path d="M${xx(v)} ${Y+1}v6" stroke="#4A0F20" stroke-width="2"/>`).join('')}<g id="gFl"><path d="M${XF} ${Y+8}V${Y-32}" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M${XF} ${Y-32}h17l-4.5 5.5 4.5 5.5h-17z" fill="#FFCF9E"/></g><g id="gBo"></g></svg></button><p><b id="gSay" hidden></b><button class="cam" id="gCam" ${ON.personaggi?'':'hidden'} aria-label="Cambia personaggio">cambia</button></p>`;$('gCam').onclick=openMasc;
  const G=$('gBo'),put=(v,inner,tr)=>{G.setAttribute('transform',`translate(${n(xx(v))} ${Y}) ${tr||''}`);G.innerHTML=inner;$('gTr').setAttribute('d',`M${X0} ${Y+4}H${n(xx(v))}`)};
  const end=()=>{$('gTr').setAttribute('d',`M${X0} ${Y+4}H${X2}`);$('gFl').setAttribute('transform',`rotate(16 ${XF} ${Y+8})`);put(1,MQ.o(3));$('gTr').setAttribute('d',`M${X0} ${Y+4}H${X2}`);$('gSay').textContent=say;gCur=1};
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,pk=day+'|'+goal;
  const play=from=>{const HT=gHip&&!over&&f>0&&quale()==='maiale'?2700:0;gHip=false;if(HT&&scrollY>40&&scrollY<360)scrollTo({top:0,behavior:'smooth'});cancelAnimationFrame(gAnim);const to=Math.min(1,f),walk=Math.abs(to-from)<.005?0:1100,t0=performance.now();let boom=false;$('gFl').removeAttribute('transform');if(over)$('gSay').textContent='Attenzione…';
    const step=now=>{if(!G.isConnected)return;const t=Math.max(0,now-t0);
      if(t<walk){const k=t/walk;gCur=from+(to-from)*(1-Math.pow(1-k,3));put(gCur,masc(gCur),`rotate(${n(Math.sin(t/75)*7*(1-k))})`)}
      else if(HT&&t<walk+HT){const q=(t-walk)/900;gCur=to;put(to,maialeHip(to,Math.pow(Math.sin(q%1*Math.PI),.7)));$('gSay').textContent=`Hip thrust, ${Math.min(3,Math.floor(q)+1)}!`}
      else if(!over){if(HT)$('gSay').textContent=say;const k=Math.min(1,(t-walk-HT)/700),j=Math.sin(k*Math.PI*4)*.13*(1-k);gCur=to;put(to,masc(to),`scale(${(1+j).toFixed(3)} ${(1-j).toFixed(3)})`);if(k>=1)return}
      else{const w=t-walk;if(w<950){const k=w/950;put(1,masc(1,k),`translate(${n(Math.sin(w/16)*3.2*k)} 0) scale(${(1+.55*k*k+Math.sin(w/45)*.03).toFixed(3)})`)}
        else{const q=(w-950)/1000;if(!boom){boom=true;flag('pop',pk);$('gSay').textContent=say;$('gFl').setAttribute('transform',`rotate(16 ${XF} ${Y+8})`);if(navigator.vibrate)navigator.vibrate([60,40,120]);const H=document.querySelector('.hero .wrap');if(H.animate)H.animate([0,-7,6,-4,3,0].map((d,i)=>({transform:`translate(${d}px,${i%2?3:0}px)`})),{duration:380})}
          put(1,MQ.o(q));$('gTr').setAttribute('d',`M${X0} ${Y+4}H${X2}`);if(q>=1.3){end();return}}}
      gAnim=requestAnimationFrame(step)};gAnim=requestAnimationFrame(step)};
  if(over){if(calm||flag('pop')===pk)end();else{if(scrollY>40)scrollTo({top:0,behavior:'smooth'});put(gCur,masc(gCur));play(gCur)}}
  else{if((flag('pop')||'').startsWith(day+'|'))flag('pop',null);if(calm){gCur=Math.min(1,f);put(gCur,masc(gCur))}else{put(gCur,masc(gCur));play(gCur)}}
  $('gTap').onclick=()=>{gHip=true;if(!calm)play(over?.8:f)};
}
/* media dei 7 giorni fino a quello aperto. Oggi non conta, perché è ancora a metà */
function media(d){const G=[...Array(7)].map((_,i)=>addD(d,-i)).filter(x=>x!==today()&&ofDay(x).length),T=G.map(x=>sum(ofDay(x)));return{n:G.length,v:[0,1,2,3].map(i=>G.length?T.reduce((a,t)=>a+t[i],0)/G.length:0)}}
function render(){
  $('day').textContent=dayName(day);
  const E=ofDay(day),T=sum(E),G=S.goal||{};
  dial(T[0]);if(ON.personaggi&&flag('pista')!=='0')pista(T[0]);else{cancelAnimationFrame(gAnim);$('glu').innerHTML='';gCur=0}
  $('mac').innerHTML=[['Proteine',T[1],G.p],['Carboidrati',T[2],G.c],['Grassi',T[3],G.f]].map(([n,v,g])=>`<div><b>${n0(v)}${g?` <small>/ ${n0(g)} g</small>`:' <small>g</small>'}</b>${n}</div>`).join('');
  $('meals').innerHTML=(IOS&&!HOME&&!flag('inst')?`<aside class="inst"><b>Installala prima di iniziare</b><p>Tocca <svg class="i" viewBox="0 0 24 24" aria-label="Condividi"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg> Condividi e poi «Aggiungi alla schermata Home». Usa sempre l'icona sulla Home: lì il diario è separato da quello di Safari, che può cancellare i dati.</p><button class="lk" data-inst>Ho capito</button></aside>`:'')+MEALS.map(([m,n])=>{const l=E.filter(e=>e.m===m),y=S.entries.filter(e=>e.d===addD(day,-1)&&e.m===m);
    return`<section class="meal"><div class="mh"><h2>${n}</h2>${l.length?`<span>${n0(sum(l)[0])} kcal</span>`:''}<button class="plus" data-add="${m}" aria-label="Aggiungi a ${n}"><svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div>`+
    (l.length?l.map(e=>{const v=val(e);return`<button class="row" data-ed="${e.id}"><span class="t"><b>${esc(e.n)}</b><small>${n1(e.g)} g${e.k==='c'?' a cotto':e.k==='r'?' a crudo':''} <span class="nb">P ${n1(v[1])}</span> <span class="nb">C ${n1(v[2])}</span> <span class="nb">G ${n1(v[3])}</span></small></span><span class="k">${n0(v[0])}</span></button>`}).join('')+(salvato(l)?'':`<div class="none"><button class="lk" data-sav="${m}">Salva nei miei pasti</button></div>`):`${miei(m)}<div class="none"><span>Ancora niente</span>${y.length?`<button class="lk" data-rep="${m}">Ripeti ${dayName(addD(day,-1)).toLowerCase()}</button>`:''}</div>`)+'</section>'}).join('');
}
$('meals').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.inst!==undefined){flag('inst','1');render()}
  else if(b.dataset.sav)salvaPasto(b.dataset.sav);
  else if(b.dataset.mio)usaPasto(b.dataset.mio,b.dataset.m);
  else if(b.dataset.tutti)openMiei(b.dataset.tutti);
  else if(b.dataset.add)openSearch(b.dataset.add);
  else if(b.dataset.ed)openEdit(b.dataset.ed);
  else if(b.dataset.rep){const add=S.entries.filter(e=>e.d===addD(day,-1)&&e.m===b.dataset.rep).map(e=>({...e,id:uid(),d:day}));commit(add)}};
function commit(add){gHip=true;S.entries.push(...add);save();render();const ids=new Set(add.map(e=>e.id));toast(add.length===1?`${add[0].n} aggiunto`:`${add.length} alimenti aggiunti`,()=>{S.entries=S.entries.filter(e=>!ids.has(e.id));save();render()})}
$('pv').onclick=()=>{day=addD(day,-1);render()};$('nx').onclick=()=>{day=addD(day,1);render()};$('day').onclick=()=>{day=today();render()};
function nowMeal(){const h=new Date().getHours()+new Date().getMinutes()/60;return h<10.5?'colazione':h<15?'pranzo':h<18.5?'spuntini':h<23.5?'cena':'spuntini'}

/* ---------- i miei pasti ---------- */
const firma=l=>l.map(e=>e.f+'|'+(e.k||'')+'|'+e.g).sort().join(';'),salvato=l=>S.meals.some(p=>firma(p.items)===firma(l));
/* prima quelli nati per lo stesso momento della giornata, poi i più usati */
const inOrdine=m=>[...S.meals].sort((a,b)=>(b.m===m)-(a.m===m)||(b.u||0)-(a.u||0));
function miei(m){const l=inOrdine(m).filter(p=>p.m===m).slice(0,3);if(!S.meals.length)return'';return`<div class="chips mie">${l.map(p=>`<button data-mio="${p.id}" data-m="${m}">${esc(p.n)} <small>${n0(sum(p.items)[0])} kcal</small></button>`).join('')}${S.meals.length>l.length?`<button data-tutti="${m}">I miei pasti…</button>`:''}</div>`}
function usaPasto(id,m){const p=S.meals.find(x=>x.id===id);if(!p)return;p.u=(p.u||0)+1;const add=p.items.map(e=>({...e,id:uid(),d:day,m})),ids=new Set(add.map(e=>e.id));gHip=true;S.entries.push(...add);save();render();toast(`Aggiunto: ${p.n}`,()=>{p.u--;S.entries=S.entries.filter(e=>!ids.has(e.id));save();render()})}
function salvaPasto(m){const l=ofDay(day).filter(e=>e.m===m);if(!l.length)return;items=[];const top=[...l].sort((a,b)=>val(b)[0]-val(a)[0])[0];editPasto({n:`${MN[m]==='Spuntini'?'Spuntino':MN[m]} con ${top.n.toLowerCase()}`,m,items:l.map(({f,n,k,g,v})=>({f,n,k,g,v}))},true,m)}
function editPasto(p,nuovo,m){const L=p.items.map(e=>({...e}));let mm=p.m;
  sheet(nuovo?'Salva nei miei pasti':'Modifica pasto',`<label class="f">Nome<input class="inp" id="pN" maxlength="40" value="${esc(p.n)}"></label><p class="mu" style="margin-top:14px">Dove vuoi trovarlo più in fretta?</p><div class="chips four" id="pM">${MEALS.map(([a,b])=>`<button data-m="${a}" class="${a===mm?'on':''}" aria-pressed="${a===mm}">${b}</button>`).join('')}</div><div id="pL"></div><div id="pE"></div>`,`<button class="go" id="pS">Salva pasto</button>${nuovo?'':'<button class="go del" id="pD">Elimina pasto</button>'}`);
  const draw=()=>{$('pL').innerHTML=L.map((e,i)=>`<div class="row"><span class="t"><b>${esc(e.n)}</b><small>${e.k==='c'?'a cotto':e.k==='r'?'a crudo':''}</small></span><label class="gr"><input inputmode="decimal" data-pg="${i}" value="${String(e.g).replace('.',',')}" aria-label="Grammi di ${esc(e.n)}">g</label><button class="ib" data-pr="${i}" aria-label="Togli ${esc(e.n)}"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`).join('')+`<p class="val" id="pT"></p>`;tot()};
  const tot=()=>{$('pT').innerHTML=L.length?V(sum(L)):'Non c\'è più nessun alimento.'};
  $('pL').oninput=e=>{const i=e.target.dataset.pg;if(i===undefined)return;const v=parseFloat(e.target.value.replace(',','.'));L[i].g=v>0?v:0;tot()};
  $('pL').onclick=e=>{const b=e.target.closest('[data-pr]');if(b){L.splice(+b.dataset.pr,1);draw()}};
  $('pM').onclick=e=>{const b=e.target.closest('button');if(!b)return;mm=b.dataset.m;$('pM').querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})};
  $('pS').onclick=()=>{const n=$('pN').value.trim(),err=t=>{$('pE').innerHTML=`<div class="msg">${t}</div>`};if(!n)return err('Scrivi un nome.');if(!L.length)return err('Serve almeno un alimento.');if(L.some(e=>!(e.g>0&&e.g<=5000)))return err('Controlla i pesi: devono essere tra 1 e 5.000 g.');
    if(S.meals.some(x=>x.id!==p.id&&P.norm(x.n)===P.norm(n)))return err('Hai già un pasto con questo nome.');
    if(nuovo)S.meals.push({id:uid(),n,m:mm,u:0,items:L});else Object.assign(p,{n,m:mm,items:L});save();render();if(nuovo){close();toast('Pasto salvato')}else openMiei(m)};
  if(!nuovo)$('pD').onclick=()=>{const i=S.meals.indexOf(p);S.meals.splice(i,1);save();render();close();toast('Pasto eliminato',()=>{S.meals.splice(i,0,p);save();render()})};
  draw()}
function openMiei(m){items=[];const l=inOrdine(m);
  sheet('I miei pasti',l.length?`<p class="mu">Tocca un pasto per aggiungerlo a ${MN[m].toLowerCase()}.</p>`+l.map(p=>`<div class="row"><button class="t" data-u="${p.id}"><b>${esc(p.n)}</b><small>${esc(p.items.map(e=>e.n).join(', '))}</small></button><span class="k">${n0(sum(p.items)[0])}</span><button class="lk" data-e="${p.id}" aria-label="Modifica ${esc(p.n)}">Modifica</button></div>`).join(''):'<p>Non hai ancora pasti salvati. Segna un pasto nel diario e tocca «Salva nei miei pasti».</p>');
  $('bd').onclick=null;$('bd').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{close();usaPasto(b.dataset.u,m)});$('bd').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>editPasto(S.meals.find(p=>p.id===b.dataset.e),false,m))}

/* ---------- scambia alimento ---------- */
const SWN={c:'carboidrati',p:'proteine',f:'grassi',k:'calorie'};
function openSwap(it){const st=(f,k)=>showSeg(f)?(k==='r'?' a crudo':' a cotto'):'';let m=null;const i=items.indexOf(it);
  const draw=()=>{const r=EX.scambi(it.food,it.k,it.g,BYID,m);if(!r)return drawReview();
    const j={p:1,c:2,f:3,k:0}[r.m],q=`${n1(r.v[j])} g di ${SWN[r.m]}`;
    sheet('Scambia alimento',`<button class="lk" id="swB">Torna indietro</button><p style="margin:6px 0 10px"><b>${esc(it.food.n)}, ${n1(it.g)} g${st(it.food,it.k)}</b><br><span class="mu">${n0(r.v[0])} kcal. ${r.m==='k'?'Con le stesse calorie:':`Con gli stessi ${q}:`}</span></p>`+
      (r.piatto?'':`<p class="mu">Cosa resta uguale?</p><div class="chips four" id="swM">${['c','p','f','k'].map(a=>`<button data-m="${a}" class="${a===r.m?'on':''}" aria-pressed="${a===r.m}">${{c:'Carbo',p:'Proteine',f:'Grassi',k:'Calorie'}[a]}</button>`).join('')}</div>`)+
      (r.l.length?r.l.map((o,n)=>`<button class="row" data-s="${n}"><span class="t"><b>${esc(o.f.n)}, ${n0(o.g)} g${st(o.f,o.k)}</b><small>P ${n0(o.v[1])} &ensp;C ${n0(o.v[2])} &ensp;G ${n0(o.v[3])}</small></span><span class="k">${n0(o.v[0])} kcal<small>${Math.abs(o.dk)<5?'uguale':(o.dk>0?'+':'−')+n0(Math.abs(o.dk))}</small></span></button>`).join(''):`<p>Questo alimento non ha ${SWN[r.m]} da scambiare. Prova con un'altra voce.</p>`));
    $('swB').onclick=drawReview;if($('swM'))$('swM').onclick=e=>{const b=e.target.closest('[data-m]');if(b){m=b.dataset.m;draw()}};
    $('bd').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const o=r.l[+b.dataset.s],nu=mkItem({food:o.f,sure:true,state:o.k});nu.g=o.g;nu.approx=null;nu.por=null;nu.meal=it.meal;nu.swap=it.swap||`${it.food.n}, ${n1(it.g)} g${st(it.food,it.k)}`;items[i]=nu;drawReview()})};
  draw()}

/* ---------- i miei prodotti ---------- */
const kP=(p,f)=>showSeg(f)?(p.k&&f[p.k]?p.k:f.r?'r':'c'):(f.r?'r':'c');
function openProd(m,mod){items=[];m=m||nowMeal();const L=S.prod.filter(p=>BYID.get(p.f));
  sheet('I miei prodotti',`<div class="chips four" id="pdM">${MEALS.map(([a,b])=>`<button data-m="${a}" class="${a===m?'on':''}" aria-pressed="${a===m}">${b}</button>`).join('')}</div>`+
    (L.length?`<p class="mu">${mod?'Togli quello che non usi più.':'Tocca + per aggiungerlo. I grammi restano quelli che scrivi.'}</p>`+L.map((p,i)=>{const f=BYID.get(p.f),k=kP(p,f);return`<div class="row"><span class="t"><b>${esc(f.n)}</b><small><span data-kc="${i}">${n0(f[k][0]*p.g/100)}</span> kcal${showSeg(f)&&f.r&&f.c?` <button class="lk" data-st="${i}">${k==='r'?'a crudo':'a cotto'}</button>`:showSeg(f)?(k==='r'?' a crudo':' a cotto'):''}</small></span><label class="gr"><input inputmode="decimal" data-pq="${i}" value="${String(p.g).replace('.',',')}" aria-label="Grammi di ${esc(f.n)}">g</label>${mod?`<button class="ib" data-px="${i}" aria-label="Togli ${esc(f.n)}"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`:`<button class="ib pz" data-pa="${i}" aria-label="Aggiungi ${esc(f.n)} al diario"><svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>`}</div>`}).join(''):'<p>Metti qui i cibi che mangi sempre, con la tua quantità. Poi li aggiungi al diario con un tocco.</p>')+
    `<div class="chips" style="margin-top:14px"><button id="pdN">Nuovo prodotto</button>${L.length?`<button id="pdE">${mod?'Fatto':'Togli prodotti'}</button>`:''}</div>`);
  $('pdM').onclick=e=>{const b=e.target.closest('[data-m]');if(b)openProd(b.dataset.m,mod)};
  $('pdN').onclick=()=>openSearch(m,f=>{if(!S.prod.some(p=>p.f===f.id)){const k=f.r?'r':'c',po=EX.porzioni(f,k);S.prod.push({f:f.id,g:f.u&&Object.values(f.u)[0]||(po?po[1].g:100),k:null});save()}openProd(m)},()=>openProd(m));
  if($('pdE'))$('pdE').onclick=()=>openProd(m,!mod);
  const q=s=>$('bd').querySelectorAll(s);
  q('[data-pq]').forEach(x=>x.oninput=()=>{const p=L[+x.dataset.pq],f=BYID.get(p.f),v=parseFloat(x.value.replace(',','.')),ok=v>0&&v<=5000;x.parentNode.classList.toggle('need',!ok);if(ok){p.g=v;save()}$('bd').querySelector(`[data-kc="${x.dataset.pq}"]`).textContent=ok?n0(f[kP(p,f)][0]*v/100):'–'});
  q('[data-st]').forEach(x=>x.onclick=()=>{const p=L[+x.dataset.st];p.k=kP(p,BYID.get(p.f))==='r'?'c':'r';save();openProd(m,mod)});
  q('[data-px]').forEach(x=>x.onclick=()=>{S.prod.splice(S.prod.indexOf(L[+x.dataset.px]),1);save();openProd(m,true)});
  q('[data-pa]').forEach(x=>x.onclick=()=>{const i=+x.dataset.pa,p=L[i],f=BYID.get(p.f),k=kP(p,f);if($('bd').querySelector(`[data-pq="${i}"]`).parentNode.classList.contains('need'))return;commit([{id:uid(),d:day,m,f:f.id,n:f.n,k:showSeg(f)?k:null,g:p.g,v:f[k]}]);x.classList.add('ok');setTimeout(()=>x.classList.remove('ok'),900)})}

/* ---------- cosa mi manca ---------- */
let mTab='t',mModo=flag('manca')||'t';
const MAC={p:['proteine',1],c:['carboidrati',2],f:['grassi',3]};
/* quanto resta di tutto: calorie, proteine, carboidrati, grassi. Negativo = oltre */
const dopo=(R,v)=>{const re=[],ol=[];[['',' kcal',15],['P ',' g',3],['C ',' g',5],['G ',' g',3]].forEach(([n,u,s],i)=>{const x=R[i]-v[i];if(Math.abs(x)>=s)(x>0?re:ol).push(n+n0(Math.abs(x))+u)});return!re.length&&!ol.length?'Chiude tutto':[re.length?'Poi restano '+re.join(', '):'',ol.length?'Vai oltre di '+ol.join(', '):''].filter(Boolean).join('. ')};
function openManca(){items=[];const G=S.goal;if(!G||!G.k)return openSet();const T=sum(ofDay(day)),R=[G.k-T[0],G.p-T[1],G.c-T[2],G.f-T[3]].map(x=>Number.isFinite(x)?x:0),re=k=>Math.max(0,Math.round(R[MAC[k][1]])),kc=Math.round(R[0]);
  const testa=k=>k==='t'?[kc>0?n0(kc):'Fatto',kc>0?'kcal, tutto':'calorie']:[re(k)?n0(re(k))+' g':'Fatto',{p:'proteine',c:'carbo',f:'grassi'}[k]];
  const metti=(l,m)=>{heard=null;editing=null;rMeal=m||nowMeal();items=l.map(x=>{const it=mkItem({food:x.f,sure:true,state:x.k});it.g=x.g;it.approx=null;it.por=null;return it});drawReview()};
  const nome=x=>`${esc(x.f.n)}, ${n0(x.g)} g${showSeg(x.f)?(x.k==='r'?' a crudo':' a cotto'):''}`;
  const draw=()=>{const tutto=mTab==='t';let l=[],h='',filtri=true;
    if(tutto){
      if(kc<60){filtri=false;const mp=re('p');h=`<p>${kc>-60?'Sei a posto con le calorie di oggi.':'Le calorie dell\'obiettivo sono già raggiunte.'}${mp>=8?` Mancherebbero ${n0(mp)} g di proteine, ma non serve rincorrerle a tutti i costi: conta la media della settimana.`:''} L'obiettivo è solo un riferimento: se hai fame, mangia.</p>`}
      else{const n=kc>850?Math.ceil(kc/650):1,Q=R.map(x=>Math.max(0,x)/n);const pr=EX.preferiti(kc,BYID,mModo,S.meals,nowMeal()),ab=EX.abbina(Q,BYID,mModo);l=[...pr,...ab];
        const riga=(x,i)=>`<button class="row abb" data-i="${i}"><span class="t">${x.n?`<small>${esc(x.n)}</small>`:''}${x.l.map(o=>`<b>${nome(o)}</b>`).join('')}<small>P ${n0(x.v[1])} &ensp;C ${n0(x.v[2])} &ensp;G ${n0(x.v[3])}</small><small>${x.rid?'Ridotto per stare nelle calorie. ':''}${n>1&&i>=pr.length?`Un pasto su ${n}: circa ${n0(Q[0])} kcal`:dopo(R,x.v)}</small></span><span class="k">${n0(x.v[0])} kcal</span></button>`;
        h=(pr.length?'<h3>Preferiti</h3>'+pr.map(riga).join('')+'<h3>Altre idee</h3>':'')+`<p class="mu">${n>1?`Manca ancora parecchio, quindi l'ho diviso in ${n} pasti. Uno può essere così:`:'Abbinamenti che si avvicinano a tutto insieme, calorie comprese:'}</p>`+ab.map((x,i)=>riga(x,i+pr.length)).join('')}
    }else{const m=re(mTab),i=MAC[mTab][1];if(!m){filtri=false;h=`<p>${MAC[mTab][0][0].toUpperCase()+MAC[mTab][0].slice(1)}: obiettivo raggiunto.</p>`}
      else{l=EX.idee(mTab,m,Math.max(0,kc),BYID,mModo).filter((x,i,A)=>mModo!=='t'||mTab!=='p'||A.slice(0,i).filter(y=>'mf'.includes(y.f.g)).length<4||!'mf'.includes(x.f.g)).slice(0,8);
        h=`<p class="mu">${kc>0?`Quantità calcolate per stare nelle ${n0(kc)} kcal rimaste.`:'Le calorie dell\'obiettivo sono già raggiunte. È solo un riferimento: se hai fame, mangia.'}</p>`+l.map((x,k)=>{const v=x.f[x.k].map(a=>a*x.g/100);return`<button class="row" data-i="${k}"><span class="t"><b>${nome(x)}</b><small>${n0(x.d)} g di ${MAC[mTab][0]}${x.tutto?'':` su ${n0(m)}`}</small><small>${dopo(R,v)}</small></span><span class="k">${n0(x.e)} kcal</span></button>`}).join('')}}
    sheet('Cosa mi manca?',`<div class="mk">${['t','p','c','f'].map(k=>{const[b,s]=testa(k);return`<button data-t="${k}" class="${k===mTab?'on':''}" aria-pressed="${k===mTab}"><b>${b}</b>${s}</button>`}).join('')}</div>`+
      (filtri?`<div class="chips" id="mO">${[['t','Tutto'],['l','No carne e pesce'],['v','Vegetale']].map(([a,b])=>`<button data-o="${a}" class="${a===mModo?'on':''}" aria-pressed="${a===mModo}">${b}</button>`).join('')}</div>`:'')+h+'<p class="mu" style="margin-top:14px">Esempi calcolati sui valori degli alimenti e sul tuo obiettivo. Non sono un piano alimentare.</p>');
    $('bd').querySelector('.mk').onclick=e=>{const b=e.target.closest('[data-t]');if(b){mTab=b.dataset.t;draw()}};
    if(filtri)$('mO').onclick=e=>{const b=e.target.closest('[data-o]');if(b){mModo=b.dataset.o;flag('manca',mModo);draw()}};
    $('bd').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const x=l[+b.dataset.i];metti(tutto?x.l:[x],x.m)})};
  draw()}
$('dial').onclick=()=>{mTab='t';openManca()};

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
function mkItem(x){const it={food:x.food,sure:x.sure,alts:x.alts||[],phrase:x.phrase||'',key:x.key||'',want:x.state||null,q:x.q||null,meal:x.meal||null,g:null,approx:null};quant(it);stato(it);taglia(it);return it}
/* porzioni pronte: piccola, media, grande. it.por = quella scelta */
const conta=it=>!it.q||it.q.u===null||it.q.u==='pezzo'||it.q.u==='porzione'||it.q.u==='piatto';
const porz=it=>it.food&&it.sure&&it.k&&conta(it)?EX.porzioni(it.food,it.k):null;
function setPor(it,j){const l=porz(it);if(!l)return;it.por=j;it.g=Math.round(l[j].g*(it.q&&it.q.n||1)*10)/10;it.approx='por'}
function taglia(it){const j=EX.taglia(it.phrase||'');if(j>=0&&(it.g==null||it.approx==='larn'))setPor(it,j)}
function quant(it){const r=P.grams(it.q,it.food,S.pieces);it.g=r.g==null?null:Math.round(r.g*10)/10;it.approx=r.approx||null;it.why=r.why||null;it.unit=it.q&&(it.q.u||'pezzo')}
function stato(it){const s=P.stateOf(it.food,it.want);it.k=s.k;it.need=!!s.need;it.miss=!!s.miss}
const ready=it=>it.food&&it.sure&&it.k&&it.g>0&&it.g<=5000;
const showSeg=f=>f&&((f.r&&f.c)||'mfclp'.includes(f.g)||f.only);
function vals(it){return it.food&&it.k&&it.g?P.calc(it.food,it.k,it.g):null}
const V=v=>`<b>${n0(v[0])} kcal</b>, proteine ${n1(v[1])}\u00a0g, carboidrati ${n1(v[2])}\u00a0g, grassi ${n1(v[3])}\u00a0g`;
/* tra le proposte c'è un cibo che contiene tutte le parole dette? altrimenti si cerca anche online */
const known=it=>{const w=P.norm(it.phrase).split(/[^a-z0-9]+/).filter(x=>x.length>3);return[it.food,...it.alts].some(f=>{const n=P.norm([f.n,f.s||'',...(f.a||[])].join(' '));return w.every(x=>n.includes(x.slice(0,-1)))})};
function itemHTML(it,i){
  const f=it.food;let h=`<div class="it" data-i="${i}"><div class="h"><b>${f&&it.sure?esc(f.n)+(f.s?` <em>${esc(f.s)}</em>`:''):`«${esc(it.phrase)}»`}</b><button data-x="chg" aria-label="Cambia alimento"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>${editing?'':`<button data-x="rm" aria-label="Togli"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`}</div>`;
  if(it.meal&&!editing&&it.meal!==rMeal)h+=`<div class="mu">${MN[it.meal]}</div>`;
  if(!f)return h+`<div class="msg">Non è nella banca dati. Scegli un prodotto trovato online, oppure usa l'etichetta: la prossima volta lo riconosco.</div><div data-onl="${esc(it.phrase)}" data-auto></div><div class="chips"><button data-x="off">Cerca con altre parole</button><button data-x="pho">Fotografa l'etichetta</button><button data-x="new">Scrivi i valori</button></div></div>`;
  if(!it.sure)return h+`<div class="msg">Quale intendi?</div><div class="chips">${[f,...it.alts].map((a,j)=>`<button data-x="pick" data-j="${j}">${esc(a.n)}${a.s?` <em>${esc(a.s)}</em>`:''}</button>`).join('')}<button data-x="chg">Altro…</button><button data-x="onl">Prodotti confezionati</button></div><div data-onl="${esc(it.phrase)}" ${known(it)?'':'data-auto'}></div></div>`;
  h+=`<div class="ctl"><label class="gr ${it.g>0?'':'need'}"><input inputmode="decimal" data-g value="${it.g!=null?String(it.g).replace('.',','):''}" placeholder="0" aria-label="Grammi">g</label>`;
  if(showSeg(f))h+=`<div class="seg ${it.k?'':'need'}" role="group" aria-label="Peso a crudo o a cotto"><button data-x="r" class="${it.k==='r'?'on':''}" aria-pressed="${it.k==='r'}" ${f.r?'':'disabled'}>A crudo</button><button data-x="c" class="${it.k==='c'?'on':''}" aria-pressed="${it.k==='c'}" ${f.c?'':'disabled'}>A cotto</button></div>`;
  h+='</div><div data-live>'+live(it)+'</div>';return h+'</div>';
}
function live(it){let h='';const f=it.food;
  if(it.miss)h+=`<div class="msg">Per questo alimento esiste solo il valore ${f.r?'a crudo':'a cotto'}. Inserisci il peso ${f.r?'a crudo':'a cotto'} oppure scegli un altro alimento.</div>`;
  else if(!it.k)h+=`<div class="msg">L'hai pesato a crudo o a cotto?</div>`;
  const po=porz(it);
  if(!(it.g>0)){const u=it.unit||'pezzo',n=it.q&&it.q.n;h+=`<div class="msg">${it.q&&it.why==='pezzo'?`Quanto pesa${n>1?'no in tutto':''} ${n1(n)} ${u==='pezzo'?'×':esc(u)} ${esc(f.n)}?${po?' Scegli la porzione o scrivi il peso.':' La prossima volta me lo ricordo.'}`:po?'Quanto ne hai mangiato? Scegli la porzione o scrivi il peso.':'Quanti grammi?'}</div>`}
  else if(it.g>5000)h+='<div class="msg">Sono più di 5 kg: controlla il peso.</div>';
  const v=vals(it);if(v&&it.g<=5000)h+=`<div class="val">${V(v)}</div>`;
  if(f.br)h+='<div class="val">Valori di un\'etichetta trovata online: confrontali con la tua confezione.</div>';
  if(f.rt)h+=`<div class="val">Ricetta tipo: ${esc(f.rt.join(', '))}. Il peso è del piatto pronto e condito.</div>`;
  if(po&&(!(it.g>0)||it.por!=null||it.approx==='larn'))h+=`<div class="chips por">${po.map((p,j)=>`<button data-x="por" data-j="${j}" class="${it.por===j?'on':''}" aria-pressed="${it.por===j}">${p.n} <small>${n0(p.g)} g</small></button>`).join('')}</div>`;
  if(it.approx==='por')h+=`<div class="val">Peso indicativo${it.q&&it.q.n>1?` per ${n1(it.q.n)}`:''}. Correggilo se lo hai pesato.</div>`;
  if(it.approx==='larn')h+=`<div class="val">${n1(it.q.n)} ${it.q.u||'×'} ≈ ${n1(it.g)} g, ${f.br?'peso indicato sulla confezione':'porzione standard LARN'}. Correggi se lo hai pesato.</div>`;
  if(it.approx==='tuo')h+=`<div class="val">Peso calcolato da quello che mi hai detto l'altra volta.</div>`;
  if(it.swap)h+=`<div class="val">Al posto di ${esc(it.swap)}.</div>`;
  if(ON.scambia&&v&&it.g>0&&it.g<=5000&&(it.swap||EX.scambi(f,it.k,it.g,BYID)))h+='<button class="lk" data-x="swp">Scambia alimento</button>';
  return h}
/* set personali: si caricano una volta scrivendo la frase in «Scrivi»; finiscono nei pasti salvati e nei prodotti di quel telefono */
const SET={'preferiti alessia':{pasti:[['Riso, pollo e olio','pranzo',[['xriso-bianco',100],['xpetto-di-pollo',100],['xolio-extravergine-d-oliva',20]]],['Pollo e carote','cena',[['xpetto-di-pollo',100],['xcarote',100]]],['Avena, whey e banana','spuntini',[['bavena-istantanea-prozis-non-integrale',150],['bgold-standard-100-whey-optimum-nutrition',30],['xbanana',120]]]],
 prodotti:[['bfage-total-0',170],['bavena-istantanea-prozis-non-integrale',150],['bgold-standard-100-whey-optimum-nutrition',30],['btonno-al-naturale-rio-mare-sgocciolato',56],['bgelatina-veggie-gelly-all-ananas-prozis-in-polvere',15]]}};
function caricaSet(text){const s=SET[P.norm(text).replace(/[^a-z ]/g,' ').replace(/\bdi\b/g,' ').replace(/\s+/g,' ').trim()];if(!s)return false;
  s.pasti.forEach(([n,m,l])=>{if(!S.meals.some(p=>p.n===n))S.meals.push({id:uid(),n,m,u:0,items:l.map(([i,g])=>{const f=BYID.get(i);return{f:i,n:f.n,k:showSeg(f)?'r':null,g,v:f.r}})})});
  s.prodotti.forEach(([f,g])=>{if(!S.prod.some(p=>p.f===f))S.prod.push({f,g,k:null})});save();close();render();toast('Preferiti salvati su questo telefono');return true}
function openReview(text,meal){if(caricaSet(text))return;text=text.replace(/\s+,/g,',');heard=text;rMeal=meal||rMeal;editing=null;
  const mio=S.meals.find(p=>P.norm(p.n)===P.norm(text).replace(/[.!]+$/,'').trim());if(mio){items=mio.items.map(e=>{const f=BYID.get(e.f)||{id:e.f,n:e.n,g:'mio',r:e.v},k=e.k||(f.r?'r':'c');return{food:f[k]?f:{...f,[k]:e.v},sure:true,alts:[],phrase:e.n,key:'',want:e.k,q:null,meal:null,g:e.g,approx:null,k,need:false,miss:false}});return drawReview()}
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
  if(!one)$('more').onclick=()=>{const keep=items,h=heard;const put=(f,g)=>{items=keep;heard=h;const it=mkItem({food:f,sure:true});if(g>0){it.g=g;it.approx=null}items.push(it);drawReview()};put.qty=true;openSearch(rMeal,put,()=>{items=keep;heard=h;drawReview()})};
  if(one)$('del').onclick=()=>{const e=S.entries.find(x=>x.id===editing);S.entries=S.entries.filter(x=>x!==e);save();done();render();toast(`${e.n} eliminato`,()=>{S.entries.push(e);save();render()})};
  $('ok').onclick=confirmItems;$('bd').querySelectorAll('[data-auto]').forEach(online);
}
/* alimento sconosciuto: si cerca da solo tra i prodotti confezionati; la scelta resta tra i cibi personali e viene ricordata */
const onlC=new Map();
async function online(box){const q=box.dataset.onl;if(!q||q.length<3)return;const show=l=>{if(box.isConnected)box.innerHTML=l.length?l.slice(0,4).map((o,j)=>`<button class="row" data-x="pon" data-j="${j}"><span class="t"><b>${esc(o.n)}</b><small>${n0(o.k)} kcal, P ${n1(o.p)} &ensp;C ${n1(o.c)} &ensp;G ${n1(o.f)} per 100 g</small></span></button>`).join('')+'<p class="mu">Da Open Food Facts, dati inseriti dagli utenti: confrontali con l\'etichetta.</p>':'<p class="mu">Nessun prodotto trovato online.</p>'};
  if(onlC.has(q))return show(onlC.get(q));box.innerHTML='<p class="mu">Cerco online…</p>';
  try{const l=pert(await offSearch(q),q);onlC.set(q,l);show(l)}catch(e){if(box.isConnected)box.innerHTML='<p class="mu">Ora non riesco a cercare online.</p>'}}
/* prima i prodotti che contengono tutte le parole dette, i valori simili una volta sola */
const pert=(l,q)=>{const w=P.norm(q).split(/[^a-z0-9]+/).filter(x=>x.length>2),h=o=>{const n=P.norm(o.n);return w.filter(x=>n.includes(x.slice(0,Math.max(4,x.length-1)))).length};const seen=new Set();return l.map((o,i)=>({o,i,h:h(o)})).filter(x=>x.h>=Math.ceil(w.length/2)&&x.h>0).sort((a,b)=>b.h-a.h||a.i-b.i).map(x=>x.o).filter(o=>{const k=P.norm(o.n)+'|'+o.k;return!seen.has(k)&&seen.add(k)})};
function drawKeep(){const y=$('bd').scrollTop;drawReview();$('bd').scrollTop=y}
function foot(){const ok=items.length&&items.every(ready),tot=items.reduce((a,i)=>a+((vals(i)||[0])[0]),0),left=items.filter(i=>!ready(i)).length;
  $('ok').disabled=!ok;$('ok').textContent=editing!==null?'Salva modifiche':ok?`Aggiungi ${n0(tot)} kcal`:items.length?`${left===1?'Manca un dato':`Mancano dati in ${left} alimenti`}`:'Niente da aggiungere'}
function done(){items=[];editing=null;close()}
function confirmItems(){
  if(!items.length||!items.every(ready))return;
  items.forEach(it=>{if(it.key&&it.learn)S.memo[it.key]=it.food.id;if(it.q&&it.why==='pezzo'&&it.por==null&&it.q.n>0)S.pieces[it.food.id+'|'+it.unit]=Math.round(it.g/it.q.n*10)/10});
  const add=items.map(it=>({id:uid(),d:day,m:it.meal||rMeal,f:it.food.id,n:it.food.n,k:showSeg(it.food)?it.k:null,g:it.g,v:it.food[it.k]}));
  if(editing!==null){const i=S.entries.findIndex(e=>e.id===editing);if(i>=0)S.entries[i]={...add[0],id:editing,d:S.entries[i].d};save();done();render();toast('Modifica salvata')}
  else{done();commit(add)}
}
$('bd').addEventListener('input',e=>{if(e.target.dataset.g===undefined)return;const box=e.target.closest('.it'),it=items[box.dataset.i];const v=parseFloat(e.target.value.replace(',','.'));it.g=v>0?v:null;it.approx=null;it.por=null;if(it.g&&it.q&&it.q.u===null&&it.why!=='pezzo')it.q=null;
  e.target.parentNode.classList.toggle('need',!(it.g>0));box.querySelector('[data-live]').innerHTML=live(it);foot()});
$('bd').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const box=b.closest('.it');if(!box)return;const i=+box.dataset.i,it=items[i],x=b.dataset.x;
  const set=f=>{it.food=f;it.sure=true;it.learn=!!it.key;it.por=null;if(it.q)quant(it);stato(it);taglia(it)};
  if(x==='r'||x==='c'){it.want=x;it.miss=false;it.k=x;it.need=false;if(it.por!=null)setPor(it,it.por);else taglia(it);drawKeep()}
  else if(x==='swp')openSwap(it);
  else if(x==='por'){setPor(it,+b.dataset.j);drawKeep()}
  else if(x==='rm'){items.splice(i,1);drawKeep()}
  else if(x==='onl')online(box.querySelector('[data-onl]'));
  else if(x==='pon'){const o=(onlC.get(box.querySelector('[data-onl]').dataset.onl)||[])[+b.dataset.j];if(o){set(addOff(o));drawKeep()}}
  else if(x==='pick'){set([it.food,...it.alts][+b.dataset.j]);drawKeep()}
  else{const keep=items,h=heard,ed=editing,back=()=>{items=keep;heard=h;editing=ed;drawReview()},cb=(f,g)=>{items=keep;heard=h;editing=ed;set(f);if(g>0){it.g=g;it.approx=null}drawReview()};cb.qty=!(it.g>0);
    if(x==='chg')openSearch(rMeal,cb,back,it.sure?'':it.phrase);if(x==='off')openOff(it.phrase,cb,back);if(x==='new')openNew({n:it.phrase},cb,back);if(x==='pho')openPhoto({n:it.phrase},cb,back)}});
function openEdit(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const f=BYID.get(e.f)||{id:e.f,n:e.n,g:'mio',r:e.v};
  const ff=e.k&&f[e.k]?f:e.k?{...f,[e.k]:e.v}:f;const k=e.k||(f.r?'r':'c');
  editing=id;rMeal=e.m;heard=null;items=[{food:ff,sure:true,alts:[],phrase:e.n,key:'',want:e.k,q:null,meal:null,g:e.g,approx:null,k,need:false,miss:false}];drawReview()}

/* ---------- ricerca ---------- */
const STAPLE=['petto-di-pollo','riso-bianco','uovo-intero','albume','pasta-di-semola','fiocchi-d-avena','petto-di-tacchino','manzo-macinato','salmone-d-allevamento','merluzzo','tonno-al-naturale-sgocciolato','yogurt-greco-magro-0','proteine-del-siero-in-polvere','patate','patata-dolce','gallette-di-riso','pane-integrale','broccoli','zucchine','banana','burro-di-arachidi','mandorle','avocado','olio-extravergine-d-oliva','bresaola','fiocchi-di-latte'].map(x=>'x'+x);
const PIATTI=['pasta-al-pomodoro','pasta-al-pesto','pasta-al-ragu','riso-pollo-e-verdure','insalata-di-riso','insalata-di-pollo','cotoletta-di-pollo','frittata-di-zucchine','poke-al-salmone','piadina-con-crudo-e-mozzarella','avocado-toast','pancake-proteici','frico-con-patate','tiramisu'].map(x=>'k'+x);
/* cb.qty: chi riceve l'alimento accetta anche i grammi già scritti in «Crea alimento» */
const pickNew=(f,g)=>{heard=null;editing=null;items=[mkItem({food:f,sure:true})];if(g>0){items[0].g=g;items[0].approx=null;if(items.every(ready))return confirmItems();return drawReview()}const l=[...S.entries].reverse().find(e=>e.f===f.id);if(l){items[0].g=l.g;if(!items[0].k&&l.k){items[0].k=l.k;items[0].want=l.k}}drawReview()};pickNew.qty=true;
function openSearch(meal,cb,back,q0){
  rMeal=meal||nowMeal();cb=cb||pickNew;
  if(!back)items=[];
  sheet('Cerca un alimento',`<input class="inp" id="sq" type="search" placeholder="Es. petto di pollo" autocomplete="off" value="${esc(q0||'')}"><div class="chips"><button id="bPho">Fotografa l'etichetta</button><button id="bNew">Crea alimento</button>${!back&&ON.prodotti?'<button id="bPro">I miei prodotti</button>':''}${!back&&S.meals.length?'<button id="bMie">I miei pasti</button>':''}</div><div id="res"></div><div id="onl"></div>`,back?'<button class="go alt" id="bk" style="margin:0">Torna indietro</button>':'');
  if(back)$('bk').onclick=back;if($('bPro'))$('bPro').onclick=()=>openProd(rMeal);if($('bMie'))$('bMie').onclick=()=>openMiei(rMeal);
  const row=f=>`<button class="row" data-f="${esc(f.id)}"><span class="t"><b>${esc(f.n)}${f.s?` <em>${esc(f.s)}</em>`:''}</b><small>${['r','c'].filter(k=>f[k]).map(k=>`${showSeg(f)?(k==='r'?'a crudo ':'a cotto '):''}${n0(f[k][0])} kcal`).join(', ')} per 100 g</small></span></button>`;
  const draw=()=>{const q=$('sq').value.trim();let l,t='';
    if(q)l=pre(q);else{const seen=new Set();l=[];for(const e of[...S.entries].reverse()){if(seen.has(e.f))continue;seen.add(e.f);const f=BYID.get(e.f);if(f)l.push(f);if(l.length>14)break}const rows=t+(l.length?'<h3>Usati di recente</h3>'+l.map(row).join(''):'')+'<h3>Cibi base</h3>'+STAPLE.map(i=>BYID.get(i)).filter(f=>f&&!seen.has(f.id)).map(row).join('')+'<h3>Piatti pronti</h3><p class="mu">Ce ne sono altri: scrivi il nome qui sopra.</p>'+PIATTI.map(i=>BYID.get(i)).filter(f=>f&&!seen.has(f.id)).map(row).join('');$('res').innerHTML=rows;return}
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
  $('bPho').onclick=()=>openPhoto({n:q()},cb,again);$('bNew').onclick=()=>openNew({n:q()},cb,again);
  draw();if(!q0)$('sq').focus({preventScroll:true});
}
/* ---------- alimento personale ---------- */
const num=id=>{const v=parseFloat($(id).value.replace(',','.'));return isNaN(v)?null:v};
function openNew(o,cb,back){
  const dir=cb===pickNew,qty=()=>{const q=cb.qty?num('nq'):null;return q>0?q:null};
  const F=[['k','Calorie (kcal)'],['p','Proteine (g)'],['c','Carboidrati (g)'],['f','Grassi (g)'],['b','Fibre (g), se indicate']];
  sheet('Crea alimento',`${o.img?`<img class="ph" src="${o.img}" alt="Etichetta fotografata">`:''}${o.note?`<div class="msg" style="margin:0 0 6px">${o.note}</div>`:'<p class="mu">Copia i valori per 100 g dall\'etichetta, o fotografala.</p>'}<div class="chips"><button id="nPh">${o.img?'Rifai la foto':'Fotografa l\'etichetta'}</button><button id="nGa">Scegli dalla galleria</button></div><label class="f">Nome<input class="inp" id="nn" value="${esc(o.n||'')}"></label>${cb.qty?`<label class="f">Quanto ne hai mangiato? (grammi)<input class="inp kc" id="nq" inputmode="decimal" placeholder="0" value="${o.g>0?String(o.g).replace('.',','):''}"></label><div class="val" id="nqv"></div>${dir?`<div class="chips four" id="nml">${MEALS.map(([m,n])=>`<button data-m="${m}" class="${m===rMeal?'on':''}" aria-pressed="${m===rMeal}">${n}</button>`).join('')}</div>`:''}<h3>Valori per 100 g</h3>`:''}<div class="g2">${F.map(([k,l])=>`<label class="f">${l}<input class="inp" id="n_${k}" inputmode="decimal" value="${o[k]!=null?String(o[k]).replace('.',','):''}"></label>`).join('')}</div><div id="nm"></div>`,'<button class="go" id="nok">Salva alimento</button><button class="go alt" id="bk">Torna indietro</button>');
  $('bk').onclick=back;const ph=g=>openPhoto({n:$('nn').value.trim(),g:qty()},cb,()=>openNew(o,cb,back),g);$('nPh').onclick=()=>ph(false);$('nGa').onclick=()=>ph(true);let forced=false;
  if(cb.qty){const F4=['n_k','n_p','n_c','n_f'],up=()=>{const g=qty(),v=F4.map(num),ok=g&&g<=5000&&v.every(x=>x!==null&&x>=0);$('nqv').innerHTML=g>5000?'Sono più di 5 kg: controlla il peso.':ok?V(v.map(x=>x*g/100)):'';
      $('nok').textContent=!g?'Salva e scegli la quantità':dir?`Aggiungi${ok?' '+n0(v[0]*g/100)+' kcal':''} a ${MN[rMeal]}`:'Salva e aggiungi'};
    ['nq',...F4].forEach(i=>$(i).addEventListener('input',up));if(dir)$('nml').onclick=e=>{const b=e.target.closest('button');if(!b)return;rMeal=b.dataset.m;[...$('nml').children].forEach(c=>{c.classList.toggle('on',c===b);c.setAttribute('aria-pressed',c===b)});up()};up()}
  $('nok').onclick=()=>{const n=$('nn').value.trim(),v=['n_k','n_p','n_c','n_f'].map(num),b=num('n_b')||0,err=m=>{$('nm').innerHTML=`<div class="msg">${m}</div>`};
    if(!n)return err('Scrivi il nome.');if(v.some(x=>x===null||x<0))return err('Compila calorie, proteine, carboidrati e grassi.');
    if(v[1]+v[2]+v[3]>101||v[0]>902)return err('Valori impossibili per 100 g: ricontrolla l\'etichetta.');
    const e=4*v[1]+4*v[2]+9*v[3]+2*b;if(!forced&&Math.abs(e-v[0])>Math.max(25,v[0]*.2)){forced=true;return err(`I macronutrienti danno circa ${n0(e)} kcal, non ${n0(v[0])}. Ricontrolla, oppure salva di nuovo se l'etichetta dice proprio così.`)}
    const g=qty();if(g>5000)return err('Sono più di 5 kg: controlla il peso.');cb(addFood(n,[...v,b],o.code),g)}}
function addFood(n,v,code){const id='m'+(code||uid());S.foods=S.foods.filter(f=>f.id!==id);const f={id,n,g:'mio',r:v.map(x=>Math.round(x*10)/10)};S.foods.unshift(f);save();reindex();return f}
/* ---------- foto dell'etichetta: lettura sul telefono, la foto non viene inviata ---------- */
let rdW=null,rdT=0;
const reader=()=>{clearTimeout(rdT);if(!rdW){rdW=new Worker('ocr/lettore.js');rdW.postMessage({})}return rdW};
/* il lettore occupa memoria: si chiude dopo qualche minuto senza foto */
const rest=()=>{clearTimeout(rdT);rdT=setTimeout(()=>{if(rdW){rdW.terminate();rdW=null}},18e4)};
async function readLabel(file,prog){
  const url=URL.createObjectURL(file),im=new Image();im.src=url;await im.decode();
  const z=Math.min(1,2600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*z);c.height=Math.round(im.naturalHeight*z);
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);const d=x.getImageData(0,0,c.width,c.height),w=c.width,h=c.height;c.width=c.height=0;
  const W=reader();try{const r=await new Promise((ok,no)=>{W.onerror=e=>no(new Error(e.message));W.onmessage=e=>{const m=e.data;if(m.r)ok(m.r);else if(m.err)no(new Error(m.err));else if(m.p)prog(m.p)};W.postMessage({w,h,data:d.data},[d.data.buffer])});
    const k=document.createElement('canvas');k.width=r.img.w;k.height=r.img.h;k.getContext('2d').putImageData(new ImageData(r.img.data,r.img.w,r.img.h),0,0);const img=k.toDataURL('image/jpeg',.85);k.width=k.height=0;rest();
    return{...(r.o||{k:null,p:null,c:null,f:null,b:null,ok:false,n:0}),img}}
  catch(e){W.terminate();rdW=null;throw e}}
/* fotocamera dentro l'app, solo Android: con quella del telefono Chrome va in secondo piano e Android può chiuderlo («primanjkuje pomnilnika»), perdendo la foto */
const CAM=()=>/Android/i.test(navigator.userAgent)&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
function openCam(got,back,phone,gallery){
  sheet('Fotografa l\'etichetta','<div class="cmr"><video id="cmV" autoplay playsinline muted></video></div><p class="mu" id="cmT">Riempi il riquadro con la tabella dei valori, senza riflessi.</p><div class="chips"><button id="cmL" hidden>Luce</button><button id="cmG">Scegli dalla galleria</button></div>','<button class="go" id="cmS" disabled>Scatta</button><button class="go alt" id="bk">Annulla</button>');
  let st=null,end=false,lit=false;const V=$('cmV'),B=$('cmS'),stop=()=>{end=true;if(st)st.getTracks().forEach(t=>t.stop());st=null;V.srcObject=null};onClose=stop;
  $('bk').onclick=()=>{stop();back()};$('cmG').onclick=gallery;
  const fail=m=>{if(end)return;V.parentNode.hidden=true;$('cmT').textContent=m;B.textContent='Usa la fotocamera del telefono';B.disabled=false;B.onclick=phone};
  navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1440},resizeMode:{ideal:'none'}}}).then(async s=>{
    if(end){s.getTracks().forEach(t=>t.stop());return}st=s;V.srcObject=s;const T=s.getVideoTracks()[0],q=T.getCapabilities?T.getCapabilities():{};
    if(q.focusMode&&q.focusMode.includes('continuous'))T.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
    if(q.torch){$('cmL').hidden=false;$('cmL').onclick=()=>{lit=!lit;T.applyConstraints({advanced:[{torch:lit}]}).then(()=>$('cmL').classList.toggle('on',lit)).catch(()=>{lit=!lit})}}
    await V.play().catch(()=>{});const on=()=>{if(!end&&V.videoWidth)B.disabled=false};V.onloadeddata=on;if(V.readyState>1)on();
    B.onclick=()=>{if(!V.videoWidth)return;B.disabled=true;const c=document.createElement('canvas');c.width=V.videoWidth;c.height=V.videoHeight;c.getContext('2d').drawImage(V,0,0);
      c.toBlob(b=>{c.width=c.height=0;if(end)return;stop();if(b)got(b);else back()},'image/jpeg',.95)}
  }).catch(e=>fail(e&&e.name==='NotAllowedError'?'L\'app non ha il permesso di usare la fotocamera. Consentila nelle impostazioni del sito in Chrome, oppure usa quella del telefono.':'Non riesco ad aprire la fotocamera nell\'app.'))}
/* apre subito la fotocamera; con gal=true si sceglie una foto già fatta */
function openPhoto(o,cb,back,gal,ext){
  /* Android chiude il browser se occupa troppa memoria mentre la fotocamera è aperta («memoria insufficiente»): il lettore si spegne prima e si riaccende a foto fatta */
  clearTimeout(rdT);if(rdW){rdW.terminate();rdW=null}
  const id=gal?'phG':'phI';let i=$(id);if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';if(!gal)i.setAttribute('capture','environment');i.id=id;i.hidden=true;document.body.append(i)}
  const got=async f=>{
    sheet('Leggo l\'etichetta','<div class="pg"><i id="pgI"></i></div><p id="pgT">Leggo i valori. La prima volta ci vuole un po\' di più.</p><p class="mu">La foto resta sul telefono.</p>','<button class="go alt" id="bk" style="margin:0">Annulla</button>');let off=false;$('bk').onclick=()=>{off=true;back()};const box=$('pgI');
    let v;try{v=await readLabel(f,p=>{if(box.isConnected)box.style.width=Math.round(p*100)+'%'})}catch(e){if(!off&&box.isConnected)openNew({...o,note:'Non sono riuscito a leggere la foto. Riprova, oppure scrivi tu i valori.'},cb,back);return}
    if(off||!box.isConnected)return;const mm=[['k','calorie'],['p','proteine'],['c','carboidrati'],['f','grassi']].filter(([k])=>v[k]===null).map(x=>x[1]);
    let t=!v.n?'Non ho trovato la tabella dei valori nutrizionali. Riempi lo schermo con la tabella, senza riflessi, e riprova.':mm.length?`Non ho letto: ${mm.join(', ')}. Completa guardando la foto.`:v.ok?'Valori letti e il conto torna. Dai un\'occhiata alla foto prima di salvare.':'I valori letti non tornano tra loro: correggili guardando la foto.';
    if(v.n&&!v.per100)t+=' Non ho visto la scritta «per 100 g»: controlla che non siano i valori per porzione.';
    openNew({...o,k:v.k,p:v.p,c:v.c,f:v.f,b:v.b,img:v.img,note:t,good:v.ok&&v.per100},cb,back)};
  i.value='';i.onchange=()=>{if(i.files[0])got(i.files[0])};
  if(!gal&&!ext&&CAM())openCam(got,back,()=>openPhoto(o,cb,back,false,true),()=>openPhoto(o,cb,back,true));else i.click()}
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
  sheet('Prodotti confezionati',`<input class="inp" id="oq" type="search" enterkeyhint="search" placeholder="Nome e marca" value="${esc(q||'')}"><div class="chips"><button id="oGo" class="on">Cerca</button></div><div id="oR"></div><p class="mu">Dati di Open Food Facts, inseriti dagli utenti: confrontali con l'etichetta.</p>`,'<button class="go alt" id="bk" style="margin:0">Torna indietro</button>');
  $('bk').onclick=back;const R=$('oR'),again=()=>openOff($('oq')?$('oq').value:q,cb,back);
  const list=l=>{R.innerHTML=offRows(l);R.onclick=e=>{const b=e.target.closest('[data-o]');if(b)cb(addOff(l[b.dataset.o]))}};
  const miss=(m,o)=>{R.innerHTML=`<p>${m}</p><button class="go alt" id="oP">Fotografa l'etichetta</button><button class="lk" id="oN" style="display:block;margin:10px auto 0">Scrivi i valori</button>`;$('oN').onclick=()=>openNew(o||{n:''},cb,again);$('oP').onclick=()=>openPhoto({n:(o&&o.n)||''},cb,again)};
  const run=async()=>{const t=$('oq').value.trim();if(!t)return;R.onclick=null;R.innerHTML='<p>Cerco…</p>';
    try{const l=await offSearch(t);if(!R.isConnected)return;l.length?list(l):miss('Nessun prodotto con valori completi.',{n:t})}
    catch(e){if(R.isConnected)miss(navigator.onLine?'Open Food Facts non risponde. Riprova tra poco.':'Serve internet per cercare i prodotti.',{n:t})}};
  $('oGo').onclick=run;$('oq').onkeydown=e=>{if(e.key==='Enter'){e.target.blur();run()}};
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
$('txB').onclick=()=>{lMeal=nowMeal();openText('')};$('srB').onclick=()=>openSearch();$('foB').onclick=()=>{rMeal=nowMeal();items=[];openPhoto({n:''},pickNew,hide)};

/* ---------- settimana ---------- */
$('wkB').onclick=()=>{items=[];const D=[...Array(7)].map((_,i)=>addD(day,i-6)),T=D.map(d=>sum(ofDay(d))),Me=media(day),L=Me.n?[Me.v]:[],g=S.goal&&S.goal.k,mx=Math.max(g||0,...T.map(t=>t[0]),1)*1.05,H=160;
  const av=i=>L.length?L.reduce((a,t)=>a+t[i],0)/L.length:0;
  sheet('Ultimi 7 giorni',`<div class="wk">${g?`<hr style="bottom:${24+g/mx*(H-22)}px">`:''}${D.map((d,i)=>`<button data-d="${d}" class="${d===day?'now':''}" aria-label="${dayName(d)}, ${n0(T[i][0])} kcal">${T[i][0]?n0(T[i][0]):''}<i style="height:${T[i][0]/mx*(H-22)}px"></i>${dt(d).toLocaleDateString('it-IT',{weekday:'short'})}</button>`).join('')}</div>${g?`<p class="mu">La linea tratteggiata è il tuo obiettivo, ${n0(g)} kcal.</p>`:''}<h3>Media al giorno</h3><div class="av">${[['kcal',0],['g proteine',1],['g carboidrati',2],['g grassi',3]].map(([n,i])=>`<div><b>${n0(av(i))}</b><span>${n}</span></div>`).join('')}</div><p class="mu">${Me.n?`Calcolata su ${Me.n===1?'1 giorno':Me.n+' giorni'} con almeno un pasto segnato. Oggi non conta finché non è finito.`:'La media compare da domani, quando hai almeno un giorno completo.'}</p>`);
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
  ${ON.personaggi?`<p class="mu" style="margin-top:14px">Il personaggio che corre verso l'obiettivo, sotto il contatore</p><div class="chips" id="pis">${[['0','Nascosto'],['1','Visibile']].map(([a,b])=>`<button data-p="${a}" class="${a===(flag('pista')==='0'?'0':'1')?'on':''}">${b}</button>`).join('')}</div>${mscHTML()}`:''}
  <h3>I tuoi dati</h3><p class="mu">Il diario resta solo su questo telefono. Salva una copia ogni tanto: se cancelli i dati del browser si perde.</p><div class="chips"><button id="ex">Salva una copia</button><button id="im">Ripristina una copia</button></div><input type="file" id="fi" accept=".json,application/json" hidden>
  <h3>Da dove vengono i valori</h3><p class="mu">Banca dati svizzera dei valori nutritivi (USAV) e, dove manca, USDA SR Legacy tramite TempoLife (tempolife.app, CC BY 4.0). Prodotti confezionati: Open Food Facts (ODbL). Prodotti di marca (Fage, Prozis, Rio Mare, Optimum Nutrition): etichette pubblicate online. Pesi di cucchiai, uova e porzioni: LARN. Fabbisogno: formula di Mifflin-St Jeor per il livello di attività. È una stima, non sostituisce un nutrizionista.</p>`,'<button class="go" id="gs">Salva obiettivo</button>');
  mscOn();if($('pis'))$('pis').onclick=e=>{const b=e.target.closest('button');if(!b)return;flag('pista',b.dataset.p==='0'?'0':null);[...$('pis').children].forEach(c=>c.classList.toggle('on',c===b));render()};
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
  $('im').onclick=()=>$('fi').click();$('fi').onchange=async e=>{try{const o=JSON.parse(await e.target.files[0].text());const okE=x=>x&&typeof x.d==='string'&&MN[x.m]&&x.g>0&&Array.isArray(x.v)&&x.v.length===5&&x.v.every(Number.isFinite);if(!Array.isArray(o.entries)||!o.entries.every(okE)||!Array.isArray(o.foods))throw 0;if(!confirm(`La copia contiene ${o.entries.length} voci e sostituisce il diario attuale. Continuo?`))return;S={entries:o.entries,foods:o.foods,goal:o.goal||null,prof:o.prof||null,memo:o.memo||{},pieces:o.pieces||{},prod:Array.isArray(o.prod)?o.prod.filter(p=>p&&typeof p.f==='string'&&p.g>0):[],meals:Array.isArray(o.meals)?o.meals.filter(p=>p&&p.id&&p.n&&MN[p.m]&&Array.isArray(p.items)&&p.items.every(e=>e&&e.g>0&&Array.isArray(e.v)&&e.v.length===5&&e.v.every(Number.isFinite))):[]};save();reindex();close();render();toast('Copia ripristinata')}catch(x){toast('Questo file non è una copia di Pasti')}};
}
function theme(){let t='auto';try{t=localStorage.getItem('pasti_tema')||'auto'}catch(e){}document.documentElement.dataset.theme=(t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches))?'dark':'light'}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
let seenDay=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==seenDay){if(day===seenDay)day=today();seenDay=today();render()}});
render();
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
