import { useCallback, useEffect, useState } from 'react'
import { Shell, type Route } from './components/Shell'
import { ToastProvider } from './components/Toasts'
import { useCheckins } from './lib/checkins'
import { useApplications } from './lib/store'
import { SearchPage } from './pages/SearchPage'
import { TrackerPage } from './pages/TrackerPage'

// Hash routing keeps it a static site: works on any host with no rewrite rules.
function readRoute(): Route {
  return window.location.hash.startsWith('#/tracker') ? 'tracker' : 'search'
}

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute)
  const { apps, dispatch, storageOk } = useApplications()
  const ci = useCheckins()

  useEffect(() => {
    const onHash = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = useCallback((r: Route) => {
    window.location.hash = `#/${r}`
    setRoute(r)
    window.scrollTo(0, 0)
  }, [])

  return (
    <ToastProvider>
      <Shell route={route} onNavigate={navigate}>
        {!storageOk && (
          <div className="storage-error" role="alert">
            Your browser blocked local storage, so changes will last until you close this tab.
          </div>
        )}
        {route === 'search' ? (
          <SearchPage apps={apps} checkins={ci.checkins} dispatch={dispatch} goTracker={() => navigate('tracker')} />
        ) : (
          <TrackerPage apps={apps} dispatch={dispatch} goSearch={() => navigate('search')} ci={ci} />
        )}
        <footer className="proto-foot">
          Prototype with made-up data · Not affiliated with Handshake ·{' '}
          <button className="link-btn" onClick={() => { if (confirmReset()) { dispatch({ type: 'reset' }); ci.reset() } }}>Reset demo data</button>
        </footer>
      </Shell>
    </ToastProvider>
  )
}

function confirmReset(): boolean {
  // Plain confirm keeps this tiny; it's only a demo control.
  return window.confirm('Reset the Tracker to the sample applications?')
}
