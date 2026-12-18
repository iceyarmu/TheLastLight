import * as T from 'three'
import { buildStore } from './store.js'
import { buildTown } from './town.js'
import { buildStock } from './stock.js'
import { rainyStreet } from './rain.js'
import { createStage } from './stage.js'
import { createStoreMemories } from './memory-props.js'
import { firstNight } from './story.js'
import { night2 } from './night2.js'
import { night3 } from './night3.js'
import { night4 } from './night4.js'
import { night5 } from './night5.js'
import { night6 } from './night6.js'
import { night7 } from './night7.js'
import { counter } from './counter.js'
import { face, print, box, group, glow, light, cyl } from './art.js'
import { bell, enableSound, tap, softenRain, rainLevel, sfx, setAmbientMusic, setStoreHum } from './sound.js'

const $ = id => document.getElementById(id)
const canvas = $('world')
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(43, 1, 0.025, 110)
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.setClearColor(0x102541)
scene.fog = new T.FogExp2(0x183657, 0.031)
scene.add(new T.HemisphereLight(0xffefd6, 0x9a8391, 1.65))
const sun = new T.DirectionalLight(0xffedce, 1.38)
sun.position.set(2, 5, -2)
scene.add(sun)

function bulb(x, y, z, color, power, distance) {
  const b = new T.PointLight(color, power, distance)
  b.position.set(x, y, z)
  scene.add(b)
  return b
}
bulb(1.62, 2.56, 0.16, 0xffd399, 4.3, 5)
bulb(-2.38, 2.63, 1.29, 0xffbd73, 7, 5)
bulb(1.82, 2.95, 3.37, 0xffca84, 6, 5)
bulb(-1.4, 3, 4.68, 0xffb862, 9, 6)
bulb(2.37, 1.8, 3.23, 0x7fcdff, 2.8, 3.6)

const doors = buildStore(scene)
buildStock(scene)
const shopSigns = new Map()
scene.traverse(object => {
  const mat = object.material
  if (mat?.isMeshBasicMaterial || mat?.isSpriteMaterial) shopSigns.set(mat, mat.color.clone())
})
buildTown(scene)
const rain = rainyStreet(scene, renderer)
const shop = counter(scene)
const stage = createStage(scene, camera, shop)
const memories = createStoreMemories(scene)

const tags = ['太阳', '星星'].map((shape, i) => {
  const drawing = print(128, 128, c => {
    c.fillStyle = '#ffe29d'
    c.beginPath()
    c.arc(64, 64, 63, 0, 7)
    c.fill()
    c.save()
    c.translate(64, 64)
    c.fillStyle = i ? '#184889' : '#e55721'
    c.beginPath()
    for (let j = 0; j < (i ? 10 : 24); j++) {
      const a = j * Math.PI / (i ? 5 : 12)
      const r = j % 2 === 0 ? 54 : i ? 23 : 34
      c.lineTo(Math.sin(a) * r, -Math.cos(a) * r)
    }
    c.fill()
    c.restore()
  }, true)
  const tag = face(shop.milk, drawing, -0.031, 0.069, -0.072, 0.088, 0.088, Math.PI)
  tag.visible = false
  return tag
})

const v = (...xyz) => new T.Vector3(...xyz)
let view = 'title', busy = false, walking = false, soundChosen = false
let choice = null, target = null, storyTime = 0
const transitions = []
let typingTimer = null, typingFull = '', typingDone = true
const clock = new T.Clock()
const clamp = T.MathUtils.clamp

function frameView() {
  const portrait = camera.aspect < 1
  if (view === 'title') {
    camera.fov = portrait ? 80 : Math.max(38, Math.min(68, 75 / camera.aspect))
    if (portrait) {
      camera.position.set(4, 1.7, 16.26)
      camera.lookAt(-0.14, 4.66, 4)
    } else {
      camera.position.set(5.29, 1.71, 15.51)
      camera.lookAt(-3.86, 2.47, 4)
    }
    camera.updateProjectionMatrix()
    rain.capture(camera)
  } else if (view === 'play' && !walking) {
    stage.frame(true)
    if (choice) showTarget(choice.pin)
  }
}

function resize() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6, 2100 / innerWidth))
  renderer.setSize(innerWidth, innerHeight, false)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  frameView()
}
window.addEventListener('resize', resize)

const keys = new Set()
let yaw = Math.PI, pitch = 0, drag, stick = { x: 0, z: 0 }
const pad = $('pad')

function explore(on, outsideMode = false) {
  walking = on
  $('walk').textContent = on ? '回到视角' : '自由走动'
  $('speech').hidden = on
  $('pin').hidden = true
  $('hints').hidden = !on
  const touch = matchMedia('(pointer:coarse)').matches
  pad.hidden = !on || !touch
  $('hints').textContent = touch
    ? '左侧摇杆移动　·　右侧拖动环顾'
    : 'W A S D 移动　·　拖动环顾　·　E 回到视角'
  keys.clear()
  stick.x = stick.z = 0
  pad.firstElementChild.style.transform = ''
  if (on) {
    if (outsideMode) {
      yaw = 0
      pitch = -0.06
      camera.fov = 62
      camera.position.set(0.5, 1.54, 7.8)
    } else {
      yaw = Math.PI
      pitch = -0.17
      camera.fov = 68
      camera.position.set(1.58, 1.52, -0.22)
    }
    camera.updateProjectionMatrix()
    canvas.style.cursor = 'grab'
  } else {
    canvas.style.cursor = ''
    frameView()
  }
}
$('walk').onclick = () => explore(!walking)

function canStand(x, z) {
  // Allow outdoor promenade on sidewalk (z > 4.4 && z < 11.5)
  if (z > 4.4 && z < 11.5 && x > -9 && x < 9) return true
  if (x < -4.56 || x > 4.5 || z < -2.88 || z > 3.68) return false
  if (x > -0.03 && z > 0.59 && z < 1.92) return false
  if (stage.blocked(x, z)) return false
  if (x > -0.36 && z > 2.59) return false
  if (x < -1.12 && (Math.abs(z - 0.3) < 0.644 || Math.abs(z + 1.65) < 0.644)) return false
  if (x < -4.019 && z > 1.09) return false
  if (x > 4.23 && z < -0.86) return false
  return true
}

function move(dt) {
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  const right = Number(keys.has('d')) - Number(keys.has('a')) + stick.x
  const back = Number(keys.has('s')) - Number(keys.has('w')) + stick.z
  const stride = dt * 2.32 / Math.max(1, Math.hypot(right, back))
  const dx = stride * (right * Math.cos(yaw) + back * Math.sin(yaw))
  const dz = stride * (back * Math.cos(yaw) - right * Math.sin(yaw))
  const p = camera.position
  if (canStand(p.x + dx, p.z)) p.x += dx
  if (canStand(p.x, p.z + dz)) p.z += dz
}

canvas.onpointerdown = e => {
  if (!walking) return
  drag = e
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = e => {
  if (!walking || drag?.pointerId !== e.pointerId) return
  yaw -= (e.clientX - drag.clientX) * 0.0048
  pitch = clamp(pitch - (e.clientY - drag.clientY) * 0.0048, -1.36, 1.36)
  drag = e
}
canvas.onlostpointercapture = () => (drag = null)

function joystick(e) {
  const r = pad.getBoundingClientRect()
  const x = e.clientX - r.x - 55, y = e.clientY - r.y - 55
  const size = Math.max(40, Math.hypot(x, y))
  stick.x = x / size
  stick.z = y / size
  pad.firstElementChild.style.transform = 'translate(' + stick.x * 32 + 'px,' + stick.z * 32 + 'px)'
}
pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); joystick(e) }
pad.onpointermove = e => { if (pad.hasPointerCapture(e.pointerId)) joystick(e) }
pad.onlostpointercapture = () => { stick.x = stick.z = 0; pad.firstElementChild.style.transform = '' }

window.addEventListener('blur', () => keys.clear())
window.addEventListener('keydown', e => {
  if (e.repeat || view !== 'play') return
  if (!$('diegetic').hidden || !$('activity').hidden || !$('finder').hidden) return
  const k = e.key.toLowerCase()
  if (!typingDone && (k === ' ' || k === 'enter' || k === 'e')) {
    e.preventDefault()
    finishTyping()
    return
  }
  if (busy) return
  keys.add(k)
  if (walking && ['escape', 'e'].includes(k)) explore(false)
  else if (!walking && $('keepsake').hidden && ['a', 's', 'w', 'd'].includes(k)) {
    explore(true)
    keys.add(k)
  } else if (view === 'play' && !walking && (k === 'e' || k === ' ' || k === 'enter') && choice?.count === 1) {
    e.preventDefault()
    choose(0)
  }
})
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()))

const hold = ms => new Promise(resolve => setTimeout(resolve, ms))
function tween(duration, update) {
  return new Promise(resolve => {
    const item = { begin: performance.now(), duration, update, resolve, done: false }
    transitions.push(item)
    setTimeout(() => {
      if (!item.done) {
        item.done = true
        item.update(1)
        const idx = transitions.indexOf(item)
        if (idx >= 0) transitions.splice(idx, 1)
        item.resolve()
      }
    }, duration + 90)
  })
}
function setDoor(k) {
  doors.forEach((door, i) => (door.position.x = -1.4 + (i ? 1 : -1) * (0.56 + 1.038 * k)))
}

const targets = {
  milk: ['牛奶', 1.861, 1.087, 1.155, 0.16],
  straw: ['吸管', 2.325, 1.112, 1.258, 0.16],
  phone: ['拿起听筒', 2.715, 1.055, 1.105, 0.25],
  redial: ['重拨', 2.774, 1.044, 1.024, 0.09],
  mud: ['清理脚印', 0.03, 0.02, 2.634, 0.45],
  camera: ['拿起相机', 1.54, 1.063, 1.29, 0.2],
  wallet: ['翻看旧物', 1.54, 0.973, 1.29, 0.22],
  lockers: ['打开铜匣', 1.15, 0.98, 1.24, 0.26],
  windowSlot: ['放入铜牌', 3.62, 1.02, 3.88, 0.34],
  light: ['点亮招牌', 1.13, 1.55, 3.94, 0.32]
}

function showTarget(name) {
  target = targets[name]
  $('pin').hidden = walking || !target
  if (!target || walking) return
  const [caption, x, y, z] = target
  camera.updateMatrixWorld()
  const pt = v(x, y, z).project(camera)
  $('pin').style.left = clamp((pt.x + 1) * innerWidth / 2, 68, innerWidth - 68) + 'px'
  $('pin').style.top = clamp((1 - pt.y) * innerHeight / 2 - innerHeight * 0.11, 82, innerHeight * 0.56) + 'px'
  $('pin').textContent = caption
}

function finishTyping() {
  if (typingTimer) {
    clearTimeout(typingTimer)
    typingTimer = null
  }
  typingDone = true
  $('line').textContent = typingFull
  $('actions').style.opacity = '1'
  $('actions').style.pointerEvents = 'auto'
}

function startTyping(text) {
  if (typingTimer) clearTimeout(typingTimer)
  typingFull = text
  typingDone = false
  $('line').textContent = ''
  $('actions').style.opacity = '0.28'
  $('actions').style.pointerEvents = 'none'
  let idx = 0
  const step = () => {
    if (idx >= typingFull.length) {
      finishTyping()
      return
    }
    const ch = typingFull[idx++]
    $('line').textContent = typingFull.slice(0, idx)
    if (idx % 4 === 1 && !/[，。！？、……\s]/.test(ch)) sfx('tick')
    const pause = /[。！？…]/.test(ch) ? 75 : /[，、：；]/.test(ch) ? 45 : 17
    typingTimer = setTimeout(step, pause)
  }
  step()
}

function choose(i) {
  if (!choice || walking) return
  if (!typingDone) {
    finishTyping()
    return
  }
  const { resolve } = choice
  choice = null
  busy = true
  $('speech').hidden = $('pin').hidden = $('walk').hidden = true
  resolve(i)
}

function say(who, line, buttons = '继续', pin) {
  $('play').hidden = $('speech').hidden = false
  $('walk').hidden = !$('keepsake').hidden || !$('diegetic').hidden
  $('speaker').textContent = who
  const options = Array.isArray(buttons) ? buttons : [buttons]
  $('actions').replaceChildren()
  options.forEach((action, i) => {
    const b = document.createElement('button')
    b.textContent = action
    if (options.length === 1) b.className = 'subtle'
    b.onclick = e => {
      e.stopPropagation()
      choose(i)
    }
    $('actions').append(b)
  })
  busy = false
  startTyping(line)
  showTarget(pin)
  return new Promise(resolve => { choice = { resolve, pin, count: options.length } })
}

// Clicking anywhere on the dialogue bar finishes typing or advances a single-option line naturally!
$('speech').onclick = () => {
  if (walking || !choice) return
  if (!typingDone) {
    finishTyping()
  } else if (choice.count === 1) {
    choose(0)
  }
}
$('pin').onclick = () => choose(0)
$('print').onclick = () => choose(0)
canvas.onclick = e => {
  if (busy || walking || !target || !choice) return
  const [, x, y, z, r] = target
  const ray = new T.Raycaster()
  ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera)
  if (ray.ray.distanceToPoint(v(x, y, z)) < r) choose(0)
}

function fade(text) {
  $('fade').textContent = text
  $('fade').style.opacity = 1
}
async function cut(title, setup) {
  fade(title)
  await hold(620)
  setup()
  stage.frame(true)
  await hold(560)
  $('fade').style.opacity = 0
  await hold(450)
}

function sound(key) {
  if (['door', 'dial', 'light', 'end', 'disconnect', 'scan', 'clink', 'paper', 'tear', 'switch', 'warm', 'microwave_ding', 'latch'].includes(key)) {
    sfx(key)
    return
  }
  const cues = {
    call: [784, 988, 784],
    birthday: [392, 493, 587, 740, 659, 587]
  }
  if (cues[key]) bell(cues[key], 0.25, 0.1)
}

const { props } = stage
function phone(state) {
  props.receiver.visible = state !== 'held'
  props.ring(state === 'ring' || state === 'signal')
  if (state === 'ring') sfx('phone_ring')
}

const storeLights = scene.children.filter(item => item.isLight).map(item => [item, item.intensity])
function lights(on) {
  const closing = current === 7 && !on
  for (const [material, color] of shopSigns) {
    material.color.copy(color)
    if (closing) material.color.multiplyScalar(0.044)
  }
  for (const [lamp, intensity] of storeLights) lamp.intensity = on ? intensity : intensity * 0.22
  props.power(on || closing)
  setStoreHum(on)
  $('film').style.backgroundColor = on || closing ? 'transparent' : '#07102596'
}

let displayTime, paid = false
function setClock(date, time, name, posItem, posStatus) {
  displayTime = date + '    ' + time
  $('date').textContent = date + '　' + time
  $('chapterName').textContent = name
  shop.display(displayTime, paid, posItem, posStatus)
}

async function scan() {
  paid = true
  shop.display(displayTime, true, '朝夕鲜奶                   × 1', '已收款      ¥ 2.00')
  sfx('scan')
  await tween(640, k => {
    shop.milk.position.x = 1.861 - 0.69 * Math.sin(Math.PI * k)
    shop.milk.position.y = 0.934 + 0.13 * Math.sin(Math.PI * k)
  })
}

async function straw(index) {
  const s = shop.straws[index]
  s.visible = true
  const end = s.position.clone()
  await tween(540, k => {
    s.position.x = end.x + (0.48 - end.x) * (1 - k)
    s.position.y = end.y + 0.175 * Math.sin(k * Math.PI)
  })
  bell([690], 0.11, 0.05)
}

function draw(index) {
  tags[index].visible = true
  $('receiptMark').textContent = index ? '★' : '☀'
  sfx('pen')
  bell([440, 659], 0.14, 0.075)
}

async function openDoor() {
  sfx('door')
  await tween(520, setDoor)
  await tween(680, k => setDoor(1 - k))
}

// Realistic guest entrance: chime -> glass doors slide open -> guest walks inside to counter -> doors slide shut
async function enter(role, toPlace = 'counter', mood = 'normal', duration = 1350) {
  sfx('door')
  tween(460, setDoor)
  await stage.walkActor(role, ['outsideDoor', 'doorThreshold', toPlace], mood, duration, false)
  tween(560, k => setDoor(1 - k))
}

// Realistic guest exit: guest walks from current spot to door -> doors open -> walks out into the rain -> doors shut
async function leave(role, duration = 1250) {
  const p = stage.getActor(role)
  if (!p.root.visible) return
  const curr = [p.root.position.x, p.root.position.y, p.root.position.z, p.root.rotation.y - Math.PI]
  const walkPromise = stage.walkActor(role, [curr, 'doorThreshold', 'outsideDoor'], 'normal', duration, true)
  setTimeout(() => { sfx('door'); tween(420, setDoor) }, Math.round(duration * 0.35))
  await walkPromise
  tween(520, k => setDoor(1 - k))
}

// Hand-painted warm 1998 vintage Polaroid for Night 1 (so #photo is never blank when viewing Mom's wallet!)
function paintMemoryPhoto(shape = '小太阳') {
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 480
  const ctx = c.getContext('2d')
  // Rainy night window backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, 480)
  bg.addColorStop(0, '#162b42')
  bg.addColorStop(1, '#263a49')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 640, 480)
  // Hospital lit window outside in the rain
  ctx.fillStyle = '#ffcf7a'
  ctx.fillRect(420, 48, 128, 86)
  ctx.fillStyle = '#334d5f'
  ctx.fillRect(420, 90, 128, 5)
  ctx.fillRect(482, 48, 5, 86)
  // Rain streaks on glass
  ctx.strokeStyle = 'rgba(210,235,255,0.28)'
  ctx.lineWidth = 2
  for (let i = 0; i < 45; i++) {
    const x = (i * 47) % 640, y = (i * 61) % 340
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 26); ctx.stroke()
  }
  // Wooden window counter
  ctx.fillStyle = '#9a5b32'
  ctx.fillRect(0, 340, 640, 140)
  ctx.fillStyle = '#cfa06e'
  ctx.fillRect(0, 340, 640, 14)

  // Mom (left) in white nurse coat with yellow flower in hair
  ctx.fillStyle = '#e8ede8'
  ctx.beginPath(); ctx.roundRect(135, 225, 130, 130, 32); ctx.fill()
  ctx.fillStyle = '#603224'
  ctx.beginPath(); ctx.arc(200, 178, 56, 0, 7); ctx.fill()
  ctx.fillStyle = '#f8c394'
  ctx.beginPath(); ctx.arc(205, 186, 44, 0, 7); ctx.fill()
  // Yellow 5-petal flower hairpin
  ctx.fillStyle = '#ffd24c'
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5
    ctx.beginPath(); ctx.arc(242 + Math.cos(a) * 8, 152 + Math.sin(a) * 8, 6, 0, 7); ctx.fill()
  }
  // Smiling eyes & smile
  ctx.strokeStyle = '#3a241b'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.arc(193, 184, 7, Math.PI, 0); ctx.stroke()
  ctx.beginPath(); ctx.arc(222, 184, 7, Math.PI, 0); ctx.stroke()
  ctx.beginPath(); ctx.arc(210, 200, 11, 0.2, Math.PI - 0.2); ctx.stroke()

  // 8-year-old Xiaoyu (right) in bright yellow raincoat hood
  ctx.fillStyle = '#f6b11e'
  ctx.beginPath(); ctx.roundRect(355, 248, 115, 110, 28); ctx.fill()
  ctx.beginPath(); ctx.arc(412, 212, 52, 0, 7); ctx.fill()
  ctx.fillStyle = '#f8c697'
  ctx.beginPath(); ctx.arc(406, 216, 38, 0, 7); ctx.fill()
  ctx.fillStyle = '#3a241b'
  ctx.beginPath(); ctx.arc(393, 212, 4, 0, 7); ctx.arc(417, 212, 4, 0, 7); ctx.fill()
  ctx.beginPath(); ctx.arc(405, 224, 10, 0.15, Math.PI - 0.15); ctx.stroke()

  // Milk carton right between them with RED and BLUE straws!
  ctx.fillStyle = '#fff3cf'
  ctx.fillRect(288, 282, 56, 86)
  ctx.fillStyle = '#1b7a94'
  ctx.fillRect(288, 294, 56, 32)
  ctx.fillStyle = '#fff5d8'
  ctx.font = 'bold 16px Microsoft YaHei'
  ctx.textAlign = 'center'
  ctx.fillText('纯牛奶', 316, 316)
  ctx.fillStyle = shape === '小星星' ? '#1c4f94' : '#e55721'
  ctx.font = 'bold 20px serif'
  ctx.fillText(shape === '小星星' ? '★' : '☀', 306, 352)
  // Blue straw leaning toward Mom, red straw leaning toward Xiaoyu
  ctx.lineWidth = 6
  ctx.strokeStyle = '#3cb7c7'
  ctx.beginPath(); ctx.moveTo(304, 282); ctx.lineTo(265, 224); ctx.lineTo(246, 222); ctx.stroke()
  ctx.strokeStyle = '#e85538'
  ctx.beginPath(); ctx.moveTo(328, 282); ctx.lineTo(366, 232); ctx.lineTo(384, 234); ctx.stroke()

  $('photo').src = c.toDataURL('image/jpeg', 0.92)
}

const snap = $('snap')
let panning, shoot = null, offset = 0
const snapshot = snap.getContext('2d')
snap.onpointerdown = e => {
  panning = e.clientX
  snap.setPointerCapture(e.pointerId)
}
snap.onpointermove = e => {
  if (panning === undefined) return
  offset = clamp(offset + (panning - e.clientX) * 0.002, -0.45, 0.45)
  panning = e.clientX
}
snap.onlostpointercapture = () => (panning = undefined)

function framePhoto() {
  const lens = shoot.lens
  if (shoot.customPos) {
    lens.position.set(shoot.customPos[0] + offset, shoot.customPos[1], shoot.customPos[2])
    lens.lookAt(...shoot.customLook)
  } else {
    lens.position.set(1.96 + offset, 1.208, 1.72)
    lens.lookAt(1.96, 1.165, 2.841)
  }
  renderer.render(scene, lens)
  snapshot.drawImage(canvas, 0, 0, snap.width, snap.height)
}

function picture(customPos, customLook, hintText) {
  offset = 0
  $('finderHint').textContent = hintText || '拖动画面取景，按下快门留住这一刻'
  $('finder').hidden = false
  return new Promise(resolve => {
    shoot = {
      resolve,
      customPos,
      customLook,
      lens: new T.PerspectiveCamera(56, 1.5, 0.027, 110)
    }
    framePhoto()
  })
}

$('shutter').onclick = () => {
  if (!shoot) return
  framePhoto()
  $('photo').src = snap.toDataURL('image/jpeg', 0.96)
  $('finder').hidden = true
  $('flash').animate([{ opacity: 0.94 }, { opacity: 0 }], { duration: 610 })
  sfx('shutter')
  shoot.resolve()
  shoot = null
}

function showPrint(type, customTicket) {
  $('keepsake').hidden = false
  $('print').className = type
  const hasPhoto = type === 'new' || type === 'worn'
  $('photo').hidden = $('stamp').hidden = !hasPhoto
  $('hand').hidden = type !== 'back'
  $('paperClock').hidden = type !== 'clock'
  $('ticket').hidden = type !== 'slip'
  $('receipt').hidden = type !== 'receipt'
  if (customTicket && type === 'slip') {
    $('ticketDate').textContent = customTicket.date || '2059 / 07 / 16　03:30'
    $('ticketBody').innerHTML = customTicket.body
    $('ink').textContent = customTicket.stamp || '夜班窗寄存'
  }
  $('print').animate([{ opacity: 0.4, transform: 'rotateY(72deg)' }, { opacity: 1, transform: 'rotateY(0deg)' }], { duration: 400 })
}
function putAway() { $('keepsake').hidden = true }

function slip(state, customTicket) {
  $('ink').textContent = state === 'stored' ? '断线寄存' : state === 'refused' ? '原件退回' : '等候领取'
  showPrint('slip', customTicket)
}

async function knock(count) {
  const indicator = $('taps')
  indicator.replaceChildren()
  indicator.hidden = false
  for (let i = 0; i < count; i++) {
    tap(i === 2 ? 0.14 : 0.32)
    indicator.append(document.createElement('i'))
    await hold(315)
  }
  await hold(240)
  indicator.hidden = true
}

const chapters = [null, firstNight, night2, night3, night4, night5, night6, night7]
const titles = [
  '',
  '你到底为什么不回家？',
  '当年霸占我妈的，就是你？',
  '第二份，凭什么半价？',
  '扔进垃圾桶的歌，全街都在唱',
  '撒谎的老爸',
  '二十年前，我亲手赶走了我妈',
  '妈，这顿饭我迟到了二十年'
]
const nightName = n => '第' + '〇一二三四五六七'[n] + '夜'
const memory = {}
const saveKey = n => 'zhaoxi.v3.night.' + n
for (let n = 1; n <= 7; n++) {
  try {
    const entry = JSON.parse(localStorage.getItem(saveKey(n)))
    if (entry && typeof entry.note === 'string' && typeof entry.item === 'string') memory[n] = entry
  } catch {}
}

let current = Number(location.hash.match(/^#night([1-7])$/)?.[1]) || 1
if (NIGHT_DEMO) {
  current = 1
  document.title = 'The Last Light · 第一夜 · 第二根吸管'
  $('en').textContent = 'The Last Light · 老街最后七夜'
  $('selectNight').hidden = true
}

function titleCard() {
  $('chapter').replaceChildren(nightName(current), document.createElement('i'), titles[current])
  $('start').firstChild.textContent = '开始值班'
}
titleCard()

$('selectNight').onclick = () => {
  $('chapterList').replaceChildren()
  titles.slice(1).forEach((title, i) => {
    const n = i + 1
    const row = document.createElement('button')
    const num = document.createElement('small')
    const souvenir = document.createElement('em')
    num.textContent = nightName(n)
    souvenir.textContent = memory[n] ? '✓ ' + memory[n].item : '→'
    row.append(num, title, souvenir)
    row.onclick = () => {
      current = n
      $('book').hidden = true
      titleCard()
      $('start').click()
    }
    $('chapterList').append(row)
  })
  $('book').hidden = false
}
$('dismiss').onclick = () => ($('book').hidden = true)

async function puzzle(title, hint, mount) {
  $('walk').hidden = $('speech').hidden = $('pin').hidden = true
  $('taskTitle').textContent = title
  $('taskHint').textContent = hint
  const root = $('puzzle')
  $('activity').hidden = false
  $('activity').scrollTop = 0
  let cleanup
  try {
    return await new Promise(resolve => { cleanup = mount(root, resolve) })
  } finally {
    if (typeof cleanup === 'function') cleanup()
    root.replaceChildren()
    root.className = ''
    root.removeAttribute('style')
    $('activity').hidden = true
  }
}

function finish(result) {
  if (!result) return
  if (!NIGHT_DEMO) {
    memory[current] = result
    try { localStorage.setItem(saveKey(current), JSON.stringify(result)) } catch {}
    memories.sync(current + 1, memory)
  }
  $('episode').textContent = nightName(current) + '　完'
  $('ending').querySelector('h2').textContent = result.ending || titles[current]
  $('after').textContent = result.note
  $('next').hidden = NIGHT_DEMO || current === 7
  // Fixed: displays NEXT night's name (current + 1) instead of current!
  $('next').textContent = current < 7 ? '进入' + nightName(current + 1) + '　→' : ''
  $('revisit').hidden = true
  $('play').hidden = true
  view = 'end'
  $('ending').hidden = false
  busy = false
}

function setSound(on) {
  $('sound').setAttribute('aria-pressed', String(on))
  enableSound(on)
  if (on) {
    rain.syncAudio?.()
  }
}
$('sound').onclick = () => {
  soundChosen = true
  setSound($('sound').getAttribute('aria-pressed') !== 'true')
}
$('fullscreen').onclick = async () => {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
if (!document.fullscreenEnabled) $('fullscreen').hidden = true

async function runChapter() {
  busy = true
  view = 'play'
  // CRITICAL FIX: Always unhide #play immediately when starting or advancing a chapter!
  $('play').hidden = false
  $('speech').hidden = true
  $('diegetic').hidden = true
  memories.sync(current, memory)
  memories.setNightWindowOpen(false, 0)
  stage.shot('empty', true)
  setStoreHum(true)
  setAmbientMusic(current >= 5 && memory[4] ? 'radio' : 'night')

  const shot = (name, instant = false) => {
    stage.shot(name, instant)
    if (name === 'outside' || name === 'outsideCenter') rain.capture(camera)
  }
  const game = {
    ...stage,
    scene,
    shop,
    rain,
    memories,
    memory,
    puzzle,
    say,
    cut,
    shot,
    clock: setClock,
    sound,
    sfx,
    hold,
    phone,
    straw,
    scan,
    draw,
    picture,
    paintMemoryPhoto,
    showPrint,
    putAway,
    slip,
    knock,
    softenRain,
    rainLevel,
    setAmbientMusic,
    lights,
    doors: openDoor,
    enter,
    leave,
    explore,
    finish
  }
  const result = await chapters[current](game)
  finish(result)
}

$('next').onclick = () => {
  if (busy || current >= 7) return
  current++
  $('ending').hidden = true
  reset()
  runChapter()
}

$('start').onclick = async () => {
  if (busy) return
  busy = true
  if (!soundChosen) setSound(true)
  view = 'enter'
  $('title').hidden = true
  sfx('door')
  const orig = camera.position.clone()
  const from = camera.getWorldDirection(v()).multiplyScalar(12).add(orig)
  await tween(1460, k => {
    camera.position.lerpVectors(orig, v(-1.4, 1.54, 4.89), k)
    camera.lookAt(from.clone().lerp(v(-1.4, 1.5, -1), k))
    setDoor(clamp((k - 0.59) / 0.34, 0, 1))
    if (k > 0.72) $('fade').style.opacity = 1
  })
  fade('')
  await hold(420)
  view = 'play'
  setDoor(0)
  rain.reflected.value = 0
  $('fade').style.opacity = 0
  await runChapter()
}

$('again').onclick = () => {
  titleCard()
  $('ending').hidden = true
  $('title').hidden = false
  view = 'title'
  setAmbientMusic('off')
  reset()
}

function reset() {
  lights(true)
  softenRain(false)
  stage.reset()
  memories.sync(current, memory)
  memories.setNightWindowOpen(false, 0)
  rain.drops.visible = true
  paid = false
  tags.forEach(tag => (tag.visible = false))
  shop.display('10.15    23:55', false)
  resize()
}

function render() {
  const dt = Math.min(0.08, clock.getDelta())
  storyTime += dt
  const now = performance.now()
  for (let i = transitions.length - 1; i >= 0; i--) {
    const tr = transitions[i]
    const t = clamp((now - tr.begin) / tr.duration, 0, 1)
    tr.update(t * t * (3 - 2 * t))
    if (t >= 1) {
      tr.done = true
      transitions.splice(i, 1)
      tr.resolve()
    }
  }
  if (walking) {
    move(dt)
  } else if (view === 'play' && !transitions.length && !shoot) {
    stage.updateCamera(dt, storyTime)
  }
  stage.update(storyTime)
  memories.update(storyTime)
  rain.time.value = storyTime
  if (shoot) framePhoto()
  else renderer.render(scene, camera)
  requestAnimationFrame(render)
}

reset()
render()
$('waiting').hidden = true
