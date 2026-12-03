import { FitBox } from '../components/FitBox'
import { useSimStore } from '../useSimStore'
import { ECAM } from './ECAM'
import { FCU } from './FCU'
import { NDCanvas } from './NDCanvas'
import { PFDCanvas } from './PFDCanvas'

export const MAIN_PANEL_WIDTH = 1280
export const MAIN_PANEL_HEIGHT = 780

export function CaptainLowerStrip({ compact = false }: { compact?: boolean }) {
  const onGround = useSimStore((s) => s.flight.onGround)
  const alt = useSimStore((s) => s.flight.alt)
  const parkBrk = useSimStore((s) => s.flight.parkBrk)
  const powered = useSimStore((s) => s.elec.dcEss || s.elec.duPowered)
  const ias = useSimStore((s) => s.flight.ias)
  const hdg = useSimStore((s) => s.flight.hdg)

  const gearDown = onGround || alt < 1200

  return (
    <div className={`capt-lower-strip ${compact ? 'capt-lower-compact' : ''}`}>
      {/* Landing Gear 3-green indicator + Brake Pressure */}
      <div className="a320-subpanel capt-aux-box">
        <div className="a320-panel-title">LDG GEAR / BRK</div>
        <div className="gear-tri-row">
          {['L', 'N', 'R'].map((pos) => (
            <div key={pos} className="gear-lamp">
              <span style={{ color: powered && gearDown ? '#00ff41' : '#1e2832' }}>▼</span>
              <small>{pos}</small>
            </div>
          ))}
        </div>
        <div className="capt-brk-readout">
          <span>PARK BRK:</span>
          <b style={{ color: powered ? (parkBrk ? '#00ff41' : '#ffaa00') : '#232a32' }}>
            {parkBrk ? 'ON' : 'REL'}
          </b>
        </div>
      </div>

      {/* Standby ISIS Digital Readout */}
      <div className="a320-subpanel capt-aux-box">
        <div className="a320-panel-title">ISIS STBY</div>
        <div className="isis-screen" style={{ opacity: powered ? 1 : 0.08 }}>
          <div>
            <span>IAS</span>
            <b style={{ color: '#00ff41' }}>{Math.round(ias)} KT</b>
          </div>
          <div>
            <span>ALT</span>
            <b style={{ color: '#00ff41' }}>{Math.round(alt)} FT</b>
          </div>
          <div>
            <span>HDG</span>
            <b style={{ color: '#00e5ff' }}>{String(Math.round(hdg) % 360).padStart(3, '0')}°</b>
          </div>
        </div>
      </div>
    </div>
  )
}

export function MainPanelContent({ wide = false }: { wide?: boolean }) {
  if (wide) {
    return (
      <div className="main-panel-wide" data-testid="main-panel">
        <div className="main-wide-glareshield">
          <FCU />
          <CaptainLowerStrip compact />
        </div>

        <div className="main-wide-displays">
          <div className="split-du-scale">
            <PFDCanvas />
          </div>
          <div className="split-du-scale">
            <NDCanvas />
          </div>
          <div className="split-ecam-wrap">
            <ECAM wide />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="main-panel-root" data-testid="main-panel">
      <FCU />

      <div className="main-instrument-deck">
        <div className="capt-du-section">
          <div className="capt-du-pair">
            <PFDCanvas />
            <NDCanvas />
          </div>
          <CaptainLowerStrip />
        </div>

        <ECAM />
      </div>
    </div>
  )
}

export function MainPanel() {
  return (
    <FitBox width={MAIN_PANEL_WIDTH} height={MAIN_PANEL_HEIGHT}>
      <MainPanelContent />
    </FitBox>
  )
}
