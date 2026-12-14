import type { Sound } from './types'

type AudioCtxCtor = new () => AudioContext

function getAudioCtor(): AudioCtxCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    AudioContext?: AudioCtxCtor
    webkitAudioContext?: AudioCtxCtor
  }
  return w.AudioContext ?? w.webkitAudioContext ?? null
}

const MASTER_VOL = 0.5
const BPM = 110
const STEP = 60 / BPM / 2 // 8th note
const LOOKAHEAD = 0.15
const TICK_MS = 30

// Am - F - C - G (root, third, fifth in Hz), bass an octave+ below
const CHORDS: ReadonlyArray<{ bass: number; arp: readonly number[] }> = [
  { bass: 55.0, arp: [220.0, 261.63, 329.63, 440.0] }, // Am
  { bass: 43.65, arp: [174.61, 220.0, 261.63, 349.23] }, // F
  { bass: 65.41, arp: [196.0, 261.63, 329.63, 392.0] }, // C
  { bass: 49.0, arp: [196.0, 246.94, 293.66, 392.0] }, // G
]

export function createSound(): Sound {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let sfx: GainNode | null = null
  let musicBus: GainNode | null = null
  let noiseBuf: AudioBuffer | null = null
  let musicTimer: ReturnType<typeof setInterval> | null = null
  let nextNoteTime = 0
  let stepIndex = 0

  const api: Sound = {
    muted: false,
    init,
    dispose,
    setMuted,
    startMusic,
    stopMusic,
    shoot,
    hit,
    explode,
    enemyShoot,
    hurt,
    shipDown,
    waveClear,
    start,
    advance,
  }

  function ready(): boolean {
    return ctx !== null && sfx !== null && !api.muted
  }

  function init(): void {
    if (ctx) {
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
      return
    }
    const Ctor = getAudioCtor()
    if (!Ctor) return
    try {
      ctx = new Ctor()
    } catch {
      ctx = null
      return
    }
    const c = ctx
    master = c.createGain()
    master.gain.value = api.muted ? 0 : MASTER_VOL
    const comp = c.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.knee.value = 20
    comp.ratio.value = 6
    comp.attack.value = 0.003
    comp.release.value = 0.2
    sfx = c.createGain()
    sfx.gain.value = 1
    musicBus = c.createGain()
    musicBus.gain.value = 0
    sfx.connect(master)
    musicBus.connect(master)
    master.connect(comp)
    comp.connect(c.destination)

    const len = c.sampleRate
    noiseBuf = c.createBuffer(1, len, c.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1

    if (c.state === 'suspended') void c.resume().catch(() => {})
  }

  function dispose(): void {
    stopScheduler()
    if (ctx) {
      const c = ctx
      ctx = null
      master = null
      sfx = null
      musicBus = null
      noiseBuf = null
      void c.close().catch(() => {})
    }
  }

  function setMuted(m: boolean): void {
    api.muted = m
    if (ctx && master) {
      const t = ctx.currentTime
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(master.gain.value, t)
      master.gain.linearRampToValueAtTime(m ? 0 : MASTER_VOL, t + 0.05)
    }
  }

  function tone(
    type: OscillatorType,
    f0: number,
    f1: number,
    dur: number,
    vol: number,
    delay = 0,
    bus: GainNode | null = sfx,
  ): void {
    if (!ctx || !bus) return
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(Math.max(f0, 1), t)
    if (f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur)
    }
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g)
    g.connect(bus)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }

  function noise(
    dur: number,
    vol: number,
    filterType: BiquadFilterType,
    f0: number,
    f1: number,
    delay = 0,
  ): void {
    if (!ctx || !sfx || !noiseBuf) return
    const t = ctx.currentTime + delay
    const src = ctx.createBufferSource()
    src.buffer = noiseBuf
    const filt = ctx.createBiquadFilter()
    filt.type = filterType
    filt.frequency.setValueAtTime(Math.max(f0, 10), t)
    filt.frequency.exponentialRampToValueAtTime(Math.max(f1, 10), t + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    src.connect(filt)
    filt.connect(g)
    g.connect(sfx)
    src.start(t, Math.random() * 0.5, dur + 0.02)
  }

  function shoot(): void {
    if (!ready()) return
    const f = 1300 * (0.92 + Math.random() * 0.16)
    tone(Math.random() < 0.5 ? 'square' : 'triangle', f, f * 0.46, 0.05, 0.03)
  }

  function hit(): void {
    if (!ready()) return
    noise(0.035, 0.1, 'highpass', 5000, 3000)
    tone('sine', 1800 * (0.95 + Math.random() * 0.1), 1500, 0.06, 0.05)
  }

  function explode(big = false): void {
    if (!ready()) return
    const dur = big ? 0.8 : 0.35
    const v = big ? 0.32 : 0.16
    noise(dur, v, 'lowpass', big ? 2200 : 3000, 100)
    tone('sine', big ? 140 : 160, 40, dur * 0.8, big ? 0.35 : 0.2)
  }

  function enemyShoot(): void {
    if (!ready()) return
    tone('triangle', 600, 250, 0.12, 0.05)
  }

  function hurt(): void {
    if (!ready()) return
    tone('sawtooth', 320, 70, 0.3, 0.09)
    noise(0.12, 0.12, 'bandpass', 1800, 400)
  }

  function shipDown(): void {
    if (!ready()) return
    tone('sawtooth', 500, 35, 1.0, 0.1)
    tone('sine', 160, 30, 1.0, 0.3)
    noise(1.0, 0.3, 'lowpass', 3000, 80)
  }

  function arpeggio(
    notes: readonly number[],
    gap: number,
    type: OscillatorType,
    dur: number,
    vol: number,
  ): void {
    notes.forEach((f, i) => tone(type, f, f, dur, vol, i * gap))
  }

  function waveClear(): void {
    if (!ready()) return
    arpeggio([523.25, 659.25, 783.99, 1046.5], 0.08, 'square', 0.14, 0.05)
  }

  function start(): void {
    if (!ready()) return
    arpeggio(
      [110, 164.81, 220, 329.63, 440, 659.25, 880],
      0.075,
      'triangle',
      0.2,
      0.08,
    )
    noise(0.5, 0.05, 'bandpass', 300, 4000)
    tone('square', 880, 880, 0.3, 0.03, 0.55)
  }

  function advance(): void {
    if (!ready()) return
    tone('sine', 660, 660, 0.12, 0.1)
    tone('sine', 990, 1100, 0.2, 0.1, 0.09)
  }

  // ---- music ----

  function scheduleStep(step: number, t: number): void {
    if (!ctx || !musicBus) return
    const chord = CHORDS[Math.floor(step / 8) % CHORDS.length]
    const s = step % 8
    // pulsing bass on every 8th
    tone('triangle', chord.bass * (s % 4 === 3 ? 2 : 1), chord.bass * (s % 4 === 3 ? 2 : 1), STEP * 0.9, 0.16, t - ctx.currentTime, musicBus)
    // sparse arpeggio on selected steps
    const arpPattern = [0, -1, 2, -1, 1, -1, 3, 2]
    const idx = arpPattern[s]
    if (idx >= 0) {
      tone('sine', chord.arp[idx], chord.arp[idx], STEP * 2.2, 0.07, t - ctx.currentTime, musicBus)
    }
  }

  function tick(): void {
    if (!ctx) return
    while (nextNoteTime < ctx.currentTime + LOOKAHEAD) {
      if (nextNoteTime >= ctx.currentTime - 0.02) {
        scheduleStep(stepIndex, nextNoteTime)
      }
      nextNoteTime += STEP
      stepIndex = (stepIndex + 1) % (CHORDS.length * 8)
    }
  }

  function stopScheduler(): void {
    if (musicTimer !== null) {
      clearInterval(musicTimer)
      musicTimer = null
    }
  }

  function startMusic(): void {
    if (!ctx || !musicBus) return
    stopScheduler()
    const t = ctx.currentTime
    musicBus.gain.cancelScheduledValues(t)
    musicBus.gain.setValueAtTime(musicBus.gain.value, t)
    musicBus.gain.linearRampToValueAtTime(0.35, t + 0.4)
    stepIndex = 0
    nextNoteTime = t + 0.05
    tick()
    musicTimer = setInterval(tick, TICK_MS)
  }

  function stopMusic(): void {
    stopScheduler()
    if (ctx && musicBus) {
      const t = ctx.currentTime
      musicBus.gain.cancelScheduledValues(t)
      musicBus.gain.setValueAtTime(musicBus.gain.value, t)
      musicBus.gain.linearRampToValueAtTime(0, t + 0.2)
    }
  }

  return api
}
