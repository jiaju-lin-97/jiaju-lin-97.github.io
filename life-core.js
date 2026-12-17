#!/usr/bin/env node
// Conway B3/S23 on unbounded coordinates for the 1,103-generation essay.
const glider=[[0,-1],[1,0],[-1,1],[0,1],[1,1]]
const seed=glider.slice(0,4).concat([[0,0]])
function evolve(cells){
  const counts=new Map()
  for(const [x,y] of cells){
    const key=y*2048+x
    counts.set(key,(counts.get(key)||0)+16)
    for(const d of [-2049,-2048,-2047,-1,1,2047,2048,2049]){
      counts.set(key+d,(counts.get(key+d)||0)+1)
    }
  }
  const next=[]
  for(const [key,n] of counts){
    if(n===3||n===18||n===19){
      const y=Math.round(key/2048)
      next.push([key-y*2048,y])
    }
  }
  return next
}
const frames=[seed]
function frame(n){
  while(frames.length<=n)frames.push(evolve(frames[frames.length-1]))
  return frames[n]
}

function squareCrop(image, horizontal=.5, vertical=.5, zoom=1) {
  const width=image.naturalWidth || image.width
  const height=image.naturalHeight || image.height
  const size = Math.min(width, height) / zoom
  return [(width-size)*horizontal,(height-size)*vertical,size,size]
}
