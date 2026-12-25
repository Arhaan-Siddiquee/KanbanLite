export const id=()=>crypto.randomUUID()
const string=x=>typeof x==='string'
const items=(xs,check)=>Array.isArray(xs)&&xs.every(x=>x&&string(x.id)&&x.id&&check(x))&&new Set(xs.map(x=>x.id)).size===xs.length
export function valid(boards){
 return items(boards,b=>string(b.title)&&items(b.columns,c=>string(c.title)&&items(c.cards,k=>
 string(k.title)&&string(k.description)&&['low','medium','high'].includes(k.priority)&&string(k.dueDate)&&(!k.dueDate||/^\d{4}-\d\d-\d\d$/.test(k.dueDate)&&Number.isFinite(Date.parse(k.dueDate)))&&
 items(k.tasks,t=>string(t.text)&&typeof t.completed==='boolean')&&items(k.labels,l=>string(l.text))&&
 (k.archived===undefined||typeof k.archived==='boolean')))&&
 new Set(b.columns.flatMap(c=>c.cards.map(k=>k.id))).size===b.columns.flatMap(c=>c.cards).length)
}
export function day(d=new Date()){
 return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
export function card(title='',label='',priority='medium',offset=null,steps=[]){
 return {id:id(),title,description:'',priority,dueDate:offset===null?'':day(new Date(Date.now()+offset*86400000)),
 labels:label?[{id:id(),text:label}]:[],tasks:steps.map((text,i)=>({text,completed:i===0,id:id()}))}
}
export function board(title='Studio launch',demo=false){
 const groups=demo?[
 [card('Sketch the new identity','Design','high',1,['Collect references','Draw symbol','Test at small sizes']),card('Plan launch shoot','Studio','low',4)],
 [card('Build the landing page','Development','high',0,['Hero','Navigation','Mobile layout','Accessibility']),card('Write release notes','Content','medium',2)],
 [card('Choose a color palette','Design','low',-1),card('Set up the workspace','Studio','medium',-2)]
 ]:[[],[],[]]
 return {id:id(),title,columns:['To do','In progress','Done'].map((title,i)=>({title,id:id(),cards:groups[i]}))}
}
export function put(b,k,to,before){
 if(k.id===before)return
 for(const c of b.columns)c.cards=c.cards.filter(x=>x.id!==k.id)
 const dest=b.columns.find(c=>c.id===to)
 if(dest){
  const index=dest.cards.findIndex(x=>x.id===before)
  dest.cards.splice(index<0?dest.cards.length:index,0,k)
 }
}

export function guestProgress(previous = {}, online = true, edited = true) {
 const edits = (previous.edits ?? 0) + Number(edited)
 const next = previous.next ?? 5
 const prompt = online && edits >= next
 return { prompt, progress: { edits, next: prompt ? edits + 20 : next } }
}
