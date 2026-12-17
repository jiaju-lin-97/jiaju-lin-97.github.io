#!/usr/bin/env node
// Render the same glider and R-pentomino history across three photographic studies.
const amber=['#ffe6ad','#321608','#b72a08']
const palettes={
  J:amber,
  K:['#faf3de','#153b32','#b73a1b'],
  L:amber
}
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){
  const t=clamp(x)
  return t*t*(3-2*t)
}
function surface(n){
  const c=document.createElement('canvas')
  c.width=c.height=n
  return c
}
const flight=[glider]
for(let i=1;i<=4;i++)flight.push(evolve(flight[i-1]))

function makePortrait(canvas,variant,img){
  const [paper,ink,red]=palettes[variant]
  const lens=variant==='K', traces=variant==='L'
  const ctx=canvas.getContext('2d')
  const photo=surface(1188)
  const c=photo.getContext('2d',{willReadFrequently:true})
  c.fillStyle=paper
  c.fillRect(0,0,1188,1188)
  c.drawImage(img,...squareCrop(img),0,0,1188,1188)
  const pixels=c.getImageData(0,0,1188,1188)
  const d=pixels.data
  const map=surface(1188)
  const m=map.getContext('2d')
  const low=lens?[16,46,40]:[40,16,10]
  const high=lens?[252,235,192]:[255,170,83]
  const light=new Float32Array(99*99)
  for(let y=0;y<1188;y++){
    for(let x=0;x<1188;x++){
      const p=(y*1188+x)*4
      const f=clamp((.26*d[p]+.66*d[p+1]+.08*d[p+2]-20)/203)
      light[Math.floor(y/12)*99+Math.floor(x/12)]+=f/144
      for(let k=0;k<3;k++)d[p+k]=low[k]+f*(high[k]-low[k])
    }
  }
  if(!traces)c.putImageData(pixels,0,0)
  const target=surface(1188)
  const t=target.getContext('2d')
  t.fillStyle=paper
  t.fillRect(0,0,1188,1188)
  for(let i=0;i<light.length;i++){
    const x=i%99*12+6,y=Math.floor(i/99)*12+6
    const f=light[i]
    m.fillStyle='rgb('+low.map((v,k)=>Math.round(v+f*(high[k]-v))).join(',')+')'
    m.fillRect(x-6,y-6,12,12)
    m.fillStyle=f>.58?paper:'#1b140d'
    for(const [a,b] of glider){
      m.fillRect(x+a*4-1.55,y+b*4-1.55,3.1,3.1)
      t.fillStyle=i===4900?red:ink
      t.globalAlpha=i===4900?1:.24+.76*(1-f)
      t.fillRect(x+a*4-1.82,y+b*4-1.82,3.64,3.64)
    }
  }
  function layer(source,scale,alpha){
    if(alpha<=0)return
    ctx.globalAlpha=alpha
    const span=1188/scale
    ctx.drawImage(source,594-span/2,594-span/2,span,span,0,0,1200,1200)
    ctx.globalAlpha=1
  }
  function grid(side,cx,cy,opacity=1){
    const step=1200/side
    ctx.fillStyle=ink
    ctx.globalAlpha=opacity*.105*clamp(26/step+.22)*clamp(step/8)
    for(let a=-Math.ceil(side);a<=side;a++){
      ctx.fillRect(600+(a-cx-.5)*step,0,1.4,1200)
      ctx.fillRect(0,600+(a-cy-.5)*step,1200,1.4)
    }
    ctx.globalAlpha=1
  }
  function approach(progress){
    if(traces&&progress===0){
      ctx.drawImage(img,...squareCrop(img),0,0,1200,1200)
      return
    }
    const p=ease(progress)
    const scale=33**ease((p-.18)/.82)
    const open=ease((p-.18)/.67)
    const fade=ease((p-.64)/.35)
    ctx.imageSmoothingEnabled=true
    layer(photo,scale**.24,1)
    if(lens){
      ctx.save()
      ctx.beginPath()
      const shift=1-ease(p/.82)
      ctx.arc(600+396*shift,600+288*shift,158+730*ease(p),0,2*Math.PI)
      ctx.clip()
    }
    layer(map,scale,lens?1:traces?ease((p-.12)/.28):.08+.92*ease(p/.4))
    if(scale<5)layer(target,scale,open)
    else{
      const step=1200*scale/297
      const radius=Math.ceil(50/scale)
      ctx.globalAlpha=open
      ctx.fillStyle=paper
      ctx.fillRect(0,0,1200,1200)
      for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
        const f=light[4900+y*99+x]
        const center=!x&&!y
        ctx.fillStyle=center?red:ink
        ctx.globalAlpha=open*(center?1:.24+.76*(1-f))
        for(const [u,v] of glider){
          ctx.fillRect(600+(x*3+u-.455)*step,600+(y*3+v-.455)*step,step*.91,step*.91)
        }
      }
      ctx.globalAlpha=1
    }
    if(lens){
      ctx.restore()
      ctx.strokeStyle=red
      ctx.lineWidth=5
      ctx.stroke()
    }
    if(traces&&p<.5){
      for(let k=0;k<33;k++){
        ctx.save()
        ctx.beginPath()
        const w=1200*clamp(p*(2.4+1.5*Math.sin(k*19)**2))
        ctx.rect(1200-w,k*1200/33,w,1200/33+.5)
        ctx.clip()
        layer(target,scale,1-ease((p-.25)/.25))
        ctx.restore()
      }
    }
    // The middle tile spans exactly three squares of the nine-square board.
    if(fade>0){
      const step=1200*scale/297
      ctx.fillStyle=paper
      ctx.globalAlpha=fade
      ctx.fillRect(0,0,1200,1200)
      ctx.globalAlpha=1
      grid(1200/step,0,0,fade)
      ctx.fillStyle=red
      for(const [x,y] of glider)ctx.fillRect(600+(x-.455)*step,600+(y-.455)*step,step*.91,step*.91)
    }
  }
  function scene(cells,side,cx,cy,hot,history=[],ghost=[]){
    ctx.fillStyle=paper
    ctx.fillRect(0,0,1200,1200)
    grid(side,cx,cy)
    const step=1200/side
    const size=step*.91
    function tile(x,y){
      ctx.fillRect(600+(x-cx)*step-size/2,600+(y-cy)*step-size/2,size,size)
    }
    ctx.fillStyle=traces?red:ink
    ctx.globalAlpha=traces?.23:.095
    for(const past of history)for(const [x,y] of past)tile(x,y)
    ctx.globalAlpha=1
    if(ghost.length){
      ctx.strokeStyle=red
      ctx.lineWidth=Math.min(3,step*.06)
      for(const [x,y] of ghost)ctx.strokeRect(600+(x-cx)*step-size/2,600+(y-cy)*step-size/2,size,size)
    }
    for(const [x,y] of cells){
      ctx.fillStyle=hot(x,y)?red:ink
      tile(x,y)
    }
  }
  return function render(progress,manual=null){
    const p=clamp(progress/4)*4
    if(p<1){
      approach(p)
      return [p<.35?'Portrait':p<.75?'Gliders in the print':'One glider',p<.35?'林家驹':'×'+(33**ease((ease(p)-.18)/.82)).toFixed(1)]
    }
    if(p<2){
      const n=Math.min(4,Math.floor((p-1)*7))
      const move=ease((p-1.72)/.28)
      // Recenter after one period, then show the single change to the seed.
      const cells=n===4?glider.slice(0,4).concat([[1-move,1-move]]):flight[n]
      const center=n===4?ease((p-1.58)/.14)-1:0
      scene(cells,9,center,center,(x,y)=>n!==4||move===0||(x===1-move&&y===1-move),
        n===4?[]:flight.slice(0,n), n===4&&move>0?[[1,1]]:[])
      return [move?'Move one cell':'Glider',move?'↖':'Gen. '+n]
    }
    const n=manual??(p<3?Math.round(140*(p-2)**1.45):p<3.4?140+Math.floor(40*(p-3)/.4):Math.round(180+923*ease((p-3.4)/.6)))
    const cells=frame(n)
    const focus=n>=140&&n<=180
    const history=[]
    const tail=traces?n:Math.min(n,n<180?9:170)
    for(let i=n-1;i>=n-tail;i-=Math.max(1,Math.ceil(tail/260))) history.push(frame(i))
    const side=n<=140?9+67*Math.sqrt(n/140):76+Math.max(0,n-180)*.535
    const offset=n<=140?n*.05:7*clamp((230-n)/50)
    scene(cells,side,offset,0,(x,y)=>n===0?x===0&&y===0:focus?x<-15&&y<0:Math.max(Math.abs(x),Math.abs(y))>65,history)
    if(n===1103){
      ctx.strokeStyle=red
      ctx.lineWidth=3
      for(const [x,y] of [[60,109],[-233,-241],[240,228],[-258,-250],[-238,258],[-214,-264]]){
        ctx.beginPath()
        ctx.arc(600+1200*x/side,600+1200*y/side,14,0,2*Math.PI)
        ctx.stroke()
      }
    }
    return [focus?'Escaping glider':n===1103?'Six gliders':'R-pentomino','Gen. '+n.toLocaleString(),n]
  }
}
