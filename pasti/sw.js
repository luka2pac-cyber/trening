/* i modelli della lettura foto sono grandi e non cambiano: cache a parte, scaricati una volta sola. Se cambiano, aumenta R */
const R='lettore-1',C='pasti-v16',F=['./','./index.html','./app.js','./extra.js','./parse.js','./foods.js','./etichetta.js','./serif.woff2','./manrope.woff2','./manifest.json','./pesca-180.png','./pesca-192.png','./pesca-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('pasti-')&&x!==C)||(x.startsWith('lettore-')&&x!==R)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  if(/\/ocr\/.*\.(onnx|wasm)$/.test(e.request.url)){e.respondWith(caches.open(R).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}))));
});
