import { defineConfig } from "vite"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import federation from "@originjs/vite-plugin-federation"

export default defineConfig({
  plugins: [
    svelte(),
    federation({
      name: "mfeRecordings",
      filename: "remoteEntry.js",
      exposes: { "./App": "./src/App.svelte" },
      shared: ["svelte"],
    }),
  ],
  server: { port: 3003 },
  preview: { port: 3003 },
  build: { target: "esnext" },
})
