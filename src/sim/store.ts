import { createStore } from 'zustand/vanilla'
import { createPresetState, NAV_WAYPOINT_DB } from './presets'
import { stepEcam } from './systems/ecam'
import { stepElec } from './systems/elec'
import { DEFAULT_DT, stepAircraft } from './tick'
import type {
  AircraftState,
  CockpitView,
  EngMode,
  FailureId,
  FlapSetting,
  IrMode,
  LskId,
  McduPage,
  NdMode,
  NdRange,
  PresetId,
  SdPage,
  SpeedbrakeSetting,
  ThrustDetent,
  Waypoint,
  XBleedMode,
} from './types'

export type BooleanSwitchPath =
  | 'elec.bat1'
  | 'elec.bat2'
  | 'elec.extPwr'
  | 'elec.gen1'
  | 'elec.gen2'
  | 'elec.apuGen'
  | 'elec.busTie'
  | 'elec.acEssFeedAltn'
  | 'apu.masterSw'
  | 'apu.startPb'
  | 'fuel.lTk1'
  | 'fuel.lTk2'
  | 'fuel.ctrTk1'
  | 'fuel.ctrTk2'
  | 'fuel.rTk1'
  | 'fuel.rTk2'
  | 'fuel.xFeed'
  | 'bleed.eng1Bleed'
  | 'bleed.eng2Bleed'
  | 'bleed.apuBleed'
  | 'bleed.pack1'
  | 'bleed.pack2'
  | 'engines.eng1.master'
  | 'engines.eng2.master'
  | 'fire.eng1FirePb'
  | 'fire.eng1Agent1Disch'
  | 'fire.eng1Agent2Disch'
  | 'fire.eng2FirePb'
  | 'fire.eng2Agent1Disch'
  | 'fire.eng2Agent2Disch'
  | 'fire.apuFirePb'
  | 'fire.apuAgentDisch'
  | 'hyd.eng1Pump'
  | 'hyd.eng2Pump'
  | 'hyd.elecPump'
  | 'hyd.yelElecPump'
  | 'hyd.ptu'
  | 'flight.parkBrk'
  | 'fcu.ap1'
  | 'fcu.ap2'
  | 'fcu.athr'
  | 'fcu.loc'
  | 'fcu.appr'
  | 'fcu.exped'
  | 'fcu.fd'
  | 'fcu.ls'
  | 'fcu.efisWpt'
  | 'fcu.efisArpt'
  | 'fcu.efisCstr'
  | 'fcu.baroStd'
  | 'overhead.fltCtl.elac1'
  | 'overhead.fltCtl.sec1'
  | 'overhead.fltCtl.fac1'
  | 'overhead.fltCtl.elac2'
  | 'overhead.fltCtl.sec2'
  | 'overhead.fltCtl.fac2'
  | 'overhead.extLt.beacon'
  | 'overhead.extLt.wing'
  | 'overhead.extLt.navLogo'
  | 'overhead.extLt.rwyTurnoff'
  | 'overhead.extLt.landL'
  | 'overhead.extLt.landR'
  | 'overhead.signs.seatBelts'
  | 'overhead.signs.noSmoking'
  | 'overhead.antiIce.wing'
  | 'overhead.antiIce.eng1'
  | 'overhead.antiIce.eng2'
  | 'overhead.antiIce.probeHeat'

export interface SimActions {
  tick: (dt?: number) => void
  advanceTicks: (count: number, dt?: number) => void
  setView: (view: CockpitView) => void
  loadPreset: (preset: PresetId) => void
  setPaused: (paused: boolean) => void
  togglePaused: () => void
  resetSim: () => void
  toggleFailure: (failure: FailureId) => void
  setFailure: (failure: FailureId, active: boolean) => void
  toggleSwitch: (path: BooleanSwitchPath, forceValue?: boolean) => void
  setIrMode: (unit: 1 | 2 | 3, mode: IrMode) => void
  setXBleed: (mode: XBleedMode) => void
  setEngMode: (mode: EngMode) => void
  setThrustDetent: (engine: 1 | 2 | 'BOTH', detent: ThrustDetent) => void
  setFlaps: (flaps: FlapSetting) => void
  setSpeedbrake: (sb: SpeedbrakeSetting) => void
  setStrobeMode: (mode: 'OFF' | 'AUTO' | 'ON') => void
  setNoseLightMode: (mode: 'OFF' | 'TAXI' | 'TO') => void
  setEmerExitLightMode: (mode: 'OFF' | 'ARM' | 'ON') => void
  // FCU & EFIS actions
  adjustFcuSpd: (delta: number) => void
  setFcuSpdManaged: (managed: boolean) => void
  adjustFcuHdg: (delta: number) => void
  setFcuHdgManaged: (managed: boolean) => void
  adjustFcuAlt: (deltaSteps: number) => void
  toggleFcuAltStep: () => void
  setFcuAltManaged: (managed: boolean) => void
  adjustFcuVs: (delta: number) => void
  setFcuVsManaged: (managed: boolean) => void
  setNdMode: (mode: NdMode) => void
  setNdRange: (range: NdRange) => void
  adjustBaroQnh: (delta: number) => void
  // ECP actions
  pressEcpPage: (page: SdPage) => void
  pressEcpClr: () => void
  // MCDU actions
  mcduSetPage: (page: McduPage) => void
  mcduPressKey: (key: string) => void
  mcduPressLsk: (lsk: LskId) => void
  mcduScrollFpln: (delta: 1 | -1) => void
}

export type SimStore = AircraftState & SimActions

function refreshDerivedImmediate(state: AircraftState): AircraftState {
  const elec = stepElec(state, 0)
  const withElec = { ...state, elec }
  const ecam = stepEcam(withElec)
  return { ...withElec, ecam }
}

function applyBooleanToggle(
  state: AircraftState,
  path: BooleanSwitchPath,
  forceValue?: boolean,
): AircraftState {
  const nextVal = (cur: boolean) => (forceValue !== undefined ? forceValue : !cur)

  switch (path) {
    case 'elec.bat1':
      return { ...state, elec: { ...state.elec, bat1: nextVal(state.elec.bat1) } }
    case 'elec.bat2':
      return { ...state, elec: { ...state.elec, bat2: nextVal(state.elec.bat2) } }
    case 'elec.extPwr':
      return {
        ...state,
        elec: {
          ...state.elec,
          extPwr: state.elec.extPwrAvail ? nextVal(state.elec.extPwr) : false,
        },
      }
    case 'elec.gen1':
      return { ...state, elec: { ...state.elec, gen1: nextVal(state.elec.gen1) } }
    case 'elec.gen2':
      return { ...state, elec: { ...state.elec, gen2: nextVal(state.elec.gen2) } }
    case 'elec.apuGen':
      return { ...state, elec: { ...state.elec, apuGen: nextVal(state.elec.apuGen) } }
    case 'elec.busTie':
      return { ...state, elec: { ...state.elec, busTie: nextVal(state.elec.busTie) } }
    case 'elec.acEssFeedAltn':
      return {
        ...state,
        elec: { ...state.elec, acEssFeedAltn: nextVal(state.elec.acEssFeedAltn) },
      }
    case 'apu.masterSw': {
      const masterSw = nextVal(state.apu.masterSw)
      return {
        ...state,
        apu: {
          ...state.apu,
          masterSw,
          startPb: masterSw ? state.apu.startPb : false,
          starting: masterSw ? state.apu.starting : false,
          avail: masterSw ? state.apu.avail : false,
        },
      }
    }
    case 'apu.startPb': {
      if (!state.apu.masterSw) return state
      const startPb = forceValue !== undefined ? forceValue : true
      return { ...state, apu: { ...state.apu, startPb } }
    }
    case 'fuel.lTk1':
      return { ...state, fuel: { ...state.fuel, lTk1: nextVal(state.fuel.lTk1) } }
    case 'fuel.lTk2':
      return { ...state, fuel: { ...state.fuel, lTk2: nextVal(state.fuel.lTk2) } }
    case 'fuel.ctrTk1':
      return { ...state, fuel: { ...state.fuel, ctrTk1: nextVal(state.fuel.ctrTk1) } }
    case 'fuel.ctrTk2':
      return { ...state, fuel: { ...state.fuel, ctrTk2: nextVal(state.fuel.ctrTk2) } }
    case 'fuel.rTk1':
      return { ...state, fuel: { ...state.fuel, rTk1: nextVal(state.fuel.rTk1) } }
    case 'fuel.rTk2':
      return { ...state, fuel: { ...state.fuel, rTk2: nextVal(state.fuel.rTk2) } }
    case 'fuel.xFeed':
      return { ...state, fuel: { ...state.fuel, xFeed: nextVal(state.fuel.xFeed) } }
    case 'bleed.eng1Bleed':
      return {
        ...state,
        bleed: { ...state.bleed, eng1Bleed: nextVal(state.bleed.eng1Bleed) },
      }
    case 'bleed.eng2Bleed':
      return {
        ...state,
        bleed: { ...state.bleed, eng2Bleed: nextVal(state.bleed.eng2Bleed) },
      }
    case 'bleed.apuBleed':
      return {
        ...state,
        bleed: { ...state.bleed, apuBleed: nextVal(state.bleed.apuBleed) },
      }
    case 'bleed.pack1':
      return { ...state, bleed: { ...state.bleed, pack1: nextVal(state.bleed.pack1) } }
    case 'bleed.pack2':
      return { ...state, bleed: { ...state.bleed, pack2: nextVal(state.bleed.pack2) } }
    case 'engines.eng1.master':
      return {
        ...state,
        engines: {
          ...state.engines,
          eng1: { ...state.engines.eng1, master: nextVal(state.engines.eng1.master) },
        },
      }
    case 'engines.eng2.master':
      return {
        ...state,
        engines: {
          ...state.engines,
          eng2: { ...state.engines.eng2, master: nextVal(state.engines.eng2.master) },
        },
      }
    case 'fire.eng1FirePb':
      return { ...state, fire: { ...state.fire, eng1FirePb: nextVal(state.fire.eng1FirePb) } }
    case 'fire.eng1Agent1Disch':
      if (!state.fire.eng1FirePb && forceValue !== false) return state
      return {
        ...state,
        fire: { ...state.fire, eng1Agent1Disch: nextVal(state.fire.eng1Agent1Disch) },
      }
    case 'fire.eng1Agent2Disch':
      if (!state.fire.eng1FirePb && forceValue !== false) return state
      return {
        ...state,
        fire: { ...state.fire, eng1Agent2Disch: nextVal(state.fire.eng1Agent2Disch) },
      }
    case 'fire.eng2FirePb':
      return { ...state, fire: { ...state.fire, eng2FirePb: nextVal(state.fire.eng2FirePb) } }
    case 'fire.eng2Agent1Disch':
      if (!state.fire.eng2FirePb && forceValue !== false) return state
      return {
        ...state,
        fire: { ...state.fire, eng2Agent1Disch: nextVal(state.fire.eng2Agent1Disch) },
      }
    case 'fire.eng2Agent2Disch':
      if (!state.fire.eng2FirePb && forceValue !== false) return state
      return {
        ...state,
        fire: { ...state.fire, eng2Agent2Disch: nextVal(state.fire.eng2Agent2Disch) },
      }
    case 'fire.apuFirePb':
      return { ...state, fire: { ...state.fire, apuFirePb: nextVal(state.fire.apuFirePb) } }
    case 'fire.apuAgentDisch':
      if (!state.fire.apuFirePb && forceValue !== false) return state
      return {
        ...state,
        fire: { ...state.fire, apuAgentDisch: nextVal(state.fire.apuAgentDisch) },
      }
    case 'hyd.eng1Pump':
      return { ...state, hyd: { ...state.hyd, eng1Pump: nextVal(state.hyd.eng1Pump) } }
    case 'hyd.eng2Pump':
      return { ...state, hyd: { ...state.hyd, eng2Pump: nextVal(state.hyd.eng2Pump) } }
    case 'hyd.elecPump':
      return { ...state, hyd: { ...state.hyd, elecPump: nextVal(state.hyd.elecPump) } }
    case 'hyd.yelElecPump':
      return { ...state, hyd: { ...state.hyd, yelElecPump: nextVal(state.hyd.yelElecPump) } }
    case 'hyd.ptu':
      return { ...state, hyd: { ...state.hyd, ptu: nextVal(state.hyd.ptu) } }
    case 'flight.parkBrk':
      return {
        ...state,
        flight: { ...state.flight, parkBrk: nextVal(state.flight.parkBrk) },
      }
    case 'fcu.ap1': {
      const ap1 = !state.flight.onGround ? nextVal(state.fcu.ap1) : nextVal(state.fcu.ap1)
      return { ...state, fcu: { ...state.fcu, ap1 } }
    }
    case 'fcu.ap2':
      return { ...state, fcu: { ...state.fcu, ap2: nextVal(state.fcu.ap2) } }
    case 'fcu.athr':
      return { ...state, fcu: { ...state.fcu, athr: nextVal(state.fcu.athr) } }
    case 'fcu.loc':
      return { ...state, fcu: { ...state.fcu, loc: nextVal(state.fcu.loc) } }
    case 'fcu.appr':
      return { ...state, fcu: { ...state.fcu, appr: nextVal(state.fcu.appr) } }
    case 'fcu.exped':
      return { ...state, fcu: { ...state.fcu, exped: nextVal(state.fcu.exped) } }
    case 'fcu.fd':
      return { ...state, fcu: { ...state.fcu, fd: nextVal(state.fcu.fd) } }
    case 'fcu.ls':
      return { ...state, fcu: { ...state.fcu, ls: nextVal(state.fcu.ls) } }
    case 'fcu.efisWpt':
      return { ...state, fcu: { ...state.fcu, efisWpt: nextVal(state.fcu.efisWpt) } }
    case 'fcu.efisArpt':
      return { ...state, fcu: { ...state.fcu, efisArpt: nextVal(state.fcu.efisArpt) } }
    case 'fcu.efisCstr':
      return { ...state, fcu: { ...state.fcu, efisCstr: nextVal(state.fcu.efisCstr) } }
    case 'fcu.baroStd':
      return { ...state, fcu: { ...state.fcu, baroStd: nextVal(state.fcu.baroStd) } }
    case 'overhead.fltCtl.elac1':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          fltCtl: { ...state.overhead.fltCtl, elac1: nextVal(state.overhead.fltCtl.elac1) },
        },
      }
    case 'overhead.fltCtl.sec1':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          fltCtl: { ...state.overhead.fltCtl, sec1: nextVal(state.overhead.fltCtl.sec1) },
        },
      }
    case 'overhead.fltCtl.fac1':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          fltCtl: { ...state.overhead.fltCtl, fac1: nextVal(state.overhead.fltCtl.fac1) },
        },
      }
    case 'overhead.fltCtl.elac2':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          fltCtl: { ...state.overhead.fltCtl, elac2: nextVal(state.overhead.fltCtl.elac2) },
        },
      }
    case 'overhead.fltCtl.sec2':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          fltCtl: { ...state.overhead.fltCtl, sec2: nextVal(state.overhead.fltCtl.sec2) },
        },
      }
    case 'overhead.fltCtl.fac2':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          fltCtl: { ...state.overhead.fltCtl, fac2: nextVal(state.overhead.fltCtl.fac2) },
        },
      }
    case 'overhead.extLt.beacon':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          extLt: { ...state.overhead.extLt, beacon: nextVal(state.overhead.extLt.beacon) },
        },
      }
    case 'overhead.extLt.wing':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          extLt: { ...state.overhead.extLt, wing: nextVal(state.overhead.extLt.wing) },
        },
      }
    case 'overhead.extLt.navLogo':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          extLt: { ...state.overhead.extLt, navLogo: nextVal(state.overhead.extLt.navLogo) },
        },
      }
    case 'overhead.extLt.rwyTurnoff':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          extLt: {
            ...state.overhead.extLt,
            rwyTurnoff: nextVal(state.overhead.extLt.rwyTurnoff),
          },
        },
      }
    case 'overhead.extLt.landL':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          extLt: { ...state.overhead.extLt, landL: nextVal(state.overhead.extLt.landL) },
        },
      }
    case 'overhead.extLt.landR':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          extLt: { ...state.overhead.extLt, landR: nextVal(state.overhead.extLt.landR) },
        },
      }
    case 'overhead.signs.seatBelts':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          signs: {
            ...state.overhead.signs,
            seatBelts: nextVal(state.overhead.signs.seatBelts),
          },
        },
      }
    case 'overhead.signs.noSmoking':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          signs: {
            ...state.overhead.signs,
            noSmoking: nextVal(state.overhead.signs.noSmoking),
          },
        },
      }
    case 'overhead.antiIce.wing':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          antiIce: { ...state.overhead.antiIce, wing: nextVal(state.overhead.antiIce.wing) },
        },
      }
    case 'overhead.antiIce.eng1':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          antiIce: { ...state.overhead.antiIce, eng1: nextVal(state.overhead.antiIce.eng1) },
        },
      }
    case 'overhead.antiIce.eng2':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          antiIce: { ...state.overhead.antiIce, eng2: nextVal(state.overhead.antiIce.eng2) },
        },
      }
    case 'overhead.antiIce.probeHeat':
      return {
        ...state,
        overhead: {
          ...state.overhead,
          antiIce: {
            ...state.overhead.antiIce,
            probeHeat: nextVal(state.overhead.antiIce.probeHeat),
          },
        },
      }
  }
}

function handleMcduLsk(state: AircraftState, lsk: LskId): AircraftState {
  const mcdu = state.mcdu
  const sp = mcdu.scratchpad.trim()

  const formatErr = (): AircraftState => ({
    ...state,
    mcdu: { ...mcdu, scratchpad: 'FORMAT ERROR', scratchpadIsError: true },
  })

  if (mcdu.page === 'INIT') {
    if (lsk === '1R') {
      if (!/^[A-Z0-9]{4}\/[A-Z0-9]{4}$/.test(sp)) return formatErr()
      const [orig, dest] = sp.split('/')
      const nextWpts = [...mcdu.waypoints]
      if (NAV_WAYPOINT_DB[orig] && nextWpts.length > 0) {
        nextWpts[0] = {
          ...nextWpts[0],
          ident: orig,
          lat: NAV_WAYPOINT_DB[orig].lat,
          lon: NAV_WAYPOINT_DB[orig].lon,
        }
      }
      if (NAV_WAYPOINT_DB[dest] && nextWpts.length > 1) {
        nextWpts[nextWpts.length - 1] = {
          ...nextWpts[nextWpts.length - 1],
          ident: dest,
          lat: NAV_WAYPOINT_DB[dest].lat,
          lon: NAV_WAYPOINT_DB[dest].lon,
        }
      }
      return {
        ...state,
        mcdu: {
          ...mcdu,
          fromTo: sp,
          waypoints: nextWpts,
          scratchpad: '',
          scratchpadIsError: false,
        },
      }
    }
    if (lsk === '3L') {
      if (!/^[A-Z0-9]{2,8}$/.test(sp)) return formatErr()
      return {
        ...state,
        mcdu: { ...mcdu, fltNbr: sp, scratchpad: '', scratchpadIsError: false },
      }
    }
    if (lsk === '5L') {
      const ci = Number(sp)
      if (!Number.isInteger(ci) || ci < 0 || ci > 999 || sp === '') return formatErr()
      return {
        ...state,
        mcdu: { ...mcdu, costIndex: ci, scratchpad: '', scratchpadIsError: false },
      }
    }
    if (lsk === '6L') {
      const cleaned = sp.startsWith('FL') ? sp.slice(2) : sp
      const fl = Number(cleaned)
      if (!Number.isInteger(fl) || fl < 10 || fl > 410 || cleaned === '') return formatErr()
      return {
        ...state,
        mcdu: { ...mcdu, crzFl: fl, scratchpad: '', scratchpadIsError: false },
      }
    }
    return state
  }

  if (mcdu.page === 'PERF') {
    if (lsk === '1L' || lsk === '2L' || lsk === '3L') {
      const spd = Number(sp)
      if (!Number.isInteger(spd) || spd < 95 || spd > 215 || sp === '') return formatErr()
      const field = lsk === '1L' ? 'v1' : lsk === '2L' ? 'vr' : 'v2'
      return {
        ...state,
        mcdu: { ...mcdu, [field]: spd, scratchpad: '', scratchpadIsError: false },
      }
    }
    if (lsk === '3R') {
      if (!/^[123]\/(UP|DN)?\d(\.\d)?$/.test(sp)) return formatErr()
      const flapNum = Number(sp[0]) as FlapSetting
      return {
        ...state,
        flight: state.flight.onGround ? { ...state.flight, flaps: flapNum } : state.flight,
        mcdu: { ...mcdu, flapsThs: sp, scratchpad: '', scratchpadIsError: false },
      }
    }
    if (lsk === '4R') {
      const cleaned = sp.startsWith('+') ? sp.slice(1) : sp
      const temp = Number(cleaned)
      if (!Number.isInteger(temp) || temp < 15 || temp > 75 || cleaned === '') return formatErr()
      return {
        ...state,
        mcdu: { ...mcdu, flexTemp: temp, scratchpad: '', scratchpadIsError: false },
      }
    }
    return state
  }

  if (mcdu.page === 'FPLN') {
    const leftSlots: LskId[] = ['1L', '2L', '3L', '4L', '5L']
    const rightSlots: LskId[] = ['1R', '2R', '3R', '4R', '5R']
    const baseOffset = Math.max(0, mcdu.planCenterIndex - 1)

    const leftIdx = leftSlots.indexOf(lsk)
    if (leftIdx !== -1) {
      const wpIndex = baseOffset + leftIdx
      if (sp === 'CLR') {
        if (wpIndex >= 0 && wpIndex < mcdu.waypoints.length && mcdu.waypoints.length > 2) {
          const nextWpts = mcdu.waypoints.filter((_, idx) => idx !== wpIndex)
          const nextActive = Math.min(mcdu.activeWptIndex, nextWpts.length - 1)
          return {
            ...state,
            mcdu: {
              ...mcdu,
              waypoints: nextWpts,
              activeWptIndex: nextActive,
              planCenterIndex: Math.min(mcdu.planCenterIndex, nextWpts.length - 1),
              scratchpad: '',
              scratchpadIsError: false,
            },
          }
        }
        return {
          ...state,
          mcdu: { ...mcdu, scratchpad: 'NOT ALLOWED', scratchpadIsError: true },
        }
      }

      if (sp === '') {
        // Empty scratchpad + LSK copies waypoint ident to scratchpad
        const existing = mcdu.waypoints[wpIndex]
        if (existing) {
          return {
            ...state,
            mcdu: { ...mcdu, scratchpad: existing.ident, scratchpadIsError: false },
          }
        }
        return state
      }

      if (!/^[A-Z0-9]{2,5}$/.test(sp)) return formatErr()
      const known = NAV_WAYPOINT_DB[sp]
      const insertAt = Math.min(wpIndex, mcdu.waypoints.length)
      const prevWp = mcdu.waypoints[Math.max(0, insertAt - 1)]
      const nextWp = mcdu.waypoints[Math.min(mcdu.waypoints.length - 1, insertAt)]
      const newWp: Waypoint = {
        ident: sp,
        lat: known ? known.lat : Number(((prevWp.lat + nextWp.lat) * 0.5).toFixed(4)),
        lon: known ? known.lon : Number(((prevWp.lon + nextWp.lon) * 0.5).toFixed(4)),
        spdCstr: 250,
        altCstr: 10000,
      }
      const nextWpts = [...mcdu.waypoints]
      nextWpts.splice(insertAt, 0, newWp)
      return {
        ...state,
        mcdu: {
          ...mcdu,
          waypoints: nextWpts,
          scratchpad: '',
          scratchpadIsError: false,
        },
      }
    }

    const rightIdx = rightSlots.indexOf(lsk)
    if (rightIdx !== -1) {
      const wpIndex = baseOffset + rightIdx
      const targetWp = mcdu.waypoints[wpIndex]
      if (!targetWp) return state
      const match = /^(\d{3})?\/(\d{3,5}|FL\d{2,3})?$/.exec(sp)
      if (!match || (match[1] === undefined && match[2] === undefined)) return formatErr()
      const spdCstr = match[1] ? Number(match[1]) : targetWp.spdCstr
      let altCstr = targetWp.altCstr
      if (match[2]) {
        altCstr = match[2].startsWith('FL')
          ? Number(match[2].slice(2)) * 100
          : Number(match[2])
      }
      const nextWpts = mcdu.waypoints.map((w, idx) =>
        idx === wpIndex ? { ...w, spdCstr, altCstr } : w,
      )
      return {
        ...state,
        mcdu: {
          ...mcdu,
          waypoints: nextWpts,
          scratchpad: '',
          scratchpadIsError: false,
        },
      }
    }

    if (lsk === '6R') {
      // Sequence to next waypoint (DIR TO next)
      const nextActive = Math.min(mcdu.waypoints.length - 1, mcdu.activeWptIndex + 1)
      return {
        ...state,
        mcdu: { ...mcdu, activeWptIndex: nextActive },
      }
    }
  }

  return state
}

export function createSimStore(initialPreset: PresetId = 'COLD_AND_DARK') {
  return createStore<SimStore>()((set) => ({
    ...createPresetState(initialPreset, 'SPLIT'),

    tick: (dt = DEFAULT_DT) =>
      set((state) => (state.paused ? state : stepAircraft(state, dt))),

    advanceTicks: (count, dt = DEFAULT_DT) =>
      set((state) => {
        let cur: AircraftState = state
        for (let i = 0; i < count; i += 1) {
          cur = stepAircraft(cur, dt)
        }
        return cur
      }),

    setView: (view) => set({ activeView: view }),

    loadPreset: (preset) =>
      set((state) => createPresetState(preset, state.activeView)),

    setPaused: (paused) => set({ paused }),

    togglePaused: () => set((state) => ({ paused: !state.paused })),

    resetSim: () =>
      set((state) => createPresetState(state.activePreset, state.activeView)),

    toggleFailure: (failure) =>
      set((state) => {
        const nextActive = !state.failures[failure]
        const nextFailures = { ...state.failures, [failure]: nextActive }
        const clearedAlertIds = state.ecam.clearedAlertIds.filter((id) => {
          if (failure === 'gen1Fault' && id === 'ELEC_GEN_1_FAULT') return false
          if (failure === 'hydGLoPr' && id === 'HYD_G_LO_PR') return false
          if (failure === 'bleed1Fault' && id === 'BLEED_1_FAULT') return false
          return true
        })
        return refreshDerivedImmediate({
          ...state,
          failures: nextFailures,
          ecam: { ...state.ecam, clearedAlertIds },
        })
      }),

    setFailure: (failure, active) =>
      set((state) => {
        const nextFailures = { ...state.failures, [failure]: active }
        const clearedAlertIds = active
          ? state.ecam.clearedAlertIds.filter((id) => {
              if (failure === 'gen1Fault' && id === 'ELEC_GEN_1_FAULT') return false
              if (failure === 'hydGLoPr' && id === 'HYD_G_LO_PR') return false
              if (failure === 'bleed1Fault' && id === 'BLEED_1_FAULT') return false
              return true
            })
          : state.ecam.clearedAlertIds
        return refreshDerivedImmediate({
          ...state,
          failures: nextFailures,
          ecam: { ...state.ecam, clearedAlertIds },
        })
      }),

    toggleSwitch: (path, forceValue) =>
      set((state) => refreshDerivedImmediate(applyBooleanToggle(state, path, forceValue))),

    setIrMode: (unit, mode) =>
      set((state) => {
        const adirs = { ...state.adirs }
        if (unit === 1) {
          adirs.ir1 = mode
          if (mode === 'OFF') {
            adirs.align1Timer = 0
            adirs.aligned1 = false
          }
        } else if (unit === 2) {
          adirs.ir2 = mode
          if (mode === 'OFF') {
            adirs.align2Timer = 0
            adirs.aligned2 = false
          }
        } else {
          adirs.ir3 = mode
          if (mode === 'OFF') {
            adirs.align3Timer = 0
            adirs.aligned3 = false
          }
        }
        adirs.hdgValid = adirs.aligned1 || adirs.aligned2 || adirs.aligned3
        adirs.attValid = adirs.hdgValid
        return refreshDerivedImmediate({ ...state, adirs })
      }),

    setXBleed: (mode) =>
      set((state) => refreshDerivedImmediate({ ...state, bleed: { ...state.bleed, xBleed: mode } })),

    setEngMode: (mode) =>
      set((state) =>
        refreshDerivedImmediate({ ...state, engines: { ...state.engines, engMode: mode } }),
      ),

    setThrustDetent: (engine, detent) =>
      set((state) => {
        const eng1 =
          engine === 1 || engine === 'BOTH'
            ? { ...state.engines.eng1, thrustLever: detent }
            : state.engines.eng1
        const eng2 =
          engine === 2 || engine === 'BOTH'
            ? { ...state.engines.eng2, thrustLever: detent }
            : state.engines.eng2
        return refreshDerivedImmediate({
          ...state,
          engines: { ...state.engines, eng1, eng2 },
        })
      }),

    setFlaps: (flaps) =>
      set((state) =>
        refreshDerivedImmediate({ ...state, flight: { ...state.flight, flaps } }),
      ),

    setSpeedbrake: (speedbrake) =>
      set((state) => ({ ...state, flight: { ...state.flight, speedbrake } })),

    setStrobeMode: (strobe) =>
      set((state) => ({
        ...state,
        overhead: {
          ...state.overhead,
          extLt: { ...state.overhead.extLt, strobe },
        },
      })),

    setNoseLightMode: (nose) =>
      set((state) => ({
        ...state,
        overhead: {
          ...state.overhead,
          extLt: { ...state.overhead.extLt, nose },
        },
      })),

    setEmerExitLightMode: (emerExitLt) =>
      set((state) => ({
        ...state,
        overhead: {
          ...state.overhead,
          signs: { ...state.overhead.signs, emerExitLt },
        },
      })),

    adjustFcuSpd: (delta) =>
      set((state) => ({
        ...state,
        fcu: {
          ...state.fcu,
          spd: Math.max(100, Math.min(350, state.fcu.spd + delta)),
        },
      })),

    setFcuSpdManaged: (spdManaged) =>
      set((state) => ({ ...state, fcu: { ...state.fcu, spdManaged } })),

    adjustFcuHdg: (delta) =>
      set((state) => ({
        ...state,
        fcu: {
          ...state.fcu,
          hdg: (((state.fcu.hdg + delta) % 360) + 360) % 360,
        },
      })),

    setFcuHdgManaged: (hdgManaged) =>
      set((state) => ({ ...state, fcu: { ...state.fcu, hdgManaged } })),

    adjustFcuAlt: (deltaSteps) =>
      set((state) => ({
        ...state,
        fcu: {
          ...state.fcu,
          alt: Math.max(100, Math.min(39000, state.fcu.alt + deltaSteps * state.fcu.altStep)),
        },
      })),

    toggleFcuAltStep: () =>
      set((state) => ({
        ...state,
        fcu: {
          ...state.fcu,
          altStep: state.fcu.altStep === 100 ? 1000 : 100,
        },
      })),

    setFcuAltManaged: (altManaged) =>
      set((state) => ({ ...state, fcu: { ...state.fcu, altManaged } })),

    adjustFcuVs: (delta) =>
      set((state) => ({
        ...state,
        fcu: {
          ...state.fcu,
          vs: Math.max(-6000, Math.min(6000, state.fcu.vs + delta)),
          vsManaged: false,
        },
      })),

    setFcuVsManaged: (vsManaged) =>
      set((state) => ({
        ...state,
        fcu: { ...state.fcu, vsManaged, vs: vsManaged ? 0 : state.flight.vs },
      })),

    setNdMode: (ndMode) =>
      set((state) => ({ ...state, fcu: { ...state.fcu, ndMode } })),

    setNdRange: (ndRange) =>
      set((state) => ({ ...state, fcu: { ...state.fcu, ndRange } })),

    adjustBaroQnh: (delta) =>
      set((state) => ({
        ...state,
        fcu: {
          ...state.fcu,
          baroQnh: Math.max(950, Math.min(1050, state.fcu.baroQnh + delta)),
          baroStd: false,
        },
      })),

    pressEcpPage: (page) =>
      set((state) => {
        const manualSdPage = state.ecam.manualSdPage === page ? null : page
        return refreshDerivedImmediate({
          ...state,
          ecam: { ...state.ecam, manualSdPage },
        })
      }),

    pressEcpClr: () =>
      set((state) => {
        const firstAmber = state.ecam.alerts.find((a) => a.severity === 'AMBER')
        if (firstAmber) {
          return refreshDerivedImmediate({
            ...state,
            ecam: {
              ...state.ecam,
              clearedAlertIds: [...state.ecam.clearedAlertIds, firstAmber.id],
            },
          })
        }
        if (state.ecam.manualSdPage === 'STS') {
          return refreshDerivedImmediate({
            ...state,
            ecam: { ...state.ecam, manualSdPage: null },
          })
        }
        return state
      }),

    mcduSetPage: (page) =>
      set((state) => ({ ...state, mcdu: { ...state.mcdu, page } })),

    mcduPressKey: (key) =>
      set((state) => {
        const mcdu = state.mcdu
        if (key === 'CLR') {
          if (mcdu.scratchpadIsError) {
            return { ...state, mcdu: { ...mcdu, scratchpad: '', scratchpadIsError: false } }
          }
          if (mcdu.scratchpad.length === 0) {
            return { ...state, mcdu: { ...mcdu, scratchpad: 'CLR', scratchpadIsError: false } }
          }
          if (mcdu.scratchpad === 'CLR') {
            return { ...state, mcdu: { ...mcdu, scratchpad: '', scratchpadIsError: false } }
          }
          return {
            ...state,
            mcdu: { ...mcdu, scratchpad: mcdu.scratchpad.slice(0, -1), scratchpadIsError: false },
          }
        }
        const char = key === 'SP' || key === 'OVFY' ? ' ' : key
        if (mcdu.scratchpadIsError || mcdu.scratchpad === 'CLR') {
          return {
            ...state,
            mcdu: { ...mcdu, scratchpad: char.slice(0, 22), scratchpadIsError: false },
          }
        }
        if (mcdu.scratchpad.length >= 22) return state
        return {
          ...state,
          mcdu: { ...mcdu, scratchpad: mcdu.scratchpad + char, scratchpadIsError: false },
        }
      }),

    mcduPressLsk: (lsk) => set((state) => handleMcduLsk(state, lsk)),

    mcduScrollFpln: (delta) =>
      set((state) => {
        const maxIdx = Math.max(0, state.mcdu.waypoints.length - 1)
        const nextIdx = Math.max(0, Math.min(maxIdx, state.mcdu.planCenterIndex + delta))
        return { ...state, mcdu: { ...state.mcdu, planCenterIndex: nextIdx } }
      }),
  }))
}

export const simStore = createSimStore('COLD_AND_DARK')
