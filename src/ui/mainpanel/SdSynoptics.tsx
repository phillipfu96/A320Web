import type { AircraftState } from '../../sim/types'

const G = '#00ff41'
const C = '#00e5ff'
const A = '#ffaa00'
const W = '#f0f4f8'
const DIM = '#566474'

export function SdSynopticSvg({ state }: { state: AircraftState }) {
  const page = state.ecam.activeSdPage

  switch (page) {
    case 'ENG':
      return <EngSynoptic s={state} />
    case 'BLEED':
      return <BleedSynoptic s={state} />
    case 'ELEC':
      return <ElecSynoptic s={state} />
    case 'HYD':
      return <HydSynoptic s={state} />
    case 'FUEL':
      return <FuelSynoptic s={state} />
    case 'APU':
      return <ApuSynoptic s={state} />
    case 'STS':
      return <StsSynoptic s={state} />
  }
}

function PageHeader({ title }: { title: string }) {
  return (
    <g>
      <text x="215" y="18" textAnchor="middle" fill={W} fontSize="12" fontWeight="700">
        {title}
      </text>
      <line x1="175" y1="22" x2="255" y2="22" stroke={W} strokeWidth="1.2" />
    </g>
  )
}

function EngSynoptic({ s }: { s: AircraftState }) {
  const e1 = s.engines.eng1
  const e2 = s.engines.eng2
  const oilPsi1 = e1.n2 >= 45 ? 46 : Math.round((e1.n2 / 45) * 40)
  const oilPsi2 = e2.n2 >= 45 ? 47 : Math.round((e2.n2 / 45) * 40)
  const oilTemp1 = e1.stabilized ? 88 : 24 + Math.round(e1.n2 * 0.8)
  const oilTemp2 = e2.stabilized ? 87 : 24 + Math.round(e2.n2 * 0.8)
  const vib1 = (e1.n1 * 0.014).toFixed(1)
  const vib2 = (e2.n1 * 0.013).toFixed(1)

  const row = (y: number, unit: string, v1: string | number, v2: string | number, col1 = G, col2 = G) => (
    <g>
      <text x="115" y={y} textAnchor="end" fill={col1} fontSize="12" fontWeight="700">
        {v1}
      </text>
      <text x="215" y={y} textAnchor="middle" fill={C} fontSize="10" fontWeight="700">
        {unit}
      </text>
      <text x="315" y={y} textAnchor="start" fill={col2} fontSize="12" fontWeight="700">
        {v2}
      </text>
    </g>
  )

  return (
    <svg width="430" height="214" viewBox="0 0 430 214">
      <PageHeader title="ENGINE" />
      <text x="100" y="42" textAnchor="middle" fill={W} fontSize="11" fontWeight="700">
        ENG 1
      </text>
      <text x="330" y="42" textAnchor="middle" fill={W} fontSize="11" fontWeight="700">
        ENG 2
      </text>

      {row(68, 'OIL QT (QT)', '16.5', '16.8')}
      {row(94, 'OIL PSI', oilPsi1, oilPsi2, oilPsi1 < 13 && e1.master ? A : G, oilPsi2 < 13 && e2.master ? A : G)}
      {row(120, 'OIL °C', oilTemp1, oilTemp2)}
      {row(146, 'VIB N1', vib1, vib2)}
      {row(172, 'START VLV', e1.starting ? 'OPEN' : 'CLSD', e2.starting ? 'OPEN' : 'CLSD', e1.starting ? G : DIM, e2.starting ? G : DIM)}
      {row(196, 'IGN', e1.ignition ? 'A+B' : '---', e2.ignition ? 'A+B' : '---', e1.ignition ? G : DIM, e2.ignition ? G : DIM)}
    </svg>
  )
}

function BleedSynoptic({ s }: { s: AircraftState }) {
  const b = s.bleed
  return (
    <svg width="430" height="214" viewBox="0 0 430 214">
      <PageHeader title="BLEED" />

      {/* Packs at top */}
      <rect x="65" y="34" width="76" height="32" fill="none" stroke={b.pack1Flow ? G : A} strokeWidth="1.4" />
      <text x="103" y="49" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">PACK 1</text>
      <text x="103" y="61" textAnchor="middle" fill={b.pack1Flow ? G : A} fontSize="10" fontWeight="700">
        {b.pack1Flow ? 'FLOW' : 'OFF'}
      </text>

      <rect x="289" y="34" width="76" height="32" fill="none" stroke={b.pack2Flow ? G : A} strokeWidth="1.4" />
      <text x="327" y="49" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">PACK 2</text>
      <text x="327" y="61" textAnchor="middle" fill={b.pack2Flow ? G : A} fontSize="10" fontWeight="700">
        {b.pack2Flow ? 'FLOW' : 'OFF'}
      </text>

      {/* Left & Right pneumatic ducts */}
      <line x1="103" y1="66" x2="103" y2="154" stroke={b.leftDuctPsi >= 20 ? G : A} strokeWidth="2.2" />
      <line x1="327" y1="66" x2="327" y2="154" stroke={b.rightDuctPsi >= 20 ? G : A} strokeWidth="2.2" />

      {/* Crossbleed line */}
      <line
        x1="103"
        y1="110"
        x2="327"
        y2="110"
        stroke={b.xBleedOpen ? G : DIM}
        strokeWidth="2.2"
        strokeDasharray={b.xBleedOpen ? undefined : '5 4'}
      />
      <circle cx="215" cy="110" r="11" fill="#05070a" stroke={b.xBleedOpen ? G : A} strokeWidth="1.6" />
      <line
        x1={b.xBleedOpen ? 205 : 215}
        y1={b.xBleedOpen ? 110 : 100}
        x2={b.xBleedOpen ? 225 : 215}
        y2={b.xBleedOpen ? 110 : 120}
        stroke={b.xBleedOpen ? G : A}
        strokeWidth="2"
      />
      <text x="215" y="95" textAnchor="middle" fill={W} fontSize="9.5" fontWeight="700">
        X BLEED ({b.xBleed})
      </text>

      {/* APU Bleed branch */}
      <line x1="175" y1="110" x2="175" y2="165" stroke={b.apuBleed && s.apu.avail ? G : DIM} strokeWidth="2" />
      <text x="175" y="180" textAnchor="middle" fill={b.apuBleed && s.apu.avail ? G : W} fontSize="10" fontWeight="700">
        APU {b.apuBleed ? 'ON' : 'OFF'}
      </text>

      {/* Duct PSI boxes */}
      <rect x="48" y="96" width="46" height="28" fill="#0b1016" stroke={DIM} />
      <text x="71" y="110" textAnchor="middle" fill={b.leftDuctPsi >= 25 ? G : A} fontSize="12" fontWeight="700">
        {b.leftDuctPsi}
      </text>
      <text x="71" y="121" textAnchor="middle" fill={C} fontSize="8.5">PSI</text>

      <rect x="336" y="96" width="46" height="28" fill="#0b1016" stroke={DIM} />
      <text x="359" y="110" textAnchor="middle" fill={b.rightDuctPsi >= 25 ? G : A} fontSize="12" fontWeight="700">
        {b.rightDuctPsi}
      </text>
      <text x="359" y="121" textAnchor="middle" fill={C} fontSize="8.5">PSI</text>

      {/* Engine bleed sources */}
      <text x="103" y="174" textAnchor="middle" fill={s.failures.bleed1Fault ? A : b.eng1Bleed ? G : W} fontSize="10.5" fontWeight="700">
        ENG 1 {s.failures.bleed1Fault ? 'FAULT' : b.eng1Bleed ? 'ON' : 'OFF'}
      </text>
      <text x="327" y="174" textAnchor="middle" fill={b.eng2Bleed ? G : W} fontSize="10.5" fontWeight="700">
        ENG 2 {b.eng2Bleed ? 'ON' : 'OFF'}
      </text>
    </svg>
  )
}

function ElecSynoptic({ s }: { s: AircraftState }) {
  const el = s.elec
  const busBox = (x: number, y: number, w: number, label: string, ok: boolean) => (
    <g>
      <rect x={x} y={y} width={w} height="20" fill="#0c1218" stroke={ok ? G : A} strokeWidth="1.4" />
      <text x={x + w / 2} y={y + 14} textAnchor="middle" fill={ok ? G : A} fontSize="10.5" fontWeight="700">
        {label}
      </text>
    </g>
  )

  return (
    <svg width="430" height="214" viewBox="0 0 430 214">
      <PageHeader title="ELEC" />

      {/* Batteries & DC buses */}
      <rect x="20" y="32" width="76" height="32" fill="none" stroke={el.bat1 ? G : A} />
      <text x="58" y="46" textAnchor="middle" fill={W} fontSize="9.5" fontWeight="700">
        BAT 1 {el.bat1 ? '' : 'OFF'}
      </text>
      <text x="58" y="59" textAnchor="middle" fill={G} fontSize="10.5" fontWeight="700">
        {el.bat1Volts.toFixed(1)}V
      </text>

      {busBox(172, 36, 86, 'DC BAT', el.dcBat)}

      <rect x="334" y="32" width="76" height="32" fill="none" stroke={el.bat2 ? G : A} />
      <text x="372" y="46" textAnchor="middle" fill={W} fontSize="9.5" fontWeight="700">
        BAT 2 {el.bat2 ? '' : 'OFF'}
      </text>
      <text x="372" y="59" textAnchor="middle" fill={G} fontSize="10.5" fontWeight="700">
        {el.bat2Volts.toFixed(1)}V
      </text>

      {busBox(42, 74, 72, 'DC 1', el.dc1)}
      {busBox(172, 74, 86, 'DC ESS', el.dcEss)}
      {busBox(316, 74, 72, 'DC 2', el.dc2)}

      {/* AC Buses */}
      {busBox(36, 114, 84, 'AC 1', el.ac1)}
      {busBox(172, 114, 86, 'AC ESS', el.acEss)}
      {busBox(310, 114, 84, 'AC 2', el.ac2)}

      {/* Tie lines */}
      <line x1="120" y1="124" x2="172" y2="124" stroke={!el.acEssFeedAltn && el.acEss ? G : DIM} strokeWidth="2" />
      <line x1="258" y1="124" x2="310" y2="124" stroke={el.acEssFeedAltn && el.acEss ? G : DIM} strokeWidth="2" />

      {/* Generators & EXT PWR */}
      <rect x="28" y="156" width="84" height="44" fill="none" stroke={el.gen1Online ? G : s.failures.gen1Fault || !el.gen1 ? A : W} />
      <text x="70" y="172" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">GEN 1</text>
      <text x="70" y="190" textAnchor="middle" fill={el.gen1Online ? G : A} fontSize="10" fontWeight="700">
        {el.gen1Online ? '115V 400HZ' : el.gen1 ? 'OFFLINE' : 'OFF'}
      </text>

      <rect x="130" y="156" width="80" height="44" fill="none" stroke={el.apuGenOnline ? G : W} />
      <text x="170" y="172" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">APU GEN</text>
      <text x="170" y="190" textAnchor="middle" fill={el.apuGenOnline ? G : DIM} fontSize="10" fontWeight="700">
        {el.apuGenOnline ? '115V 400HZ' : el.apuGen ? 'STBY' : 'OFF'}
      </text>

      <rect x="220" y="156" width="80" height="44" fill="none" stroke={el.extPwrOnline ? G : el.extPwrAvail ? C : DIM} />
      <text x="260" y="172" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">EXT PWR</text>
      <text x="260" y="190" textAnchor="middle" fill={el.extPwrOnline ? G : el.extPwrAvail ? G : DIM} fontSize="10" fontWeight="700">
        {el.extPwrOnline ? 'ONLINE' : el.extPwrAvail ? 'AVAIL' : 'NOT AVAIL'}
      </text>

      <rect x="318" y="156" width="84" height="44" fill="none" stroke={el.gen2Online ? G : !el.gen2 ? A : W} />
      <text x="360" y="172" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">GEN 2</text>
      <text x="360" y="190" textAnchor="middle" fill={el.gen2Online ? G : A} fontSize="10" fontWeight="700">
        {el.gen2Online ? '115V 400HZ' : el.gen2 ? 'OFFLINE' : 'OFF'}
      </text>
    </svg>
  )
}

function HydSynoptic({ s }: { s: AircraftState }) {
  const h = s.hyd
  const col = (x: number, name: string, psi: number, pumpLbl: string, pumpOn: boolean) => {
    const ok = psi >= 1450
    return (
      <g>
        <text x={x} y="46" textAnchor="middle" fill={ok ? G : A} fontSize="11.5" fontWeight="700">
          {name}
        </text>
        <text x={x} y="70" textAnchor="middle" fill={ok ? G : A} fontSize="14" fontWeight="700">
          {psi}
        </text>
        <text x={x} y="82" textAnchor="middle" fill={C} fontSize="9">
          PSI
        </text>
        <line x1={x} y1="88" x2={x} y2="146" stroke={ok ? G : A} strokeWidth="2.4" />
        <rect x={x - 36} y="146" width="72" height="32" fill="none" stroke={pumpOn && ok ? G : A} strokeWidth="1.4" />
        <text x={x} y="160" textAnchor="middle" fill={W} fontSize="9.5" fontWeight="700">
          {pumpLbl}
        </text>
        <text x={x} y="172" textAnchor="middle" fill={pumpOn ? (ok ? G : A) : A} fontSize="9.5" fontWeight="700">
          {pumpOn ? (ok ? 'NORM' : 'LO PR') : 'OFF'}
        </text>
      </g>
    )
  }

  return (
    <svg width="430" height="214" viewBox="0 0 430 214">
      <PageHeader title="HYD" />
      {col(85, 'GREEN', h.greenPsi, 'ENG 1 PUMP', h.eng1Pump)}
      {col(215, 'BLUE', h.bluePsi, 'ELEC PUMP', h.elecPump)}
      {col(345, 'YELLOW', h.yellowPsi, 'ENG 2 PUMP', h.eng2Pump || h.yelElecPump)}

      {/* PTU link */}
      <text x="278" y="114" textAnchor="middle" fill={h.ptu ? G : A} fontSize="9.5" fontWeight="700">
        PTU {h.ptu ? 'AUTO' : 'OFF'}
      </text>
    </svg>
  )
}

function FuelSynoptic({ s }: { s: AircraftState }) {
  const f = s.fuel
  const tank = (x: number, label: string, kg: number, p1: boolean, p2: boolean) => (
    <g>
      <rect x={x - 52} y="106" width="104" height="58" fill="#091018" stroke={W} strokeWidth="1.5" />
      <text x={x} y="124" textAnchor="middle" fill={W} fontSize="10" fontWeight="700">
        {label}
      </text>
      <text x={x} y="146" textAnchor="middle" fill={kg > 150 ? G : A} fontSize="14" fontWeight="700">
        {Math.round(kg)}
      </text>
      <text x={x} y="159" textAnchor="middle" fill={C} fontSize="8.5">
        KG
      </text>
      <circle cx={x - 20} cy="96" r="6" fill="none" stroke={p1 ? G : A} strokeWidth="1.6" />
      <circle cx={x + 20} cy="96" r="6" fill="none" stroke={p2 ? G : A} strokeWidth="1.6" />
    </g>
  )

  return (
    <svg width="430" height="214" viewBox="0 0 430 214">
      <PageHeader title="FUEL" />

      <text x="95" y="46" textAnchor="middle" fill={f.leftSideFed ? G : A} fontSize="10.5" fontWeight="700">
        ENG 1 {f.leftSideFed ? 'FED' : 'NO FEED'}
      </text>
      <text x="335" y="46" textAnchor="middle" fill={f.rightSideFed ? G : A} fontSize="10.5" fontWeight="700">
        ENG 2 {f.rightSideFed ? 'FED' : 'NO FEED'}
      </text>

      {/* Crossfeed line */}
      <line x1="95" y1="68" x2="335" y2="68" stroke={f.xFeed ? G : DIM} strokeWidth="2.2" strokeDasharray={f.xFeed ? undefined : '5 4'} />
      <text x="215" y="62" textAnchor="middle" fill={f.xFeed ? G : W} fontSize="9.5" fontWeight="700">
        X FEED {f.xFeed ? 'OPEN' : 'CLSD'}
      </text>

      {tank(82, 'LEFT TK', f.left, f.lTk1, f.lTk2)}
      {tank(215, 'CTR TK', f.center, f.ctrTk1, f.ctrTk2)}
      {tank(348, 'RIGHT TK', f.right, f.rTk1, f.rTk2)}

      <text x="215" y="194" textAnchor="middle" fill={W} fontSize="11.5" fontWeight="700">
        FOB: <tspan fill={G}>{Math.round(f.totalFob)}</tspan> <tspan fill={C}>KG</tspan>
      </text>
    </svg>
  )
}

function ApuSynoptic({ s }: { s: AircraftState }) {
  const apu = s.apu
  return (
    <svg width="430" height="214" viewBox="0 0 430 214">
      <PageHeader title="APU" />

      {apu.avail && (
        <text x="215" y="46" textAnchor="middle" fill={G} fontSize="14" fontWeight="700">
          AVAIL
        </text>
      )}

      {/* APU GEN & APU BLEED top blocks */}
      <rect x="46" y="54" width="110" height="44" fill="none" stroke={s.elec.apuGenOnline ? G : W} />
      <text x="101" y="71" textAnchor="middle" fill={W} fontSize="10.5" fontWeight="700">APU GEN</text>
      <text x="101" y="88" textAnchor="middle" fill={s.elec.apuGenOnline ? G : DIM} fontSize="11" fontWeight="700">
        {s.elec.apuGenOnline ? '115V  400HZ' : apu.avail ? 'STBY' : 'OFF'}
      </text>

      <rect x="274" y="54" width="110" height="44" fill="none" stroke={s.bleed.apuBleed && apu.avail ? G : W} />
      <text x="329" y="71" textAnchor="middle" fill={W} fontSize="10.5" fontWeight="700">APU BLEED</text>
      <text x="329" y="88" textAnchor="middle" fill={s.bleed.apuBleed && apu.avail ? G : DIM} fontSize="11" fontWeight="700">
        {s.bleed.apuBleed && apu.avail ? '38 PSI' : 'OFF'}
      </text>

      {/* N% & EGT */}
      <rect x="75" y="118" width="120" height="58" fill="#0b1016" stroke={DIM} />
      <text x="95" y="138" fill={W} fontSize="11" fontWeight="700">N</text>
      <text x="178" y="144" textAnchor="end" fill={apu.n > 5 ? G : DIM} fontSize="18" fontWeight="700">
        {Math.round(apu.n)}
      </text>
      <text x="184" y="144" fill={C} fontSize="10">%</text>

      <rect x="235" y="118" width="120" height="58" fill="#0b1016" stroke={DIM} />
      <text x="250" y="138" fill={W} fontSize="11" fontWeight="700">EGT</text>
      <text x="335" y="144" textAnchor="end" fill={apu.egt > 650 ? A : apu.n > 5 ? G : DIM} fontSize="18" fontWeight="700">
        {apu.egt}
      </text>
      <text x="340" y="144" fill={C} fontSize="10">°C</text>

      {/* Flap status */}
      <text x="215" y="196" textAnchor="middle" fill={apu.flapOpen ? G : apu.masterSw ? A : DIM} fontSize="11" fontWeight="700">
        FLAP {apu.flapOpen ? 'OPEN' : apu.masterSw ? 'OPENING...' : 'CLSD'}
      </text>
    </svg>
  )
}

function StsSynoptic({ s }: { s: AircraftState }) {
  const inop = s.ecam.inopSystems
  return (
    <svg width="430" height="214" viewBox="0 0 430 214">
      <PageHeader title="STATUS" />
      <line x1="250" y1="32" x2="250" y2="196" stroke={W} strokeWidth="1.2" />

      {inop.length === 0 && s.ecam.alerts.length === 0 ? (
        <text x="30" y="96" fill={G} fontSize="14" fontWeight="700">
          NORMAL
        </text>
      ) : (
        <g>
          <text x="24" y="48" fill={W} fontSize="11" fontWeight="700">
            Active Alerts: {s.ecam.alerts.length}
          </text>
          {s.ecam.alerts.map((al, i) => (
            <text
              key={al.id}
              x="24"
              y={70 + i * 18}
              fill={al.severity === 'RED' ? '#ff2a2a' : A}
              fontSize="11"
              fontWeight="700"
            >
              • {al.title}
            </text>
          ))}
        </g>
      )}

      <text x="266" y="48" fill={A} fontSize="11.5" fontWeight="700" textDecoration="underline">
        INOP SYS
      </text>
      {inop.length === 0 ? (
        <text x="266" y="70" fill={G} fontSize="11" fontWeight="700">
          NONE
        </text>
      ) : (
        inop.map((sys, idx) => (
          <text key={sys} x="266" y={70 + idx * 18} fill={A} fontSize="11" fontWeight="700">
            {sys}
          </text>
        ))
      )}
    </svg>
  )
}
