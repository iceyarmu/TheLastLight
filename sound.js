let ctx,master,volume,noise
export function enableSound(on) {
  if(!on && !ctx) return
  if(!ctx) {
    ctx=new AudioContext()
    master=ctx.createGain()
    master.connect(ctx.destination)
    const rain=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
    const samples=rain.getChannelData(0)
    let v=0
    for(let i=0;i<samples.length;i++){
      v=.972*v+.06*(Math.random()*2-1)
      samples[i]=v+.065*(Math.random()*2-1)
    }
    noise=ctx.createBufferSource()
    noise.buffer=rain
    noise.loop=true
    volume=ctx.createGain()
    volume.gain.value=.22
    noise.connect(volume).connect(master)
    noise.start()
  }
  if(on) ctx.resume()
  master.gain.setTargetAtTime(on?.58:0,ctx.currentTime,.03)
}
export function bell(notes,seconds=.24,gain=.155) {
  if(!ctx) return
  notes.forEach((hz,i)=>{
    const s=ctx.currentTime+seconds*i
    const osc=ctx.createOscillator()
    const g=ctx.createGain()
    osc.frequency.value=hz
    osc.connect(g).connect(master)
    g.gain.setValueAtTime(.0001,s)
    g.gain.exponentialRampToValueAtTime(gain,s+.015)
    g.gain.exponentialRampToValueAtTime(.0001,s+seconds*4)
    osc.start(s)
    osc.stop(s+seconds*4)
  })
}

export function softenRain(quiet){
  if(ctx)volume.gain.setTargetAtTime(quiet?.085:.22,ctx.currentTime,.46)
}

export function tap(gain) {
  if(!ctx)return
  const t=ctx.currentTime
  const osc=ctx.createOscillator()
  const level=ctx.createGain()
  osc.type='triangle'
  osc.frequency.setValueAtTime(800,t)
  osc.frequency.exponentialRampToValueAtTime(235,t+.052)
  level.gain.setValueAtTime(gain,t)
  level.gain.exponentialRampToValueAtTime(.0001,t+.12)
  osc.connect(level).connect(master)
  osc.start(t)
  osc.stop(t+.13)
}
