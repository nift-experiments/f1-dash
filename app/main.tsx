import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "@/styles/globals.css";

import OledModeProvider from "@/components/OledModeProvider";
import NavLayout from "@/app/(nav)/layout";
import HomePage from "@/app/(nav)/page";

const HelpPage = lazy(() => import("@/app/(nav)/help/page"));
const SchedulePage = lazy(() => import("@/app/(nav)/schedule/page"));

function lazyDashboardPage(loadPage: () => Promise<{ default: React.ComponentType }>) {
	return lazy(async () => {
		const [layoutModule, pageModule] = await Promise.all([import("@/app/dashboard/layout"), loadPage()]);
		const Layout = layoutModule.default;
		const Page = pageModule.default;
		return { default: () => <Layout><Page /></Layout> };
	});
}

const DashboardPage = lazyDashboardPage(() => import("@/app/dashboard/page"));
const SettingsPage = lazyDashboardPage(() => import("@/app/dashboard/settings/page"));
const StandingsPage = lazyDashboardPage(() => import("@/app/dashboard/standings/page"));
const TrackMapPage = lazyDashboardPage(() => import("@/app/dashboard/track-map/page"));
const WeatherPage = lazyDashboardPage(() => import("@/app/dashboard/weather/page"));

const DriverPage = lazy(async () => {
	const layoutModule = await import("@/app/dashboard/layout");
	const Layout = layoutModule.default;
	return { default: () => <Layout><DriverStub /></Layout> };
});

function DriverStub() {
  return <div><p>comming soon</p></div>;
}

function RouteFallback() {
  return <div role="status" className="flex h-screen w-full items-center justify-center text-sm text-zinc-500">Loading...</div>;
}

function routePath() {
  return window.location.pathname.replace(/\/+$/, "") || "/";
}

function RoutedApp() {
  const path = routePath();
  if (path === "/dashboard" || path === "/dashboard/") return <DashboardPage />;
  if (path === "/dashboard/settings") return <SettingsPage />;
  if (path === "/dashboard/standings") return <StandingsPage />;
  if (path === "/dashboard/track-map") return <TrackMapPage />;
  if (path === "/dashboard/weather") return <WeatherPage />;
  if (path.startsWith("/dashboard/driver/")) return <DriverPage />;
  if (path === "/schedule") return <NavLayout><SchedulePage /></NavLayout>;
  if (path === "/help") return <NavLayout><HelpPage /></NavLayout>;
  return <NavLayout><HomePage /></NavLayout>;
}

const el = document.getElementById("root");
if (el) {
  createRoot(el).render(
    <OledModeProvider>
      <Suspense fallback={<RouteFallback />}>
        <RoutedApp />
      </Suspense>
    </OledModeProvider>
  );
}
