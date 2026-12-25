import { createRootRoute } from "@tanstack/react-router";

import serif from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url";
import serifItalic from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2?url";
import sans from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-500-normal.woff2?url";
import sansExt from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-500-normal.woff2?url";
import appCss from "../styles.css?url";
import { RootComponent, RootShell } from "@/components/RootLayout";
import { ErrorComponent, NotFoundComponent } from "@/components/StatusPages";

export const Route = createRootRoute({
  head: ({ matches }) => {
    const isNotFound = matches.length <= 1 || matches.some((m) => m.status === "notFound");
    const meta: Array<Record<string, string>> = [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "Gökhan Tekyıldırım" },
      { property: "og:site_name", content: "geekhan" },
    ];
    if (isNotFound) {
      meta.push({ name: "robots", content: "noindex, nofollow" });
    }
    return {
      meta,
      links: [
        { rel: "stylesheet", href: appCss },
        ...[serif, serifItalic, sans, sansExt].map((href) => ({
          rel: "preload",
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous" as const,
          href,
        })),
        { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
        { rel: "manifest", href: "/manifest.webmanifest" },
        { rel: "ai-catalog", href: "/.well-known/ai-catalog.json" },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});
