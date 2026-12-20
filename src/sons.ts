// Sons de la voiture conduite, entièrement synthétisés (Web Audio) : aucun fichier, aucune licence.
// Les nœuds sont créés une seule fois puis seulement réglés. Ces moteurs n'imitent aucun modèle réel.
import { baseStyle, type BaseStyle, type CarStyle } from './car-model'
import { createSportSamples } from './sons-sport'
import { createEngineSamples } from './sons-moteur'

// order : explosions par tour ; waves : harmoniques ; cut : brillance ; knock : claquement ; hiss : souffle
const PROFILES: Record<BaseStyle, { order: number; waves: number[]; cut: number; gain: number; knock: number; hiss: number }> = {
  scooter: { order: 8, waves: [1, 0.25, 0.1], cut: 2600, gain: 0.4, knock: 0, hiss: 0.04 },
  sport: { order: 4, waves: [1, 0.8, 0.55, 0.5, 0.35, 0.3, 0.2, 0.15], cut: 3200, gain: 1, knock: 0.1, hiss: 0.25 },
  sedan: { order: 2, waves: [1, 0.55, 0.3, 0.18, 0.1, 0.06], cut: 1500, gain: 0.7, knock: 0.05, hiss: 0.1 },
  compact: { order: 1.5, waves: [1, 0.3, 0.7, 0.2, 0.4, 0.1, 0.2], cut: 2300, gain: 0.65, knock: 0.2, hiss: 0.15 },
  wagon: { order: 2, waves: [1, 0.55, 0.3, 0.18, 0.1, 0.06], cut: 1500, gain: 0.7, knock: 0.05, hiss: 0.1 },
  van: { order: 2.5, waves: [1, 0.8, 0.45, 0.25, 0.12], cut: 1000, gain: 0.85, knock: 0.5, hiss: 0.2 },
  suv: { order: 3, waves: [1, 0.9, 0.4, 0.2, 0.1], cut: 900, gain: 0.9, knock: 0.6, hiss: 0.3 },
  bus: { order: 3, waves: [1, 0.9, 0.5, 0.3, 0.15], cut: 650, gain: 1, knock: 0.8, hiss: 0.3 },
  truck: { order: 3, waves: [1, 0.9, 0.5, 0.3, 0.15], cut: 650, gain: 1, knock: 0.8, hiss: 0.3 },
}

export type SoundState = { style: CarStyle; rpm: number; gear: number; shifting: boolean; throttle: number; kmh: number; slip: number; rough: boolean; distance: number; pan: number }

const stored = (key: string) => Number(localStorage.getItem(key) ?? 0.7)

export function createSounds() {
  let ctx: AudioContext | null = null
  let nodes: ReturnType<typeof build> | null = null
  let sport: ReturnType<typeof createSportSamples> | null = null
  let engine: ReturnType<typeof createEngineSamples> | null = null
  const PITCH: Record<string, number> = { sedan: 1, compact: 1.12, wagon: 0.97, suv: 0.88, van: 0.8, truck: 0.6, bus: 0.6 }
  const synthOnly = new URLSearchParams(location.search).get('son') === 'ancien'
  let style: CarStyle | null = null, gear = 1, rpm = 900, started = 0, clock = 0
  const volume = { moteurs: stored('son-moteurs'), effets: stored('son-effets') }

  function build(ctx: AudioContext) {
    const gain = (value: number, to: AudioNode | AudioParam) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to as AudioNode); return g }
    const filter = (type: BiquadFilterType, hz: number, q: number, to: AudioNode) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; f.connect(to); return f }
    const meter = ctx.createAnalyser()
    meter.connect(ctx.destination)
    const pan = ctx.createStereoPanner()
    pan.connect(meter)
    const out = gain(0.5, pan)
    const motors = gain(volume.moteurs, out), effects = gain(volume.effets, out)
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const noise = () => { const n = ctx.createBufferSource(); n.buffer = buffer; n.loop = true; n.start(0, Math.random() * 3); return n }
    const osc = () => { const o = ctx.createOscillator(); o.start(); return o }

    const engine = gain(0, motors)
    const tone = filter('lowpass', 800, 1, engine)
    const main = osc(), sub = osc(), twin = osc()
    main.connect(gain(0.5, tone)); twin.connect(gain(0.25, tone)); sub.connect(gain(0.35, tone))
    // claquement et souffle : bruit haché au rythme des explosions
    const knock = gain(0, engine), chop = gain(0, knock.gain)
    main.connect(chop)
    noise().connect(filter('bandpass', 1400, 1.2, knock))
    const hiss = gain(0, engine)
    noise().connect(filter('bandpass', 600, 0.8, hiss))
    // léger flottement du régime pour que la boucle ne s'entende pas
    const wobble = noise(), amount = gain(25, main.detune)
    amount.connect(twin.detune)
    wobble.connect(filter('lowpass', 8, 0.5, amount))

    const squeal = gain(0, effects), road = gain(0, effects), thud = gain(0, effects)
    const squealBand = filter('bandpass', 950, 9, squeal)
    noise().connect(squealBand)
    const roadTone = filter('lowpass', 500, 0.7, road)
    noise().connect(roadTone)
    noise().connect(filter('lowpass', 220, 1, thud))
    return { meter, pan, out, motors, effects, engine, tone, main, sub, twin, knock, chop, hiss, squeal, squealBand, road, roadTone, thud }
  }

  // les navigateurs n'autorisent le son qu'après une touche ou un clic
  const wake = () => {
    if (!ctx) { ctx = new AudioContext(); nodes = build(ctx); if (!synthOnly) { sport = createSportSamples(ctx, nodes.motors); engine = createEngineSamples(ctx, nodes.motors) } }
    if (ctx.state === 'suspended' && !document.hidden) void ctx.resume()
  }
  addEventListener('keydown', wake)
  addEventListener('pointerdown', wake)
  document.addEventListener('visibilitychange', () => { void (document.hidden ? ctx?.suspend() : ctx?.resume()) })

  const panel = document.createElement('div')
  panel.style.cssText = 'position:fixed;right:20px;bottom:130px;display:none;padding:8px 12px;border-radius:10px;background:rgba(10,25,35,.85);color:#fff;font:12px system-ui'
  for (const [name, label] of [['moteurs', 'Moteurs'], ['effets', 'Effets']] as const) {
    const row = document.createElement('label'), slider = document.createElement('input')
    row.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between'
    Object.assign(slider, { type: 'range', min: '0', max: '1', step: '0.05', value: String(volume[name]) })
    slider.addEventListener('input', () => {
      volume[name] = Number(slider.value)
      localStorage.setItem(`son-${name}`, slider.value)
      if (nodes) nodes[name === 'moteurs' ? 'motors' : 'effects'].gain.value = volume[name]
    })
    slider.addEventListener('keydown', (e) => e.preventDefault()) // les flèches servent à conduire
    slider.addEventListener('pointerup', () => slider.blur())
    row.append(label, slider)
    panel.append(row)
  }
  document.body.append(panel)

  function update(car: SoundState | null, dt: number) {
    panel.style.display = car ? '' : 'none'
    if (!ctx || !nodes) return
    const n = nodes, now = ctx.currentTime
    const set = (p: AudioParam, v: number, tau = 0.04) => p.setTargetAtTime(v, now, tau)
    if (!car) {
      sport?.stop()
      engine?.stop()
      if (style) { style = null; for (const g of [n.engine, n.squeal, n.road]) set(g.gain, 0, 0.18); set(n.main.frequency, 12, 0.25); set(n.sub.frequency, 6, 0.25) }
      return
    }
    const p = PROFILES[baseStyle(car.style)]
    if (style !== car.style) {
      style = car.style; started = 0; rpm = 200; gear = car.gear
      const real = new Float32Array(p.waves.length + 1), imag = new Float32Array([0, ...p.waves])
      const wave = ctx.createPeriodicWave(real, imag)
      n.main.setPeriodicWave(wave); n.twin.setPeriodicWave(wave)
    }
    started += dt
    clock += dt
    const load = Math.abs(car.throttle)
    // démarreur pendant 0,8 s, puis le régime suit la boîte (un coup de gaz à l'arrêt le fait monter)
    const cranking = started < 0.8
    const target = cranking ? 280 : Math.max(car.rpm, 900 + load * (car.kmh < 15 ? 1600 : 0))
    rpm += (target - rpm) * (1 - Math.exp(-dt * (target > rpm ? 9 : 5)))
    const hz = rpm / 60 * p.order
    set(n.main.frequency, hz); set(n.twin.frequency, hz * 1.007); set(n.sub.frequency, hz / 2)
    set(n.tone.frequency, p.cut * (0.3 + 0.45 * rpm / 7000 + 0.35 * load))
    const pulse = cranking ? 0.5 + 0.5 * Math.sin(clock * 60) : 1
    set(n.engine.gain, p.gain * (0.2 + 0.25 * load + 0.2 * rpm / 7000) * (car.shifting ? 0.4 : 1) * pulse, 0.025)
    set(n.knock.gain, p.knock * 0.25 * (1.2 - rpm / 9000)); set(n.chop.gain, p.knock * 0.25)
    // frein moteur : le souffle d'échappement ressort quand on lâche à haut régime
    set(n.hiss.gain, p.hiss * (load * 0.5 + (load === 0 && rpm > 2500 ? 0.8 : 0)) * rpm / 7000)
    // vrais enregistrements pour la sportive : le moteur synthétique se tait
    if (car.style === 'sport' && sport?.ready) { set(n.engine.gain, 0, 0.025); sport.update(rpm, load, car.shifting, dt) } else sport?.stop()
    const base = baseStyle(car.style)
    if (base !== 'sport' && base !== 'scooter' && engine?.ready && !cranking) { set(n.engine.gain, 0, 0.025); engine.update(rpm, load, (PITCH[base] ?? 1) * (car.shifting ? 0.97 : 1)) } else engine?.stop()
    if (car.gear !== gear) {
      gear = car.gear
      n.thud.gain.cancelScheduledValues(now)
      n.thud.gain.setValueAtTime(0.8, now)
      n.thud.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
      n.thud.gain.setValueAtTime(0, now + 0.13)
    }
    set(n.squeal.gain, car.rough ? 0 : Math.min(0.5, car.slip * 0.5), 0.06)
    set(n.squealBand.frequency, 850 + car.slip * 250 + Math.sin(clock * 23) * 60)
    const rolling = Math.min(1, car.kmh / 110)
    set(n.roadTone.frequency, car.rough ? 1400 : 350 + car.kmh * 4)
    set(n.road.gain, rolling * (car.rough ? 0.5 * (0.5 + Math.random()) + car.slip * 0.2 : 0.25), car.rough ? 0.015 : 0.08)
    set(n.out.gain, 0.5 / (1 + Math.max(0, car.distance - 8) / 8), 0.1)
    set(n.pan.pan, Math.max(-0.6, Math.min(0.6, car.pan)), 0.1)
  }

  // hauteur moyenne du son entendu, en Hz
  function centre() {
    const bins = new Uint8Array(nodes!.meter.frequencyBinCount)
    nodes!.meter.getByteFrequencyData(bins)
    let sum = 0, weighted = 0
    bins.forEach((v, i) => { sum += v; weighted += v * i })
    return Math.round(sum ? weighted / sum * ctx!.sampleRate / nodes!.meter.fftSize : 0)
  }

  // pour les essais : volume réellement produit et régime entendu
  function probe() {
    if (!ctx || !nodes) return null
    const wave = new Float32Array(2048)
    nodes.meter.getFloatTimeDomainData(wave)
    return { etat: ctx.state, niveau: Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length), regime: Math.round(rpm), style, crissement: nodes.squeal.gain.value, rapport: gear, choc: nodes.thud.gain.value,
      souffle: nodes.hiss.gain.value, roulement: nodes.road.gain.value, timbre: nodes.tone.frequency.value, aigu: centre(), moteurs: nodes.motors.gain.value, effets: nodes.effects.gain.value }
  }
  return { update, probe }
}
