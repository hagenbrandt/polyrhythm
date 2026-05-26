import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import vue from "@vitejs/plugin-vue"
import federation from "@originjs/vite-plugin-federation"

export default defineConfig({
  plugins: [
    react(),
    vue(),
    federation({
      name: "mfeReleases",
      filename: "remoteEntry.js",
      exposes: { "./App": "./src/AppWrapper.tsx" },
      shared: ["react", "react-dom", "vue"],
    }),
  ],
  server: { port: 3002 },
  preview: { port: 3002 },
  build: { target: "esnext" },
})
