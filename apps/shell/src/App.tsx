import { lazy, Suspense, useState } from "react"
import { MfeErrorBoundary } from "./MfeErrorBoundary"

const MfeArtists = lazy(() => import("mfeArtists/App"))
const MfeReleases = lazy(() => import("mfeReleases/App"))
const MfeRecordings = lazy(() => import("mfeRecordings/App"))

type MfeName = "artists" | "releases" | "recordings"

const mfes: Record<MfeName, { label: string; component: React.ComponentType; stack: string }> = {
  artists: { label: "Artists", component: MfeArtists, stack: "React" },
  releases: { label: "Releases", component: MfeReleases, stack: "Vue 3" },
  recordings: { label: "Recordings", component: MfeRecordings, stack: "Svelte" },
}

export default function App() {
  const [active, setActive] = useState<MfeName>("artists")
  const { component: MFE, stack } = mfes[active]

  return (
    <div className="shell">
      <header className="shell-header">
        <span className="shell-title">polyrhythm</span>
        <nav className="shell-nav">
          {(Object.entries(mfes) as [MfeName, (typeof mfes)[MfeName]][]).map(
            ([key, { label, stack }]) => (
              <button
                key={key}
                className={`nav-btn ${active === key ? "active" : ""}`}
                onClick={() => setActive(key)}
              >
                {label}
                <span className="stack-badge">{stack}</span>
              </button>
            )
          )}
        </nav>
      </header>

      <main className="shell-main">
        <MfeErrorBoundary key={active} name={mfes[active].label}>
          <Suspense fallback={<div className="mfe-loading">Loading {mfes[active].label}…</div>}>
            <MFE />
          </Suspense>
        </MfeErrorBoundary>
      </main>

      <footer className="shell-footer">
        <span>
          Active MFE: <strong>{mfes[active].label}</strong>
        </span>
        <span>
          Stack: <strong>{stack}</strong>
        </span>
        <span className="footer-event-hint">
          Open compendium on{" "}
          <a href="http://localhost:3004" target="_blank">
            :3004
          </a>{" "}
          to see live events
        </span>
      </footer>
    </div>
  )
}
