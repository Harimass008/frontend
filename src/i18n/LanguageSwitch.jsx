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
      className={`pointer-events-none fixed inset-x-0 z-[90] print:hidden ${
        raisedForActionBar
          ? "bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))]"
          : "bottom-[max(1rem,env(safe-area-inset-bottom,0px))]"
      }`}
    >
      <button
        type="button"
        lang={target.id}
        title={`Switch to ${target.name}`}
        aria-label={`Switch language to ${target.name}`}
        onClick={() => setLang(next)}
        className={`pointer-events-auto absolute bottom-0 right-[max(0.75rem,env(safe-area-inset-right,0px))] inline-flex min-h-11 min-w-11 max-w-[calc(100vw-1.5rem)] items-center justify-center whitespace-nowrap rounded-full border border-amber-200/30 bg-black/50 px-4 py-2 text-center text-[11px] font-semibold leading-none tracking-wide text-amber-100/90 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors duration-200 hover:bg-black/65 hover:text-white sm:right-[max(1rem,env(safe-area-inset-right,0px))] ${FOCUS}`}
      >
        {target.label}
      </button>
    </div>
  );
}
