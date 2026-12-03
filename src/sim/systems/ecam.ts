import type { AircraftState, EcamAlert, EcamState, SdPage } from '../types'

export function stepEcam(state: AircraftState): EcamState {
  const prev = state.ecam
  const alerts: EcamAlert[] = []
  const inopSystems: string[] = []

  // 1. ENG 1 FIRE (RED warning — cannot be cleared with CLR until checklist actions resolve it)
  if (state.failures.eng1Fire) {
    const actions: string[] = []
    if (state.engines.eng1.master) {
      actions.push('- ENG 1 MASTER ... OFF')
    }
    if (!state.fire.eng1FirePb) {
      actions.push('- ENG 1 FIRE PB ... PUSH')
    }
    if (!state.fire.eng1Agent1Disch) {
      actions.push('- AGENT 1 ... DISCH')
    }

    if (actions.length > 0) {
      alerts.push({
        id: 'ENG_1_FIRE',
        severity: 'RED',
        title: 'ENG 1 FIRE',
        actions,
        relatedPage: 'ENG',
      })
    } else {
      inopSystems.push('ENG 1')
    }
  } else if (state.fire.eng1FirePb) {
    inopSystems.push('ENG 1')
  }

  // 2. ELEC GEN 1 FAULT (AMBER caution)
  if (state.failures.gen1Fault) {
    if (state.elec.gen1) {
      if (!prev.clearedAlertIds.includes('ELEC_GEN_1_FAULT')) {
        alerts.push({
          id: 'ELEC_GEN_1_FAULT',
          severity: 'AMBER',
          title: 'ELEC GEN 1 FAULT',
          actions: ['- GEN 1 ... OFF'],
          relatedPage: 'ELEC',
        })
      }
    } else {
      inopSystems.push('MAIN GEN 1')
    }
  } else if (!state.elec.gen1) {
    inopSystems.push('MAIN GEN 1')
  }

  // 3. HYD G RSVR LO PR (AMBER caution)
  if (state.failures.hydGLoPr) {
    if (state.hyd.eng1Pump) {
      if (!prev.clearedAlertIds.includes('HYD_G_LO_PR')) {
        alerts.push({
          id: 'HYD_G_LO_PR',
          severity: 'AMBER',
          title: 'HYD G RSVR LO PR',
          actions: ['- ENG 1 PUMP ... OFF'],
          relatedPage: 'HYD',
        })
      }
    } else {
      inopSystems.push('G ENG 1 PUMP')
      inopSystems.push('GREEN HYD')
    }
  } else if (!state.hyd.eng1Pump) {
    inopSystems.push('G ENG 1 PUMP')
  }

  // 4. AIR ENG 1 BLEED FAULT (AMBER caution)
  if (state.failures.bleed1Fault) {
    if (state.bleed.eng1Bleed) {
      if (!prev.clearedAlertIds.includes('BLEED_1_FAULT')) {
        alerts.push({
          id: 'BLEED_1_FAULT',
          severity: 'AMBER',
          title: 'AIR ENG 1 BLEED FAULT',
          actions: ['- ENG 1 BLEED ... OFF'],
          relatedPage: 'BLEED',
        })
      }
    } else {
      inopSystems.push('ENG 1 BLEED')
    }
  } else if (!state.bleed.eng1Bleed) {
    inopSystems.push('ENG 1 BLEED')
  }

  // Additional authentic configuration warning: Thrust TOGA/FLX with Parking Brake ON
  const toPower =
    state.engines.eng1.thrustLever === 'TOGA' ||
    state.engines.eng1.thrustLever === 'FLX' ||
    state.engines.eng2.thrustLever === 'TOGA' ||
    state.engines.eng2.thrustLever === 'FLX'
  if (state.flight.onGround && state.flight.parkBrk && toPower) {
    alerts.push({
      id: 'CONFIG_PARK_BRK_ON',
      severity: 'RED',
      title: 'CONFIG PARK BRK ON',
      actions: ['- PARK BRK ... RELEASE'],
      relatedPage: 'ENG',
    })
  }

  // Green memos
  const memos: string[] = []
  if (state.flight.onGround && state.flight.parkBrk) {
    memos.push('PARK BRK')
  }
  if (state.apu.avail && !state.bleed.apuBleed) {
    memos.push('APU AVAIL')
  }
  if (state.apu.avail && state.bleed.apuBleed) {
    memos.push('APU BLEED')
  }
  if (state.overhead.signs.seatBelts) {
    memos.push('SEAT BELTS')
  }
  if (state.overhead.signs.noSmoking) {
    memos.push('NO SMOKING')
  }
  if (state.engines.engMode === 'IGN/START') {
    memos.push('IGNITION')
  }

  const toConfigNormal =
    state.flight.onGround &&
    state.engines.eng1.stabilized &&
    state.engines.eng2.stabilized &&
    state.flight.flaps >= 1 &&
    state.flight.flaps <= 3 &&
    state.adirs.hdgValid &&
    !state.flight.parkBrk &&
    alerts.length === 0
  if (toConfigNormal) {
    memos.push('T.O CONFIG NORMAL')
  }

  // Automatic System Display (SD) page selection when not manually pinned on ECP
  let activeSdPage: SdPage = prev.manualSdPage ?? 'ENG'
  if (!prev.manualSdPage) {
    if (alerts.length > 0) {
      activeSdPage = alerts[0].relatedPage
    } else if (state.apu.masterSw && !state.apu.avail) {
      activeSdPage = 'APU'
    } else if (
      state.engines.engMode === 'IGN/START' ||
      state.engines.eng1.starting ||
      state.engines.eng2.starting
    ) {
      activeSdPage = 'ENG'
    } else if (!state.engines.eng1.stabilized && !state.engines.eng2.stabilized) {
      activeSdPage = 'ELEC'
    } else {
      activeSdPage = 'ENG'
    }
  }

  return {
    memos,
    alerts,
    inopSystems,
    clearedAlertIds: prev.clearedAlertIds,
    manualSdPage: prev.manualSdPage,
    activeSdPage,
  }
}
