import React,{useEffect,useRef} from 'react'

export default function Scene(){
 const ref=useRef()
 useEffect(()=>{
  const canvas=ref.current
  function draw(){
   const w=canvas.width=Math.min(2400,innerWidth*1.5), h=canvas.height=Math.round(w*innerHeight/innerWidth)
   const g=canvas.getContext('2d')
   let seed=621
   function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
   const gradient=(start,end,...colors)=>{
    const v=g.createLinearGradient(0,start,0,end)
    colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
    return v
   }
   const horizon=h*.69,x=w*.77,y=h*.337,r=Math.min(w*.12,h*.114)
   g.fillStyle=gradient(0,horizon,'#22222e','#524757','#af736b','#ffbc86','#ffe3b9')
   g.fillRect(0,0,w,h)
   for(let i=0;i<450;i++){
    g.fillStyle='rgba(255,245,225,'+rand()*.7+')'
    g.fillRect(rand()*w,rand()*h*.39,rand()*2,1.5)
   }
   const glow=g.createRadialGradient(x,y,0,x,y,4*r)
   glow.addColorStop(0,'#ffead7');glow.addColorStop(.35,'#ffab6788');glow.addColorStop(1,'#ff9f5600')
   g.fillStyle=glow;g.fillRect(0,0,w,h)
   g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=gradient(y-r,y+r,'#fffde9','#ffd39d');g.fill()
   for(let i=0;i<140;i++){
    g.fillStyle='rgba(255,213,188,'+rand()*.09+')'
    g.beginPath();g.ellipse(rand()*w,h*(.26+rand()*.35),rand()*w*.27,rand()*h*.005,0,0,7);g.fill()
   }
   function ridge(left,right,base,color,fade,amp){
    const pts=[left]
    function sub(a,b,n,size){
     if(!n){pts.push(b);return}
     const m=(a+b)/2+(rand()-.5)*size
     sub(a,m,n-1,size*.61);sub(m,b,n-1,size*.61)
    }
    sub(left,right,12,amp)
    g.beginPath();g.moveTo(0,h*base)
    pts.forEach((p,i)=>g.lineTo(w*i/4096,h*Math.min(base,p)))
    g.lineTo(w,h*base);g.fillStyle=gradient(h*Math.min(...pts),h*base,color,fade);g.fill()
   }
   ridge(.29,.43,.69,'#755463','#eb9e79',.38)
   ridge(.38,.6,.69,'#543e50','#cc8072',.28)
   ridge(.47,.38,.69,'#393142','#975b5e',.32)
   ridge(.41,.59,.69,'#252331','#65424b',.25)
   g.save();g.beginPath();g.rect(0,horizon,w,h-horizon);g.clip();g.translate(0,horizon*2);g.scale(1,-1);g.drawImage(canvas,0,0);g.restore()
   g.fillStyle=gradient(horizon,h,'#e6a27c88','#241f30db');g.fillRect(0,horizon,w,h)
   for(let i=0;i<4500;i++){
    const a=rand(),b=rand()
    g.fillStyle='rgba(255,199,145,'+rand()*(Math.abs(a-.77)<b*.09?.46:.13)+')'
    g.fillRect(w*a,horizon+b*h*.32,w*rand()*.042,1+2*b)
   }
   ridge(.56,1.35,1,'#191821','#10111b',.24)
   ridge(1.62,.56,1,'#251f2b','#110f19',.32)
   const pix=g.getImageData(0,0,w,h)
   for(let i=0;i<pix.data.length;i+=4){
    const v=rand()*10-5
    for(let j=0;j<3;j++)pix.data[i+j]+=v
   }
   g.putImageData(pix,0,0)
  }
  let timer
  const resize=()=>{clearTimeout(timer);timer=setTimeout(draw,220)}
  draw();window.addEventListener('resize',resize)
  return ()=>{clearTimeout(timer);window.removeEventListener('resize',resize)}
 },[])
 return <><canvas ref={ref} aria-hidden="true"/><div className="sky" aria-hidden="true">
  <svg viewBox="0 0 160 70" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2">
   {[[3,35,1],[50,19,.72],[88,42,.55],[130,10,.46],[63,60,.4]].map(([x,y,size],i)=>
    <g key={i} transform={'translate('+x+' '+y+') scale('+size+')'}><path d="M0 0 Q11 1 17 9 Q20 2 33 -2" style={{animationDelay:-i*.7+'s'}}/></g>)}
  </svg></div></>
}
