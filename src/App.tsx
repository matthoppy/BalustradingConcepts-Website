import type React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Balustrades from "./pages/Balustrades";
import PoolFencing from "./pages/PoolFencing";
import HeatPumpCovers from "./pages/HeatPumpCovers";
import HeatPumpCoverGuide from "./pages/HeatPumpCoverGuide";
import Fencing from "./pages/Fencing";
import Handrails from "./pages/Handrails";
import Designer from "./pages/Designer";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfTrade from "./pages/TermsOfTrade";
import ThankYou from "./pages/ThankYou";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import ProductPage from "./pages/ProductPage";
import ArticlePage from "./pages/ArticlePage";
import Blog from "./pages/Blog";
import BuildingCode from "./pages/BuildingCode";
import { PRODUCT_PAGES } from "./content/productPages";
import HolidayNoticeModal from "./components/HolidayNoticeModal";

// The admin dashboard is its own bundle: customers never download it.
const AdminApp = lazy(() => import("./admin/AdminApp"));

const queryClient = new QueryClient();

/** Every page, shared by the browser app and the build-time prerender (src/entry-server.tsx). */
export const AppShell = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {children}
    </TooltipProvider>
  </QueryClientProvider>
);

export const AppRoutes = () => (
  <>
        <HolidayNoticeModal />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/balustrades" element={<Balustrades />} />
          <Route path="/pool-fencing" element={<PoolFencing />} />
          <Route path="/heat-pump-covers" element={<HeatPumpCovers />} />
          <Route path="/heat-pump-cover-guide" element={<HeatPumpCoverGuide />} />
          <Route path="/fencing" element={<Fencing />} />
          <Route path="/handrails" element={<Handrails />} />
          <Route path="/designer" element={<Designer />} />
          {/* Old service URLs now redirect to the combined Balustrades page */}
          <Route path="/residential-balustrading" element={<Navigate to="/balustrades" replace />} />
          <Route path="/commercial-projects" element={<Navigate to="/balustrades" replace />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-trade" element={<TermsOfTrade />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/projects" element={<Projects />} />
          {PRODUCT_PAGES.map((p) => (
            <Route key={p.path} path={p.path} element={<ProductPage page={p} />} />
          ))}
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="/building-code" element={<BuildingCode />} />
          <Route path="/building-code/:slug" element={<ArticlePage kind="guide" />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<ArticlePage kind="post" />} />
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading the dashboard…</div>}>
                <AdminApp />
              </Suspense>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
  </>
);

const App = () => (
  <AppShell>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppRoutes />
    </BrowserRouter>
  </AppShell>
);

export default App;
