import type { CockpitView, FailureId, PresetId } from '../../sim/types'
import { useSimStore } from '../useSimStore'

const VIEWS: { id: CockpitView; label: string }[] = [
  { id: 'OVERHEAD', label: 'OVERHEAD' },
  { id: 'MAIN', label: 'MAIN PANEL' },
  { id: 'PEDESTAL', label: 'PEDESTAL & MCDU' },
  { id: 'SPLIT', label: 'SPLIT VIEW' },
]

const PRESETS: { id: PresetId; label: string }[] = [
  { id: 'COLD_AND_DARK', label: 'COLD & DARK' },
  { id: 'APU_RUNNING', label: 'APU RUNNING' },
  { id: 'READY_FOR_TAXI', label: 'READY FOR TAXI' },
]

const FAILURES: { id: FailureId; label: string }[] = [
  { id: 'eng1Fire', label: 'ENG 1 FIRE' },
  { id: 'gen1Fault', label: 'GEN 1 FAULT' },
  { id: 'hydGLoPr', label: 'HYD G LO PR' },
  { id: 'bleed1Fault', label: 'BLEED 1 FAULT' },
]

export function TopBar() {
  const activeView = useSimStore((s) => s.activeView)
  const activePreset = useSimStore((s) => s.activePreset)
  const failures = useSimStore((s) => s.failures)
  const paused = useSimStore((s) => s.paused)

  const setView = useSimStore((s) => s.setView)
  const loadPreset = useSimStore((s) => s.loadPreset)
  const toggleFailure = useSimStore((s) => s.toggleFailure)
  const togglePaused = useSimStore((s) => s.togglePaused)
  const resetSim = useSimStore((s) => s.resetSim)

  return (
    <header className="topbar" data-testid="topbar">
      <div className="topbar-group" role="group" aria-label="Cockpit Views">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            className={`topbar-btn ${activeView === v.id ? 'active-view' : ''}`}
            onClick={() => setView(v.id)}
          >
            [ {v.label} ]
          </button>
        ))}
      </div>

      <div className="topbar-sep" />

      <div className="topbar-group" role="group" aria-label="Aircraft Presets">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`topbar-btn ${activePreset === p.id ? 'active-preset' : ''}`}
            onClick={() => loadPreset(p.id)}
          >
            [ {p.label} ]
          </button>
        ))}
      </div>

      <div className="topbar-sep" />

      <div className="topbar-group" role="group" aria-label="Failure Injector">
        {FAILURES.map((f) => {
          const active = failures[f.id]
          return (
            <button
              key={f.id}
              type="button"
              className={`topbar-btn failure-btn ${active ? 'failure-active' : ''}`}
              onClick={() => toggleFailure(f.id)}
            >
              <span className={`failure-led ${active ? 'on' : ''}`} />
              [ {f.label} ]
            </button>
          )
        })}
      </div>

      <div className="topbar-sep" />

      <div className="topbar-group" role="group" aria-label="Simulation Controls">
        <span className={`sim-rate-badge ${paused ? 'paused' : ''}`}>
          {paused ? 'SIM PAUSED' : 'SIM 10Hz'}
        </span>
        <button type="button" className="topbar-btn" onClick={togglePaused}>
          [ {paused ? 'RUN' : 'PAUSE'} ]
        </button>
        <button type="button" className="topbar-btn" onClick={resetSim}>
          [ RESET ]
        </button>
      </div>
    </header>
  )
}
