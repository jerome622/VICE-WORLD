// Serveur de développement seulement : l'éditeur d'objets (&editeur=1) enregistre ici public/data/boulogne/mes-objets.json.
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const FICHIER = resolve(import.meta.dirname, 'public/data/boulogne/mes-objets.json')

export default {
  plugins: [{
    name: 'mes-objets',
    configureServer(server) {
      server.middlewares.use('/api/mes-objets', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; return res.end() }
        let body = ''
        req.on('data', (c) => { body += c; if (body.length > 2e6) req.destroy() })
        req.on('end', () => {
          try {
            const liste = JSON.parse(body)
            if (typeof liste !== 'object' || liste === null) throw new Error('objet attendu')
            mkdirSync(dirname(FICHIER), { recursive: true })
            // la version d'avant est gardée à côté, jamais écrasée sans copie
            if (existsSync(FICHIER)) copyFileSync(FICHIER, FICHIER.replace('.json', '.precedent.json'))
            writeFileSync(FICHIER, JSON.stringify(liste, null, 1))
            res.statusCode = 200; res.end('ok')
          } catch { res.statusCode = 400; res.end('invalide') }
        })
      })
    },
  }],
}
