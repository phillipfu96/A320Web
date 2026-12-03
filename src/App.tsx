import { TopBar } from './ui/components/TopBar'
import { MainPanel } from './ui/mainpanel/MainPanel'
import { OverheadPanel } from './ui/overhead/OverheadPanel'
import { PedestalPanel } from './ui/pedestal/PedestalPanel'
import { useSimLoop } from './ui/useSimLoop'
import { useSimStore } from './ui/useSimStore'

export function App() {
  useSimLoop()
  const view = useSimStore((s) => s.activeView)

  return (
    <div className="cockpit-shell">
      <TopBar />
      <main className="cockpit-viewport">
        {view === 'OVERHEAD' && <OverheadPanel />}
        {(view === 'MAIN' || view === 'SPLIT') && <MainPanel />}
        {view === 'PEDESTAL' && <PedestalPanel />}
      </main>
    </div>
  )
}

export default App
