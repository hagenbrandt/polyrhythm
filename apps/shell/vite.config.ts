import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import federation from "@originjs/vite-plugin-federation"

const isDev = process.env.NODE_ENV === "development"
const remotes = isDev
  ? {
      mfeArtists: "http://localhost:3001/assets/remoteEntry.js",
      mfeReleases: "http://localhost:3002/assets/remoteEntry.js",
      mfeRecordings: "http://localhost:3003/assets/remoteEntry.js",
    }
  : {
      mfeArtists: "http://localhost/artists/assets/remoteEntry.js",
      mfeReleases: "http://localhost/releases/assets/remoteEntry.js",
      mfeRecordings: "http://localhost/recordings/assets/remoteEntry.js",
    }

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "shell",
      remotes,
      shared: ["react", "react-dom"],
    }),
  ],
  server: { port: 3000 },
  preview: { port: 3000 },
  build: { target: "esnext" },
})
