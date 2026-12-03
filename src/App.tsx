import { TopBar } from './ui/components/TopBar'
import { MainPanel } from './ui/mainpanel/MainPanel'
import { OverheadPanel } from './ui/overhead/OverheadPanel'
import { PedestalPanel } from './ui/pedestal/PedestalPanel'
import { SplitCockpitView } from './ui/SplitCockpitView'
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
        {view === 'MAIN' && <MainPanel />}
        {view === 'PEDESTAL' && <PedestalPanel />}
        {view === 'SPLIT' && <SplitCockpitView />}
      </main>
    </div>
  )
}

export default App
