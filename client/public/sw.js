const key='kanbanlite-v2'
const assets=['/KanbanLite.html','/icon192.png','/icon512.png','/manifest.webmanifest']
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return
 if(r.mode==='navigate'&&['/','/kanban'].includes(u.pathname)){
  event.respondWith(fetch(r).catch(async()=>new Response((await caches.match('/KanbanLite.html')).body,{headers:{'Content-Type':'text/html;charset=utf-8'}})))
 }else if(assets.includes(u.pathname)){
  event.respondWith(fetch(r).then(async res=>{
   if(res.ok)await (await caches.open(key)).put(r,res.clone())
   return res
  }).catch(()=>caches.match(r)))
 }
})
