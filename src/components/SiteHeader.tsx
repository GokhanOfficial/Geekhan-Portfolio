import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/lang";
import { drive, github, orcid } from "@/data/site";

const nav = [
  { to: "/", tr: "Ana sayfa", en: "Home" },
  { to: "/hakkimda", tr: "Hakkımda", en: "About" },
  { to: "/projeler", tr: "Projeler", en: "Projects" },
  { to: "/iletisim", tr: "İletişim", en: "Contact" },
] as const;

export function SiteHeader() {
  const { lang, setLang } = useLang();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const syncFromDom = () => setDark(document.documentElement.classList.contains("dark"));
    syncFromDom();
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem("theme")) return;
      } catch {
        /* Storage is optional. */
      }
      document.documentElement.classList.toggle("dark", e.matches);
      setDark(e.matches);
    };
    media.addEventListener("change", onMediaChange);
    return () => media.removeEventListener("change", onMediaChange);
  }, []);

  function toggle() {
    const next = document.documentElement.classList.toggle("dark");
    setDark(next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* Storage is optional. */
    }
  }

  return (
    <header className="masthead wrap">
      <Link to="/" className="brand">
        <img
          src="/images/geekhan-logo-light.svg"
          alt="geekhan"
          width="142"
          height="35"
          decoding="async"
        />
        <img
          src="/images/geekhan-logo-dark.svg"
          alt="geekhan"
          width="142"
          height="35"
          decoding="async"
        />
      </Link>
      <nav aria-label={lang === "tr" ? "Ana menü" : "Main menu"}>
        {nav.map((item) => (
          <Link key={item.to} to={item.to} activeOptions={{ exact: true }}>
            {item[lang]}
          </Link>
        ))}
      </nav>
      <div className="settings">
        <div role="group" aria-label={lang === "tr" ? "Dil" : "Language"}>
          <button
            type="button"
            lang="tr"
            aria-label="Türkçe"
            aria-pressed={lang === "tr"}
            onClick={() => setLang("tr")}
          >
            TR
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            lang="en"
            aria-label="English"
            aria-pressed={lang === "en"}
            onClick={() => setLang("en")}
          >
            EN
          </button>
        </div>
        <button
          type="button"
          className="round theme-toggle"
          onClick={toggle}
          aria-pressed={dark}
          aria-label={
            dark
              ? lang === "tr"
                ? "Açık temaya geç"
                : "Switch to light theme"
              : lang === "tr"
                ? "Koyu temaya geç"
                : "Switch to dark theme"
          }
        >
          <Moon size={18} className="icon-moon" />
          <Sun size={18} className="icon-sun" />
        </button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { lang } = useLang();
  return (
    <footer className="wrap">
      <span>
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Gökhan Tekyıldırım
      </span>
      <span>
        <MapPin size={15} /> Sivas, Türkiye
      </span>
      <div>
        <a href={drive}>
          Drive <ArrowUpRight />
        </a>
        <a href={github} rel="me">
          GitHub <ArrowUpRight />
        </a>
        <a href={orcid} rel="me">
          ORCID <ArrowUpRight />
        </a>
        <Link to="/iletisim">
          {lang === "tr" ? "İletişim" : "Contact"} <ArrowUpRight />
        </Link>
      </div>
    </footer>
  );
}
