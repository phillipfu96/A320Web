import { TopBar } from './ui/components/TopBar'
import { MainPanel } from './ui/mainpanel/MainPanel'
import { OverheadPanel } from './ui/overhead/OverheadPanel'
import { useSimLoop } from './ui/useSimLoop'
import { useSimStore } from './ui/useSimStore'

function PendingPanel({ title }: { title: string }) {
  return (
    <div className="pending-panel" data-testid={`pending-${title}`}>
      <span>{title}</span>
    </div>
  )
}

export function App() {
  useSimLoop()
  const view = useSimStore((s) => s.activeView)

  return (
    <div className="cockpit-shell">
      <TopBar />
      <main className="cockpit-viewport">
        {view === 'OVERHEAD' && <OverheadPanel />}
        {(view === 'MAIN' || view === 'SPLIT') && <MainPanel />}
        {view === 'PEDESTAL' && <PendingPanel title="PEDESTAL" />}
      </main>
    </div>
  )
}

export default App
