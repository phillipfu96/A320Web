import { FitBox } from '../components/FitBox'
import { CenterColumn } from './CenterColumn'
import { LeftColumn } from './LeftColumn'
import { RightColumn } from './RightColumn'

export const OVERHEAD_WIDTH = 1280
export const OVERHEAD_HEIGHT = 820

export function OverheadPanelContent() {
  return (
    <div className="ovh-panel" data-testid="overhead-panel">
      <LeftColumn />
      <CenterColumn />
      <RightColumn />
    </div>
  )
}

export function OverheadPanel() {
  return (
    <FitBox width={OVERHEAD_WIDTH} height={OVERHEAD_HEIGHT}>
      <OverheadPanelContent />
    </FitBox>
  )
}
