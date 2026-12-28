/**
 * Mesin musik suasana orisinal berbasis Web Audio API.
 *
 * Tidak ada file audio atau sampel pihak ketiga di sini: seluruh suara
 * (koto-like pluck, pad, bass, lonceng, dan angin tipis) disintesis langsung
 * dari oscillator + noise. Melodi menggunakan tangga nada pentatonik Jepang
 * (Hirajoshi: D–E–F–A–Bb) dan merupakan komposisi orisinal, bukan transkripsi
 * lagu berhak cipta.
 */

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext
}

const BPM = 62
const BEAT = 60 / BPM
const EIGHTH = BEAT / 2
const BAR = BEAT * 4
const TOTAL_BARS = 16
const LOOP_DURATION = BAR * TOTAL_BARS
const SWING = 0.026

/** 16 bar, masing-masing 8 ketukan seperdelapan. null = jeda. */
const MELODY: (number | null)[][] = [
  [74, null, 69, null, 65, null, 69, null],
  [70, null, 69, null, 65, null, 64, null],
  [62, null, 64, null, 65, null, 69, null],
  [65, null, 64, null, 62, null, null, null],
  [74, null, 76, null, 77, null, 76, null],
  [74, null, 70, null, 69, null, 65, null],
  [69, null, 70, null, 69, null, 65, null],
  [64, null, 65, null, 64, null, 62, null],
  [69, null, 74, null, 77, null, 74, null],
  [70, null, 69, null, 65, null, 69, null],
  [64, null, 65, null, 69, null, 70, null],
  [69, null, 65, null, 64, null, 62, null],
  [74, null, 77, null, 81, null, 77, null],
  [76, null, 74, null, 70, null, 69, null],
  [65, null, 69, null, 70, null, 69, null],
  [65, null, 64, null, 62, null, null, null],
]

interface PadChord {
  startBar: number
  bars: number
  notes: [number, number, number]
  bass: number
}

const CHORDS: PadChord[] = [
  { startBar: 0, bars: 2, notes: [50, 57, 64], bass: 38 },
  { startBar: 2, bars: 2, notes: [46, 53, 62], bass: 46 },
  { startBar: 4, bars: 2, notes: [50, 57, 65], bass: 38 },
  { startBar: 6, bars: 2, notes: [43, 50, 58], bass: 43 },
  { startBar: 8, bars: 2, notes: [46, 53, 62], bass: 46 },
  { startBar: 10, bars: 2, notes: [41, 48, 57], bass: 41 },
  { startBar: 12, bars: 2, notes: [50, 57, 65], bass: 38 },
  { startBar: 14, bars: 2, notes: [50, 57, 64], bass: 38 },
]

const BELLS: { bar: number; beatOffset: number; midi: number }[] = [
  { bar: 0, beatOffset: 0, midi: 81 },
  { bar: 4, beatOffset: 2, midi: 77 },
  { bar: 8, beatOffset: 0, midi: 86 },
  { bar: 12, beatOffset: 1.5, midi: 81 },
]

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function midiToHz(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

/** Reverb impulse response: noise yang dihaluskan dengan ekor eksponensial. */
function createImpulse(ctx: AudioContext, seconds = 2.9, decay = 2.8): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds)
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate)

  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel)
    let smoothed = 0
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1
      smoothed = smoothed * 0.58 + white * 0.42
      const fadeIn = Math.min(1, i / 480)
      data[i] = smoothed * Math.pow(1 - i / length, decay) * fadeIn
    }
  }

  return impulse
}

export class AmbientSynth {
  private ctx: AudioContext | null = null
  private bus: GainNode | null = null
  private master: GainNode | null = null
  private timer: number | null = null
  private nextLoopTime = 0
  private volume: number

  constructor(initialVolume = 0.65) {
    this.volume = clamp01(initialVolume)
  }

  private ensureContext(): AudioContext {
    if (this.ctx) return this.ctx

    const Ctor =
      window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext
    if (!Ctor) {
      throw new Error('Browser ini belum mendukung Web Audio API.')
    }

    const ctx = new Ctor()

    const master = ctx.createGain()
    master.gain.value = this.volume * 0.9

    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -18
    compressor.knee.value = 24
    compressor.ratio.value = 3
    compressor.attack.value = 0.01
    compressor.release.value = 0.3

    master.connect(compressor)
    compressor.connect(ctx.destination)

    const bus = ctx.createGain()
    bus.gain.value = 1

    const dry = ctx.createGain()
    dry.gain.value = 0.82
    bus.connect(dry)
    dry.connect(master)

    const convolver = ctx.createConvolver()
    convolver.buffer = createImpulse(ctx)
    const wet = ctx.createGain()
    wet.gain.value = 0.34
    bus.connect(convolver)
    convolver.connect(wet)
    wet.connect(master)

    this.createAir(ctx, bus)

    this.ctx = ctx
    this.bus = bus
    this.master = master
    return ctx
  }

  /** Lapisan "angin" sangat pelan dari brown noise yang difilter. */
  private createAir(ctx: AudioContext, bus: GainNode): void {
    const seconds = 4
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.2
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420
    filter.Q.value = 0.4

    const gain = ctx.createGain()
    gain.gain.value = 0.035

    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.06
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 0.014
    lfo.connect(lfoGain)
    lfoGain.connect(gain.gain)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(bus)

    source.start()
    lfo.start()
  }

  async play(): Promise<void> {
    const ctx = this.ensureContext()
    if (ctx.state !== 'running') {
      await ctx.resume()
    }

    if (this.timer === null) {
      const startAt = ctx.currentTime + 0.15
      this.scheduleLoop(startAt)
      this.nextLoopTime = startAt + LOOP_DURATION
      this.timer = window.setInterval(() => this.tick(), 500)
    }
  }

  pause(): void {
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => undefined)
    }
  }

  setVolume(value: number): void {
    this.volume = clamp01(value)
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.volume * 0.9, this.ctx.currentTime, 0.06)
    }
  }

  dispose(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer)
      this.timer = null
    }
    const ctx = this.ctx
    this.ctx = null
    this.bus = null
    this.master = null
    if (ctx) {
      void ctx.close().catch(() => undefined)
    }
  }

  private tick(): void {
    const ctx = this.ctx
    const bus = this.bus
    if (!ctx || !bus || ctx.state !== 'running') return

    if (ctx.currentTime >= this.nextLoopTime - 2.2) {
      this.scheduleLoop(this.nextLoopTime)
      this.nextLoopTime += LOOP_DURATION
    }
  }

  private scheduleLoop(startAt: number): void {
    const ctx = this.ctx
    const bus = this.bus
    if (!ctx || !bus) return

    MELODY.forEach((bar, barIndex) => {
      bar.forEach((midi, stepIndex) => {
        if (midi === null) return
        const time =
          startAt + barIndex * BAR + stepIndex * EIGHTH + (stepIndex % 2 === 1 ? SWING : 0)
        const accent = stepIndex === 0 ? 1 : stepIndex === 4 ? 0.9 : 0.72
        const phraseLift = barIndex % 4 === 3 ? 0.9 : 1
        const velocity = accent * phraseLift
        const seed = barIndex * 17 + stepIndex * 5

        this.pluck(ctx, bus, time, midi, velocity, seed)

        // Lapisan satu oktaf di bawah pada ketukan kuat untuk memberi badan.
        if (stepIndex === 0) {
          this.pluck(ctx, bus, time + 0.006, midi - 12, velocity * 0.42, seed + 3, 2.5, 1700)
        }
      })
    })

    CHORDS.forEach((chord) => {
      const time = startAt + chord.startBar * BAR
      const duration = chord.bars * BAR
      this.pad(ctx, bus, time, duration, chord.notes)
      this.bass(ctx, bus, time, duration, chord.bass)
    })

    BELLS.forEach((bell, index) => {
      const time = startAt + bell.bar * BAR + bell.beatOffset * BEAT
      this.bell(ctx, bus, time, bell.midi, index)
    })
  }

  /** Nada petik ala koto: triangle + harmonik sine, filter menutup seiring waktu. */
  private pluck(
    ctx: AudioContext,
    bus: GainNode,
    when: number,
    midi: number,
    velocity: number,
    seed: number,
    decay = 1.75,
    cutoff = 2600,
  ): void {
    const freq = midiToHz(midi)

    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = freq

    const overtone = ctx.createOscillator()
    overtone.type = 'sine'
    overtone.frequency.value = freq * 2.002

    const overtoneGain = ctx.createGain()
    overtoneGain.gain.value = 0.16

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.Q.value = 0.7
    filter.frequency.setValueAtTime(cutoff, when)
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(520, cutoff * 0.32),
      when + decay * 0.85,
    )

    const gain = ctx.createGain()
    const peak = 0.2 * velocity + 0.02
    gain.gain.setValueAtTime(0.0001, when)
    gain.gain.exponentialRampToValueAtTime(peak, when + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + decay)

    const pan = ctx.createStereoPanner()
    pan.pan.value = ((seed % 7) / 6 - 0.5) * 0.55

    osc.connect(filter)
    overtone.connect(overtoneGain)
    overtoneGain.connect(filter)
    filter.connect(gain)
    gain.connect(pan)
    pan.connect(bus)

    const stopAt = when + decay + 0.06
    osc.start(when)
    overtone.start(when)
    osc.stop(stopAt)
    overtone.stop(stopAt)
  }

  /** Pad hangat: sawtooth + triangle yang didetune dan difilter lowpass. */
  private pad(
    ctx: AudioContext,
    bus: GainNode,
    when: number,
    duration: number,
    notes: [number, number, number],
  ): void {
    notes.forEach((midi, index) => {
      const freq = midiToHz(midi)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 700 + index * 130
      filter.Q.value = 0.4

      const gain = ctx.createGain()
      const peak = 0.052 * (index === 0 ? 1.15 : 0.9)
      gain.gain.setValueAtTime(0.0001, when)
      gain.gain.linearRampToValueAtTime(peak, when + 1.7)
      gain.gain.setValueAtTime(peak, when + duration - 0.15)
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + 1.6)

      const pan = ctx.createStereoPanner()
      pan.pan.value = (index - 1) * 0.28

      filter.connect(gain)
      gain.connect(pan)
      pan.connect(bus)

      const layers: { type: OscillatorType; detune: number; level: number }[] = [
        { type: 'sawtooth', detune: -5, level: 0.32 },
        { type: 'triangle', detune: 6, level: 0.75 },
      ]

      layers.forEach((layer) => {
        const osc = ctx.createOscillator()
        osc.type = layer.type
        osc.frequency.value = freq
        osc.detune.value = layer.detune

        const mix = ctx.createGain()
        mix.gain.value = layer.level
        osc.connect(mix)
        mix.connect(filter)
        osc.start(when)
        osc.stop(when + duration + 1.7)
      })
    })
  }

  private bass(
    ctx: AudioContext,
    bus: GainNode,
    when: number,
    duration: number,
    midi: number,
  ): void {
    const freq = midiToHz(midi)

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq

    const harmonic = ctx.createOscillator()
    harmonic.type = 'triangle'
    harmonic.frequency.value = freq * 2

    const harmonicMix = ctx.createGain()
    harmonicMix.gain.value = 0.24

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 220
    filter.Q.value = 0.5

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, when)
    gain.gain.linearRampToValueAtTime(0.17, when + 1.1)
    gain.gain.setValueAtTime(0.17, when + duration - 0.15)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + 1.3)

    osc.connect(filter)
    harmonic.connect(harmonicMix)
    harmonicMix.connect(filter)
    filter.connect(gain)
    gain.connect(bus)

    const stopAt = when + duration + 1.4
    osc.start(when)
    harmonic.start(when)
    osc.stop(stopAt)
    harmonic.stop(stopAt)
  }

  private bell(
    ctx: AudioContext,
    bus: GainNode,
    when: number,
    midi: number,
    index: number,
  ): void {
    const freq = midiToHz(midi)
    const partials: { ratio: number; level: number }[] = [
      { ratio: 1, level: 1 },
      { ratio: 2.01, level: 0.26 },
      { ratio: 3.02, level: 0.1 },
    ]
    const decay = 3.8

    const pan = ctx.createStereoPanner()
    pan.pan.value = index % 2 === 0 ? -0.32 : 0.32
    pan.connect(bus)

    partials.forEach((partial) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq * partial.ratio

      const gain = ctx.createGain()
      const peak = 0.048 * partial.level
      gain.gain.setValueAtTime(0.0001, when)
      gain.gain.exponentialRampToValueAtTime(peak, when + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, when + decay)

      osc.connect(gain)
      gain.connect(pan)
      osc.start(when)
      osc.stop(when + decay + 0.05)
    })
  }
}

export const AMBIENT_TRACK_LENGTH_SECONDS = Math.round(LOOP_DURATION)
export const AMBIENT_TOTAL_BARS = TOTAL_BARS
