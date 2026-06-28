import "leaflet/dist/leaflet.css";
import "./styles.css";
import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router";
import { AppShell } from "./components/AppShell";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AssetsPage } from "./pages/AssetsPage";
import { MapPage } from "./pages/MapPage";
import { ComplaintsPage } from "./pages/ComplaintsPage";
import { OperationsPage } from "./pages/OperationsPage";
import { DocumentsPage } from "./pages/DocumentsPage";
import { AiPage } from "./pages/AiPage";
import { CitizenPage } from "./pages/CitizenPage";
import { AuditPage } from "./pages/AuditPage";
import { RouteAdvisoryPage } from "./pages/RouteAdvisoryPage";
import { I18nProvider } from "./lib/i18n";

const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "assets", element: <AssetsPage /> },
      { path: "map", element: <MapPage /> },
      { path: "route-advisory", element: <RouteAdvisoryPage /> },
      { path: "complaints", element: <ComplaintsPage /> },
      { path: "operations", element: <OperationsPage /> },
      { path: "documents", element: <DocumentsPage /> },
      { path: "ai", element: <AiPage /> },
      { path: "citizen", element: <CitizenPage /> },
      { path: "audit", element: <AuditPage /> }
    ]
  }
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <I18nProvider>
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nProvider>
  </React.StrictMode>
);
