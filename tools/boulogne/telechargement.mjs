// Téléchargement poli : débit limité, 429 et Retry-After respectés, nouvelles tentatives espacées.
export const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

export function createClient({ perSecond = 1.5, tries = 6, fetcher = fetch, wait = sleep, now = Date.now, log = () => {} } = {}) {
  const gap = 1000 / Math.min(2, Math.max(0.1, perSecond)) // jamais plus de 2 requêtes par seconde
  let next = 0, queue = Promise.resolve()
  const stats = { requests: 0, bytes: 0, retries: 0 }
  // une requête à la fois, espacées d'au moins `gap`
  const turn = () => (queue = queue.then(async () => {
    const delay = next - now()
    if (delay > 0) await wait(delay)
    next = now() + gap
  }))
  async function get(url) {
    for (let attempt = 1; ; attempt++) {
      await turn()
      stats.requests++
      let status = 0, retryAfter = null, reason = ''
      try {
        const response = await fetcher(url, { headers: { 'User-Agent': 'vice-world-prototype' }, signal: AbortSignal.timeout(60000) })
        status = response.status
        if (response.ok) {
          const body = Buffer.from(await response.arrayBuffer())
          stats.bytes += body.length
          return body
        }
        retryAfter = response.headers.get('retry-after')
        reason = `HTTP ${status}`
      } catch (error) { reason = error.message }
      const temporary = status === 0 || status === 200 || status === 429 || status >= 500
      if (!temporary || attempt >= tries) throw new Error(`${reason} après ${attempt} essai(s) : ${url.slice(0, 140)}`)
      // Retry-After en secondes ou en date ; sinon 2, 4, 8, 16, 32 s
      const asked = retryAfter === null ? NaN : /^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : Date.parse(retryAfter) - now()
      const pause = Math.max(Number.isFinite(asked) ? asked : 0, status === 429 ? 5000 : 0, 1000 * 2 ** attempt)
      stats.retries++
      log({ event: 'nouvel essai', reason, pause, url: url.slice(0, 140) })
      await wait(pause)
    }
  }
  return { get, stats }
}
