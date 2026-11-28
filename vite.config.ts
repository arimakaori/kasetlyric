import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Base path sengaja bisa diatur lewat env supaya situs bisa dipindah ke
// sub-path (mis. "/KasetLyric/") atau ke host lain tanpa mengubah kode.
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    target: "es2022",
    sourcemap: true,
  },
});
