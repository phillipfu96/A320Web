import { describe, expect, it } from 'vitest'
import { createSimStore } from '../store'

describe('Cold & Dark -> Stabilized Engines & Takeoff Flow', () => {
  it('starts completely unpowered in COLD_AND_DARK with dark DUs and unaligned ADIRS', () => {
    const store = createSimStore('COLD_AND_DARK')
    const s = store.getState()

    expect(s.elec.bat1).toBe(false)
    expect(s.elec.bat2).toBe(false)
    expect(s.elec.dcBat).toBe(false)
    expect(s.elec.ac1).toBe(false)
    expect(s.elec.ac2).toBe(false)
    expect(s.elec.acEss).toBe(false)
    expect(s.elec.duPowered).toBe(false)
    expect(s.adirs.attValid).toBe(false)
    expect(s.adirs.hdgValid).toBe(false)
    expect(s.apu.avail).toBe(false)
    expect(s.engines.eng1.stabilized).toBe(false)
    expect(s.engines.eng2.stabilized).toBe(false)
  })

  it('refuses APU start without BAT 1+2 and enforces 2s flap + ~8s spool with EGT peak', () => {
    const store = createSimStore('COLD_AND_DARK')

    // Attempt APU start without batteries -> flap stays closed, N stays 0
    store.getState().toggleSwitch('apu.masterSw', true)
    store.getState().toggleSwitch('apu.startPb', true)
    store.getState().advanceTicks(50)
    expect(store.getState().apu.flapOpen).toBe(false)
    expect(store.getState().apu.n).toBe(0)

    // Turn ON BAT 1 + BAT 2 -> dcBat powered, DUs still dark on battery-only, batteries slowly discharge
    store.getState().toggleSwitch('elec.bat1', true)
    store.getState().toggleSwitch('elec.bat2', true)
    expect(store.getState().elec.dcBat).toBe(true)
    expect(store.getState().elec.duPowered).toBe(false)

    // Wait 2.0s (20 ticks) for APU intake flap to open
    store.getState().advanceTicks(10)
    expect(store.getState().apu.flapOpen).toBe(false)
    store.getState().advanceTicks(11)
    expect(store.getState().apu.flapOpen).toBe(true)
    expect(store.getState().elec.bat1Volts).toBeLessThan(28.0)

    // Press APU START and track EGT peak (~620C) and stabilization (~410C, AVAIL > 95%)
    store.getState().toggleSwitch('apu.startPb', true)
    let peakEgt = 0
    for (let i = 0; i < 95; i += 1) {
      store.getState().tick()
      peakEgt = Math.max(peakEgt, store.getState().apu.egt)
    }

    const afterApu = store.getState()
    expect(peakEgt).toBeGreaterThanOrEqual(590)
    expect(peakEgt).toBeLessThanOrEqual(650)
    expect(afterApu.apu.n).toBe(100)
    expect(afterApu.apu.egt).toBeGreaterThanOrEqual(400)
    expect(afterApu.apu.egt).toBeLessThanOrEqual(425)
    expect(afterApu.apu.avail).toBe(true)

    // APU GEN comes online automatically -> AC1, AC2, AC ESS, and DUs power up!
    expect(afterApu.elec.apuGenOnline).toBe(true)
    expect(afterApu.elec.ac1).toBe(true)
    expect(afterApu.elec.ac2).toBe(true)
    expect(afterApu.elec.acEss).toBe(true)
    expect(afterApu.elec.duPowered).toBe(true)
    expect(afterApu.ecam.memos).toContain('APU AVAIL')
  })

  it('completes full Cold & Dark -> ADIRS align -> APU Bleed -> ENG 2 & ENG 1 start -> GEN takeover', () => {
    const store = createSimStore('COLD_AND_DARK')

    // 1. Batteries ON + APU start
    store.getState().toggleSwitch('elec.bat1', true)
    store.getState().toggleSwitch('elec.bat2', true)
    store.getState().toggleSwitch('apu.masterSw', true)
    store.getState().advanceTicks(21)
    store.getState().toggleSwitch('apu.startPb', true)
    store.getState().advanceTicks(90)
    expect(store.getState().apu.avail).toBe(true)

    // 2. Align ADIRS IR 1/2/3 in 5s
    store.getState().setIrMode(1, 'NAV')
    store.getState().setIrMode(2, 'NAV')
    store.getState().setIrMode(3, 'NAV')
    store.getState().advanceTicks(30) // 3.0s -> still unaligned
    expect(store.getState().adirs.hdgValid).toBe(false)
    store.getState().advanceTicks(21) // >5.0s -> aligned!
    expect(store.getState().adirs.aligned1).toBe(true)
    expect(store.getState().adirs.attValid).toBe(true)
    expect(store.getState().adirs.hdgValid).toBe(true)

    // 3. Verify engine cannot start without APU Bleed (>= 25 PSI)
    store.getState().setEngMode('IGN/START')
    store.getState().toggleSwitch('fuel.lTk1', true)
    store.getState().toggleSwitch('fuel.rTk1', true)
    store.getState().toggleSwitch('engines.eng1.master', true)
    store.getState().advanceTicks(30)
    expect(store.getState().bleed.leftDuctPsi).toBeLessThan(25)
    expect(store.getState().engines.eng1.n2).toBe(0)
    store.getState().toggleSwitch('engines.eng1.master', false)

    // 4. Enable APU BLEED -> X-BLEED AUTO pressurizes both ducts to ~38 PSI
    store.getState().toggleSwitch('bleed.apuBleed', true)
    store.getState().advanceTicks(12)
    expect(store.getState().bleed.leftDuctPsi).toBeGreaterThanOrEqual(35)
    expect(store.getState().bleed.rightDuctPsi).toBeGreaterThanOrEqual(35)
    expect(store.getState().ecam.memos).toContain('APU BLEED')

    // 5. Start Engine 1 and verify N2 22% light-off, EGT ~550C peak, and stabilization (N1 ~19.5%, N2 ~58%, EGT ~410C)
    store.getState().toggleSwitch('engines.eng1.master', true)
    let sawIgnitionAt22 = false
    let maxEng1Egt = 0
    for (let i = 0; i < 160; i += 1) {
      store.getState().tick()
      const e1 = store.getState().engines.eng1
      if (e1.n2 >= 22 && e1.n2 < 50 && e1.ignition && e1.ff > 0) {
        sawIgnitionAt22 = true
      }
      maxEng1Egt = Math.max(maxEng1Egt, e1.egt)
    }

    expect(sawIgnitionAt22).toBe(true)
    expect(maxEng1Egt).toBeGreaterThanOrEqual(520)
    expect(maxEng1Egt).toBeLessThanOrEqual(575)

    const e1After = store.getState().engines.eng1
    expect(e1After.stabilized).toBe(true)
    expect(e1After.n1).toBeCloseTo(19.5, 0)
    expect(e1After.n2).toBeCloseTo(58.0, 0)
    expect(e1After.egt).toBeGreaterThanOrEqual(400)
    expect(e1After.egt).toBeLessThanOrEqual(420)
    expect(store.getState().elec.gen1Online).toBe(true)
    expect(store.getState().hyd.greenPsi).toBeGreaterThanOrEqual(2900)

    // 6. Start Engine 2, return ENG MODE to NORM, shut down APU -> GEN 1 + GEN 2 power everything
    store.getState().toggleSwitch('engines.eng2.master', true)
    store.getState().advanceTicks(160)
    expect(store.getState().engines.eng2.stabilized).toBe(true)
    expect(store.getState().elec.gen2Online).toBe(true)

    store.getState().setEngMode('NORM')
    store.getState().toggleSwitch('bleed.apuBleed', false)
    store.getState().toggleSwitch('apu.masterSw', false)
    store.getState().advanceTicks(20)

    const sFinal = store.getState()
    expect(sFinal.engines.eng1.stabilized).toBe(true)
    expect(sFinal.engines.eng2.stabilized).toBe(true)
    expect(sFinal.elec.ac1).toBe(true)
    expect(sFinal.elec.ac2).toBe(true)
    expect(sFinal.elec.duPowered).toBe(true)
    expect(sFinal.hyd.greenPsi).toBe(3000)
    expect(sFinal.hyd.bluePsi).toBe(3000)
    expect(sFinal.hyd.yellowPsi).toBe(3000)
  })

  it('flames out an engine if its fuel pumps are switched OFF without X-FEED, and sustains with X-FEED ON', () => {
    const store = createSimStore('READY_FOR_TAXI')
    expect(store.getState().engines.eng1.stabilized).toBe(true)

    // Turn off left & center-left pumps with X-FEED OFF -> Engine 1 flames out
    store.getState().toggleSwitch('fuel.lTk1', false)
    store.getState().toggleSwitch('fuel.lTk2', false)
    store.getState().toggleSwitch('fuel.ctrTk1', false)
    store.getState().advanceTicks(40)
    expect(store.getState().fuel.leftSideFed).toBe(false)
    expect(store.getState().engines.eng1.stabilized).toBe(false)
    expect(store.getState().engines.eng1.ff).toBe(0)

    // Open X-FEED with right pumps active -> left side fed again!
    store.getState().toggleSwitch('fuel.xFeed', true)
    store.getState().tick()
    expect(store.getState().fuel.leftSideFed).toBe(true)
  })

  it('accelerates on TOGA from READY_FOR_TAXI, rotates past VR, and tracks FCU HDG/ALT/SPD on AP1 + A/THR', () => {
    const store = createSimStore('READY_FOR_TAXI')
    expect(store.getState().ecam.memos).toContain('T.O CONFIG NORMAL')

    store.getState().setThrustDetent('BOTH', 'TOGA')
    store.getState().advanceTicks(320) // 32s takeoff roll & initial climb

    const airborne = store.getState()
    expect(airborne.flight.onGround).toBe(false)
    expect(airborne.flight.ias).toBeGreaterThan(airborne.mcdu.vr)
    expect(airborne.flight.alt).toBeGreaterThan(100)

    // Engage AP1 + A/THR, pull CL detent, select HDG 090 and ALT 3000 ft, SPD 220 kt
    store.getState().setThrustDetent('BOTH', 'CL')
    store.getState().setFcuHdgManaged(false)
    store.getState().adjustFcuHdg(49) // 41 + 49 = 90 deg
    store.getState().setFcuSpdManaged(false)
    store.getState().adjustFcuSpd(10) // 210 + 10 = 220 kt
    store.getState().setFcuAltManaged(false)
    store.getState().adjustFcuAlt(-4) // 7000 - 4000 = 3000 ft
    store.getState().toggleSwitch('fcu.ap1', true)
    store.getState().toggleSwitch('fcu.athr', true)

    store.getState().advanceTicks(900) // 90s flight

    const tracked = store.getState()
    expect(tracked.flight.hdg).toBeGreaterThan(85)
    expect(tracked.flight.hdg).toBeLessThan(95)
    expect(tracked.flight.alt).toBeGreaterThan(2900)
    expect(tracked.flight.alt).toBeLessThan(3100)
    expect(tracked.flight.ias).toBeGreaterThan(212)
    expect(tracked.flight.ias).toBeLessThan(228)
  })
})
