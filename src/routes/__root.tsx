import {
  Outlet,
  Link,
  createRootRoute,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import serif from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url";
import sans from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-500-normal.woff2?url";
import appCss from "../styles.css?url";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { LangProvider, useLang } from "@/lib/lang";
import { ogImage, routeMeta } from "@/data/site";

function NotFoundComponent() {
  const { lang } = useLang();
  useEffect(() => {
    document.title = lang === "tr" ? "404 — Sayfa bulunamadı" : "404 — Page not found";
  }, [lang]);
  return (
    <section className="wrap status-page">
      <div>
        <h1>
          404<span>.</span>
        </h1>
        <p>
          {lang === "tr"
            ? "Aradığın sayfa burada değil."
            : "The page you’re looking for isn’t here."}
        </p>
        <Link to="/" className="pill">
          {lang === "tr" ? "Ana sayfaya dön" : "Back to home"}
        </Link>
      </div>
    </section>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const { lang } = useLang();
  return (
    <section className="wrap status-page">
      <div>
        <h2>{lang === "tr" ? "Sayfa yüklenemedi" : "Page failed to load"}</h2>
        <p>
          {lang === "tr"
            ? "Beklenmeyen bir hata oluştu. Tekrar deneyebilir ya da ana sayfaya dönebilirsin."
            : "Something went wrong. You can try again or head back home."}
        </p>
        <div className="status-actions">
          <button
            type="button"
            className="pill"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            {lang === "tr" ? "Tekrar dene" : "Try again"}
          </button>
          <Link to="/" className="under">
            {lang === "tr" ? "Ana sayfaya dön" : "Back to home"}
          </Link>
        </div>
      </div>
    </section>
  );
}

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Gökhan Tekyıldırım — geekhan" },
      {
        name: "description",
        content: "Gökhan Tekyıldırım’ın kişisel sayfası, araştırmaları ve yazılım projeleri.",
      },
      { name: "author", content: "Gökhan Tekyıldırım" },
      { name: "theme-color", content: "#f8f6ef", media: "(prefers-color-scheme: light)" },
      { name: "theme-color", content: "#1c1c1a", media: "(prefers-color-scheme: dark)" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "geekhan" },
      { property: "og:locale", content: "tr_TR" },
      { property: "og:locale:alternate", content: "en_US" },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { property: "og:image", content: ogImage },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: "Gökhan Tekyıldırım — İntörn doktor ve yazılım geliştirici",
      },
      { name: "twitter:image", content: ogImage },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      ...[serif, sans].map((href) => ({
        rel: "preload",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
        href,
      })),
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script>{themeScript}</script>
        <HeadContent />
      </head>
      <body>
        <LangProvider>{children}</LangProvider>
        <Scripts />
      </body>
    </html>
  );
}

function DocumentMetaSync() {
  const { lang } = useLang();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
    const meta = routeMeta[normalized]?.[lang];
    if (!meta) return;
    document.title = meta.title;
    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (desc) desc.content = meta.description;
  }, [lang, pathname]);
  return null;
}

function RootComponent() {
  const { lang } = useLang();
  return (
    <>
      <DocumentMetaSync />
      <a href="#main" className="skip-link">
        {lang === "tr" ? "İçeriğe atla" : "Skip to content"}
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}
