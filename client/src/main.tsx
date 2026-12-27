import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import "@/styles/index.css";
import { App } from "@/App";
import { layPaper } from "@/lib/paper";
import { beginVisit } from "@/lib/visit";

layPaper();
beginVisit(window.location);

// Render the app
const rootElement = document.getElementById("root")!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
