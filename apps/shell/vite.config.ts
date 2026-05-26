import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import federation from "@originjs/vite-plugin-federation"

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "shell",
      remotes: {
        mfeArtists: "http://localhost:3001/assets/remoteEntry.js",
        mfeReleases: "http://localhost:3002/assets/remoteEntry.js",
        mfeRecordings: "http://localhost:3003/assets/remoteEntry.js",
      },
      shared: ["react", "react-dom"],
    }),
  ],
  server: { port: 3000 },
  preview: { port: 3000 },
  build: { target: "esnext" },
})
