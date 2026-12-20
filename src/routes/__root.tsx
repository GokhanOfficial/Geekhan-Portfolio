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
import { useEffect, useRef, type ReactNode } from "react";

import serif from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url";
import serifItalic from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2?url";
import sans from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-500-normal.woff2?url";
import sansExt from "@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-500-normal.woff2?url";
import appCss from "../styles.css?url";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { LangProvider, useLang } from "@/lib/lang";
import { langFromPathname, localizedPath } from "@/data/site";
import { registerWebMcpTools } from "@/lib/webmcp";

function NotFoundComponent() {
  const { lang } = useLang();
  const title =
    lang === "tr" ? "404 — Sayfa bulunamadı — geekhan" : "404 — Page not found — geekhan";
  return (
    <section className="wrap status-page">
      <title>{title}</title>
      <div>
        <h1>
          404<span>.</span>
        </h1>
        <p>
          {lang === "tr"
            ? "Aradığın sayfa burada değil."
            : "The page you’re looking for isn’t here."}
        </p>
        <Link to={localizedPath("home", lang)} className="pill">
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
          <Link to={localizedPath("home", lang)} className="under">
            {lang === "tr" ? "Ana sayfaya dön" : "Back to home"}
          </Link>
        </div>
      </div>
    </section>
  );
}

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;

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

function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const lang = langFromPathname(pathname);
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#f8f6ef" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#1c1c1a" media="(prefers-color-scheme: dark)" />
        <script>{themeScript}</script>
        <HeadContent />
      </head>
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { lang } = useLang();
  const router = useRouter();
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    return registerWebMcpTools({
      getLang: () => langRef.current,
      navigate: async (to) => {
        await router.navigate({ to });
      },
    });
  }, [router]);

  return (
    <>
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
