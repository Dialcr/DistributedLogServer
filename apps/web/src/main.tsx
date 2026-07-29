import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

try {
  const saved = JSON.parse(localStorage.getItem("dls-settings") || "{}");
  const theme = saved?.state?.theme === "light" ? "light" : "dark";
  document.documentElement.classList.add(theme);
} catch {
  document.documentElement.classList.add("dark");
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
