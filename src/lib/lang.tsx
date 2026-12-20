import { createContext, useContext, useEffect, type ReactNode } from "react";

export type Lang = "tr" | "en";

type LangContextValue = {
  lang: Lang;
};

const LangContext = createContext<LangContextValue>({ lang: "tr" });

export function LangProvider({ lang = "tr", children }: { lang?: Lang; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <LangContext.Provider value={{ lang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
