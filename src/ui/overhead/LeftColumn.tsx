import type { IrMode } from '../../sim/types'
import { Annunciator } from '../components/Annunciator'
import { KorryButton } from '../components/KorryButton'
import { RotarySelector } from '../components/RotarySelector'
import { ON_OFF, onOff } from '../components/switchOptions'
import { ToggleSwitch } from '../components/ToggleSwitch'
import { useSimStore } from '../useSimStore'
import { FlowRow, SubPanel } from './SubPanel'

const IR_OPTIONS: { value: IrMode; label: string }[] = [
  { value: 'OFF', label: 'OFF' },
  { value: 'NAV', label: 'NAV' },
  { value: 'ATT', label: 'ATT' },
]

function AdirsPanel() {
  const adirs = useSimStore((s) => s.adirs)
  const annun = useSimStore((s) => s.elec.dcBat || s.elec.dcEss)
  const onBat = useSimStore((s) => !s.elec.ac1 && !s.elec.ac2 && s.elec.dcBat)
  const setIrMode = useSimStore((s) => s.setIrMode)

  const units = [
    { n: 1 as const, mode: adirs.ir1, aligned: adirs.aligned1 },
    { n: 2 as const, mode: adirs.ir2, aligned: adirs.aligned2 },
    { n: 3 as const, mode: adirs.ir3, aligned: adirs.aligned3 },
  ]
  const anyOn = units.some((u) => u.mode !== 'OFF')

  return (
    <SubPanel title="ADIRS" testId="ovh-adirs">
      <FlowRow line={false}>
        <Annunciator text="ON BAT" color="AMBER" lit={annun && anyOn && onBat} width={58} />
      </FlowRow>
      <FlowRow line={false}>
        {units.map((u) => (
          <div key={u.n} className="ovh-ctl">
            <Annunciator
              text="ALIGN"
              lit={annun && u.mode !== 'OFF' && !u.aligned}
              testId={`ir${u.n}-align`}
            />
            <RotarySelector
              label={`IR ${u.n}`}
              options={IR_OPTIONS}
              value={u.mode}
              onChange={(m) => setIrMode(u.n, m)}
              testId={`ir${u.n}-sel`}
            />
          </div>
        ))}
      </FlowRow>
    </SubPanel>
  )
}

function FltCtlPanel() {
  const fc = useSimStore((s) => s.overhead.fltCtl)
  const annun = useSimStore((s) => s.elec.dcBat || s.elec.dcEss)
  const toggle = useSimStore((s) => s.toggleSwitch)

  const side = (n: 1 | 2) => {
    const elac = n === 1 ? fc.elac1 : fc.elac2
    const sec = n === 1 ? fc.sec1 : fc.sec2
    const fac = n === 1 ? fc.fac1 : fc.fac2
    return (
      <FlowRow line={false}>
        <KorryButton
          label={`ELAC ${n}`}
          bottomActive={!elac}
          powered={annun}
          onClick={() => toggle(`overhead.fltCtl.elac${n}`)}
        />
        <KorryButton
          label={`SEC ${n}`}
          bottomActive={!sec}
          powered={annun}
          onClick={() => toggle(`overhead.fltCtl.sec${n}`)}
        />
        <KorryButton
          label={`FAC ${n}`}
          bottomActive={!fac}
          powered={annun}
          onClick={() => toggle(`overhead.fltCtl.fac${n}`)}
        />
      </FlowRow>
    )
  }

  return (
    <SubPanel title="FLT CTL" testId="ovh-fltctl">
      {side(1)}
      {side(2)}
    </SubPanel>
  )
}

function ExtLtPanel() {
  const lt = useSimStore((s) => s.overhead.extLt)
  const toggle = useSimStore((s) => s.toggleSwitch)
  const setStrobe = useSimStore((s) => s.setStrobeMode)
  const setNose = useSimStore((s) => s.setNoseLightMode)

  return (
    <SubPanel title="EXT LT" testId="ovh-extlt">
      <FlowRow line={false}>
        <ToggleSwitch
          label="STROBE"
          options={[
            { value: 'ON', label: 'ON' },
            { value: 'AUTO', label: 'AUTO' },
            { value: 'OFF', label: 'OFF' },
          ]}
          value={lt.strobe}
          onChange={setStrobe}
        />
        <ToggleSwitch
          label="BEACON"
          options={ON_OFF}
          value={onOff(lt.beacon)}
          onChange={(v) => toggle('overhead.extLt.beacon', v === 'ON')}
        />
        <ToggleSwitch
          label="WING"
          options={ON_OFF}
          value={onOff(lt.wing)}
          onChange={(v) => toggle('overhead.extLt.wing', v === 'ON')}
        />
        <ToggleSwitch
          label="NAV & LOGO"
          options={ON_OFF}
          value={onOff(lt.navLogo)}
          onChange={(v) => toggle('overhead.extLt.navLogo', v === 'ON')}
        />
      </FlowRow>
      <FlowRow line={false}>
        <ToggleSwitch
          label="RWY TURN OFF"
          options={ON_OFF}
          value={onOff(lt.rwyTurnoff)}
          onChange={(v) => toggle('overhead.extLt.rwyTurnoff', v === 'ON')}
        />
        <ToggleSwitch
          label="LAND L"
          options={ON_OFF}
          value={onOff(lt.landL)}
          onChange={(v) => toggle('overhead.extLt.landL', v === 'ON')}
        />
        <ToggleSwitch
          label="LAND R"
          options={ON_OFF}
          value={onOff(lt.landR)}
          onChange={(v) => toggle('overhead.extLt.landR', v === 'ON')}
        />
        <ToggleSwitch
          label="NOSE"
          options={[
            { value: 'TO', label: 'T.O' },
            { value: 'TAXI', label: 'TAXI' },
            { value: 'OFF', label: 'OFF' },
          ]}
          value={lt.nose}
          onChange={setNose}
        />
      </FlowRow>
    </SubPanel>
  )
}

export function LeftColumn() {
  return (
    <div className="ovh-col">
      <AdirsPanel />
      <FltCtlPanel />
      <ExtLtPanel />
    </div>
  )
}
