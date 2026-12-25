import { Outlet, useRouter, useRouterState, HeadContent, Scripts } from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { LangProvider } from "@/components/LangProvider";
import { useLang } from "@/lib/lang";
import { langFromPathname } from "@/data/site";
import { registerWebMcpTools } from "@/lib/webmcp";

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;

export function RootShell({ children }: { children: ReactNode }) {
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

export function RootComponent() {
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
