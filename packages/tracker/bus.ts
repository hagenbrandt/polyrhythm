import type { TrackingEvent } from "./types"

const CHANNEL = "polyrhythm:events"

export const eventBus = {
  publish(event: TrackingEvent) {
    new BroadcastChannel(CHANNEL).postMessage(event)
  },
  subscribe(handler: (event: TrackingEvent) => void): () => void {
    const ch = new BroadcastChannel(CHANNEL)
    ch.onmessage = (e) => handler(e.data as TrackingEvent)
    return () => ch.close()
  },
}
