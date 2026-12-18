import * as T from 'three'
import {box, group, face, cyl, bake, shadow, light, print, label, word, glow} from './art.js'

const dark=0x1b2530, cream=0xffebc3, steel=0x596269
export function counter(scene){
  const o=group(scene)
  box(o,0x915532,2.34,.428,1.256,4.23,.856,.73)
  for(let i=0;i<25;i++) box(o,0xa26c46,.351+i*.165,.45,1.628,.156,.77,.013)
  box(o,dark,2.34,.839,1.256,4.25,.066,.78)
  box(o,0xe3c29a,2.34,.891,1.256,4.33,.063,.833)
  box(o,0x075753,2.34,.768,.874,4.25,.08,.05)
  box(o,0x171d25,2.34,.08,.885,4.25,.16,.038)
  shadow(o,2.29,.01,1.27,7.8,1.96)
  box(o,0x306868,1.598,.926,1.234,1.13,.006,.625)
  for(let i=0;i<4;i++) box(o,0x347372,1.598,.929,1.033+i*.135,1.1,.002,.005)
  // Register facing the clerk
  const pos=group(o,.674,.925,1.22)
  pos.rotation.y=-.242
  box(pos,dark,0,.048,0,.58,.096,.435)
  box(pos,steel,0,.207,.031,.113,.28,.105)
  box(pos,dark,0,.348,0,.575,.325,.066)
  box(pos,0xa6aba2,0,.081,-.259,.53,.094,.15)
  for(let i=0;i<10;i++){
    for(let j=0;j<3;j++) box(pos,i===0?0xf1794c:j===2?0x53978d:cream,(i-4.5)*.05,.14,-.313+j*.05,.042,.038,.042)
  }
  const screen=face(pos,new T.MeshBasicMaterial(),0,.348,-.035,.535,.281,Math.PI)
  const display=(date,paid,itemLabel='朝夕鲜奶                   × 1',statusText)=>{
    const isSale=Boolean(statusText)||date.startsWith('1998')||date.startsWith('2059')
    screen.material.map?.dispose()
    screen.material.dispose()
    screen.material=print(512,270,(c,w,h)=>{
      c.fillStyle='#09272a'
      c.fillRect(0,0,w,h)
      c.fillStyle='#18524d'
      c.fillRect(0,0,w,55)
      word(c,date,256,31,31,'#cdf7d6','Consolas')
      word(c,isSale?itemLabel:'朝夕便利店 · 24H',256,100,32,'#fdf1c8')
      word(c,'----------------------',256,145,35,'#568789','Consolas')
      word(c,statusText||(isSale?(paid?'已收款      ¥ 2.00':'合计      ¥ 2.00'):'夜 班 营 业 中'),256,208,44,'#ffcf7c')
    })
  }

  const can=group(o,2.325,.928,1.258)
  cyl(can,0xcc483e,0,.088,0,.075,.175,.065)
  cyl(can,cream,0,.149,0,.077,.031)
  cyl(can,0x681615,0,.177,0,.072,.006)
  for(let i=0;i<21;i++){
    const a=2.4*i
    const straw=cyl(can,i%3===0?0xef7147:cream,Math.sin(a)*.048,.227+.02*Math.sin(i),Math.cos(a)*.048,.0054,.159)
    straw.rotation.z=-Math.sin(a)*.19
  }
  shadow(o,2.325,.925,1.258,.4,.3)

  box(o,dark,3.085,1.018,1.365,.28,.19,.253)
  box(o,cream,3.085,1.122,1.36,.18,.016,.068)
  box(o,0x92512c,3.6,1.066,1.362,.54,.277,.26)
  box(o,0xd5ad70,3.6,1.066,1.221,.492,.234,.029)
  for(let i=0;i<10;i++) box(o,0x492b26,3.56+.029*i,1.066,1.2,.014,.189,.018)
  box(o,dark,3.45,1.101,1.199,.119,.068,.015)
  box(o,light(0xffb461),3.45,1.101,1.189,.09,.03,.008)
  cyl(o,dark,3.45,1.001,1.19,.038,.055).rotation.x=Math.PI/2
  face(o,label('收银处   CHECK OUT','#006757','#ffeabd',640,150,67),1.544,2.43,1.338,1.37,.327)
  box(o,dark,1.544,2.43,1.299,1.398,.35,.063)
  for(const x of [.99,2.09]) cyl(o,dark,x,3,1.3,.006,.84)

  bake(o)
  const milk=group(scene,1.861,.934,1.155)
  const shell=group(milk)
  box(shell,cream,0,.112,0,.137,.224,.134)
  const milkLabel=print(240,384,(c,w,h)=>{
    c.fillStyle='#fff4ca'
    c.fillRect(0,0,w,h)
    c.fillStyle='#167590'
    c.fillRect(0,32,w,122)
    word(c,'纯牛奶',120,95,62,'#f8f8e4')
    word(c,'M I L K',120,191,35,'#167590','Arial')
    c.fillStyle='#e99134'
    c.beginPath()
    c.arc(165,268,42,0,7)
    c.fill()
    for(let i=0;i<2;i++){
      c.fillStyle=i?'#258475':'#69aa84'
      c.beginPath()
      c.ellipse(221*i,410,240,155,0,0,7)
      c.fill()
    }
    word(c,'朝 夕 牧 场',119,340,32,'#ffffd9')
  })
  for(let i=0;i<4;i++) face(shell,milkLabel,Math.sin(i*Math.PI/2)*.069,.112,Math.cos(i*Math.PI/2)*.069,.138,.225,i*Math.PI/2)
  for(let side of [-1,1]) box(shell,0x228ca4,0,.249,side*.036,.14,.099,.009).rotation.x=-side*.817
  box(shell,cream,0,.288,0,.14,.026,.009)
  shadow(shell,0,.001,0,.35,.31)
  function makeStraw(side){
    const s=group(milk,side*.038,.26,-.01)
    s.rotation.z=-.21*side
    cyl(s,cream,0,.081,0,.0058,.187)
    for(let i=0;i<5;i++) cyl(s,side===1?0xe75437:0x3db5c3,0,.043+i*.028,0,.006,.011)
    cyl(s,cream,side*.026,.186,0,.0059,.063).rotation.z=-1.19*side
    return s
  }
  const straws=[makeStraw(1),makeStraw(-1)]
  milk.rotation.y=-.26
  glow(o,.68,1.24,1.039,.92,.56,0x8bffe6,.088)
  return {milk,straws,display}
}
