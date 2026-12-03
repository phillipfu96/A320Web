import { FitBox } from './components/FitBox'
import { MainPanelContent } from './mainpanel/MainPanel'
import { OverheadPanelContent } from './overhead/OverheadPanel'
import { PedestalPanelContent } from './pedestal/PedestalPanel'

export const SPLIT_VIEW_WIDTH = 2572
export const SPLIT_VIEW_HEIGHT = 1596

export function SplitCockpitContent() {
  return (
    <div className="split-cockpit-deck" data-testid="split-cockpit-view">
      <div className="split-upper-row">
        <OverheadPanelContent />
        <div className="split-pedestal-slot">
          <PedestalPanelContent />
        </div>
      </div>
      <MainPanelContent wide />
    </div>
  )
}

export function SplitCockpitView() {
  return (
    <FitBox width={SPLIT_VIEW_WIDTH} height={SPLIT_VIEW_HEIGHT}>
      <SplitCockpitContent />
    </FitBox>
  )
}
