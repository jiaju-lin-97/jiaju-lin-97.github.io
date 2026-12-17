#!/usr/bin/env node
// Use the text itself as the timeline, including direct links and backward reading.
const chapters=[...document.querySelectorAll('section')]
const canvas=document.querySelector('canvas')
const time=document.getElementById('time')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const subject=document.getElementById('subject')
const generation=document.getElementById('generation')
const output=document.querySelector('output')
const source=new Image()
const copy={
  J:['The Living Print','How does intelligence emerge from simple rules?','Look closely at the print. Inside every dot is the same five-cell shape.'],
  K:['Under the Lens','How much of intelligence belongs to the individual, and how much to their surroundings?','Inside the circle, my portrait breaks into small groups of cells. Follow one of them.'],
  L:['The Wake','How does intelligence emerge from simple rules?','As you scroll, watch the right edge of my portrait. Follow one cluster of five cells.']
}
const [title,question,intro]=copy[edition]
document.title=title+' · Jiaju Lin'
document.querySelector('#question').textContent=question
document.querySelector('#invitation').textContent=intro
document.querySelector('meta[name=theme-color]').content=palettes[edition][0]
if(edition==='L'){
  document.querySelector('#agents h2').textContent='A small change leaves a long trail.'
  document.querySelector('#agents p').textContent+=' The dim cells show where life has been.'
}
const figure=canvas.parentElement
if(researchLayout){
  const strip=document.querySelector('.sequence')
  strip.hidden=false
  const svg=strip.querySelector('svg')
  flight.forEach((cells,i)=>{
    for(const [x,y] of cells){
      const square=document.createElementNS(svg.namespaceURI,'rect')
      square.setAttribute('x',9+i*50+(x+1)*8)
      square.setAttribute('y',5+(y+1)*8)
      square.setAttribute('width',7)
      square.setAttribute('height',7)
      square.setAttribute('fill',i===4?'var(--red)':'currentColor')
      svg.append(square)
    }
  })
  document.querySelector('#invitation').textContent='Five cells can move together even though each one only counts its neighbors. You’ll find them in my portrait.'
}
let positions=[],target=0,position=0,renderer,scheduled=false,manual=null
function measure(){
  const gap=innerWidth<=820&&innerHeight>500?researchLayout?figure.offsetHeight+8:Math.min(innerHeight*.32,innerWidth*.9)+58:innerHeight*.12
  positions=chapters.map((s,i)=>i?s.getBoundingClientRect().top+scrollY-gap:0)
  follow()
}
function follow(){
  const y=scrollY
  let i=Math.max(0,positions.findLastIndex(top=>top<=y+1))
  target=i===4?4:i+clamp((y-positions[i])/(positions[i+1]-positions[i]))
  if(target<3.9)manual=null
  if(!scheduled&&renderer){
    scheduled=true
    requestAnimationFrame(draw)
  }
}
function draw(){
  const diff=target-position
  position=reduced.matches||Math.abs(diff)<.002?target:position+diff*.24
  const p=reduced.matches?Math.round(position):position
  if(researchLayout) figure.style.setProperty('--expand',ease((p-.12)/.7))
  const [label,detail,n]=renderer(p,manual)
  subject.textContent=label
  generation.textContent=detail
  canvas.setAttribute('aria-label',p<1?'Jiaju Lin’s portrait in gliders':label+', '+detail)
  const current=Math.round(p)
  document.querySelectorAll('header nav a').forEach((link,i)=>{
    if(i+1===current)link.setAttribute('aria-current','step')
    else link.removeAttribute('aria-current')
  })
  if(n!==undefined){
    time.value=n
    output.textContent='Generation '+n.toLocaleString()+' · '+frame(n).length+' live cells'
  }
  scheduled=target!==position
  if(scheduled)requestAnimationFrame(draw)
}
time.oninput=()=>{
  manual=Number(time.value)
  if(!scheduled&&renderer)draw()
}
source.onload=()=>{
  renderer=makePortrait(canvas,edition,source)
  measure()
  position=target
}
source.onerror=()=>{subject.textContent='Portrait unavailable. Check portrait.jpg.'}
source.src='portrait.jpg'
window.addEventListener('scroll',follow,{passive:true})
new ResizeObserver(measure).observe(document.querySelector('.copy'))
window.addEventListener('resize',measure)
measure()
