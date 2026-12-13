import * as T from 'three'
import {group, box, cyl, mesh, face, light, word, glow, shadow, bake, label, print, texture} from './art.js'

const black=0x162431, frame=0x3b484b, ivory=0xf5dbac, wood=0xa05b32
const teal=0x00726c, red=0xbd4229
const mint=light(0x58f8d6), warm=light(0xfff1c0)

function logo(c,x,y,s) {
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  c.beginPath()
  c.arc(0,0,1,Math.PI,2*Math.PI)
  c.fillStyle='#f36022'
  c.fill()
  c.fillStyle='#00816f'
  c.fillRect(-1.08,.1,2.16,.21)
  c.fillRect(-.78,.43,1.56,.18)
  c.fillRect(-.4,.72,.8,.14)
  c.restore()
}

function banner() {
  return print(2048,224,(c,w,h)=>{
    c.fillStyle='#fff1be'
    c.fillRect(0,0,w,h)
    for(const [i,color] of ['#ff632f','#ffb11a','#009583'].entries()){
      c.fillStyle=color
      c.fillRect(0,33+i*53,w,45)
    }
    c.fillStyle='#fff1be'
    c.fillRect(510,0,1060,h)
    logo(c,634,119,95)
    word(c,'朝夕便利店',1066,99,122,'#074e4a')
    word(c,'Z H A O X I     ·     M A R T',1080,188,32,'#b04b21','Arial')
    word(c,'24',1480,91,108,'#f45724','Arial')
    word(c,'小 时',1480,172,39,'#ed5926')
  })
}

function pot(o,x,y,z,size) {
  const base=group(o,x,y,z)
  base.scale.setScalar(size)
  cyl(base,0x934035,0,.15,0,.19,.29,.13)
  cyl(base,0xce7445,0,.28,0,.204,.057)
  cyl(base,0x392c2a,0,.31,0,.185,.014)
  const leaf=new T.SphereGeometry(1,8,6)
  for(let i=0;i<26;i++){
    const angle=i*2.4
    const r=.09+.007*i
    const m=mesh(base,leaf,[0x33724f,0x1b4744,0x6a9747,0x558343][i%4],
      Math.cos(angle)*r,.69-r+Math.sin(i*7)*.06,Math.sin(angle)*r)
    m.scale.set(.05,.18+.15*Math.cos(i*5)**2,.065)
    m.rotation.order='YXZ'
    m.rotation.y=-angle+Math.PI/2
    m.rotation.x=r*5
  }
  shadow(base,0,.009,0,.98,.88)
}

function posters(o) {
  const posters = [['夏日冰饮','#008888','柠 檬 汽 水','¥ 3.50'],['手作饭团','#bb3c29','早 安 计 划','第 2 件 半 价'],
    ['关东煮','#c06521','暖 心 新 品','每 串 1 元']]
  posters.forEach(([s,color,small,price],i)=>{
    const mat=print(384,520,(c,w,h)=>{
      c.fillStyle='#ffe8b7'
      c.fillRect(0,0,w,h)
      c.fillStyle=color
      c.fillRect(8,8,w-16,h-16)
      word(c,small,192,62,33,'#ffe2a4')
      word(c,s,192,140,72,'#fff9d9')
      c.fillStyle='#ffda73'
      c.beginPath()
      c.arc(192,304,103,0,Math.PI*2)
      c.fill()
      c.save()
      c.translate(192,304)
      c.rotate(-.24)
      if(i===1) {
        c.lineJoin='round'
        c.strokeStyle=c.fillStyle='#fffade'
        c.lineWidth=34
        c.beginPath()
        c.moveTo(0,-80)
        c.lineTo(-81,50)
        c.lineTo(81,50)
        c.closePath()
        c.fill()
        c.stroke()
        c.fillStyle='#223331'
        c.fillRect(-32,-12,64,80)
      } else if(i===0) {
        c.fillStyle='#ffffdb'
        c.fillRect(-55,-81,110,163)
        c.fillStyle='#1fb2bb'
        c.fillRect(-55,-67,110,135)
        word(c,'SODA',0,1,31,'#ffefb8','Arial')
      } else {
        c.fillStyle='#9b592d'
        c.fillRect(-6,-111,12,245)
        for(let j=-1;j<=1;j++){
          c.beginPath()
          c.arc(0,60*j,38,0,Math.PI*2)
          c.fillStyle=['#f7ecc8','#cc6030','#fcf1cb'][j+1]
          c.fill()
        }
      }
      c.restore()
      word(c,price,192,464,39,'#ffffdc')
    })
    const x=[-4.28,3.6,4.36][i]
    face(o,mat,x,1.51,4.038,.67,.91)
    face(o,mat,x,1.51,3.97,.67,.91,Math.PI)
  })
}

function vending(o) {
  const v=group(o,5.67,-.12,3.49)
  box(v,black,0,.09,0,1.14,.18,.76)
  box(v,0xcf3826,0,1.12,0,1.25,2.06,.81)
  box(v,black,0,1.56,.416,1.16,1.037,.03)
  box(v,light(0xcaffff),0,1.56,.44,1.096,.98,.025)
  for(let i=0;i<3;i++){
    const y=1.24+i*.32
    box(v,0x31536a,0,y-.11,.508,1.09,.075,.126)
    for(let j=0;j<8;j++){
      const x=-.46+j*.13
      const mat=light([0xfa5326,0x52bdca,0xffff99,0x1078be,0x47aa68,0xe24169,0xffad33][(i*3+j)%7])
      cyl(v,mat,x,y+.035,.511,.046,.191)
      cyl(v,warm,x,y+.024,.511,.047,.048)
      cyl(v,frame,x,y+.14,.511,.033,.02)
      box(v,mint,x,y-.115,.577,.069,.022,.016)
    }
  }
  box(v,black,.382,.836,.42,.36,.25,.06)
  box(v,mint,.36,.864,.456,.17,.046,.02)
  box(v,black,0,.319,.44,.9,.213,.05)
  face(v,label('冷たい  DRINKS','#ca3428','#fff6db',512,150,64),-.2,.76,.42,.71,.26)
  glow(v,.04,1.5,.86,2.8,2.1,0x6cddff,.22)
}

// Interior fittings and the building envelope
export function buildStore(scene) {
  const o=group(scene)
  const tile=texture(256,256,(c,w,h)=>{
    c.fillStyle='#aa927c'
    c.fillRect(0,0,w,h)
    c.fillStyle='#eddfc7'
    c.fillRect(1,1,w-2,h-2)
    for(let i=0;i<2500;i++){
      c.fillStyle='rgba(100,55,24,0.084)'
      c.fillRect(Math.random()*256,Math.random()*256,2,2)
    }
  })
  tile.wrapS=tile.wrapT=T.RepeatWrapping
  tile.repeat.set(20,16)
  const floor=new T.MeshStandardMaterial({map:tile,roughness:.58})
  face(o,floor,0,0,0,10,8).rotation.x=-Math.PI/2
  box(o,frame,0,-.115,0,10,.22,8)
  box(o,0xeee0c8,0,3.51,0,10,.14,8)
  box(o,ivory,0,1.73,-4,10,3.46,.13)
  for(const side of [-1,1]){
    box(o,ivory,4.98*side,1.72,0,.12,3.44,8)
    box(o,0x26333c,5.08*side,1.75,0,.1,3.5,8)
    for(const y of [2.72,2.81]) box(o,y===2.72?teal:red,side*4.91,y,0,.02,.065,8)
    box(o,wood,side*4.91,.11,0,.03,.21,8)
  }
  for(let x=-4.8;x<=4.9;x+=.8) box(o,0xb5a593,x,3.433,0,.012,.011,8)
  for(let z=-4;z<4;z+=.8) box(o,0xb5a593,0,3.433,z,10,.011,.012)
  for(const x of [-3,0,3]){
    for(const z of [-2.35,.4,2.86]){
      box(o,0xbeb9a3,x,3.387,z,2.34,.075,.44)
      for(const dz of [-.104,.104]) box(o,warm,x,3.33,z+dz,2.22,.067,.11)
      glow(o,x,3.24,z,3,.69,0xffdc85,.26)
    }
  }

  // Lightbox and enamel trim
  box(o,black,0,3.99,0,10.46,1.18,8.77)
  box(o,0x304051,0,4.61,0,10.62,.13,8.93)
  box(o,frame,0,3.37,4.18,10.56,.084,.64)
  face(o,banner(),0,4,4.398,10.44,1.044)
  for(const side of [-1,1]){
    box(o,light(0xffd789),side*5.235,4,0,.02,1.044,8.77)
    for(const [i,col] of [0xff5729,0xffb115,0x009888].entries())
      box(o,light(col),side*5.254,4.26-i*.249,0,.019,.211,8.77)
  }
  for(let x=-4;x<=4;x+=2){
    glow(o,x,4.04,4.61,3.94,2.15,0xff9e42,.24)
    box(o,warm,x,3.29,4.19,1.8,.05,.09)
  }
  const rooftop=group(o,-4.24,0,4)
  box(rooftop,frame,0,4.94,0,.113,2.1,.1)
  box(rooftop,black,0,5.47,0,1.04,1.38,.249)
  face(rooftop,print(320,420,c=>{
    c.fillStyle='#ffeeba'
    c.fillRect(0,0,320,420)
    logo(c,160,132,113)
    c.fillStyle='#e94c23'
    c.fillRect(0,263,320,157)
    word(c,'24H',162,346,127,'#fffacc','Arial')
  }),0,5.47,.132,1,1.31)
  glow(rooftop,0,5.5,.4,2.8,2.8,0xff8d3c,.32)

  // Glass storefront with sliding doors
  const glass=new T.MeshBasicMaterial({color:0x438190,transparent:true,opacity:.08,depthWrite:false})
  for(const [x,w] of [[-3.78,2.41],[2.39,5.23]]){
    box(o,0x464b47,x,.258,4,w,.51,.137)
    box(o,0x122333,x,.1,4.08,w,.13,.05)
    box(o,frame,x,.55,4,w,.078,.141)
    box(o,glass,x,1.87,4,w,2.55,.035)
    box(o,teal,x,1.011,4,w,.115,.072)
    box(o,red,x,1.101,4,w,.033,.072)
  }
  for (const x of [-4.94,-3.61,-2.56,-.24,1.48,3.21,4.94]) {
    box(o,black,x,1.67,4,.089,3.34,.112)
    box(o,0x705e4d,x,1.67,4.061,.022,3.34,.01)
  }
  box(o,frame,0,3.02,4,10,.084,.14)
  box(o,black,-1.4,2.96,4,2.43,.22,.29)
  box(o,black,-1.4,2.8,4.091,.26,.084,.21)
  box(o,mint,-1.4,2.79,4.2,.038,.021,.01)
  const doors=[-1,1].map(side=>{
    const d=group(scene,-1.4+side*.56,0,4.107)
    box(d,glass,0,1.425,0,1.07,2.85,.026)
    for(const x of [-.541,.541]) box(d,frame,x,1.425,0,.043,2.85,.048)
    for(const y of [.08,2.812]) box(d,frame,0,y,0,1.113,.095,.068)
    box(d,teal,0,1,0,1.113,.112,.055)
    box(d,red,0,1.1,0,1.113,.03,.055)
    face(d,label('自动门  AUTO','#124446','#ffebb7',512,148,78),0,1.284,.019,.42,.118)
    return d
  })
  face(o,label('营 业 中  ·  OPEN','#e84d24','#fff8bb',512,120,55),-2.979,1.76,4.07,.78,.189)
  box(o,0x214946,-1.4,.007,3.37,2.42,.014,1.13)
  posters(o)
  vending(o)
  pot(o,4.638,-.115,4.59,1.43)
  pot(o,3.943,-.115,4.64,.93)
  pot(o,-4.562,-.115,4.6,1.34)
  pot(o,-2.971,-.115,4.8,.84)
  for(const x of [-4.68,-3.95,3.08,6.465]){
    cyl(o,0xbc5530,x,.266,5.39,.056,.77)
    cyl(o,warm,x,.51,5.39,.057,.068)
    cyl(o,black,x,-.07,5.39,.13,.087)
  }

  // Window seats and employee lockers
  box(o,wood,1.93,.806,3.657,4.063,.088,.58)
  for(const x of [.34,1.613,2.301,3.52]){
    cyl(o,frame,x,.404,3.634,.037,.8)
    cyl(o,black,x,.04,2.976,.184,.057)
    cyl(o,frame,x,.319,2.976,.041,.57)
    cyl(o,wood,x,.615,2.976,.202,.082)
    cyl(o,teal,x,.673,2.976,.202,.065)
    shadow(o,x,.011,2.976,.99,.84)
  }
  for(let x=0;x<4;x++) {
    for(let y=0;y<4;y++){
      const z=-2.715+x*.425, cy=.41+y*.411
      box(o,0x4d3e34,4.78,cy,z,.36,.41,.425)
      box(o,0x957452,4.583,cy,z,.045,.39,.408)
      box(o,black,4.542,cy,z+.14,.043,.1,.032)
      box(o,ivory,4.551,cy+.082,z-.04,.02,.07,.129)
    }
  }
  bake(o)
  return doors
}
