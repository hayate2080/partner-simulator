const CACHE='futari-shell-6.3.1-sg1', ROOT=new URL('./',self.location.href).href, FILES=['./avatar.js?v=6.3.1','./','./index.html','./manifest.webmanifest','./icon.svg','./life.css?v=6.3.1','./life-engine.js?v=6.3.1','./life-ui.js?v=6.3.1','./portraits.js?v=6.3.1'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('futari-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(ROOT))return;
 if(e.request.mode==='navigate'&&(u.pathname===new URL(ROOT).pathname||u.pathname===new URL('index.html',ROOT).pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok){await c.put(ROOT,r.clone());return r}return await c.match(ROOT)||r}catch{return await c.match(ROOT)||await c.match(new URL('index.html',ROOT).href)||new Response('Offline',{status:503})}})());return}
 // Keep optional legacy recordings out of the main game's install path.
 const view=u.href.startsWith(new URL("views/",ROOT).href)&&u.search==="?v=6.3.1"&&u.pathname.endsWith(".webp");
 const legacy=u.pathname===new URL('legacy.html',ROOT).pathname;
 const clip=u.href.startsWith(new URL('audio/',ROOT).href)&&u.search==='?v=sg1'&&u.pathname.endsWith('.mp3');
 if((legacy||clip||view)&&!e.request.headers.has('Range')){
  e.respondWith((async()=>{
   const c=await caches.open(CACHE),cached=await c.match(e.request);
   if((clip||view)&&cached)return cached;
   try{
    const r=await fetch(e.request,legacy?{cache:'no-cache'}:{});
    if(r.status===200&&(!clip||!r.headers.get('Content-Type')?.includes('text/html')))await c.put(e.request,r.clone()).catch(()=>{});
    return r
   }catch(err){if(cached)return cached;throw err}
  })());return
 }
 if(FILES.some(f=>u.href===new URL(f,ROOT).href)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))}
});
