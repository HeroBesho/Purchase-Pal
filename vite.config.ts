import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// `npm run build:app` sets APP_BUILD=1: a static single-page build (dist/client)
// that Capacitor packages into the Android app. Normal `npm run build` makes the web/PWA build.
const isAppBuild = process.env["APP_BUILD"] === "1";

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tanstackStart(
      isAppBuild
        ? { spa: { enabled: true, prerender: { outputPath: "/index.html" } } }
        : { server: { entry: "server" } },
    ),
    viteReact(),
    tailwindcss(),
    ...(isAppBuild ? [] : [nitro()]),
  ],
  resolve: {
    alias: { "@": new URL("./src", import.meta.url).pathname },
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"],
  },
});
