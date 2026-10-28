import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { applyLiteClass } from "./utils/lite";
import "./index.css";

// Set the class before the first paint so a lite visitor never sees one frame
// of the full-motion layout.
applyLiteClass();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
