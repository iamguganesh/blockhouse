// Only cache our own build files. Never intercept account or city data.
const scope=self.registration.scope;
const prefix="blockhouse-app:"+scope+":";
const cacheName=prefix+version;
const urls=new Set(files.map(file=>new URL(file,scope).href));
const entry=new URL("index.html",scope).href;
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cache.addAll([...urls].map(url=>new Request(url,{cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name.startsWith(prefix) && name!==cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET") return;
  const url=new URL(event.request.url);
  url.search="";
  url.hash="";
  const home=event.request.mode==="navigate" && (url.href===scope || url.href===entry);
  if(!home && !urls.has(url.href)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    if(home){
      // Always prefer a fresh release when connected, with a bounded wait.
      try{
        const response=await fetch(event.request,{signal:AbortSignal.timeout(4500)});
        if(response.ok) return response;
      }catch{}
    }
    return await cache.match(home?entry:url.href) || fetch(event.request);
  })());
});
