import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { initGlobalEventCapture } from "@polyrhythm/tracker"
import "./index.css"
import App from "./App.tsx"

initGlobalEventCapture()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
