import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import federation from "@originjs/vite-plugin-federation"

export default defineConfig({
  plugins: [
    react(),
    svelte(),
    federation({
      name: "mfeRecordings",
      filename: "remoteEntry.js",
      exposes: { "./App": "./src/AppWrapper.tsx" },
      shared: ["react", "react-dom", "svelte"],
    }),
  ],
  server: { port: 3003 },
  preview: { port: 3003 },
  build: { target: "esnext" },
})
