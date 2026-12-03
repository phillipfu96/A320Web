import type { AircraftState, FuelState } from '../types'

export function stepFuel(state: AircraftState, dt: number): FuelState {
  const prev = state.fuel
  // Main tank booster pumps run on AC power (or DC ESS backup pump if battery start test is attempted,
  // wait: let's check: on A320, APU GEN or EXT PWR supplies AC1+AC2 during engine start,
  // and if AC1/AC2 or dcBat is powered with pump switch ON, let's check pumpPower!)
  const pumpPower = state.elec.ac1 || state.elec.ac2 || state.elec.acEss || state.elec.dcBat

  let left = prev.left
  let center = prev.center
  let right = prev.right

  const leftDirect = pumpPower && (prev.lTk1 || prev.lTk2) && left > 0
  const rightDirect = pumpPower && (prev.rTk1 || prev.rTk2) && right > 0
  const ctrLeft = pumpPower && prev.ctrTk1 && center > 0
  const ctrRight = pumpPower && prev.ctrTk2 && center > 0

  const leftHasPressure = leftDirect || ctrLeft
  const rightHasPressure = rightDirect || ctrRight

  const leftSideFed =
    !state.fire.eng1FirePb &&
    (leftHasPressure || (prev.xFeed && rightHasPressure))
  const rightSideFed =
    !state.fire.eng2FirePb &&
    (rightHasPressure || (prev.xFeed && leftHasPressure))

  // Burn fuel proportional to engine FF (kg/h -> kg/s) + APU (~110 kg/h when running)
  const eng1BurnKg = (state.engines.eng1.ff / 3600) * dt
  const eng2BurnKg = (state.engines.eng2.ff / 3600) * dt
  const apuBurnKg = state.apu.n > 20 ? (110 / 3600) * dt : 0

  // Engine 1 + APU burn priority: Center tank 1 -> Left tank -> Right tank (if X-FEED)
  let demandLeft = eng1BurnKg + apuBurnKg
  if (demandLeft > 0) {
    if (ctrLeft && center > 0) {
      const taken = Math.min(center, demandLeft)
      center -= taken
      demandLeft -= taken
    }
    if (demandLeft > 0 && left > 0 && (leftDirect || state.apu.n > 20)) {
      const taken = Math.min(left, demandLeft)
      left -= taken
      demandLeft -= taken
    }
    if (demandLeft > 0 && prev.xFeed && rightHasPressure) {
      if (ctrRight && center > 0) {
        const taken = Math.min(center, demandLeft)
        center -= taken
        demandLeft -= taken
      }
      if (demandLeft > 0 && right > 0) {
        right = Math.max(0, right - demandLeft)
      }
    }
  }

  // Engine 2 burn priority: Center tank 2 -> Right tank -> Left tank (if X-FEED)
  let demandRight = eng2BurnKg
  if (demandRight > 0) {
    if (ctrRight && center > 0) {
      const taken = Math.min(center, demandRight)
      center -= taken
      demandRight -= taken
    }
    if (demandRight > 0 && rightDirect && right > 0) {
      const taken = Math.min(right, demandRight)
      right -= taken
      demandRight -= taken
    }
    if (demandRight > 0 && prev.xFeed && leftHasPressure) {
      if (ctrLeft && center > 0) {
        const taken = Math.min(center, demandRight)
        center -= taken
        demandRight -= taken
      }
      if (demandRight > 0 && left > 0) {
        left = Math.max(0, left - demandRight)
      }
    }
  }

  const totalFob = left + center + right

  return {
    ...prev,
    left: Number(left.toFixed(1)),
    center: Number(center.toFixed(1)),
    right: Number(right.toFixed(1)),
    totalFob: Number(totalFob.toFixed(1)),
    leftSideFed,
    rightSideFed,
  }
}
