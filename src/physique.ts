// Physique d'une voiture : masse, pneus avant et arrière, boîte automatique, transfert de masse et suspension.
// Sans affichage ni Three.js. Repère voiture : u vers l'avant, w vers la droite, r > 0 = tourne à droite.
export type Spec = { mass: number; a: number; b: number; cg: number; grip: number; torque: number; drive: 'arriere' | 'avant' | '4x4'; wheel: number; rear?: number; gears?: number[] }
export const SPORT: Spec = { mass: 1450, a: 1.35, b: 1.45, cg: 0.46, grip: 1.15, torque: 390, drive: 'arriere', wheel: 0.43 }
export const SPECS: Record<'sport' | 'sedan' | 'compact' | 'suv' | 'wagon' | 'van' | 'scooter' | 'truck' | 'bus', Spec> = {
  // poids lourd plateau (≈ 12 t) : boîte à 5 rapports longs, vitesse de pointe autour de 105 km/h, accélère et freine lentement
  truck: { mass: 12000, a: 1.45, b: 1.8, cg: 1.1, grip: 0.85, torque: 500, drive: 'arriere', wheel: 0.495, rear: 1.1, gears: [13, 8, 5.4, 4, 3.2] },
  // autobus urbain (≈ 14 t) : mêmes rapports que le poids lourd, empattement 7,45 m
  bus: { mass: 14000, a: 3.97, b: 3.48, cg: 1.2, grip: 0.85, torque: 520, drive: 'arriere', wheel: 0.52, rear: 1.1, gears: [13, 8, 5.4, 4, 3.2] },
  // trottinette électrique (scooter + pilote ≈ 100 kg), un seul rapport, vitesse de pointe autour de 60 km/h
  scooter: { mass: 100, a: 0.42, b: 0.42, cg: 0.75, grip: 1.0, torque: 8, drive: 'arriere', wheel: 0.108, gears: [1] },
  sport: SPORT,
  sedan: { mass: 1500, a: 1.3, b: 1.42, cg: 0.54, grip: 1.05, torque: 280, drive: 'avant', wheel: 0.38, rear: 1.18 },
  compact: { mass: 1100, a: 1.1, b: 1.45, cg: 0.54, grip: 1.03, torque: 175, drive: 'avant', wheel: 0.35, rear: 1.18 },
  wagon: { mass: 1600, a: 1.3, b: 1.5, cg: 0.56, grip: 1.04, torque: 300, drive: 'avant', wheel: 0.37, rear: 1.18 },
  van: { mass: 2100, a: 1.55, b: 1.85, cg: 0.82, grip: 0.95, torque: 330, drive: 'avant', wheel: 0.37, rear: 1.2 },
  suv: { mass: 2150, a: 1.42, b: 1.48, cg: 0.72, grip: 0.98, torque: 400, drive: '4x4', wheel: 0.43, rear: 1.18 },
}
export type Input = { throttle: number; steer: number; handbrake?: boolean }
// braquage vif façon GTA : les pneus tiennent plus en virage qu'au freinage
const CORNER = 1.2
const G = 9.81, GEARS = [3.5, 2.2, 1.6, 1.22, 0.98, 0.8], FINAL = 3.6, REDLINE = 7000
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
// courbe de pneu : monte vite, culmine vers 8°, puis glisse (un peu moins d'adhérence)
const tyre = (slip: number) => Math.sin(1.35 * Math.atan(9 * slip))

export function createDrive(spec: Spec) {
  const s = { u: 0, w: 0, r: 0, steer: 0, gear: 1, rpm: 900, shift: 0, ax: 0, ay: 0, spin: false, locked: false, drift: 0 }
  const L = spec.a + spec.b, inertia = spec.mass * spec.a * spec.b * 1
  function step(input: Input, dt: number, surface = 1, slope = 0) {
    const throttle = clamp(input.throttle, -1, 1), hand = input.handbrake === true, speed = Math.hypot(s.u, s.w)
    // volant : angle maximal réduit avec la vitesse, mouvement et retour progressifs, contre-braquage naturel en glisse
    const lock = Math.min(0.62, 0.11 + Math.atan(L * spec.grip * CORNER * G / Math.max(speed * speed, 1)))
    const slide = speed > 4 && s.u > 0 ? Math.atan2(s.w, s.u) : 0
    const want = clamp(clamp(input.steer, -1, 1) * Math.max(lock, Math.min(0.5, Math.abs(slide))) + slide * (input.steer ? 0.25 : 0.75), -0.62, 0.62)
    // en reculant, le volant se calme avec la vitesse
    const max = s.u < -0.5 ? Math.max(0.3, 0.62 + s.u * 0.055) : 0.62
    const rate = (Math.abs(want) > Math.abs(s.steer) ? 9 : 10) * dt
    s.steer += clamp(clamp(want, -max, max) - s.steer, -rate, rate)

    // moteur et boîte
    const reverse = s.u < 0.5 && throttle < 0
    const braking = (s.u > 0.5 && throttle < 0) || (s.u < -0.5 && throttle > 0)
    const gears = spec.gears ?? GEARS
    const ratio = (reverse || s.u < -0.5 ? 3.3 : gears[s.gear - 1]!) * FINAL
    s.rpm = clamp(Math.abs(s.u) / spec.wheel * ratio * 30 / Math.PI, 900, REDLINE)
    s.shift = Math.max(0, s.shift - dt)
    if (!s.shift && s.u > 1) {
      if (s.rpm > 6500 && s.gear < gears.length) { s.gear++; s.shift = 0.25 } else if (s.rpm < 2600 && s.gear > 1) { s.gear--; s.shift = 0.2 }
    }
    if (s.u <= 1) s.gear = 1
    const torque = spec.torque * (0.72 + 0.28 * Math.sin(Math.PI * clamp(s.rpm / REDLINE, 0, 1))) * (s.rpm >= REDLINE ? 0 : 1)
    let engine = 0
    if (!braking && throttle && !s.shift) engine = throttle * torque * ratio * 0.87 / spec.wheel * (reverse ? 0.45 : 1)
    if (throttle < 0 && s.u < -6) engine = 0 // marche arrière limitée à 22 km/h
    if (!throttle && Math.abs(s.u) > 0.5) engine = -Math.sign(s.u) * (300 + s.rpm * 0.18) // frein moteur

    // charges : le freinage charge l'avant, l'accélération charge l'arrière
    const front = clamp(spec.mass * (G * spec.b - s.ax * spec.cg) / L, spec.mass, spec.mass * G)
    const rear = Math.max(spec.mass, spec.mass * G - front)
    const mu = spec.grip * surface
    const share = spec.drive === 'arriere' ? [0, 1] : spec.drive === 'avant' ? [1, 0] : [0.4, 0.6]
    let fxf = engine * share[0]!, fxr = engine * share[1]!
    s.locked = false
    if (braking) {
      // ABS : chaque essieu freine juste sous sa limite d'adhérence
      const force = Math.abs(throttle) * spec.mass * G * 1.1, sign = -Math.sign(s.u)
      fxf += sign * Math.min(force * 0.68, front * mu * 0.95)
      fxr += sign * Math.min(force * 0.32, rear * mu * 0.9)
    }
    s.spin = Math.abs(fxr) > rear * mu * 0.98 && !braking
    fxf = clamp(fxf, -front * mu, front * mu)
    fxr = clamp(fxr, -rear * mu * (s.spin ? 0.85 : 1), rear * mu * (s.spin ? 0.85 : 1))
    if (hand) { fxr = Math.abs(s.u) > 0.3 ? -Math.sign(s.u) * rear * mu * 0.4 : 0; s.locked = true }

    // pneus : l'effort latéral partage l'adhérence avec l'effort longitudinal (cercle de friction)
    const side = (load: number, fx: number, slip: number, keep: number) => -tyre(slip) * Math.sqrt(Math.max((load * mu) ** 2 - (fx * 0.8) ** 2, (load * mu * 0.3) ** 2)) * keep
    const along = Math.max(Math.abs(s.u), 3)
    const boost = hand ? 1 : CORNER
    const fyf = boost * side(front, fxf, Math.atan2(s.w + s.r * spec.a, along) - s.steer * Math.sign(s.u || 1), 1)
    const fyr = boost * side(rear, fxr, Math.atan2(s.w - s.r * spec.b, along), hand ? 0.58 : s.spin ? 0.75 : spec.rear ?? 1.06)

    const drag = 0.65 * s.u * Math.abs(s.u) + (Math.abs(s.u) > 0.2 ? Math.sign(s.u) * spec.mass * G * (surface < 0.9 ? 0.06 : 0.015) : 0)
    const ax = (fxf * Math.cos(s.steer) + fxr - fyf * Math.sin(s.steer) - drag) / spec.mass - G * slope
    const ay = (fyf * Math.cos(s.steer) + fyr + fxf * Math.sin(s.steer)) / spec.mass
    const before = s.u
    s.u += (ax + s.r * s.w) * dt
    s.w += (ay - s.r * s.u) * dt
    s.r += (spec.a * (fyf * Math.cos(s.steer) + fxf * Math.sin(s.steer)) - spec.b * fyr) / inertia * dt
    // au-delà de 35° de glisse la rotation se freine : dérapage tenable plutôt que tête-à-queue
    if (Math.abs(Math.atan2(s.w, Math.abs(s.u))) > 0.6 && speed > 4) s.r *= Math.exp(-3.5 * dt)
    // à très basse vitesse les pneus ne glissent pas : la voiture suit ses roues
    // en marche arrière aussi : sinon l'arrière part et la voiture devient incontrôlable
    const rolling = s.u < 0 && speed < 8 ? 1 : clamp(1 - (Math.hypot(s.u, s.w) - 1) / 4, 0, 1)
    if (rolling && !hand) {
      const k = s.u < 0 ? 1 : 1 - Math.exp(-rolling * 20 * dt)
      s.r += (s.u * Math.tan(s.steer) / L - s.r) * k
      s.w += (s.r * spec.b - s.w) * k
    }
    // arrêt franc ; frein automatique : presque arrêtée et pédales lâchées, elle tient aussi en pente (lancée, elle roule)
    if ((braking && before * s.u < 0) || (!throttle && Math.abs(s.u) < 0.25)) { s.u = 0; s.w *= 0.5; s.r *= 0.5 }
    s.ax += (ax - s.ax) * (1 - Math.exp(-12 * dt))
    s.ay += (ay - s.ay) * (1 - Math.exp(-12 * dt))
    s.drift = speed > 4 ? Math.atan2(s.w, Math.abs(s.u)) : 0
  }
  const reset = () => Object.assign(s, { u: 0, w: 0, r: 0, steer: 0, gear: 1, rpm: 900, shift: 0, ax: 0, ay: 0, spin: false, locked: false, drift: 0 })
  return { s, step, reset, cg: spec.cg }
}
export type Drive = ReturnType<typeof createDrive>

// suspension : ressort amorti (valeur qui rejoint sa cible en oscillant un peu)
export function spring(stiffness: number, damping: number) {
  const q = { x: 0, v: 0, step(target: number, dt: number) { q.v += ((target - q.x) * stiffness - q.v * damping) * dt; q.x += q.v * dt; return q.x } }
  return q
}
