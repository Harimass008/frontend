import React from "react";
import { useLocation } from "react-router-dom";
import { useLang } from "./context";

const LANGUAGES = [
  { id: "en", label: "EN", name: "English" },
  { id: "ta", label: "தமிழ்", name: "Tamil" },
];

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

/* Small floating switch so every page can change language without
   touching its own header layout. */
export default function LanguageSwitch() {
  const { lang, setLang } = useLang();
  const { pathname } = useLocation();

  const next = lang === "en" ? "ta" : "en";
  const raisedForActionBar = ["/wellness-needs", "/product-detail"].includes(pathname);
  // Button shows the language it will switch TO (opposite of the current page).
  const target = LANGUAGES.find((item) => item.id === next) || LANGUAGES[0];

  return (
    <div
      data-i18n-managed
      className={`fixed right-3 z-[90] print:hidden sm:right-4 ${
        raisedForActionBar
          ? "bottom-[calc(6.5rem+env(safe-area-inset-bottom))] sm:bottom-24"
          : "bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-4"
      }`}
    >
      <button
        type="button"
        lang={target.id}
        title={`Switch to ${target.name}`}
        aria-label={`Switch language to ${target.name}`}
        onClick={() => setLang(next)}
        className={`rounded-full border border-amber-200/30 bg-black/50 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-amber-100/90 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors duration-200 hover:bg-black/65 hover:text-white ${FOCUS}`}
      >
        {target.label}
      </button>
    </div>
  );
}
