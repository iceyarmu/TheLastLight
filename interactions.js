import { sfx, tap, tone, playSongStep, setFeedback, stopFeedback } from './sound.js'

function mountDiegetic(render) {
  const play = document.getElementById('play')
  if (play) play.hidden = false
  const speech = document.getElementById('speech')
  if (speech) speech.hidden = true
  const pin = document.getElementById('pin')
  if (pin) pin.hidden = true
  const host = document.getElementById('diegetic')
  host.replaceChildren()
  host.hidden = false
  return new Promise(resolve => {
    let cleanup
    const finish = value => {
      if (typeof cleanup === 'function') cleanup()
      host.replaceChildren()
      host.hidden = true
      resolve(value)
    }
    cleanup = render(host, finish)
  })
}

// 1. Nightly Opening Ritual: tear yesterday's evacuation row & sign "林远" (last stroke trails out of the box)
export function signShiftRitual(nightNum, dateStr, subtitle) {
  return mountDiegetic((host, done) => {
    const needsTear = nightNum > 1
    let torn = !needsTear
    let signed = false
    let progress = 0

    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '470px'
    card.innerHTML = `
      <h3>${subtitle}</h3>
      <p>${needsTear ? '撕下昨天那一页，签上名字，亮起今晚的灯。' : '老街拆迁前的最后七个夜班。在值班簿上签下你的名字，准备营业。'}</p>
      ${needsTear ? `
        <div id="tearRow" style="background:#f5e4c1;color:#5a4632;border-radius:6px;padding:10px 14px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;border:1px dashed #a88255;cursor:pointer;transition:transform .35s,opacity .35s">
          <span style="font-family:Consolas,monospace">10.${13 + nightNum}　05:10　已值班</span>
          <strong style="color:#b44128;font-size:13px">点击撕下 ✂</strong>
        </div>` : ''}
      <div style="background:#f7e7c4;color:#352a20;border-radius:8px;padding:12px 16px;text-align:left;position:relative;box-shadow:inset 0 0 0 1px #b8986b">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#7a6042;font-family:Consolas,monospace;border-bottom:1px dashed #b79569;padding-bottom:6px;margin-bottom:8px">
          <span>朝夕便利店 · 夜班签到</span>
          <span>${dateStr}</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <span style="font-size:14px;color:#624a32;white-space:nowrap">值班员</span>
          <div style="position:relative;flex:1;height:66px;border:1.5px solid #8a6c49;border-radius:4px;background:#fff5dd">
            <canvas id="signCanvas" width="320" height="84" style="position:static;width:100%;height:100%;cursor:crosshair;touch-action:none"></canvas>
            <div id="signHint" style="position:absolute;inset:0;display:grid;place-items:center;font-size:13px;color:#a0845c;pointer-events:none">在格子里划动签名「林远」</div>
          </div>
        </div>
      </div>
      <div class="d-row">
        <button class="d-btn" id="quickSign">提笔落款</button>
        <button class="d-btn gold" id="enterShift" disabled>开始今夜值班</button>
      </div>
    `
    host.append(card)

    const tearRow = card.querySelector('#tearRow')
    const canvas = card.querySelector('#signCanvas')
    const ctx = canvas.getContext('2d')
    const hint = card.querySelector('#signHint')
    const quick = card.querySelector('#quickSign')
    const enter = card.querySelector('#enterShift')

    function drawSignature(k) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, Math.min(canvas.width, k * 330), canvas.height)
      ctx.clip()
      ctx.fillStyle = '#243447'
      ctx.font = 'italic 46px KaiTi, STKaiti, serif'
      ctx.textBaseline = 'middle'
      ctx.fillText('林  远', 46, 44)
      // Deliberate long trailing final stroke of "远" stretching outside the inner box!
      ctx.strokeStyle = '#243447'
      ctx.lineWidth = 3.2
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(185, 56)
      ctx.quadraticCurveTo(245, 64, 314, 60)
      ctx.stroke()
      ctx.restore()
    }

    function refresh() {
      enter.disabled = !(torn && signed)
      quick.disabled = !torn || signed
      if (signed) hint.style.display = 'none'
    }

    if (tearRow) {
      tearRow.onclick = () => {
        if (torn) return
        torn = true
        sfx('tear')
        tearRow.style.transform = 'translateX(44px) rotate(4deg)'
        tearRow.style.opacity = '0'
        setTimeout(() => (tearRow.style.display = 'none'), 320)
        refresh()
      }
    }

    let drawing = false
    let lastX = 0
    function stroke(e) {
      if (!torn || signed) return
      const r = canvas.getBoundingClientRect()
      const x = (e.clientX - r.left) * canvas.width / r.width
      const delta = Math.abs(x - lastX)
      lastX = x
      progress = Math.min(1, progress + Math.max(0.035, delta / 260))
      if (Math.random() < 0.35) sfx('pen')
      drawSignature(progress)
      hint.style.display = 'none'
      if (progress >= 0.96) {
        signed = true
        drawSignature(1)
        sfx('paper')
        refresh()
      }
    }
    canvas.onpointerdown = e => {
      if (!torn) {
        tearRow?.click()
        return
      }
      drawing = true
      canvas.setPointerCapture(e.pointerId)
      const r = canvas.getBoundingClientRect()
      lastX = (e.clientX - r.left) * canvas.width / r.width
      stroke(e)
    }
    canvas.onpointermove = e => { if (drawing) stroke(e) }
    canvas.onlostpointercapture = () => { drawing = false }

    quick.onclick = () => {
      if (!torn) return
      let step = progress
      const anim = setInterval(() => {
        step = Math.min(1, step + 0.14)
        drawSignature(step)
        sfx('pen')
        if (step >= 1) {
          clearInterval(anim)
          signed = true
          refresh()
        }
      }, 45)
    }
    enter.onclick = () => {
      sfx('light')
      done(true)
    }
    refresh()
  })
}

// 2. Direct full-viewport Foggy Glass Wipe over the live 3D scene!
export function foggyGlassWipe({ title = '擦开窗上的雾', hint = '用鼠标或手指直接在玻璃上抹开水雾，看清街对面', action = '看清那扇窗', onProgress }) {
  return mountDiegetic((host, done) => {
    const fog = document.createElement('canvas')
    fog.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:auto;touch-action:none;cursor:grab'
    fog.width = Math.min(1280, Math.max(640, innerWidth))
    fog.height = Math.min(800, Math.max(420, innerHeight))
    const ctx = fog.getContext('2d')

    // Paint cozy misty condensation with water droplets
    const grad = ctx.createRadialGradient(fog.width * 0.5, fog.height * 0.45, 40, fog.width * 0.5, fog.height * 0.5, fog.width * 0.68)
    grad.addColorStop(0, 'rgba(205, 224, 236, 0.72)')
    grad.addColorStop(1, 'rgba(130, 162, 185, 0.88)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, fog.width, fog.height)
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = `rgba(240, 250, 255, ${0.12 + Math.random() * 0.25})`
      ctx.beginPath()
      ctx.arc(Math.random() * fog.width, Math.random() * fog.height, 1.5 + Math.random() * 5, 0, Math.PI * 2)
      ctx.fill()
    }
    host.append(fog)

    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.cssText = 'position:relative;z-index:2;max-width:460px'
    card.innerHTML = `
      <h3>${title}</h3>
      <p id="fogStatus">${hint}</p>
      <div class="d-row">
        <button class="d-btn" id="clearAll">用袖口整个擦开</button>
        <button class="d-btn gold" id="confirmFog" hidden>${action}</button>
      </div>
    `
    host.append(card)
    const status = card.querySelector('#fogStatus')
    const clearAll = card.querySelector('#clearAll')
    const confirm = card.querySelector('#confirmFog')

    const cols = 14, rows = 9
    const cleared = new Set()
    let wiping = false
    let finished = false
    let lastSound = 0

    function updateProgress() {
      const ratio = Math.min(1, cleared.size / (cols * rows * 0.34))
      onProgress?.(ratio)
      if (ratio >= 0.92 && !finished) {
        finished = true
        status.textContent = '水雾散开了——街对面亮着一扇二十八年前的窗。'
        confirm.hidden = false
        clearAll.hidden = true
      }
    }

    function wipeAt(clientX, clientY) {
      const r = fog.getBoundingClientRect()
      const x = (clientX - r.left) * fog.width / r.width
      const y = (clientY - r.top) * fog.height / r.height
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      const brush = ctx.createRadialGradient(x, y, 8, x, y, 68)
      brush.addColorStop(0, 'rgba(0,0,0,0.95)')
      brush.addColorStop(0.6, 'rgba(0,0,0,0.65)')
      brush.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = brush
      ctx.beginPath()
      ctx.arc(x, y, 68, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      const gx = Math.floor((x / fog.width) * cols)
      const gy = Math.floor((y / fog.height) * rows)
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const cx = gx + dx, cy = gy + dy
          if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) cleared.add(cx + ':' + cy)
        }
      }
      const now = performance.now()
      if (now - lastSound > 130) {
        sfx('wipe')
        lastSound = now
      }
      updateProgress()
    }

    fog.onpointerdown = e => {
      wiping = true
      fog.setPointerCapture(e.pointerId)
      wipeAt(e.clientX, e.clientY)
    }
    fog.onpointermove = e => { if (wiping) wipeAt(e.clientX, e.clientY) }
    fog.onlostpointercapture = () => { wiping = false }

    clearAll.onclick = () => {
      sfx('wipe')
      let step = 0
      const iv = setInterval(() => {
        step += 0.16
        fog.style.opacity = String(Math.max(0, 1 - step))
        onProgress?.(Math.min(1, step))
        if (step >= 1) {
          clearInterval(iv)
          finished = true
          done(true)
        }
      }, 45)
    }
    confirm.onclick = () => {
      fog.style.transition = 'opacity .35s'
      fog.style.opacity = '0'
      onProgress?.(1)
      setTimeout(() => done(true), 220)
    }
  })
}

// 3. Free-rhythm Handset Knock Pad (Night 1)
export function rhythmKnockPad(hold) {
  return mountDiegetic((host, done) => {
    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '460px'
    card.innerHTML = `
      <h3>敲出你的暗号</h3>
      <p id="rHint">轻轻敲几下听筒（1~5 下，什么节奏都行），听听二十八年前的她怎么回。</p>
      <div id="rDots" style="font-size:24px;letter-spacing:14px;color:#ffd082;margin:8px 0 14px">○ ○ ○ ○ ○</div>
      <div class="d-row">
        <button class="d-btn gold" id="tapBtn" style="padding:12px 26px;font-size:17px">敲一下听筒</button>
        <button class="d-btn" id="sendBtn" disabled>等她回应</button>
      </div>
    `
    host.append(card)
    const hint = card.querySelector('#rHint')
    const dots = card.querySelector('#rDots')
    const tapBtn = card.querySelector('#tapBtn')
    const sendBtn = card.querySelector('#sendBtn')
    const times = []

    const renderDots = (n, color = '#ffd082') => {
      dots.style.color = color
      dots.textContent = ('●'.repeat(n) + '○'.repeat(5 - n)).split('').join(' ')
    }
    renderDots(0)

    tapBtn.onclick = () => {
      if (times.length >= 5) return
      times.push(performance.now())
      tap(0.38)
      tapBtn.animate([{ transform: 'scale(0.94)' }, { transform: 'scale(1)' }], { duration: 120 })
      renderDots(times.length)
      sendBtn.disabled = false
      if (times.length === 5) tapBtn.disabled = true
    }

    sendBtn.onclick = async () => {
      tapBtn.hidden = sendBtn.hidden = true
      hint.textContent = '听筒那头，1998 年的儿科值班室……'
      renderDots(0, '#9ce8dc')
      for (let i = 0; i < times.length; i++) {
        await hold(i ? Math.max(120, Math.min(1400, times[i] - times[i - 1])) : 750)
        tap(0.24)
        renderDots(i + 1, '#9ce8dc')
      }
      await hold(680)
      done(times.length)
    }
  })
}

// 4. Physical Drag-Across-Window-Line Interaction (Night 1 handset & Night 7 lunchbox)
export function dragAcrossLine({
  title,
  hint,
  itemLabel,
  lineLabel = '窗沿刻线 · 过此线即告别',
  confirmText = '送过窗沿',
  extraAction,
  onMove
}) {
  return mountDiegetic((host, done) => {
    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '560px'
    card.innerHTML = `
      <h3>${title}</h3>
      <p id="dragMsg">${hint}</p>
      <div id="track" style="position:relative;height:66px;border-radius:10px;background:linear-gradient(90deg,#12283d,#1e3243 72%,#3e2820);border:1px solid #ffdf9a44;margin:10px 0;touch-action:none;overflow:hidden">
        <div style="position:absolute;top:0;bottom:0;left:78%;width:2px;background:#ffd37f;box-shadow:0 0 12px #ffca66"></div>
        <div style="position:absolute;top:5px;right:8px;font-size:11px;color:#ffdca0;opacity:.85">${lineLabel}</div>
        <div id="handle" style="position:absolute;top:9px;left:10px;height:46px;padding:0 18px;border-radius:8px;background:linear-gradient(120deg,#ffe4ac,#f4ba62);color:#2b1e18;font-weight:700;display:flex;align-items:center;gap:8px;cursor:grab;box-shadow:0 4px 16px #0006;user-select:none">
          <span>${itemLabel}</span><span style="opacity:.6">⇄</span>
        </div>
      </div>
      <div class="d-row">
        ${extraAction ? `<button class="d-btn" id="extraBtn">${extraAction.label}</button>` : ''}
        <button class="d-btn gold" id="finishBtn" disabled>${confirmText}</button>
      </div>
    `
    host.append(card)
    const msg = card.querySelector('#dragMsg')
    const track = card.querySelector('#track')
    const handle = card.querySelector('#handle')
    const finishBtn = card.querySelector('#finishBtn')
    const extraBtn = card.querySelector('#extraBtn')

    let ratio = 0
    let dragging = false
    let crossed = false

    function setRatio(r) {
      ratio = Math.max(0, Math.min(1, r))
      const maxX = Math.max(10, track.clientWidth - handle.offsetWidth - 18)
      handle.style.left = (10 + ratio * maxX) + 'px'
      onMove?.(ratio, msg)
      if (ratio >= 0.86) {
        crossed = true
        finishBtn.disabled = false
      } else {
        finishBtn.disabled = !crossed && ratio < 0.86
      }
    }

    function fromClientX(cx) {
      const rect = track.getBoundingClientRect()
      const maxX = Math.max(10, rect.width - handle.offsetWidth - 18)
      setRatio((cx - rect.left - handle.offsetWidth / 2 - 10) / maxX)
    }

    track.onpointerdown = e => {
      dragging = true
      track.setPointerCapture(e.pointerId)
      fromClientX(e.clientX)
    }
    track.onpointermove = e => { if (dragging) fromClientX(e.clientX) }
    track.onlostpointercapture = () => { dragging = false }

    if (extraBtn && extraAction) {
      extraBtn.onclick = () => extraAction.onClick(extraBtn, msg)
    }

    finishBtn.onclick = () => {
      setRatio(1)
      sfx('clink')
      done(true)
    }
    requestAnimationFrame(() => setRatio(0))
  })
}

// 5. Night 2: Wheelchair Low-Angle Toggle + Paint/Tape Guidance Strip
export function wheelchairGuideEditor({ onHeightToggle, onSelectStyle }) {
  return mountDiegetic((host, done) => {
    let low = false
    let style = 'wave'
    let progress = 0

    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '560px'
    card.innerHTML = `
      <h3>换个高度看门口</h3>
      <p id="wHint">先蹲下来，用轮椅和孩子的视角看看阿澈画好的指示牌。</p>
      <div class="d-row" style="margin-bottom:10px">
        <button class="d-btn gold" id="heightBtn">蹲下来 · 轮椅视角（0.88 米）</button>
      </div>
      <div id="drawZone" hidden>
        <div class="d-row" style="margin-bottom:10px">
          <button class="d-btn gold" id="optWave">保留壁画 · 把海浪往下延长</button>
          <button class="d-btn" id="optTape">借小宇的黄色绝缘胶带铺路</button>
        </div>
        <canvas id="routeCanvas" width="520" height="110" style="position:static;width:100%;height:auto;border-radius:8px;border:1px solid #ffe2a455;background:#0e2135;cursor:crosshair;touch-action:none"></canvas>
        <div class="d-row">
          <button class="d-btn" id="quickRoute">沿着地面一口气画好</button>
          <button class="d-btn gold" id="doneRoute" disabled>铺好了，喊阿澈来拍照</button>
        </div>
      </div>
    `
    host.append(card)
    const hint = card.querySelector('#wHint')
    const heightBtn = card.querySelector('#heightBtn')
    const drawZone = card.querySelector('#drawZone')
    const optWave = card.querySelector('#optWave')
    const optTape = card.querySelector('#optTape')
    const canvas = card.querySelector('#routeCanvas')
    const ctx = canvas.getContext('2d')
    const quickRoute = card.querySelector('#quickRoute')
    const doneRoute = card.querySelector('#doneRoute')

    function drawPreview() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#12253a'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.strokeStyle = '#ffffff22'
      ctx.setLineDash([8, 8])
      ctx.beginPath()
      ctx.moveTo(28, 55)
      ctx.lineTo(480, 55)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = '#ffe5ae88'
      ctx.font = '13px Microsoft YaHei'
      ctx.fillText('入口', 18, 22)
      ctx.fillText('老街班车上车口 →', 392, 22)

      const endX = 28 + progress * 445
      if (progress > 0.02) {
        if (style === 'wave') {
          ctx.strokeStyle = '#53c8df'
          ctx.lineWidth = 10
          ctx.lineCap = 'round'
          ctx.beginPath()
          for (let x = 28; x <= endX; x += 6) {
            const y = 55 + Math.sin(x * 0.045) * 18
            if (x === 28) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.stroke()
        } else {
          ctx.fillStyle = '#f6c945'
          ctx.fillRect(28, 43, endX - 28, 24)
          ctx.fillStyle = '#192a3c'
          for (let x = 44; x < endX - 14; x += 48) {
            ctx.font = 'bold 16px sans-serif'
            ctx.fillText('▸', x, 61)
          }
        }
        if (progress > 0.88) {
          ctx.fillStyle = style === 'wave' ? '#a6f3ff' : '#ffe88a'
          ctx.font = 'bold 24px sans-serif'
          ctx.fillText('→', 475, 63)
        }
      }
      doneRoute.disabled = progress < 0.92
    }

    heightBtn.onclick = () => {
      low = !low
      sfx('switch')
      onHeightToggle?.(low)
      heightBtn.textContent = low ? '站起来 · 对比普通视角' : '蹲下来 · 轮椅视角（0.88 米）'
      heightBtn.classList.toggle('gold', !low)
      if (low) {
        drawZone.hidden = false
        hint.textContent = '果然！高处的海浪全被行李挡住了。选一种方案，在地面向右拖出低处的指引线。'
        drawPreview()
      }
    }

    optWave.onclick = () => {
      style = 'wave'
      optWave.classList.add('gold')
      optTape.classList.remove('gold')
      onSelectStyle?.(style)
      sfx('paper')
      drawPreview()
    }
    optTape.onclick = () => {
      style = 'tape'
      optTape.classList.add('gold')
      optWave.classList.remove('gold')
      onSelectStyle?.(style)
      sfx('tear')
      drawPreview()
    }

    let dragging = false
    function paint(e) {
      const r = canvas.getBoundingClientRect()
      const k = Math.max(0, Math.min(1, (e.clientX - r.left - 20) / (r.width - 40)))
      if (k > progress) {
        progress = k
        if (Math.random() < 0.3) sfx(style === 'wave' ? 'wipe' : 'pen')
        drawPreview()
      }
    }
    canvas.onpointerdown = e => { dragging = true; canvas.setPointerCapture(e.pointerId); paint(e) }
    canvas.onpointermove = e => { if (dragging) paint(e) }
    canvas.onlostpointercapture = () => { dragging = false }

    quickRoute.onclick = () => {
      sfx(style === 'wave' ? 'wipe' : 'tear')
      progress = 1
      drawPreview()
    }
    doneRoute.onclick = () => {
      sfx('warm')
      done(style)
    }
  })
}

// 6A. Night 3: Luggage Scale Weighing Interaction
export function luggageScaleCheck() {
  return mountDiegetic((host, done) => {
    const weighed = new Set()
    let currentWeight = 0
    let targetWeight = 0
    let label = '空秤'

    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '500px'
    card.innerHTML = `
      <h3>柜台上的台秤</h3>
      <p id="sHint">周伯怀疑第二份半价会偷工减料。把两盒便当分别放上去称一称。</p>
      <div style="display:flex;align-items:center;justify-content:center;gap:22px;margin:8px 0 14px">
        <div style="width:116px;height:116px;border-radius:50%;border:4px solid #e7c27d;background:#fff4d4;position:relative;color:#2b2620">
          <div style="position:absolute;top:16px;left:0;right:0;font:bold 11px Consolas;color:#7a5a35">MAX 20 KG</div>
          <div id="needle" style="position:absolute;left:50%;bottom:50%;width:3px;height:42px;background:#c43b24;transform-origin:bottom center;transform:translateX(-50%) rotate(-55deg);transition:transform .45s cubic-bezier(.25,1.4,.5,1)"></div>
          <div style="position:absolute;left:50%;top:50%;width:10px;height:10px;border-radius:50%;background:#332b24;transform:translate(-50%,-50%)"></div>
          <div id="readout" style="position:absolute;bottom:14px;left:0;right:0;font:bold 16px Consolas;color:#2c4242">0 g</div>
        </div>
        <div style="text-align:left;font-size:14px;line-height:1.7">
          <div>当前挂秤：<strong id="curItem" style="color:#ffd88c">空秤</strong></div>
          <div id="compare" style="color:#a9d8cc;font-size:13px">还没称完两盒</div>
        </div>
      </div>
      <div class="d-row">
        <button class="d-btn" id="bChicken">称照烧鸡腿饭</button>
        <button class="d-btn" id="bEgg">称番茄炒蛋饭</button>
        <button class="d-btn" id="bFlip" hidden>换个方向再称一次</button>
        <button class="d-btn gold" id="sDone" hidden>收起台秤</button>
      </div>
    `
    host.append(card)
    const needle = card.querySelector('#needle')
    const readout = card.querySelector('#readout')
    const curItem = card.querySelector('#curItem')
    const compare = card.querySelector('#compare')
    const bChicken = card.querySelector('#bChicken')
    const bEgg = card.querySelector('#bEgg')
    const bFlip = card.querySelector('#bFlip')
    const sDone = card.querySelector('#sDone')

    function weigh(id, name) {
      weighed.add(id)
      sfx('clink')
      curItem.textContent = name
      needle.style.transform = 'translateX(-50%) rotate(28deg)'
      readout.textContent = '480 g'
      if (weighed.has('chicken') && weighed.has('egg') && !weighed.has('flip')) {
        compare.textContent = '两盒分毫不差，都是 480 克！周伯眯起眼睛……'
        bFlip.hidden = false
      } else if (weighed.has('flip')) {
        compare.textContent = '换个方向，还是 480 克。周伯心满意足地点了点头。'
        sDone.hidden = false
        bFlip.hidden = true
      } else {
        compare.textContent = name + '：480 克。再称另一盒对比一下。'
      }
    }
    bChicken.onclick = () => weigh('chicken', '照烧鸡腿饭')
    bEgg.onclick = () => weigh('egg', '番茄炒蛋饭')
    bFlip.onclick = () => weigh('flip', '换向复称 · 番茄炒蛋')
    sDone.onclick = () => { sfx('paper'); done(true) }
  })
}

// 6B. Night 3: Two-Cup Taste Test + Interactive Rice Smile Bento!
export function bentoTasteAndSmile() {
  return mountDiegetic((host, done) => {
    let sugarAdded = false
    let heated = false
    const peas = []
    let smiled = false

    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '560px'
    card.innerHTML = `
      <h3>两个一样的杯子 · 一盒微笑便当</h3>
      <p id="bHint">先在左杯加一小撮糖，和原味一起放进微波炉热一热，再给米饭摆个笑脸。</p>
      <div id="step1">
        <div class="d-row" style="margin:12px 0">
          <button class="d-btn" id="addSugar">左杯加一小撮糖</button>
          <button class="d-btn gold" id="heatBtn" disabled>放进微波炉加热</button>
        </div>
      </div>
      <div id="step2" hidden>
        <canvas id="bentoCanvas" width="460" height="240" style="position:static;width:min(100%,420px);height:auto;margin:4px auto;border-radius:10px;cursor:crosshair;touch-action:none"></canvas>
        <div class="d-row">
          <button class="d-btn" id="autoSmile">帮我摆好笑脸</button>
          <button class="d-btn gold" id="serveBento" disabled>端出热腾腾的便当</button>
        </div>
      </div>
    `
    host.append(card)
    const hint = card.querySelector('#bHint')
    const step1 = card.querySelector('#step1')
    const step2 = card.querySelector('#step2')
    const addSugar = card.querySelector('#addSugar')
    const heatBtn = card.querySelector('#heatBtn')
    const canvas = card.querySelector('#bentoCanvas')
    const ctx = canvas.getContext('2d')
    const autoSmile = card.querySelector('#autoSmile')
    const serveBento = card.querySelector('#serveBento')

    addSugar.onclick = () => {
      sugarAdded = true
      sfx('pen')
      addSugar.textContent = '✓ 已加糖（微甜版）'
      addSugar.disabled = true
      heatBtn.disabled = false
    }

    heatBtn.onclick = () => {
      if (heated) return
      heated = true
      heatBtn.disabled = true
      heatBtn.textContent = '微波炉加热中……'
      sfx('microwave_start')
      setTimeout(() => {
        sfx('microwave_ding')
        step1.hidden = true
        step2.hidden = false
        hint.textContent = '叮！热气腾腾。点左侧米饭放两颗豌豆当眼睛，再划一下贴上海苔笑脸。'
        drawBento()
      }, 900)
    }

    function drawBento() {
      ctx.clearRect(0, 0, 460, 240)
      // Lacquer bento tray
      ctx.fillStyle = '#331d1b'
      ctx.beginPath(); ctx.roundRect(8, 8, 444, 224, 22); ctx.fill()
      ctx.fillStyle = '#b4432e'
      ctx.beginPath(); ctx.roundRect(14, 14, 432, 212, 18); ctx.fill()
      // Rice compartment (left)
      ctx.fillStyle = '#faecd0'
      ctx.beginPath(); ctx.roundRect(26, 26, 196, 188, 14); ctx.fill()
      // Tomato & egg compartment (right top)
      ctx.fillStyle = '#d54b2a'
      ctx.beginPath(); ctx.roundRect(234, 26, 200, 122, 14); ctx.fill()
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? '#ffcf54' : '#ef5b32'
        ctx.beginPath()
        ctx.ellipse(260 + (i % 4) * 46, 52 + Math.floor(i / 4) * 34, 22, 15, i, 0, 7)
        ctx.fill()
      }
      // Greens (right bottom)
      ctx.fillStyle = '#4f8944'
      ctx.beginPath(); ctx.roundRect(234, 156, 200, 58, 12); ctx.fill()

      // Peas placed by player
      for (const [x, y] of peas) {
        ctx.fillStyle = '#397335'
        ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = '#9dd06b'
        ctx.beginPath(); ctx.arc(x - 3, y - 3, 3, 0, Math.PI * 2); ctx.fill()
      }
      // Nori smile
      if (smiled) {
        ctx.strokeStyle = '#253124'
        ctx.lineWidth = 7
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.arc(124, 126, 36, 0.35, Math.PI - 0.35)
        ctx.stroke()
      } else if (peas.length >= 2) {
        ctx.strokeStyle = '#b79d76'
        ctx.setLineDash([5, 5])
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(124, 126, 36, 0.35, Math.PI - 0.35)
        ctx.stroke()
        ctx.setLineDash([])
      }
      serveBento.disabled = !(peas.length >= 2 && smiled)
    }

    canvas.onclick = e => {
      const r = canvas.getBoundingClientRect()
      const x = (e.clientX - r.left) * canvas.width / r.width
      const y = (e.clientY - r.top) * canvas.height / r.height
      if (x > 224) return
      if (peas.length < 2) {
        peas.push([Math.max(55, Math.min(190, x)), Math.max(55, Math.min(130, y))])
        tone(peas.length === 1 ? 523 : 659, { duration: 0.25, gain: 0.08 })
      } else if (!smiled) {
        smiled = true
        tone(784, { duration: 0.4, gain: 0.09 })
      }
      drawBento()
    }

    autoSmile.onclick = () => {
      peas.length = 0
      peas.push([95, 98], [153, 98])
      smiled = true
      sfx('warm')
      drawBento()
    }

    serveBento.onclick = () => {
      sfx('microwave_ding')
      done({ style: '微笑版番茄炒蛋' })
    }
  })
}

// 7. Night 4: Real Live 3-Fader Multi-Track Mixer for 《留一盏灯》!
export function liveChoirMixer({ mode = 'mix' }) {
  return mountDiegetic((host, done) => {
    const isCatch = mode === 'catch'
    let father = isCatch ? 0.45 : 0.75
    let daughter = isCatch ? 0.75 : 0.85
    let kids = isCatch ? 0.85 : 0.85
    let keepRollCall = true
    let rhythmTap = true
    let caught = false
    let step = 0

    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '580px'
    card.innerHTML = `
      <h3>${isCatch ? '监听试音 · 谁在抢拍？' : '三轨混音台 · 《留一盏灯》'}</h3>
      <p id="mHint">${isCatch ? '顾川说有人抢拍。单独推高「老磁带（年轻顾川）」那根推子，仔细听一听。' : '实时推拉三个声部，调出你想留在朝夕便利店广播里的那一版合唱。'}</p>
      <div id="mLyric" style="font:clamp(17px,2.2vw,23px) var(--serif);letter-spacing:.14em;color:#ffe29b;min-height:1.8em;margin-bottom:8px">♪ 正在试音…</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;margin:8px 0 12px">
        <label style="background:#0d1f32;border:1px solid #ffdf9a38;border-radius:8px;padding:10px 8px">
          <div style="font-size:13px;color:#ffd48b;margin-bottom:6px">老磁带（年轻顾川）</div>
          <input id="fFather" type="range" min="0" max="100" value="${Math.round(father * 100)}" style="width:92%;accent-color:#f6b45a">
          <div id="vFather" style="font:12px Consolas;color:#d6d0c0;margin-top:4px">${Math.round(father * 100)}%</div>
        </label>
        <label style="background:#0d1f32;border:1px solid #ffdf9a38;border-radius:8px;padding:10px 8px">
          <div style="font-size:13px;color:#9de8dc;margin-bottom:6px">顾禾（女儿和声）</div>
          <input id="fDaughter" type="range" min="0" max="100" value="${Math.round(daughter * 100)}" style="width:92%;accent-color:#6fd5c6">
          <div id="vDaughter" style="font:12px Consolas;color:#d6d0c0;margin-top:4px">${Math.round(daughter * 100)}%</div>
        </label>
        <label style="background:#0d1f32;border:1px solid #ffdf9a38;border-radius:8px;padding:10px 8px">
          <div style="font-size:13px;color:#ffb496;margin-bottom:6px">全班孩子（合唱）</div>
          <input id="fKids" type="range" min="0" max="100" value="${Math.round(kids * 100)}" style="width:92%;accent-color:#f28f6b">
          <div id="vKids" style="font:12px Consolas;color:#d6d0c0;margin-top:4px">${Math.round(kids * 100)}%</div>
        </label>
      </div>
      ${isCatch ? '' : `
        <div class="d-row" style="margin-bottom:8px;font-size:13px">
          <button class="d-btn gold" id="rollBtn">✓ 保留开录前的点名声</button>
          <button class="d-btn gold" id="tapBtn">✓ 保留空饭盒打拍子</button>
        </div>`}
      <div class="d-row">
        <button class="d-btn gold" id="mDone" ${isCatch ? 'disabled' : ''}>${isCatch ? '听出来了：抢拍的是年轻的顾川' : '导出最终版 · 设为店内广播'}</button>
      </div>
    `
    host.append(card)
    const hint = card.querySelector('#mHint')
    const lyric = card.querySelector('#mLyric')
    const fFather = card.querySelector('#fFather')
    const fDaughter = card.querySelector('#fDaughter')
    const fKids = card.querySelector('#fKids')
    const vFather = card.querySelector('#vFather')
    const vDaughter = card.querySelector('#vDaughter')
    const vKids = card.querySelector('#vKids')
    const mDone = card.querySelector('#mDone')
    const rollBtn = card.querySelector('#rollBtn')
    const tapBtn = card.querySelector('#tapBtn')

    function sync() {
      father = fFather.valueAsNumber / 100
      daughter = fDaughter.valueAsNumber / 100
      kids = fKids.valueAsNumber / 100
      vFather.textContent = Math.round(father * 100) + '%'
      vDaughter.textContent = Math.round(daughter * 100) + '%'
      vKids.textContent = Math.round(kids * 100) + '%'
      if (isCatch && father >= 0.85 && !caught) {
        caught = true
        hint.textContent = '耳机里清清楚楚——急着唱出「天快亮啦」抢了半拍的，正是 27 岁时的顾川自己。'
        mDone.disabled = false
      }
    }
    fFather.oninput = fDaughter.oninput = fKids.oninput = sync

    if (rollBtn) {
      rollBtn.onclick = () => {
        keepRollCall = !keepRollCall
        rollBtn.classList.toggle('gold', keepRollCall)
        rollBtn.textContent = (keepRollCall ? '✓ ' : '') + '保留开录前的点名声'
        sfx('switch')
      }
    }
    if (tapBtn) {
      tapBtn.onclick = () => {
        rhythmTap = !rhythmTap
        tapBtn.classList.toggle('gold', rhythmTap)
        tapBtn.textContent = (rhythmTap ? '✓ ' : '') + '保留空饭盒打拍子'
        sfx('switch')
      }
    }

    const lyrics = [
      '「天」', '「天黑」', '「天黑了」', '「天黑了吗？」',
      '「灯」', '「灯还」', '「灯还亮」', '「灯还亮呀。」'
    ]
    const timer = setInterval(() => {
      playSongStep(step, { father, daughter, kids, rushFather: isCatch, rhythmTap })
      lyric.textContent = '♪  ' + lyrics[step % 8]
      step++
    }, 480)

    mDone.onclick = () => {
      clearInterval(timer)
      sfx('warm')
      done({ father, daughter, kids, keepRollCall, rhythmTap })
    }

    return () => clearInterval(timer)
  })
}

// 8A. Night 5: Dual-Phone Feedback Eliminator
export function dualPhoneTuner() {
  return mountDiegetic((host, done) => {
    let leftPos = 48
    let rightPos = 54
    let calm = false

    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '500px'
    card.innerHTML = `
      <h3>两部手机离得太近了</h3>
      <p id="tHint">王工的手机和店内座机靠在一起发出啸叫。把两路听筒往两边拉开，听清小满在说什么。</p>
      <div style="background:#0a1826;border-radius:8px;padding:12px;margin:8px 0 12px;border:1px solid #ffdf9a38">
        <div id="waveBar" style="height:10px;border-radius:5px;background:#e65845;transition:background .25s,width .15s;margin-bottom:10px"></div>
        <div style="display:flex;gap:14px;align-items:center">
          <label style="flex:1;font-size:13px">座机声道<input id="pL" type="range" min="0" max="50" value="46" style="width:100%;accent-color:#f6ba63"></label>
          <label style="flex:1;font-size:13px">王工手机<input id="pR" type="range" min="50" max="100" value="54" style="width:100%;accent-color:#74d6c7"></label>
        </div>
      </div>
      <div class="d-row">
        <button class="d-btn gold" id="tDone" disabled>啸叫停了，听清小满的话</button>
      </div>
    `
    host.append(card)
    const hint = card.querySelector('#tHint')
    const bar = card.querySelector('#waveBar')
    const pL = card.querySelector('#pL')
    const pR = card.querySelector('#pR')
    const tDone = card.querySelector('#tDone')

    function update() {
      leftPos = pL.valueAsNumber
      rightPos = pR.valueAsNumber
      const dist = rightPos - leftPos // 0..100
      const squeal = Math.max(0, 1 - dist / 68)
      setFeedback(squeal)
      bar.style.width = Math.max(12, squeal * 100) + '%'
      bar.style.background = squeal < 0.12 ? '#68d5b8' : squeal < 0.45 ? '#f4c05c' : '#e65845'
      if (squeal < 0.12) {
        calm = true
        hint.textContent = '啸叫彻底安静了。听筒里传来小满压低的声音：“爸是不是又一个人在外面坐着？”'
        tDone.disabled = false
      }
    }
    pL.oninput = pR.oninput = update
    update()

    tDone.onclick = () => {
      stopFeedback()
      sfx('switch')
      done(true)
    }
    return () => stopFeedback()
  })
}

// 8B. Night 5: Pull Open the Counter Drawer to reveal 3 rolls of sealing tape
export function pullTapeDrawer() {
  return mountDiegetic((host, done) => {
    let opened = false
    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '460px'
    card.innerHTML = `
      <h3>柜台下的工具抽屉</h3>
      <p id="dHint">小满在视频里问：“那条窗缝不是去年就补过了吗？”拉开抽屉看看里面藏着什么。</p>
      <div id="drawerBox" style="background:#563826;border:2px solid #966640;border-radius:10px;padding:18px;margin:10px 0;cursor:pointer;transition:transform .35s">
        <div id="drawerContent" style="font-size:15px;color:#ffdca2">点击拉开抽屉 ▾</div>
      </div>
      <div class="d-row">
        <button class="d-btn gold" id="dDone" hidden>忍住笑，把抽屉推回去</button>
      </div>
    `
    host.append(card)
    const box = card.querySelector('#drawerBox')
    const content = card.querySelector('#drawerContent')
    const dDone = card.querySelector('#dDone')

    box.onclick = () => {
      if (opened) return
      opened = true
      sfx('paper')
      box.style.background = '#2c1f18'
      box.style.transform = 'translateY(6px)'
      content.innerHTML = `
        <div style="display:flex;justify-content:center;gap:18px;margin-bottom:8px">
          ${['前年', '去年', '今年'].map(y => `
            <div style="text-align:center">
              <div style="width:48px;height:48px;border-radius:50%;border:12px solid #e6d5b2;background:#1b1512;margin:0 auto 4px;box-shadow:0 3px 8px #0006"></div>
              <small style="color:#d6c7a8;font-size:12px">${y}</small>
            </div>`).join('')}
        </div>
        <div style="font-size:14px;color:#ffe6b2">三卷只用了一小截的密封条，整整齐齐躺在里面。</div>
      `
      dDone.hidden = false
    }
    dDone.onclick = () => {
      sfx('switch')
      done(true)
    }
  })
}

// 9. Night 6: Outdoor Free-Walk & Window Observation HUD (lets you peek inside at 4 warm stations!)
export function outdoorObservation(game, spots) {
  return mountDiegetic((host, done) => {
    const visited = new Set()
    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '640px'
    card.innerHTML = `
      <h3>门外的二十分钟</h3>
      <p id="oHint">这是你第一次站在玻璃门外，看着自己的店。点下面四个窗口去看看大家替你干得怎么样（也可随时自由走动）。</p>
      <div class="d-row" id="spotBtns"></div>
      <div class="d-row" style="margin-top:12px">
        <button class="d-btn gold" id="returnBtn" disabled>推门回去（已看 0 / 4 处）</button>
      </div>
    `
    host.append(card)
    const hint = card.querySelector('#oHint')
    const spotBtns = card.querySelector('#spotBtns')
    const returnBtn = card.querySelector('#returnBtn')

    spots.forEach((spot, i) => {
      const b = document.createElement('button')
      b.className = 'd-btn'
      b.textContent = spot.label
      b.onclick = () => {
        visited.add(i)
        sfx('paper')
        game.shot(spot.shot)
        hint.textContent = spot.text
        b.classList.add('gold')
        b.textContent = '✓ ' + spot.label
        const count = visited.size
        returnBtn.disabled = count < 3
        returnBtn.textContent = count >= 3
          ? '看够了，推门回去'
          : `推门回去（再看 ${3 - count} 处）`
      }
      spotBtns.append(b)
    })

    returnBtn.onclick = () => {
      sfx('door')
      done(true)
    }
  })
}

// 10. Night 2: View Ah Che's 1998 "Two-Legged Yellow Sun" drawing & rub pencil over the back to reveal Mom's embossed note!
export function rubSunDrawing() {
  return mountDiegetic((host, done) => {
    let flipped = false
    let rubbed = 0
    const lines = [
      '阿澈小画家：',
      '小宇把他的小太阳分了你一半，',
      '长大以后，要替阿姨多画点亮堂的画。'
    ]
    const cells = new Set()

    const card = document.createElement('div')
    card.className = 'd-card'
    card.style.maxWidth = '540px'
    card.innerHTML = `
      <h3 id="sunTitle">阿澈藏了二十八年的旧画</h3>
      <p id="sunHint">画纸正面是一颗长着两只脚的黄太阳。翻到背面看看——纸上有圆珠笔垫着写过字的压痕。</p>
      <canvas id="sunCanvas" width="520" height="270" style="position:static;width:100%;height:auto;border-radius:8px;border:2px solid #ffe4aa88;background:#f9e9c2;cursor:pointer;touch-action:none"></canvas>
      <div class="d-row">
        <button class="d-btn gold" id="flipBtn">翻到画纸背面</button>
        <button class="d-btn" id="quickRub" hidden>一口气涂满拓印</button>
        <button class="d-btn gold" id="sunDone" hidden>收起画纸，递给小宇看</button>
      </div>
    `
    host.append(card)
    const title = card.querySelector('#sunTitle')
    const hint = card.querySelector('#sunHint')
    const canvas = card.querySelector('#sunCanvas')
    const ctx = canvas.getContext('2d')
    const flipBtn = card.querySelector('#flipBtn')
    const quickRub = card.querySelector('#quickRub')
    const sunDone = card.querySelector('#sunDone')

    function drawFront() {
      ctx.fillStyle = '#faebc6'
      ctx.fillRect(0, 0, 520, 270)
      // Childish rainy night window sketch
      ctx.fillStyle = '#253c59'
      ctx.fillRect(22, 18, 476, 198)
      // Convenience store warm glow
      ctx.fillStyle = '#d98a4a'
      ctx.fillRect(46, 112, 186, 90)
      ctx.fillStyle = '#fff0b8'
      ctx.fillRect(62, 128, 154, 60)
      // Two-legged yellow sun inside the window!
      ctx.fillStyle = '#ffbe2b'
      ctx.beginPath(); ctx.arc(140, 152, 24, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#6c3f1d'; ctx.lineWidth = 4; ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(132, 174); ctx.lineTo(128, 194); ctx.lineTo(120, 194)
      ctx.moveTo(148, 174); ctx.lineTo(152, 194); ctx.lineTo(160, 194)
      ctx.stroke()
      // Dashed sightline to Hospital Bed 6
      ctx.strokeStyle = '#ffe59c'
      ctx.setLineDash([6, 6])
      ctx.beginPath(); ctx.moveTo(232, 150); ctx.lineTo(356, 84); ctx.stroke()
      ctx.setLineDash([])
      // Hospital window
      ctx.fillStyle = '#ffe08d'
      ctx.fillRect(358, 44, 112, 82)
      ctx.fillStyle = '#2c4158'
      ctx.font = 'bold 16px Microsoft YaHei'
      ctx.fillText('儿科六床', 382, 92)
      ctx.fillStyle = '#5c4129'
      ctx.font = 'bold 20px KaiTi, serif'
      ctx.fillText('长着两只脚的黄太阳  ·  阿澈（八岁画）', 92, 248)
    }

    function drawBack() {
      ctx.fillStyle = '#f5e2b5'
      ctx.fillRect(0, 0, 520, 270)
      ctx.fillStyle = '#b4774c'
      ctx.font = '15px KaiTi, serif'
      ctx.fillText('市立医院 · 儿科便签纸背面（用铅笔左右涂抹显字）', 24, 30)
      for (let r = 0; r < 3; r++) {
        const y = 76 + r * 58
        ctx.fillStyle = '#cbb082'
        ctx.fillRect(26, y + 16, 468, 1.5)
      }
      ctx.save()
      ctx.beginPath()
      for (const key of cells) {
        const [gx, gy] = key.split(':').map(Number)
        ctx.rect(gx * 42, gy * 38, 46, 42)
      }
      ctx.clip()
      // Pencil graphite shading texture
      ctx.strokeStyle = 'rgba(65, 62, 74, 0.17)'
      ctx.lineWidth = 3
      for (let x = -40; x < 560; x += 7) {
        ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + 48, 255); ctx.stroke()
      }
      ctx.fillStyle = '#253c54'
      ctx.font = 'bold 24px KaiTi, STKaiti, serif'
      lines.forEach((line, r) => ctx.fillText(line, 32, 84 + r * 58))
      if (rubbed >= 1) {
        ctx.fillStyle = '#8e4028'
        ctx.font = '18px KaiTi, serif'
        ctx.fillText('—— 小宇妈妈  1998.07.18', 278, 244)
      }
      ctx.restore()
    }

    let dragging = false
    function rub(e) {
      if (!flipped || rubbed >= 1) return
      const r = canvas.getBoundingClientRect()
      const x = (e.clientX - r.left) * canvas.width / r.width
      const y = (e.clientY - r.top) * canvas.height / r.height
      const gx = Math.floor(x / 42), gy = Math.floor(y / 38)
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const cx = gx + dx, cy = gy + dy
          if (cx >= 0 && cx < 13 && cy >= 1 && cy < 7) cells.add(cx + ':' + cy)
        }
      }
      if (Math.random() < 0.35) sfx('pen')
      rubbed = Math.min(1, cells.size / 42)
      drawBack()
      if (rubbed >= 1) {
        for (let cx = 0; cx < 13; cx++) for (let cy = 0; cy < 8; cy++) cells.add(cx + ':' + cy)
        drawBack()
        sfx('warm')
        hint.textContent = '压痕全部显出来了——那是小宇妈妈当年垫在这张画纸上写下的回信。'
        quickRub.hidden = true
        sunDone.hidden = false
      }
    }

    flipBtn.onclick = () => {
      flipped = true
      sfx('paper')
      title.textContent = '铅笔拓印 · 纸背面的压痕'
      hint.textContent = '在纸面上左右涂抹，把当年圆珠笔压出的字迹显出来。'
      canvas.style.cursor = 'crosshair'
      flipBtn.hidden = true
      quickRub.hidden = false
      drawBack()
    }

    quickRub.onclick = () => {
      for (let cx = 0; cx < 13; cx++) for (let cy = 0; cy < 8; cy++) cells.add(cx + ':' + cy)
      rubbed = 1
      sfx('warm')
      drawBack()
      hint.textContent = '压痕全部显出来了——那是小宇妈妈当年垫在这张画纸上写下的回信。'
      quickRub.hidden = true
      sunDone.hidden = false
    }

    canvas.onpointerdown = e => {
      if (!flipped) { flipBtn.click(); return }
      dragging = true
      canvas.setPointerCapture(e.pointerId)
      rub(e)
    }
    canvas.onpointermove = e => { if (dragging) rub(e) }
    canvas.onlostpointercapture = () => { dragging = false }
    sunDone.onclick = () => { sfx('paper'); done(true) }

    drawFront()
  })
}

