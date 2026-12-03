import type {
  EngMode,
  FlapSetting,
  SpeedbrakeSetting,
  ThrustDetent,
} from '../../sim/types'
import { Annunciator } from '../components/Annunciator'
import { RotarySelector } from '../components/RotarySelector'
import { useSimStore } from '../useSimStore'

const DETENTS_TOP_TO_BOTTOM: { id: ThrustDetent; label: string; y: number }[] = [
  { id: 'TOGA', label: 'TOGA', y: 24 },
  { id: 'FLX', label: 'FLX / MCT', y: 62 },
  { id: 'CL', label: 'CL', y: 100 },
  { id: 'IDLE', label: '0 (IDLE)', y: 148 },
  { id: 'REV', label: 'REV FULL', y: 192 },
]

const ENG_MODE_OPTIONS: { value: EngMode; label: string }[] = [
  { value: 'CRANK', label: 'CRANK' },
  { value: 'NORM', label: 'NORM' },
  { value: 'IGN/START', label: 'IGN/START' },
]

const FLAP_POSITIONS: { value: FlapSetting; label: string }[] = [
  { value: 0, label: '0' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: 'FULL' },
]

const SB_POSITIONS: { value: SpeedbrakeSetting; label: string }[] = [
  { value: 0, label: 'RET' },
  { value: 0.25, label: '1/4' },
  { value: 0.5, label: '1/2' },
  { value: 1, label: 'FULL' },
]

function EngineMasterSwitch({
  engNum,
  masterOn,
  fireLit,
  faultLit,
  powered,
  onToggle,
}: {
  engNum: 1 | 2
  masterOn: boolean
  fireLit: boolean
  faultLit: boolean
  powered: boolean
  onToggle: () => void
}) {
  return (
    <div className="eng-master-unit">
      <span className="ovh-ctl-label">ENG {engNum}</span>
      <button
        type="button"
        className={`eng-master-lever ${masterOn ? 'on' : 'off'}`}
        onClick={onToggle}
        data-testid={`eng${engNum}-master`}
        aria-pressed={masterOn}
      >
        <svg width="52" height="64" viewBox="0 0 52 64" aria-hidden="true">
          <rect x="4" y="4" width="44" height="56" fill="#12171d" stroke="#2d3844" strokeWidth="1.5" />
          <text x="26" y="15" textAnchor="middle" fill={masterOn ? '#00ff41' : '#6e7d8c'} fontSize="8.5" fontWeight="700">
            ON
          </text>
          <text x="26" y="55" textAnchor="middle" fill={!masterOn ? '#ffaa00' : '#6e7d8c'} fontSize="8.5" fontWeight="700">
            OFF
          </text>
          {/* Heavy black cylindrical Airbus master lever cap */}
          <g transform={`translate(0, ${masterOn ? -10 : 10})`}>
            <rect x="11" y="21" width="30" height="22" fill="#252e38" stroke="#c8d4e0" strokeWidth="1.4" />
            <line x1="15" y1="32" x2="37" y2="32" stroke="#f0f4f8" strokeWidth="2" />
          </g>
        </svg>
      </button>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Annunciator text="FIRE" color="RED" lit={powered && fireLit} width={52} testId={`eng${engNum}-master-fire`} />
        <Annunciator text="FAULT" color="AMBER" lit={powered && faultLit} width={52} testId={`eng${engNum}-master-fault`} />
      </div>
    </div>
  )
}

export function ThrustQuadrant() {
  const engines = useSimStore((s) => s.engines)
  const flight = useSimStore((s) => s.flight)
  const eng1Fire = useSimStore((s) => s.failures.eng1Fire || s.fire.eng1FirePb)
  const eng2Fire = useSimStore((s) => s.fire.eng2FirePb)
  const powered = useSimStore((s) => s.elec.dcBat || s.elec.dcEss || s.elec.duPowered)

  const setThrustDetent = useSimStore((s) => s.setThrustDetent)
  const setEngMode = useSimStore((s) => s.setEngMode)
  const toggleSwitch = useSimStore((s) => s.toggleSwitch)
  const setFlaps = useSimStore((s) => s.setFlaps)
  const setSpeedbrake = useSimStore((s) => s.setSpeedbrake)

  const yForDetent = (d: ThrustDetent) =>
    DETENTS_TOP_TO_BOTTOM.find((item) => item.id === d)?.y ?? 148

  const e1Y = yForDetent(engines.eng1.thrustLever)
  const e2Y = yForDetent(engines.eng2.thrustLever)

  return (
    <div className="pedestal-quadrant" data-testid="thrust-quadrant">
      {/* Upper Section: Twin Thrust Levers + Pitch Trim Wheels */}
      <section className="a320-subpanel tq-throttles-box">
        <div className="a320-panel-title">THRUST LEVERS — A/THR DETENTS</div>

        <div className="tq-throttle-body">
          {/* Left Engine 1 individual detent buttons */}
          <div className="tq-detent-col">
            <span className="tq-col-hdr">ENG 1</span>
            {DETENTS_TOP_TO_BOTTOM.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`tq-detent-btn ${engines.eng1.thrustLever === d.id ? 'active' : ''}`}
                onClick={() => setThrustDetent(1, d.id)}
                data-testid={`thr1-${d.id}`}
              >
                {d.id}
              </button>
            ))}
          </div>

          {/* Center SVG Twin Throttle Gate + Synced Detent Selector */}
          <div className="tq-svg-gate">
            <svg width="236" height="218" viewBox="0 0 236 218">
              {/* Pitch trim wheel ticks on left/right edges */}
              <rect x="4" y="8" width="14" height="202" fill="#151b22" stroke="#2c3642" />
              <rect x="218" y="8" width="14" height="202" fill="#151b22" stroke="#2c3642" />
              {[24, 52, 80, 108, 136, 164, 192].map((ty) => (
                <g key={ty}>
                  <line x1="6" y1={ty} x2="16" y2={ty} stroke="#dce4ec" strokeWidth="2" />
                  <line x1="220" y1={ty} x2="230" y2={ty} stroke="#dce4ec" strokeWidth="2" />
                </g>
              ))}

              {/* Throttle gate plate */}
              <rect x="24" y="6" width="188" height="206" fill="#212932" stroke="#11151a" strokeWidth="2" />

              {/* Detent horizontal gate notches & labels */}
              {DETENTS_TOP_TO_BOTTOM.map((d) => (
                <g key={d.id}>
                  <line
                    x1="34"
                    y1={d.y}
                    x2="202"
                    y2={d.y}
                    stroke={d.id === 'REV' ? '#ffaa00' : d.id === 'CL' ? '#00e5ff' : '#8595a6'}
                    strokeWidth={d.id === 'IDLE' ? '2' : '1.2'}
                    strokeDasharray={d.id === 'REV' ? '4 3' : undefined}
                  />
                  <text
                    x="118"
                    y={d.y - 4}
                    textAnchor="middle"
                    fill={d.id === 'REV' ? '#ffaa00' : '#dce4ec'}
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    {d.label}
                  </text>
                </g>
              ))}

              {/* Lever Slots */}
              <rect x="64" y="18" width="12" height="182" fill="#0b0f14" stroke="#384450" />
              <rect x="160" y="18" width="12" height="182" fill="#0b0f14" stroke="#384450" />

              {/* ENG 1 Handle */}
              <g transform={`translate(0, ${e1Y})`}>
                <rect x="44" y="-11" width="48" height="22" fill="#323e4b" stroke="#dce4ec" strokeWidth="1.5" />
                <circle cx="44" cy="0" r="6" fill="#a81c1c" stroke="#11151a" />
                <text x="68" y="4" textAnchor="middle" fill="#f0f4f8" fontSize="9.5" fontWeight="700">
                  1
                </text>
              </g>

              {/* ENG 2 Handle */}
              <g transform={`translate(0, ${e2Y})`}>
                <rect x="144" y="-11" width="48" height="22" fill="#323e4b" stroke="#dce4ec" strokeWidth="1.5" />
                <circle cx="192" cy="0" r="6" fill="#a81c1c" stroke="#11151a" />
                <text x="168" y="4" textAnchor="middle" fill="#f0f4f8" fontSize="9.5" fontWeight="700">
                  2
                </text>
              </g>
            </svg>

            {/* Synced BOTH Engines quick-detent bar */}
            <div className="tq-both-strip" role="group" aria-label="Both Thrust Levers">
              <span className="tq-both-lbl">BOTH:</span>
              {(['REV', 'IDLE', 'CL', 'FLX', 'TOGA'] as const).map((det) => {
                const bothMatch =
                  engines.eng1.thrustLever === det && engines.eng2.thrustLever === det
                return (
                  <button
                    key={det}
                    type="button"
                    className={`tq-both-btn ${bothMatch ? 'active' : ''}`}
                    onClick={() => setThrustDetent('BOTH', det)}
                    data-testid={`thr-both-${det}`}
                  >
                    {det}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right Engine 2 individual detent buttons */}
          <div className="tq-detent-col">
            <span className="tq-col-hdr">ENG 2</span>
            {DETENTS_TOP_TO_BOTTOM.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`tq-detent-btn ${engines.eng2.thrustLever === d.id ? 'active' : ''}`}
                onClick={() => setThrustDetent(2, d.id)}
                data-testid={`thr2-${d.id}`}
              >
                {d.id}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Middle Section: ENG MASTER 1/2 + ENG MODE Selector */}
      <section className="a320-subpanel a320-subpanel-dark tq-engstart-box">
        <div className="a320-panel-title">ENG START / MASTER</div>
        <div className="tq-engstart-row">
          <EngineMasterSwitch
            engNum={1}
            masterOn={engines.eng1.master}
            fireLit={eng1Fire}
            faultLit={engines.eng1.starting && !engines.eng1.ignition && engines.eng1.n2 < 10}
            powered={powered}
            onToggle={() => toggleSwitch('engines.eng1.master')}
          />

          <RotarySelector
            label="ENG MODE"
            options={ENG_MODE_OPTIONS}
            value={engines.engMode}
            onChange={setEngMode}
            size={74}
            testId="eng-mode-sel"
          />

          <EngineMasterSwitch
            engNum={2}
            masterOn={engines.eng2.master}
            fireLit={eng2Fire}
            faultLit={engines.eng2.starting && !engines.eng2.ignition && engines.eng2.n2 < 10}
            powered={powered}
            onToggle={() => toggleSwitch('engines.eng2.master')}
          />
        </div>
      </section>

      {/* Lower Section: SPEEDBRAKE, FLAPS & PARKING BRAKE */}
      <div className="tq-bottom-grid">
        <section className="a320-subpanel tq-lever-card">
          <div className="a320-panel-title">GND SPOILERS / SPD BRK</div>
          <div className="tq-vert-btns">
            {SB_POSITIONS.map((sb) => (
              <button
                key={sb.label}
                type="button"
                className={`tq-pos-btn ${flight.speedbrake === sb.value ? 'active' : ''}`}
                onClick={() => setSpeedbrake(sb.value)}
                data-testid={`spdbrk-${sb.label}`}
              >
                {sb.label}
              </button>
            ))}
          </div>
        </section>

        <section className="a320-subpanel tq-lever-card">
          <div className="a320-panel-title">FLAPS</div>
          <div className="tq-vert-btns">
            {FLAP_POSITIONS.map((fl) => (
              <button
                key={fl.value}
                type="button"
                className={`tq-pos-btn ${flight.flaps === fl.value ? 'active' : ''}`}
                onClick={() => setFlaps(fl.value)}
                data-testid={`flaps-${fl.label}`}
              >
                {fl.label}
              </button>
            ))}
          </div>
        </section>

        <section className="a320-subpanel a320-subpanel-dark tq-lever-card">
          <div className="a320-panel-title">PARK BRK</div>
          <div className="park-brk-wrap">
            <button
              type="button"
              className={`park-brk-handle ${flight.parkBrk ? 'on' : 'off'}`}
              onClick={() => toggleSwitch('flight.parkBrk')}
              data-testid="park-brk-toggle"
              aria-pressed={flight.parkBrk}
            >
              <svg width="86" height="86" viewBox="0 0 86 86" aria-hidden="true">
                <circle cx="43" cy="43" r="34" fill="#181f27" stroke="#2f3a46" strokeWidth="2" />
                <text x="43" y="16" textAnchor="middle" fill="#dce4ec" fontSize="8.5" fontWeight="700">
                  OFF
                </text>
                <text x="74" y="46" textAnchor="middle" fill="#00ff41" fontSize="8.5" fontWeight="700">
                  ON
                </text>
                {/* T-handle rotates 90 deg when ON */}
                <g transform={`rotate(${flight.parkBrk ? 90 : 0} 43 43)`}>
                  <rect x="38" y="20" width="10" height="46" fill="#cfd8e2" stroke="#11151a" strokeWidth="1.5" />
                  <rect x="24" y="16" width="38" height="12" fill="#e6eef5" stroke="#11151a" strokeWidth="1.5" />
                </g>
              </svg>
            </button>
            <span
              className="park-brk-status"
              style={{ color: flight.parkBrk ? '#00ff41' : '#ffaa00' }}
            >
              {flight.parkBrk ? 'PARK BRK SET' : 'RELEASED'}
            </span>
          </div>
        </section>
      </div>
    </div>
  )
}
