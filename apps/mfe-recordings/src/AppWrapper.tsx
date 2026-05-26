import { useEffect, useRef } from "react"
import { mount } from "svelte"
import App from "./App.svelte"

export default function SvelteWrapper() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    containerRef.current.innerHTML = ""

    mount(App, {
      target: containerRef.current,
    })

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = ""
      }
    }
  }, [])

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
}
