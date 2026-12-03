import { describe, expect, it } from 'vitest'
import { createSimStore } from '../store'

describe('ECAM Failure Injection & Dynamic Checklist Resolution', () => {
  it('handles ENG 1 FIRE red warning and clears each checklist line dynamically as performed', () => {
    const store = createSimStore('READY_FOR_TAXI')
    store.getState().setFailure('eng1Fire', true)

    let alert = store.getState().ecam.alerts.find((a) => a.id === 'ENG_1_FIRE')
    expect(alert).toBeDefined()
    expect(alert?.severity).toBe('RED')
    expect(alert?.title).toBe('ENG 1 FIRE')
    expect(alert?.actions).toEqual([
      '- ENG 1 MASTER ... OFF',
      '- ENG 1 FIRE PB ... PUSH',
      '- AGENT 1 ... DISCH',
    ])

    // Pressing CLR must NOT dismiss a RED warning
    store.getState().pressEcpClr()
    expect(store.getState().ecam.alerts.find((a) => a.id === 'ENG_1_FIRE')).toBeDefined()

    // Action 1: ENG 1 MASTER -> OFF
    store.getState().toggleSwitch('engines.eng1.master', false)
    alert = store.getState().ecam.alerts.find((a) => a.id === 'ENG_1_FIRE')
    expect(alert?.actions).toEqual([
      '- ENG 1 FIRE PB ... PUSH',
      '- AGENT 1 ... DISCH',
    ])

    // Agent 1 cannot discharge before ENG 1 FIRE PB is pushed
    store.getState().toggleSwitch('fire.eng1Agent1Disch', true)
    expect(store.getState().fire.eng1Agent1Disch).toBe(false)

    // Action 2: ENG 1 FIRE PB -> PUSH
    store.getState().toggleSwitch('fire.eng1FirePb', true)
    alert = store.getState().ecam.alerts.find((a) => a.id === 'ENG_1_FIRE')
    expect(alert?.actions).toEqual(['- AGENT 1 ... DISCH'])

    // Action 3: AGENT 1 -> DISCH
    store.getState().toggleSwitch('fire.eng1Agent1Disch', true)
    alert = store.getState().ecam.alerts.find((a) => a.id === 'ENG_1_FIRE')
    expect(alert).toBeUndefined()
    expect(store.getState().ecam.inopSystems).toContain('ENG 1')
  })

  it('handles ELEC GEN 1 FAULT amber caution and clears when GEN 1 is switched OFF', () => {
    const store = createSimStore('READY_FOR_TAXI')
    expect(store.getState().elec.gen1Online).toBe(true)

    store.getState().setFailure('gen1Fault', true)
    const afterFault = store.getState()
    expect(afterFault.elec.gen1Online).toBe(false)
    // AC1 remains powered via BUS TIE from GEN 2!
    expect(afterFault.elec.ac1).toBe(true)
    expect(afterFault.ecam.activeSdPage).toBe('ELEC')

    const alert = afterFault.ecam.alerts.find((a) => a.id === 'ELEC_GEN_1_FAULT')
    expect(alert).toBeDefined()
    expect(alert?.severity).toBe('AMBER')
    expect(alert?.title).toBe('ELEC GEN 1 FAULT')
    expect(alert?.actions).toEqual(['- GEN 1 ... OFF'])

    // Switch GEN 1 OFF -> alert clears and moves to INOP SYS
    store.getState().toggleSwitch('elec.gen1', false)
    expect(
      store.getState().ecam.alerts.find((a) => a.id === 'ELEC_GEN_1_FAULT'),
    ).toBeUndefined()
    expect(store.getState().ecam.inopSystems).toContain('MAIN GEN 1')
  })

  it('handles HYD G LO PR failure (<500 PSI) and clears checklist when ENG 1 PUMP is switched OFF', () => {
    const store = createSimStore('READY_FOR_TAXI')
    expect(store.getState().hyd.greenPsi).toBe(3000)

    store.getState().setFailure('hydGLoPr', true)
    store.getState().advanceTicks(25)

    const afterFault = store.getState()
    expect(afterFault.hyd.greenPsi).toBeLessThan(500)
    expect(afterFault.ecam.activeSdPage).toBe('HYD')

    const alert = afterFault.ecam.alerts.find((a) => a.id === 'HYD_G_LO_PR')
    expect(alert).toBeDefined()
    expect(alert?.severity).toBe('AMBER')
    expect(alert?.title).toBe('HYD G RSVR LO PR')
    expect(alert?.actions).toEqual(['- ENG 1 PUMP ... OFF'])

    // Switch ENG 1 PUMP OFF -> clears alert
    store.getState().toggleSwitch('hyd.eng1Pump', false)
    store.getState().advanceTicks(10)
    expect(store.getState().hyd.greenPsi).toBe(0)
    expect(store.getState().ecam.alerts.find((a) => a.id === 'HYD_G_LO_PR')).toBeUndefined()
    expect(store.getState().ecam.inopSystems).toContain('G ENG 1 PUMP')
  })

  it('handles BLEED 1 FAULT amber caution and clears when ENG 1 BLEED is switched OFF', () => {
    const store = createSimStore('READY_FOR_TAXI')
    expect(store.getState().bleed.leftDuctPsi).toBeGreaterThan(30)

    store.getState().setFailure('bleed1Fault', true)
    store.getState().advanceTicks(15)

    const afterFault = store.getState()
    expect(afterFault.bleed.leftDuctPsi).toBe(0)
    expect(afterFault.ecam.activeSdPage).toBe('BLEED')

    const alert = afterFault.ecam.alerts.find((a) => a.id === 'BLEED_1_FAULT')
    expect(alert).toBeDefined()
    expect(alert?.severity).toBe('AMBER')
    expect(alert?.title).toBe('AIR ENG 1 BLEED FAULT')
    expect(alert?.actions).toEqual(['- ENG 1 BLEED ... OFF'])

    // Switch ENG 1 BLEED OFF -> clears alert
    store.getState().toggleSwitch('bleed.eng1Bleed', false)
    expect(store.getState().ecam.alerts.find((a) => a.id === 'BLEED_1_FAULT')).toBeUndefined()
    expect(store.getState().ecam.inopSystems).toContain('ENG 1 BLEED')
  })

  it('supports MCDU scratchpad, INIT, PERF V-speeds, and F-PLN waypoint edits without UI', () => {
    const store = createSimStore('APU_RUNNING')

    // Edit PERF V1 = 140
    store.getState().mcduSetPage('PERF')
    for (const ch of ['1', '4', '0']) {
      store.getState().mcduPressKey(ch)
    }
    expect(store.getState().mcdu.scratchpad).toBe('140')
    store.getState().mcduPressLsk('1L')
    expect(store.getState().mcdu.v1).toBe(140)
    expect(store.getState().mcdu.scratchpad).toBe('')

    // Format error handling & CLR
    store.getState().mcduPressKey('9')
    store.getState().mcduPressLsk('1L')
    expect(store.getState().mcdu.scratchpad).toBe('FORMAT ERROR')
    expect(store.getState().mcdu.scratchpadIsError).toBe(true)
    store.getState().mcduPressKey('CLR')
    expect(store.getState().mcdu.scratchpad).toBe('')

    // Insert waypoint TORTU in F-PLN
    store.getState().mcduSetPage('FPLN')
    for (const ch of ['T', 'O', 'R', 'T', 'U']) {
      store.getState().mcduPressKey(ch)
    }
    store.getState().mcduPressLsk('3L')
    expect(store.getState().mcdu.waypoints.some((w) => w.ident === 'TORTU')).toBe(true)
  })
})
