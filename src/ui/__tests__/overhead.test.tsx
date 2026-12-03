import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { simStore } from '../../sim/store'
import { TopBar } from '../components/TopBar'
import { OverheadPanelContent } from '../overhead/OverheadPanel'

const state = () => simStore.getState()

function renderCockpit() {
  return render(
    <>
      <TopBar />
      <OverheadPanelContent />
    </>,
  )
}

beforeEach(() => {
  act(() => {
    state().loadPreset('COLD_AND_DARK')
    state().setPaused(false)
  })
})

afterEach(() => cleanup())

describe('TopBar', () => {
  it('renders views, presets, failures and sim controls', () => {
    renderCockpit()
    for (const label of [
      '[ OVERHEAD ]',
      '[ MAIN PANEL ]',
      '[ PEDESTAL & MCDU ]',
      '[ SPLIT VIEW ]',
      '[ COLD & DARK ]',
      '[ APU RUNNING ]',
      '[ READY FOR TAXI ]',
      '[ ENG 1 FIRE ]',
      '[ GEN 1 FAULT ]',
      '[ HYD G LO PR ]',
      '[ BLEED 1 FAULT ]',
      '[ PAUSE ]',
      '[ RESET ]',
    ]) {
      expect(screen.getByText(label)).toBeTruthy()
    }
    expect(screen.getByText('SIM 10Hz')).toBeTruthy()
  })

  it('switches view, loads presets, toggles failures and pause', () => {
    renderCockpit()
    fireEvent.click(screen.getByText('[ OVERHEAD ]'))
    expect(state().activeView).toBe('OVERHEAD')

    fireEvent.click(screen.getByText('[ APU RUNNING ]'))
    expect(state().activePreset).toBe('APU_RUNNING')
    expect(state().apu.avail).toBe(true)

    const gen1 = screen.getByText('[ GEN 1 FAULT ]').closest('button')!
    fireEvent.click(gen1)
    expect(state().failures.gen1Fault).toBe(true)
    expect(gen1.className).toContain('failure-active')

    fireEvent.click(screen.getByText('[ PAUSE ]'))
    expect(state().paused).toBe(true)
    expect(screen.getByText('SIM PAUSED')).toBeTruthy()
  })
})

describe('OverheadPanel', () => {
  it('renders all spec subpanels', () => {
    renderCockpit()
    for (const id of [
      'ovh-adirs',
      'ovh-fltctl',
      'ovh-extlt',
      'ovh-fire',
      'ovh-hyd',
      'ovh-fuel',
      'ovh-elec',
      'ovh-bleed',
      'ovh-apu',
      'ovh-signs',
      'ovh-antiice',
    ]) {
      expect(screen.getByTestId(id)).toBeTruthy()
    }
  })

  it('drives a Cold & Dark -> APU AVAIL flow purely through overhead clicks', () => {
    renderCockpit()
    fireEvent.click(screen.getByTestId('elec-bat1'))
    fireEvent.click(screen.getByTestId('elec-bat2'))
    expect(state().elec.bat1 && state().elec.bat2).toBe(true)

    fireEvent.click(screen.getByTestId('apu-master'))
    expect(state().apu.masterSw).toBe(true)
    act(() => state().advanceTicks(25))
    expect(state().apu.flapOpen).toBe(true)

    fireEvent.click(screen.getByTestId('apu-start'))
    act(() => state().advanceTicks(120))
    expect(state().apu.avail).toBe(true)

    fireEvent.click(screen.getByTestId('bleed-apu'))
    expect(state().bleed.apuBleed).toBe(true)
  })

  it('aligns an IR via the rotary selector and shows the ALIGN light meanwhile', () => {
    renderCockpit()
    fireEvent.click(screen.getByTestId('elec-bat1'))
    fireEvent.click(screen.getByTestId('elec-bat2'))
    act(() => state().advanceTicks(1))
    const ir1 = screen.getByTestId('ir1-sel')
    fireEvent.click(ir1)
    expect(state().adirs.ir1).toBe('NAV')
    expect(screen.getByTestId('ir1-align').dataset.lit).toBe('true')
    act(() => state().advanceTicks(60))
    expect(state().adirs.aligned1).toBe(true)
    expect(screen.getByTestId('ir1-align').dataset.lit).toBe('false')
  })

  it('requires opening the fire guard before pulling the ENG 1 fire handle', () => {
    renderCockpit()
    const pb = screen.getByTestId('eng1-fire-pb')
    fireEvent.click(pb)
    expect(state().fire.eng1FirePb).toBe(false)
    fireEvent.click(pb)
    expect(state().fire.eng1FirePb).toBe(true)
    fireEvent.click(screen.getByTestId('eng1-fire-agent1'))
    expect(state().fire.eng1Agent1Disch).toBe(true)
  })

  it('does not discharge an agent when the handle is not pulled', () => {
    renderCockpit()
    fireEvent.click(screen.getByTestId('eng2-fire-agent1'))
    expect(state().fire.eng2Agent1Disch).toBe(false)
  })
})
