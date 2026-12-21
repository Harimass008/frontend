import { createContext, useContext } from "react";

export const LanguageContext = createContext(null);

export function useLang() {
  const context = useContext(LanguageContext);
  if (!context) {
    // Safe fallback so a page can never crash if it is rendered alone.
    return {
      lang: "en",
      setLang: () => {},
      toggleLang: () => {},
      isTamil: false,
    };
  }
  return context;
}
