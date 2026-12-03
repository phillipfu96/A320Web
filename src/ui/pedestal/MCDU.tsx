import { bearingDeg, distanceNm } from '../../sim/systems/flight'
import type { AircraftState, LskId, McduPage } from '../../sim/types'
import { useSimStore } from '../useSimStore'

interface CrtCellPair {
  labelL?: string
  valueL?: string
  colorL?: string
  labelR?: string
  valueR?: string
  colorR?: string
}

interface McduRenderedScreen {
  title: string
  rows: [CrtCellPair, CrtCellPair, CrtCellPair, CrtCellPair, CrtCellPair, CrtCellPair]
  scratchpad: string
  scratchpadColor: string
}

const G = '#00ff41'
const C = '#00e5ff'
const A = '#ffaa00'
const M = '#ff44ff'
const W = '#f0f4f8'

function pad24(left: string, right: string): { l: string; r: string } {
  return { l: left.slice(0, 14), r: right.slice(0, 14) }
}

function buildMcduScreen(s: AircraftState): McduRenderedScreen {
  const { mcdu, flight, fuel } = s
  const scratchpadColor = mcdu.scratchpadIsError ? A : W

  if (mcdu.page === 'INIT') {
    return {
      title: 'INIT',
      rows: [
        {
          labelL: 'CO RTE',
          valueL: 'VLCBCN01',
          colorL: C,
          labelR: 'FROM/TO',
          valueR: mcdu.fromTo,
          colorR: C,
        },
        {
          labelL: 'ALTN/CO RTE',
          valueL: 'LEMD/NONE',
          colorL: C,
          labelR: 'INIT',
          valueR: 'REQUEST*',
          colorR: A,
        },
        {
          labelL: 'FLT NBR',
          valueL: mcdu.fltNbr,
          colorL: C,
          labelR: 'ALIGN IRS',
          valueR: s.adirs.hdgValid ? 'ALIGNED' : 'ALIGN-->',
          colorR: s.adirs.hdgValid ? G : A,
        },
        {
          labelL: 'LAT',
          valueL: `${flight.lat.toFixed(2)}N`,
          colorL: G,
          labelR: 'LONG',
          valueR: `${Math.abs(flight.lon).toFixed(2)}${flight.lon >= 0 ? 'E' : 'W'}`,
          colorR: G,
        },
        {
          labelL: 'COST INDEX',
          valueL: String(mcdu.costIndex),
          colorL: C,
          labelR: 'WIND',
          valueR: `${String(flight.windDir).padStart(3, '0')}°/${flight.windSpd}`,
          colorR: G,
        },
        {
          labelL: 'CRZ FL/TEMP',
          valueL: `FL${String(mcdu.crzFl).padStart(3, '0')}/-32°`,
          colorL: C,
          labelR: 'TROPO',
          valueR: '36090',
          colorR: C,
        },
      ],
      scratchpad: mcdu.scratchpad,
      scratchpadColor,
    }
  }

  if (mcdu.page === 'FPLN') {
    const baseOffset = Math.max(0, mcdu.planCenterIndex - 1)
    const wps = mcdu.waypoints
    const slotRows: CrtCellPair[] = []

    for (let i = 0; i < 5; i += 1) {
      const wpIdx = baseOffset + i
      const wp = wps[wpIdx]
      if (!wp) {
        slotRows.push({
          labelL: '---',
          valueL: 'END OF F-PLN',
          colorL: W,
        })
        continue
      }
      const prevWp = wpIdx > 0 ? wps[wpIdx - 1] : null
      const legDist = prevWp
        ? distanceNm(prevWp.lat, prevWp.lon, wp.lat, wp.lon).toFixed(0)
        : '0'
      const legBrg = prevWp
        ? String(Math.round(bearingDeg(prevWp.lat, prevWp.lon, wp.lat, wp.lon))).padStart(3, '0')
        : '---'
      const isActive = wpIdx === mcdu.activeWptIndex
      const spdStr = wp.spdCstr ? String(wp.spdCstr) : '---'
      const altStr =
        wp.altCstr !== undefined
          ? wp.altCstr >= 5000
            ? `FL${String(Math.round(wp.altCstr / 100)).padStart(3, '0')}`
            : String(wp.altCstr).padStart(4, '0')
          : '-----'

      slotRows.push({
        labelL: wpIdx === 0 ? 'ORIGIN' : `BRG${legBrg}°  ${legDist}NM`,
        valueL: `${isActive ? '>' : ' '}${wp.ident}`,
        colorL: isActive ? W : G,
        labelR: 'SPD/ALT',
        valueR: `${spdStr}/${altStr}`,
        colorR: M,
      })
    }

    const destWp = wps[wps.length - 1]
    const totalDist = destWp
      ? Math.round(distanceNm(flight.lat, flight.lon, destWp.lat, destWp.lon))
      : 0
    const efobTon = Math.max(1.2, (fuel.totalFob - totalDist * 8) / 1000).toFixed(1)

    slotRows.push({
      labelL: `DEST   DIST`,
      valueL: `${destWp?.ident ?? '----'}  ${totalDist}NM`,
      colorL: W,
      labelR: `EFOB ${efobTon}T`,
      valueR: 'DIR NEXT>',
      colorR: C,
    })

    return {
      title: `${mcdu.fltNbr}  F-PLN`,
      rows: slotRows as McduRenderedScreen['rows'],
      scratchpad: mcdu.scratchpad,
      scratchpadColor,
    }
  }

  if (mcdu.page === 'PERF') {
    return {
      title: flight.onGround ? 'TAKE OFF' : 'CLB / CRZ PERF',
      rows: [
        {
          labelL: 'V1',
          valueL: String(mcdu.v1),
          colorL: A,
          labelR: 'RWY',
          valueR: '04',
          colorR: G,
        },
        {
          labelL: 'VR',
          valueL: String(mcdu.vr),
          colorL: A,
          labelR: 'TO SHIFT',
          valueR: '[M] ---',
          colorR: C,
        },
        {
          labelL: 'V2',
          valueL: String(mcdu.v2),
          colorL: A,
          labelR: 'FLAPS/THS',
          valueR: mcdu.flapsThs,
          colorR: C,
        },
        {
          labelL: 'TRANS ALT',
          valueL: '6000',
          colorL: C,
          labelR: 'FLEX TO TEMP',
          valueR: `+${mcdu.flexTemp}°`,
          colorR: C,
        },
        {
          labelL: 'THR RED/ACC',
          valueL: '1500/3000',
          colorL: C,
          labelR: 'ENG OUT ACC',
          valueR: '1500',
          colorR: C,
        },
        {
          labelL: 'UPLINK',
          valueL: '<TO DATA',
          colorL: W,
          labelR: 'NEXT',
          valueR: 'PHASE>',
          colorR: W,
        },
      ],
      scratchpad: mcdu.scratchpad,
      scratchpadColor,
    }
  }

  // PROG page
  const activeWp = mcdu.waypoints[Math.min(mcdu.waypoints.length - 1, mcdu.activeWptIndex)]
  const brg = activeWp
    ? String(Math.round(bearingDeg(flight.lat, flight.lon, activeWp.lat, activeWp.lon))).padStart(3, '0')
    : '---'
  const dist = activeWp
    ? distanceNm(flight.lat, flight.lon, activeWp.lat, activeWp.lon).toFixed(1)
    : '---'

  return {
    title: `${flight.onGround ? 'PREFLT' : 'CRZ'}   ${mcdu.fltNbr}`,
    rows: [
      {
        labelL: 'CRZ',
        valueL: `FL${String(mcdu.crzFl).padStart(3, '0')}`,
        colorL: C,
        labelR: 'OPT    MAX',
        valueR: 'FL360 FL398',
        colorR: G,
      },
      {
        labelL: 'TO',
        valueL: activeWp?.ident ?? '----',
        colorL: G,
        labelR: 'BRG / DIST',
        valueR: `${brg}°/${dist}NM`,
        colorR: G,
      },
      {
        labelL: 'REC MAX',
        valueL: 'FL390',
        colorL: M,
        labelR: 'FOB',
        valueR: `${(fuel.totalFob / 1000).toFixed(1)} T`,
        colorR: G,
      },
      {
        labelL: 'REPORT',
        valueL: '<WIND',
        colorL: W,
        labelR: 'TAS / GS',
        valueR: `${Math.round(flight.tas)}/${Math.round(flight.gs)}KT`,
        colorR: G,
      },
      {
        labelL: 'REQUIRED',
        valueL: '3.4 NM',
        colorL: C,
        labelR: 'ESTIMATED',
        valueR: '0.08 NM',
        colorR: G,
      },
      {
        labelL: 'RNP PROG',
        valueL: s.adirs.hdgValid ? 'HIGH ACCURACY' : 'IRS ALIGNING',
        colorL: s.adirs.hdgValid ? G : A,
        labelR: 'GPS PRIMARY',
        valueR: s.adirs.hdgValid ? 'ACTIVE' : 'STBY',
        colorR: s.adirs.hdgValid ? G : A,
      },
    ],
    scratchpad: mcdu.scratchpad,
    scratchpadColor,
  }
}

const LEFT_LSKS: LskId[] = ['1L', '2L', '3L', '4L', '5L', '6L']
const RIGHT_LSKS: LskId[] = ['1R', '2R', '3R', '4R', '5R', '6R']

const PAGE_BTNS: { page: McduPage; label: string }[] = [
  { page: 'INIT', label: 'INIT' },
  { page: 'FPLN', label: 'F-PLN' },
  { page: 'PERF', label: 'PERF' },
  { page: 'PROG', label: 'PROG' },
]

const NUM_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '+']
const ALPHA_KEYS = [
  'A', 'B', 'C', 'D', 'E',
  'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O',
  'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y',
  'Z', '/', 'SP', 'OVFY', 'CLR',
]

export function MCDU() {
  const state = useSimStore((s) => s)
  const mcduSetPage = useSimStore((s) => s.mcduSetPage)
  const mcduPressKey = useSimStore((s) => s.mcduPressKey)
  const mcduPressLsk = useSimStore((s) => s.mcduPressLsk)
  const mcduScrollFpln = useSimStore((s) => s.mcduScrollFpln)

  const duPowered = state.elec.duPowered
  const screen = buildMcduScreen(state)

  return (
    <section className="mcdu-chassis" data-testid="mcdu-unit">
      {/* Upper CRT + Left/Right LSK Columns */}
      <div className="mcdu-upper">
        <div className="mcdu-lsk-col">
          {LEFT_LSKS.map((id) => (
            <button
              key={id}
              type="button"
              className="mcdu-lsk-btn"
              onClick={() => duPowered && mcduPressLsk(id)}
              data-testid={`mcdu-lsk-${id}`}
              aria-label={`LSK ${id}`}
            >
              —
            </button>
          ))}
        </div>

        {/* 14-line x 24-column CRT Display */}
        <div className="mcdu-crt" data-testid="mcdu-screen" data-powered={duPowered ? 'true' : 'false'}>
          {!duPowered ? null : (
            <>
              {/* Line 1: Title */}
              <div className="mcdu-line mcdu-title-line" data-testid="mcdu-title">
                {screen.title}
              </div>

              {/* Lines 2..13: 6 pairs of (Label Line + Value Line) */}
              {screen.rows.map((r, idx) => {
                const lbl = pad24(r.labelL ?? '', r.labelR ?? '')
                const val = pad24(r.valueL ?? '', r.valueR ?? '')
                return (
                  <div key={idx} className="mcdu-pair">
                    <div className="mcdu-line mcdu-lbl-line">
                      <span>{lbl.l}</span>
                      <span>{lbl.r}</span>
                    </div>
                    <div className="mcdu-line mcdu-val-line" data-testid={`mcdu-row-${idx + 1}`}>
                      <span style={{ color: r.colorL ?? W }}>{val.l}</span>
                      <span style={{ color: r.colorR ?? W }}>{val.r}</span>
                    </div>
                  </div>
                )
              })}

              {/* Line 14: Scratchpad */}
              <div
                className="mcdu-line mcdu-scratchpad"
                data-testid="mcdu-scratchpad"
                style={{ color: screen.scratchpadColor }}
              >
                {screen.scratchpad || '\u00A0'}
              </div>
            </>
          )}
        </div>

        <div className="mcdu-lsk-col">
          {RIGHT_LSKS.map((id) => (
            <button
              key={id}
              type="button"
              className="mcdu-lsk-btn"
              onClick={() => duPowered && mcduPressLsk(id)}
              data-testid={`mcdu-lsk-${id}`}
              aria-label={`LSK ${id}`}
            >
              —
            </button>
          ))}
        </div>
      </div>

      {/* Function Page Keys + Slew Arrows */}
      <div className="mcdu-func-bar">
        {PAGE_BTNS.map((p) => (
          <button
            key={p.page}
            type="button"
            className={`mcdu-func-key ${state.mcdu.page === p.page ? 'active' : ''}`}
            onClick={() => duPowered && mcduSetPage(p.page)}
            data-testid={`mcdu-page-${p.page}`}
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          className="mcdu-func-key"
          onClick={() => duPowered && mcduScrollFpln(-1)}
          data-testid="mcdu-scroll-up"
          aria-label="Scroll Up"
        >
          ↑
        </button>
        <button
          type="button"
          className="mcdu-func-key"
          onClick={() => duPowered && mcduScrollFpln(1)}
          data-testid="mcdu-scroll-dn"
          aria-label="Scroll Down"
        >
          ↓
        </button>
      </div>

      {/* Lower Split Keypad: Left Numeric (3x4) + Right Alphanumeric (5x6) */}
      <div className="mcdu-keypads">
        <div className="mcdu-num-grid">
          {NUM_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              className="mcdu-key mcdu-num-key"
              onClick={() => duPowered && mcduPressKey(k)}
              data-testid={`mcdu-key-${k}`}
            >
              {k === '+' ? '+/-' : k}
            </button>
          ))}
        </div>

        <div className="mcdu-alpha-grid">
          {ALPHA_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              className={`mcdu-key ${k === 'CLR' ? 'mcdu-clr-key' : ''}`}
              onClick={() => duPowered && mcduPressKey(k)}
              data-testid={`mcdu-key-${k}`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
