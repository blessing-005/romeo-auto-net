const CACHE='romeo-marketplace-v9';
const DATA_CACHE='romeo-live-data-v2';
const SHELL=[
  './','./index.html','./inventory.html','./vehicle.html','./favourites.html','./finance.html','./trade-in.html','./contact.html','./about.html','./auctions.html','./account.html','./compare.html','./news.html','./article.html','./faq.html',
  './assets/css/styles.css','./assets/js/site.js','./assets/js/pwa.js','./assets/data/inventory-fallback.json','./assets/brand/hero-romeo.webp','./assets/brand/logo-primary.svg','./assets/brand/logo-light.svg','./favicon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png'
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>![CACHE,DATA_CACHE].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.hostname.endsWith('supabase.co')){
    if(u.pathname.includes('/storage/v1/object/public/vehicle-images/live/')){
      const rel=u.pathname.split('/storage/v1/object/public/vehicle-images/live/')[1];
      const local=`./assets/inventory/${rel}`;
      e.respondWith(fetch(e.request).catch(()=>caches.match(local).then(r=>r||fetch(local))));
      return;
    }
    // Network-first live data; keep the most recently successful response for app/offline use.
    e.respondWith(caches.open(DATA_CACHE).then(async cache=>{
      try{const r=await fetch(e.request);if(r&&r.ok)cache.put(e.request,r.clone());return r}
      catch{const cached=await cache.match(e.request);return cached||new Response('[]',{headers:{'Content-Type':'application/json'}})}
    }));
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(r=>r||((e.request.mode==='navigate')?caches.match('./index.html'):undefined))));
});
