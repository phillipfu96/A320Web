import type {
  AircraftState,
  EngMode,
  EnginesState,
  SingleEngineState,
  ThrustDetent,
} from '../types'

const AMBIENT_EGT = 22

function detentTargets(detent: ThrustDetent): {
  n1: number
  n2: number
  egt: number
  ff: number
  reverser: boolean
} {
  switch (detent) {
    case 'REV':
      return { n1: 45.0, n2: 72.0, egt: 465, ff: 720, reverser: true }
    case 'IDLE':
      return { n1: 19.5, n2: 58.0, egt: 410, ff: 280, reverser: false }
    case 'CL':
      return { n1: 84.5, n2: 89.2, egt: 545, ff: 1380, reverser: false }
    case 'FLX':
      return { n1: 91.5, n2: 93.5, egt: 610, ff: 2120, reverser: false }
    case 'TOGA':
      return { n1: 97.5, n2: 96.8, egt: 650, ff: 2660, reverser: false }
  }
}

function stepSingleEngine(
  prev: SingleEngineState,
  engMode: EngMode,
  ductPsi: number,
  fuelFed: boolean,
  firePb: boolean,
  fireActive: boolean,
  athrActive: boolean,
  athrCmdN1: number,
  onGround: boolean,
  dt: number,
): SingleEngineState {
  let { n1, n2, egt, ff } = prev
  const starterValveOpen =
    !firePb &&
    ductPsi >= 25 &&
    ((engMode === 'IGN/START' && prev.master && n2 < 52) ||
      (engMode === 'CRANK' && !prev.master && n2 < 24))

  const selfSustaining = n2 >= 50
  const canCombust =
    prev.master && !firePb && fuelFed && (selfSustaining || (engMode === 'IGN/START' && n2 >= 22))

  let ignition = false
  let starting = false
  let stabilized = prev.stabilized
  let reverser = false

  if (canCombust) {
    if (!stabilized && n2 < 57.5) {
      // Light-off & acceleration from 22% to 58% N2
      starting = true
      ignition = engMode === 'IGN/START'
      n2 = Math.min(58.0, n2 + 5.2 * dt)
      const startFrac = Math.max(0, (n2 - 22) / 36)
      const targetN1 = 3.0 + startFrac * (19.5 - 3.0)
      n1 += Math.sign(targetN1 - n1) * Math.min(Math.abs(targetN1 - n1), 4.5 * dt)

      // EGT peaks around ~550°C near N2=44% then settles to ~410°C at N2=58%
      let targetEgt: number
      if (n2 < 44) {
        const riseFrac = (n2 - 22) / 22
        targetEgt = AMBIENT_EGT + 40 + riseFrac * (555 - AMBIENT_EGT - 40)
      } else {
        const coolFrac = (n2 - 44) / 14
        targetEgt = 555 - coolFrac * (555 - 410)
      }
      const egtDiff = targetEgt - egt
      egt += Math.sign(egtDiff) * Math.min(Math.abs(egtDiff), 140 * dt)
      ff = Math.round(330 - startFrac * 50)

      if (n2 >= 57.5 && n1 >= 18.8) {
        stabilized = true
        starting = false
      }
    } else {
      // Stabilized normal operation
      stabilized = true
      starting = false
      ignition = engMode === 'IGN/START'

      const effectiveDetent =
        prev.thrustLever === 'REV' && !onGround ? 'IDLE' : prev.thrustLever
      const base = detentTargets(effectiveDetent)
      reverser = base.reverser

      let targetN1 = base.n1
      let targetN2 = base.n2
      let targetEgt = base.egt
      let targetFf = base.ff

      // When A/THR is active and lever is in CL detent, modulate thrust to A/THR command
      if (athrActive && effectiveDetent === 'CL') {
        const clampedCmd = Math.max(19.5, Math.min(88.5, athrCmdN1))
        const frac = (clampedCmd - 19.5) / (84.5 - 19.5)
        targetN1 = clampedCmd
        targetN2 = 58.0 + frac * (89.2 - 58.0)
        targetEgt = 410 + frac * (545 - 410)
        targetFf = 280 + frac * (1380 - 280)
      }

      if (fireActive) {
        targetEgt += 220
      }

      const n1Diff = targetN1 - n1
      n1 += Math.sign(n1Diff) * Math.min(Math.abs(n1Diff), 13.5 * dt)

      const n2Diff = targetN2 - n2
      n2 += Math.sign(n2Diff) * Math.min(Math.abs(n2Diff), 10.0 * dt)

      const egtDiff = targetEgt - egt
      egt += Math.sign(egtDiff) * Math.min(Math.abs(egtDiff), 55 * dt)

      const ffDiff = targetFf - ff
      ff += Math.sign(ffDiff) * Math.min(Math.abs(ffDiff), 450 * dt)
    }
  } else if (starterValveOpen) {
    // Pneumatic starter motoring N2 from 0% up to ~23%
    stabilized = false
    starting = true
    ignition = false
    ff = 0
    const motorTargetN2 = 23.5
    const n2Diff = motorTargetN2 - n2
    n2 += Math.sign(n2Diff) * Math.min(Math.abs(n2Diff), 5.0 * dt)

    const motorTargetN1 = n2 > 10 ? ((n2 - 10) / 13.5) * 3.2 : 0
    const n1Diff = motorTargetN1 - n1
    n1 += Math.sign(n1Diff) * Math.min(Math.abs(n1Diff), 2.5 * dt)

    const egtDiff = AMBIENT_EGT - egt
    egt += Math.sign(egtDiff) * Math.min(Math.abs(egtDiff), 45 * dt)
  } else {
    // Shutdown or flameout
    stabilized = false
    starting = false
    ignition = false
    ff = 0
    n1 = Math.max(0, n1 - 7.5 * dt)
    n2 = Math.max(0, n2 - 8.5 * dt)

    const targetOffEgt = fireActive ? 680 : AMBIENT_EGT
    const egtDiff = targetOffEgt - egt
    egt += Math.sign(egtDiff) * Math.min(Math.abs(egtDiff), 50 * dt)
  }

  return {
    ...prev,
    n1: Number(n1.toFixed(2)),
    n2: Number(n2.toFixed(2)),
    egt: Number(egt.toFixed(1)),
    ff: Number(ff.toFixed(1)),
    ignition,
    starting,
    stabilized,
    reverser,
  }
}

export function stepEngines(state: AircraftState, dt: number): EnginesState {
  const prev = state.engines
  const athrActive = state.fcu.athr && !state.flight.onGround
  const eng1FireUnextinguished =
    state.failures.eng1Fire && !state.fire.eng1Agent1Disch && !state.fire.eng1Agent2Disch

  const eng1 = stepSingleEngine(
    prev.eng1,
    prev.engMode,
    state.bleed.leftDuctPsi,
    state.fuel.leftSideFed,
    state.fire.eng1FirePb,
    eng1FireUnextinguished,
    athrActive,
    state.flight.athrCmdN1,
    state.flight.onGround,
    dt,
  )

  const eng2 = stepSingleEngine(
    prev.eng2,
    prev.engMode,
    state.bleed.rightDuctPsi,
    state.fuel.rightSideFed,
    state.fire.eng2FirePb,
    false,
    athrActive,
    state.flight.athrCmdN1,
    state.flight.onGround,
    dt,
  )

  return {
    ...prev,
    eng1,
    eng2,
  }
}
