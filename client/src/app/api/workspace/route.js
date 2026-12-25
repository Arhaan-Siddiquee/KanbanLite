import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { valid } from '../../model.mjs'

const derive = promisify(scrypt)
const hash = value => createHash('sha256').update(value).digest('hex')
const cors = {
 'Access-Control-Allow-Origin':'*',
 'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'content-type,authorization',
 'Cache-Control':'no-store'
}
export function OPTIONS(){return new Response(null,{headers:cors})}

async function sql(query,...params){
 const connection = process.env.DATABASE_URL
 const host = new URL(connection).hostname.replace('-pooler.', '.')
 const response = await fetch('https://'+host+'/sql',{
  method:'POST',cache:'no-store',
  headers:{'Content-Type':'application/json','Neon-Connection-String':connection,
   'Neon-Array-Mode':'false','Neon-Raw-Text-Output':'false'},
  body:JSON.stringify({query,params})
 })
 if(!response.ok) throw Error('Database returned '+response.status)
 return (await response.json()).rows[0]
}
export async function POST(req){
 const reply=(data,status=200,cookie)=>Response.json(data,{status,headers:cookie?{...cors,'Set-Cookie':'kl='+cookie+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(cookie?2592000:0)+(process.env.NODE_ENV==='production'?'; Secure':'')}:cors})
 const fail=(error,status=400)=>reply({error},status)
 const portable=['null','https://desktop.kanbanlite.invalid'].includes(req.headers.get('origin'))
 if(!portable && req.headers.get('origin')!==new URL(req.url).origin && req.headers.get('origin')!=='https://'+req.headers.get('host')) return fail('Invalid origin',403)
 if(!req.headers.get('content-type')?.startsWith('application/json'))return fail('JSON required')
 try{
  const body=await req.text()
  if(Buffer.byteLength(body)>2000000)return fail('Workspace exceeds the 2 MB sync limit.',413)
  const {action,email,password,revision,boards,account}=JSON.parse(body)
  if(action==='register'||action==='login'){
   if(typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||typeof password!=='string'||password.length<10||password.length>256)return fail('Use a valid email and 10–256 character password.')
   const address=email.trim().toLowerCase()
   const bucket=hash(req.headers.get('x-real-ip')||address)
   const rate=await sql(`WITH cleanup AS (DELETE FROM attempts WHERE expires<now() AND bucket<>$1),
    expired AS (DELETE FROM sessions WHERE expires<now())
    INSERT INTO attempts(bucket) VALUES($1) ON CONFLICT(bucket) DO UPDATE SET
    hits=CASE WHEN attempts.expires<now() THEN 1 ELSE attempts.hits+1 END,
    expires=CASE WHEN attempts.expires<now() THEN now()+interval '10 minutes' ELSE attempts.expires END RETURNING hits`,bucket)
   if(rate.hits>30)return fail('Please try again in 10 minutes.',429)
   const register=action==='register'
   let user=register?null:await sql('SELECT id,password_hash FROM accounts WHERE email=$1',address)
   const [salt,expected]=user?.password_hash.split(':')||[randomBytes(16).toString('hex')]
   const key=await derive(password,salt,64,{N:32768,maxmem:67108864})
   if(register){
    user=await sql('INSERT INTO accounts(email,password_hash) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING id',address,salt+':'+key.toString('hex'))
    if(!user)return fail('Email already registered. Sign in instead.',409)
   }else if(!expected||!timingSafeEqual(key,Buffer.from(expected,'hex')))return fail('Check your email and password.',401)
   const secret=randomBytes(32).toString('hex')
   const account=await sql(`WITH created AS (INSERT INTO sessions(digest,account) VALUES($1,$2))
    SELECT id,email,revision,boards FROM accounts WHERE id=$2`,hash(secret),user.id)
   return portable?reply({...account,token:secret}):reply(account,200,secret)
  }
  const token=portable?req.headers.get('authorization')?.replace(/^Bearer /,''):req.cookies.get('kl')?.value
  if(!token)return fail('Sign in to sync.',401)
  const digest=hash(token)
  if(action==='logout'){
   await sql('DELETE FROM sessions WHERE digest=$1',digest)
   return reply({},200,portable?undefined:'')
  }
  const owner='(SELECT account FROM sessions WHERE digest=$1 AND expires>now())'
  if(action==='save'){
   if(!valid(boards)||!Number.isInteger(revision)||typeof account!=='string')return fail('Invalid workspace')
   const updated=await sql('UPDATE accounts SET boards=$2::jsonb, revision=revision+1 WHERE id='+owner+' AND revision=$3 AND id=$4 RETURNING revision',digest,JSON.stringify(boards),revision,account)
   if(updated)return reply(updated)
  }
  const current=await sql('SELECT id,email,revision,boards FROM accounts WHERE id='+owner,digest)
  if(!current)return fail('Session expired. Sign in again.',401)
  return reply(current,action==='save'?409:200)
 }catch(e){
  console.error('Workspace request failed',e.name,e.message.startsWith('Database returned')?e.message:'')
  return fail('Sync unavailable. Local changes are safe. Try again.',503)
 }
}
