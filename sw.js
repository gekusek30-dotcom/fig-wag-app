const C="fig-wag-v15";
const ASSETS=["./","./index.html","./styles.css","./app.js","./manifest.webmanifest","./icons/fig-wag.svg","./data/vault.json","./data/uneven-bars.json","./data/uneven-bars-casts.json","./data/uneven-bars-giant-stalder.json","./data/uneven-bars-pike-circles.json",
  "./data/uneven-bars-dismounts.json","./data/balance-beam-mounts.json","./data/balance-beam-leaps-jumps-hops.json","./data/balance-beam-turns.json","./data/balance-beam-holds-nonflight.json","./data/balance-beam-acrobatic-flight.json","./data/balance-beam-dismounts.json","./data/floor-leaps-jumps-hops.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method==="GET")e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(response=>{if(response.ok&&new URL(e.request.url).origin===location.origin){const copy=response.clone();caches.open(C).then(c=>c.put(e.request,copy))}return response})))});
