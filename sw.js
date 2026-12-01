// Funciona sin internet: guarda el juego en el teléfono
const CACHE='bolivia-manager-v3';
const FILES=['./','./index.html','./manifest.webmanifest','./css/style.css','./js/data.js','./js/engine.js','./js/match.js','./js/gfx.js','./js/extras.js','./js/ui.js','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
// primero la red (para recibir actualizaciones), si no hay internet usa lo guardado
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,cp)); return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
