// Offline cache: the whole game is a handful of files, so cache them all on install.
const CACHE='brethren-v19';
const FILES=['./','index.html','manifest.webmanifest','fonts/fonts.css',
  'fonts/IMFellEnglishSC-400.woff2','fonts/PirataOne-400.woff2','fonts/Rajdhani-500.woff2','fonts/Rajdhani-600.woff2','fonts/Rajdhani-700.woff2','fonts/ShareTechMono-400.woff2','fonts/UnifrakturMaguntia-400.woff2',
  'vendor/three.min.js','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first for the page (so updates arrive when online), cache first for everything else.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&new URL(r.url).origin===location.origin){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
