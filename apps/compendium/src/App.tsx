import { useState, useEffect } from "react"
import { eventBus, type TrackingEvent } from "@polyrhythm/tracker/bus"
import "./App.css"

interface EventStats {
  total: number
  browserEvents: number
  artistsViewed: Set<string>
  releasesViewed: Set<string>
  recordingsPlayed: Set<string>
  mfesLoaded: Set<string>
}

interface EventPayload {
  url?: string
  timestamp: number
  name?: string
  target?: string
  mfe?: string
  percent?: number
  id?: string
  title?: string
  formData?: Record<string, string>
  submittedVia?: string
  metadata?: {
    elementId?: string
    className?: string
    tagName?: string
    text?: string
    inputValue?: string
    from?: string
    to?: string
    [key: string]: string | undefined
  }
}

function App() {
  const [events, setEvents] = useState<TrackingEvent[]>([])
  const [stats, setStats] = useState<EventStats>({
    total: 0,
    browserEvents: 0,
    artistsViewed: new Set(),
    releasesViewed: new Set(),
    recordingsPlayed: new Set(),
    mfesLoaded: new Set(),
  })
  const [filter, setFilter] = useState<TrackingEvent["type"] | "all">("all")

  useEffect(() => {
    const unsubscribe = eventBus.subscribe((event) => {
      setEvents((prev) => [event, ...prev])

      setStats((prev) => {
        const newStats = { ...prev }
        newStats.total += 1

        if (event.type === "artist:viewed") {
          newStats.artistsViewed.add(event.payload.id)
        } else if (event.type === "release:viewed") {
          newStats.releasesViewed.add(event.payload.id)
        } else if (event.type === "recording:played") {
          newStats.recordingsPlayed.add(event.payload.id)
        } else if (event.type === "mfe:mounted") {
          newStats.mfesLoaded.add(event.payload.name)
        } else if (
          event.type === "browser:click" ||
          event.type === "browser:submit" ||
          event.type === "browser:navigation"
        ) {
          newStats.browserEvents += 1
        }

        return newStats
      })
    })

    return () => unsubscribe()
  }, [])

  const filteredEvents = filter === "all" ? events : events.filter((e) => e.type === filter)

  const eventIcon: Record<TrackingEvent["type"], string> = {
    "page:loaded": "📄",
    "page:navigated": "📍",
    "mfe:mounted": "🚀",
    "browser:click": "🖱️",
    "browser:submit": "✅",
    "browser:navigation": "🔗",
    "artist:viewed": "👤",
    "release:viewed": "💿",
    "recording:played": "🎵",
  }

  const eventColor: Record<TrackingEvent["type"], string> = {
    "page:loaded": "#9ca3af",
    "page:navigated": "#6b21a8",
    "mfe:mounted": "#10b981",
    "browser:click": "#3b82f6",
    "browser:submit": "#22c55e",
    "browser:navigation": "#06b6d4",
    "artist:viewed": "#8b5cf6",
    "release:viewed": "#ec4899",
    "recording:played": "#f97316",
  }

  const formatTime = (timestamp: number): string => {
    return new Date(timestamp).toLocaleTimeString()
  }

  const formatPayload = (payload: EventPayload): string => {
    const parts: string[] = []

    if (payload.formData && Object.keys(payload.formData).length > 0) {
      parts.push(`📝 ${JSON.stringify(payload.formData)}`)
    }

    if (payload.submittedVia) {
      parts.push(`via ${payload.submittedVia}`)
    }

    if (payload.metadata) {
      const { text, tagName, inputValue } = payload.metadata
      if (text) parts.push(`"${text}"`)
      if (tagName) parts.push(`<${tagName}>`)
      if (inputValue) parts.push(`input: "${inputValue}"`)
    }

    Object.entries(payload).forEach(([key, value]) => {
      if (key === "timestamp" || key === "metadata" || key === "formData" || key === "submittedVia")
        return
      if (value) parts.push(`${key}: ${value}`)
    })

    return parts.join(" • ") || "—"
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>📊 Polyrhythm Event Dashboard</h1>
        <p>Real-time tracking of user interactions across MFEs</p>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Events</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.browserEvents}</div>
          <div className="stat-label">Browser Events</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.mfesLoaded.size}</div>
          <div className="stat-label">MFEs Loaded</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.artistsViewed.size}</div>
          <div className="stat-label">Artists Viewed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.releasesViewed.size}</div>
          <div className="stat-label">Releases Viewed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.recordingsPlayed.size}</div>
          <div className="stat-label">Recordings Played</div>
        </div>
      </div>

      <div className="filters">
        <button
          className={`filter-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All Events ({events.length})
        </button>
        {(
          [
            "mfe:mounted",
            "browser:click",
            "browser:submit",
            "browser:navigation",
            "artist:viewed",
            "release:viewed",
            "recording:played",
          ] as const
        ).map((type) => (
          <button
            key={type}
            className={`filter-btn ${filter === type ? "active" : ""}`}
            onClick={() => setFilter(type)}
          >
            {eventIcon[type]} {type} ({events.filter((e) => e.type === type).length})
          </button>
        ))}
      </div>

      <div className="events-container">
        <h2>Event Stream</h2>
        <div className="events-list">
          {filteredEvents.length === 0 ? (
            <div className="empty-state">
              <p>No events yet. Start interacting with the MFEs!</p>
            </div>
          ) : (
            filteredEvents.map((event, index) => (
              <div
                key={index}
                className="event-item"
                style={{ borderLeftColor: eventColor[event.type] }}
              >
                <div className="event-icon">{eventIcon[event.type]}</div>
                <div className="event-details">
                  <div className="event-type">{event.type}</div>
                  <div className="event-payload">
                    {formatPayload(event.payload as EventPayload)}
                  </div>
                </div>
                <div className="event-time">{formatTime(event.payload.timestamp)}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default App
