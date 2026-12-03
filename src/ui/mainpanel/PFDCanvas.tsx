import { useEffect, useRef } from 'react'
import { simStore } from '../../sim/store'
import type { AircraftState } from '../../sim/types'

const W = 372
const H = 372
const FONT = '"JetBrains Mono", Consolas, monospace'

const COL_BG = '#05070a'
const COL_TAPE = '#1b222c'
const COL_GREEN = '#00ff41'
const COL_CYAN = '#00e5ff'
const COL_AMBER = '#ffaa00'
const COL_RED = '#ff2a2a'
const COL_MAGENTA = '#ff44ff'
const COL_WHITE = '#f0f4f8'
const COL_YELLOW = '#ffe600'

interface SmoothState {
  ias: number
  alt: number
  vs: number
  pitch: number
  roll: number
  hdg: number
  initialized: boolean
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + 540) % 360) - 180
  if (diff === -180) diff = 180
  return ((a + diff * t) % 360 + 360) % 360
}

function drawPfdFrame(
  ctx: CanvasRenderingContext2D,
  s: AircraftState,
  sm: SmoothState,
) {
  ctx.fillStyle = COL_BG
  ctx.fillRect(0, 0, W, H)

  if (!s.elec.duPowered) {
    return
  }

  // 1. 5-Column FMA (top 44px)
  drawFma(ctx, s)

  // 2. Artificial Horizon (center x=176, y=188, size 174x174)
  drawAttitude(ctx, s, sm)

  // 3. Airspeed Tape (left x=12..66, y=62..308)
  drawSpeedTape(ctx, s, sm)

  // 4. Altitude Tape + VSI (right x=280..364, y=62..308)
  drawAltAndVsi(ctx, s, sm)

  // 5. Bottom Heading Tape (x=88..264, y=322..358)
  drawHeadingTape(ctx, s, sm)
}

function drawFma(ctx: CanvasRenderingContext2D, s: AircraftState) {
  const fma = s.flight.fma
  const colW = W / 5

  ctx.strokeStyle = '#475464'
  ctx.lineWidth = 1
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath()
    ctx.moveTo(i * colW, 4)
    ctx.lineTo(i * colW, 44)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.moveTo(4, 46)
  ctx.lineTo(W - 4, 46)
  ctx.stroke()

  ctx.font = `700 10px ${FONT}`
  ctx.textAlign = 'center'

  // Col 1: Thrust
  if (fma.col1Thr) {
    const isMan = fma.col1Thr.startsWith('MAN')
    if (isMan) {
      ctx.strokeStyle = COL_AMBER
      ctx.strokeRect(4, 6, colW - 8, 18)
      ctx.fillStyle = COL_WHITE
    } else {
      ctx.fillStyle = fma.col1Thr === 'REV' ? COL_AMBER : COL_GREEN
    }
    ctx.fillText(fma.col1Thr, colW * 0.5, 19)
  }

  // Col 2: Vertical
  if (fma.col2Vert) {
    ctx.fillStyle = COL_GREEN
    ctx.fillText(fma.col2Vert, colW * 1.5, 19)
    // Armed cyan line below when climbing/descending towards FCU alt
    if (!s.flight.onGround && Math.abs(s.fcu.alt - s.flight.alt) >= 40) {
      ctx.fillStyle = s.fcu.altManaged ? COL_MAGENTA : COL_CYAN
      ctx.fillText(s.fcu.altManaged ? 'ALT' : 'ALT', colW * 1.5, 36)
    }
  }

  // Col 3: Lateral
  if (fma.col3Lat) {
    ctx.fillStyle = COL_GREEN
    ctx.fillText(fma.col3Lat, colW * 2.5, 19)
  }

  // Col 4: Approach capability
  if (fma.col4Appr) {
    const parts = fma.col4Appr.split(' ')
    ctx.fillStyle = COL_WHITE
    ctx.fillText(`${parts[0]} ${parts[1] ?? ''}`, colW * 3.5, 19)
    if (parts[2]) {
      ctx.fillText(parts[2], colW * 3.5, 35)
    }
  }

  // Col 5: AP / FD / A/THR
  ctx.fillStyle = COL_WHITE
  if (fma.col5Ap) ctx.fillText(fma.col5Ap, colW * 4.5, 15)
  if (fma.col5Fd) ctx.fillText(fma.col5Fd, colW * 4.5, 27)
  if (fma.col5Athr) {
    ctx.fillStyle = s.fcu.athr ? COL_WHITE : COL_CYAN
    ctx.fillText(fma.col5Athr, colW * 4.5, 40)
  }
}

function drawAttitude(
  ctx: CanvasRenderingContext2D,
  s: AircraftState,
  sm: SmoothState,
) {
  const cx = 176
  const cy = 186
  const r = 86

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(cx - r, cy - r, r * 2, r * 2, 26)
  ctx.clip()

  if (!s.adirs.attValid) {
    ctx.fillStyle = '#070a0e'
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    ctx.strokeStyle = COL_RED
    ctx.lineWidth = 1.5
    ctx.strokeRect(cx - 28, cy - 13, 56, 26)
    ctx.fillStyle = COL_RED
    ctx.font = `700 15px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillText('ATT', cx, cy + 5)
    ctx.restore()
    ctx.strokeStyle = '#536273'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(cx - r, cy - r, r * 2, r * 2, 26)
    ctx.stroke()
    return
  }

  const pxPerDeg = 4.2
  ctx.translate(cx, cy)
  ctx.rotate((-sm.roll * Math.PI) / 180)

  const pitchOffset = sm.pitch * pxPerDeg
  // Sky & Ground
  ctx.fillStyle = '#0e69b8'
  ctx.fillRect(-r * 2, -r * 3 + pitchOffset, r * 4, r * 3)
  ctx.fillStyle = '#6c3d18'
  ctx.fillRect(-r * 2, pitchOffset, r * 4, r * 3)

  // Horizon line
  ctx.strokeStyle = COL_WHITE
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.moveTo(-r * 2, pitchOffset)
  ctx.lineTo(r * 2, pitchOffset)
  ctx.stroke()

  // Pitch ladder every 2.5 deg (-20..+25)
  ctx.font = `700 9px ${FONT}`
  ctx.fillStyle = COL_WHITE
  ctx.textAlign = 'center'
  for (let deg = -20; deg <= 25; deg += 2.5) {
    if (deg === 0) continue
    const y = pitchOffset - deg * pxPerDeg
    if (y < -r - 12 || y > r + 12) continue
    const is10 = deg % 10 === 0
    const is5 = deg % 5 === 0
    const halfW = is10 ? 28 : is5 ? 16 : 8
    ctx.lineWidth = is10 ? 1.6 : 1.1
    ctx.beginPath()
    ctx.moveTo(-halfW, y)
    ctx.lineTo(halfW, y)
    ctx.stroke()
    if (is10) {
      const lbl = String(Math.abs(deg))
      ctx.fillText(lbl, -halfW - 11, y + 3)
      ctx.fillText(lbl, halfW + 11, y + 3)
    }
  }

  // Bank pointer rotating with sky
  ctx.fillStyle = COL_YELLOW
  ctx.beginPath()
  ctx.moveTo(0, -r + 12)
  ctx.lineTo(-5, -r + 20)
  ctx.lineTo(5, -r + 20)
  ctx.closePath()
  ctx.fill()

  ctx.restore()

  // Fixed frame & bank scale ticks
  ctx.save()
  ctx.strokeStyle = COL_WHITE
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.roundRect(cx - r, cy - r, r * 2, r * 2, 26)
  ctx.stroke()

  // Top fixed yellow triangle
  ctx.fillStyle = COL_YELLOW
  ctx.beginPath()
  ctx.moveTo(cx, cy - r + 11)
  ctx.lineTo(cx - 5, cy - r + 3)
  ctx.lineTo(cx + 5, cy - r + 3)
  ctx.closePath()
  ctx.fill()

  // Flight Director green crossbars when FD enabled
  if (s.fcu.fd) {
    const fdPitchTarget = s.flight.onGround
      ? 10
      : Math.max(-8, Math.min(16, 2.2 + (s.fcu.vsManaged ? 1600 : s.fcu.vs) / 260))
    const fdRollTarget = s.fcu.hdgManaged
      ? 0
      : Math.max(
          -25,
          Math.min(25, ((((s.fcu.hdg - sm.hdg + 540) % 360) - 180) * 1.1)),
        )
    const fdY = cy - Math.max(-44, Math.min(44, (fdPitchTarget - sm.pitch) * 3.5))
    const fdX = cx + Math.max(-44, Math.min(44, (fdRollTarget - sm.roll) * 1.6))

    ctx.strokeStyle = COL_GREEN
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx - 46, fdY)
    ctx.lineTo(cx + 46, fdY)
    ctx.moveTo(fdX, cy - 46)
    ctx.lineTo(fdX, cy + 46)
    ctx.stroke()
  }

  // Airbus fixed aircraft reference symbol (black with yellow border)
  ctx.lineWidth = 2
  ctx.strokeStyle = COL_YELLOW
  ctx.fillStyle = '#05070a'
  // Left wing
  ctx.beginPath()
  ctx.moveTo(cx - 56, cy - 2)
  ctx.lineTo(cx - 22, cy - 2)
  ctx.lineTo(cx - 22, cy + 8)
  ctx.lineTo(cx - 27, cy + 8)
  ctx.lineTo(cx - 27, cy + 3)
  ctx.lineTo(cx - 56, cy + 3)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // Right wing
  ctx.beginPath()
  ctx.moveTo(cx + 56, cy - 2)
  ctx.lineTo(cx + 22, cy - 2)
  ctx.lineTo(cx + 22, cy + 8)
  ctx.lineTo(cx + 27, cy + 8)
  ctx.lineTo(cx + 27, cy + 3)
  ctx.lineTo(cx + 56, cy + 3)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // Center pip
  ctx.fillRect(cx - 3, cy - 3, 6, 6)
  ctx.strokeRect(cx - 3, cy - 3, 6, 6)
  ctx.restore()
}

function drawSpeedTape(
  ctx: CanvasRenderingContext2D,
  s: AircraftState,
  sm: SmoothState,
) {
  const x = 10
  const y = 62
  const w = 56
  const h = 244
  const cy = y + h / 2
  const pxPerKt = 2.4
  const dispIas = Math.max(30, sm.ias)

  ctx.save()
  ctx.fillStyle = COL_TAPE
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = COL_WHITE
  ctx.lineWidth = 1.2
  ctx.strokeRect(x, y, w, h)

  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  const minKt = Math.max(30, Math.floor((dispIas - 60) / 10) * 10)
  const maxKt = Math.ceil((dispIas + 60) / 10) * 10

  ctx.font = `700 10px ${FONT}`
  ctx.fillStyle = COL_WHITE
  ctx.strokeStyle = COL_WHITE
  ctx.textAlign = 'right'

  for (let kt = minKt; kt <= maxKt; kt += 10) {
    const ty = cy - (kt - dispIas) * pxPerKt
    ctx.beginPath()
    ctx.moveTo(x + w - 9, ty)
    ctx.lineTo(x + w, ty)
    ctx.stroke()
    if (kt % 20 === 0) {
      ctx.fillText(String(kt).padStart(3, '0'), x + w - 12, ty + 3.5)
    }
  }

  // Overspeed red barber pole above 345 kt
  const vmoY = cy - (345 - dispIas) * pxPerKt
  if (vmoY > y) {
    ctx.fillStyle = COL_RED
    ctx.fillRect(x + w - 5, y, 5, Math.min(h, vmoY - y))
  }

  // V1, VR, V2 speed bugs
  const drawVBug = (spd: number, label: string, color: string) => {
    const by = cy - (spd - dispIas) * pxPerKt
    if (by < y + 6 || by > y + h - 6) return
    ctx.fillStyle = color
    ctx.font = `700 9px ${FONT}`
    ctx.textAlign = 'left'
    ctx.fillText(label, x + w - 16, by + 3)
  }
  if (s.flight.onGround || sm.alt < 1500) {
    drawVBug(s.mcdu.v1, '1', COL_CYAN)
    drawVBug(s.mcdu.vr, 'R', COL_CYAN)
    drawVBug(s.mcdu.v2, '2', COL_MAGENTA)
  }

  // Selected / Managed target speed triangle on right edge
  const tgtSpd = s.fcu.spdManaged ? 250 : s.fcu.spd
  const tgtCol = s.fcu.spdManaged ? COL_MAGENTA : COL_CYAN
  const tgtY = Math.max(y + 6, Math.min(y + h - 6, cy - (tgtSpd - dispIas) * pxPerKt))
  ctx.strokeStyle = tgtCol
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(x + w, tgtY)
  ctx.lineTo(x + w - 8, tgtY - 5)
  ctx.lineTo(x + w - 8, tgtY + 5)
  ctx.closePath()
  ctx.stroke()

  ctx.restore()

  // Current IAS yellow pointer & digital readout
  ctx.fillStyle = '#05070a'
  ctx.strokeStyle = COL_YELLOW
  ctx.lineWidth = 1.6
  ctx.fillRect(x + 2, cy - 10, w - 6, 20)
  ctx.strokeRect(x + 2, cy - 10, w - 6, 20)
  ctx.fillStyle = COL_GREEN
  ctx.font = `700 12px ${FONT}`
  ctx.textAlign = 'right'
  ctx.fillText(String(Math.round(sm.ias)).padStart(3, '0'), x + w - 8, cy + 4)

  // Target speed numeric above tape
  ctx.fillStyle = tgtCol
  ctx.font = `700 11px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillText(String(Math.round(tgtSpd)).padStart(3, '0'), x + w / 2, y - 5)

  // Mach readout below tape
  if (s.flight.mach >= 0.45) {
    ctx.fillStyle = COL_GREEN
    ctx.font = `700 11px ${FONT}`
    ctx.fillText(`.${Math.round(s.flight.mach * 1000)}`, x + w / 2, y + h + 15)
  }
}

function drawAltAndVsi(
  ctx: CanvasRenderingContext2D,
  s: AircraftState,
  sm: SmoothState,
) {
  const x = 280
  const y = 62
  const w = 54
  const h = 244
  const cy = y + h / 2
  const pxPerFt = 0.22

  // Selected altitude readout above tape
  ctx.fillStyle = s.fcu.altManaged ? COL_MAGENTA : COL_CYAN
  ctx.font = `700 11px ${FONT}`
  ctx.textAlign = 'center'
  const flDisp =
    s.fcu.baroStd && s.fcu.alt >= 5000
      ? `FL${Math.round(s.fcu.alt / 100)}`
      : String(Math.round(s.fcu.alt)).padStart(5, '0')
  ctx.fillText(flDisp, x + w / 2, y - 5)

  ctx.save()
  ctx.fillStyle = COL_TAPE
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = COL_WHITE
  ctx.lineWidth = 1.2
  ctx.strokeRect(x, y, w, h)

  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  const minAlt = Math.floor((sm.alt - 600) / 100) * 100
  const maxAlt = Math.ceil((sm.alt + 600) / 100) * 100

  ctx.font = `700 9.5px ${FONT}`
  ctx.fillStyle = COL_WHITE
  ctx.strokeStyle = COL_WHITE
  ctx.textAlign = 'left'

  for (let a = minAlt; a <= maxAlt; a += 100) {
    const ty = cy - (a - sm.alt) * pxPerFt
    ctx.beginPath()
    ctx.moveTo(x, ty)
    ctx.lineTo(x + 7, ty)
    ctx.stroke()
    if (a % 500 === 0 && a >= 0) {
      ctx.fillText(String(a).padStart(5, '0'), x + 9, ty + 3.5)
    }
  }

  // Ground ribbon below 0 ft
  const gndY = cy - (0 - sm.alt) * pxPerFt
  if (gndY < y + h) {
    ctx.fillStyle = '#5b3618'
    ctx.fillRect(x, gndY, 8, y + h - gndY)
  }

  // Selected altitude bug
  const bugY = Math.max(y + 6, Math.min(y + h - 6, cy - (s.fcu.alt - sm.alt) * pxPerFt))
  ctx.strokeStyle = s.fcu.altManaged ? COL_MAGENTA : COL_CYAN
  ctx.lineWidth = 1.6
  ctx.strokeRect(x + 1, bugY - 5, 8, 10)

  ctx.restore()

  // Current Altitude yellow box
  ctx.fillStyle = '#05070a'
  ctx.strokeStyle = COL_YELLOW
  ctx.lineWidth = 1.6
  ctx.fillRect(x + 2, cy - 11, w + 4, 22)
  ctx.strokeRect(x + 2, cy - 11, w + 4, 22)
  ctx.fillStyle = COL_GREEN
  ctx.font = `700 11.5px ${FONT}`
  ctx.textAlign = 'right'
  ctx.fillText(String(Math.max(0, Math.round(sm.alt / 10) * 10)).padStart(5, '0'), x + w + 2, cy + 4)

  // QNH / STD readout below altitude tape
  ctx.font = `700 10.5px ${FONT}`
  ctx.textAlign = 'center'
  if (s.fcu.baroStd) {
    ctx.strokeStyle = COL_YELLOW
    ctx.strokeRect(x + 8, y + h + 4, 38, 15)
    ctx.fillStyle = COL_CYAN
    ctx.fillText('STD', x + 27, y + h + 15)
  } else {
    ctx.fillStyle = COL_WHITE
    ctx.fillText('QNH', x + 14, y + h + 15)
    ctx.fillStyle = COL_CYAN
    ctx.fillText(String(s.fcu.baroQnh), x + 42, y + h + 15)
  }

  // Vertical Speed Indicator (VSI) x=340..366
  const vx = 340
  const vw = 25
  ctx.fillStyle = COL_TAPE
  ctx.fillRect(vx, y + 20, vw, h - 40)
  ctx.strokeStyle = '#536273'
  ctx.strokeRect(vx, y + 20, vw, h - 40)

  const vsMarks = [
    { fpm: 0, dy: 0, lbl: '0' },
    { fpm: 1000, dy: 38, lbl: '1' },
    { fpm: 2000, dy: 68, lbl: '2' },
    { fpm: 6000, dy: 92, lbl: '6' },
  ]
  ctx.fillStyle = COL_WHITE
  ctx.font = `700 8.5px ${FONT}`
  ctx.textAlign = 'left'
  for (const m of vsMarks) {
    ctx.fillText(m.lbl, vx + 3, cy - m.dy + 3)
    if (m.fpm > 0) ctx.fillText(m.lbl, vx + 3, cy + m.dy + 3)
  }

  const vsClamped = Math.max(-6000, Math.min(6000, sm.vs))
  const absVs = Math.abs(vsClamped)
  let needleOffset = 0
  if (absVs <= 1000) needleOffset = (absVs / 1000) * 38
  else if (absVs <= 2000) needleOffset = 38 + ((absVs - 1000) / 1000) * 30
  else needleOffset = 68 + ((absVs - 2000) / 4000) * 24
  const ny = cy - Math.sign(vsClamped) * needleOffset

  ctx.strokeStyle = Math.abs(sm.vs) > 4500 ? COL_AMBER : COL_GREEN
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(vx + vw, cy)
  ctx.lineTo(vx + 10, ny)
  ctx.stroke()

  if (Math.abs(sm.vs) >= 150) {
    ctx.fillStyle = COL_GREEN
    ctx.font = `700 9px ${FONT}`
    ctx.textAlign = 'center'
    const hundreds = String(Math.round(Math.abs(sm.vs) / 100)).padStart(2, '0')
    ctx.fillText(hundreds, vx + vw / 2, vsClamped >= 0 ? y + 15 : y + h - 8)
  }
}

function drawHeadingTape(
  ctx: CanvasRenderingContext2D,
  s: AircraftState,
  sm: SmoothState,
) {
  const x = 86
  const y = 324
  const w = 180
  const h = 30
  const cx = x + w / 2

  ctx.fillStyle = COL_TAPE
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = COL_WHITE
  ctx.lineWidth = 1.2
  ctx.strokeRect(x, y, w, h)

  if (!s.adirs.hdgValid) {
    ctx.fillStyle = COL_RED
    ctx.font = `700 13px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillText('HDG', cx, y + 19)
    return
  }

  const pxPerDeg = 3.2
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  ctx.strokeStyle = COL_WHITE
  ctx.fillStyle = COL_WHITE
  ctx.font = `700 10px ${FONT}`
  ctx.textAlign = 'center'

  const baseDeg = Math.floor(sm.hdg / 5) * 5
  for (let d = baseDeg - 35; d <= baseDeg + 35; d += 5) {
    const norm = ((d % 360) + 360) % 360
    let diff = ((norm - sm.hdg + 540) % 360) - 180
    if (diff === -180) diff = 180
    const tx = cx + diff * pxPerDeg
    ctx.beginPath()
    ctx.moveTo(tx, y)
    ctx.lineTo(tx, y + (norm % 10 === 0 ? 8 : 5))
    ctx.stroke()
    if (norm % 10 === 0) {
      const lbl =
        norm === 0
          ? 'N'
          : norm === 90
            ? 'E'
            : norm === 180
              ? 'S'
              : norm === 270
                ? 'W'
                : String(norm / 10).padStart(2, '0')
      ctx.fillText(lbl, tx, y + 22)
    }
  }

  // Selected HDG cyan bug
  if (!s.fcu.hdgManaged) {
    let diff = ((s.fcu.hdg - sm.hdg + 540) % 360) - 180
    if (diff === -180) diff = 180
    const bx = Math.max(x + 5, Math.min(x + w - 5, cx + diff * pxPerDeg))
    ctx.strokeStyle = COL_CYAN
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(bx, y + 1)
    ctx.lineTo(bx - 5, y + 9)
    ctx.lineTo(bx + 5, y + 9)
    ctx.closePath()
    ctx.stroke()
  }

  ctx.restore()

  // Fixed yellow lubber triangle at top center
  ctx.fillStyle = COL_YELLOW
  ctx.beginPath()
  ctx.moveTo(cx, y)
  ctx.lineTo(cx - 5, y - 7)
  ctx.lineTo(cx + 5, y - 7)
  ctx.closePath()
  ctx.fill()
}

export function PFDCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || navigator.userAgent.includes('jsdom')) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const sm: SmoothState = {
      ias: 0,
      alt: 0,
      vs: 0,
      pitch: 0,
      roll: 0,
      hdg: 41,
      initialized: false,
    }

    let rafId = 0
    const renderLoop = () => {
      const s = simStore.getState()
      if (!sm.initialized) {
        sm.ias = s.flight.ias
        sm.alt = s.flight.alt
        sm.vs = s.flight.vs
        sm.pitch = s.flight.pitch
        sm.roll = s.flight.roll
        sm.hdg = s.flight.hdg
        sm.initialized = true
      } else {
        const k = 0.25
        sm.ias += (s.flight.ias - sm.ias) * k
        sm.alt += (s.flight.alt - sm.alt) * k
        sm.vs += (s.flight.vs - sm.vs) * k
        sm.pitch += (s.flight.pitch - sm.pitch) * k
        sm.roll += (s.flight.roll - sm.roll) * k
        sm.hdg = lerpAngle(sm.hdg, s.flight.hdg, k)
      }
      drawPfdFrame(ctx, s, sm)
      rafId = window.requestAnimationFrame(renderLoop)
    }

    rafId = window.requestAnimationFrame(renderLoop)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  return (
    <div className="du-bezel" data-testid="pfd-bezel">
      <div className="du-label-tag">PFD</div>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="du-canvas"
        data-testid="pfd-canvas"
      />
    </div>
  )
}
