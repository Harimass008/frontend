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
   touching its own header layout. Referral already has a switch in its
   top bar, so it is skipped there. */
export default function LanguageSwitch() {
  const { lang, setLang } = useLang();
  const { pathname } = useLocation();

  if (pathname.startsWith("/referral")) return null;

  return (
    <div
      data-i18n-managed
      className="fixed bottom-4 right-4 z-[90] print:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        role="group"
        aria-label="Language"
        className="flex items-center rounded-full border border-amber-200/30 bg-black/50 p-0.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md"
      >
        {LANGUAGES.map((item) => {
          const active = lang === item.id;
          return (
            <button
              key={item.id}
              type="button"
              lang={item.id}
              title={item.name}
              aria-label={item.name}
              aria-pressed={active}
              onClick={() => setLang(item.id)}
              className={`rounded-full px-3 py-1.5 text-[11px] tracking-wide transition-colors duration-200 ${
                active
                  ? "bg-amber-300 font-semibold text-[#1a1305]"
                  : "text-amber-100/85 hover:text-white"
              } ${FOCUS}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
