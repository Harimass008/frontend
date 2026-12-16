import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import dashboard from "../assets/dashboard.png";
import { useLang } from "../i18n/context";

/* ============================ Settings ============================ */

const BG_IMAGE = dashboard;
const BACK_PAGE = "/dashboard";
const PRODUCT_PAGE = "/product-detail";

// TEMP: test codes until the backend is ready. Delete when the real API is connected.
const DEMO_CODES = ["LEMORA2026", "FRIEND123"];

const CODE_RE = /^[A-Z0-9]{4,20}$/;

const LANGS = [
  { id: "en", label: "EN" },
  { id: "ta", label: "தமிழ்" },
];

const COPY = {
  en: {
    langLabel: "Language",
    back: "← Dashboard",
    brand: "Lemora Vanam",
    title: "Verify your code",
    subtitle: "Enter the referral code a friend shared with you and unlock your rewards.",
    codeLabel: "Referral code",
    placeholder: "YOUR CODE",
    submit: "Verify and continue",
    verifying: "Verifying",
    verified: "Verified",
    steps: [
      { title: "Share", text: "Send your code to friends" },
      { title: "Join", text: "They sign up with your code" },
      { title: "Reward", text: "You both receive a gift" },
    ],
    notice: {
      empty: "Type your referral code to continue.",
      format: "A code has 4 to 20 letters or numbers.",
      invalid: "This code was not found. Check it and try again.",
      success: "Code verified. Opening your product page…",
      failed: "Could not verify right now. Please try again.",
    },
  },
  ta: {
    langLabel: "மொழி",
    back: "← டாஷ்போர்டு",
    brand: "லெமோரா வனம்",
    title: "உங்கள் குறியீட்டைச் சரிபார்க்கவும்",
    subtitle: "நண்பர் பகிர்ந்த பரிந்துரைக் குறியீட்டை உள்ளிட்டு பரிசுகளைப் பெறுங்கள்.",
    codeLabel: "பரிந்துரைக் குறியீடு",
    placeholder: "குறியீடு",
    submit: "சரிபார்த்து தொடரவும்",
    verifying: "சரிபார்க்கிறது",
    verified: "சரிபார்க்கப்பட்டது",
    steps: [
      { title: "பகிருங்கள்", text: "உங்கள் குறியீட்டை நண்பர்களுக்கு அனுப்புங்கள்" },
      { title: "இணையுங்கள்", text: "அவர்கள் உங்கள் குறியீட்டுடன் பதிவு செய்கிறார்கள்" },
      { title: "பரிசு", text: "உங்கள் இருவருக்கும் பரிசு கிடைக்கும்" },
    ],
    notice: {
      empty: "தொடர உங்கள் பரிந்துரைக் குறியீட்டை உள்ளிடவும்.",
      format: "குறியீட்டில் 4 முதல் 20 எழுத்துகள் அல்லது எண்கள் இருக்க வேண்டும்.",
      invalid: "இந்தக் குறியீடு கிடைக்கவில்லை. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
      success: "குறியீடு சரிபார்க்கப்பட்டது. உங்கள் தயாரிப்பு பக்கத்தைத் திறக்கிறது…",
      failed: "இப்போது சரிபார்க்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    },
  },
};

const GLOW = 460;
const SMOOTH = 0.12;

async function verifyCode(code) {
  // TODO: real API call
  // const res = await fetch(`/api/referral/verify?code=${encodeURIComponent(code)}`, { credentials: "include" });
  // if (!res.ok) return false;
  // const data = await res.json();
  // return data.valid === true;

  await new Promise((r) => setTimeout(r, 200)); // short demo delay
  return DEMO_CODES.includes(code);
}

/* ============================== Styles ============================= */

/* Load fonts once in index.html. The @import is only a fallback. */
const css = `
@import url("https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:wght@500;600&display=swap");

.lv-head { font-family: 'Cinzel', serif; }
.lv-body { font-family: 'Cormorant Garamond', serif; }
.lv-shadow { text-shadow: 0 1px 10px rgba(0,0,0,.65); }

@keyframes lv-float { 0% { transform: translateY(0); opacity: 0 } 15% { opacity: .9 } 100% { transform: translateY(-105vh); opacity: 0 } }
@keyframes lv-rise  { from { opacity: 0; transform: translateY(22px) } to { opacity: 1; transform: none } }
@keyframes lv-fade  { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes lv-shake { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-8px) } 50% { transform: translateX(7px) } 75% { transform: translateX(-3px) } }
@keyframes lv-spin  { to { transform: rotate(360deg) } }
@keyframes lv-draw  { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
@keyframes lv-breathe { 0%,100% { box-shadow: 0 0 0 0 rgba(255,200,90,.0), 0 6px 22px rgba(232,184,74,.35) } 50% { box-shadow: 0 0 0 10px rgba(255,200,90,.0), 0 6px 34px rgba(255,200,90,.6) } }

.lv-shaking { animation: lv-shake .42s ease; }
.lv-paused .lv-loop { animation-play-state: paused !important; }

/* Tamil glyphs are not in Cinzel/Cormorant, so use a Tamil-capable stack */
.referral-ta .lv-head,
.referral-ta .lv-body { font-family: 'Noto Sans Tamil', 'Nirmala UI', 'Tamil Sangam MN', 'Latha', system-ui, sans-serif; }
.referral-ta .lv-head { letter-spacing: 0; }

@media (prefers-reduced-motion: reduce) {
  .lv-root *, .lv-root *::before, .lv-root *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
  .lv-loop { display: none !important; }
}
`;
const STYLE_TAG = <style>{css}</style>;

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const BG_STYLE = {
  backgroundImage: `linear-gradient(rgba(4, 12, 10, 0.4), rgba(4, 12, 10, 0.65)), url(${BG_IMAGE})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
};
const GLOW_STYLE = {
  width: GLOW,
  height: GLOW,
  background: "radial-gradient(circle, rgba(241,214,157,.13), transparent 65%)",
};
const rise = (delay) => ({ animation: `lv-rise .5s cubic-bezier(.2,.8,.2,1) ${delay}s backwards` });

const FIREFLIES = Array.from({ length: 8 }, (_, i) => ({
  left: 6 + ((i * 37) % 88),
  dur: 10 + (i % 5) * 2,
  delay: (i % 6) * 1.2,
}));

/* ============================== Hooks ============================== */

const reducedMotion =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

function useCursorGlow(mainRef, glowRef) {
  useEffect(() => {
    const main = mainRef.current, glow = glowRef.current;
    if (!main || !glow) return;
    if (window.matchMedia("(pointer: coarse)").matches || reducedMotion?.matches) return;

    let raf = 0, x = 0, y = 0, tx = 0, ty = 0, seen = false;
    const tick = () => {
      x += (tx - x) * SMOOTH;
      y += (ty - y) * SMOOTH;
      glow.style.transform = `translate3d(${x - GLOW / 2}px, ${y - GLOW / 2}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) { x = tx; y = ty; seen = true; }
      glow.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => { glow.style.opacity = "0"; seen = false; };

    main.addEventListener("pointermove", onMove, { passive: true });
    main.addEventListener("pointerleave", onLeave);
    return () => {
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [mainRef, glowRef]);
}

function usePauseWhenHidden(mainRef) {
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const sync = () => el.classList.toggle("lv-paused", document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [mainRef]);
}

/* ============================== Page =============================== */

export default function Referral() {
  const mainRef = useRef(null);
  const glowRef = useRef(null);
  const inputRef = useRef(null);
  const doneTimer = useRef(0);
  const scrambleRaf = useRef(0);
  const shakeTimer = useRef(0);
  const alive = useRef(true);
  const navigate = useNavigate();

  useCursorGlow(mainRef, glowRef);
  usePauseWhenHidden(mainRef);

  const [code, setCode] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [notice, setNotice] = useState(null);   // { key, error }
  const [shaking, setShaking] = useState(false);
  const { lang, setLang } = useLang();

  const t = COPY[lang];

  useEffect(() => {
    alive.current = true;
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      alive.current = false;
      clearTimeout(doneTimer.current);
      clearTimeout(shakeTimer.current);
      cancelAnimationFrame(scrambleRaf.current);
    };
  }, []);

  const fail = useCallback((key) => {
    setNotice({ key, error: true });
    setShaking(true);
    clearTimeout(shakeTimer.current);
    shakeTimer.current = setTimeout(() => setShaking(false), 450);
    inputRef.current?.focus();
  }, []);

  // decode the verified code before moving on
  const scrambleTo = (final) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const started = performance.now();
    const tick = (now) => {
      if (!alive.current) return;
      const p = Math.min(1, (now - started) / 520);
      const reveal = Math.floor(p * final.length);
      setCode(
        final
          .split("")
          .map((ch, i) => (i < reveal ? ch : chars[Math.floor(Math.random() * chars.length)]))
          .join(""),
      );
      if (p < 1) scrambleRaf.current = requestAnimationFrame(tick);
    };
    scrambleRaf.current = requestAnimationFrame(tick);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status !== "idle") return;
    setNotice(null);

    const c = code.trim();
    if (!c) return fail("empty");
    if (!CODE_RE.test(c)) return fail("format");

    setStatus("loading");
    try {
      const ok = await verifyCode(c);
      if (!alive.current) return;
      if (!ok) {
        setStatus("idle");
        return fail("invalid");
      }
      setStatus("done");
      setNotice({ key: "success", error: false });
      scrambleTo(c);
      doneTimer.current = setTimeout(() => {
        if (alive.current) navigate(PRODUCT_PAGE, { state: { referralCode: c } });
      }, 900);
    } catch {
      if (!alive.current) return;
      setStatus("idle");
      fail("failed");
    }
  };

  const busy = status !== "idle";

  return (
    <main
      ref={mainRef}
      data-i18n-managed
      className={`lv-root lv-body lv-shadow relative isolate flex min-h-dvh flex-col overflow-x-hidden bg-[#050d0b] px-6 py-6 text-center ${lang === "ta" ? "referral-ta" : ""}`}
    >
      {STYLE_TAG}

      {/* background image + vignette so text reads without a box */}
      <div className="pointer-events-none fixed inset-0 -z-20" style={BG_STYLE} aria-hidden="true" />
      <div
        className="pointer-events-none fixed inset-0 -z-10 lm-veil"
        aria-hidden="true"
      />

      <div className="lv-loop pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {FIREFLIES.map(({ left, dur, delay }, i) => (
          <span
            key={i}
            className="lv-loop absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)]"
            style={{ left: `${left}%`, animation: `lv-float ${dur}s linear ${delay}s infinite` }}
          />
        ))}
      </div>

      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 -z-10 rounded-full opacity-0 transition-opacity duration-500"
        style={GLOW_STYLE}
      />

      {/* top bar */}
      <div className="flex items-center justify-between gap-3" style={rise(0.1)}>
        <button
          type="button"
          onClick={() => navigate(BACK_PAGE)}
          className={`rounded border-0 bg-transparent p-1 text-lg text-amber-200 transition hover:text-white ${FOCUS}`}
        >
          {t.back}
        </button>
        <div className="flex items-center gap-3">
          <p className="lv-head m-0 hidden text-lg font-bold tracking-wide text-amber-200 min-[430px]:block">
            {t.brand}
          </p>
          <div
            role="group"
            aria-label={t.langLabel}
            className="flex items-center rounded-full border border-amber-200/25 bg-black/25 p-0.5 backdrop-blur-sm"
          >
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                lang={l.id}
                onClick={() => setLang(l.id)}
                aria-pressed={lang === l.id}
                className={`rounded-full px-2.5 py-1 text-[11px] tracking-wide transition ${
                  lang === l.id
                    ? "bg-amber-300 font-semibold text-[#1a1305]"
                    : "text-amber-200/80 hover:text-white"
                } ${FOCUS}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* centre stage */}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center py-10">
        <h1
          className={`lv-head m-0 font-bold leading-tight text-[#f5e7c8] ${
            lang === "ta"
              ? "text-[clamp(1.65rem,8.5vw,3.25rem)]"
              : "text-[clamp(2.1rem,7vw,3.75rem)]"
          }`}
          style={rise(0.2)}
        >
          {t.title}
        </h1>
        <p className="mb-0 mt-3 max-w-md text-xl leading-snug text-stone-100/85" style={rise(0.35)}>
          {t.subtitle}
        </p>

        <form onSubmit={handleSubmit} noValidate className={`mt-10 w-full ${shaking ? "lv-shaking" : ""}`} style={rise(0.5)}>
          <label htmlFor="referral-code" className="sr-only">{t.codeLabel}</label>

          <div className="group/field relative mx-auto max-w-lg">
            <input
              ref={inputRef}
              id="referral-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
                if (notice?.error) setNotice(null);
              }}
              placeholder={t.placeholder}
              maxLength={20}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              disabled={busy}
              aria-invalid={notice?.error ? true : undefined}
              className="lv-head h-20 w-full border-0 bg-transparent text-center text-[clamp(1.75rem,7vw,2.75rem)] font-bold tracking-[4px] text-amber-200 caret-amber-300 outline-none placeholder:font-medium placeholder:tracking-[4px] placeholder:text-stone-200/30 disabled:opacity-70"
            />
            <span
              className={`absolute bottom-0 left-0 right-0 h-px ${
                notice?.error ? "bg-red-400/80" : status === "done" ? "bg-emerald-400/80" : "bg-amber-200/40"
              }`}
            />
            <span className="absolute bottom-0 left-0 right-0 h-[2px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-amber-300 to-transparent transition-transform duration-700 group-focus-within/field:scale-x-100" />
          </div>

          <div aria-live="polite" className="flex min-h-[2.5rem] items-center justify-center pt-2">
            {notice && (
              <p
                key={notice.key}
                role={notice.error ? "alert" : "status"}
                className={`m-0 text-lg ${notice.error ? "text-red-300" : "text-emerald-300"}`}
                style={{ animation: "lv-fade .3s ease backwards" }}
              >
                {notice.error ? "" : "✓ "}{t.notice[notice.key]}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            aria-busy={status === "loading"}
            className={`lv-loop mt-2 inline-flex h-14 min-w-[220px] items-center justify-center gap-3 rounded-full border border-amber-100/60 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] font-bold text-[#1a1305] [text-shadow:none] transition duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${
              lang === "ta" ? "px-6 text-base sm:px-10 sm:text-lg" : "px-10 text-lg"
            } ${FOCUS}`}
            style={{ animation: busy ? "none" : "lv-breathe 3.2s ease-in-out 1.5s infinite" }}
          >
            {status === "loading" && (
              <span
                aria-hidden="true"
                className="h-5 w-5 rounded-full border-2 border-[#1a1305]/30 border-t-[#1a1305]"
                style={{ animation: "lv-spin .7s linear infinite" }}
              />
            )}
            {status === "done" && (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1305" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "lv-draw .45s ease .1s backwards" }} />
              </svg>
            )}
            {status === "idle" ? (
              <span>{t.submit}</span>
            ) : (
              <span className="sr-only">{status === "loading" ? t.verifying : t.verified}</span>
            )}
          </button>
        </form>
      </div>

      {/* how it works, one line along the bottom */}
      <ol
        className="m-0 mx-auto grid w-full max-w-3xl list-none grid-cols-1 gap-5 p-0 pb-4 sm:grid-cols-3 sm:gap-8"
        style={rise(0.8)}
      >
        {t.steps.map((s, i) => (
          <li key={i} className="relative">
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-[7px] hidden h-px w-full bg-gradient-to-r from-amber-300/50 to-amber-300/10 sm:block ${i === t.steps.length - 1 ? "!hidden" : ""}`}
            />
            <span aria-hidden="true" className="relative mx-auto block h-3.5 w-3.5 rotate-45 border border-amber-300 bg-[#07140f]" />
            <p className="lv-head m-0 mt-3 text-base font-bold text-amber-200">{s.title}</p>
            <p className="m-0 mt-1 text-lg leading-snug text-stone-100/80">{s.text}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}