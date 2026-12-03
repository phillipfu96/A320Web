import type { AdirsState, AircraftState, IrMode } from '../types'

const ALIGN_DURATION_SEC = 5.0
const ATT_DURATION_SEC = 2.0

function stepSingleIr(
  mode: IrMode,
  prevTimer: number,
  powered: boolean,
  dt: number,
): { timer: number; aligned: boolean; attOnly: boolean } {
  if (!powered || mode === 'OFF') {
    return { timer: 0, aligned: false, attOnly: false }
  }
  if (mode === 'NAV') {
    const timer = Math.min(ALIGN_DURATION_SEC, prevTimer + dt)
    return {
      timer: Number(timer.toFixed(2)),
      aligned: timer >= ALIGN_DURATION_SEC - 0.001,
      attOnly: false,
    }
  }
  const timer = Math.min(ATT_DURATION_SEC, prevTimer + dt)
  return {
    timer: Number(timer.toFixed(2)),
    aligned: false,
    attOnly: timer >= ATT_DURATION_SEC - 0.001,
  }
}

export function stepAdirs(state: AircraftState, dt: number): AdirsState {
  const prev = state.adirs
  const powered = state.elec.dcBat || state.elec.dcEss || state.elec.acEss || state.elec.ac1

  const ir1Res = stepSingleIr(prev.ir1, prev.align1Timer, powered, dt)
  const ir2Res = stepSingleIr(prev.ir2, prev.align2Timer, powered, dt)
  const ir3Res = stepSingleIr(prev.ir3, prev.align3Timer, powered, dt)

  const hdgValid = ir1Res.aligned || ir2Res.aligned || ir3Res.aligned
  const attValid =
    hdgValid || ir1Res.attOnly || ir2Res.attOnly || ir3Res.attOnly

  return {
    ...prev,
    align1Timer: ir1Res.timer,
    align2Timer: ir2Res.timer,
    align3Timer: ir3Res.timer,
    aligned1: ir1Res.aligned,
    aligned2: ir2Res.aligned,
    aligned3: ir3Res.aligned,
    attValid,
    hdgValid,
  }
}
