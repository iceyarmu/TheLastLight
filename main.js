import * as T from 'three'
import {buildStore} from './store.js'
import {buildTown} from './town.js'
import {buildStock} from './stock.js'
import {rainyStreet} from './rain.js'
import {createStage} from './stage.js'
import {firstNight} from './story.js'
import {night2} from './night2.js'
import {night3} from './night3.js'
import {night4} from './night4.js'
import {night5} from './night5.js'
import {night6} from './night6.js'
import {night7} from './night7.js'
import {counter} from './counter.js'
import {face,print,box,group,glow,light,cyl} from './art.js'
import {bell,enableSound,tap,softenRain} from './sound.js'

const $=id=>document.getElementById(id)
const canvas=$('world')
const scene=new T.Scene()
const camera=new T.PerspectiveCamera(43,1,.025,110)
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.setClearColor(0x102541)
scene.fog=new T.FogExp2(0x183657,.031)
scene.add(new T.HemisphereLight(0xffefd6,0x9a8391,1.65))
const sun=new T.DirectionalLight(0xffedce,1.38)
sun.position.set(2,5,-2)
scene.add(sun)
function bulb(x,y,z,color,power,distance) {
  const b=new T.PointLight(color,power,distance)
  b.position.set(x,y,z)
  scene.add(b)
  return b
}
bulb(1.62,2.56,.16,0xffd399,4.3,5)
bulb(-2.38,2.63,1.29,0xffbd73,7,5)
bulb(1.82,2.95,3.37,0xffca84,6,5)
bulb(-1.4,3,4.68,0xffb862,9,6)
const rim=bulb(2.37,1.8,3.23,0x7fcdff,2.8,3.6)
const doors=buildStore(scene)
buildStock(scene)
const shopSigns=new Map()
scene.traverse(object=>{
  const mat=object.material
  if(mat?.isMeshBasicMaterial||mat?.isSpriteMaterial)shopSigns.set(mat,mat.color.clone())
})
buildTown(scene)
const rain=rainyStreet(scene,renderer)
const shop=counter(scene)
const stage=createStage(scene,camera,shop)
const tags=['太阳','星星'].map((shape,i)=>{
  const drawing=print(128,128,c=>{
    c.fillStyle='#ffe29d'
    c.beginPath()
    c.arc(64,64,63,0,7)
    c.fill()
    c.save()
    c.translate(64,64)
    c.fillStyle=i?'#184889':'#e55721'
    c.beginPath()
    for(let j=0;j<(i?10:24);j++){
      const a=j*Math.PI/(i?5:12)
      const r=j%2===0?54:i?23:34
      c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)
    }
    c.fill()
    c.restore()
  },true)
  const tag=face(shop.milk,drawing,-.031,.069,-.072,.088,.088,Math.PI)
  tag.visible=false
  return tag
})
const v=(...xyz)=>new T.Vector3(...xyz)
let view='title',busy=false,walking=false,soundChosen=false
let choice=null,target=null,storyTime=0,transition=null
const clock=new T.Clock()
const clamp=T.MathUtils.clamp

function frameView(){
  const portrait=camera.aspect<1
  if(view==='title'){
    camera.fov=portrait?80:Math.max(38,Math.min(68,75/camera.aspect))
    if(portrait) {
      camera.position.set(4,1.7,16.26)
      camera.lookAt(-.14,4.66,4)
    }else{
      camera.position.set(5.29,1.71,15.51)
      camera.lookAt(-3.86,2.47,4)
    }
    camera.updateProjectionMatrix()
    rain.capture(camera)
  }else if(view==='play'&&!walking){
    stage.frame()
    if(choice)showTarget(choice.pin)
  }
}
function resize(){
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6,2100/innerWidth))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  frameView()
}
window.addEventListener('resize',resize)
const keys=new Set()
let yaw=Math.PI,pitch=0,drag,stick={x:0,z:0}
const pad=$('pad')
function explore(on){
  walking=on
  $('walk').textContent=on?'回到收银台':'自由走动'
  $('speech').hidden=on
  $('pin').hidden=true
  $('hints').hidden=!on
  const touch=matchMedia('(pointer:coarse)').matches
  pad.hidden=!on||!touch
  $('hints').textContent=touch?'左侧摇杆移动　·　右侧拖动环顾':'W A S D 移动　·　拖动环顾　·　E 回到收银台'
  keys.clear()
  stick.x=stick.z=0
  pad.firstElementChild.style.transform=''
  if(on){
    yaw=Math.PI
    pitch=-.17
    camera.fov=68
    camera.position.set(1.58,1.52,-.22)
    camera.updateProjectionMatrix()
    canvas.style.cursor='grab'
  }else{
    canvas.style.cursor=''
    frameView()
  }
}
$('walk').onclick=()=>explore(!walking)

function canStand(x,z){
  if(x< -4.56||x>4.5||z< -2.88||z>3.68) return false
  if(x>-.03&&z>.59&&z<1.92) return false
  if(stage.blocked(x,z)) return false
  if(x>-.36&&z>2.59) return false
  if(x< -1.12 && (Math.abs(z-.3)<.644||Math.abs(z+1.65)<.644)) return false
  if(x< -4.019&&z>1.09) return false
  if(x>4.23&&z<-.86) return false
  return true
}
function move(dt){
  camera.rotation.set(pitch,yaw,0,'YXZ')
  const right=Number(keys.has('d'))-Number(keys.has('a'))+stick.x
  const back=Number(keys.has('s'))-Number(keys.has('w'))+stick.z
  const stride=dt*2.32/Math.max(1,Math.hypot(right,back))
  const dx=stride*(right*Math.cos(yaw)+back*Math.sin(yaw))
  const dz=stride*(back*Math.cos(yaw)-right*Math.sin(yaw))
  const p=camera.position
  if(canStand(p.x+dx,p.z)) p.x+=dx
  if(canStand(p.x,p.z+dz)) p.z+=dz
}
canvas.onpointerdown=e=>{
  if(!walking) return
  drag=e
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  if(!walking||drag?.pointerId!==e.pointerId) return
  yaw-=(e.clientX-drag.clientX)*.0048
  pitch=clamp(pitch-(e.clientY-drag.clientY)*.0048,-1.36,1.36)
  drag=e
}
canvas.onlostpointercapture=()=>drag=null
function joystick(e){
  const r=pad.getBoundingClientRect()
  const x=e.clientX-r.x-55, y=e.clientY-r.y-55
  const size=Math.max(40,Math.hypot(x,y))
  stick.x=x/size
  stick.z=y/size
  pad.firstElementChild.style.transform='translate('+stick.x*32+'px,'+stick.z*32+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joystick(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joystick(e)}
pad.onlostpointercapture=()=>{stick.x=stick.z=0;pad.firstElementChild.style.transform=''}
window.addEventListener('blur',()=>keys.clear())
window.addEventListener('keydown',e=>{
  if(busy||e.repeat||view!=='play')return
  const k=e.key.toLowerCase()
  keys.add(k)
  if(walking && ['escape','e'].includes(k)) explore(false)
  else if(!walking&&$('keepsake').hidden&&['a','s','w','d'].includes(k)){
    explore(true)
    keys.add(k)
  } else if(view==='play'&&!walking&&k==='e'&&choice?.count===1) choose(0)
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))

const hold=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function tween(duration,update) {
  return new Promise(resolve=>{transition={begin:performance.now(),duration,update,resolve}})
}
function setDoor(k){
  doors.forEach((door,i)=>door.position.x=-1.4+(i?1:-1)*(.56+1.038*k))
}

const targets={
  milk:['牛奶',1.861,1.087,1.155,.15],
  straw:['吸管',2.325,1.112,1.258,.143],
  phone:['拿起听筒',2.715,1.055,1.105,.242],
  redial:['重拨',2.774,1.044,1.024,.074],
  mud:['清理脚印',.03,.02,2.634,.45],
  camera:['拿起相机',1.54,1.063,1.29,.194],
  wallet:['翻看钱包',1.54,.973,1.29,.218],
  light:['点亮招牌',1.13,1.55,3.94,.28]
}

function showTarget(name){
  target=targets[name]
  $('pin').hidden=walking||!target
  if(!target||walking)return
  const [caption,x,y,z]=target
  camera.updateMatrixWorld()
  const pt=v(x,y,z).project(camera)
  $('pin').style.left=clamp((pt.x+1)*innerWidth/2,68,innerWidth-68)+'px'
  $('pin').style.top=clamp((1-pt.y)*innerHeight/2-innerHeight*.127,82,innerHeight*.57)+'px'
  $('pin').textContent=caption
}
function choose(i) {
  if(!choice||walking)return
  const {resolve}=choice
  choice=null
  busy=true
  $('speech').hidden=$('pin').hidden=$('walk').hidden=true
  resolve(i)
}
function say(who,line,buttons,pin) {
  $('play').hidden=$('speech').hidden=false
  $('walk').hidden=!$('keepsake').hidden
  $('speaker').textContent=who
  $('line').textContent=line
  const options=Array.isArray(buttons)?buttons:[buttons]
  $('actions').replaceChildren()
  options.forEach((action,i)=>{
    const b=document.createElement('button')
    b.textContent=action
    b.onclick=()=>choose(i)
    $('actions').append(b)
  })
  busy=false
  showTarget(pin)
  return new Promise(resolve=>{choice={resolve,pin,count:options.length}})
}
$('pin').onclick=()=>choose(0)
$('print').onclick=()=>choose(0)
canvas.onclick=e=>{
  if(busy||walking||!target||!choice)return
  const [,x,y,z,r]=target
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
  if(ray.ray.distanceToPoint(v(x,y,z))<r)choose(0)
}

function fade(text){
  $('fade').textContent=text
  $('fade').style.opacity=1
}
async function cut(title,setup){
  fade(title)
  await hold(620)
  setup()
  await hold(560)
  $('fade').style.opacity=0
  await hold(450)
}
function sound(key){
  if(key==='disconnect'){
    bell([425,425,425],.31,.058)
    return
  }
  const cues={
    door:[880,659],dial:[697,852,941,852],call:[784,988,784],
    light:[440,659],birthday:[392,493,587,740,659,587],end:[392,493,587,740,659,587,392]
  }
  bell(cues[key],key==='dial' ? .085 : .278,.102)
}
const {props}=stage
function phone(state){
  props.receiver.visible=state!=='held'
  props.ring(state==='ring'||state==='signal')
  if(state==='ring')bell([880,1090,880,1090],.133,.133)
}
const storeLights=scene.children.filter(item=>item.isLight).map(item=>[item,item.intensity])
function lights(on){
  const closing=current===7&&!on
  for(const [material,color] of shopSigns){
    material.color.copy(color)
    if(closing)material.color.multiplyScalar(.044)
  }
  for(const [lamp,intensity] of storeLights)lamp.intensity=on?intensity:intensity*.24
  props.power(on||closing)
  $('film').style.backgroundColor=on||closing?'transparent':'#07102596'
}
let displayTime,paid=false
function setClock(date,time,name){
  displayTime=date+'    '+time
  $('date').textContent=date+'　'+time
  $('chapterName').textContent=name
  shop.display(displayTime,paid)
}
async function scan(){
  paid=true
  shop.display(displayTime,true)
  bell([1180],.066,.125)
  await tween(670,k=>{
    shop.milk.position.x=1.861-.69*Math.sin(Math.PI*k)
    shop.milk.position.y=.934+.13*Math.sin(Math.PI*k)
  })
}
async function straw(index){
  const s=shop.straws[index]
  s.visible=true
  const end=s.position.clone()
  await tween(570,k=>{
    s.position.x=end.x+(.48-end.x)*(1-k)
    s.position.y=end.y+.175*Math.sin(k*Math.PI)
  })
  bell([690],.11,.05)
}
function draw(index){
  tags[index].visible=true
  $('receiptMark').textContent=index?'★':'☀'
  bell([440,659],.15,.08)
}
async function wipe(i) {
  await tween(720,k=>{
    const steps=props.mud.children
    steps.forEach((foot,j)=>foot.visible=j>=k*steps.length)
  })
  props.mud.visible=false
  props.mud.children.forEach(foot=>foot.visible=true)
  stage.shot('counter')
  await say('黄雨衣男孩',i?'我会擦。妈妈值班的时候，我就帮她擦走廊，那条走廊可长了。':'我把两只脚都放在这块地垫上。这样你就不用再拖一遍啦。','接过他手里的零钱')
}
const car=group(scene,0,-.1,10.91)
car.visible=false
box(car,0xece1c6,0,.68,0,4.33,.664,1.753)
box(car,0x183144,-.12,1.221,0,2.36,.558,1.554)
box(car,0xece1c6,-.12,1.511,0,2.384,.086,1.617)
box(car,0xece1c6,-.18,1.233,-.781,.107,.575,.03)
for(const side of [-1,1]){
  const x=side*1.358
  cyl(car,0x1a2430,x,.344,-.831,.345,.234).rotation.x=Math.PI/2
  cyl(car,0x7f888d,x,.344,-.957,.202,.026).rotation.x=Math.PI/2
  const color=side>0?0xffefb9:0xd33424
  box(car,light(color),side*2.095,.744,-.72,.182,.196,.369)
  glow(car,side*2.17,.751,-.92,2.55,1.84,color,.48)
}
for(let i=1;i<=12;i++){
  const digit=document.createElement('span')
  digit.style.left=50+Math.sin(i*Math.PI/6)*41+'%'
  digit.style.top=50-Math.cos(i*Math.PI/6)*41+'%'
  digit.textContent=i
  $('paperClock').append(digit)
}
async function waitTogether(activity){
  if(activity===0){
    $('minute').style.transform='rotate(-30deg)'
    showPrint('clock')
    await say('小宇','现在长针指着二。五分钟以后，它应该走到哪儿？',['指给他看三','指给他看四']).then(async index=>{
      if(index)await say('小宇','四？那要等两个五分钟了。先到三，好不好？','把长针拨到三')
    })
    $('minute').style.transform='rotate(0deg)'
    bell([440,554,659,740,880],.129,.046)
    await hold(910)
    putAway()
  }else{
    stage.shot('road')
    for(let i=0;i<2;i++){
      car.visible=true
      await tween(1740,t=>car.position.x=-10+24*t)
      car.visible=false
      if(!i)await say('小宇','白色的！车顶有道凹痕。下一辆要还是白的，就也算我的，好不好？','再等一辆')
    }
  }
  stage.shot('kid')
}
async function openDoor(){
  sound('door')
  await tween(580,setDoor)
  await tween(730,k=>setDoor(1-k))
}

const snap=$('snap')
let panning,shoot=null,offset=0
const snapshot=snap.getContext('2d')
snap.onpointerdown=e=>{
  panning=e.clientX
  snap.setPointerCapture(e.pointerId)
}
snap.onpointermove=e=>{
  if(panning===undefined)return
  offset=clamp(offset+(panning-e.clientX)*.002,-.35,.35)
  panning=e.clientX
}
snap.onlostpointercapture=()=>panning=undefined
function framePhoto(){
  const lens=shoot.lens
  lens.position.set(1.96+offset,1.208,1.72)
  lens.lookAt(1.96,1.165,2.841)
  renderer.render(scene,lens)
  snapshot.drawImage(canvas,0,0,snap.width,snap.height)
}
function picture(){
  offset=0
  $('finder').hidden=false
  return new Promise(resolve=>{
    shoot={resolve,lens:new T.PerspectiveCamera(55,1.5,.027,110)}
    framePhoto()
  })
}
$('shutter').onclick=()=>{
  if(!shoot)return
  framePhoto()
  $('photo').src=snap.toDataURL('image/jpeg',.96)
  $('finder').hidden=true
  $('flash').animate([{opacity:.94},{opacity:0}],{duration:610})
  bell([1220,470],.042,.17)
  shoot.resolve()
  shoot=null
}
function showPrint(type){
  $('keepsake').hidden=false
  $('print').className=type
  const hasPhoto=type==='new'||type==='worn'
  $('photo').hidden=$('stamp').hidden=!hasPhoto
  $('hand').hidden=type!=='back'
  $('paperClock').hidden=type!=='clock'
  $('ticket').hidden=type!=='slip'
  $('receipt').hidden=type!=='receipt'
  $('print').animate([{opacity:.4,transform:'rotateY(76deg)'},{opacity:1,transform:'rotateY(0deg)'}],{duration:410})
}
function putAway(){$('keepsake').hidden=true}

function slip(state){
  $('ink').textContent=state==='stored'?'断线寄存':'等候领取'
  showPrint('slip')
}
async function knock(count){
  const indicator=$('taps')
  indicator.replaceChildren()
  indicator.hidden=false
  for(let i=0;i<count;i++){
    tap(i===2?.13:.3)
    indicator.append(document.createElement('i'))
    await hold(318)
  }
  await hold(240)
  indicator.hidden=true
}
const chapters=[null,firstNight,night2,night3,night4,night5,night6,night7]
const titles=['','第二根吸管','没有颜色的画家','第二份半价','没有听众的歌手','星期三的陌生人','失物招领','最后一位客人']
const nightName=n=>'第'+'〇一二三四五六七'[n]+'夜'
const memory={}
const saveKey=n=>'zhaoxi.night.v1.'+n
for(let n=1;n<=7;n++){
  try{
    const entry=JSON.parse(localStorage.getItem(saveKey(n)))
    if(entry&&typeof entry.note==='string'&&typeof entry.item==='string') memory[n]=entry
  }catch{}
}
let current=Number(location.hash.match(/^#night([1-7])$/)?.[1])||1
let previewMode=location.hash==='#phone'
function titleCard(){
  $('chapter').replaceChildren(nightName(current),document.createElement('i'),titles[current])
  $('start').firstChild.textContent=previewMode?'重温来电':'开始值班'
}
titleCard()
$('selectNight').onclick=()=>{
  $('chapterList').replaceChildren()
  titles.slice(1).forEach((title,i)=>{
    const n=i+1
    const row=document.createElement('button')
    const num=document.createElement('small')
    const souvenir=document.createElement('em')
    num.textContent=nightName(n)
    souvenir.textContent=memory[n]?'✓ '+memory[n].item:'→'
    row.append(num,title,souvenir)
    row.onclick=()=>{
      current=n
      previewMode=false
      $('book').hidden=true
      titleCard()
      $('start').click()
    }
    $('chapterList').append(row)
  })
  $('book').hidden=false
}
$('dismiss').onclick=()=>$('book').hidden=true

async function puzzle(title,hint,mount){
  $('walk').hidden=$('speech').hidden=$('pin').hidden=true
  $('taskTitle').textContent=title
  $('taskHint').textContent=hint
  const root=$('puzzle')
  $('activity').hidden=false
  $('activity').scrollTop=0
  let cleanup
  try{
    return await new Promise(resolve=>{cleanup=mount(root,resolve)})
  }finally{
    if(typeof cleanup==='function')cleanup()
    root.replaceChildren()
    root.className=''
    root.removeAttribute('style')
    $('activity').hidden=true
  }
}
function finish(result){
  const taken=result===true
  if(current===1)result={item:taken?'合影':'小票',mark:tags[1].visible?'星星':'太阳',note:'窗边的两把椅子还挨在一起。'}
  if(!previewMode){
    memory[current]=result
    try{localStorage.setItem(saveKey(current),JSON.stringify(result))}catch{}
  }
  $('episode').textContent=nightName(current)+'　完'
  $('ending').querySelector('h2').textContent=result.ending||titles[current]
  $('after').textContent=result.note
  $('next').hidden=current===7
  $('next').textContent=current<7?'进入'+nightName(current)+'　→':''
  $('revisit').hidden=current!==1
  $('play').hidden=true
  view='end'
  $('ending').hidden=false

  $('revisit').textContent=taken?'再看一眼那张照片':'再看一眼那张小票'
  $('revisit').onclick=()=>{
    $('ending').hidden=true
    $('play').hidden=false
    showPrint(taken?'worn':'receipt')
    $('closePrint').hidden=false
    $('closePrint').onclick=$('print').onclick=()=>{
      $('closePrint').hidden=true
      putAway()
      $('play').hidden=true
      $('ending').hidden=false
      $('print').onclick=()=>choose(0)
    }
  }
  busy=false
}

function setSound(on){
  $('sound').setAttribute('aria-pressed',String(on))
  enableSound(on)
}
$('sound').onclick=()=>{
  soundChosen=true
  setSound($('sound').getAttribute('aria-pressed')!=='true')
}
$('fullscreen').onclick=async()=>{
  if(document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
if(!document.fullscreenEnabled) $('fullscreen').hidden=true

async function runChapter(){
  busy=true
  view='play'
  stage.shot('empty')
  const shot=name=>{
    stage.shot(name)
    if(name==='outside')rain.capture(camera)
  }
  const game={...stage,scene,memory,puzzle,say,cut,shot,clock:setClock,sound,hold,phone,straw,scan,draw,
    wipe,picture,showPrint,putAway,slip,knock,softenRain,lights,doors:openDoor,finish,waitTogether}
  const result=await chapters[current](game,previewMode)
  if(current!==1)finish(result)
}
$('next').onclick=()=>{
  if(busy||current>=7)return
  previewMode=false
  current++
  $('ending').hidden=true
  reset()
  runChapter()
}
$('start').onclick=async()=>{
  if(busy)return
  busy=true
  if(!soundChosen)setSound(true)
  view='enter'
  $('title').hidden=true
  bell([880,659],.3,.11)
  const orig=camera.position.clone()
  const from=camera.getWorldDirection(v()).multiplyScalar(12).add(orig)
  await tween(1460,k=>{
    camera.position.lerpVectors(orig,v(-1.4,1.54,4.89),k)
    camera.lookAt(from.clone().lerp(v(-1.4,1.5,-1),k))
    setDoor(clamp((k-.59)/.34,0,1))
    if(k>.72)$('fade').style.opacity=1
  })
  fade('')
  await hold(420)
  view='play'
  setDoor(0)
  rain.reflected.value=0
  $('fade').style.opacity=0
  await runChapter()
}
$('again').onclick=()=>{
  previewMode=false
  titleCard()
  $('ending').hidden=true
  $('title').hidden=false
  view='title'
  reset()
}
function reset(){
  lights(true)
  softenRain(false)
  stage.reset()
  paid=false
  tags.forEach(tag=>tag.visible=false)
  shop.display('2087.07.16    00:00',false)
  resize()
}
function render(){
  const dt=Math.min(.08,clock.getDelta())
  storyTime+=dt
  if(transition){
    const t=clamp((performance.now()-transition.begin)/transition.duration,0,1)
    transition.update(t*t*(3-2*t))
    if(t>=1){
      transition.resolve()
      transition=null
    }
  }
  if(walking)move(dt)
  stage.update(storyTime)
  rain.time.value=storyTime
  if(shoot)framePhoto()
  else renderer.render(scene,camera)
  requestAnimationFrame(render)
}
reset()
render()
$('waiting').hidden=true
