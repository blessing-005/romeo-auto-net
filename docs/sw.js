const CACHE='romeo-shell-v3';
const SHELL=[
  './','./index.html','./inventory.html','./vehicle.html','./favourites.html','./finance.html','./trade-in.html','./contact.html','./about.html','./admin.html',
  './assets/css/styles.css','./assets/js/site.js','./assets/js/pwa.js','./assets/data/inventory-fallback.json','./assets/brand/logo-primary.svg','./icon-192.png','./icon-512.png'
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.hostname.endsWith('supabase.co')){
    // Current inventory has a packaged local mirror for resilient review/offline rendering.
    if(u.pathname.includes('/storage/v1/object/public/vehicle-images/live/')){
      const rel=u.pathname.split('/storage/v1/object/public/vehicle-images/live/')[1];
      const local=`./assets/inventory/${rel}`;
      e.respondWith(fetch(e.request).catch(()=>caches.match(local).then(r=>r||fetch(local))));
      return;
    }
    e.respondWith(fetch(e.request).catch(()=>new Response('[]',{headers:{'Content-Type':'application/json'}})));
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
