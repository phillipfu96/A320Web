export type CockpitView = 'OVERHEAD' | 'MAIN' | 'PEDESTAL' | 'SPLIT'

export type PresetId = 'COLD_AND_DARK' | 'APU_RUNNING' | 'READY_FOR_TAXI'

export type FailureId = 'eng1Fire' | 'gen1Fault' | 'hydGLoPr' | 'bleed1Fault'

export type IrMode = 'OFF' | 'NAV' | 'ATT'

export type XBleedMode = 'SHUT' | 'AUTO' | 'OPEN'

export type EngMode = 'CRANK' | 'NORM' | 'IGN/START'

export type ThrustDetent = 'REV' | 'IDLE' | 'CL' | 'FLX' | 'TOGA'

export type FlapSetting = 0 | 1 | 2 | 3 | 4

export type SpeedbrakeSetting = 0 | 0.25 | 0.5 | 1

export type NdMode = 'ARC' | 'NAV' | 'PLAN'

export type NdRange = 10 | 20 | 40 | 80 | 160 | 320

export type SdPage = 'ENG' | 'BLEED' | 'ELEC' | 'HYD' | 'FUEL' | 'APU' | 'STS'

export type McduPage = 'INIT' | 'FPLN' | 'PERF' | 'PROG'

export type LskId =
  | '1L'
  | '2L'
  | '3L'
  | '4L'
  | '5L'
  | '6L'
  | '1R'
  | '2R'
  | '3R'
  | '4R'
  | '5R'
  | '6R'

export interface ElecState {
  // Switches
  bat1: boolean
  bat2: boolean
  extPwr: boolean
  gen1: boolean
  gen2: boolean
  apuGen: boolean
  busTie: boolean
  acEssFeedAltn: boolean
  // Voltages & availability
  bat1Volts: number
  bat2Volts: number
  extPwrAvail: boolean
  // Active source statuses
  gen1Online: boolean
  gen2Online: boolean
  apuGenOnline: boolean
  extPwrOnline: boolean
  // Computed buses
  dcBat: boolean
  dcEss: boolean
  dc1: boolean
  dc2: boolean
  ac1: boolean
  ac2: boolean
  acEss: boolean
  duPowered: boolean
}

export interface ApuState {
  masterSw: boolean
  startPb: boolean
  flapProgress: number
  flapOpen: boolean
  starting: boolean
  n: number
  egt: number
  avail: boolean
}

export interface FuelState {
  // Tank quantities in kg
  left: number
  center: number
  right: number
  totalFob: number
  // Pump & valve switches
  lTk1: boolean
  lTk2: boolean
  ctrTk1: boolean
  ctrTk2: boolean
  rTk1: boolean
  rTk2: boolean
  xFeed: boolean
  // Computed engine supply lines
  leftSideFed: boolean
  rightSideFed: boolean
}

export interface BleedState {
  eng1Bleed: boolean
  eng2Bleed: boolean
  apuBleed: boolean
  xBleed: XBleedMode
  pack1: boolean
  pack2: boolean
  // Computed pneumatics
  xBleedOpen: boolean
  leftDuctPsi: number
  rightDuctPsi: number
  pack1Flow: boolean
  pack2Flow: boolean
}

export interface SingleEngineState {
  master: boolean
  thrustLever: ThrustDetent
  n1: number
  n2: number
  egt: number
  ff: number
  ignition: boolean
  starting: boolean
  stabilized: boolean
  reverser: boolean
}

export interface EnginesState {
  engMode: EngMode
  eng1: SingleEngineState
  eng2: SingleEngineState
}

export interface FireState {
  eng1FirePb: boolean
  eng1Agent1Disch: boolean
  eng1Agent2Disch: boolean
  eng2FirePb: boolean
  eng2Agent1Disch: boolean
  eng2Agent2Disch: boolean
  apuFirePb: boolean
  apuAgentDisch: boolean
}

export interface HydState {
  eng1Pump: boolean
  eng2Pump: boolean
  elecPump: boolean
  yelElecPump: boolean
  ptu: boolean
  greenPsi: number
  bluePsi: number
  yellowPsi: number
}

export interface AdirsState {
  ir1: IrMode
  ir2: IrMode
  ir3: IrMode
  align1Timer: number
  align2Timer: number
  align3Timer: number
  aligned1: boolean
  aligned2: boolean
  aligned3: boolean
  attValid: boolean
  hdgValid: boolean
}

export interface FailureState {
  eng1Fire: boolean
  gen1Fault: boolean
  hydGLoPr: boolean
  bleed1Fault: boolean
}

export interface EcamAlert {
  id: string
  severity: 'RED' | 'AMBER'
  title: string
  actions: string[]
  relatedPage: SdPage
}

export interface EcamState {
  memos: string[]
  alerts: EcamAlert[]
  inopSystems: string[]
  clearedAlertIds: string[]
  manualSdPage: SdPage | null
  activeSdPage: SdPage
}

export interface FcuState {
  spd: number
  spdManaged: boolean
  hdg: number
  hdgManaged: boolean
  alt: number
  altStep: 100 | 1000
  altManaged: boolean
  vs: number
  vsManaged: boolean
  ap1: boolean
  ap2: boolean
  athr: boolean
  loc: boolean
  appr: boolean
  exped: boolean
  fd: boolean
  ls: boolean
  ndMode: NdMode
  ndRange: NdRange
  efisWpt: boolean
  efisArpt: boolean
  efisCstr: boolean
  baroQnh: number
  baroStd: boolean
}

export interface FmaState {
  col1Thr: string
  col2Vert: string
  col3Lat: string
  col4Appr: string
  col5Ap: string
  col5Fd: string
  col5Athr: string
}

export interface FlightState {
  ias: number
  tas: number
  gs: number
  mach: number
  alt: number
  vs: number
  pitch: number
  roll: number
  hdg: number
  lat: number
  lon: number
  onGround: boolean
  windDir: number
  windSpd: number
  flaps: FlapSetting
  speedbrake: SpeedbrakeSetting
  parkBrk: boolean
  athrCmdN1: number
  fma: FmaState
}

export interface Waypoint {
  ident: string
  lat: number
  lon: number
  altCstr?: number
  spdCstr?: number
}

export interface McduState {
  page: McduPage
  scratchpad: string
  scratchpadIsError: boolean
  fromTo: string
  fltNbr: string
  costIndex: number
  crzFl: number
  v1: number
  vr: number
  v2: number
  flapsThs: string
  flexTemp: number
  waypoints: Waypoint[]
  activeWptIndex: number
  planCenterIndex: number
}

export interface OverheadAuxState {
  fltCtl: {
    elac1: boolean
    sec1: boolean
    fac1: boolean
    elac2: boolean
    sec2: boolean
    fac2: boolean
  }
  extLt: {
    strobe: 'OFF' | 'AUTO' | 'ON'
    beacon: boolean
    wing: boolean
    navLogo: boolean
    rwyTurnoff: boolean
    landL: boolean
    landR: boolean
    nose: 'OFF' | 'TAXI' | 'TO'
  }
  signs: {
    seatBelts: boolean
    noSmoking: boolean
    emerExitLt: 'OFF' | 'ARM' | 'ON'
  }
  antiIce: {
    wing: boolean
    eng1: boolean
    eng2: boolean
    probeHeat: boolean
  }
}

export interface AircraftState {
  // Top-level sim metadata & view state
  activeView: CockpitView
  activePreset: PresetId
  paused: boolean
  simTime: number
  tickCount: number
  // Aircraft systems
  elec: ElecState
  apu: ApuState
  fuel: FuelState
  bleed: BleedState
  engines: EnginesState
  fire: FireState
  hyd: HydState
  adirs: AdirsState
  failures: FailureState
  ecam: EcamState
  fcu: FcuState
  flight: FlightState
  mcdu: McduState
  overhead: OverheadAuxState
}
