import type { AircraftState, HydState } from '../types'

export function stepHyd(state: AircraftState, dt: number): HydState {
  const prev = state.hyd
  const acAvailable = state.elec.ac1 || state.elec.ac2

  // GREEN: driven by ENG 1 EDP (or drops < 500 PSI on HYD G LO PR failure)
  let greenTarget = 0
  if (state.failures.hydGLoPr) {
    greenTarget = prev.eng1Pump && !state.fire.eng1FirePb && state.engines.eng1.n2 >= 45 ? 320 : 0
  } else if (prev.eng1Pump && !state.fire.eng1FirePb && state.engines.eng1.n2 >= 45) {
    greenTarget = 3000
  }

  // BLUE: driven by electric pump when AC power is available
  let blueTarget = 0
  if (prev.elecPump && acAvailable) {
    blueTarget = 3000
  }

  // YELLOW: driven by ENG 2 EDP or Yellow electric pump
  let yellowTarget = 0
  const eng2Edp = prev.eng2Pump && !state.fire.eng2FirePb && state.engines.eng2.n2 >= 45
  const yelElec = prev.yelElecPump && acAvailable
  if (eng2Edp || yelElec) {
    yellowTarget = 3000
  }

  // PTU transfer between Green and Yellow when no reservoir failure exists
  if (prev.ptu && !state.failures.hydGLoPr) {
    if (greenTarget >= 2800 && yellowTarget < 2500) {
      yellowTarget = 2950
    } else if (yellowTarget >= 2800 && greenTarget < 2500 && !state.fire.eng1FirePb) {
      greenTarget = 2950
    }
  }

  const slew = 1800 * dt
  const gDiff = greenTarget - prev.greenPsi
  const bDiff = blueTarget - prev.bluePsi
  const yDiff = yellowTarget - prev.yellowPsi

  const greenPsi = Math.max(
    0,
    Math.round(prev.greenPsi + Math.sign(gDiff) * Math.min(Math.abs(gDiff), slew)),
  )
  const bluePsi = Math.max(
    0,
    Math.round(prev.bluePsi + Math.sign(bDiff) * Math.min(Math.abs(bDiff), slew)),
  )
  const yellowPsi = Math.max(
    0,
    Math.round(prev.yellowPsi + Math.sign(yDiff) * Math.min(Math.abs(yDiff), slew)),
  )

  return {
    ...prev,
    greenPsi,
    bluePsi,
    yellowPsi,
  }
}
