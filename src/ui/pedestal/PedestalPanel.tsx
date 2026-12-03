import { FitBox } from '../components/FitBox'
import { MCDU } from './MCDU'
import { ThrustQuadrant } from './ThrustQuadrant'

export const PEDESTAL_WIDTH = 1280
export const PEDESTAL_HEIGHT = 780

function VhfRmpAuxPanel() {
  return (
    <section className="a320-subpanel a320-subpanel-dark rmp-panel">
      <div className="a320-panel-title">RMP 1 — VHF / ATC</div>
      <div className="rmp-windows">
        <div className="rmp-freq-box">
          <small>ACTIVE</small>
          <span>118.550</span>
        </div>
        <div className="rmp-xfer">↔</div>
        <div className="rmp-freq-box">
          <small>STBY / CRS</small>
          <span>121.700</span>
        </div>
      </div>
      <div className="rmp-xpdr-row">
        <span>ATC SQUAWK:</span>
        <b>2000 — TA/RA</b>
      </div>
    </section>
  )
}

export function PedestalPanelContent() {
  return (
    <div className="pedestal-root" data-testid="pedestal-panel">
      <div className="pedestal-left-col">
        <MCDU />
        <VhfRmpAuxPanel />
      </div>

      <ThrustQuadrant />
    </div>
  )
}

export function PedestalPanel() {
  return (
    <FitBox width={PEDESTAL_WIDTH} height={PEDESTAL_HEIGHT}>
      <PedestalPanelContent />
    </FitBox>
  )
}
