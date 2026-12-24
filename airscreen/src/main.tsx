import "@fontsource-variable/archivo/wdth.css";
import { hydrateRoot, createRoot } from "react-dom/client";
import { App } from "./App";
import { isLive } from "./data/site";
import { routes } from "./routes";
import "./styles.css";

// Only on the preview, while the colour to replace the yellow is being picked.
if (!isLive) import("./lib/colourTrial").then((m) => m.startColourTrial());

const root = document.getElementById("root")!;
const path = window.location.pathname.replace(/\/$/, "").replace(/\.html$/, "") || "/";
const app = <App path={path in routes ? path : "/404"} />;

// The built pages arrive with their HTML already in place; the dev server's don't.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
