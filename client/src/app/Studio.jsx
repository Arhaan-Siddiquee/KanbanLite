'use client'
import React,{useEffect,useRef,useState} from 'react'
import {Plus,ArrowUpRight,ArrowRight,Cloud,CloudOff,CalendarDays,Columns3,List,Search,Archive,Settings2,Check,ChevronDown,X,Copy,Trash2,Download,Upload,Sun,Moon,Undo2,MoreHorizontal,ArrowLeft,CheckCheck,ListChecks,Focus,SquarePen,MonitorDown,Layers} from 'lucide-react'
import Scene, {atmospheres, savedAtmosphere} from './Scene'
import {board,card,day,id,put,valid,guestProgress} from './model.mjs'

const windowsInstaller='https://github.com/Arhaan-Siddiquee/KanbanLite/releases/latest/download/KanbanLite-Setup-x64.exe'
const desktopOrigin='https://desktop.kanbanlite.invalid'
const url='https://kanban-lite.vercel.app'
const localKey=email=>'kl2:'+(email||'guest')
const read=key=>JSON.parse(localStorage.getItem(key)||'null')
const save=(key,data)=>localStorage.setItem(key,JSON.stringify(data))
const dateLabel=date=>date===day()?'Today':new Date(date+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})
function Icon({label,children,...props}){
 return <button type="button" title={label} aria-label={label} className="icon" {...props}>{children}</button>
}
function Modal({title,close,children}){
 const ref=useRef()
 useEffect(()=>{ref.current.showModal()},[])
 return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><article><header><h2>{title}</h2><Icon label="Close" onClick={close}><X/></Icon></header>{children}</article></dialog>
}
function Brand({click}){
 return <button className="brand" onClick={click}><span className="mark"><i/><i/><i/></span>KanbanLite</button>
}
function Editor({data,b,close,commit,edit}){
 const [k,set]=useState(data.k),[to,move]=useState(data.to)
 const [step,type]=useState('')
 const update=p=>set({...k,...p})
 const add=()=>{if(step.trim()){update({tasks:[...k.tasks,{text:step.trim(),id:id(),completed:false}]});type('')}}
 return <Modal title={data.new?'New card':'Card details'} close={close}>
 <form onSubmit={e=>{
  e.preventDefault()
  if(k.title.trim())commit(a=>put(a,{...k,title:k.title.trim(),tasks:step.trim()?[...k.tasks,{text:step.trim(),completed:false,id:id()}]:k.tasks},to,to===data.to?data.next:null))
 }}>
 <label>Title<input required autoFocus value={k.title} placeholder="What needs doing?" onChange={e=>update({title:e.target.value})}/></label>
 <textarea aria-label="Description" placeholder="Notes, links, ideas…" value={k.description} onChange={e=>update({description:e.target.value})}/>
 <div className="row"><label>Column<select value={to} onChange={e=>move(e.target.value)}>{b.columns.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
 <label>Priority<select value={k.priority} onChange={e=>update({priority:e.target.value})}>{['high','medium','low'].map(p=><option key={p}>{p}</option>)}</select></label></div>
 <div className="row"><label>Due date<input type="date" value={k.dueDate} onChange={e=>update({dueDate:e.target.value})}/></label>
 <label>Labels, comma separated<input defaultValue={k.labels.map(l=>l.text).join(', ')} placeholder="Design, work" onChange={e=>update({labels:e.target.value.split(',').map(s=>s.trim()).filter(Boolean).map(text=>({id:id(),text}))})}/></label></div>
 {k.tasks.map(t=><div className="row step" key={t.id}><label><input type="checkbox" checked={t.completed} onChange={()=>update({tasks:k.tasks.map(i=>i===t?{...i,completed:!i.completed}:i)})}/>{t.text}</label><Icon label="Remove step" onClick={()=>update({tasks:k.tasks.filter(i=>i!==t)})}><X/></Icon></div>)}
 <div className="row"><input placeholder="Add checklist item" value={step} onChange={e=>type(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add()}}}/><Icon label="Add step" onClick={add}><Plus/></Icon></div>
 <footer>{!data.new&&<><Icon label="Duplicate card" onClick={()=>edit({...data,k:{...k,id:id(),title:k.title+' copy'},new:true})}><Copy/></Icon>
 <Icon label={k.archived?'Restore':'Archive'} onClick={()=>commit(a=>put(a,{...k,archived:!k.archived},to))}><Archive/></Icon>
 <Icon label="Delete card" onClick={()=>{if(confirm('Delete this card?'))commit(a=>put(a,k,null))}}><Trash2/></Icon></>}
 <button className="cream">{data.new?'Add card':'Save changes'}<Check/></button></footer>
 </form></Modal>
}

export default function Studio({landing=false,portable=false}){
 const desktop=typeof window!=='undefined'&&window.location.origin===desktopOrigin
 const [home,showHome]=useState(landing),[ws,setWs]=useState(null),[account,setAccount]=useState(null)
 const [active,select]=useState(''),[modal,open]=useState(null),[view,switchView]=useState('Board')
 const [filter,filterBy]=useState('All'),[query,search]=useState(''),[tone,setTone]=useState('Moonlight')
 const [toast,tell]=useState(''),[history,undo]=useState([]),[busy,wait]=useState(false),[online,connect]=useState(true)
 const [installer,install]=useState(null),[offline,ready]=useState(portable),[drag,grab]=useState(null)
 const [error,warn]=useState(''),[focus,expand]=useState(false)
 const timer=useRef(),root=useRef()
 function note(s){tell(s);clearTimeout(timer.current);timer.current=setTimeout(()=>tell(''),4300)}
 function close(){open(null);warn('')}
 function load(user){
  const email=user?.email
  const saved=read(localKey(email))
  let old
  if(!email&&!saved){try{old=read('kanbanBoards')}catch{note('Unable to read old boards. Original storage preserved.')}}
  const migrated=valid(old)&&old.length
  const boards=migrated?old:[board(email?'My board':'Studio launch',!email)]
  const data=saved||{boards,revision:0,dirty:!!migrated}
  if(!saved)save(localKey(email),data)
  setAccount(user);setWs(data);select(read('active:'+localKey(email))||'');undo([]);search('');filterBy('All');switchView('Board')
 }
 useEffect(()=>{
  try{load(read('kl-user'));setTone(savedAtmosphere(read('kl-tone')))}catch{warn('Local storage is unavailable or damaged. Check your browser storage permissions.')}
  const status=()=>connect(navigator.onLine)
  const offer=e=>{e.preventDefault();install(e)}
  status()
  window.addEventListener('online',status);window.addEventListener('offline',status);window.addEventListener('beforeinstallprompt',offer)
  if('serviceWorker' in navigator&&!desktop&&location.protocol!=='file:'){
   navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>ready(true)).catch(()=>ready(false))
  }
  const back=()=>showHome(location.pathname==='/')
  const changed=e=>{if(e.key==='kl-user'){close();load(read('kl-user'))}}
  window.addEventListener('storage',changed)
  window.addEventListener('popstate',back)
  return ()=>{window.removeEventListener('online',status);window.removeEventListener('offline',status);window.removeEventListener('beforeinstallprompt',offer);window.removeEventListener('popstate',back);window.removeEventListener('storage',changed)}
 },[])
 useEffect(()=>{
  const key=e=>{
   if(!ws||home||modal||e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey)return
   if(e.key==='/' ){e.preventDefault();document.querySelector('[type=search]')?.focus()}
   if(e.key==='n'&&b?.columns.length)newCard(b.columns[0])
   if(e.key==='Escape')expand(false)
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 })
 useEffect(()=>{
  if(!account && online && !modal && ws?.guest?.edits >= ws?.guest?.next){
   const {progress}=guestProgress(ws.guest,true,false)
   if(persist({...ws,guest:progress}))open({type:'reminder'})
  }
 },[account,online,modal,ws])
 if(!ws)return <div className="loading">{error||'KanbanLite'}</div>
 const {boards,dirty}=ws,b=boards.find(a=>a.id===active)||boards[0]
 const key=localKey(account?.email)
 function persist(data){
  try{
   const current=read(key)
   if(current&&JSON.stringify(current)!==JSON.stringify(ws)){
    note('Another tab changed these boards. Reload before editing.');return false
   }
   save(key,data);setWs(data);return true
  }catch{note('Storage full. Export a copy before leaving.');return false}
 }
 function change(data,record=true){
  if(busy){note('Sync in progress. Try again in a moment.');return}
  if(!valid(data)){note('Invalid board format');return}
  if(JSON.stringify(boards)===JSON.stringify(data)){close();return}
  const guest=!account&&record?guestProgress(ws.guest,online):null
  const updated={...ws,boards:data,dirty:true}
  if(guest)updated.guest=guest.progress
  if(persist(updated)){
   if(modal?.new){search('');filterBy('All')}
   if(record)undo([...history.slice(-14),boards])
   if(guest?.prompt)open({type:'reminder'})
   else close()
   return true
  }
 }
 function commit(fn){
  const next=structuredClone(boards)
  fn(next.find(a=>a.id===b.id),next);change(next)
 }
 function choose(i){select(i);save('active:'+key,i);close();search('');filterBy('All');switchView('Board')}
 function go(isHome){
  if(!desktop&&location.protocol!=='file:')window.history.pushState({},'',isHome?'/':'/kanban')
  showHome(isHome);close()
 }
 function newCard(c){open({type:'edit',k:card(),to:c.id,new:true})}
 async function request(body,user=account){
  const file=desktop||location.protocol==='file:'
  const res=await fetch((file?url:'')+'/api/workspace',{method:'POST',headers:{'Content-Type':'application/json',...(file&&user?{Authorization:'Bearer '+user.token}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)})
  const data=await res.json()
  if(data.error){if(res.status===401&&body.action!=='login')open({type:'login'});throw Error(data.error)}
  return data
 }
 function cloud(data){
  if(data.id!==account.id)throw Error('Account changed. Sign in again.')
  if(data.boards!==null&&!valid(data.boards))throw Error('Cannot read this workspace.')
  if(persist({boards:data.boards||ws.boards,revision:data.revision,dirty:false})){
   close();undo([]);note('Synced with cloud')
  }
 }
 async function run(fn){
  wait(true);warn('')
  try{await fn()}catch(e){warn(e.message);note(e.message)}finally{wait(false)}
 }
 function sync(revision=ws.revision,write=dirty||!ws.revision){
  if(!account){open({type:'login'});return}
  if(JSON.stringify(read(key))!==JSON.stringify(ws)){note('Another tab made changes. Reload before syncing.');return}
  run(async()=>{
   const data=await request(write?{action:'save',revision,boards,account:account.id}:{action:'load'})
   if(data.id&&data.id!==account.id)throw Error('Account changed. Sign in again.')
   if(write&&data.id)open({type:'conflict',data})
   else cloud(write?{...ws,id:account.id,revision:data.revision}:data)
  })
 }
 function auth(e){
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(e.target))
  run(async()=>{
   const data=await request({action:modal.type,...fields})
   const user={id:data.id,email:data.email,token:data.token}
   const userKey=localKey(data.email),saved=read(userKey)
   const guest=!account&&dirty&&boards.length>0
   let next=saved?.dirty?saved:{boards:data.boards||[board('My board')],revision:data.revision,dirty:!data.boards}
   if(guest&&confirm('Copy local boards into '+data.email+'? Your local originals will stay on this device.')){
    next={...next,boards:[...(data.boards||saved?next.boards:[]),...boards.map(v=>({...v,id:id()}))],dirty:true}
   }
   save(userKey,next);save('kl-user',user);load(user);go(false)
   note(next.dirty?'Signed in. Select Sync to upload changes.':'Signed in · Cloud boards loaded')
  })
 }
 function download(){
  const a=document.createElement('a')
  a.download='KanbanLite-'+day()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(boards)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 const cards=b?.columns.flatMap(c=>c.cards.map(k=>({...k,col:c})))||[]
 const live=cards.filter(k=>!k.archived),last=b?.columns.at(-1)
 const done=live.filter(k=>k.col===last).length
 const percent=Math.round(done*100/(live.length||1))
 const due=k=>k.dueDate&&k.dueDate<=day()&&k.col!==last
 const visible=cards.filter(k=>(filter==='Archive'?k.archived:!k.archived)&&(filter!=='High priority'||k.priority==='high')&&(filter!=='Completed'||k.col===last)&&(filter!=='Due'||due(k))&&[k.title,k.description,...k.labels.map(l=>l.text),...k.tasks.map(t=>t.text)].join(' ').toLowerCase().includes(query.toLowerCase()))
 function tile(k){
  const {col,...plain}=k
  const n=k.tasks.filter(t=>t.completed).length
  return <button key={k.id} className={'tile '+(drag?.id===k.id?'lift':'')} draggable onDragStart={e=>{e.dataTransfer.setData('text/plain',k.id);grab(plain)}} onDragEnd={()=>grab(null)}
   onDragOver={e=>{if(drag)e.preventDefault()}} onDrop={e=>{if(!drag)return;e.stopPropagation();e.preventDefault();commit(a=>put(a,drag,col.id,k.id));grab(null)}}
   onClick={()=>open({type:'edit',k:plain,to:col.id,next:col.cards[col.cards.findIndex(x=>x.id===k.id)+1]?.id})}>
   <span className="tags">{k.labels.map(l=><small key={l.id} style={{'--h':(l.text.charCodeAt(0)*29)%360}}>{l.text}</small>)}<span title={k.priority+' priority'} className={'level '+k.priority}><i/><i/><i/></span></span>
   <strong>{k.title}</strong>
   {k.description&&<span className="desc">{k.description}</span>}
   {!!k.tasks.length&&<span className="track"><i style={{width:n*100/k.tasks.length+'%'}}/></span>}
   <span className="meta">{k.dueDate&&<span className={due(k)?'due':''}><CalendarDays/>{dateLabel(k.dueDate)}</span>}{!!k.tasks.length&&<span><ListChecks/>{n}/{k.tasks.length}</span>}{view!=='Board'&&<span>{col.title}</span>}{col===last&&<CheckCheck/>}</span>
  </button>
 }
 function settings(){open({type:'settings'})}
 function changeAtmosphere(){
  const next=atmospheres[(atmospheres.indexOf(tone)+1)%atmospheres.length]
  setTone(next)
  save('kl-tone',next)
  note(next)
 }
 const toneBtn=<Icon label="Change atmosphere" title={tone+' · Change atmosphere'} onClick={changeAtmosphere}>
  {tone==='Moonlight'?<Moon/>:<Sun/>}
 </Icon>
 const installBtn=desktop?null:<button onClick={()=>open({type:'install'})}><MonitorDown/>Get the app</button>
 const syncBtn=<button title={online?'Sign in or sync boards':'Connect to the internet to sync'} onClick={()=>sync()} disabled={busy}>{online?<Cloud/>:<CloudOff/>}{busy?'Syncing…':!online?'Offline':account?dirty?'Sync changes':'Sync':'Sign in'} </button>
 return <div ref={root} className={'studio '+tone+(home?' home':'')+(focus&&!home?' focus':'')} onPointerMove={e=>{
  const s=root.current.style;s.setProperty('--x',(e.clientX/innerWidth-.5)*2+'');s.setProperty('--y',(e.clientY/innerHeight-.5)*2+'')
 }}>
 <Scene/>
 <div className="wrap">
 {focus&&!home&&<button className="glass leave" onClick={()=>expand(false)}><Focus/>Exit focus</button>}
 {home&&<><nav><Brand click={()=>go(true)}/><div>{toneBtn}{installBtn}{syncBtn}</div></nav>
 <section className="hero"><h1>Find your flow<span>.</span></h1><p>Plan on a glass canvas. Work offline. Sync when you choose.</p>
 <div><button className="cream" onClick={()=>go(false)}>Open workspace <ArrowUpRight/></button>
 {!desktop&&<a className="glass windows" href={windowsInstaller}><Download/>Download for Windows</a>}</div></section></>}
 <section className="shell glass" inert={busy?true:undefined}>
 <header className="bar">
 {home?<button onClick={()=>go(false)}><span className="pulse"/>Live workspace <ArrowUpRight/></button>:<Brand click={()=>go(true)}/>}
 <div className="seg">{[['Board',Columns3],['List',List],['Schedule',CalendarDays]].map(([name,I])=><button key={name} className={view===name?'cream':''} onClick={()=>switchView(name)}><I/>{name}</button>)}</div>
 <div>{!home&&syncBtn}<Icon label="Settings" onClick={settings}><Settings2/></Icon></div>
 </header>
 {b?<><section className="summary">
 <button className="title" onClick={()=>open({type:'boards'})}>{b.title}<ChevronDown/></button>
 <div className="stats"><div className="ring" style={{'--angle':percent*3.6+'deg'}}>{percent}%</div>
 {[['Total cards',live.length],['Completed',done],['Due now',live.filter(due).length]].map(([s,v])=><button key={s} onClick={()=>{filterBy(s==='Due now'?'Due':s==='Completed'?'Completed':'All');search('');if(s==='Completed')switchView('List')}}><small>{s}</small>{String(v).padStart(2,'0')}</button>)}</div>
 </section>
 <section className="tools">
 <div className="filters">{['All','High priority','Due',...(filter==='Completed'?['Completed']:[]),'Archive'].map(f=><button className={filter===f?'cream':''} key={f} onClick={()=>filterBy(f)}>{f}</button>)}</div>
 <div><label className="find"><Search/><input type="search" placeholder="Search   /" value={query} onChange={e=>search(e.target.value)}/></label>
 <Icon label="Undo" disabled={!history.length} onClick={()=>{change(history.at(-1),false);undo(history.slice(0,-1))}}><Undo2/></Icon>
 <button className="cream" onClick={()=>b.columns.length?newCard(b.columns[0]):open({type:'column'})}><Plus/>{b.columns.length?'New card':'Column'}</button></div>
 </section>
 {view==='Board'?<div className="lanes">
 {b.columns.map((c,i)=>{
  const entries=visible.filter(k=>k.col===c)
  return <section key={c.id} className="lane" onDragOver={e=>{if(drag){e.preventDefault();e.currentTarget.classList.add('over')}}} onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget))e.currentTarget.classList.remove('over')}} onDrop={e=>{e.preventDefault();if(drag)commit(a=>put(a,drag,c.id));grab(null)}}>
  <header><span className={'dot '+(c===last?'green':i?'gold':'')}/><b>{c.title}</b><small>{entries.length}</small>
  <Icon label={'Edit '+c.title} onClick={()=>open({type:'column',item:c})}><MoreHorizontal/></Icon>
  <Icon label={'Add to '+c.title} onClick={()=>newCard(c)}><Plus/></Icon></header>
  {entries.map(tile)}
  {!entries.length&&<button className="empty" onClick={()=>newCard(c)}><Plus/>Add a card</button>}
  </section>
 })}
 </div>:<div className="list">{(view==='List'?b.columns.map(c=>c.id):[...new Set(visible.map(k=>k.dueDate||'Undated'))].sort()).map(group=>{
  const entries=visible.filter(k=>(view==='List'?k.col.id:k.dueDate||'Undated')===group)
  return entries.length?<section key={group}><h3>{view==='List'?entries[0].col.title:group}</h3>{entries.map(tile)}</section>:null
 })}{!visible.length&&<p>No matching cards</p>}</div>}
 <footer><button onClick={()=>open({type:'column'})}><Plus/>Add column</button><button onClick={()=>open({type:'boards'})}><Layers/>{boards.length} {boards.length===1?'board':'boards'}</button><span>{dirty?'Saved locally':account?'Cloud copy saved':'Local workspace'}</span></footer></>:<button className="cream" onClick={()=>open({type:'board'})}>Create board</button>}
 </section>
 {!home&&<aside className="glass">{toneBtn}<Icon label="Boards" onClick={()=>open({type:'boards'})}><Layers/></Icon><Icon label="Focus mode" onClick={()=>expand(!focus)}><Focus/></Icon>{!desktop&&<Icon label="Get the app" onClick={()=>open({type:'install'})}><MonitorDown/></Icon>}</aside>}
 </div>
 {modal?.type==='edit'&&<Editor key={modal.k.id} data={modal} b={b} close={close} commit={commit} edit={open}/>}
 {modal?.type==='boards'&&<Modal title="Your boards" close={close}>
 {boards.map(a=><div key={a.id} className="row"><button className={a===b?'cream':''} onClick={()=>choose(a.id)}>{a.title}</button><Icon label="Edit board" onClick={()=>open({type:'board',item:a})}><SquarePen/></Icon></div>)}
 <button onClick={()=>open({type:'board'})}><Plus/>New board</button></Modal>}
 {['board','column'].includes(modal?.type)&&<Modal title={(modal.item?'Edit ':'Create ')+modal.type} close={close}>
 <form onSubmit={e=>{
  e.preventDefault()
  const title=e.target.heading.value.trim()
  if(!title)return
  if(modal.type==='board'&&!modal.item){const x=board(title);if(change([...boards,x])){select(x.id);save('active:'+key,x.id);search('');filterBy('All');switchView('Board')}return}
  commit((a,list)=>{
   const group=modal.type==='board'?list:a.columns
   if(modal.item)group.find(x=>x.id===modal.item.id).title=title
   else group.push({title,id:id(),cards:[]})
  })
 }}>
 <input aria-label="Name" name="heading" required autoFocus placeholder="Name" defaultValue={modal.item?.title}/>
 {modal.type==='column'&&<p>The last column counts toward completed cards.</p>}
 <footer>{modal.item&&<>
 <Icon label="Delete" onClick={()=>{
  if(confirm('Delete '+modal.item.title+' and its contents?')){
   if(modal.type==='board')change(boards.filter(a=>a.id!==modal.item.id))
   else commit(a=>{a.columns=a.columns.filter(c=>c.id!==modal.item.id)})
  }
 }}><Trash2/></Icon>
 {modal.type==='column'&&[-1,1].map(d=><Icon key={d} label={d===1?'Move right':'Move left'} disabled={!b.columns[b.columns.indexOf(modal.item)+d]} onClick={()=>commit(a=>{
  const i=b.columns.indexOf(modal.item);a.columns.splice(i+d,0,...a.columns.splice(i,1))
 })}>{d===1?<ArrowRight/>:<ArrowLeft/>}</Icon>)}</>}
 <button className="cream">Save</button></footer></form></Modal>}
 {modal?.type==='settings'&&<Modal title="Workspace settings" close={close}>
 <p>{account?.email||'Local workspace'} · {offline?'Ready offline':'Offline cache unavailable'}</p>
 <div className="row">{syncBtn}{account&&<button disabled={busy} onClick={()=>run(async()=>{
  if(dirty&&!confirm('Sign out with unsynced changes? They will stay on this device until you sign in again.'))return
  await request({action:'logout'});localStorage.removeItem('kl-user');load(null);close()
 })}>Sign out</button>}</div>
 <div className="row">{toneBtn}{tone}{installBtn}</div>
 <div className="row"><button onClick={download}><Download/>Export JSON</button><label className="upload"><Upload/>Import JSON<input type="file" accept=".json" onChange={async e=>{
  try{const list=JSON.parse(await e.target.files[0].text())
   if(!valid(list))throw Error()
   change([...boards,...list.map(a=>({...a,id:id()}))]);note('Imported as separate boards')
  }catch{note('Select a KanbanLite JSON backup')}
 }}/></label></div>
 <details><summary>About KanbanLite</summary><p>One board, three ways to see it. Drag cards between columns, scan the list, or check the schedule. Changes stay on this device until you sign in and choose Sync.</p><a href="https://github.com/Arhaan-Siddiquee/KanbanLite" target="_blank" rel="noopener noreferrer">Source &amp; guide <ArrowUpRight/></a></details>
 <p>Press N for a new card or / to search. Use the card editor to move cards on touch screens.</p>
 </Modal>}
 {modal?.type==='reminder'&&<Modal title="Take your boards with you?" close={close}>
 <p>Your edits are saved on this device. Sign in to copy your boards to another device and keep them in sync. You can keep editing here for free.</p>
 <button className="cream" onClick={()=>open({type:'login'})}><Cloud/>Sign in</button>
 <div className="row"><button onClick={()=>open({type:'register'})}>Create account</button><button onClick={close}>Continue as guest</button></div>
 </Modal>}
 {modal?.type==='install'&&<Modal title="Take KanbanLite offline" close={close}>
 <h3>KanbanLite for Windows</h3>
 <p>Open your boards in a dedicated desktop window. The installer includes all four cloud themes and saves your work on this PC.</p>
 <a className="cream" href={windowsInstaller}><Download/>Download Windows setup (.exe)</a>
 <p>Windows 10 or 11 · x64 · No administrator access needed. This installer is unsigned. Requires <a className="inline" href="https://developer.microsoft.com/microsoft-edge/webview2/" target="_blank" rel="noopener noreferrer">Microsoft WebView2 Runtime</a>.</p>
 <p>Moving from the web? Sync your boards first, then sign in with the same email in the desktop app. For offline transfer, use Settings → Export JSON and import that backup in the app.</p>
 <details><summary>Browser and mobile options</summary>
 <p>In Safari on iPhone, choose Share → Add to Home Screen. The browser edition also works offline.</p>
 {installer&&<button onClick={()=>{installer.prompt();install(null)}}><MonitorDown/>Install web app</button>}
 <a href={location.protocol==='file:'?url+'/KanbanLite.html':'/KanbanLite.html'} download="KanbanLite.html"><Download/>Save offline HTML</a></details></Modal>}
 {['login','register'].includes(modal?.type)&&<Modal title={modal.type==='login'?'Sign in':'Create account'} close={close}>
 <p>Use one account on the web and desktop. Sign in online, then keep working offline on this device.</p>
 <form onSubmit={auth}><label>Email<input name="email" required type="email" autoComplete="email" defaultValue={account?.email}/></label>
 <label>Password<input required name="password" type="password" minLength="10" maxLength="256" placeholder="10 or more characters" autoComplete={modal.type==='login'?'current-password':'new-password'}/></label>
 {error&&<p role="alert">{error}</p>}
 <button className="cream" disabled={busy}>{busy?'Connecting…':modal.type==='login'?'Sign in':'Create account'}<ArrowRight/></button>
 <button type="button" onClick={()=>{warn('');open({type:modal.type==='login'?'register':'login'})}}>{modal.type==='login'?'Create account':'Already registered? Sign in'}</button></form></Modal>}
 {modal?.type==='conflict'&&<Modal title="Changes on another device" close={close}>
 <p>The cloud workspace changed since your last sync. Save a backup first or keep both sets of boards.</p>
 <button onClick={download}><Download/>Back up this device</button>
 <button disabled={busy} onClick={()=>{if(confirm('Replace local boards with cloud boards?'))cloud(modal.data)}}>Use cloud version</button>
 <button disabled={busy} onClick={()=>{if(confirm('Replace all cloud boards with this device’s boards?'))sync(modal.data.revision,true)}}>Use this device</button>
 <button className="cream" disabled={busy} onClick={()=>{
  if(persist({boards:[...modal.data.boards,...boards.map(v=>({...v,id:id(),title:v.title+' (local)'}))],revision:modal.data.revision,dirty:true})){undo([]);close();note('Both copies saved locally. Sync to upload.')}
 }}>Keep both</button></Modal>}
 {!modal&&toast&&<output>{toast}</output>}
 </div>
}
