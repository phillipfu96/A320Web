import type { AircraftState, ApuState } from '../types'

const AMBIENT_EGT = 22

export function stepApu(state: AircraftState, dt: number): ApuState {
  const prev = state.apu
  const elec = state.elec

  // APU ECB requires DC power (BAT 1+2 on ground, or AC/DC buses powered)
  const hasStartPower =
    (elec.bat1 && elec.bat2 && elec.bat1Volts >= 22 && elec.bat2Volts >= 22) ||
    elec.ac1 ||
    elec.ac2
  const hasControlPower = elec.dcBat || elec.ac1 || elec.ac2
  const hasFuel = state.fuel.left > 5 || state.fuel.center > 5 || state.fuel.right > 5
  const fireCutout = state.fire.apuFirePb

  let masterSw = prev.masterSw
  if (fireCutout) {
    masterSw = false
  }

  // Intake flap opens in 2.0s when masterSw is ON and control power is available
  let flapProgress = prev.flapProgress
  if (masterSw && hasControlPower) {
    flapProgress = Math.min(1, flapProgress + dt / 2.0)
  } else if (!masterSw && prev.n < 7) {
    flapProgress = Math.max(0, flapProgress - dt / 2.0)
  }
  const flapOpen = flapProgress >= 0.999

  let startPb = prev.startPb
  if (!masterSw || !hasControlPower || fireCutout) {
    startPb = false
  }

  let starting = prev.starting
  if (startPb && masterSw && hasStartPower) {
    starting = true
  }
  if (!masterSw || !hasStartPower || fireCutout || !hasFuel) {
    starting = false
  }

  let n = prev.n
  let egt = prev.egt

  if (masterSw && hasFuel && !fireCutout && (starting || prev.avail || n > 95)) {
    if (flapOpen) {
      // Spools 0 -> 100% in 8.0 seconds (12.5% per second)
      n = Math.min(100, n + 12.5 * dt)

      // EGT curve: rises to a peak of ~620°C around N=65%, then settles to ~410°C at N=100%
      let targetEgt: number
      if (n < 65) {
        targetEgt = AMBIENT_EGT + (n / 65) * (625 - AMBIENT_EGT)
      } else {
        const settleFrac = (n - 65) / 35
        targetEgt = 625 - settleFrac * (625 - 410)
      }
      const slewRate = n < 70 ? 220 : 95
      const diff = targetEgt - egt
      egt += Math.sign(diff) * Math.min(Math.abs(diff), slewRate * dt)
    }
  } else {
    // Shutdown / cooldown
    n = Math.max(0, n - 14.0 * dt)
    const diff = AMBIENT_EGT - egt
    egt += Math.sign(diff) * Math.min(Math.abs(diff), 65 * dt)
  }

  const avail = masterSw && !fireCutout && hasFuel && n > 95

  if (avail) {
    starting = false
    startPb = false
  }

  return {
    masterSw,
    startPb,
    flapProgress: Number(flapProgress.toFixed(3)),
    flapOpen,
    starting,
    n: Number(n.toFixed(1)),
    egt: Math.round(egt),
    avail,
  }
}
