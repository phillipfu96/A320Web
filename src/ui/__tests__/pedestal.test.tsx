import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { simStore } from '../../sim/store'
import { PedestalPanelContent } from '../pedestal/PedestalPanel'

const state = () => simStore.getState()

function typeOnMcdu(str: string) {
  for (const ch of str) {
    fireEvent.click(screen.getByTestId(`mcdu-key-${ch}`))
  }
}

beforeEach(() => {
  act(() => {
    state().loadPreset('COLD_AND_DARK')
    state().setPaused(false)
  })
})

afterEach(() => cleanup())

describe('PedestalPanel (Phase 4)', () => {
  it('operates Thrust Quadrant detents, ENG MODE, ENG MASTER 1/2, Flaps, Speedbrake, and Parking Brake', () => {
    act(() => state().loadPreset('APU_RUNNING'))
    render(<PedestalPanelContent />)

    // Switch ENG MODE -> IGN/START (NORM -> IGN/START on click)
    fireEvent.click(screen.getByTestId('eng-mode-sel'))
    expect(state().engines.engMode).toBe('IGN/START')

    // Turn ON ENG MASTER 1 and advance ticks to start Engine 1
    fireEvent.click(screen.getByTestId('eng1-master'))
    expect(state().engines.eng1.master).toBe(true)
    act(() => state().advanceTicks(220))
    expect(state().engines.eng1.stabilized).toBe(true)

    // Thrust detents (BOTH -> FLX, individual ENG 2 -> CL)
    fireEvent.click(screen.getByTestId('thr-both-FLX'))
    expect(state().engines.eng1.thrustLever).toBe('FLX')
    expect(state().engines.eng2.thrustLever).toBe('FLX')

    fireEvent.click(screen.getByTestId('thr2-CL'))
    expect(state().engines.eng2.thrustLever).toBe('CL')

    // Flaps, Speedbrake, Parking Brake
    fireEvent.click(screen.getByTestId('flaps-2'))
    expect(state().flight.flaps).toBe(2)

    fireEvent.click(screen.getByTestId('spdbrk-1/2'))
    expect(state().flight.speedbrake).toBe(0.5)

    expect(state().flight.parkBrk).toBe(true)
    fireEvent.click(screen.getByTestId('park-brk-toggle'))
    expect(state().flight.parkBrk).toBe(false)
  })

  it('keeps MCDU CRT dark in Cold & Dark and supports scratchpad + LSK edits across INIT, F-PLN, PERF, and PROG', () => {
    render(<PedestalPanelContent />)
    expect(screen.getByTestId('mcdu-screen').dataset.powered).toBe('false')

    act(() => state().loadPreset('APU_RUNNING'))
    expect(screen.getByTestId('mcdu-screen').dataset.powered).toBe('true')
    expect(screen.getByTestId('mcdu-title').textContent).toBe('INIT')

    // Edit FLT NBR (LSK 3L) and CRZ FL (LSK 6L) on INIT
    typeOnMcdu('VLG841')
    expect(screen.getByTestId('mcdu-scratchpad').textContent).toBe('VLG841')
    fireEvent.click(screen.getByTestId('mcdu-lsk-3L'))
    expect(state().mcdu.fltNbr).toBe('VLG841')

    typeOnMcdu('320')
    fireEvent.click(screen.getByTestId('mcdu-lsk-6L'))
    expect(state().mcdu.crzFl).toBe(320)

    // Format error + CLR handling
    typeOnMcdu('BAD')
    fireEvent.click(screen.getByTestId('mcdu-lsk-5L'))
    expect(screen.getByTestId('mcdu-scratchpad').textContent).toBe('FORMAT ERROR')
    fireEvent.click(screen.getByTestId('mcdu-key-CLR'))
    expect(state().mcdu.scratchpad).toBe('')

    // Switch to PERF and update V1 / VR / V2
    fireEvent.click(screen.getByTestId('mcdu-page-PERF'))
    expect(screen.getByTestId('mcdu-title').textContent).toBe('TAKE OFF')
    typeOnMcdu('140')
    fireEvent.click(screen.getByTestId('mcdu-lsk-1L'))
    expect(state().mcdu.v1).toBe(140)

    // Switch to F-PLN and insert waypoint CASPE at LSK 3L
    fireEvent.click(screen.getByTestId('mcdu-page-FPLN'))
    expect(screen.getByTestId('mcdu-title').textContent).toContain('F-PLN')
    const prevCount = state().mcdu.waypoints.length
    typeOnMcdu('CASPE')
    fireEvent.click(screen.getByTestId('mcdu-lsk-3L'))
    expect(state().mcdu.waypoints.length).toBe(prevCount + 1)
    expect(state().mcdu.waypoints.some((w) => w.ident === 'CASPE')).toBe(true)

    // Switch to PROG
    fireEvent.click(screen.getByTestId('mcdu-page-PROG'))
    expect(screen.getByTestId('mcdu-title').textContent).toContain('VLG841')
  })
})
