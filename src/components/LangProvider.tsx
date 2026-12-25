import { useEffect, type ReactNode } from "react";
import { LangContext, type Lang } from "@/lib/lang";

export function LangProvider({ lang = "tr", children }: { lang?: Lang; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <LangContext.Provider value={{ lang }}>{children}</LangContext.Provider>;
}
