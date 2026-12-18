import * as T from 'three'
import { group, box, cyl, face, print, label, word, glow, shadow, light } from './art.js'

// Grounded old-street farewell anchors & persistent 3D memories left in the convenience store across the 7 rainy nights.
export function createStoreMemories(scene) {
  const root = group(scene)

  // 1. Across-street old-street redevelopment / shuttered notice board (replaces sci-fi ferry board; dissolves when Night Window lights up 1998 hospital)
  const noticeMat = print(1280, 850, c => {
    const sky = c.createLinearGradient(0, 0, 0, 850)
    sky.addColorStop(0, '#071323')
    sky.addColorStop(1, '#102438')
    c.fillStyle = sky
    c.fillRect(0, 0, 1280, 850)
    // Shuttered old hospital silhouette in darkness (moved out, waiting for demolition)
    c.fillStyle = '#0c1c2e'
    c.fillRect(190, 95, 900, 740)
    c.strokeStyle = '#243c54'
    c.lineWidth = 6
    c.strokeRect(190, 95, 900, 740)
    // Dark unlit ward windows
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 4; col++) {
        c.fillStyle = '#07111e'
        c.fillRect(255 + col * 200, 170 + r * 175, 140, 110)
        c.strokeStyle = '#1b3147'
        c.lineWidth = 4
        c.strokeRect(255 + col * 200, 170 + r * 175, 140, 110)
      }
    }
    // Faded blue demolition / relocation banner hung across the old hospital fence
    c.fillStyle = '#14334a'
    c.fillRect(210, 620, 860, 150)
    c.strokeStyle = '#4e7994'
    c.lineWidth = 4
    c.strokeRect(216, 626, 848, 138)
    word(c, '原 市 立 医 院 旧 址  ·  已 搬 迁', 640, 672, 42, '#cfe7f2')
    word(c, '老 街 改 造 倒 计 时  ·  末 班 接 驳 车  05 : 10', 640, 730, 32, '#9cc4d6')
  })
  noticeMat.transparent = true
  noticeMat.depthWrite = false
  const stationBoard = face(root, noticeMat, 1.83, 4.68, 17.96, 6.55, 4.36, Math.PI)

  // 2. Night Window brass pass-through frame & engraved sill line on the right bay window
  const nightWindow = group(root, 3.62, 0.93, 3.92)
  box(nightWindow, 0x7e542a, 0, 0.56, 0, 0.96, 0.045, 0.14)
  box(nightWindow, 0x7e542a, 0, 0.02, 0, 0.96, 0.04, 0.24)
  for (const s of [-1, 1]) box(nightWindow, 0x7e542a, s * 0.46, 0.29, 0, 0.045, 0.56, 0.14)
  box(nightWindow, light(0xffcf77), 0, 0.044, 0, 0.86, 0.004, 0.012)
  box(nightWindow, 0x3b2a19, 0.34, 0.055, -0.05, 0.11, 0.028, 0.04)
  const slotGlow = glow(nightWindow, 0.34, 0.09, -0.05, 0.34, 0.34, 0xffc66d, 0.38)
  const windowGlow = glow(nightWindow, 0, 0.3, -0.08, 1.35, 0.95, 0xffc472, 0.18)
  windowGlow.visible = false

  // 3. Six Old Wooden/Brass Keepsake Drawers (寄存匣) on the counter
  const lockers = group(root, 1.15, 0.93, 1.24)
  lockers.rotation.y = Math.PI
  box(lockers, 0x563922, 0, 0.048, 0, 0.44, 0.092, 0.22)
  const lockerLEDs = []
  const lockerHalos = []
  for (let i = 0; i < 6; i++) {
    const x = -0.175 + i * 0.07
    box(lockers, i === 5 ? 0x8e6b3e : 0xb28749, x, 0.052, 0.106, 0.058, 0.072, 0.014)
    const led = cyl(lockers, 0x5c231a, x, 0.084, 0.114, 0.008, 0.008)
    led.rotation.x = Math.PI / 2
    const halo = glow(lockers, x, 0.084, 0.135, 0.11, 0.11, 0xff5533, 0.48)
    lockerLEDs.push(led)
    lockerHalos.push(halo)
  }
  const sixthSeal = face(
    lockers,
    label('本人亲领', '#ebd4a2', '#8c3b27', 176, 64, 30),
    0.175, 0.052, 0.116, 0.072, 0.028
  )
  sixthSeal.rotation.z = -0.15

  // 4. 7-Day Old-Street Countdown Notice stuck on the glass door
  const boardMesh = face(root, new T.MeshBasicMaterial(), -0.62, 1.72, 3.97, 0.62, 0.86, Math.PI)
  const boardOuter = face(root, new T.MeshBasicMaterial(), -0.62, 1.72, 4.04, 0.62, 0.86, 0)
  function updateDepartureBoard(nightNum) {
    const daysLeft = 8 - nightNum
    const mat = print(420, 580, (c, w, h) => {
      c.fillStyle = '#f8e9c8'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#184b4d'
      c.fillRect(0, 0, w, 96)
      word(c, '老 街 告 别 倒 计 时', w / 2, 40, 34, '#fff2cf')
      word(c, `距朝夕便利店打烊 · 还剩 ${daysLeft} 天`, w / 2, 76, 20, '#a4e3d7')
      for (let d = 1; d <= 7; d++) {
        const y = 126 + (d - 1) * 60
        const past = d < nightNum
        const today = d === nightNum
        c.fillStyle = past ? '#dfd2b5' : today ? '#ffd98f' : '#f4e3be'
        c.fillRect(24, y - 22, w - 48, 48)
        c.strokeStyle = '#9b8564'
        c.lineWidth = 1.5
        c.strokeRect(24, y - 22, w - 48, 48)
        word(c, `10.${14 + d}   05:10`, 132, y + 2, 24, past ? '#9a8b74' : '#26343c', 'Consolas')
        word(c, past ? '已值班' : today ? '今夜营业' : '老街班车', 318, y + 2, 22, past ? '#9a8b74' : today ? '#b03b22' : '#436064')
        if (past) {
          c.strokeStyle = '#a04b36'
          c.lineWidth = 3
          c.beginPath()
          c.moveTo(36, y)
          c.lineTo(w - 36, y)
          c.stroke()
        }
      }
    })
    boardMesh.material.map?.dispose()
    boardMesh.material.dispose()
    boardMesh.material = mat
    boardOuter.material = mat
  }

  // 5. Night 1 Memory: Xiaoyu's colorful plug labels & recovered tag dish
  const cableTags = group(root, 2.72, 0.935, 1.38)
  ;[0xff6b4a, 0x4ecdc4, 0xffd166, 0x86c5ff].forEach((col, i) => {
    box(cableTags, col, -0.18 + i * 0.11, 0.015, 0, 0.065, 0.022, 0.04)
    cyl(cableTags, 0x222a33, -0.18 + i * 0.11, 0.008, 0.05, 0.005, 0.1).rotation.x = Math.PI / 2
  })
  cableTags.visible = false

  const brassDish = group(root, 3.05, 0.934, 1.15)
  cyl(brassDish, 0x7a5c3c, 0, 0.008, 0, 0.09, 0.015)
  const brassTag = box(brassDish, 0xe8b858, 0, 0.02, 0, 0.075, 0.008, 0.042)
  brassTag.rotation.y = 0.25
  brassDish.visible = false

  // 6. Night 2 Memory: Ah Che's low floor guide (wave OR yellow tape) + two-legged yellow sun drawing
  const guideWave = group(root)
  const waveMat = print(1024, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h)
    c.strokeStyle = '#53c8df'
    c.lineWidth = 24
    c.lineCap = 'round'
    c.beginPath()
    for (let x = 40; x < 880; x += 20) {
      const y = 128 + Math.sin(x * 0.025) * 44
      if (x === 40) c.moveTo(x, y)
      else c.lineTo(x, y)
    }
    c.stroke()
    c.beginPath()
    c.moveTo(850, 74)
    c.lineTo(940, 128)
    c.lineTo(850, 182)
    c.stroke()
    word(c, '→  老 街 班 车 上 车 口', 450, 212, 34, '#e6faff')
  }, true)
  const wavePlane = face(guideWave, waveMat, 0.25, 0.018, 3.15, 2.5, 0.62)
  wavePlane.rotation.x = -Math.PI / 2
  wavePlane.rotation.z = Math.PI
  guideWave.visible = false

  const guideTape = group(root)
  const tapeMat = light(0xf6c945)
  box(guideTape, tapeMat, 0.25, 0.015, 3.15, 2.4, 0.004, 0.1)
  for (let i = 0; i < 4; i++) {
    const chev = box(guideTape, tapeMat, -0.75 + i * 0.55, 0.016, 3.15, 0.22, 0.004, 0.06)
    chev.rotation.y = 0.65
    const chev2 = box(guideTape, tapeMat, -0.75 + i * 0.55, 0.016, 3.15, 0.22, 0.004, 0.06)
    chev2.rotation.y = -0.65
  }
  guideTape.visible = false

  const sunDoodle = face(
    root,
    print(256, 256, c => {
      c.fillStyle = '#fff0cb'
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#ffb82e'
      c.beginPath()
      c.arc(128, 108, 52, 0, Math.PI * 2)
      c.fill()
      c.strokeStyle = '#6c4220'
      c.lineWidth = 7
      c.lineCap = 'round'
      c.beginPath()
      c.moveTo(110, 158); c.lineTo(104, 210); c.lineTo(88, 210)
      c.moveTo(146, 158); c.lineTo(152, 210); c.lineTo(168, 210)
      c.stroke()
      c.fillStyle = '#3a2210'
      c.beginPath(); c.arc(112, 100, 5, 0, 7); c.arc(144, 100, 5, 0, 7); c.fill()
      word(c, '小太阳 · 阿澈画', 128, 236, 22, '#7d4d25', 'KaiTi')
    }),
    0.45, 0.72, 1.65, 0.26, 0.26
  )
  sunDoodle.visible = false

  // 7. Night 3 Memory: Warm Bento Cabinet + 13-meal order slip
  const warmer = group(root, 3.92, 0.93, 1.24)
  warmer.rotation.y = Math.PI
  box(warmer, 0x3b2c27, 0, 0.28, 0, 0.58, 0.56, 0.42)
  box(warmer, light(0xffcf87), 0, 0.29, 0.205, 0.5, 0.44, 0.02)
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col++) {
      box(warmer, 0xb7432a, col * 0.145, 0.17 + row * 0.19, 0.14, 0.12, 0.055, 0.14)
    }
  }
  face(
    warmer,
    print(256, 320, c => {
      c.fillStyle = '#fff1cc'
      c.fillRect(0, 0, 256, 320)
      word(c, '明日订餐单', 128, 42, 30, '#8d3622')
      word(c, '周伯 + 工友 × 12', 128, 108, 22, '#2d3a3a')
      word(c, '阿晴        × 1', 128, 152, 22, '#2d3a3a')
      word(c, '合计  13 份', 128, 228, 34, '#bd4226')
      word(c, '番茄炒蛋 · 笑脸版', 128, 278, 18, '#6a553d')
    }),
    -0.295, 0.3, 0, 0.22, 0.28, -Math.PI / 2
  )
  glow(warmer, 0, 0.3, 0.34, 0.95, 0.85, 0xffaa4c, 0.32)
  warmer.visible = false

  // 8. Night 4 Memory: Glowing cassette radio playing 《留一盏灯》
  const radioGlow = glow(root, 3.45, 1.11, 1.16, 0.52, 0.36, 0xffc66b, 0.42)
  radioGlow.visible = false

  // 9. Night 5 Memory: Fresh window weatherstrip + 3 rolls of sealing tape
  const weatherstrip = box(root, 0xdfd3b4, 3.21, 1.67, 3.96, 0.032, 2.52, 0.025)
  weatherstrip.visible = false
  const tapeRolls = group(root, 2.02, 0.935, 1.05)
  for (let i = 0; i < 3; i++) {
    cyl(tapeRolls, 0xd8c9a8, -0.09 + i * 0.09, 0.018, 0, 0.038, 0.032)
    cyl(tapeRolls, 0x3b3532, -0.09 + i * 0.09, 0.019, 0, 0.016, 0.034)
  }
  tapeRolls.visible = false

  // 10. Night 6 & 7 Memory: Neighbor shift schedule + outdoor chair under awning
  const neighborSchedule = face(
    root,
    print(400, 480, (c, w, h) => {
      c.fillStyle = '#fff0cb'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#b4472c'
      c.fillRect(0, 0, w, 72)
      word(c, '临时替班表 · 04:40-05:00', w / 2, 38, 25, '#fff6db')
      const rows = [
        ['收银与广播', '阿宁'],
        ['门口引导', '阿澈 · 小宇'],
        ['热食发放', '阿晴 · 周伯'],
        ['现场调度', '王工'],
        ['林远', '吃饭（二十分钟）']
      ]
      rows.forEach(([job, who], idx) => {
        const y = 120 + idx * 66
        word(c, job, 108, y, 22, '#4a3d2d')
        word(c, who, 290, y, 24, idx === 4 ? '#b83c24' : '#1b5352', 'KaiTi')
      })
    }),
    0.55, 1.72, 3.97, 0.56, 0.68, Math.PI
  )
  neighborSchedule.visible = false

  const outsideChair = group(root, 3.62, -0.11, 4.72)
  cyl(outsideChair, 0x162431, 0, 0.04, 0, 0.19, 0.05)
  cyl(outsideChair, 0x3b484b, 0, 0.34, 0, 0.04, 0.58)
  cyl(outsideChair, 0xa05b32, 0, 0.64, 0, 0.21, 0.08)
  cyl(outsideChair, 0xbd4229, 0, 0.69, 0, 0.21, 0.06)
  shadow(outsideChair, 0, 0.01, 0, 0.9, 0.8)
  outsideChair.visible = false

  function sync(nightNum, memory = {}) {
    updateDepartureBoard(nightNum)
    for (let i = 0; i < 6; i++) {
      const cleared = i < Math.min(5, nightNum - 1) || (i === 5 && nightNum >= 7)
      const isMystery = i === 5 && nightNum < 7
      lockerLEDs[i].material = light(cleared ? 0x3f8f7c : isMystery ? 0xff4b2b : 0xffb354)
      lockerHalos[i].visible = !cleared
      lockerHalos[i].material.color.setHex(isMystery ? 0xff4b2b : 0xffb354)
    }
    sixthSeal.visible = nightNum < 7

    const n1Done = Boolean(memory[1]) || nightNum > 1
    const n2Done = Boolean(memory[2]) || nightNum > 2
    const n3Done = Boolean(memory[3]) || nightNum > 3
    const n4Done = Boolean(memory[4]) || nightNum > 4
    const n5Done = Boolean(memory[5]) || nightNum > 5
    const n6Done = Boolean(memory[6]) || nightNum > 6

    cableTags.visible = n1Done
    brassDish.visible = n1Done
    const useTape = memory[2]?.style === 'tape'
    guideWave.visible = n2Done && !useTape
    guideTape.visible = n2Done && useTape
    sunDoodle.visible = n2Done
    warmer.visible = n3Done
    radioGlow.visible = n4Done
    weatherstrip.visible = n5Done
    tapeRolls.visible = n5Done
    neighborSchedule.visible = n6Done
    outsideChair.visible = n6Done
  }

  function setNightWindowOpen(open, fogProgress = open ? 1 : 0) {
    stationBoard.visible = fogProgress < 0.99
    noticeMat.opacity = Math.max(0, 1 - fogProgress)
    windowGlow.visible = open || fogProgress > 0.05
    slotGlow.visible = !open
  }

  function update(t) {
    if (lockerHalos[5].visible) {
      lockerHalos[5].material.opacity = 0.26 + 0.32 * (0.5 + 0.5 * Math.sin(t * 2.2))
    }
    if (radioGlow.visible) {
      radioGlow.material.opacity = 0.28 + 0.14 * Math.sin(t * 3.1)
    }
  }

  return {
    root,
    stationBoard,
    nightWindow,
    lockers,
    cableTags,
    brassDish,
    guideWave,
    guideTape,
    sunDoodle,
    warmer,
    radioGlow,
    weatherstrip,
    tapeRolls,
    neighborSchedule,
    outsideChair,
    sync,
    setNightWindowOpen,
    update
  }
}
