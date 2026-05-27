import type { TrackingEvent } from "./types"
export type { TrackingEvent }
export { initGlobalEventCapture } from "./delegated-listener"

const CHANNEL_NAME = "polyrhythm-events"

const channel = (() => {
  try {
    return new BroadcastChannel(CHANNEL_NAME)
  } catch {
    return null
  }
})()

export const eventBus = {
  publish(event: TrackingEvent) {
    if (channel) {
      channel.postMessage(event)
    }

    window.dispatchEvent(new CustomEvent("polyrhythm-event", { detail: event }))
  },

  subscribe(handler: (event: TrackingEvent) => void): () => void {
    const onChannelMessage = (e: MessageEvent) => {
      if (e.data && e.data.type && e.data.payload) {
        handler(e.data as TrackingEvent)
      }
    }

    const onCustomEvent = (e: Event) => {
      const customEvent = e as CustomEvent<TrackingEvent>
      if (customEvent.detail) {
        handler(customEvent.detail)
      }
    }

    if (channel) {
      channel.addEventListener("message", onChannelMessage)
    }
    window.addEventListener("polyrhythm-event", onCustomEvent)

    return () => {
      if (channel) {
        channel.removeEventListener("message", onChannelMessage)
      }
      window.removeEventListener("polyrhythm-event", onCustomEvent)
    }
  },
}
