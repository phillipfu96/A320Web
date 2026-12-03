import { stepAdirs } from './systems/adirs'
import { stepApu } from './systems/apu'
import { stepBleed } from './systems/bleed'
import { stepEcam } from './systems/ecam'
import { stepElec } from './systems/elec'
import { stepEngines } from './systems/engines'
import { stepFlight } from './systems/flight'
import { stepFuel } from './systems/fuel'
import { stepHyd } from './systems/hyd'
import type { AircraftState } from './types'

export const DEFAULT_DT = 0.1

export function stepAircraft(state: AircraftState, dt: number = DEFAULT_DT): AircraftState {
  // 1. Initial electrical pass (battery discharge/charge + bus availability)
  let next: AircraftState = {
    ...state,
    simTime: Number((state.simTime + dt).toFixed(2)),
    tickCount: state.tickCount + 1,
  }

  next = { ...next, elec: stepElec(next, dt) }

  // 2. APU sequence
  next = { ...next, apu: stepApu(next, dt) }

  // Refresh electrical buses immediately if APU availability changed
  next = { ...next, elec: stepElec(next, 0) }

  // 3. Fuel system (feed pressure & burn)
  next = { ...next, fuel: stepFuel(next, dt) }

  // 4. Bleed & pneumatics
  next = { ...next, bleed: stepBleed(next, dt) }

  // 5. CFM56-5B engines
  next = { ...next, engines: stepEngines(next, dt) }

  // Refresh electrical buses immediately if GEN 1 / GEN 2 came online or dropped
  next = { ...next, elec: stepElec(next, 0) }

  // 6. Hydraulics (Green, Blue, Yellow)
  next = { ...next, hyd: stepHyd(next, dt) }

  // 7. ADIRS alignment
  next = { ...next, adirs: stepAdirs(next, dt) }

  // 8. Simplified 2D flight kinematics & FMA
  const flightStep = stepFlight(next, dt)
  next = {
    ...next,
    flight: flightStep.flight,
    mcdu:
      flightStep.nextActiveWptIndex !== next.mcdu.activeWptIndex
        ? { ...next.mcdu, activeWptIndex: flightStep.nextActiveWptIndex }
        : next.mcdu,
  }

  // 9. ECAM memos, dynamic alerts & SD page routing
  next = { ...next, ecam: stepEcam(next) }

  return next
}
