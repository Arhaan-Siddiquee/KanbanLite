import test from 'node:test'
import assert from 'node:assert/strict'
import {board,card,put,valid} from './src/app/model.mjs'
test('local data can round-trip',()=>{
 const b=board('Launch',true)
 assert.ok(valid(JSON.parse(JSON.stringify([b]))))
 assert.equal(valid([{...b,columns:null}]),false)
 assert.equal(valid([b,b]),false)
})
test('moving, reordering and deleting preserve other cards',()=>{
 const b=board('Launch',true)
 const [a,c]=b.columns
 const [k,j]=a.cards
 put(b,j,a.id,k.id)
 assert.deepEqual(a.cards,[j,k])
 put(b,j,c.id)
 assert.deepEqual(a.cards,[k])
 assert.equal(c.cards.at(-1),j)
 put(b,j,null)
 assert.ok(valid([b]))
 assert.equal(c.cards.length,2)
})
test('reject duplicated cards or malformed dates',()=>{
 const b=board(),k=card('test')
 b.columns[0].cards.push(k)
 b.columns[1].cards.push(k)
 assert.ok(!valid([b]))
 b.columns[0].cards.pop()
 k.dueDate='bad'
 assert.ok(!valid([b]))
})
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

test('offline navigation serves cached HTML inline and excludes API',async()=>{
 const events={}
 const cache=new Map()
 const origin='https://kanban-lite.vercel.app'
 const self={addEventListener:(name,fn)=>events[name]=fn,skipWaiting:()=>{},clients:{claim:()=>{}}}
 const caches={open:async()=>({addAll:async paths=>paths.forEach(path=>cache.set(path,new Response('portable '+path,{headers:{'Content-Disposition':'attachment'}})))}),match:async path=>cache.get(path)}
 runInNewContext(readFileSync('public/sw.js','utf8'),{self,caches,URL,Response,location:{origin},fetch:async()=>{throw Error('offline')}})
 await new Promise(resolve=>events.install({waitUntil:resolve}))
 let result
 const request={url:origin+'/kanban',method:'GET',mode:'navigate'}
 events.fetch({request,respondWith:r=>{result=r}})
 const response=await result
 assert.equal(response.headers.get('Content-Disposition'),null)
 assert.match(response.headers.get('Content-Type'),/text\/html/)
 assert.equal(await response.text(),'portable /KanbanLite.html')
 events.fetch({request:{...request,url:origin+'/api/workspace'},respondWith:()=>assert.fail()})
})

import {guestProgress} from './src/app/model.mjs'
test('guest reminder follows saved edits, waits offline and respects dismissal',()=>{
 let state
 for(let n=1;n<=25;n++){
  const {progress,prompt}=guestProgress(state)
  assert.equal(prompt,n===5||n===25)
  state=JSON.parse(JSON.stringify(progress))
 }
 const offline=guestProgress({edits:4},false)
 assert.equal(offline.prompt,false)
 const resumed=guestProgress(offline.progress,true,false)
 assert.equal(resumed.prompt,true)
 assert.equal(resumed.progress.edits,5)
 assert.equal(guestProgress(resumed.progress,true,false).prompt,false)
})
