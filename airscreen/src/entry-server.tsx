import { renderToString } from "react-dom/server";
import { App } from "./App";
import { siteUrl, isLive } from "./data/site";
import { routes } from "./routes";

export { routes, siteUrl, isLive };
export const render = (path: string) => renderToString(<App path={path} />);
