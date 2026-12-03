import type { XBleedMode } from '../../sim/types'
import { SegmentReadout } from '../components/Annunciator'
import { FireHandle } from '../components/FireHandle'
import { KorryButton } from '../components/KorryButton'
import { RotarySelector } from '../components/RotarySelector'
import { useSimStore } from '../useSimStore'
import { FlowRow, SubPanel } from './SubPanel'

const useAnnunPower = () => useSimStore((s) => s.elec.dcBat || s.elec.dcEss)

function FirePanel() {
  const fire = useSimStore((s) => s.fire)
  const eng1Fire = useSimStore((s) => s.failures.eng1Fire)
  const powered = useAnnunPower()
  const toggle = useSimStore((s) => s.toggleSwitch)

  return (
    <SubPanel title="ENG FIRE" dark testId="ovh-fire">
      <FlowRow line={false}>
        <FireHandle
          title="ENG 1"
          fireActive={eng1Fire}
          pulled={fire.eng1FirePb}
          powered={powered}
          onPullToggle={() => toggle('fire.eng1FirePb')}
          agent1Disch={fire.eng1Agent1Disch}
          onAgent1Click={() => fire.eng1FirePb && toggle('fire.eng1Agent1Disch', true)}
          agent2Disch={fire.eng1Agent2Disch}
          onAgent2Click={() => fire.eng1FirePb && toggle('fire.eng1Agent2Disch', true)}
          testIdPrefix="eng1-fire"
        />
        <FireHandle
          title="APU"
          fireActive={false}
          pulled={fire.apuFirePb}
          powered={powered}
          onPullToggle={() => toggle('fire.apuFirePb')}
          agent1Disch={fire.apuAgentDisch}
          onAgent1Click={() => fire.apuFirePb && toggle('fire.apuAgentDisch', true)}
          testIdPrefix="apu-fire"
        />
        <FireHandle
          title="ENG 2"
          fireActive={false}
          pulled={fire.eng2FirePb}
          powered={powered}
          onPullToggle={() => toggle('fire.eng2FirePb')}
          agent1Disch={fire.eng2Agent1Disch}
          onAgent1Click={() => fire.eng2FirePb && toggle('fire.eng2Agent1Disch', true)}
          agent2Disch={fire.eng2Agent2Disch}
          onAgent2Click={() => fire.eng2FirePb && toggle('fire.eng2Agent2Disch', true)}
          testIdPrefix="eng2-fire"
        />
      </FlowRow>
    </SubPanel>
  )
}

function HydPanel() {
  const hyd = useSimStore((s) => s.hyd)
  const n2_1 = useSimStore((s) => s.engines.eng1.n2)
  const n2_2 = useSimStore((s) => s.engines.eng2.n2)
  const acAvail = useSimStore((s) => s.elec.ac1 || s.elec.ac2)
  const powered = useAnnunPower()
  const toggle = useSimStore((s) => s.toggleSwitch)

  const eng1Fault = hyd.eng1Pump && n2_1 >= 45 && hyd.greenPsi < 1450
  const eng2Fault = hyd.eng2Pump && n2_2 >= 45 && hyd.yellowPsi < 1450

  return (
    <SubPanel title="HYD" testId="ovh-hyd">
      <FlowRow>
        <KorryButton
          label="ENG 1 PUMP"
          topActive={eng1Fault}
          bottomActive={!hyd.eng1Pump}
          powered={powered}
          onClick={() => toggle('hyd.eng1Pump')}
          testId="hyd-eng1-pump"
        />
        <KorryButton
          label="BLUE ELEC PUMP"
          topActive={hyd.elecPump && acAvail && hyd.bluePsi < 1450}
          bottomActive={!hyd.elecPump}
          powered={powered}
          onClick={() => toggle('hyd.elecPump')}
          testId="hyd-blue-pump"
        />
        <KorryButton
          label="PTU"
          bottomActive={!hyd.ptu}
          powered={powered}
          onClick={() => toggle('hyd.ptu')}
        />
        <KorryButton
          label="ENG 2 PUMP"
          topActive={eng2Fault}
          bottomActive={!hyd.eng2Pump}
          powered={powered}
          onClick={() => toggle('hyd.eng2Pump')}
        />
        <KorryButton
          label="YELLOW ELEC PUMP"
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={hyd.yelElecPump}
          powered={powered}
          onClick={() => toggle('hyd.yelElecPump')}
        />
      </FlowRow>
    </SubPanel>
  )
}

function FuelPanel() {
  const fuel = useSimStore((s) => s.fuel)
  const powered = useAnnunPower()
  const toggle = useSimStore((s) => s.toggleSwitch)

  const pump = (
    label: string,
    on: boolean,
    tankEmpty: boolean,
    path: Parameters<typeof toggle>[0],
  ) => (
    <KorryButton
      label={label}
      topActive={on && tankEmpty}
      bottomActive={!on}
      powered={powered}
      onClick={() => toggle(path)}
      testId={`fuel-${path.split('.')[1]}`}
    />
  )

  return (
    <SubPanel title="FUEL" testId="ovh-fuel">
      <FlowRow>
        {pump('L TK PUMP 1', fuel.lTk1, fuel.left <= 0, 'fuel.lTk1')}
        {pump('L TK PUMP 2', fuel.lTk2, fuel.left <= 0, 'fuel.lTk2')}
        {pump('CTR TK 1', fuel.ctrTk1, fuel.center <= 0, 'fuel.ctrTk1')}
        <KorryButton
          label="X FEED"
          topText="OPEN"
          topColor="GREEN"
          topActive={fuel.xFeed}
          bottomText="ON"
          bottomColor="WHITE"
          bottomActive={fuel.xFeed}
          powered={powered}
          onClick={() => toggle('fuel.xFeed')}
        />
        {pump('CTR TK 2', fuel.ctrTk2, fuel.center <= 0, 'fuel.ctrTk2')}
        {pump('R TK PUMP 1', fuel.rTk1, fuel.right <= 0, 'fuel.rTk1')}
        {pump('R TK PUMP 2', fuel.rTk2, fuel.right <= 0, 'fuel.rTk2')}
      </FlowRow>
    </SubPanel>
  )
}

function ElecPanel() {
  const elec = useSimStore((s) => s.elec)
  const eng1Stab = useSimStore((s) => s.engines.eng1.stabilized)
  const eng2Stab = useSimStore((s) => s.engines.eng2.stabilized)
  const gen1Fault = useSimStore((s) => s.failures.gen1Fault)
  const powered = useAnnunPower()
  const toggle = useSimStore((s) => s.toggleSwitch)

  const gen1FaultLit = elec.gen1 && (gen1Fault || (eng1Stab && !elec.gen1Online))
  const gen2FaultLit = elec.gen2 && eng2Stab && !elec.gen2Online
  const batReadout = (v: number, on: boolean) => (on || elec.dcBat ? v.toFixed(1) : '')

  return (
    <SubPanel title="ELEC" testId="ovh-elec">
      <FlowRow line={false}>
        <div className="ovh-ctl">
          <SegmentReadout
            value={batReadout(elec.bat1Volts, elec.bat1)}
            powered={elec.bat1 || elec.dcBat}
            testId="bat1-volts"
          />
          <KorryButton
            label="BAT 1"
            bottomActive={!elec.bat1}
            powered={powered}
            onClick={() => toggle('elec.bat1')}
            testId="elec-bat1"
          />
        </div>
        <div className="ovh-ctl">
          <SegmentReadout
            value={batReadout(elec.bat2Volts, elec.bat2)}
            powered={elec.bat2 || elec.dcBat}
            testId="bat2-volts"
          />
          <KorryButton
            label="BAT 2"
            bottomActive={!elec.bat2}
            powered={powered}
            onClick={() => toggle('elec.bat2')}
            testId="elec-bat2"
          />
        </div>
        <KorryButton
          label="AC ESS FEED"
          topActive={!elec.acEss && (elec.ac1 || elec.ac2)}
          bottomText="ALTN"
          bottomActive={elec.acEssFeedAltn}
          powered={powered}
          onClick={() => toggle('elec.acEssFeedAltn')}
        />
      </FlowRow>
      <FlowRow>
        <KorryButton
          label="GEN 1"
          topActive={gen1FaultLit}
          bottomActive={!elec.gen1}
          powered={powered}
          onClick={() => toggle('elec.gen1')}
          testId="elec-gen1"
        />
        <KorryButton
          label="APU GEN"
          bottomActive={!elec.apuGen}
          powered={powered}
          onClick={() => toggle('elec.apuGen')}
          testId="elec-apugen"
        />
        <KorryButton
          label="BUS TIE"
          bottomActive={!elec.busTie}
          powered={powered}
          onClick={() => toggle('elec.busTie')}
        />
        <KorryButton
          label="EXT PWR"
          topText="AVAIL"
          topColor="GREEN"
          topActive={elec.extPwrAvail && !elec.extPwr}
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={elec.extPwr}
          powered={powered}
          onClick={() => toggle('elec.extPwr')}
          testId="elec-extpwr"
        />
        <KorryButton
          label="GEN 2"
          topActive={gen2FaultLit}
          bottomActive={!elec.gen2}
          powered={powered}
          onClick={() => toggle('elec.gen2')}
          testId="elec-gen2"
        />
      </FlowRow>
    </SubPanel>
  )
}

const XBLEED_OPTIONS: { value: XBleedMode; label: string }[] = [
  { value: 'SHUT', label: 'SHUT' },
  { value: 'AUTO', label: 'AUTO' },
  { value: 'OPEN', label: 'OPEN' },
]

function BleedPanel() {
  const bleed = useSimStore((s) => s.bleed)
  const bleed1Fault = useSimStore((s) => s.failures.bleed1Fault)
  const powered = useAnnunPower()
  const toggle = useSimStore((s) => s.toggleSwitch)
  const setXBleed = useSimStore((s) => s.setXBleed)

  return (
    <SubPanel title="AIR COND" testId="ovh-bleed">
      <FlowRow line={false}>
        <KorryButton
          label="PACK 1"
          bottomActive={!bleed.pack1}
          powered={powered}
          onClick={() => toggle('bleed.pack1')}
        />
        <RotarySelector
          label="X BLEED"
          options={XBLEED_OPTIONS}
          value={bleed.xBleed}
          onChange={setXBleed}
          testId="xbleed-sel"
        />
        <KorryButton
          label="PACK 2"
          bottomActive={!bleed.pack2}
          powered={powered}
          onClick={() => toggle('bleed.pack2')}
        />
      </FlowRow>
      <FlowRow>
        <KorryButton
          label="ENG 1 BLEED"
          topActive={bleed.eng1Bleed && bleed1Fault}
          bottomActive={!bleed.eng1Bleed}
          powered={powered}
          onClick={() => toggle('bleed.eng1Bleed')}
          testId="bleed-eng1"
        />
        <KorryButton
          label="APU BLEED"
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={bleed.apuBleed}
          powered={powered}
          onClick={() => toggle('bleed.apuBleed')}
          testId="bleed-apu"
        />
        <KorryButton
          label="ENG 2 BLEED"
          bottomActive={!bleed.eng2Bleed}
          powered={powered}
          onClick={() => toggle('bleed.eng2Bleed')}
        />
      </FlowRow>
    </SubPanel>
  )
}

function ApuPanel() {
  const apu = useSimStore((s) => s.apu)
  const powered = useAnnunPower()
  const toggle = useSimStore((s) => s.toggleSwitch)

  return (
    <SubPanel title="APU" testId="ovh-apu">
      <FlowRow line={false}>
        <KorryButton
          label="MASTER SW"
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={apu.masterSw}
          powered={powered}
          onClick={() => toggle('apu.masterSw')}
          testId="apu-master"
        />
        <KorryButton
          label="START"
          topText="AVAIL"
          topColor="GREEN"
          topActive={apu.avail}
          bottomText="ON"
          bottomColor="BLUE"
          bottomActive={apu.startPb || apu.starting}
          powered={powered}
          onClick={() => toggle('apu.startPb', true)}
          testId="apu-start"
        />
      </FlowRow>
    </SubPanel>
  )
}

export function CenterColumn() {
  return (
    <div className="ovh-col">
      <FirePanel />
      <HydPanel />
      <FuelPanel />
      <ElecPanel />
      <div className="ovh-split">
        <BleedPanel />
        <ApuPanel />
      </div>
    </div>
  )
}
