import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { StoreProvider } from "./lib/store";
import { routes } from "./routes";

export function App({ path }: { path: string }) {
  const route = routes[path] ?? routes["/404"];
  return (
    <StoreProvider start={route.start}>
      <a className="skip" href="#main">
        Skip to the page
      </a>
      <Header path={path} over={route.overPicture} />
      <main id="main">{route.page}</main>
      <Footer />
    </StoreProvider>
  );
}
