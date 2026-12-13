import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const cube = new T.BoxGeometry()
const panel = new T.PlaneGeometry()
const paints = new Map()

export function paint(color, lit = true) {
  if (color.isMaterial) return color
  const key = color + ':' + lit
  if (!paints.has(key)) {
    const Shader = lit ? T.MeshLambertMaterial : T.MeshBasicMaterial
    paints.set(key, new Shader({color}))
  }
  return paints.get(key)
}
export const light = color => paint(color, false)

export function group(parent, x=0, y=0, z=0) {
  const g = new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}

export function mesh(parent, geometry, mat, x,y,z) {
  const obj = new T.Mesh(geometry,paint(mat))
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
}

export function box(parent, mat,x,y,z,w,h,d) {
  const m = mesh(parent,cube,mat,x,y,z)
  m.scale.set(w,h,d)
  return m
}

export function face(parent, mat,x,y,z,w,h,angle=0) {
  const m = mesh(parent,panel,mat,x,y,z)
  m.scale.set(w,h,1)
  m.rotation.y = angle
  return m
}

export function cyl(parent, mat,x,y,z,r,h,rb=r) {
  return mesh(parent,new T.CylinderGeometry(r,rb,h,24),mat,x,y,z)
}

export function texture(w,h,draw) {
  const c=document.createElement('canvas')
  c.width=w
  c.height=h
  draw(c.getContext('2d'),w,h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function print(w,h,draw,transparent=false) {
  return new T.MeshBasicMaterial({map:texture(w,h,draw),transparent,depthWrite:!transparent})
}

export function word(ctx,s,x,y,size,color,font='Microsoft YaHei',weight=800) {
  ctx.font=weight+' '+size+'px "'+font+'", sans-serif'
  ctx.fillStyle=color
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.fillText(s,x,y)
}

export function label(s,bg,fg,w=512,h=128,size=80) {
  return print(w,h,(c)=>{
    c.fillStyle=bg
    c.fillRect(0,0,w,h)
    word(c,s,w/2,h*.51,size,fg)
  })
}

const haloMap = texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff')
  g.addColorStop(.24,'#ffffff88')
  g.addColorStop(.62,'#ffffff22')
  g.addColorStop(1,'#ffffff00')
  c.fillStyle=g
  c.fillRect(0,0,128,128)
})
export function glow(parent,x,y,z,w,h,color,opacity=.28) {
  const m = new T.Sprite(new T.SpriteMaterial({map:haloMap,color,opacity,depthWrite:false,
    blending:T.AdditiveBlending,transparent:true,fog:false}))
  m.position.set(x,y,z)
  m.scale.set(w,h,1)
  parent.add(m)
  return m
}
const shadowMat = new T.MeshBasicMaterial({color:0x160a0a, map:haloMap, transparent:true, opacity:.66, depthWrite:false})
export function shadow(parent,x,y,z,w,d) {
  const m=face(parent,shadowMat,x,y,z,w,d)
  m.rotation.x=-Math.PI/2
  return m
}

// Bake rigid scenery into a small number of draw calls.
export function bake(root) {
  root.updateWorldMatrix(true,true)
  const inverse=root.matrixWorld.clone().invert()
  const sets=new Map()
  root.traverse(m=>{
    if (!m.isMesh || m.material.transparent) return
    const array = sets.get(m.material) || []
    array.push(m)
    sets.set(m.material,array)
  })
  for(const [mat,items] of sets) {
    if(items.length<2) continue
    const geo=items.map(m=>m.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld)))
    const merged=mergeGeometries(geo)
    if(!merged) continue
    items.forEach(item=>item.removeFromParent())
    root.add(new T.Mesh(merged,mat))
  }
}
