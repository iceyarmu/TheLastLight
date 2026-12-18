let ctx, master, rainGain, rainSource, humGain, wetIn, musicTimer = null, musicMode = 'off'
let feedbackOsc = null, feedbackGain = null

const SCALE = {
  D3: 146.83, E3: 164.81, Fs3: 185.00, G3: 196.00, A3: 220.00, B3: 246.94,
  Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
  D5: 587.33, E5: 659.25, Fs5: 739.99
}

function ensureAudio() {
  if (ctx) return true
  try {
    ctx = new AudioContext()
  } catch {
    return false
  }
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // Warm stereo-like delay send for piano/guitar ambience
  wetIn = ctx.createGain()
  wetIn.gain.value = 0.24
  const delay = ctx.createDelay(0.6)
  delay.delayTime.value = 0.29
  const fb = ctx.createGain()
  fb.gain.value = 0.28
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 1900
  wetIn.connect(delay)
  delay.connect(lp)
  lp.connect(fb)
  fb.connect(delay)
  lp.connect(master)

  // Rain loop buffer
  const rainBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const samples = rainBuf.getChannelData(0)
  let v = 0
  for (let i = 0; i < samples.length; i++) {
    v = 0.972 * v + 0.06 * (Math.random() * 2 - 1)
    samples[i] = v + 0.055 * (Math.random() * 2 - 1)
  }
  rainSource = ctx.createBufferSource()
  rainSource.buffer = rainBuf
  rainSource.loop = true
  const rainFilter = ctx.createBiquadFilter()
  rainFilter.type = 'lowpass'
  rainFilter.frequency.value = 2600
  rainGain = ctx.createGain()
  rainGain.gain.value = 0.19
  rainSource.connect(rainFilter).connect(rainGain).connect(master)
  rainSource.start()

  // Subtle cozy convenience store fridge/fluorescent warmth hum
  const humOsc = ctx.createOscillator()
  humOsc.type = 'sine'
  humOsc.frequency.value = 110
  const humFilter = ctx.createBiquadFilter()
  humFilter.type = 'lowpass'
  humFilter.frequency.value = 240
  humGain = ctx.createGain()
  humGain.gain.value = 0.012
  humOsc.connect(humFilter).connect(humGain).connect(master)
  humOsc.start()

  return true
}

export function enableSound(on) {
  if (!on && !ctx) return
  if (!ensureAudio()) return
  if (on) ctx.resume()
  master.gain.setTargetAtTime(on ? 0.62 : 0, ctx.currentTime, 0.04)
}

export function rainLevel(level) {
  if (ctx && rainGain) rainGain.gain.setTargetAtTime(Math.max(0, level), ctx.currentTime, 0.22)
}

export function softenRain(quiet) {
  rainLevel(quiet ? 0.07 : 0.19)
}

export function setStoreHum(on) {
  if (ctx && humGain) humGain.gain.setTargetAtTime(on ? 0.013 : 0.002, ctx.currentTime, 0.35)
}

// Warm Rhodes / soft acoustic tone with harmonic bloom
export function tone(freq, {
  time = 0, duration = 0.8, gain = 0.1, type = 'triangle', brightness = 1600, wet = true
} = {}) {
  if (!ctx) return
  const start = ctx.currentTime + time
  const osc = ctx.createOscillator()
  const overtone = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const env = ctx.createGain()
  const overGain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  overtone.type = 'sine'
  overtone.frequency.setValueAtTime(freq * 2, start)
  overGain.gain.setValueAtTime(0.22, start)
  overGain.gain.exponentialRampToValueAtTime(0.01, start + Math.min(duration, 0.35))

  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(brightness, start)
  filter.frequency.exponentialRampToValueAtTime(Math.max(420, brightness * 0.4), start + duration)

  env.gain.setValueAtTime(0.0001, start)
  env.gain.linearRampToValueAtTime(gain, start + 0.018)
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  osc.connect(filter)
  overtone.connect(overGain).connect(filter)
  filter.connect(env)
  env.connect(master)
  if (wet && wetIn) env.connect(wetIn)

  osc.start(start)
  overtone.start(start)
  osc.stop(start + duration + 0.04)
  overtone.stop(start + duration + 0.04)
}

// Backward-compatible melody helper, upgraded with warm timbre
export function bell(notes, seconds = 0.24, gain = 0.14) {
  if (!ctx || !notes) return
  notes.forEach((hz, i) => {
    tone(hz, {
      time: seconds * i,
      duration: Math.max(0.28, seconds * 3.2),
      gain: gain * 0.9,
      type: 'sine',
      brightness: 2400,
      wet: true
    })
  })
}

export function chord(freqs, duration = 2.6, gain = 0.045, spread = 0.055) {
  if (!ctx) return
  freqs.forEach((f, i) => {
    tone(f, {
      time: i * spread,
      duration,
      gain: gain * (i === 0 ? 1.15 : 0.85),
      type: 'triangle',
      brightness: 1150,
      wet: true
    })
  })
}

export function tap(gain = 0.28) {
  if (!ctx) return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const level = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(760, t)
  osc.frequency.exponentialRampToValueAtTime(210, t + 0.055)
  level.gain.setValueAtTime(gain, t)
  level.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
  osc.connect(level).connect(master)
  osc.start(t)
  osc.stop(t + 0.13)
}

function noiseBurst(duration = 0.14, freq = 1400, gain = 0.08, q = 1.4) {
  if (!ctx) return
  const len = Math.max(64, Math.floor(ctx.sampleRate * duration))
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    const env = Math.sin((i / len) * Math.PI)
    d[i] = (Math.random() * 2 - 1) * env
  }
  const src = ctx.createBufferSource()
  src.buffer = buf
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = freq
  filter.Q.value = q
  const g = ctx.createGain()
  g.gain.value = gain
  src.connect(filter).connect(g).connect(master)
  src.start()
}

export function sfx(name) {
  if (!ctx) return
  switch (name) {
    case 'door':
      tone(880, { time: 0, duration: 0.72, gain: 0.11, type: 'sine', brightness: 2600 })
      tone(659.25, { time: 0.24, duration: 0.95, gain: 0.11, type: 'sine', brightness: 2200 })
      break
    case 'scan':
      tone(2080, { time: 0, duration: 0.085, gain: 0.09, type: 'sine', brightness: 3200, wet: false })
      break
    case 'microwave_start':
      tone(120, { time: 0, duration: 0.85, gain: 0.04, type: 'sine', brightness: 350, wet: false })
      break
    case 'microwave_ding':
      tone(1318.5, { time: 0, duration: 1.35, gain: 0.11, type: 'sine', brightness: 3000 })
      tone(2637, { time: 0, duration: 0.7, gain: 0.03, type: 'sine', brightness: 3600 })
      break
    case 'wipe':
      noiseBurst(0.11, 920 + Math.random() * 320, 0.055, 2.2)
      break
    case 'paper':
      noiseBurst(0.16, 2200, 0.065, 1.3)
      break
    case 'tear':
      noiseBurst(0.24, 2800, 0.09, 1.8)
      break
    case 'pen':
      noiseBurst(0.06, 3100, 0.035, 3.0)
      break
    case 'clink':
      tone(1480, { time: 0, duration: 0.42, gain: 0.075, type: 'sine', brightness: 3400 })
      tone(2217, { time: 0.03, duration: 0.35, gain: 0.045, type: 'sine', brightness: 3600 })
      break
    case 'switch':
      tap(0.24)
      noiseBurst(0.04, 1800, 0.05, 1.5)
      break
    case 'latch':
      tone(520, { time: 0, duration: 0.09, gain: 0.08, type: 'triangle', brightness: 1200, wet: false })
      tone(980, { time: 0.05, duration: 0.08, gain: 0.06, type: 'sine', brightness: 2000, wet: false })
      break
    case 'shutter':
      noiseBurst(0.07, 1700, 0.11, 1.2)
      tone(1220, { time: 0.02, duration: 0.08, gain: 0.06, type: 'triangle', wet: false })
      tone(420, { time: 0.09, duration: 0.18, gain: 0.05, type: 'sine', wet: false })
      break
    case 'phone_ring':
      for (let i = 0; i < 4; i++) {
        tone(i % 2 ? 1046 : 880, { time: i * 0.13, duration: 0.16, gain: 0.09, type: 'triangle', brightness: 2200 })
      }
      break
    case 'disconnect':
      for (let i = 0; i < 3; i++) {
        tone(425, { time: i * 0.34, duration: 0.22, gain: 0.06, type: 'sine', brightness: 900, wet: false })
      }
      break
    case 'dial':
      ;[697, 852, 941, 852].forEach((hz, i) => {
        tone(hz, { time: i * 0.09, duration: 0.08, gain: 0.07, type: 'sine', wet: false })
      })
      break
    case 'light':
      chord([SCALE.D4, SCALE.Fs4, SCALE.A4], 1.5, 0.06, 0.07)
      break
    case 'end':
      chord([SCALE.D4, SCALE.Fs4, SCALE.A4, SCALE.D5], 2.8, 0.055, 0.12)
      break
    case 'warm':
      chord([SCALE.G3, SCALE.B3, SCALE.D4, SCALE.Fs4], 2.2, 0.05, 0.08)
      break
    case 'tick':
      tone(620 + Math.random() * 60, { time: 0, duration: 0.035, gain: 0.014, type: 'sine', brightness: 1200, wet: false })
      break
  }
}

// Gentle procedural late-night Lo-Fi Rhodes ambience
const NIGHT_PROGRESSION = [
  [SCALE.D3, SCALE.A3, SCALE.Cs4, SCALE.Fs4],   // Dmaj7
  [SCALE.B3 * 0.5, SCALE.Fs3, SCALE.A3, SCALE.D4], // Bm7
  [SCALE.G3, SCALE.B3, SCALE.D4, SCALE.Fs4],    // Gmaj7
  [SCALE.A3, SCALE.Cs4, SCALE.E4, SCALE.G4]     // A7
]
const SONG_MOTIF = [
  [SCALE.D4, SCALE.Fs4, SCALE.A4, SCALE.Fs4],
  [SCALE.B4, SCALE.A4, SCALE.E4, SCALE.D4]
]
let chordStep = 0

export function setAmbientMusic(mode = 'night') {
  musicMode = mode
  if (musicTimer) {
    clearInterval(musicTimer)
    musicTimer = null
  }
  if (mode === 'off') return
  const tick = () => {
    if (!ctx || ctx.state !== 'running') return
    if (musicMode === 'night') {
      const notes = NIGHT_PROGRESSION[chordStep % NIGHT_PROGRESSION.length]
      chord(notes, 4.2, 0.026, 0.09)
      chordStep++
    } else if (musicMode === 'radio') {
      // Soft distant store radio humming "留一盏灯"
      const notes = NIGHT_PROGRESSION[chordStep % NIGHT_PROGRESSION.length]
      chord(notes, 3.4, 0.022, 0.07)
      const phrase = SONG_MOTIF[chordStep % 2]
      phrase.forEach((hz, i) => {
        tone(hz, { time: 0.4 + i * 0.52, duration: 0.65, gain: 0.026, type: 'sine', brightness: 1100 })
      })
      chordStep++
    }
  }
  musicTimer = setInterval(tick, mode === 'radio' ? 4400 : 5400)
  setTimeout(tick, 900)
}

// Night 5 dual-phone audio feedback squeal control
export function setFeedback(amount) {
  if (!ctx) return
  if (amount <= 0.01) {
    if (feedbackGain) {
      feedbackGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08)
    }
    return
  }
  if (!feedbackOsc) {
    feedbackOsc = ctx.createOscillator()
    feedbackOsc.type = 'sine'
    feedbackOsc.frequency.value = 1860
    feedbackGain = ctx.createGain()
    feedbackGain.gain.value = 0.0001
    feedbackOsc.connect(feedbackGain).connect(master)
    feedbackOsc.start()
  }
  feedbackOsc.frequency.setTargetAtTime(1620 + amount * 580, ctx.currentTime, 0.06)
  feedbackGain.gain.setTargetAtTime(Math.min(0.075, amount * 0.07), ctx.currentTime, 0.06)
}

export function stopFeedback() {
  if (feedbackOsc) {
    try { feedbackOsc.stop() } catch {}
    feedbackOsc.disconnect()
    feedbackOsc = null
  }
  if (feedbackGain) {
    feedbackGain.disconnect()
    feedbackGain = null
  }
}

// Night 4 real multi-track step player for 《留一盏灯》
const SONG_CALL = [SCALE.D4, SCALE.Fs4, SCALE.A4, SCALE.Fs4]
const SONG_REPLY = [SCALE.B4, SCALE.A4, SCALE.E4, SCALE.D4]
const SONG_HARMONY = [SCALE.Fs4, SCALE.D4, SCALE.G4, SCALE.Fs4]
const SONG_BASS = [SCALE.D3, SCALE.A3, SCALE.D3, SCALE.Fs3, SCALE.G3, SCALE.A3, SCALE.A3, SCALE.D3]

export function playSongStep(step, { father = 0.8, daughter = 0.8, kids = 0.8, rushFather = false, rhythmTap = true } = {}) {
  if (!ctx) return
  const idx = step % 8
  const isFirstHalf = idx < 4
  // Warm acoustic guitar bass & pluck
  if (father > 0.05 || daughter > 0.05 || kids > 0.05) {
    const baseGain = Math.max(father, daughter, kids)
    tone(SONG_BASS[idx], { time: 0, duration: 0.65, gain: 0.065 * baseGain, type: 'triangle', brightness: 850 })
    tone(SONG_BASS[idx] * 2, { time: 0.24, duration: 0.35, gain: 0.025 * baseGain, type: 'sine', brightness: 1300 })
  }
  if (isFirstHalf) {
    if (father > 0.02) {
      const offset = rushFather && idx === 3 ? -0.09 : 0
      tone(SONG_CALL[idx] * 0.5, { time: Math.max(0, offset), duration: 0.58, gain: 0.11 * father, type: 'triangle', brightness: 1450 })
      tone(SONG_CALL[idx], { time: Math.max(0, offset), duration: 0.45, gain: 0.045 * father, type: 'sine', brightness: 1800 })
    }
  } else {
    const r = idx - 4
    // Father's old track sings "天快亮啦" slightly ahead if rushFather is true
    if (father > 0.02) {
      const fOffset = rushFather ? 0 : 0.04
      tone(SONG_HARMONY[r] * 0.5, { time: fOffset, duration: 0.52, gain: 0.075 * father, type: 'triangle', brightness: 1100 })
    }
    if (daughter > 0.02) {
      tone(SONG_REPLY[r], { time: 0.02, duration: 0.62, gain: 0.1 * daughter, type: 'sine', brightness: 2200 })
    }
    if (kids > 0.02) {
      tone(SONG_REPLY[r], { time: 0.04, duration: 0.55, gain: 0.075 * kids, type: 'triangle', brightness: 2500 })
      tone(SONG_HARMONY[r], { time: 0.05, duration: 0.52, gain: 0.05 * kids, type: 'sine', brightness: 2000 })
      if (rhythmTap) tap(0.11 * kids)
    }
  }
}
