import React from "react";
import { createRoot } from "react-dom/client";
import "@/styles/globals.css";

import OledModeProvider from "@/components/OledModeProvider";
import NavLayout from "@/app/(nav)/layout";
import HomePage from "@/app/(nav)/page";
import HelpPage from "@/app/(nav)/help/page";
import SchedulePage from "@/app/(nav)/schedule/page";
import DashboardLayout from "@/app/dashboard/layout";
import DashboardPage from "@/app/dashboard/page";
import SettingsPage from "@/app/dashboard/settings/page";
import StandingsPage from "@/app/dashboard/standings/page";
import TrackMapPage from "@/app/dashboard/track-map/page";
import WeatherPage from "@/app/dashboard/weather/page";

function DriverStub() {
  return <div><p>comming soon</p></div>;
}

function routePath() {
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

function RoutedApp() {
  const path = routePath();
  if (path === "/dashboard" || path === "/dashboard/") {
    return <DashboardLayout><DashboardPage /></DashboardLayout>;
  }
  if (path === "/dashboard/settings") return <DashboardLayout><SettingsPage /></DashboardLayout>;
  if (path === "/dashboard/standings") return <DashboardLayout><StandingsPage /></DashboardLayout>;
  if (path === "/dashboard/track-map") return <DashboardLayout><TrackMapPage /></DashboardLayout>;
  if (path === "/dashboard/weather") return <DashboardLayout><WeatherPage /></DashboardLayout>;
  if (path.startsWith("/dashboard/driver/")) return <DashboardLayout><DriverStub /></DashboardLayout>;
  if (path === "/schedule") return <NavLayout><SchedulePage /></NavLayout>;
  if (path === "/help") return <NavLayout><HelpPage /></NavLayout>;
  return <NavLayout><HomePage /></NavLayout>;
}

const el = document.getElementById("root");
if (el) {
  createRoot(el).render(
    <OledModeProvider>
      <RoutedApp />
    </OledModeProvider>
  );
}
