import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { simStore } from '../../sim/store'
import { MainPanelContent } from '../mainpanel/MainPanel'

const state = () => simStore.getState()

beforeEach(() => {
  act(() => {
    state().loadPreset('COLD_AND_DARK')
    state().setPaused(false)
  })
})

afterEach(() => cleanup())

describe('MainPanel (Phase 3)', () => {
  it('keeps DUs dark in Cold & Dark and powers them up in Ready for Taxi', () => {
    render(<MainPanelContent />)
    expect(screen.getByTestId('ewd-dark')).toBeTruthy()
    expect(screen.getByTestId('sd-dark')).toBeTruthy()
    expect(screen.getByTestId('pfd-canvas')).toBeTruthy()
    expect(screen.getByTestId('nd-canvas')).toBeTruthy()

    act(() => state().loadPreset('READY_FOR_TAXI'))
    expect(screen.queryByTestId('ewd-dark')).toBeNull()
    expect(screen.queryByTestId('sd-dark')).toBeNull()
    expect(screen.getByTestId('ewd-messages').textContent).toContain('T.O CONFIG NORMAL')
  })

  it('operates FCU Managed vs Selected modes, knobs, AP1/A/THR, and EFIS ND selectors', () => {
    act(() => state().loadPreset('READY_FOR_TAXI'))
    render(<MainPanelContent />)

    // Initially SPD and HDG are managed (---)
    expect(screen.getByTestId('fcu-spd-lcd').textContent).toContain('---')
    expect(screen.getByTestId('fcu-hdg-lcd').textContent).toContain('---')

    // Pull SPD -> Selected, increment twice (+10 kt -> 220)
    fireEvent.click(screen.getByTestId('fcu-spd-pull'))
    expect(state().fcu.spdManaged).toBe(false)
    expect(screen.getByTestId('fcu-spd-lcd').textContent).toContain('210')
    fireEvent.click(screen.getByTestId('fcu-spd-inc'))
    fireEvent.click(screen.getByTestId('fcu-spd-inc'))
    expect(state().fcu.spd).toBe(220)
    expect(screen.getByTestId('fcu-spd-lcd').textContent).toContain('220')

    // Push SPD -> back to Managed
    fireEvent.click(screen.getByTestId('fcu-spd-push'))
    expect(state().fcu.spdManaged).toBe(true)
    expect(screen.getByTestId('fcu-spd-lcd').textContent).toContain('---')

    // ALT step toggle 1000 -> 100 and increment
    expect(state().fcu.alt).toBe(7000)
    fireEvent.click(screen.getByTestId('fcu-alt-step'))
    expect(state().fcu.altStep).toBe(100)
    fireEvent.click(screen.getByTestId('fcu-alt-inc'))
    expect(state().fcu.alt).toBe(7100)

    // Engage AP1 & A/THR
    fireEvent.click(screen.getByTestId('fcu-ap1'))
    fireEvent.click(screen.getByTestId('fcu-athr'))
    expect(state().fcu.ap1).toBe(true)
    expect(state().fcu.athr).toBe(true)

    // EFIS ND Mode & Range
    fireEvent.click(screen.getByTestId('nd-mode-PLAN'))
    expect(state().fcu.ndMode).toBe('PLAN')
    fireEvent.click(screen.getByTestId('nd-range-80'))
    expect(state().fcu.ndRange).toBe(80)
  })

  it('displays dynamic ECAM alerts on E/WD, switches SD pages via ECP, and clears cautions with CLR', () => {
    act(() => state().loadPreset('READY_FOR_TAXI'))
    render(<MainPanelContent />)

    // Inject ENG 1 FIRE -> Red Master Warn + 3 checklist items + SD auto-selects ENG
    act(() => state().setFailure('eng1Fire', true))
    expect(screen.getByTestId('master-warn').dataset.lit).toBe('true')
    const msgText = screen.getByTestId('ewd-messages').textContent ?? ''
    expect(msgText).toContain('ENG 1 FIRE')
    expect(msgText).toContain('- ENG 1 MASTER ... OFF')
    expect(msgText).toContain('- ENG 1 FIRE PB ... PUSH')
    expect(msgText).toContain('- AGENT 1 ... DISCH')

    // Perform ENG 1 MASTER OFF -> first action line disappears automatically
    act(() => state().toggleSwitch('engines.eng1.master', false))
    expect(screen.getByTestId('ewd-messages').textContent).not.toContain('- ENG 1 MASTER ... OFF')

    // Reset and test Amber caution + ECP page switching + CLR
    act(() => {
      state().loadPreset('READY_FOR_TAXI')
      state().setFailure('hydGLoPr', true)
    })
    expect(screen.getByTestId('master-caut').dataset.lit).toBe('true')
    expect(screen.getByTestId('sd-display').dataset.page).toBe('HYD')
    expect(screen.getByTestId('ewd-messages').textContent).toContain('HYD G RSVR LO PR')

    // Press CLR on ECP -> clears amber caution
    fireEvent.click(screen.getByTestId('ecp-CLR'))
    expect(screen.getByTestId('ewd-messages').textContent).not.toContain('HYD G RSVR LO PR')

    // Cycle through all ECP synoptic pages
    for (const p of ['ENG', 'BLEED', 'ELEC', 'HYD', 'FUEL', 'APU', 'STS'] as const) {
      fireEvent.click(screen.getByTestId(`ecp-${p}`))
      expect(screen.getByTestId('sd-display').dataset.page).toBe(p)
    }
  })
})
