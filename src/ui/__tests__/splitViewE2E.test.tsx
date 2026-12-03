import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '../../App'
import { simStore } from '../../sim/store'

const state = () => simStore.getState()

beforeEach(() => {
  act(() => {
    state().loadPreset('COLD_AND_DARK')
    state().setView('SPLIT')
    state().setPaused(false)
  })
})

afterEach(() => cleanup())

describe('App End-to-End Integration & Split View (Phase 5)', () => {
  it('boots directly into SPLIT VIEW showing Overhead, Main Panel, and Pedestal simultaneously', () => {
    render(<App />)
    expect(screen.getByTestId('topbar')).toBeTruthy()
    expect(screen.getByTestId('split-cockpit-view')).toBeTruthy()
    expect(screen.getByTestId('overhead-panel')).toBeTruthy()
    expect(screen.getByTestId('main-panel')).toBeTruthy()
    expect(screen.getByTestId('pedestal-panel')).toBeTruthy()
  })

  it('switches cleanly across OVERHEAD, MAIN PANEL, PEDESTAL & MCDU, and SPLIT VIEW', () => {
    render(<App />)

    fireEvent.click(screen.getByText('[ OVERHEAD ]'))
    expect(screen.getByTestId('overhead-panel')).toBeTruthy()
    expect(screen.queryByTestId('main-panel')).toBeNull()

    fireEvent.click(screen.getByText('[ MAIN PANEL ]'))
    expect(screen.getByTestId('main-panel')).toBeTruthy()
    expect(screen.queryByTestId('pedestal-panel')).toBeNull()

    fireEvent.click(screen.getByText('[ PEDESTAL & MCDU ]'))
    expect(screen.getByTestId('pedestal-panel')).toBeTruthy()
    expect(screen.queryByTestId('overhead-panel')).toBeNull()

    fireEvent.click(screen.getByText('[ SPLIT VIEW ]'))
    expect(screen.getByTestId('split-cockpit-view')).toBeTruthy()
  })

  it('completes a full Cold & Dark -> APU -> ADIRS -> Engine Start -> Takeoff -> Autopilot flow inside Split View', () => {
    render(<App />)

    // 1. Overhead: BAT 1 + BAT 2, Fuel Pumps, ADIRS NAV, APU Start + APU Bleed
    fireEvent.click(screen.getByTestId('elec-bat1'))
    fireEvent.click(screen.getByTestId('elec-bat2'))
    fireEvent.click(screen.getByTestId('fuel-lTk1'))
    fireEvent.click(screen.getByTestId('fuel-rTk1'))
    fireEvent.click(screen.getByTestId('ir1-sel'))
    fireEvent.click(screen.getByTestId('apu-master'))
    act(() => state().advanceTicks(25))
    fireEvent.click(screen.getByTestId('apu-start'))
    act(() => state().advanceTicks(110))
    expect(state().apu.avail).toBe(true)
    expect(state().adirs.hdgValid).toBe(true)
    expect(state().elec.duPowered).toBe(true)

    fireEvent.click(screen.getByTestId('bleed-apu'))

    // 2. Pedestal: ENG MODE -> IGN/START, start ENG 1 & ENG 2
    fireEvent.click(screen.getByTestId('eng-mode-sel'))
    fireEvent.click(screen.getByTestId('eng1-master'))
    fireEvent.click(screen.getByTestId('eng2-master'))
    act(() => state().advanceTicks(240))
    expect(state().engines.eng1.stabilized).toBe(true)
    expect(state().engines.eng2.stabilized).toBe(true)

    // 3. Configure for Takeoff: Flaps 1, Release Parking Brake -> T.O CONFIG NORMAL memo
    fireEvent.click(screen.getByTestId('flaps-1'))
    fireEvent.click(screen.getByTestId('park-brk-toggle'))
    expect(screen.getByTestId('ewd-messages').textContent).toContain('T.O CONFIG NORMAL')

    // 4. Advance Thrust Levers to TOGA -> Liftoff -> Engage AP1 + A/THR
    fireEvent.click(screen.getByTestId('thr-both-TOGA'))
    act(() => state().advanceTicks(320))
    expect(state().flight.onGround).toBe(false)
    expect(state().flight.alt).toBeGreaterThan(200)

    fireEvent.click(screen.getByTestId('thr-both-CL'))
    fireEvent.click(screen.getByTestId('fcu-ap1'))
    fireEvent.click(screen.getByTestId('fcu-athr'))
    act(() => state().advanceTicks(180))
    expect(state().fcu.ap1).toBe(true)
    expect(state().flight.fma.col5Ap).toBe('AP1')
    expect(state().flight.alt).toBeGreaterThan(800)
  })
})
