import * as T from 'three'
import {group,box,shadow,face,print} from './art.js'
import {createProps} from './props.js'
import {createPerson} from './people.js'

// Positions are in metres. The bay window is behind the counter guests.
const shots={
  empty: [[1.15,1.57,-.83],[1.13,1.11,2.27],55],
  counter:[[1.58,1.43,-.199],[1.49,.965,2.02],50],
  mud:[[-1.1,1.43,1.02],[.16,.1,2.63],62],
  phone:[[2.646,1.71,.31],[2.68,.898,1.18],33],
  call:[[2.67,1.39,.39],[2.63,1.032,2.08],37],
  dark:[[1.58,1.48,.15],[1.53,1.065,2.057],43],
  kid:[[1.477,1.32,.61],[1.53,1.023,2.06],34],
  window:[[2.08,1.52,3.411],[1.8,4.58,18.64],20],
  road:[[2.08,1.86,3.54],[1.8,.81,10.8],50],
  milk:[[1.926,1.432,.408],[1.857,1.086,1.173],40],
  sleep:[[2.862,1.274,1.76],[2.209,.893,2.8],44],
  arrival:[[.881,1.296,1.838],[-1.23,1.239,3.287],46],
  pair:[[1.961,1.219,1.742],[1.961,1.146,2.873],60],
  camera:[[1.694,1.52,.438],[1.54,.95,1.236],35],
  adult:[[1.42,1.49,-.08],[1.53,1.208,2.057],44],
  close:[[1.295,1.519,.657],[1.53,1.349,2.057],36],
  tears:[[1.41,1.477,.77],[1.53,1.389,2.057],32],
  wallet:[[1.662,1.749,.626],[1.553,.847,1.28],33],
  two:[[1.72,1.56,-.26],[1.629,1.173,2.1],46]
}
export function createStage(scene,camera,shop){
  const props=createProps(scene)
  const cast=new Map()
  function getActor(role){
    if(cast.has(role))return cast.get(role)
    const p=createPerson(role)
    cast.set(role,p)
    scene.add(p.root)
    p.root.visible=false
    shadow(p.root,0,.005,0,1.06,.85)
    return p
  }
  const snack=group(scene,1.957,0,2.515)
  box(snack,0x8c4827,0,.758,0,1.24,.044,.427)
  box(snack,0xdfa468,0,.786,0,1.254,.031,.446)
  for(const x of [-.5,.5]) box(snack,0x37343b,x,.378,0,.053,.758,.233)
  snack.visible=false
  const moon=face(scene,print(192,192,c=>{
    c.fillStyle='#ffd883'
    c.beginPath()
    c.arc(96,96,90,0,7)
    c.fill()
    c.globalCompositeOperation='destination-out'
    c.beginPath()
    c.arc(132,64,82,0,7)
    c.fill()
  },true),1.445,.938,1.204,.302,.302)
  moon.rotation.x=-Math.PI/2
  props.moon=moon
  let shotName='empty'
  function frame(){
    if(shotName==='outside'){
      camera.position.set(4,1.75,15.5)
      camera.lookAt(0,2.3,4)
      camera.fov=camera.aspect<1?82:47
      camera.updateProjectionMatrix()
      return
    }
    const [eye,look,fov]=shots[shotName]
    camera.position.set(...eye)
    camera.lookAt(...look)
    const vertical=camera.aspect<1
    camera.fov=fov
    if(vertical){
      if(shotName==='counter'){
        camera.position.set(1.91,1.51,-.754)
        camera.lookAt(1.91,1,2.041)
        camera.fov=70
      }else{
        const widest=['two','pair','window','sleep'].includes(shotName)
        const horizontal=fov*(widest?1.29:1.12)
        camera.fov=Math.min(106,2*T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(horizontal/2))/camera.aspect)))
      }
    }
    camera.updateProjectionMatrix()
  }
  function shot(name){
    shotName=name
    frame()
  }
  function actor(role,place,mood='normal'){
    if(!place&&!cast.has(role))return
    const p=getActor(role)
    p.root.visible=!!place
    if(!place) return
    const boy=role==='kid'||role==='youngArtist'
    const locations={
      counter:[1.53,0,2.057,0],
      call:[2.641,0,2.074,0],
      aisle:[-1.23,0,3.287,-.94],
      first:[1.224,0,2.091,-.22],
      second:[2.066,0,2.061,.25],
      seat:boy?[2.301,.255,2.973,.61]:[1.613,-.113,2.987,-.61]
    }
    const [x,y,z,angle]=locations[place]
    p.root.position.set(x,y,z)
    p.root.rotation.y=Math.PI+angle
    p.pose(mood)
  }

  function milk(where){
    const m=shop.milk
    m.visible=where!=='hide'
    m.scale.setScalar(1)
    if(where==='delivery'){
      shop.straws.forEach(s=>s.visible=false)
      m.position.set(1.624,.934,1.241)
      m.rotation.y=Math.PI
    }else if(where==='counter'){
      m.position.set(1.861,.934,1.155)
      m.rotation.y=-.26
    }else if(where==='table'){
      m.position.set(2.039,.805,2.555)
      m.rotation.y=.15
    }
  }
  function table(mode){
    snack.visible=mode!=='hide'
    if(mode==='together'){
      shop.milk.position.set(1.955,.805,2.677)
      shop.milk.rotation.y=0
      shop.milk.scale.setScalar(.907)
    }
  }
  function prop(name,visible){
    props[name].visible=visible
  }
  const mouth=new T.Vector3()
  const base=new T.Vector3()
  const delta=new T.Vector3()
  function update(t){
    for(const p of cast.values())if(p.root.visible)p.update(t)
    if(snack.visible&&cast.get('mother')?.root.visible&&shop.milk.scale.x<1){
      for(const [i,role] of ['kid','mother'].entries()){
        const s=shop.straws[i]
        cast.get(role).mouth.getWorldPosition(mouth)
        shop.milk.worldToLocal(mouth)
        delta.copy(mouth).sub(s.position)
        base.set(role==='kid'?.055:-.055,.2,0)
        s.scale.setScalar(delta.length()/base.length())
        s.quaternion.setFromUnitVectors(base.normalize(),delta.normalize())
      }
    }
  }
  function reset(){
    for(const p of cast.values())p.root.visible=false
    for(const key of ['camera','wallet','moon','mud']) prop(key,false)
    table('hide')
    milk('hide')
    shop.straws.forEach((s,i)=>{
      s.visible=false
      s.scale.setScalar(1)
      s.rotation.set(0,0,i?.21:-.21)
    })
    props.ring(false)
    props.receiver.visible=true
    props.power(true)
  }
  function blocked(x,z){
    if(snack.visible && x>1.05&&x<2.84&&z>2.081)return true
    return [...cast.values()].some(actor=>{
      const p=actor.root
      return p.visible && Math.hypot(x-p.position.x,z-p.position.z)<.407
    })
  }
  return {props,shot,actor,milk,table,prop,update,reset,frame,blocked}
}
