import * as T from 'three'
import { group, box, shadow, face, print } from './art.js'
import { createProps } from './props.js'
import { createPerson } from './people.js'

// Positions are in metres. The bay window is behind the counter guests.
const shots = {
  empty:         [[1.15, 1.57, -0.83],  [1.13, 1.11, 2.27],   55],
  counter:       [[1.58, 1.43, -0.199], [1.49, 0.965, 2.02],  50],
  mud:           [[-1.1, 1.43, 1.02],   [0.16, 0.1, 2.63],    62],
  phone:         [[2.646, 1.71, 0.31],  [2.68, 0.898, 1.18],  33],
  call:          [[2.67, 1.39, 0.39],   [2.63, 1.032, 2.08],  37],
  dark:          [[1.58, 1.48, 0.15],   [1.53, 1.065, 2.057], 43],
  kid:           [[1.477, 1.32, 0.61],  [1.53, 1.023, 2.06],  34],
  window:        [[2.08, 1.52, 3.411],  [1.8, 4.58, 18.64],   22],
  road:          [[2.08, 1.86, 3.54],   [1.8, 0.81, 10.8],    50],
  milk:          [[1.926, 1.432, 0.408],[1.857, 1.086, 1.173],40],
  sleep:         [[2.862, 1.274, 1.76], [2.209, 0.893, 2.8],  44],
  arrival:       [[0.881, 1.296, 1.838],[-1.23, 1.239, 3.287],46],
  pair:          [[1.961, 1.219, 1.742],[1.961, 1.146, 2.873],60],
  camera:        [[1.694, 1.52, 0.438], [1.54, 0.95, 1.236],  35],
  adult:         [[1.42, 1.49, -0.08],  [1.53, 1.208, 2.057], 44],
  close:         [[1.295, 1.519, 0.657],[1.53, 1.349, 2.057], 36],
  tears:         [[1.41, 1.477, 0.77],  [1.53, 1.389, 2.057], 32],
  wallet:        [[1.662, 1.749, 0.626],[1.553, 0.847, 1.28], 33],
  two:           [[1.72, 1.56, -0.26],  [1.629, 1.173, 2.1],  46],
  lockers:       [[1.18, 1.45, 0.32],   [1.15, 0.98, 1.24],   34],
  nightWindow:   [[2.65, 1.46, 2.15],   [3.55, 1.28, 3.92],   44],
  wheelchair:    [[0.95, 0.88, 2.45],   [-1.25, 0.84, 3.95],  58],
  highSign:      [[0.95, 1.62, 2.45],   [-1.25, 1.65, 3.95],  52],
  warmer:        [[3.18, 1.45, 0.34],   [3.88, 1.18, 1.24],   38],
  radio:         [[3.18, 1.44, 0.42],   [3.52, 1.07, 1.26],   34],
  doorBoard:     [[-0.45, 1.58, 2.65],  [-0.58, 1.66, 3.98],  44],
  outsideWindow: [[3.65, 1.32, 5.55],   [3.55, 1.22, 3.15],   46],
  outsideCenter: [[0.2, 1.56, 8.6],     [0.8, 1.52, 3.2],     50],
  outsideBack:   [[3.82, 1.38, 5.42],   [1.35, 1.36, 2.25],   54]
}

const actorLocations = {
  outsideDoor:   [-1.4, 0, 5.45, 0],
  doorThreshold: [-1.4, 0, 3.65, -0.35],
  door:          [-1.35, 0, 3.55, -0.35],
  aisle:         [-1.15, 0, 3.15, -0.82],
  counter:       [1.53, 0, 2.057, 0],
  call:          [2.641, 0, 2.074, 0],
  first:         [1.224, 0, 2.091, -0.22],
  second:        [2.066, 0, 2.061, 0.25],
  leftCounter:   [0.75, 0, 2.08, -0.18],
  rightCounter:  [2.58, 0, 2.08, 0.18],
  behindCounter: [1.62, 0, 0.35, Math.PI],
  behindLeft:    [0.65, 0, 0.45, Math.PI - 0.15],
  behindRight:   [2.85, 0, 0.48, Math.PI + 0.15],
  windowInside:  [3.52, -0.09, 3.05, Math.PI],
  outsideSeat:   [3.62, -0.1, 4.72, 0]
}

function getPlaceCoords(role, place) {
  if (place === 'seat') {
    const boy = role === 'kid' || role === 'youngArtist'
    return boy ? [2.301, 0.255, 2.973, 0.61] : [1.613, -0.113, 2.987, -0.61]
  }
  return actorLocations[place] || actorLocations.counter
}

export function createStage(scene, camera, shop) {
  const props = createProps(scene)
  const cast = new Map()
  const walks = [] // Active smooth walking animations

  function getActor(role) {
    if (cast.has(role)) return cast.get(role)
    const p = createPerson(role)
    cast.set(role, p)
    scene.add(p.root)
    p.root.visible = false
    shadow(p.root, 0, 0.005, 0, 1.06, 0.85)
    return p
  }

  const snack = group(scene, 1.957, 0, 2.515)
  box(snack, 0x8c4827, 0, 0.758, 0, 1.24, 0.044, 0.427)
  box(snack, 0xdfa468, 0, 0.786, 0, 1.254, 0.031, 0.446)
  for (const x of [-0.5, 0.5]) box(snack, 0x37343b, x, 0.378, 0, 0.053, 0.758, 0.233)
  snack.visible = false

  const moon = face(scene, print(192, 192, c => {
    c.fillStyle = '#ffd883'
    c.beginPath()
    c.arc(96, 96, 90, 0, 7)
    c.fill()
    c.globalCompositeOperation = 'destination-out'
    c.beginPath()
    c.arc(132, 64, 82, 0, 7)
    c.fill()
  }, true), 1.445, 0.938, 1.204, 0.302, 0.302)
  moon.rotation.x = -Math.PI / 2
  props.moon = moon

  let shotName = 'empty'
  const camCurrEye = new T.Vector3(1.15, 1.57, -0.83)
  const camCurrLook = new T.Vector3(1.13, 1.11, 2.27)
  let camCurrFov = 55
  const camGoalEye = camCurrEye.clone()
  const camGoalLook = camCurrLook.clone()
  let camGoalFov = 55

  function computeShotTarget(name) {
    if (name === 'outside') {
      return {
        eye: new T.Vector3(4, 1.75, 15.5),
        look: new T.Vector3(0, 2.3, 4),
        fov: camera.aspect < 1 ? 82 : 47
      }
    }
    const spec = shots[name] || shots.empty
    const eye = new T.Vector3(...spec[0])
    const look = new T.Vector3(...spec[1])
    let fov = spec[2]
    const vertical = camera.aspect < 1
    if (vertical) {
      if (name === 'counter') {
        eye.set(1.91, 1.51, -0.754)
        look.set(1.91, 1, 2.041)
        fov = 70
      } else {
        const widest = ['two', 'pair', 'window', 'sleep', 'outsideCenter', 'outsideBack'].includes(name)
        const horizontal = fov * (widest ? 1.29 : 1.12)
        fov = Math.min(106, 2 * T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(horizontal / 2)) / camera.aspect)))
      }
    }
    return { eye, look, fov }
  }

  function applyCamera(t = 0) {
    const swayX = Math.sin(t * 0.55) * 0.007
    const swayY = Math.cos(t * 0.42) * 0.005
    camera.position.set(camCurrEye.x + swayX, camCurrEye.y + swayY, camCurrEye.z)
    camera.lookAt(camCurrLook.x, camCurrLook.y + swayY * 0.5, camCurrLook.z)
    camera.fov = camCurrFov
    camera.updateProjectionMatrix()
  }

  function frame(instant = true) {
    const goal = computeShotTarget(shotName)
    camGoalEye.copy(goal.eye)
    camGoalLook.copy(goal.look)
    camGoalFov = goal.fov
    if (instant) {
      camCurrEye.copy(camGoalEye)
      camCurrLook.copy(camGoalLook)
      camCurrFov = camGoalFov
      applyCamera(0)
    }
  }

  function shot(name, instant = false) {
    shotName = name
    frame(instant)
  }

  function updateCamera(dt, t) {
    const k = 1 - Math.exp(-dt * 4.2)
    camCurrEye.lerp(camGoalEye, k)
    camCurrLook.lerp(camGoalLook, k)
    camCurrFov += (camGoalFov - camCurrFov) * k
    applyCamera(t)
  }

  function actor(role, place, mood = 'normal') {
    if (!place && !cast.has(role)) return
    const p = getActor(role)
    p.root.visible = !!place
    if (!place) return
    const [x, y, z, angle] = getPlaceCoords(role, place)
    p.root.position.set(x, y, z)
    p.root.rotation.y = Math.PI + angle
    p.pose(mood)
  }

  // Smoothly walk an actor along waypoints with gentle footstep bobbing and natural facing
  function walkActor(role, waypoints, mood = 'normal', duration = 1200, hideAtEnd = false) {
    const p = getActor(role)
    p.root.visible = true
    p.pose(mood)
    const pts = waypoints.map(w => Array.isArray(w) ? w : getPlaceCoords(role, w))
    p.root.position.set(pts[0][0], pts[0][1], pts[0][2])
    const start = performance.now()
    return new Promise(resolve => {
      const entry = { p, pts, start, duration, hideAtEnd, resolve, done: false }
      walks.push(entry)
      setTimeout(() => {
        if (!entry.done) stepWalks(start + duration + 10)
      }, duration + 90)
    })
  }

  function stepWalks(now) {
    for (let i = walks.length - 1; i >= 0; i--) {
      const w = walks[i]
      const raw = Math.min(1, (now - w.start) / w.duration)
      const k = raw * raw * (3 - 2 * raw)
      const segs = w.pts.length - 1
      const scaled = k * segs
      const idx = Math.min(segs - 1, Math.floor(scaled))
      const local = scaled - idx
      const a = w.pts[idx]
      const b = w.pts[idx + 1]
      const x = a[0] + (b[0] - a[0]) * local
      const y = a[1] + (b[1] - a[1]) * local
      const z = a[2] + (b[2] - a[2]) * local
      const bob = Math.abs(Math.sin(raw * Math.PI * Math.max(3, Math.round(w.duration / 260)))) * 0.038 * (1 - Math.max(0, (raw - 0.85) / 0.15))
      w.p.root.position.set(x, y + bob, z)

      const dx = b[0] - a[0]
      const dz = b[2] - a[2]
      const moveAngle = Math.hypot(dx, dz) > 0.01 ? Math.atan2(dx, dz) : Math.PI + b[3]
      const endAngle = Math.PI + w.pts[w.pts.length - 1][3]
      const blend = raw > 0.78 ? (raw - 0.78) / 0.22 : 0
      const diff = Math.atan2(Math.sin(endAngle - moveAngle), Math.cos(endAngle - moveAngle))
      w.p.root.rotation.y = moveAngle + diff * blend

      if (raw >= 1) {
        w.done = true
        const last = w.pts[w.pts.length - 1]
        w.p.root.position.set(last[0], last[1], last[2])
        w.p.root.rotation.y = Math.PI + last[3]
        if (w.hideAtEnd) w.p.root.visible = false
        walks.splice(i, 1)
        w.resolve()
      }
    }
  }

  function milk(where) {
    const m = shop.milk
    m.visible = where !== 'hide'
    m.scale.setScalar(1)
    if (where === 'delivery') {
      shop.straws.forEach(s => (s.visible = false))
      m.position.set(1.624, 0.934, 1.241)
      m.rotation.y = Math.PI
    } else if (where === 'counter') {
      m.position.set(1.861, 0.934, 1.155)
      m.rotation.y = -0.26
    } else if (where === 'table') {
      m.position.set(2.039, 0.805, 2.555)
      m.rotation.y = 0.15
    }
  }

  function table(mode) {
    snack.visible = mode !== 'hide'
    if (mode === 'together') {
      shop.milk.position.set(1.955, 0.805, 2.677)
      shop.milk.rotation.y = 0
      shop.milk.scale.setScalar(0.907)
    }
  }

  function prop(name, visible) {
    if (props[name]) props[name].visible = visible
  }

  const mouth = new T.Vector3()
  const base = new T.Vector3()
  const delta = new T.Vector3()
  function update(t) {
    stepWalks(performance.now())
    for (const p of cast.values()) if (p.root.visible) p.update(t)
    if (snack.visible && cast.get('mother')?.root.visible && shop.milk.scale.x < 1) {
      for (const [i, role] of ['kid', 'mother'].entries()) {
        const s = shop.straws[i]
        cast.get(role).mouth.getWorldPosition(mouth)
        shop.milk.worldToLocal(mouth)
        delta.copy(mouth).sub(s.position)
        base.set(role === 'kid' ? 0.055 : -0.055, 0.2, 0)
        s.scale.setScalar(delta.length() / base.length())
        s.quaternion.setFromUnitVectors(base.normalize(), delta.normalize())
      }
    }
  }

  function reset() {
    walks.length = 0
    for (const p of cast.values()) p.root.visible = false
    for (const key of ['camera', 'wallet', 'moon', 'mud']) prop(key, false)
    table('hide')
    milk('hide')
    shop.straws.forEach((s, i) => {
      s.visible = false
      s.scale.setScalar(1)
      s.rotation.set(0, 0, i ? 0.21 : -0.21)
    })
    props.ring(false)
    props.receiver.visible = true
    props.power(true)
  }

  function blocked(x, z) {
    if (snack.visible && x > 1.05 && x < 2.84 && z > 2.081) return true
    return [...cast.values()].some(a => {
      const p = a.root
      return p.visible && Math.hypot(x - p.position.x, z - p.position.z) < 0.407
    })
  }

  return { props, shot, actor, walkActor, getActor, milk, table, prop, update, updateCamera, reset, frame, blocked }
}
