// Boucles moteur CC0 (public/sons/moteur/LICENCES.md) pour les véhicules autres que la sportive : six régimes enchaînés en fondu.
// Retour au son synthétique : &son=ancien
const LAYERS = [43, 60, 65, 70, 73, 76] // hauteur mesurée de chaque boucle (Hz)

export function createEngineSamples(ctx: AudioContext, out: AudioNode) {
  const gain = (to: AudioNode) => { const g = ctx.createGain(); g.gain.value = 0; g.connect(to); return g }
  const bus = gain(out)
  const muffle = ctx.createBiquadFilter() // pied levé : le son s'étouffe
  muffle.type = 'lowpass'; muffle.frequency.value = 1200; muffle.connect(bus)
  let layers: { hz: number; level: GainNode; source: AudioBufferSourceNode }[] = []
  const FADE = 0.12
  // boucle sans claquement : la fin du morceau est fondue dans son début (les boucles d'origine ne se raccordent pas)
  const loop = (a: AudioBuffer, to: AudioNode) => {
    const r = a.sampleRate, length = a.length - Math.round(FADE * r), cross = Math.round(FADE * r)
    const buffer = ctx.createBuffer(1, length, r), x = a.getChannelData(0), y = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) y[i] = i < cross ? x[i]! * (i / cross) + x[length + i]! * (1 - i / cross) : x[i]!
    const source = ctx.createBufferSource()
    source.buffer = buffer; source.loop = true; source.connect(to); source.start()
    return source
  }
  void Promise.all(LAYERS.map(async (_, i) => ctx.decodeAudioData(await (await fetch(`/sons/moteur/regime${i}.wav`)).arrayBuffer())))
    .then((buffers) => { layers = LAYERS.map((hz, i) => { const level = gain(muffle); return { hz, level, source: loop(buffers[i]!, level) } }) })
    .catch((e) => console.warn('boucles moteur absentes, son synthétique gardé', e))

  return {
    get ready() { return layers.length > 0 },
    // pitch : 1 pour une berline ; plus bas pour un SUV ou un fourgon, plus haut pour une citadine
    update(rpm: number, throttle: number, pitch: number) {
      const now = ctx.currentTime, set = (p: AudioParam, v: number, tau = 0.07) => p.setTargetAtTime(v, now, tau)
      set(bus.gain, 0.9 * (0.55 + 0.45 * throttle + 0.2 * rpm / 7000), 0.1)
      set(muffle.frequency, 1100 + 6000 * throttle + rpm * 0.25, 0.15)
      const hz = (LAYERS[0]! + Math.max(0, rpm - 900) / 6100 * (LAYERS[LAYERS.length - 1]! - LAYERS[0]!)) * 1
      let at = 0
      while (at < layers.length - 1 && hz > layers[at + 1]!.hz) at++
      const next = layers[at + 1]
      const mix = next ? Math.max(0, Math.min(1, (hz - layers[at]!.hz) / (next.hz - layers[at]!.hz))) : 0
      layers.forEach((l, i) => {
        set(l.level.gain, i === at ? Math.cos(mix * Math.PI / 2) : i === at + 1 ? Math.sin(mix * Math.PI / 2) : 0)
        set(l.source.playbackRate, Math.max(0.8, Math.min(1.25, hz / l.hz)) * pitch)
      })
    },
    stop() { bus.gain.setTargetAtTime(0, ctx.currentTime, 0.08) },
  }
}
