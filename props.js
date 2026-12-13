import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {box, group, face, cyl, mesh, bake, shadow, light, print, label, word, glow} from './art.js'

function rounded(parent, color, x, y, z, width, height, depth, radius) {
  const shape = new RoundedBoxGeometry(width, height, depth, 2, radius)
  return mesh(parent, shape, color, x, y, z)
}

// Face the clerk, so details can be laid out left to right in local space.
function onTable(scene, x, y, z) {
  const prop = group(scene, x, y, z)
  prop.rotation.y = Math.PI
  return prop
}

function top(parent, material, x, y, z, width, depth) {
  const item = face(parent, material, x, y, z, width, depth)
  item.rotation.x = -Math.PI / 2
  return item
}

function telephone(scene) {
  const phone = onTable(scene, 2.715, .925, 1.105)
  const ivory = 0xe8d7b4
  const caramel = 0x93623c
  shadow(phone, 0, .001, 0, .7, .54)
  rounded(phone, 0x644834, 0, .022, 0, .384, .042, .32, .014)
  rounded(phone, ivory, 0, .061, 0, .41, .082, .339, .018)
  const slope = group(phone, 0, .09, 0)
  slope.rotation.x = .235
  rounded(slope, ivory, 0, -.013, 0, .409, .078, .329, .017)
  rounded(slope, caramel, .062, .025, -.099, .19, .007, .043, .004)
  top(slope, label('朝夕  ·  24H', '#fff6d4', '#795131', 360, 70, 48), .062, .029, -.099, .182, .035)
  rounded(slope, 0xa99578, .072, .024, .037, .204, .007, .204, .003)
  const digits = '123456789*0#'
  for (let index = 0; index < digits.length; index++) {
    const x = .01 + .061 * (index % 3)
    const z = -.034 + .048 * Math.floor(index / 3)
    rounded(slope, 0xfef8db, x, .036, z, .052, .02, .04, .005)
  }
  const keypad = print(366, 384, c => {
    for (let i = 0; i < digits.length; i++) {
      word(c, digits[i], 61 + 122 * (i % 3), 53 + 96 * Math.floor(i / 3), 64, '#303431', 'Arial')
    }
  }, true)
  top(slope, keypad, .071, .0464, .038, .183, .192)
  rounded(slope, 0xca4028, -.059, .034, .083, .036, .018, .091, .005)
  const redial = top(slope, label('重 拨', '#b73620', '#fff8d7', 180, 62, 46), -.059, .0436, .083, .08, .029)
  redial.rotation.z = Math.PI / 2
  for (let i = 0; i < 7; i++) box(slope, 0x5f4a36, -.059, .0265, -.052 + i * .011, .024, .001, .004)
  for (const z of [-.108, .108]) rounded(slope, 0xb19a78, -.132, .028, z, .099, .012, .077, .005)
  bake(phone)

  // Keep the movable handset separate from the baked shell.
  const receiver = group(slope, -.132, .077, 0)
  rounded(receiver, 0xffe4b3, 0, .008, 0, .073, .046, .298, .018)
  for (const side of [-1, 1]) {
    rounded(receiver, 0xffe4b3, 0, -.013, side * .128, .11, .078, .113, .024)
    rounded(receiver, caramel, 0, -.033, side * .128, .111, .004, .108, .002)
  }
  const cord = [new T.Vector3(.09, -.08, .15)]
  for (let i = 0; i <= 140; i++) {
    const t = i / 140
    const a = t * Math.PI * 30
    cord.push(new T.Vector3(.09 - .14 * t, -.05 + .04 * t + Math.cos(a) * .012,
      .2 + .021 * Math.sin(t * Math.PI) + .012 * Math.sin(a)))
  }
  cord.push(new T.Vector3(-.036, -.015, .16))
  const tube = new T.TubeGeometry(new T.CatmullRomCurve3(cord), 200, .0035, 6)
  mesh(receiver, tube, 0x79624b, 0, 0, 0)
  bake(receiver)

  const lamp = cyl(slope, 0x7e2d22, .144, .03, -.14, .011, .01)
  const halo = glow(slope, .144, .053, -.14, .21, .21, 0xff4520, .86)
  const unlit = lamp.material
  halo.visible = false
  function ring(on) {
    lamp.material = on ? light(0xff6533) : unlit
    halo.visible = on
  }
  return {phone, receiver, ring}
}

function instantCamera(scene) {
  const camera = onTable(scene, 1.54, .933, 1.29)
  const porcelain = 0xfcedca
  const ink = 0x232631
  shadow(camera, 0, .001, .018, .54, .4)
  rounded(camera, ink, 0, .044, .007, .31, .084, .161, .015)
  rounded(camera, porcelain, 0, .134, -.009, .3, .146, .117, .014)
  rounded(camera, ink, -.087, .227, .003, .114, .043, .099, .008)
  box(camera, 0xe1b477, 0, .041, .089, .236, .007, .01)
  box(camera, 0x14141d, 0, .041, .095, .219, .003, .002)
  for (let i = 0; i < 9; i++) {
    box(camera, light(i % 2 ? 0xfff3cd : 0xa7c8cb), -.131 + i * .011, .227, .054, .011, .029, .004)
  }
  for (const [i, color] of [0xec4d33, 0xf99936, 0xf5c926, 0x429370, 0x3e69a1].entries()) {
    box(camera, color, -.016 + .008 * i, .134, .051, .008, .131, .003)
  }
  function disc(x, y, z, radius, color) {
    const ring = cyl(camera, color, x, y, z, radius, .013)
    ring.rotation.x = Math.PI / 2
  }
  disc(0, .133, .059, .062, 0x363945)
  disc(0, .133, .072, .056, 0x171c29)
  disc(0, .133, .085, .043, 0xb59c70)
  disc(0, .133, .089, .038, 0x141722)
  disc(0, .133, .092, .029, 0x17344d)
  disc(-.011, .147, .094, .008, 0x88dbdd)
  disc(-.107, .118, .054, .022, 0xcc4323)
  disc(-.107, .118, .062, .018, 0xff4d31)
  box(camera, 0x232630, .098, .163, .053, .06, .044, .012)
  box(camera, 0x3b6574, .098, .163, .061, .046, .03, .006)
  face(camera, label('朝 夕  100', '#faeac9', '#2d444e', 240, 70, 45), .098, .094, .052, .074, .022)
  bake(camera)
  camera.visible = false
  return camera
}

function oldWallet(scene) {
  const wallet = onTable(scene, 1.54, .933, 1.29)
  wallet.rotation.y += .12
  shadow(wallet, 0, .001, 0, .67, .38)
  rounded(wallet, 0x51281e, 0, .009, 0, .424, .018, .266, .008)
  for (const s of [-1, 1]) {
    rounded(wallet, 0x8e5030, s * .108, .019, 0, .2, .009, .247, .004)
    for (let i = 0; i < 17; i++) {
      for (const z of [-.114, .114]) box(wallet, 0xc89061, s * .108 + (i - 8) * .011, .024, z, .006, .001, .002)
    }
    for (let i = 0; i < 21; i++) box(wallet, 0xc89061, s * .198, .024, (i - 10) * .011, .002, .001, .006)
  }
  const receipt = print(280, 410, (c, w, h) => {
    c.fillStyle = '#f6daa2'
    c.fillRect(0, 0, w, h)
    word(c, '朝夕便利店', 140, 46, 39, '#846c47')
    for (let i = 0; i < 6; i++) {
      c.fillStyle = '#c7b589'
      c.fillRect(25, 82 + 16 * i, 221, 5)
    }
  })
  top(wallet, receipt, -.082, .025, -.015, .128, .182).rotation.z = -.095
  rounded(wallet, 0x73402b, -.106, .028, .054, .172, .006, .102, .003)
  box(wallet, 0xb47142, -.106, .032, .012, .167, .001, .003)
  const photo = group(wallet, .091, .03, -.016)
  photo.rotation.y = .152
  box(photo, 0xe6c999, 0, 0, 0, .166, .004, .191)
  box(photo, 0xf5e2b5, 0, .002, 0, .162, .002, .187)
  const wrapper = group(wallet, .022, .045, .068)
  wrapper.rotation.y = .071
  cyl(wrapper, 0xffead3, 0, 0, 0, .01, .296).rotation.z = Math.PI / 2
  for (const x of [-.146, .146]) box(wrapper, 0xeece97, x, 0, 0, .022, .004, .025)
  for (let i = 0; i < 12; i++) {
    const band = cyl(wrapper, 0xb76641, -.131 + .023 * i, 0, 0, .0104, .005)
    band.rotation.z = Math.PI / 2
    band.rotation.y = .18
  }
  bake(wallet)
  wallet.visible = false
  return wallet
}

function footprints(scene) {
  const mud = group(scene, 0, .017, 0)
  const tread = print(128, 240, c => {
    c.fillStyle = '#5a372897'
    c.beginPath()
    c.ellipse(64, 80, 52, 73, -.08, 0, 2 * Math.PI)
    c.roundRect(21, 165, 84, 66, 22)
    c.fill()
    c.globalCompositeOperation = 'destination-out'
    c.fillStyle = '#000'
    for (let i = 0; i < 8; i++) c.fillRect(0, 20 + i * 28, 128, 7)
    for (let i = 0; i < 600; i++) c.fillRect(64 + 58 * Math.sin(i * 4), 120 + 120 * Math.cos(i * 9), 3, 3)
  }, true)
  for (let i = 0; i < 10; i++) {
    const t = i / 9
    const side = i % 2 ? -1 : 1
    const foot = top(mud, tread, -1.4 + t * 2.85, 0, 3.39 - t * 1.25 + side * .082, .112, .202)
    foot.rotation.z = -1.13 - side * .13
  }
  return mud
}

function nightWard(scene) {
  const hospital = group(scene, 1.8, 0, 18.81)
  hospital.rotation.y = Math.PI
  const navy = light(0x132a3e)
  const slate = light(0x385068)
  box(hospital, navy, 0, 4.02, 0, 6.1, 8.24, .18)
  for (const y of [3.24, 4.32, 6.76, 8.13]) box(hospital, slate, 0, y, .115, 6.1, .12, .12)
  for (const x of [-2.77, 2.77]) box(hospital, slate, x, 4, .1, .13, 8, .06)
  for (const x of [-1.5, 0, 1.5]) {
    box(hospital, slate, x, 1.6, .115, 1.5, 2.94, .04)
    box(hospital, light(0x092136), x, 1.6, .145, 1.39, 2.78, .03)
    box(hospital, slate, x, 1.28, .172, 1.45, .08, .02)
  }
  box(hospital, slate, 0, 5.55, .11, 3.1, 2.18, .06)
  for (const x of [-.92, .92]) box(hospital, navy, x, 5.55, .165, .042, 2.03, .036)
  bake(hospital)
  const ward = print(768, 512, (c, w, h) => {
    const wash = c.createRadialGradient(364, 185, 5, 364, 185, 450)
    wash.addColorStop(0, '#fffed0')
    wash.addColorStop(1, '#ffa14c')
    c.fillStyle = wash
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#89502a'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(290, 0)
    c.lineTo(290, 170)
    c.stroke()
    c.beginPath()
    c.arc(322, 232, 86, .34, 1.56 * Math.PI)
    c.bezierCurveTo(277, 222, 317, 297, 403, 261)
    c.fillStyle = '#b7642c'
    c.fill()
    word(c, '★', 379, 213, 71, '#bf7939')
    for (const side of [0, w]) {
      c.save()
      c.translate(side, 0)
      if (side) c.scale(-1, 1)
      for (let i = 0; i < 5; i++) {
        c.fillStyle = i % 2 ? '#994c2a' : '#c47541'
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(215 - 37 * i, 0)
        c.quadraticCurveTo(184 - 36 * i, 217, 112 - 19 * i, 340)
        c.lineTo(148 - 27 * i, h)
        c.lineTo(0, h)
        c.fill()
      }
      c.restore()
    }
    c.fillStyle = '#673624'
    c.fillRect(0, 443, w, 69)
    c.fillRect(443, 337, 8, 124)
    c.fillRect(394, 400, 189, 52)
    c.beginPath()
    c.ellipse(564, 399, 39, 26, -.35, 0, Math.PI * 2)
    c.fill()
  })
  const sign = label('市 立 医 院', '#13686b', '#ddffed', 624, 130, 90)
  face(hospital, ward, 0, 5.55, .145, 2.92, 1.98)
  face(hospital, sign, 0, 3.78, .18, 3.68, .77)
  const halo = glow(hospital, 0, 5.55, .27, 5.4, 4.4, 0xffb961, .28)
  return function power(on) {
    ward.color.set(on ? 0xffffff : 0x17273f)
    sign.color.set(on ? 0xffffff : 0x2a4a5e)
    halo.visible = on
  }
}

export function createProps(scene) {
  return {
    ...telephone(scene),
    camera: instantCamera(scene),
    wallet: oldWallet(scene),
    mud: footprints(scene),
    power: nightWard(scene)
  }
}
