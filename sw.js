const prefix='naga-fitness-v5-'
const version=prefix+'197bb7d0be17c5f0'
const assets=['./','./open.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./app-197bb7d0be17c5f0.bin','./model-b0cbaf3e90dfa349.bin','./LICENSE.txt']
const url=s=>new URL(s,self.registration.scope).href
self.addEventListener('message',e=>{
 if(e.data==='naga-version')e.source?.postMessage({type:'naga-version',id:'197bb7d0be17c5f0'})
})
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(assets.map(s=>new Request(url(s),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const target=new URL(e.request.url)
 if(!target.href.startsWith(self.registration.scope))return
 const path=target.href.split('?')[0]
 const key=path===url('index.html')?url('./'):path
 if(!assets.some(a=>url(a)===key))return
 e.respondWith((async()=>{
  const cache=await caches.open(version)
  return (await cache.match(key))||fetch(e.request)
 })())
})
