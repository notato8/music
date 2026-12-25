import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  base: "/music/",
  plugins: [react(), VitePWA({
    registerType: "autoUpdate",
    manifest: false,
    includeAssets: ["favicon.svg", "icon.png"],
    workbox: {
      navigateFallback: "index.html"
    }
  })],
})
