import { createContext, useContext } from "react";

export type Lang = "tr" | "en";

type LangContextValue = {
  lang: Lang;
};

export const LangContext = createContext<LangContextValue>({ lang: "tr" });

export function useLang() {
  return useContext(LangContext);
}
