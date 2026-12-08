import "./demo/mockApi";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./App.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Badge discret pour signaler qu'il s'agit d'une démonstration.
const badge = document.createElement("div");
badge.textContent = "Démo — données fictives";
badge.style.cssText = [
  "position:fixed",
  "bottom:12px",
  "left:12px",
  "z-index:99999",
  "background:rgba(17,34,85,0.85)",
  "color:#fff",
  "font:600 11px/1 system-ui,sans-serif",
  "padding:6px 10px",
  "border-radius:999px",
  "letter-spacing:0.02em",
  "pointer-events:none",
].join(";");
document.body.appendChild(badge);
