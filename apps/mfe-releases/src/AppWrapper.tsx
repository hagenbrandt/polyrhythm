import { useEffect, useRef, createElement } from "react"
import { createApp, type App as VueApp } from "vue"
import App from "./App.vue"

export default function VueWrapper() {
  const containerRef = useRef<HTMLDivElement>(null)
  const appRef = useRef<VueApp<Element> | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const app = createApp(App)
    appRef.current = app
    app.mount(containerRef.current)

    return () => {
      if (appRef.current) {
        appRef.current.unmount()
        appRef.current = null
      }
    }
  }, [])

  return createElement("div", { ref: containerRef, style: { width: "100%", height: "100%" } })
}
