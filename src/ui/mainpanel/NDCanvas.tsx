import { useEffect, useRef } from 'react'
import { NAV_WAYPOINT_DB } from '../../sim/presets'
import { simStore } from '../../sim/store'
import { bearingDeg, distanceNm } from '../../sim/systems/flight'
import type { AircraftState } from '../../sim/types'

const W = 372
const H = 372
const FONT = '"JetBrains Mono", Consolas, monospace'

const COL_BG = '#05070a'
const COL_GREEN = '#00ff41'
const COL_CYAN = '#00e5ff'
const COL_RED = '#ff2a2a'
const COL_MAGENTA = '#ff44ff'
const COL_WHITE = '#f0f4f8'
const COL_YELLOW = '#ffe600'

function projectLatLon(
  lat: number,
  lon: number,
  refLat: number,
  refLon: number,
  upDeg: number,
  pxPerNm: number,
  cx: number,
  cy: number,
): { x: number; y: number } {
  const northNm = (lat - refLat) * 60
  const eastNm = (lon - refLon) * 60 * Math.cos(((lat + refLat) * 0.5 * Math.PI) / 180)
  const rad = (upDeg * Math.PI) / 180
  // Rotate world by -upDeg so upDeg points straight up (-Y on canvas)
  const rx = eastNm * Math.cos(rad) - northNm * Math.sin(rad)
  const ry = eastNm * Math.sin(rad) + northNm * Math.cos(rad)
  return {
    x: cx + rx * pxPerNm,
    y: cy - ry * pxPerNm,
  }
}

function drawNdFrame(ctx: CanvasRenderingContext2D, s: AircraftState) {
  ctx.fillStyle = COL_BG
  ctx.fillRect(0, 0, W, H)

  if (!s.elec.duPowered) {
    return
  }

  const { fcu, flight, mcdu, adirs } = s
  const mode = fcu.ndMode
  const range = fcu.ndRange

  // Top-left: GS / TAS + Wind
  ctx.font = `700 11px ${FONT}`
  ctx.textAlign = 'left'
  ctx.fillStyle = COL_WHITE
  ctx.fillText('GS', 8, 17)
  ctx.fillStyle = COL_GREEN
  ctx.fillText(String(Math.round(flight.gs)).padStart(3, ' '), 28, 17)

  ctx.fillStyle = COL_WHITE
  ctx.fillText('TAS', 58, 17)
  ctx.fillStyle = COL_GREEN
  ctx.fillText(flight.tas >= 5 ? String(Math.round(flight.tas)).padStart(3, ' ') : '---', 84, 17)

  const windStr = `${String(Math.round(flight.windDir)).padStart(3, '0')}°/${String(
    Math.round(flight.windSpd),
  ).padStart(2, '0')}`
  ctx.fillStyle = COL_GREEN
  ctx.font = `700 10.5px ${FONT}`
  ctx.fillText(windStr, 8, 33)

  // Wind arrow
  if (adirs.hdgValid && flight.windSpd > 0) {
    const relWindDeg = ((flight.windDir + 180 - (mode === 'PLAN' ? 0 : flight.hdg)) * Math.PI) / 180
    const wx = 22
    const wy = 50
    ctx.save()
    ctx.translate(wx, wy)
    ctx.rotate(relWindDeg)
    ctx.strokeStyle = COL_GREEN
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(0, 8)
    ctx.lineTo(0, -8)
    ctx.lineTo(-3.5, -3)
    ctx.moveTo(0, -8)
    ctx.lineTo(3.5, -3)
    ctx.stroke()
    ctx.restore()
  }

  // Top-center mode label
  ctx.fillStyle = COL_GREEN
  ctx.font = `700 10.5px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText(mode, W / 2, 16)

  // Top-right: Active Waypoint info
  const wps = mcdu.waypoints
  const activeWp = wps[Math.min(wps.length - 1, Math.max(0, mcdu.activeWptIndex))]
  if (activeWp) {
    const dist = distanceNm(flight.lat, flight.lon, activeWp.lat, activeWp.lon)
    const brg = Math.round(bearingDeg(flight.lat, flight.lon, activeWp.lat, activeWp.lon))
    ctx.textAlign = 'right'
    ctx.font = `700 11px ${FONT}`
    ctx.fillStyle = COL_WHITE
    ctx.fillText(activeWp.ident, W - 46, 17)
    ctx.fillStyle = COL_GREEN
    ctx.fillText(`${String(brg).padStart(3, '0')}°`, W - 8, 17)
    ctx.fillText(`${dist.toFixed(1)} NM`, W - 8, 32)

    const mins = flight.gs > 25 ? Math.round((dist / flight.gs) * 60) : null
    ctx.fillStyle = COL_GREEN
    ctx.font = `700 10px ${FONT}`
    ctx.fillText(
      mins !== null
        ? `+${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
        : '--:--',
      W - 8,
      46,
    )
  }

  // Center & scale geometry per mode
  const cx = W / 2
  const cy = mode === 'ARC' ? 308 : 204
  const outerR = mode === 'ARC' ? 236 : 132
  const pxPerNm = outerR / range

  // Unaligned ADIRS flag in ARC / NAV modes
  if (!adirs.hdgValid && mode !== 'PLAN') {
    ctx.strokeStyle = COL_RED
    ctx.lineWidth = 1.5
    ctx.strokeRect(cx - 56, 172, 112, 26)
    ctx.fillStyle = COL_RED
    ctx.font = `700 13px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillText('HDG / MAP', cx, 190)
    return
  }

  const planWp = wps[Math.min(wps.length - 1, Math.max(0, mcdu.planCenterIndex))] ?? wps[0]
  const refLat = mode === 'PLAN' && planWp ? planWp.lat : flight.lat
  const refLon = mode === 'PLAN' && planWp ? planWp.lon : flight.lon
  const upDeg = mode === 'PLAN' ? 0 : flight.hdg

  // Clip map area
  ctx.save()
  ctx.beginPath()
  ctx.rect(6, 54, W - 12, H - 62)
  ctx.clip()

  // Range rings + compass rose / arc
  ctx.strokeStyle = COL_WHITE
  ctx.lineWidth = 1.1
  if (mode === 'ARC') {
    // Inner dashed half-range arc + outer solid arc (-50..+50 deg from top)
    const aStart = ((-90 - 48) * Math.PI) / 180
    const aEnd = ((-90 + 48) * Math.PI) / 180

    ctx.save()
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.arc(cx, cy, outerR * 0.5, aStart, aEnd)
    ctx.stroke()
    ctx.restore()

    ctx.beginPath()
    ctx.arc(cx, cy, outerR, aStart, aEnd)
    ctx.stroke()

    // Compass ticks along ARC
    ctx.font = `700 9.5px ${FONT}`
    ctx.fillStyle = COL_WHITE
    ctx.textAlign = 'center'
    const baseDeg = Math.floor(upDeg / 5) * 5
    for (let d = baseDeg - 50; d <= baseDeg + 50; d += 5) {
      const norm = ((d % 360) + 360) % 360
      let diff = ((norm - upDeg + 540) % 360) - 180
      if (diff === -180) diff = 180
      if (Math.abs(diff) > 47) continue
      const ang = ((diff - 90) * Math.PI) / 180
      const x1 = cx + Math.cos(ang) * outerR
      const y1 = cy + Math.sin(ang) * outerR
      const tickLen = norm % 10 === 0 ? 7 : 4
      const x2 = cx + Math.cos(ang) * (outerR + tickLen)
      const y2 = cy + Math.sin(ang) * (outerR + tickLen)
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()

      if (norm % 30 === 0) {
        const lx = cx + Math.cos(ang) * (outerR - 12)
        const ly = cy + Math.sin(ang) * (outerR - 12)
        const lbl =
          norm === 0
            ? 'N'
            : norm === 90
              ? 'E'
              : norm === 180
                ? 'S'
                : norm === 270
                  ? 'W'
                  : String(norm / 10)
        ctx.fillText(lbl, lx, ly + 3)
      }
    }
  } else {
    // Full 360 circle for NAV and PLAN
    ctx.save()
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.arc(cx, cy, outerR * 0.5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()

    ctx.beginPath()
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2)
    ctx.stroke()

    ctx.font = `700 9.5px ${FONT}`
    ctx.fillStyle = COL_WHITE
    ctx.textAlign = 'center'
    for (let norm = 0; norm < 360; norm += 10) {
      let diff = ((norm - upDeg + 540) % 360) - 180
      if (diff === -180) diff = 180
      const ang = ((diff - 90) * Math.PI) / 180
      const x1 = cx + Math.cos(ang) * outerR
      const y1 = cy + Math.sin(ang) * outerR
      const tickLen = norm % 30 === 0 ? 6 : 3
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(cx + Math.cos(ang) * (outerR - tickLen), cy + Math.sin(ang) * (outerR - tickLen))
      ctx.stroke()

      if (norm % 30 === 0) {
        const lx = cx + Math.cos(ang) * (outerR + 11)
        const ly = cy + Math.sin(ang) * (outerR + 11)
        const lbl =
          norm === 0
            ? 'N'
            : norm === 90
              ? 'E'
              : norm === 180
                ? 'S'
                : norm === 270
                  ? 'W'
                  : String(norm / 10)
        ctx.fillText(lbl, lx, ly + 3)
      }
    }
  }

  // Range labels
  ctx.fillStyle = COL_CYAN
  ctx.font = `700 9.5px ${FONT}`
  ctx.textAlign = 'left'
  ctx.fillText(String(range / 2), cx - outerR * 0.5 + 4, cy - 4)
  ctx.fillText(String(range), cx - outerR + 4, mode === 'ARC' ? cy - outerR + 30 : cy - 4)

  // Nearby Nav DB Waypoints / Airports when EFIS filters enabled
  const routeIdents = new Set(wps.map((w) => w.ident))
  for (const [ident, coord] of Object.entries(NAV_WAYPOINT_DB)) {
    if (routeIdents.has(ident)) continue
    const isArpt = ident.length === 4 && ident.startsWith('LE')
    if (isArpt && !fcu.efisArpt) continue
    if (!isArpt && !fcu.efisWpt) continue

    const pt = projectLatLon(coord.lat, coord.lon, refLat, refLon, upDeg, pxPerNm, cx, cy)
    if (pt.x < 12 || pt.x > W - 12 || pt.y < 58 || pt.y > H - 14) continue

    ctx.strokeStyle = COL_MAGENTA
    ctx.fillStyle = COL_MAGENTA
    ctx.lineWidth = 1.1
    if (isArpt) {
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.moveTo(pt.x, pt.y - 4)
      ctx.lineTo(pt.x + 4, pt.y)
      ctx.lineTo(pt.x, pt.y + 4)
      ctx.lineTo(pt.x - 4, pt.y)
      ctx.closePath()
      ctx.stroke()
    }
    ctx.font = `700 8.5px ${FONT}`
    ctx.textAlign = 'left'
    ctx.fillText(ident, pt.x + 6, pt.y + 3)
  }

  // Active Flight Plan Route in ARINC Green (#00ff41)
  if (wps.length > 0) {
    const projected = wps.map((wp) => ({
      wp,
      pt: projectLatLon(wp.lat, wp.lon, refLat, refLon, upDeg, pxPerNm, cx, cy),
    }))

    ctx.strokeStyle = COL_GREEN
    ctx.lineWidth = 2
    ctx.beginPath()
    projected.forEach((item, idx) => {
      if (idx === 0) ctx.moveTo(item.pt.x, item.pt.y)
      else ctx.lineTo(item.pt.x, item.pt.y)
    })
    ctx.stroke()

    projected.forEach(({ wp, pt }, idx) => {
      const isActive = idx === mcdu.activeWptIndex
      ctx.strokeStyle = isActive ? COL_WHITE : COL_GREEN
      ctx.lineWidth = 1.5
      // Waypoint diamond
      ctx.beginPath()
      ctx.moveTo(pt.x, pt.y - 5)
      ctx.lineTo(pt.x + 5, pt.y)
      ctx.lineTo(pt.x, pt.y + 5)
      ctx.lineTo(pt.x - 5, pt.y)
      ctx.closePath()
      ctx.stroke()

      if (fcu.efisCstr && (wp.altCstr || wp.spdCstr)) {
        ctx.strokeStyle = COL_MAGENTA
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 8, 0, Math.PI * 2)
        ctx.stroke()
      }

      ctx.fillStyle = isActive ? COL_WHITE : COL_GREEN
      ctx.font = `700 9.5px ${FONT}`
      ctx.textAlign = 'left'
      ctx.fillText(wp.ident, pt.x + 8, pt.y + 3)

      if (fcu.efisCstr && (wp.altCstr !== undefined || wp.spdCstr !== undefined)) {
        ctx.fillStyle = COL_MAGENTA
        ctx.font = `700 8px ${FONT}`
        const altStr = wp.altCstr ? `FL${Math.round(wp.altCstr / 100)}` : 'GND'
        const spdStr = wp.spdCstr ? `${wp.spdCstr}KT` : ''
        ctx.fillText(`${altStr} ${spdStr}`.trim(), pt.x + 8, pt.y + 13)
      }
    })
  }

  // Selected Heading Vector in Cyan (#00e5ff) + Aircraft Symbol
  const acPt =
    mode === 'PLAN'
      ? projectLatLon(flight.lat, flight.lon, refLat, refLon, upDeg, pxPerNm, cx, cy)
      : { x: cx, y: cy }

  if (adirs.hdgValid) {
    let hdgVecDeg = ((fcu.hdg - upDeg + 540) % 360) - 180
    if (hdgVecDeg === -180) hdgVecDeg = 180
    const ang = ((hdgVecDeg - 90) * Math.PI) / 180
    ctx.save()
    ctx.strokeStyle = COL_CYAN
    ctx.lineWidth = 1.6
    if (fcu.hdgManaged) {
      ctx.setLineDash([5, 5])
    }
    ctx.beginPath()
    ctx.moveTo(acPt.x, acPt.y)
    ctx.lineTo(acPt.x + Math.cos(ang) * outerR, acPt.y + Math.sin(ang) * outerR)
    ctx.stroke()
    ctx.restore()
  }

  // Current Track green lubber line in ARC/NAV
  if (mode !== 'PLAN') {
    ctx.strokeStyle = COL_GREEN
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx, cy - outerR)
    ctx.stroke()

    ctx.fillStyle = COL_YELLOW
    ctx.beginPath()
    ctx.moveTo(cx, cy - outerR)
    ctx.lineTo(cx - 5, cy - outerR - 7)
    ctx.lineTo(cx + 5, cy - outerR - 7)
    ctx.closePath()
    ctx.fill()
  }

  // Yellow Aircraft Symbol
  ctx.save()
  ctx.translate(acPt.x, acPt.y)
  if (mode === 'PLAN') {
    ctx.rotate((flight.hdg * Math.PI) / 180)
  }
  ctx.strokeStyle = COL_YELLOW
  ctx.lineWidth = 2.2
  ctx.beginPath()
  // Fuselage
  ctx.moveTo(0, -10)
  ctx.lineTo(0, 11)
  // Wings
  ctx.moveTo(-11, -1)
  ctx.lineTo(11, -1)
  // Tailplane
  ctx.moveTo(-5, 8)
  ctx.lineTo(5, 8)
  ctx.stroke()
  ctx.restore()

  ctx.restore()
}

export function NDCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || navigator.userAgent.includes('jsdom')) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    const loop = () => {
      drawNdFrame(ctx, simStore.getState())
      rafId = window.requestAnimationFrame(loop)
    }
    rafId = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  return (
    <div className="du-bezel" data-testid="nd-bezel">
      <div className="du-label-tag">ND</div>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="du-canvas"
        data-testid="nd-canvas"
      />
    </div>
  )
}
