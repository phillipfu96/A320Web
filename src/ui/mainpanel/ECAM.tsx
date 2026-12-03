import type { SdPage, SingleEngineState, ThrustDetent } from '../../sim/types'
import { useSimStore } from '../useSimStore'
import { SdSynopticSvg } from './SdSynoptics'

const G = '#00ff41'
const C = '#00e5ff'
const A = '#ffaa00'
const R = '#ff2a2a'
const W = '#f0f4f8'

const ECP_PAGES: { page: SdPage; label: string }[] = [
  { page: 'ENG', label: 'ENG' },
  { page: 'BLEED', label: 'BLEED' },
  { page: 'ELEC', label: 'ELEC' },
  { page: 'HYD', label: 'HYD' },
  { page: 'FUEL', label: 'FUEL' },
  { page: 'APU', label: 'APU' },
  { page: 'STS', label: 'STS' },
]

function detentTargetN1(detent: ThrustDetent): number {
  switch (detent) {
    case 'REV':
      return 45
    case 'IDLE':
      return 19.5
    case 'CL':
      return 84
    case 'FLX':
      return 91
    case 'TOGA':
      return 97.5
  }
}

function polarToCartesian(cx: number, cy: number, r: number, degFromTop: number) {
  const rad = ((degFromTop - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, r, endDeg)
  const end = polarToCartesian(cx, cy, r, startDeg)
  const largeArc = endDeg - startDeg <= 180 ? '0' : '1'
  return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
}

function N1ArcGauge({
  cx,
  cy,
  eng,
}: {
  cx: number
  cy: number
  eng: SingleEngineState
}) {
  const r = 34
  const startDeg = -125
  const endDeg = 95
  const redStart = startDeg + (98 / 105) * (endDeg - startDeg)

  const valFrac = Math.max(0, Math.min(1, eng.n1 / 105))
  const needleDeg = startDeg + valFrac * (endDeg - startDeg)
  const tip = polarToCartesian(cx, cy, r - 2, needleDeg)

  const tgtN1 = detentTargetN1(eng.thrustLever)
  const tgtDeg = startDeg + Math.min(1, tgtN1 / 105) * (endDeg - startDeg)
  const tgtPt = polarToCartesian(cx, cy, r + 3, tgtDeg)

  const active = eng.n2 > 5 || eng.master

  return (
    <g>
      <path d={describeArc(cx, cy, r, startDeg, redStart)} fill="none" stroke={W} strokeWidth="1.6" />
      <path d={describeArc(cx, cy, r, redStart, endDeg)} fill="none" stroke={R} strokeWidth="2.4" />

      {/* Commanded donut */}
      <circle cx={tgtPt.x} cy={tgtPt.y} r="3" fill="none" stroke={C} strokeWidth="1.3" />

      {/* Needle */}
      <line
        x1={cx}
        y1={cy}
        x2={tip.x}
        y2={tip.y}
        stroke={eng.n1 > 100 ? R : active ? G : '#415060'}
        strokeWidth="2.2"
      />

      {/* Digital readout box */}
      <rect x={cx + 2} y={cy + 3} width="42" height="17" fill="#080c12" stroke="#3c4854" />
      <text
        x={cx + 40}
        y={cy + 15}
        textAnchor="end"
        fill={active ? G : A}
        fontSize="11.5"
        fontWeight="700"
      >
        {active ? eng.n1.toFixed(1) : 'XX'}
      </text>

      {eng.reverser && (
        <g>
          <rect x={cx - 18} y={cy - 18} width="34" height="13" fill="#0b1016" stroke={G} />
          <text x={cx - 1} y={cy - 8} textAnchor="middle" fill={G} fontSize="9.5" fontWeight="700">
            REV
          </text>
        </g>
      )}
    </g>
  )
}

function EgtArcGauge({ cx, cy, eng }: { cx: number; cy: number; eng: SingleEngineState }) {
  const r = 26
  const startDeg = -115
  const endDeg = 85
  const redStart = startDeg + (635 / 750) * (endDeg - startDeg)
  const frac = Math.max(0, Math.min(1, eng.egt / 750))
  const needleDeg = startDeg + frac * (endDeg - startDeg)
  const tip = polarToCartesian(cx, cy, r - 2, needleDeg)
  const active = eng.n2 > 5 || eng.master

  return (
    <g>
      <path d={describeArc(cx, cy, r, startDeg, redStart)} fill="none" stroke={W} strokeWidth="1.5" />
      <path d={describeArc(cx, cy, r, redStart, endDeg)} fill="none" stroke={R} strokeWidth="2.2" />
      <line
        x1={cx}
        y1={cy}
        x2={tip.x}
        y2={tip.y}
        stroke={eng.egt > 635 ? R : eng.egt > 590 ? A : G}
        strokeWidth="2"
      />
      <rect x={cx - 20} y={cy + 4} width="40" height="15" fill="#080c12" stroke="#3c4854" />
      <text x={cx + 16} y={cy + 15} textAnchor="end" fill={active ? G : A} fontSize="11" fontWeight="700">
        {Math.round(eng.egt)}
      </text>
    </g>
  )
}

const FLAP_LABELS: Record<number, string> = {
  0: '0',
  1: '1+F',
  2: '2',
  3: '3',
  4: 'FULL',
}

export function ECAM({ wide = false }: { wide?: boolean }) {
  const state = useSimStore((s) => s)
  const pressEcpPage = useSimStore((s) => s.pressEcpPage)
  const pressEcpClr = useSimStore((s) => s.pressEcpClr)

  const duPowered = state.elec.duPowered
  const e1 = state.engines.eng1
  const e2 = state.engines.eng2
  const { alerts, memos, activeSdPage, manualSdPage } = state.ecam
  const flaps = state.flight.flaps

  const simMinutes = Math.floor(state.simTime / 60)
  const utcH = String((12 + Math.floor(simMinutes / 60)) % 24).padStart(2, '0')
  const utcM = String(simMinutes % 60).padStart(2, '0')
  const gwKg = 55000 + Math.round(state.fuel.totalFob)

  // Left-side lines in E/WD bottom zone (max 7 lines)
  const leftLines: { text: string; color: string; underline?: boolean }[] = []
  for (const al of alerts) {
    leftLines.push({
      text: al.title,
      color: al.severity === 'RED' ? R : A,
      underline: true,
    })
    for (const act of al.actions) {
      leftLines.push({ text: ` ${act}`, color: C })
    }
  }
  const primaryMemos = alerts.length === 0 ? memos : []
  const secondaryMemos = alerts.length > 0 ? memos : []

  return (
    <div className={wide ? 'ecam-wide-layout' : 'ecam-column'} data-testid="ecam-stack">
      {/* UPPER DU: E/WD */}
      <div className="du-bezel ecam-du" data-testid="ewd-display">
        <div className="du-label-tag">E/WD</div>
        {!duPowered ? (
          <div className="ecam-crt-off" data-testid="ewd-dark" />
        ) : (
          <div className="ewd-crt">
            {/* Upper engine & flap synoptic SVG */}
            <svg width="430" height="162" viewBox="0 0 430 162" style={{ display: 'block' }}>
              {/* N1 Row */}
              <N1ArcGauge cx={64} cy={44} eng={e1} />
              <text x="152" y="38" textAnchor="middle" fill={W} fontSize="10.5" fontWeight="700">
                N1
              </text>
              <text x="152" y="50" textAnchor="middle" fill={C} fontSize="9.5">
                %
              </text>
              <N1ArcGauge cx={232} cy={44} eng={e2} />

              {/* EGT Row */}
              <EgtArcGauge cx={64} cy={104} eng={e1} />
              <text x="152" y="100" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">
                EGT
              </text>
              <text x="152" y="112" textAnchor="middle" fill={C} fontSize="9.5">
                °C
              </text>
              <EgtArcGauge cx={232} cy={104} eng={e2} />

              {/* N2 + FF digital rows */}
              {e1.starting && (
                <rect x="38" y="125" width="46" height="14" fill="#252f3a" stroke={W} strokeWidth="0.8" />
              )}
              <text x="80" y="136" textAnchor="end" fill={G} fontSize="11" fontWeight="700">
                {e1.n2.toFixed(1)}
              </text>
              <text x="152" y="136" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">
                N2 <tspan fill={C} fontSize="9">%</tspan>
              </text>
              {e2.starting && (
                <rect x="206" y="125" width="46" height="14" fill="#252f3a" stroke={W} strokeWidth="0.8" />
              )}
              <text x="248" y="136" textAnchor="end" fill={G} fontSize="11" fontWeight="700">
                {e2.n2.toFixed(1)}
              </text>

              <text x="80" y="153" textAnchor="end" fill={G} fontSize="11" fontWeight="700">
                {e1.ff}
              </text>
              <text x="152" y="153" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">
                FF <tspan fill={C} fontSize="9">KG/H</tspan>
              </text>
              <text x="248" y="153" textAnchor="end" fill={G} fontSize="11" fontWeight="700">
                {e2.ff}
              </text>

              {/* Right-side FOB & Slat/Flap box */}
              <line x1="296" y1="8" x2="296" y2="156" stroke="#475464" strokeWidth="1.2" />

              <text x="306" y="24" fill={W} fontSize="10.5" fontWeight="700">
                FOB:
              </text>
              <text x="394" y="24" textAnchor="end" fill={G} fontSize="12" fontWeight="700">
                {Math.round(state.fuel.totalFob)}
              </text>
              <text x="400" y="24" fill={C} fontSize="9.5">
                KG
              </text>

              {/* Flap/Slat synoptic */}
              <text x="330" y="54" fill={W} fontSize="9.5" fontWeight="700">
                S
              </text>
              <text x="394" y="54" fill={W} fontSize="9.5" fontWeight="700">
                F
              </text>

              {/* Center wing box */}
              <rect x="352" y="66" width="22" height="8" fill="none" stroke={W} strokeWidth="1.3" />
              {/* Slat left line */}
              <line
                x1="352"
                y1="70"
                x2={352 - (flaps > 0 ? 22 : 10)}
                y2={70 + flaps * 4}
                stroke={flaps > 0 ? G : W}
                strokeWidth="2.4"
              />
              {/* Flap right line */}
              <line
                x1="374"
                y1="70"
                x2={374 + (flaps > 0 ? 28 : 10)}
                y2={70 + flaps * 5}
                stroke={flaps > 0 ? G : W}
                strokeWidth="2.4"
              />
              <text x="363" y="108" textAnchor="middle" fill={flaps > 0 ? G : W} fontSize="12" fontWeight="700">
                {FLAP_LABELS[flaps] ?? '0'}
              </text>

              {/* Speedbrake indicator if extended */}
              {state.flight.speedbrake > 0 && (
                <text x="363" y="134" textAnchor="middle" fill={G} fontSize="10" fontWeight="700">
                  SPD BRK
                </text>
              )}

              {/* Horizontal divider above ECAM memo/warning area */}
              <line x1="6" y1="160" x2="424" y2="160" stroke="#708090" strokeWidth="1.5" />
            </svg>

            {/* Bottom E/WD ECAM Warning / Memo Matrix */}
            <div className="ewd-msg-grid" data-testid="ewd-messages">
              <div className="ewd-msg-left">
                {leftLines.slice(0, 6).map((ln, idx) => (
                  <div
                    key={`${ln.text}-${idx}`}
                    style={{
                      color: ln.color,
                      textDecoration: ln.underline ? 'underline' : 'none',
                    }}
                  >
                    {ln.text}
                  </div>
                ))}
                {primaryMemos.slice(0, 6).map((m) => (
                  <div key={m} style={{ color: G }}>
                    {m}
                  </div>
                ))}
              </div>
              <div className="ewd-msg-right">
                {secondaryMemos.slice(0, 6).map((m) => (
                  <div key={m} style={{ color: G }}>
                    {m}
                  </div>
                ))}
                {state.ecam.inopSystems.slice(0, 3).map((sys) => (
                  <div key={sys} style={{ color: A }}>
                    {sys}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* LOWER DU: System Display (SD) */}
      <div className="du-bezel ecam-du" data-testid="sd-display" data-page={activeSdPage}>
        <div className="du-label-tag">SD — {activeSdPage}</div>
        {!duPowered ? (
          <div className="ecam-crt-off" data-testid="sd-dark" />
        ) : (
          <div className="sd-crt">
            <SdSynopticSvg state={state} />
            <div className="sd-footer">
              <span>
                TAT <b style={{ color: G }}>+15</b> <small style={{ color: C }}>°C</small>
              </span>
              <span>
                SAT <b style={{ color: G }}>+14</b> <small style={{ color: C }}>°C</small>
              </span>
              <span style={{ color: G }}>
                {utcH}H{utcM}
              </span>
              <span>
                GW <b style={{ color: G }}>{gwKg}</b> <small style={{ color: C }}>KG</small>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ECP: ECAM Control Panel */}
      <div className="ecp-panel" data-testid="ecp-panel">
        <div className="ecp-title">ECAM CONTROL PANEL</div>
        <div className="ecp-row">
          {ECP_PAGES.map((p) => {
            const lit = duPowered && manualSdPage === p.page
            return (
              <button
                key={p.page}
                type="button"
                className="ecp-btn"
                onClick={() => pressEcpPage(p.page)}
                data-testid={`ecp-${p.page}`}
                data-active={lit ? 'true' : 'false'}
              >
                <span
                  className="ecp-led"
                  style={{ backgroundColor: lit ? G : '#19212a' }}
                />
                <span>{p.label}</span>
              </button>
            )
          })}
          <button
            type="button"
            className="ecp-btn ecp-clr-btn"
            onClick={pressEcpClr}
            data-testid="ecp-CLR"
          >
            <span
              className="ecp-led"
              style={{
                backgroundColor:
                  duPowered && (alerts.length > 0 || manualSdPage === 'STS') ? G : '#19212a',
              }}
            />
            <span>CLR</span>
          </button>
        </div>
      </div>
    </div>
  )
}
