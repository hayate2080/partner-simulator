const CACHE='futari-shell-6.2.0', ROOT=new URL('./',self.location.href).href, FILES=['./avatar.js?v=6.2.0','./','./index.html','./manifest.webmanifest','./icon.svg','./life.css?v=6.2.0','./life-engine.js?v=6.2.0','./life-ui.js?v=6.2.0','./portraits.js?v=6.2.0'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('futari-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(ROOT))return;
 if(e.request.mode==='navigate'&&(u.pathname===new URL(ROOT).pathname||u.pathname===new URL('index.html',ROOT).pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){await c.put(ROOT,r.clone());return r}return await c.match(ROOT)||r}catch{return await c.match(ROOT)||await c.match(new URL('index.html',ROOT).href)||new Response('Offline',{status:503})}})());return}
 if(FILES.some(f=>u.href===new URL(f,ROOT).href)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))}
});
