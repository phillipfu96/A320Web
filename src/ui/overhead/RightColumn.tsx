import { KorryButton } from '../components/KorryButton'
import { ON_OFF, onOff } from '../components/switchOptions'
import { ToggleSwitch } from '../components/ToggleSwitch'
import { useSimStore } from '../useSimStore'
import { FlowRow, SubPanel } from './SubPanel'

function SignsPanel() {
  const signs = useSimStore((s) => s.overhead.signs)
  const toggle = useSimStore((s) => s.toggleSwitch)
  const setEmer = useSimStore((s) => s.setEmerExitLightMode)

  return (
    <SubPanel title="SIGNS" testId="ovh-signs">
      <FlowRow line={false}>
        <ToggleSwitch
          label="SEAT BELTS"
          options={ON_OFF}
          value={onOff(signs.seatBelts)}
          onChange={(v) => toggle('overhead.signs.seatBelts', v === 'ON')}
        />
        <ToggleSwitch
          label="NO SMOKING"
          options={ON_OFF}
          value={onOff(signs.noSmoking)}
          onChange={(v) => toggle('overhead.signs.noSmoking', v === 'ON')}
        />
        <ToggleSwitch
          label="EMER EXIT LT"
          options={[
            { value: 'ON', label: 'ON' },
            { value: 'ARM', label: 'ARM' },
            { value: 'OFF', label: 'OFF' },
          ]}
          value={signs.emerExitLt}
          onChange={setEmer}
        />
      </FlowRow>
    </SubPanel>
  )
}

function AntiIcePanel() {
  const ai = useSimStore((s) => s.overhead.antiIce)
  const powered = useSimStore((s) => s.elec.dcBat || s.elec.dcEss)
  const toggle = useSimStore((s) => s.toggleSwitch)

  return (
    <SubPanel title="ANTI ICE" testId="ovh-antiice">
      <FlowRow line={false}>
        <KorryButton
          label="WING"
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={ai.wing}
          powered={powered}
          onClick={() => toggle('overhead.antiIce.wing')}
        />
        <KorryButton
          label="ENG 1"
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={ai.eng1}
          powered={powered}
          onClick={() => toggle('overhead.antiIce.eng1')}
        />
        <KorryButton
          label="ENG 2"
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={ai.eng2}
          powered={powered}
          onClick={() => toggle('overhead.antiIce.eng2')}
        />
      </FlowRow>
      <FlowRow line={false}>
        <KorryButton
          label="PROBE/WINDOW HEAT"
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={ai.probeHeat}
          powered={powered}
          onClick={() => toggle('overhead.antiIce.probeHeat')}
        />
      </FlowRow>
    </SubPanel>
  )
}

export function RightColumn() {
  return (
    <div className="ovh-col">
      <SignsPanel />
      <AntiIcePanel />
    </div>
  )
}
