const key='kanbanlite-v5'
const assets=['/clouds.webp','/KanbanLite.html','/icon192.png','/icon512.png','/manifest.webmanifest']
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(k=>/^kanbanlite-v\d+$/.test(k)&&k!==key).map(k=>caches.delete(k))))])))
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return
 if(r.mode==='navigate'&&['/','/kanban'].includes(u.pathname)){
  event.respondWith(fetch(r).catch(async()=>new Response((await caches.match('/KanbanLite.html',{cacheName:key})).body,{headers:{'Content-Type':'text/html;charset=utf-8'}})))
 }else if(assets.includes(u.pathname)){
  event.respondWith(fetch(r).then(async res=>{
   if(res.ok)await (await caches.open(key)).put(r,res.clone())
   return res
  }).catch(()=>caches.match(r)))
 }
})
