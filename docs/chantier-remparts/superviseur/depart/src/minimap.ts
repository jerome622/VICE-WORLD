import * as THREE from 'three'
import { ROAD_X, ROAD_Z, findRoadRoute, nearestIntersection, type RoadRoute } from './road-network'
import { type OSMRoute, type OsmRoadNetwork } from './osm-network'

const MAP = { width: 220, height: 184, minX: -225, maxX: 225, minZ: -190, maxZ: 230 }

export class Minimap {
  readonly element: HTMLElement
  private readonly canvas: HTMLCanvasElement
  private readonly context: CanvasRenderingContext2D
  private readonly destinationLabel: HTMLElement
  private readonly guidanceLabel: HTMLElement
  private destination: THREE.Vector3 | null = null
  private route: RoadRoute | null = null
  private osmRoute: OSMRoute | null = null
  private osmNetwork: OsmRoadNetwork | null = null
  private osmMode = false
  private selectedOsmPoint = 0
  private lastDistance = -1
  private selectedX = 2
  private selectedZ = 1
  private lastX = Number.NaN
  private lastZ = Number.NaN
  private lastHeading = Number.NaN

  constructor(parent: HTMLElement) {
    this.element = document.createElement('section')
    this.element.className = 'minimap'
    this.element.setAttribute('aria-label', 'Carte du quartier')
    this.element.innerHTML = '<div class="minimap__heading"><span>PALM BAY</span><span class="minimap__north">N</span></div><canvas class="minimap__canvas" width="880" height="736" tabindex="0" aria-expanded="false" aria-keyshortcuts="M" aria-label="Carte interactive. Cliquez pour choisir une intersection comme destination. Flèches pour naviguer, Entrée pour choisir."></canvas><div class="minimap__footer"><span class="minimap__destination">AUCUNE DESTINATION</span><button class="minimap__expand" type="button" aria-label="Ouvrir la carte agrandie">AGRANDIR</button><button class="minimap__clear" type="button" aria-label="Effacer la destination">EFFACER</button></div>'
    parent.append(this.element)
    const attribution = document.createElement('a')
    attribution.className = 'minimap__attribution'
    attribution.href = 'https://www.openstreetmap.org/copyright'
    attribution.target = '_blank'
    attribution.rel = 'noopener noreferrer'
    attribution.textContent = '© OpenStreetMap contributors · ODbL'
    this.element.append(attribution)
    this.canvas = this.element.querySelector('canvas')!
    this.context = this.canvas.getContext('2d')!
    this.context.scale(4, 4)
    this.destinationLabel = this.element.querySelector('.minimap__destination')!
    this.guidanceLabel = document.createElement('div')
    this.guidanceLabel.className = 'minimap__guidance'
    this.guidanceLabel.textContent = 'CHOISIR UNE DESTINATION'
    this.element.insertBefore(this.guidanceLabel, this.element.querySelector('.minimap__footer'))
    this.canvas.addEventListener('click', this.pickDestination)
    this.canvas.addEventListener('keydown', this.navigateByKeyboard)
    const expandButton = this.element.querySelector<HTMLButtonElement>('.minimap__expand')!
    expandButton.textContent = 'M / AGRANDIR'
    expandButton.addEventListener('click', this.toggleExpanded)
    this.element.querySelector('.minimap__clear')!.addEventListener('click', this.clearDestination)
    window.addEventListener('keydown', this.handleMapShortcut)
    this.draw()
  }

  update(position: THREE.Vector3, heading: number) {
    if (Math.abs(position.x - this.lastX) < 0.3 && Math.abs(position.z - this.lastZ) < 0.3 && Math.abs(heading - this.lastHeading) < 0.025) return
    this.lastX = position.x
    this.lastZ = position.z
    this.lastHeading = heading
    this.refreshRoute(position)
    this.updateDistance()
    this.updateGuidance(position, heading)
    this.draw(position, heading)
  }

  setOsmMode(enabled: boolean, network: OsmRoadNetwork | null) {
    this.osmMode = enabled
    this.osmNetwork = enabled ? network : null
    this.destination = null
    this.route = null
    this.osmRoute = null
    this.lastDistance = -1
    this.destinationLabel.textContent = 'AUCUNE DESTINATION'
    this.guidanceLabel.textContent = enabled ? 'CARTE OSM · CLIQUER POUR DESTINER' : 'CHOISIR UNE DESTINATION'
    if (enabled && this.osmNetwork) {
      const points = this.osmNetwork.getPoints()
      let nearest = Infinity
      points.forEach((point, index) => {
        const distance = Math.hypot(point.x - this.lastX, point.z - this.lastZ)
        if (distance < nearest) { nearest = distance; this.selectedOsmPoint = index }
      })
    }
    this.draw()
  }

  dispose() {
    this.canvas.removeEventListener('click', this.pickDestination)
    this.canvas.removeEventListener('keydown', this.navigateByKeyboard)
    this.element.querySelector('.minimap__expand')?.removeEventListener('click', this.toggleExpanded)
    window.removeEventListener('keydown', this.handleMapShortcut)
    this.element.remove()
  }

  private readonly pickDestination = (event: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect()
    const x = MAP.minX + ((event.clientX - rect.left) / rect.width) * (MAP.maxX - MAP.minX)
    const z = MAP.maxZ - ((event.clientY - rect.top) / rect.height) * (MAP.maxZ - MAP.minZ)
    if (this.osmMode) this.setOsmDestination(x, z)
    else {
      const nearest = nearestIntersection(x, z)
      this.selectedX = nearest.xIndex
      this.selectedZ = nearest.zIndex
      this.setDestination(nearest.xIndex, nearest.zIndex)
    }
    this.draw()
  }

  private readonly clearDestination = () => {
    this.destination = null
    this.route = null
    this.osmRoute = null
    this.lastDistance = -1
    this.destinationLabel.textContent = 'AUCUNE DESTINATION'
    this.guidanceLabel.textContent = 'CHOISIR UNE DESTINATION'
    this.draw()
  }

  private readonly toggleExpanded = () => this.setExpanded(!this.element.classList.contains('is-expanded'))

  private readonly handleMapShortcut = (event: KeyboardEvent) => {
    if (event.code === 'KeyM' && !event.repeat) {
      event.preventDefault()
      this.toggleExpanded()
    } else if (event.code === 'Escape' && this.element.classList.contains('is-expanded')) {
      event.preventDefault()
      this.setExpanded(false)
    }
  }

  private setExpanded(expanded: boolean) {
    this.element.classList.toggle('is-expanded', expanded)
    this.canvas.setAttribute('aria-expanded', String(expanded))
    const expandButton = this.element.querySelector<HTMLButtonElement>('.minimap__expand')!
    expandButton.textContent = expanded ? 'REDUIRE' : 'M / AGRANDIR'
    expandButton.setAttribute('aria-label', expanded ? 'Reduire la carte' : 'Ouvrir la carte agrandie')
    if (expanded) {
      if (document.pointerLockElement) document.exitPointerLock()
      this.canvas.focus({ preventScroll: true })
    }
    else this.canvas.blur()
    this.draw()
  }

  private readonly navigateByKeyboard = (event: KeyboardEvent) => {
    if (this.osmMode && this.osmNetwork) {
      const points = this.osmNetwork.getPoints()
      if (!points.length) return
      if (event.code === 'ArrowLeft' || event.code === 'ArrowUp') this.selectedOsmPoint = (this.selectedOsmPoint - 1 + points.length) % points.length
      else if (event.code === 'ArrowRight' || event.code === 'ArrowDown') this.selectedOsmPoint = (this.selectedOsmPoint + 1) % points.length
      else if (event.code === 'Enter' || event.code === 'Space') {
        const point = points[this.selectedOsmPoint]!
        this.setOsmDestination(point.x, point.z)
      } else if (event.code === 'Escape') {
        if (this.element.classList.contains('is-expanded')) this.setExpanded(false)
        else this.clearDestination()
      } else return
      event.preventDefault(); event.stopPropagation(); this.draw(); return
    }
    if (event.code === 'ArrowLeft') this.selectedX = Math.max(0, this.selectedX - 1)
    else if (event.code === 'ArrowRight') this.selectedX = Math.min(ROAD_X.length - 1, this.selectedX + 1)
    else if (event.code === 'ArrowUp') this.selectedZ = Math.min(ROAD_Z.length - 1, this.selectedZ + 1)
    else if (event.code === 'ArrowDown') this.selectedZ = Math.max(0, this.selectedZ - 1)
    else if (event.code === 'Enter' || event.code === 'Space') {
      this.setDestination(this.selectedX, this.selectedZ)
    } else if (event.code === 'Escape') {
      if (this.element.classList.contains('is-expanded')) this.setExpanded(false)
      else this.clearDestination()
    } else return
    event.preventDefault()
    event.stopPropagation()
    this.draw()
  }

  private setDestination(xIndex: number, zIndex: number) {
    this.destination = new THREE.Vector3(ROAD_X[xIndex]!, 0, ROAD_Z[zIndex]!)
    this.destinationLabel.textContent = 'CALCUL DE DISTANCE'
    this.lastDistance = -1
    this.route = null
    if (Number.isFinite(this.lastX)) {
      const position = new THREE.Vector3(this.lastX, 0, this.lastZ)
      this.refreshRoute(position)
      this.updateDistance()
      this.updateGuidance(position, this.lastHeading)
    }
  }

  private refreshRoute(position: THREE.Vector3) {
    if (!this.destination) return
    if (this.osmMode && this.osmNetwork) {
      this.osmRoute = this.osmNetwork.route(position.x, position.z, this.destination.x, this.destination.z)
      return
    }
    this.route = findRoadRoute(position.x, position.z, this.selectedX, this.selectedZ)
  }

  private updateDistance() {
    if (!this.destination) return
    if (this.osmMode && !this.osmRoute) {
      this.destinationLabel.textContent = 'ROUTE INTROUVABLE'
      return
    }
    const distance = this.osmMode ? this.osmRoute?.distance : this.route?.distance
    if (distance === undefined) return
    const meters = Math.round(distance)
    if (meters === this.lastDistance) return
    this.lastDistance = meters
    this.destinationLabel.textContent = distance < 4 ? 'ARRIVEE' : `GPS · ${meters} M`
  }

  private updateGuidance(position: THREE.Vector3, heading: number) {
    if (this.osmMode) {
      const path = this.osmRoute?.path
      if (!this.destination || !path?.length) {
        this.guidanceLabel.textContent = this.osmNetwork && !this.osmNetwork.isPositionOnRoad(position.x, position.z, 1.38)
          ? 'HORS CHAUSSEE · VOITURE IMMOBILE'
          : 'CHOISIR UNE DESTINATION SUR UNE ROUTE'
        return
      }
      const remaining = this.osmRoute!.distance
      if (remaining < 4) { this.guidanceLabel.textContent = 'DESTINATION ATTEINTE'; return }
      const first = path[0]!, next = path[1]
      if (!next) { this.guidanceLabel.textContent = 'CONTINUER · ' + Math.round(remaining) + ' M'; return }
      const desired = Math.atan2(-(next.x - first.x), -(next.z - first.z))
      const turn = Math.atan2(Math.sin(desired - heading), Math.cos(desired - heading))
      this.guidanceLabel.textContent = Math.abs(turn) < 0.35 ? 'TOUT DROIT · ' + Math.round(remaining) + ' M' : turn > 0 ? 'TOURNER À GAUCHE · ' + Math.round(remaining) + ' M' : 'TOURNER À DROITE · ' + Math.round(remaining) + ' M'
      return
    }
    if (!this.destination || !this.route) {
      this.guidanceLabel.textContent = 'CHOISIR UNE DESTINATION'
      return
    }
    const first = this.route.path[0]
    const next = this.route.path[1]
    if (!first) return
    const distanceToTurn = Math.hypot(position.x - this.route.approach.x, position.z - this.route.approach.z)
      + Math.hypot(this.route.approach.x - first.x, this.route.approach.z - first.z)
    if (!next) {
      this.guidanceLabel.textContent = this.route.distance < 8 ? 'DESTINATION ATTEINTE' : `CONTINUER · ${Math.round(distanceToTurn)} M`
      return
    }
    if (distanceToTurn > 12) {
      this.guidanceLabel.textContent = `CONTINUER · ${Math.round(distanceToTurn)} M`
      return
    }
    const desired = Math.atan2(-(next.x - first.x), -(next.z - first.z))
    const turn = Math.atan2(Math.sin(desired - heading), Math.cos(desired - heading))
    this.guidanceLabel.textContent = Math.abs(turn) < 0.35 ? 'TOUT DROIT' : turn > 0 ? 'TOURNER À GAUCHE' : 'TOURNER À DROITE'
  }

  private setOsmDestination(x: number, z: number) {
    if (!this.osmNetwork) return
    const route = this.osmNetwork.route(this.lastX, this.lastZ, x, z)
    if (!route) {
      this.destination = null
      this.osmRoute = null
      this.lastDistance = -1
      this.destinationLabel.textContent = 'ROUTE INTROUVABLE'
      this.guidanceLabel.textContent = 'ESSAYER UNE AUTRE DESTINATION'
      return
    }
    this.destination = new THREE.Vector3(route.destination.x, 0, route.destination.z)
    this.osmRoute = route
    this.lastDistance = -1
    this.updateDistance()
    this.updateGuidance(new THREE.Vector3(this.lastX, 0, this.lastZ), this.lastHeading)
  }

  private draw(position?: THREE.Vector3, heading = 0) {
    position ??= Number.isFinite(this.lastX) ? new THREE.Vector3(this.lastX, 0, this.lastZ) : undefined
    heading = Number.isFinite(this.lastHeading) ? this.lastHeading : heading
    const ctx = this.context
    const { width, height, minX, maxX, minZ, maxZ } = MAP
    const px = (x: number) => (x - minX) / (maxX - minX) * width
    const py = (z: number) => (maxZ - z) / (maxZ - minZ) * height
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = '#d9c99f'
    ctx.fillRect(0, 0, width, height)
    if (this.osmMode && this.osmNetwork) {
      for (const road of this.osmNetwork.roads) {
        const a = road.points[0]!, b = road.points[1]!
        ctx.strokeStyle = ['primary', 'secondary', 'tertiary'].includes(road.highway) ? '#394648' : '#59615e'
        ctx.lineWidth = Math.max(1, road.width / (maxX - minX) * width)
        ctx.beginPath(); ctx.moveTo(px(a.x), py(a.z)); ctx.lineTo(px(b.x), py(b.z)); ctx.stroke()
      }
    } else {
      ctx.fillStyle = '#2c8996'
      ctx.fillRect(0, py(-76), width, height - py(-76))
      ctx.fillStyle = '#e8d1a5'
      ctx.fillRect(0, py(-62), width, py(-76) - py(-62))
      ctx.strokeStyle = '#3e4748'
      ctx.lineWidth = 10
      for (const x of ROAD_X) { ctx.beginPath(); ctx.moveTo(px(x), 0); ctx.lineTo(px(x), height); ctx.stroke() }
      for (const z of ROAD_Z) { ctx.beginPath(); ctx.moveTo(0, py(z)); ctx.lineTo(width, py(z)); ctx.stroke() }
      ctx.fillStyle = '#f2e7ca'
      for (const x of ROAD_X) for (const z of ROAD_Z) ctx.fillRect(px(x) - 3, py(z) - 3, 6, 6)
    }
    if (document.activeElement === this.canvas) {
      ctx.strokeStyle = '#fff0d4'; ctx.lineWidth = 2
      if (this.osmMode && this.osmNetwork) {
        const point = this.osmNetwork.getPoints()[this.selectedOsmPoint]
        if (point) ctx.strokeRect(px(point.x) - 6, py(point.z) - 6, 12, 12)
      } else ctx.strokeRect(px(ROAD_X[this.selectedX]!) - 6, py(ROAD_Z[this.selectedZ]!) - 6, 12, 12)
    }
    if (this.destination) {
      const x = px(this.destination.x), y = py(this.destination.z)
      if (position && this.osmMode && this.osmRoute) {
        ctx.setLineDash([3, 4]); ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(px(position.x), py(position.z))
        for (const point of this.osmRoute.path) ctx.lineTo(px(point.x), py(point.z))
        ctx.stroke(); ctx.setLineDash([])
      } else if (position && this.route) {
        ctx.setLineDash([3, 4])
        ctx.strokeStyle = '#ffe0a0'
        ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(px(position.x), py(position.z)); ctx.lineTo(px(this.route.approach.x), py(this.route.approach.z))
        for (const node of this.route.path) ctx.lineTo(px(node.x), py(node.z))
        ctx.stroke()
        ctx.setLineDash([])
      }
      ctx.fillStyle = '#ffe0a0'
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#344347'; ctx.lineWidth = 2; ctx.stroke()
    }
    if (position) {
      const x = px(position.x), y = py(position.z)
      ctx.save(); ctx.translate(x, y); ctx.rotate(heading)
      ctx.fillStyle = '#f7f4eb'; ctx.strokeStyle = '#214b51'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(0, 9); ctx.lineTo(-6, -7); ctx.lineTo(0, -4); ctx.lineTo(6, -7); ctx.closePath(); ctx.fill(); ctx.stroke()
      ctx.restore()
    }
  }
}




