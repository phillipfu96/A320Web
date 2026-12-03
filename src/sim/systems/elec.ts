import type { AircraftState, ElecState } from '../types'

export function stepElec(state: AircraftState, dt: number): ElecState {
  const prev = state.elec
  const extPwrAvail = state.flight.onGround && state.flight.ias < 2

  const gen1Ready =
    prev.gen1 &&
    !state.failures.gen1Fault &&
    !state.fire.eng1FirePb &&
    state.engines.eng1.stabilized

  const gen2Ready =
    prev.gen2 &&
    !state.fire.eng2FirePb &&
    state.engines.eng2.stabilized

  const apuGenReady =
    prev.apuGen &&
    !state.fire.apuFirePb &&
    state.apu.avail

  const extPwrReady = prev.extPwr && extPwrAvail

  // Airbus AC priority:
  // AC1 prefers GEN 1; AC2 prefers GEN 2.
  // Via BUS TIE, APU GEN > EXT PWR > opposite GEN can supply an unpowered AC bus.
  let ac1 = gen1Ready
  let ac2 = gen2Ready

  let apuGenOnline = false
  let extPwrOnline = false

  if (prev.busTie) {
    if (!ac1 || !ac2) {
      if (apuGenReady) {
        apuGenOnline = true
        ac1 = true
        ac2 = true
      } else if (extPwrReady) {
        extPwrOnline = true
        ac1 = true
        ac2 = true
      } else if (ac1 || ac2) {
        ac1 = true
        ac2 = true
      }
    }
  } else {
    // If BUS TIE is OFF, APU GEN / EXT PWR cannot tie across both buses simultaneously,
    // though EXT PWR or APU GEN can still feed AC1 if GEN 1 is offline.
    if (!ac1) {
      if (apuGenReady) {
        apuGenOnline = true
        ac1 = true
      } else if (extPwrReady) {
        extPwrOnline = true
        ac1 = true
      }
    }
  }

  const gen1Online = gen1Ready
  const gen2Online = gen2Ready

  // AC ESS normally fed from AC1; if acEssFeedAltn is true (ALTN), fed from AC2
  const acEss = prev.acEssFeedAltn ? ac2 : ac1

  // Battery charge / discharge dynamics
  const anyAcOnline = ac1 || ac2
  let bat1Volts = prev.bat1Volts
  let bat2Volts = prev.bat2Volts

  if (anyAcOnline) {
    // TRs charge connected batteries back up to 28.0V
    if (prev.bat1) {
      bat1Volts = Math.min(28.0, bat1Volts + 0.08 * dt)
    }
    if (prev.bat2) {
      bat2Volts = Math.min(28.0, bat2Volts + 0.08 * dt)
    }
  } else {
    // Batteries discharge slowly when supplying DC BAT bus without AC power
    const apuLoadFactor = state.apu.starting ? 0.04 : 0.015
    if (prev.bat1 && bat1Volts > 18.0) {
      bat1Volts = Math.max(18.0, bat1Volts - apuLoadFactor * dt)
    }
    if (prev.bat2 && bat2Volts > 18.0) {
      bat2Volts = Math.max(18.0, bat2Volts - apuLoadFactor * dt)
    }
  }

  const dc1 = ac1
  const dc2 = ac2
  const batPowerValid =
    (prev.bat1 && bat1Volts >= 22.0) || (prev.bat2 && bat2Volts >= 22.0)
  const dcBat = dc1 || dc2 || batPowerValid
  const dcEss = acEss || dc1 || dc2 || batPowerValid

  // Display power rule from SPEC.md:
  // Without acEss or ac1/ac2, DUs (PFD, ND, E/WD, SD, MCDU) are dark (black).
  const duPowered = acEss || ac1 || ac2

  return {
    ...prev,
    extPwrAvail,
    bat1Volts: Number(bat1Volts.toFixed(4)),
    bat2Volts: Number(bat2Volts.toFixed(4)),
    gen1Online,
    gen2Online,
    apuGenOnline,
    extPwrOnline,
    dcBat,
    dcEss,
    dc1,
    dc2,
    ac1,
    ac2,
    acEss,
    duPowered,
  }
}
