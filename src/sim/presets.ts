import { stepEcam } from './systems/ecam'
import { stepElec } from './systems/elec'
import type { AircraftState, CockpitView, PresetId, Waypoint } from './types'

export const DEFAULT_ROUTE: Waypoint[] = [
  { ident: 'LEVC', lat: 39.4893, lon: -0.4816, altCstr: 0, spdCstr: 180 },
  { ident: 'CLS', lat: 39.78, lon: -0.18, altCstr: 6000, spdCstr: 250 },
  { ident: 'VILNA', lat: 40.55, lon: 0.65, altCstr: 18000, spdCstr: 280 },
  { ident: 'LEBL', lat: 41.2974, lon: 2.0833, altCstr: 2000, spdCstr: 210 },
]

export const NAV_WAYPOINT_DB: Record<string, { lat: number; lon: number }> = {
  LEVC: { lat: 39.4893, lon: -0.4816 },
  CLS: { lat: 39.78, lon: -0.18 },
  VILNA: { lat: 40.55, lon: 0.65 },
  LEBL: { lat: 41.2974, lon: 2.0833 },
  VLC: { lat: 39.485, lon: -0.483 },
  CASPE: { lat: 41.23, lon: -0.04 },
  BCN: { lat: 41.307, lon: 2.108 },
  SABAD: { lat: 41.52, lon: 2.105 },
  REUS: { lat: 41.147, lon: 1.167 },
  TORTU: { lat: 40.81, lon: 0.52 },
  CASTI: { lat: 40.02, lon: 0.02 },
  LEMD: { lat: 40.4719, lon: -3.5626 },
  LEAL: { lat: 38.2822, lon: -0.5582 },
  LEPA: { lat: 39.5517, lon: 2.7388 },
}

function createColdAndDarkBase(view: CockpitView): AircraftState {
  const base: AircraftState = {
    activeView: view,
    activePreset: 'COLD_AND_DARK',
    paused: false,
    simTime: 0,
    tickCount: 0,
    elec: {
      bat1: false,
      bat2: false,
      extPwr: false,
      gen1: true,
      gen2: true,
      apuGen: true,
      busTie: true,
      acEssFeedAltn: false,
      bat1Volts: 28.0,
      bat2Volts: 28.0,
      extPwrAvail: true,
      gen1Online: false,
      gen2Online: false,
      apuGenOnline: false,
      extPwrOnline: false,
      dcBat: false,
      dcEss: false,
      dc1: false,
      dc2: false,
      ac1: false,
      ac2: false,
      acEss: false,
      duPowered: false,
    },
    apu: {
      masterSw: false,
      startPb: false,
      flapProgress: 0,
      flapOpen: false,
      starting: false,
      n: 0,
      egt: 22,
      avail: false,
    },
    fuel: {
      left: 3200,
      center: 1500,
      right: 3200,
      totalFob: 7900,
      lTk1: false,
      lTk2: false,
      ctrTk1: false,
      ctrTk2: false,
      rTk1: false,
      rTk2: false,
      xFeed: false,
      leftSideFed: false,
      rightSideFed: false,
    },
    bleed: {
      eng1Bleed: true,
      eng2Bleed: true,
      apuBleed: false,
      xBleed: 'AUTO',
      pack1: true,
      pack2: true,
      xBleedOpen: false,
      leftDuctPsi: 0,
      rightDuctPsi: 0,
      pack1Flow: false,
      pack2Flow: false,
    },
    engines: {
      engMode: 'NORM',
      eng1: {
        master: false,
        thrustLever: 'IDLE',
        n1: 0,
        n2: 0,
        egt: 22,
        ff: 0,
        ignition: false,
        starting: false,
        stabilized: false,
        reverser: false,
      },
      eng2: {
        master: false,
        thrustLever: 'IDLE',
        n1: 0,
        n2: 0,
        egt: 22,
        ff: 0,
        ignition: false,
        starting: false,
        stabilized: false,
        reverser: false,
      },
    },
    fire: {
      eng1FirePb: false,
      eng1Agent1Disch: false,
      eng1Agent2Disch: false,
      eng2FirePb: false,
      eng2Agent1Disch: false,
      eng2Agent2Disch: false,
      apuFirePb: false,
      apuAgentDisch: false,
    },
    hyd: {
      eng1Pump: true,
      eng2Pump: true,
      elecPump: true,
      yelElecPump: false,
      ptu: true,
      greenPsi: 0,
      bluePsi: 0,
      yellowPsi: 0,
    },
    adirs: {
      ir1: 'OFF',
      ir2: 'OFF',
      ir3: 'OFF',
      align1Timer: 0,
      align2Timer: 0,
      align3Timer: 0,
      aligned1: false,
      aligned2: false,
      aligned3: false,
      attValid: false,
      hdgValid: false,
    },
    failures: {
      eng1Fire: false,
      gen1Fault: false,
      hydGLoPr: false,
      bleed1Fault: false,
    },
    ecam: {
      memos: [],
      alerts: [],
      inopSystems: [],
      clearedAlertIds: [],
      manualSdPage: null,
      activeSdPage: 'ELEC',
    },
    fcu: {
      spd: 210,
      spdManaged: true,
      hdg: 41,
      hdgManaged: true,
      alt: 7000,
      altStep: 1000,
      altManaged: true,
      vs: 1800,
      vsManaged: true,
      ap1: false,
      ap2: false,
      athr: false,
      loc: false,
      appr: false,
      exped: false,
      fd: true,
      ls: false,
      ndMode: 'ARC',
      ndRange: 40,
      efisWpt: true,
      efisArpt: true,
      efisCstr: false,
      baroQnh: 1013,
      baroStd: false,
    },
    flight: {
      ias: 0,
      tas: 0,
      gs: 0,
      mach: 0,
      alt: 0,
      vs: 0,
      pitch: 0,
      roll: 0,
      hdg: 41,
      lat: 39.4893,
      lon: -0.4816,
      onGround: true,
      windDir: 65,
      windSpd: 10,
      flaps: 0,
      speedbrake: 0,
      parkBrk: true,
      athrCmdN1: 55,
      fma: {
        col1Thr: '',
        col2Vert: '',
        col3Lat: '',
        col4Appr: '',
        col5Ap: '',
        col5Fd: '1FD2',
        col5Athr: '',
      },
    },
    mcdu: {
      page: 'INIT',
      scratchpad: '',
      scratchpadIsError: false,
      fromTo: 'LEVC/LEBL',
      fltNbr: 'IBE320',
      costIndex: 35,
      crzFl: 240,
      v1: 138,
      vr: 142,
      v2: 146,
      flapsThs: '1/UP0.2',
      flexTemp: 52,
      waypoints: DEFAULT_ROUTE.map((wp) => ({ ...wp })),
      activeWptIndex: 1,
      planCenterIndex: 1,
    },
    overhead: {
      fltCtl: {
        elac1: true,
        sec1: true,
        fac1: true,
        elac2: true,
        sec2: true,
        fac2: true,
      },
      extLt: {
        strobe: 'OFF',
        beacon: false,
        wing: false,
        navLogo: false,
        rwyTurnoff: false,
        landL: false,
        landR: false,
        nose: 'OFF',
      },
      signs: {
        seatBelts: false,
        noSmoking: false,
        emerExitLt: 'OFF',
      },
      antiIce: {
        wing: false,
        eng1: false,
        eng2: false,
        probeHeat: false,
      },
    },
  }

  base.elec = stepElec(base, 0)
  base.ecam = stepEcam(base)
  return base
}

export function createPresetState(
  preset: PresetId,
  view: CockpitView = 'SPLIT',
): AircraftState {
  const base = createColdAndDarkBase(view)
  base.activePreset = preset

  if (preset === 'COLD_AND_DARK') {
    return base
  }

  // Common setup for APU_RUNNING and READY_FOR_TAXI: batteries, ADIRS aligned, lights & signs
  base.elec.bat1 = true
  base.elec.bat2 = true
  base.adirs = {
    ir1: 'NAV',
    ir2: 'NAV',
    ir3: 'NAV',
    align1Timer: 5,
    align2Timer: 5,
    align3Timer: 5,
    aligned1: true,
    aligned2: true,
    aligned3: true,
    attValid: true,
    hdgValid: true,
  }
  base.overhead.extLt.navLogo = true
  base.overhead.signs = {
    seatBelts: true,
    noSmoking: true,
    emerExitLt: 'ARM',
  }

  if (preset === 'APU_RUNNING') {
    base.apu = {
      masterSw: true,
      startPb: false,
      flapProgress: 1,
      flapOpen: true,
      starting: false,
      n: 100,
      egt: 410,
      avail: true,
    }
    base.bleed.apuBleed = true
    base.bleed.xBleedOpen = true
    base.bleed.leftDuctPsi = 38
    base.bleed.rightDuctPsi = 38
    base.bleed.pack1Flow = true
    base.bleed.pack2Flow = true
    base.fuel.lTk1 = true
    base.fuel.lTk2 = true
    base.fuel.ctrTk1 = true
    base.fuel.ctrTk2 = true
    base.fuel.rTk1 = true
    base.fuel.rTk2 = true
    base.fuel.leftSideFed = true
    base.fuel.rightSideFed = true
    base.hyd.bluePsi = 3000
    base.elec = stepElec(base, 0)
    base.ecam = stepEcam(base)
    return base
  }

  // READY_FOR_TAXI: Both CFM56-5B engines stabilized at IDLE, Flaps 1, Parking Brake released, APU off
  base.fuel.lTk1 = true
  base.fuel.lTk2 = true
  base.fuel.ctrTk1 = true
  base.fuel.ctrTk2 = true
  base.fuel.rTk1 = true
  base.fuel.rTk2 = true
  base.fuel.leftSideFed = true
  base.fuel.rightSideFed = true

  base.engines = {
    engMode: 'NORM',
    eng1: {
      master: true,
      thrustLever: 'IDLE',
      n1: 19.5,
      n2: 58.0,
      egt: 410,
      ff: 280,
      ignition: false,
      starting: false,
      stabilized: true,
      reverser: false,
    },
    eng2: {
      master: true,
      thrustLever: 'IDLE',
      n1: 19.5,
      n2: 58.0,
      egt: 410,
      ff: 280,
      ignition: false,
      starting: false,
      stabilized: true,
      reverser: false,
    },
  }

  base.bleed.leftDuctPsi = 38
  base.bleed.rightDuctPsi = 38
  base.bleed.pack1Flow = true
  base.bleed.pack2Flow = true

  base.hyd.greenPsi = 3000
  base.hyd.bluePsi = 3000
  base.hyd.yellowPsi = 3000

  base.flight.flaps = 1
  base.flight.parkBrk = false

  base.overhead.extLt = {
    strobe: 'AUTO',
    beacon: true,
    wing: false,
    navLogo: true,
    rwyTurnoff: true,
    landL: true,
    landR: true,
    nose: 'TAXI',
  }

  base.elec = stepElec(base, 0)
  base.ecam = stepEcam(base)
  return base
}
