// Change VERSION every time you upload a new build of the game
const VERSION='bhd-v2';
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const FILES=['./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png',THREE_URL].map(u=>new URL(u,self.location).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // Download everything first; write the cache only if all of it arrived
  const got=await Promise.all(FILES.map(async u=>{const r=await fetch(u,{cache:'reload',mode:'cors'});if(!r.ok)throw new Error(u+' '+r.status);return[u,r]}));
  const c=await caches.open(VERSION);await Promise.all(got.map(([u,r])=>c.put(u,r)));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('bhd-')&&k!==VERSION)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);u.search='';u.hash='';
  if(u.href===new URL('./',self.location).href)u.pathname+='index.html';
  if(!FILES.includes(u.href))return;
  e.respondWith((async()=>(await(await caches.open(VERSION)).match(u.href,{ignoreVary:true}))||fetch(e.request))());
});
