// Mão ao vivo: guarda o app e os modelos (MediaPipe, Three.js, mão 3D) para abrir rápido e sem internet depois do 1º uso.
const CACHE='mao-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icones/mao-192.png','./icones/mao-512.png','./modelos/generic-hand/left.glb','./modelos/generic-hand/right.glb'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.startsWith('/api/'))return; // servidor do PC: nunca guardar
  // a página: tenta a rede primeiro (para pegar atualizações), cai no cache se estiver sem internet
  if(r.mode==='navigate'||u.pathname.endsWith('/index.html')){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
  // bibliotecas e modelos: cache primeiro
  if(u.origin===location.origin||/cdn\.jsdelivr\.net|storage\.googleapis\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))}
});
