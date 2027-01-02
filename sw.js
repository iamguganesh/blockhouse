const version="4a13c26f4c4db7d3", files=["assets/apartments-Dd1DN83S.webp","assets/bank-gYIxj5DF.webp","assets/bench-DxaKrK9B.webp","assets/cinema-D3TkBjAT.webp","assets/clinic-cACD2SX2.webp","assets/comedy-CxSQuXH6.webp","assets/company-C-1IjLGi.webp","assets/factory-4tT47cHq.webp","assets/firehouse-BbRmVjuo.webp","assets/flat-BEUM9JwZ.webp","assets/gate-gnRqZ8rr.webp","assets/graveyard-R5Pgq64Y.webp","assets/index-DEy4qoZr.css","assets/index-XWbQzzRs.js","assets/landfill-hVsvRoTB.webp","assets/main-CaeiggSY.js","assets/park-DfkqpIGl.webp","assets/parking-D4fJyuuJ.webp","assets/pump-krpcSv0I.webp","assets/recycling-BmNIwaPB.webp","assets/school-1XzQiIHy.webp","assets/security-CZbpFv6Y.webp","assets/shelter-B8h48A-G.webp","assets/solar-COvWddse.webp","assets/store-CXfSCdJn.webp","assets/theatre-B43vH3zw.webp","house-180.png","house-192.png","house-512.png","index.html","manifest.webmanifest"];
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
