import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Hanya subset latin + latin-ext. latin-ext wajib karena vokal panjang (ō, ū)
// berada di Latin Extended-A.
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-ext-400.css";
import "@fontsource/ibm-plex-sans/latin-ext-500.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";

import "./styles/global.css";
import { App } from "./app/App";

const akar = document.getElementById("root");

if (!akar) {
  throw new Error("Elemen #root tidak ditemukan.");
}

createRoot(akar).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
