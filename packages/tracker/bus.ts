import type { TrackingEvent } from "./types"

export type { TrackingEvent }

const STORAGE_KEY = "polyrhythm:events"

export const eventBus = {
  publish(event: TrackingEvent) {
    const stored = localStorage.getItem(STORAGE_KEY)
    const events: TrackingEvent[] = stored ? JSON.parse(stored) : []

    events.push(event)

    const recentEvents = events.slice(-100)

    localStorage.setItem(STORAGE_KEY, JSON.stringify(recentEvents))

    window.dispatchEvent(new CustomEvent("polyrhythm-event", { detail: event }))
  },

  subscribe(handler: (event: TrackingEvent) => void): () => void {
    const onStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const events: TrackingEvent[] = JSON.parse(e.newValue)
          const lastEvent = events[events.length - 1]
          if (lastEvent) {
            handler(lastEvent)
          }
        } catch (error) {
          console.error("Failed to parse tracking events from storage:", error)
        }
      }
    }

    const onCustomEvent = (e: Event) => {
      const customEvent = e as CustomEvent<TrackingEvent>
      if (customEvent.detail) {
        handler(customEvent.detail)
      }
    }

    window.addEventListener("storage", onStorageChange)
    window.addEventListener("polyrhythm-event", onCustomEvent)

    return () => {
      window.removeEventListener("storage", onStorageChange)
      window.removeEventListener("polyrhythm-event", onCustomEvent)
    }
  },
}
