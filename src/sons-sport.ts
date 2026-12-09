// Prototype : vrais enregistrements pour la sportive (voir docs/SONS-SPORT.md). Retour au son synthétique : &son=ancien
// Démarrage, ralenti, arrêt : moteur.wav. En régime : trois boucles d'une même voiture, enchaînées en fondu.
const LAYERS = [{ name: 'regime1', hz: 99 }, { name: 'regime2', hz: 126 }, { name: 'regime3', hz: 146 }]

export function createSportSamples(ctx: AudioContext, out: AudioNode) {
  const gain = (to: AudioNode) => { const g = ctx.createGain(); g.gain.value = 0; g.connect(to); return g }
  const bus = gain(out), idle = gain(bus)
  // pied levé : le son s'étouffe et baisse
  const muffle = ctx.createBiquadFilter()
  muffle.type = 'lowpass'; muffle.frequency.value = 900; muffle.connect(bus)
  const drive = gain(muffle)
  let engine: AudioBuffer | null = null, running = false, since = 0, oneShot: AudioBufferSourceNode | null = null
  let layers: { hz: number; level: GainNode; source: AudioBufferSourceNode }[] = []

  const get = async (name: string) => ctx.decodeAudioData(await (await fetch(`/sons/sport/${name}.wav`)).arrayBuffer())
  // boucle sans claquement : la fin du morceau est fondue dans son début
  const loop = (a: AudioBuffer, from: number, seconds: number, fade: number, to: AudioNode) => {
    const r = a.sampleRate, start = Math.round(from * r), length = Math.round(seconds * r), cross = Math.round(fade * r)
    const buffer = ctx.createBuffer(1, length, r), x = a.getChannelData(0), y = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) y[i] = i < cross ? x[start + i]! * (i / cross) + x[start + length + i]! * (1 - i / cross) : x[start + i]!
    const source = ctx.createBufferSource()
    source.buffer = buffer; source.loop = true; source.connect(to); source.start()
    return source
  }
  void Promise.all([get('moteur'), ...LAYERS.map((l) => get(l.name))]).then(([a, ...regimes]) => {
    loop(a!, 2.7, 2.4, 0.3, idle) // le ralenti validé par le joueur : ne pas modifier
    layers = LAYERS.map((l, i) => { const level = gain(drive); return { hz: l.hz, level, source: loop(regimes[i]!, 0, regimes[i]!.duration - 0.8, 0.7, level) } })
    engine = a!
  }).catch((e) => console.warn('sons de la sportive absents, son synthétique gardé', e))

  const once = (offset: number, duration: number, level: number) => {
    oneShot?.stop()
    const g = gain(out), source = ctx.createBufferSource()
    g.gain.value = level
    source.buffer = engine; source.connect(g); source.start(0, offset, duration)
    source.onended = () => g.disconnect()
    oneShot = source
  }

  return {
    get ready() { return engine !== null },
    update(rpm: number, throttle: number, shifting: boolean, dt: number) {
      const now = ctx.currentTime
      if (!running) { running = true; since = 0; once(0.7, 1.9, 2.5) }
      since += dt
      const set = (p: AudioParam, v: number, tau = 0.07) => p.setTargetAtTime(v, now, tau)
      const slow = Math.max(0, Math.min(1, (1800 - rpm) / 800))
      set(bus.gain, since < 1 ? 0 : shifting ? 0.6 : 1)
      set(idle.gain, slow * 7)
      set(drive.gain, (1 - slow) * (0.7 + 0.8 * throttle + 0.5 * rpm / 7000), 0.12)
      set(muffle.frequency, 900 + 6000 * throttle + rpm * 0.2, 0.15)
      const hz = 80 + Math.max(0, rpm - 1200) / 5800 * 110
      // position entre les boucles : 0 = la première, 2 = la dernière ; fondu à puissance constante
      let at = 0
      while (at < layers.length - 1 && hz > layers[at + 1]!.hz) at++
      const next = layers[at + 1]
      const mix = next ? Math.max(0, Math.min(1, (hz - layers[at]!.hz) / (next.hz - layers[at]!.hz))) : 0
      layers.forEach((l, i) => {
        set(l.level.gain, i === at ? Math.cos(mix * Math.PI / 2) : i === at + 1 ? Math.sin(mix * Math.PI / 2) : 0)
        set(l.source.playbackRate, Math.max(0.75, Math.min(1.35, hz / l.hz)))
      })
    },
    stop() {
      if (!running) return
      running = false
      bus.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
      once(17.5, 4, 2)
    },
  }
}
