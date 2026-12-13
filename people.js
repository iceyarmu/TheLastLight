import * as THREE from 'three'

const globe = new THREE.SphereGeometry(1, 32, 22)
const colors = new Map()
const wardrobe = {
  kid:         {skin:0xffca9d, hair:0x43261e, coat:0xffb415, cuff:0xdd7c14, child:true},
  mother:      {skin:0xffc899, hair:0x6d3928, coat:0xf2f7f5, cuff:0x37af9a, lashes:true},
  visitor:     {skin:0xd98f5d, hair:0x442631, coat:0x24747b, cuff:0x17505f},
  adult:       {skin:0xeeb88d, hair:0x241c23, coat:0xae6936, cuff:0x68392b},
  youngArtist: {skin:0xd98f5d, hair:0x442631, coat:0x58bcb4, cuff:0xffd375, child:true},
  elder:       {skin:0xeaba94, hair:0xe1d8c7, coat:0x6c856a, cuff:0x344441, gray:true},
  girl:        {skin:0xffc69b, hair:0x4c2520, coat:0xf09b4a, cuff:0xac4927, lashes:true},
  owner:       {skin:0xf4b88f, hair:0x4c2520, coat:0xfff1da, cuff:0x8c3c2b, lashes:true},
  singer:      {skin:0xe7a778, hair:0x2f1e26, coat:0x365777, cuff:0x233149},
  daughter:    {skin:0xf2b48c, hair:0x2f1e26, coat:0x8f5164, cuff:0xe6a794, lashes:true},
  regular:     {skin:0xdca27a, hair:0x74737a, coat:0x455665, cuff:0x263039, gray:true},
  reader:      {skin:0xffc699, hair:0x2e252d, coat:0x4c6c92, cuff:0x364468, lashes:true},
  linMother:   {skin:0xfcc49a, hair:0x523634, coat:0xb54845, cuff:0x762634, lashes:true},
}

function paint(color) {
  if (color.isMaterial) return color
  if (!colors.has(color)) colors.set(color, new THREE.MeshStandardMaterial({ color }))
  return colors.get(color)
}

function group(parent, x, y, z) {
  const node = new THREE.Group()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}

function part(parent, geometry, color, x, y, z) {
  const mesh = new THREE.Mesh(geometry, paint(color))
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

function oval(parent, color, x, y, z, width, height, depth) {
  const mesh = part(parent, globe, color, x, y, z)
  mesh.scale.set(width, height, depth)
  return mesh
}

function line(parent, color, radius, points) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
  return part(parent, new THREE.TubeGeometry(curve, points.length * 5, radius, 8), color, 0, 0, 0)
}

// A profile follows the outside of the garment from hem to collar.
function garment(parent, color, depth, profile) {
  const shape = profile.map(([y, radius]) => new THREE.Vector2(radius, y))
  const mesh = part(parent, new THREE.LatheGeometry(shape, 48), color, 0, 0, 0)
  mesh.scale.z = depth
  return mesh
}

// The track follows the cheek under the glasses. A moving drop reveals
// the wet surface behind it, then slips beneath the chin.
function tearTrack(parent, sign, surface) {
  const water = new THREE.MeshBasicMaterial({
    color: 0x9cdefe, transparent: true, opacity: .64, depthWrite: false
  })
  const reflection = new THREE.MeshBasicMaterial({
    color: 0xfffcf2, transparent: true, opacity: .95, depthWrite: false
  })
  const track = group(parent, 0, 0, 0)
  const path = []
  for (let i=0; i<=12; i++) {
    const t = i/12
    const x = sign * (.089 + .014 * Math.sin(Math.PI*t) - .01*t*t)
    const y = -.026 - t*.137
    path.push([x,y,surface(x,y)+.002])
  }
  const pool = oval(track, water, ...path[0], .023, .007, .008)
  pool.rotation.y = sign*.43
  const glint = oval(track, reflection, path[0][0]-.003, -.024, path[0][2]+.008, .011,.002,.002)
  glint.rotation.y = pool.rotation.y
  const trail = line(track, water, .0037, path)
  const curve = trail.geometry.parameters.path
  const drop = group(track,0,0,0)
  oval(drop, water, 0,0,0, .0095,.014,.01)
  oval(drop, reflection, -.003,.005,.009, .0034,.005,.002)
  oval(drop, reflection, .003,-.008,.007, .0025,.002,.002)
  return (mood, elapsed) => {
    const falling = mood === 'cry'
    const drying = mood === 'recover'
    track.visible = falling || drying || mood === 'choke'
    if (!track.visible) return
    const fill = THREE.MathUtils.smoothstep(elapsed,0,1.1)
    const strength = falling ? 1 : drying ? 1-.73*fill : .38+.52*fill
    water.opacity = strength*.6
    reflection.opacity = strength
    const t = Math.max(0,elapsed - (sign === 1 ? .21 : .71))
    const progress = drying ? 1 : falling ? THREE.MathUtils.smoothstep(t,0,1.83) : 0
    const { tubularSegments, radialSegments } = trail.geometry.parameters
    const sections = Math.floor(progress*tubularSegments)
    trail.geometry.setDrawRange(0,6*radialSegments*sections)
    drop.visible = falling && t>0 && t<2.1
    if (drop.visible) {
      curve.getPointAt(progress,drop.position)
      drop.position.y -= Math.pow(Math.max(0,t-1.83),2)*3.2
      drop.scale.setScalar(.6+.5*THREE.MathUtils.smoothstep(t,0,.56))
    }
  }
}

function face(parent, role, skin) {
  const {child:kid, lashes:mother, gray} = wardrobe[role]
  const rx = .208, ry = .198, rz = .19
  const position = (x, y) => rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (y / ry) ** 2))
  const geometry = new THREE.SphereGeometry(1, 96, 64)
  const tint = new THREE.Color()
  const blush = new THREE.Color(kid || mother ? 0xff8171 : 0xe79977)
  const base = new THREE.Color(skin)
  const vertices = geometry.attributes.position
  const gradient = []
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i)
    const distance = ((Math.abs(x) - .59) / .21) ** 2 + ((y + .23) / .14) ** 2
    tint.copy(base).lerp(blush, z > 0 ? .95 * Math.exp(-distance) : 0)
    tint.multiplyScalar(1 - .17 * Math.max(0, y - .18))
    gradient.push(tint.r, tint.g, tint.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(gradient, 3))
  const cheeks = part(parent, geometry, new THREE.MeshStandardMaterial({ vertexColors: true }), 0, 0, 0)
  cheeks.scale.set(rx, ry, rz)

  const dark = 0x271720
  const glint = new THREE.MeshBasicMaterial({ color: 0xfff9df })
  const eyes = []
  const brows = []
  for (const sign of [-1, 1]) {
    const x = .083 * sign
    const eye = group(parent, x, -.006, position(x, -.006) + .001)
    eye.rotation.y = .384 * sign
    eyes.push(eye)
    oval(eye, dark, 0, 0, 0, .022, kid || mother ? .032 : .026, .009)
    if (mother) {
      line(eye, dark, .003, [[0, .026, .005], [.017 * sign, .022, .005], [.03 * sign, .028, .004]])
    }
    oval(eye, 0x905136, 0, -.012, .005, .017, .011, .004)
    oval(eye, 0x201720, 0, .003, .006, .017, .018, .006)
    oval(eye, glint, -.006, .011, .012, .006, .006, .002)
    oval(eye, glint, .009, -.012, .009, .0028, .0028, .002)

    const brow = group(parent, x, .053, position(x, .053))
    brow.rotation.y = eye.rotation.y
    brow.rotation.z = sign * (kid ? -.21 : -.07)
    brows.push(brow)
    const eyebrow = gray ? 0x80716b : mother ? 0x743b27 : 0x422424
    line(brow, eyebrow, kid || mother ? .005 : .008,
      [[-.026, 0, 0], [0, .006, 0], [.026, 0, 0]])

    oval(parent, skin, sign * .203, -.025, .016, .038, .047, .033)
    oval(parent, 0xe78267, sign * .216, -.025, .041, .015, .026, .009)
    if (mother) oval(parent, 0xfff3c6, sign * .216, -.056, .041, .012, .013, .011)
    if (gray || role==='linMother') {
      for (const shift of [0,.013]){
        const crease = [[.116,-.036],[.132,-.033],[.144,-.026]]
        line(parent,0xc67f5b,.0018,crease.map(([a,b])=>[a*sign,b-shift,position(a,b-shift)]))
      }
    }
    if (role==='girl' || role==='owner') {
      for (const [fx,fy] of [[.125,-.036],[.138,-.048],[.114,-.054]]) {
        oval(parent,0xad573b,fx*sign,fy,position(fx,fy),.003,.003,.003)
      }
    }
  }
  // The small mole and the asymmetric fringe are visible in both eras.
  if (role === 'kid' || role === 'adult') oval(parent, 0x692b24, -.124, -.05, position(.124, -.05), .005, .005, .005)
  const nose = kid || mother ? .014 : .021
  oval(parent, 0xffaf85, 0, -.035, .186, nose * 1.17, nose, nose)
  const mouth = group(parent, 0, -.082, position(0,-.082) + .003)
  const lip = mother ? 0xb03a31 : 0x7a3831
  const smile = line(mouth, lip, .004, [[-.028,.006,.002], [0,0,.003], [.028,.006,.002]])
  const frown = line(mouth, lip, .003, [[-.022,-.006,-.004], [0,0,0], [.022,-.006,-.004]])
  const sip = oval(mouth, lip, 0, 0, 0, .01, .008, .003)
  if (['adult','regular','reader','elder'].includes(role)) {
    const frame = {regular:0x202b33, reader:0xa3442e, elder:0xb48845, adult:0x332731}[role]
    for (const sign of [-1, 1]) {
      const rim = part(parent, new THREE.TorusGeometry(.065, .004, 10, 64), frame, sign * .08, -.003, .195)
      rim.rotation.y = sign * .24
      rim.scale.y = {regular:.65, reader:1, elder:.79, adult:.87}[role]
      line(parent, frame, .0035, [[sign * .14, .01, .18], [sign * .197, .018, .096], [sign * .215, .022, -.025]])
    }
    line(parent, frame, .004, [[-.019, .012, .209], [0, .018, .212], [.019, .012, .209]])
  }
  const tears = role === 'adult' ? [-1,1].map(sign=>tearTrack(parent,sign,position)) : []
  return { eyes, brows, mouth, smile, frown, sip, tears }
}

function cap(parent, role) {
  const {hair} = wardrobe[role]
  const uniform = 0xffb813
  const trim = 0xdf7922
  oval(parent, hair, 0, .012, -.062, .219, .204, .172)
  for (const sign of [-1, 1]) {
    oval(parent, hair, .177 * sign, .056, .079, .037, .091, .033).rotation.z = sign * .3
    oval(parent, hair, .144 * sign, .095, .109, .037, .077, .032).rotation.z = sign * .53
  }
  for (const [x, y, angle] of [[-.095, .119, -.53], [-.033, .11, -.48], [.035, .129, -.56], [.09, .119, .63]]) {
    oval(parent, hair, x, y, .158 - Math.abs(x) * .18, .04, .071, .03).rotation.z = angle
  }
  if (role === 'mother') {
    oval(parent, hair, 0, -.057, -.146, .222, .161, .117)
    oval(parent, hair, 0, -.091, -.238, .108, .101, .096)
    oval(parent, hair, -.101, .128, .117, .105, .069, .064).rotation.z = .41
    oval(parent, hair, .124, .109, .101, .092, .068, .051).rotation.z = -.57
    const flower = group(parent, .167, .084, .157)
    flower.rotation.y = .65
    for (let i=0;i<5;i++) {
      const t=i*Math.PI*2/5
      oval(flower, 0xffecad, .015*Math.sin(t), .015*Math.cos(t), 0, .01, .012, .008)
    }
    oval(flower, 0xf89b19, 0, 0, .007, .01, .01, .009)
    const cap = group(parent, 0,.136,-.01)
    cap.rotation.x = -.09
    garment(cap, 0xfafefc, .77, [[0,.165],[.016,.166],[.113,.19],[.118,.188],[.119,0]])
    garment(cap, 0x36b7a4, .77, [[.076,.183],[.094,.188]])
  } else if (role === 'visitor' || role === 'youngArtist') {
    for (let i=0;i<10;i++) {
      const t=i*.55
      oval(parent,hair,.171*Math.cos(t),.121+.017*Math.sin(i*3),.137*Math.sin(t),.062,.074,.065)
    }
    const hat=group(parent,0,.14,0)
    hat.rotation.z=.155
    garment(hat,0xb23b33,.94,[[0,.197],[.03,.239],[.084,.247],[.118,.176],[.133,.01]])
    garment(hat,0x6d282d,.94,[[-.019,.202],[.012,.212]])
    oval(hat,0xa13932,0,.14,0,.011,.022,.011)
    if(role==='visitor'){
      for (const sign of [-1,1]) oval(parent,hair,sign*.024,-.062,.179,.031,.009,.01).rotation.z=sign*-.32
    } else {
      oval(hat,0xffe295,-.126,.034,.191,.022,.022,.011)
    }
  } else if (role === 'adult') {
    oval(parent,hair,-.055,.16,.038,.167,.082,.109).rotation.z=.17
    oval(parent,hair,.096,.155,.02,.117,.073,.108).rotation.z=-.23
    oval(parent,hair,-.068,.156,.117,.128,.062,.065).rotation.z=.32
  } else if (role === 'kid') {
    garment(parent, uniform, .986, [
      [.092, .223], [.11, .249], [.15, .231], [.182, .215], [.213, .182], [.237, .131], [.25, 0]
    ])
    garment(parent, trim, .986, [[.12, .247], [.125, .245]])
    garment(parent, uniform, .99, [[.108, .196], [.075, .293], [.08, .297], [.086, .295], [.125, .239]])
    garment(parent, 0xffda5c, .99, [[.075, .294], [.079, .298], [.084, .296]])
    oval(parent, trim, 0, .249, 0, .021, .009, .021)
    for (const [x, y, z, size] of [[.147, .09, .246, .009], [.164, .098, .217, .005], [-.077, .16, .216, .006]]) {
      oval(parent, 0xfff4b9, x, y, z, size, size * .68, size)
    }
  } else {
    hairStyle(parent,role,hair)
  }
}

function hairStyle(parent, role, hair) {
  if (role === 'elder') {
    oval(parent,0x5a4439,0,.152,0,.26,.063,.217)
    oval(parent,0x816349,0,.194,-.011,.226,.084,.194)
    garment(parent,0x4e352b,.9,[[.152,.228],[.184,.226]])
    for(const sign of [-1,1]){
      oval(parent,hair,sign*.035,-.061,.178,.043,.012,.012).rotation.z=-sign*.23
    }
    oval(parent,hair,0,-.15,.112,.065,.042,.037)
  } else if (role === 'regular') {
    oval(parent,hair,.07,.155,.062,.151,.066,.115).rotation.z=-.19
    oval(parent,0xb1aea5,-.08,.153,.092,.12,.074,.075).rotation.z=.37
    for(const sign of [-1,1]){
      oval(parent,0xaca9a6,sign*.187,.036,.065,.039,.082,.051).rotation.z=.3*sign
    }
  } else if(role === 'singer'){
    for(let i=0;i<11;i++){
      const t=i*.55
      oval(parent,hair,.16*Math.sin(t),.14+.02*Math.cos(5*i),.139*Math.cos(t),.071,.086,.058).rotation.z=-.4
    }
    line(parent,hair,.015,[[.12,.11,.145],[.078,.125,.179],[.064,.087,.182],[.051,.071,.17]])
    oval(parent,hair,0,-.16,.105,.035,.027,.024)
  } else {
    oval(parent,hair,0,-.038,-.12,.227,.202,.121)
    oval(parent,hair,-.073,.144,.102,.142,.074,.061).rotation.z=.36
    oval(parent,hair,.122,.121,.093,.092,.066,.06).rotation.z=-.51
    if (role === 'reader' || role === 'daughter') {
      const length=role==='reader'?.13:.212
      for(const sign of [-1,1]) {
        oval(parent,hair,.186*sign,.031-length*.5,.027,.057,length,.094).rotation.z=sign*.08
      }
      if(role==='reader'){
        for(const y of [.078,.101]){
          oval(parent,0xffc15a,-.159,y,.147,.038,.006,.01).rotation.z=.67
        }
      }
    } else {
      oval(parent,hair,.062,.14,-.181,.117,.117,.099)
      if(role==='girl'||role==='owner'){
        if(role==='owner') {
          garment(parent,0x9d382c,.95,[[.143,.22],[.183,.207],[.235,.163],[.249,0]])
          garment(parent,0xfada98,.954,[[.146,.221],[.158,.219]])
        }
        const pin=group(parent,.164,.09,.159)
        pin.rotation.y=.59
        oval(pin,0xe33425,0,0,0,.029,.023,.018)
        for(const s of [-1,1]){
          oval(pin,0x7eab49,s*.011,.022,.008,.014,.006,.006).rotation.z=s*.45
        }
      } else {
        for(const s of [-1,1]){
          oval(parent,0xb9987c,.187*s,.047,.098,.013,.065,.027).rotation.z=s*.36
        }
      }
    }
  }
}

function accessories(parent, role) {
  if(role==='singer' || role==='daughter') {
    if(role==='singer'){
      // Guitar and woven strap.
      const guitar=group(parent,0,.672,-.229)
      guitar.rotation.z=-.57
      oval(guitar,0x844423,0,0,0,.148,.194,.048)
      oval(guitar,0x844423,0,.179,0,.108,.135,.048)
      part(guitar,new THREE.BoxGeometry(.05,.53,.032),0x6a3528,0,.512,0)
      part(guitar,new THREE.BoxGeometry(.07,.14,.034),0xaa6834,0,.8,0)
      for (const side of [-1,1]) {
        for (const y of [.754,.799,.844]) {
          oval(guitar,0xe8c175,.044*side,y,0,.021,.009,.011)
        }
      }
      line(parent,0xad5734,.018,[[.165,.45,.081],[.023,.643,.155],[-.129,.847,.115],[-.145,.864,-.129]])
    }
    // Both father and daughter wear the musical note.
    const note = group(parent,.105,.749,.157)
    const gold=0xffcf77
    oval(note,gold,0,0,0,.016,.011,.006)
    line(note,gold,.003,[[.013,.001,0],[.013,.046,0],[.033,.041,0]])
  }
  if(role==='owner'){
    part(parent,new THREE.BoxGeometry(.214,.22,.019),0xad4133,0,.646,.155)
    for(const s of [-1,1]){
      line(parent,0xad4133,.011,[[.082*s,.75,.16],[.115*s,.85,.131],[.147*s,.866,-.053]])
    }
    line(parent,0xffce92,.006,[[-.099,.728,.169],[.099,.728,.169]])
  }
  if(role==='reader'||role==='linMother'||role==='regular'){
    const scarf={reader:0xd29741,linMother:0xeec8a1,regular:0x426659}[role]
    oval(parent,scarf,0,.862,.089,.152,.058,.087)
    oval(parent,scarf,.051,.778,.163,.044,.113,.021).rotation.z=.376
    oval(parent,scarf,-.032,.778,.162,.037,.105,.024).rotation.z=-.446
    if(role==='regular'){
      line(parent,0xe9a450,.006,[[.123,.708,.109],[.128,.81,.128]])
      oval(parent,0x262e41,.122,.708,.115,.047,.039,.019)
    }
    if(role==='linMother'){
      oval(parent,0xb0343f,0,.849,.175,.02,.018,.011)
      oval(parent,0xffce8a,0,.848,.185,.009,.01,.007)
    }
  }
}

function torso(parent, role, skin) {
  const {child:kid,coat,cuff} = wardrobe[role]
  const pack = 0xb12c26
  garment(parent, coat, .68, [[.398, 0], [.4, .197], [.412, .206], [.65, .176], [.815, .2], [.86, .177], [.895, .091], [.898, 0]])
  oval(parent, skin, 0, .916, 0, .086, .091, .081)
  if (kid) {
    oval(parent, pack, 0, .688, -.153, .212, .207, .094)
    oval(parent, 0xc53a36, 0, .743, -.213, .196, .14, .05)
    oval(parent, coat, 0, .906, -.092, .23, .107, .16)
  } else {
    oval(parent, 0xffeed8, 0, .795, .106, .098, .133, .043)
    if (role === 'mother') {
      const id = group(parent,.121,.742,.125)
      id.rotation.y = .52
      part(id, new THREE.BoxGeometry(.091,.052,.009),0xe9f0da,0,0,0)
      part(id, new THREE.BoxGeometry(.091,.012,.009),cuff,0,.022,.002)
      oval(id,0x8fbdc6,.025,-.005,.006,.013,.013,.003)
      for(const y of [-.012,-.001]) line(id,0x243d56,.002,[[-.034,y,.006],[.005,y,.006]])
    }
    if (role === 'visitor') {
      line(parent,0xeabd75,.019,[[-.159,.482,.096],[0,.68,.147],[.125,.83,.117],[.147,.868,-.1]])
      oval(parent,0xce8131,-.149,.502,.122,.07,.079,.04)
      oval(parent,0x925021,-.149,.521,.137,.062,.047,.031)
      oval(parent,0xffdc96,-.149,.511,.167,.009,.009,.007)
      for(const [x,color] of [[-.101,0xc44b35],[-.123,0x4f4080],[-.145,0xf8d265]]) {
        line(parent,color,.007,[[x,.718,.117],[x-.009,.805,.127]])
      }
      oval(parent,cuff,-.123,.713,.113,.045,.046,.021)
    }
  }
  let rightArm
  for (const sign of [-1, 1]) {
    const arm = group(parent, .178 * sign, .811, 0)
    if (sign === -1) rightArm=arm
    arm.rotation.z = sign * .124
    arm.rotation.x = -.22
    oval(arm, coat, 0, -.136, 0, .072, .205, .085)
    oval(arm, cuff, 0, -.297, 0, .065, .042, .064)
    oval(arm, skin, 0, -.36, .011, .05, .064, .054)
    oval(arm, skin, -.025 * sign, -.348, .05, .025, .035, .023)
    if (!kid) {
      oval(parent, cuff, sign * .063, .786, .136, .033, .126, .015).rotation.z = -sign * .5
      oval(parent, role === 'adult' ? 0xf6dcb4 : coat, sign * .072,.859,.095,.074,.035,.054).rotation.z=sign*.35
    } else {
      line(parent, pack, .024, [[sign * .127, .593, .09], [sign * .151, .783, .099], [sign * .145, .871, .062], [sign * .15, .862, -.122]])
      oval(parent, role==='kid'?0xffce36:cuff, sign * .089, .872, .087, .104, .062, .059).rotation.z = sign * .32
      oval(parent, 0xffecc2, sign * .151, .759, .123, .02, .02, .008)
      oval(parent, cuff, sign * .119, .535, .11, .056, .021, .017).rotation.z = sign * .39
    }
  }
  line(parent, cuff, .004, [[0, .409, .141], [0, .645, .121], [0, .815, .134]])
  for (const height of [.506, .607, .708]) {
    oval(parent, kid ? cuff : 0xdff2df, 0, height, height < .55 ? .136 : .129, .014, .014, .007)
  }
  return rightArm
}

function phoneArm(parent, role, skin, shoulders) {
  const sleeve = wardrobe[role].coat
  const arm = group(parent, 0, shoulders, 0)
  line(arm, sleeve, .067, [[-.171,-.081,0],[-.261,-.226,.142],[-.293,-.045,.161],[-.296,.025,.137]])
  oval(arm,skin,-.299,.075,.121,.057,.077,.059)
  const receiver = group(arm,-.24,.096,.137)
  receiver.rotation.z=.29
  receiver.rotation.x=-.61
  const rubber = 0x1b1822
  line(receiver,rubber,.026,[[0,.135,0],[-.023,.074,0],[-.026,-.075,0],[0,-.159,0]])
  for(const y of [-.159,.135]){
    oval(receiver,rubber,.011,y,0,.05,.065,.061)
    oval(receiver,0x403844,.046,y,0,.014,.056,.056)
  }
  return arm
}

export function createPerson(role = 'kid') {
  const root = new THREE.Group()
  const {child:kid, skin} = wardrobe[role]
  const waist = kid ? .449 : .664
  const shoulders = kid ? .895 : 1.267
  for (const sign of [-1, 1]) {
    const foot = group(root, sign * .092, 0, 0)
    foot.rotation.y = sign * .12
    oval(foot, role === 'mother' ? 0xd2e2e6 : 0x394558, 0, waist * .638, 0, .084, waist * .52, .092)
    oval(foot, 0x192232, 0, .026, .038, .088, .026, .132)
    const shoe = role==='kid' ? 0xe59816 : kid ? wardrobe[role].cuff : 0x362821
    oval(foot, shoe, 0, .074, .041, .087, .067, .131)
    if (kid) {
      garment(foot, role==='kid'?0xffb621:wardrobe[role].coat, 1.1, [[.065, .083], [.21, .088], [.224, .09], [.227, .065]])
    }
  }
  const hinge = group(root,0,waist,0)
  const body = group(hinge, 0, -waist, 0)
  const coat = group(body, 0, 0, 0)
  coat.scale.y = (shoulders - waist) / .495
  coat.scale.x = coat.scale.z = kid ? 1 : 1.18
  coat.position.y = waist - .4 * coat.scale.y
  const arm = torso(coat, role, skin)
  accessories(coat,role)
  const phone = phoneArm(body,role,skin,shoulders)
  const head = group(body, 0, shoulders + .202, .019)
  const { eyes, brows, mouth, smile, frown, sip, tears } = face(head, role, skin)
  cap(head, role)

  const tilt = {sleep:-.27, lean:.048, listen:.045, sad:.08, happy:-.104, normal:kid ? -.21 : -.02,
    doubt:-.035, shock:-.087, choke:.06, cry:.083, recover:.16}
  let mood, lastTime = 0, started = 0
  function pose(name) {
    if (mood !== name) started = lastTime
    mood = name
    arm.visible = !['listen','shock','choke','cry'].includes(mood)
    phone.visible = !arm.visible
    sip.visible = mood === 'lean' || mood === 'shock'
    sip.scale.set(...(mood === 'shock' ? [.018,.021,.007] : [.01,.008,.003]))
    frown.visible = ['sad','listen','sleep','doubt','choke','cry','recover'].includes(mood)
    smile.visible = !sip.visible && !frown.visible
    smile.scale.set(mood === 'happy' ? 1.43 : .94, mood === 'happy' ? 2.6 : .7, 1)
    update(lastTime)
  }
  function update(time) {
    lastTime = time
    const sleep = mood === 'sleep'
    const lean = mood === 'lean'
    const breath = Math.sin(time * (kid ? 2.34 : 1.64))
    hinge.position.y = waist + .0038 * breath - (sleep ? .047 : 0)
    hinge.rotation.x = lean ? .215 : sleep ? .58 : 0
    head.rotation.x = tilt[mood] + .016 * breath
    head.rotation.y = lean ? 0 : .042 * Math.sin(time * 1.03)
    head.rotation.z = (sleep ? .29 : mood === 'listen' ? .109 : kid ? -.042 : .007) + .018 * Math.sin(time * .76)
    const interval = kid ? 3.58 : 4.34
    const blink = sleep ? .085 : Math.min(1, Math.abs(time % interval - 1.82) / .105)
    for (const eye of eyes) eye.scale.y = .09 + .91 * blink * blink
    for (const brow of brows) {
      brow.position.y = (sleep ? .034 : .053) + .002 * breath
      brow.rotation.z = Math.sign(brow.position.x) * (frown.visible ? -.44 : -.12)
      if (mood === 'doubt') brow.position.y += Math.sign(brow.position.x)*.015
    }
    if (mood==='doubt') head.rotation.z -= .122
    if (role !== 'adult') return
    const elapsed = Math.max(0,time-started)
    const crying = mood === 'cry'
    const holding = mood === 'choke' || crying
    const jolt = mood === 'shock' ? THREE.MathUtils.smoothstep(elapsed,0,.34) : 0
    const release = THREE.MathUtils.smoothstep(elapsed,.76,2.1)
    const catchBreath = crying ? Math.pow(Math.max(0, Math.sin(8*elapsed)),3)*Math.exp(-.61*elapsed) : 0
    const tremble = holding ? Math.sin(elapsed*23)*(crying ? .0025 : .0012) : 0
    hinge.rotation.x += (crying ? .087*release : 0) - .074*jolt
    hinge.position.y += .013*catchBreath
    head.rotation.z += holding ? .116 : -.064*jolt
    head.rotation.y += -.18*jolt
    head.rotation.x += .042*catchBreath
    phone.position.x = -.074*jolt + (holding ? .014 : 0)
    phone.position.z = .078*jolt
    phone.position.y = shoulders-.036*jolt
    mouth.position.y = -.082+tremble
    mouth.rotation.z = 22*tremble
    frown.scale.y = holding ? 1.75+130*tremble : 1
    for (const brow of brows) {
      const side = Math.sign(brow.position.x)
      if (mood === 'shock') brow.position.y += .015
      if (holding) {
        brow.position.y -= .011
        brow.rotation.z = -side*.59
      }
    }
    for (const eye of eyes) {
      if (mood === 'shock') eye.scale.y = 1.38+.13*jolt
      if (crying) eye.scale.y *= 1-.84*Math.exp(-((elapsed-1.15)**2)/.14)
      if (mood === 'recover') eye.scale.y *= .55+.33*release
    }
    for (const updateTear of tears) updateTear(mood,elapsed)
  }
  pose('normal')
  return { root, update, pose, mouth }
}
