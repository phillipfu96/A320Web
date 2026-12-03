import type { AircraftState, BleedState } from '../types'

export function stepBleed(state: AircraftState, dt: number): BleedState {
  const prev = state.bleed

  const apuBleedActive =
    prev.apuBleed && state.apu.avail && !state.fire.apuFirePb

  const eng1BleedActive =
    prev.eng1Bleed &&
    !state.failures.bleed1Fault &&
    !state.fire.eng1FirePb &&
    state.engines.eng1.n2 >= 50

  const eng2BleedActive =
    prev.eng2Bleed &&
    !state.fire.eng2FirePb &&
    state.engines.eng2.n2 >= 50

  // X-BLEED valve logic:
  // SHUT -> closed, OPEN -> open, AUTO -> opens automatically when APU bleed valve is open
  const xBleedOpen =
    prev.xBleed === 'OPEN' || (prev.xBleed === 'AUTO' && apuBleedActive)

  let leftTargetPsi = 0
  if (apuBleedActive) {
    leftTargetPsi = Math.max(leftTargetPsi, 38)
  }
  if (eng1BleedActive) {
    const engPsi = 36 + (state.engines.eng1.n1 / 100) * 8
    leftTargetPsi = Math.max(leftTargetPsi, engPsi)
  }

  let rightTargetPsi = 0
  if (eng2BleedActive) {
    const engPsi = 36 + (state.engines.eng2.n1 / 100) * 8
    rightTargetPsi = Math.max(rightTargetPsi, engPsi)
  }

  if (xBleedOpen) {
    const sharedPsi = Math.max(leftTargetPsi, rightTargetPsi)
    leftTargetPsi = sharedPsi
    rightTargetPsi = sharedPsi
  }

  // Smooth pneumatic pressure slew (~45 PSI/s)
  const slew = 45 * dt
  const leftDiff = leftTargetPsi - prev.leftDuctPsi
  const rightDiff = rightTargetPsi - prev.rightDuctPsi

  const leftDuctPsi = Math.max(
    0,
    prev.leftDuctPsi + Math.sign(leftDiff) * Math.min(Math.abs(leftDiff), slew),
  )
  const rightDuctPsi = Math.max(
    0,
    prev.rightDuctPsi + Math.sign(rightDiff) * Math.min(Math.abs(rightDiff), slew),
  )

  // Packs automatically close during engine start sequence when IGN/START is active and an engine is spooling
  const engineStarting =
    state.engines.engMode === 'IGN/START' &&
    ((state.engines.eng1.master && !state.engines.eng1.stabilized) ||
      (state.engines.eng2.master && !state.engines.eng2.stabilized))

  const pack1Flow = prev.pack1 && leftDuctPsi >= 18 && !engineStarting
  const pack2Flow = prev.pack2 && rightDuctPsi >= 18 && !engineStarting

  return {
    ...prev,
    xBleedOpen,
    leftDuctPsi: Math.round(leftDuctPsi),
    rightDuctPsi: Math.round(rightDuctPsi),
    pack1Flow,
    pack2Flow,
  }
}
