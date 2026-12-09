// Edge caché piloté par le protocole DevTools, pour les contrôles visuels (serveur Vite déjà lancé sur 5173).
import { spawn, execSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
export { sleep }
export async function openBrowser(profile = 'F:/VICE-WORLD-tests/profil-controle', width = 1280, height = 720) {
  const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync)
  const port = 9337
  const child = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', `--window-size=${width},${height}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
  let page
  for (let i = 0; i < 80 && !page; i++) { await sleep(250); page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null) }
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r))
  let id = 0
  const waiting = new Map(), errors = []
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data)
    if (m.id) waiting.get(m.id)?.(m.result)
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description)
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300))
  })
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  const run = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value
  return {
    send, run, errors,
    async open(url) { await send('Page.navigate', { url: 'about:blank' }); await sleep(200); await send('Page.navigate', { url }) },
    // attend que tous les secteurs proches soient dessinés ; renvoie ceux qui ne le sont pas
    async settle(limit = 30000) {
      const start = Date.now()
      let state
      while (Date.now() - start < limit) {
        await sleep(250)
        state = await run('window.__etat ? window.__etat() : null')
        if (state && state.charge && state.secteurs.every((s) => s.pret)) { await sleep(500); return [] }
      }
      return state?.secteurs.filter((s) => !s.pret).map((s) => s.id) ?? ['page non chargée']
    },
    shot: async (format = 'png') => Buffer.from((await send('Page.captureScreenshot', { format, quality: format === 'jpeg' ? 70 : undefined })).data, 'base64'),
    close() { ws.close(); try { execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' }) } catch {} },
  }
}
