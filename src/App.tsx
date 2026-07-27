import { LocationPicker } from './components/LocationPicker'
import { MoonriseDisplay } from './components/MoonriseDisplay'
import { useMoonriseSession } from './hooks/useMoonriseSession'

export default function App() {
  const { location, setLocation, load, handleExpire, retry } =
    useMoonriseSession()

  return (
    <div className="app-shell">
      <div className="sky" aria-hidden="true">
        <div className="moon-glow" />
        <div className="stars" />
      </div>

      <main className="widget">
        <header className="widget-header">
          <p className="brand">Moonrise</p>
          <h1>How long until the next moonrise?</h1>
        </header>

        <LocationPicker
          selected={location}
          onSelect={setLocation}
          disabled={load.status === 'loading'}
        />

        <div className="stage" aria-busy={load.status === 'loading'}>
          {load.status === 'idle' ? (
            <p className="stage-message">Choose a location to start counting.</p>
          ) : null}

          {load.status === 'loading' ? (
            <div className="stage-loading" role="status">
              <div className="pulse-ring" aria-hidden="true" />
              <p>Finding the next moonrise…</p>
            </div>
          ) : null}

          {load.status === 'ready' ? (
            <MoonriseDisplay data={load.data} onExpire={handleExpire} />
          ) : null}

          {load.status === 'empty' ? (
            <div className="stage-message" role="status">
              <p>{load.message}</p>
            </div>
          ) : null}

          {load.status === 'error' ? (
            <div className="stage-error" role="alert">
              <p>{load.message}</p>
              <button type="button" className="retry" onClick={retry}>
                Try again
              </button>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  )
}
