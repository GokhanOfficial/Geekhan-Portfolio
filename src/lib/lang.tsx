import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "tr" | "en";

type LangContextValue = {
  lang: Lang;
  setLang: (l: Lang) => void;
};

const LangContext = createContext<LangContextValue>({ lang: "tr", setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("tr");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("lang");
      if (stored === "en" || stored === "tr") {
        setLangState(stored);
        return;
      }
      // Crawlers render with an English UA; keep them on the server-rendered
      // Turkish page so the indexed text matches the HTML, lang and meta.
      if (/bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent)) return;
      // No saved preference yet: follow the browser language.
      // Turkish browsers see Turkish, everything else falls back to English.
      const candidates = [...(navigator.languages ?? []), navigator.language];
      const prefersTr = candidates.some(
        (c) => typeof c === "string" && c.toLowerCase().startsWith("tr"),
      );
      setLangState(prefersTr ? "tr" : "en");
    } catch {
      setLangState("tr");
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("lang", l);
    } catch {
      /* Session-only preference. */
    }
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
