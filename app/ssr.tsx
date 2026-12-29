import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import OledModeProvider from "@/components/OledModeProvider";
import NavLayout from "@/app/(nav)/layout";
import HomePage from "@/app/(nav)/page";
import HelpPage from "@/app/(nav)/help/page";

export function renderRoute(path: string): string {
  if (path === "/help") {
    return renderToStaticMarkup(<OledModeProvider><NavLayout><HelpPage /></NavLayout></OledModeProvider>);
  }
  return renderToStaticMarkup(<OledModeProvider><NavLayout><HomePage /></NavLayout></OledModeProvider>);
}
