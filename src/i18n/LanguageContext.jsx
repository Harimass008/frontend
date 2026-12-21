import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { applyLanguage, watchLanguage } from "./translator";
import { LanguageContext } from "./context";

const STORAGE_KEY = "lemora-lang";

function readLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "ta" ? "ta" : "en";
  } catch {
    return "en";
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readLanguage);
  const langRef = useRef(lang);

  const setLang = useCallback((next) => {
    setLangState(next === "ta" ? "ta" : "en");
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((current) => (current === "ta" ? "en" : "ta"));
  }, []);

  useEffect(() => {
    langRef.current = lang;
    const root = document.documentElement;
    root.lang = lang;
    root.classList.toggle("lang-ta", lang === "ta");
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* storage can be blocked */
    }
    applyLanguage(document.body, lang);
  }, [lang]);

  useEffect(() => watchLanguage(() => langRef.current), []);

  const value = useMemo(
    () => ({ lang, setLang, toggleLang, isTamil: lang === "ta" }),
    [lang, setLang, toggleLang],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}
