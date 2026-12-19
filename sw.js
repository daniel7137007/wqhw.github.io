// Offline support for weiqi-practice.html.
// Network first (so new uploads show up straight away), saved copy when offline.
const CACHE='weiqi-offline-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return; // leave Firebase etc. alone
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const net=fetch(req,{cache:'no-cache'});
      const res=await Promise.race([net,new Promise((_,rej)=>setTimeout(()=>rej('slow'),5000))]);
      if(res&&res.ok)cache.put(req,res.clone());
      return res;
    }catch(err){
      const hit=await cache.match(req,{ignoreSearch:true});
      if(hit)return hit;
      return fetch(req);
    }
  })());
});
