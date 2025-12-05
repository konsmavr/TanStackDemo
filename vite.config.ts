// vite.config.ts
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import react from '@vitejs/plugin-react'


const host = process.env.TAURI_DEV_HOST;



export default defineConfig({
  server: {
    port: 3000,
    strictPort:true,
    host:host || false,
    hmr:host 
    ? {
      protocol: "ws",
      host,
      port:1421,
    } : 
    undefined,
    watch :{
      ignored : ["**/src-tauri/**"]
    }
  },
  plugins: [
    tsConfigPaths(),
    tanstackStart(),
    // react's vite plugin must come after start's vite plugin
    viteReact(),
    tailwindcss(),
  ],
  clearScreen: false,
});
