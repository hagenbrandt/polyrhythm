import { eventBus } from "./bus"

export function instrument(mfeName: string) {
  eventBus.publish({
    type: "page:loaded",
    payload: { url: location.href, timestamp: Date.now() },
  })

  eventBus.publish({
    type: "mfe:mounted",
    payload: { name: mfeName, timestamp: Date.now() },
  })

  document.addEventListener("click", (e) => {
    const target = (e.target as HTMLElement).tagName.toLowerCase()
    eventBus.publish({
      type: "click",
      payload: { target, mfe: mfeName, timestamp: Date.now() },
    })
  })

  let maxDepth = 0
  document.addEventListener(
    "scroll",
    () => {
      const depth = Math.round(
        ((window.scrollY + window.innerHeight) / document.body.scrollHeight) * 100
      )
      if (depth > maxDepth) {
        maxDepth = depth
        eventBus.publish({ type: "scroll:depth", payload: { percent: depth, mfe: mfeName } })
      }
    },
    { passive: true }
  )
}
