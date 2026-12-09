import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import dashboard from "../assets/dashboard.png";

/* ============================ Settings ============================ */

const BG_IMAGE = dashboard;             // background image (swap for another one if you like)
const BACK_PAGE = "/dashboard";         // "Back" link opens this page
const PRODUCT_PAGE = "/product-detail"; // opens after the code is verified (use your real route name)

// TEMP: test codes until the backend is ready. Delete when the real API is connected
const DEMO_CODES = ["LEMORA2026", "FRIEND123"];

// Referral code rules (user types it manually)
const CODE_RE = /^[A-Z0-9]{4,20}$/;

const STEPS = [
  "Share your code or link with friends",
  "They join Lemora Vanam using your code",
  "You both receive rewards",
];

// Background auto zoom
const ZOOM_MAX = 1.15;
const ZOOM_TIME = "10s";

// Background cursor zoom + pan
const BASE_SCALE = 1.1;
const ZOOM_RANGE = 0.1;
const PAN = 3;
const SMOOTH = 0.08;

const TILT = 7;   // card 3D tilt (deg)
const GLOW = 520; // cursor light size (px)

/* ============================== Styles ============================= */

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const STEP_CLS =
  "group/item relative flex items-center gap-3 rounded-lg border border-amber-200/15 bg-black/30 px-4 py-2 text-sm text-[#f5e7c8] transition-all duration-300 hover:translate-x-2 hover:border-amber-300/60 hover:bg-black/50 hover:shadow-[0_0_18px_rgba(223,183,109,0.18)]";
const TICK_CLS =
  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-300/60 bg-[#0a1712] text-[10px] text-amber-300 transition-all duration-300 group-hover/item:scale-110 group-hover/item:bg-amber-300 group-hover/item:text-[#18241c]";

/* .amb = looping / ambient animation (off for reduced motion)
   .amb-hide = decorative effect (hidden for reduced motion) */
const css = `
@keyframes bg-zoom { from { transform: scale(1) } to { transform: scale(${ZOOM_MAX}) } }
@keyframes bg-in   { from { opacity: 0 } to { opacity: 1 } }
@keyframes float   { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-110vh); opacity: 0 } }
@keyframes reveal  { from { opacity: 0; transform: translateY(40px) scale(.95) } to { opacity: 1; transform: none } }
@keyframes rise    { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes grow    { from { transform: scaleX(0); opacity: 0 } to { transform: scaleX(1); opacity: 1 } }
@keyframes fieldIn { from { opacity: 0; transform: translateX(-18px) } to { opacity: 1; transform: none } }
@keyframes emblem  { 0%,100% { transform: rotate(0) scale(1) } 50% { transform: rotate(180deg) scale(1.2) } }
@keyframes emblem-glow { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
@keyframes sweep   { from { transform: translateX(-120%) } to { transform: translateX(320%) } }
@keyframes pop     { 0% { opacity: 0; transform: scale(.85) } 60% { transform: scale(1.05) } 100% { opacity: 1; transform: scale(1) } }
@keyframes spin    { to { transform: rotate(360deg) } }
@keyframes bob     { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
@keyframes letter  { from { opacity: 0; transform: translateY(18px) rotateX(70deg); filter: blur(4px) } to { opacity: 1; transform: none; filter: blur(0) } }
@keyframes twinkle { 0%,100% { opacity: 0; transform: scale(.4) } 50% { opacity: 1; transform: scale(1) } }
@keyframes draw    { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
@keyframes ripple  { from { transform: translate(-50%,-50%) scale(0); opacity: .6 } to { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
@keyframes glowpulse { 0%,100% { box-shadow: 0 0 0 rgba(223,183,109,0) } 50% { box-shadow: 0 0 22px rgba(223,183,109,.45) } }
@keyframes lineDown { from { transform: scaleY(0); opacity: 0 } to { transform: scaleY(1); opacity: 1 } }

/* moving background orbs */
@keyframes drift1 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(22vw,14vh) scale(1.25) } 100% { transform: translate(6vw,30vh) scale(.9) } }
@keyframes drift2 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(-24vw,-12vh) scale(1.2) } 100% { transform: translate(-8vw,-28vh) scale(.9) } }
@keyframes drift3 { 0% { transform: translate(0,0) scale(.9) }  50% { transform: translate(16vw,-20vh) scale(1.3) } 100% { transform: translate(-14vw,-6vh) scale(1) } }
@keyframes drift4 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(-18vw,18vh) scale(1.15) } 100% { transform: translate(12vw,8vh) scale(1.3) } }

@media (prefers-reduced-motion: reduce) {
  .fx, .fx *, .fx *::before, .fx *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
  .amb { animation: none !important; }
  .amb-hide { display: none !important; }
}
`;
const STYLE_TAG = <style>{css}</style>;

const rise = (delay) => ({ animation: `rise .7s ease ${delay}s backwards` });
const BG_ANIM = {
  animation: `bg-zoom ${ZOOM_TIME} ease-in-out infinite alternate, bg-in 1.2s ease backwards`,
};
const BG_LAYER_STYLE = { transform: `scale(${BASE_SCALE})` };
const GLOW_STYLE = {
  width: GLOW,
  height: GLOW,
  background: "radial-gradient(circle, rgba(241,214,157,.14), transparent 65%)",
};
const SPOTLIGHT_STYLE = {
  background: "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.13), transparent 60%)",
};

/* ============================ Static data ========================== */

const ORBS = [
  { left: "-8%", top: "-10%", size: 620, color: "rgba(223,183,109,.22)", anim: "drift1", dur: 22 },
  { left: "55%", top: "-5%", size: 560, color: "rgba(46,125,100,.32)", anim: "drift2", dur: 26 },
  { left: "10%", top: "55%", size: 600, color: "rgba(46,125,100,.28)", anim: "drift3", dur: 30, extra: true },
  { left: "60%", top: "58%", size: 520, color: "rgba(241,214,157,.18)", anim: "drift4", dur: 24, extra: true },
];

const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37) % 100,
  dur: 8 + (i % 7),
  delay: (i % 10) * 0.6,
  extra: i >= 12,
}));

const SPARKLES = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 29 + 8) % 96,
  top: (i * 47 + 5) % 94,
  size: 2 + (i % 3),
  dur: 2.5 + (i % 4) * 0.7,
  delay: i * 0.45,
}));

/* ============================== Hooks ============================== */

const reducedMotionQuery =
  typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

/* One pointer loop: bg zoom/pan + card tilt + cursor light + card spotlight.
   Rects are cached, and all writes happen in one animation-frame loop that stops when settled. */
function usePointerFx(mainRef, bgRef, cardRef, glowRef) {
  useEffect(() => {
    const main = mainRef.current, bg = bgRef.current, card = cardRef.current, glow = glowRef.current;
    if (!main || !bg || !card || !glow) return;
    if (window.matchMedia("(pointer: coarse)").matches || reducedMotionQuery?.matches) return;

    const rest = { x: 0, y: 0, s: BASE_SCALE, rx: 0, ry: 0, gx: 0, gy: 0, go: 0 };
    const t = { ...rest };
    const c = { ...rest };
    let raf = 0, seen = false, mainRect = null, cardRect = null, mx = 0, my = 0;

    const invalidate = () => { mainRect = cardRect = null; };

    const tick = () => {
      let moving = false;
      for (const k in t) {
        const d = t[k] - c[k];
        c[k] += d * SMOOTH;
        if (Math.abs(d) > 0.002) moving = true;
      }
      bg.style.transform = `translate3d(${c.x.toFixed(3)}%, ${c.y.toFixed(3)}%, 0) scale(${c.s.toFixed(4)})`;
      card.style.transform = `perspective(1100px) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg)`;
      card.style.setProperty("--mx", `${mx.toFixed(0)}px`);
      card.style.setProperty("--my", `${my.toFixed(0)}px`);
      glow.style.transform = `translate3d(${(c.gx - GLOW / 2).toFixed(1)}px, ${(c.gy - GLOW / 2).toFixed(1)}px, 0)`;
      glow.style.opacity = c.go.toFixed(3);
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      mainRect ||= main.getBoundingClientRect();
      cardRect ||= card.getBoundingClientRect();
      const nx = ((e.clientX - mainRect.left) / mainRect.width - 0.5) * 2;
      const ny = ((e.clientY - mainRect.top) / mainRect.height - 0.5) * 2;
      const d = Math.min(1, Math.hypot(nx, ny));
      t.x = -nx * PAN;
      t.y = -ny * PAN;
      t.s = BASE_SCALE + ZOOM_RANGE * (1 - d);
      t.rx = -ny * TILT;
      t.ry = nx * TILT;
      t.gx = e.clientX - mainRect.left;
      t.gy = e.clientY - mainRect.top;
      t.go = 1;
      if (!seen) { c.gx = t.gx; c.gy = t.gy; seen = true; }
      mx = e.clientX - cardRect.left;
      my = e.clientY - cardRect.top;
      start();
    };
    const onLeave = () => { Object.assign(t, rest); seen = false; start(); };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(invalidate) : null;
    ro?.observe(card);

    main.addEventListener("pointermove", onMove, { passive: true });
    main.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate, { passive: true });
    return () => {
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [mainRef, bgRef, cardRef, glowRef]);
}

/* Button gently follows the cursor (mouse only, off for reduced motion) */
function useMagnet() {
  const ref = useRef(null);
  const onPointerMove = useCallback((e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || reducedMotionQuery?.matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--bx", `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(1)}px`);
    el.style.setProperty("--by", `${(((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(1)}px`);
  }, []);
  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--bx", "0px");
    el.style.setProperty("--by", "0px");
  }, []);
  return { ref, onPointerMove, onPointerLeave };
}

async function verifyCode(code) {
  // TODO: real API call
  // const res = await fetch(`/api/referral/verify?code=${encodeURIComponent(code)}`);
  // if (!res.ok) return false;
  // const data = await res.json();
  // return data.valid === true;

  await new Promise((r) => setTimeout(r, 800)); // fake delay, remove later
  return DEMO_CODES.includes(code);
}

/* ============================ Components =========================== */

const AnimatedTitle = memo(function AnimatedTitle({ text }) {
  let n = 0;
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          <span className="inline-block whitespace-nowrap">
            {word.split("").map((ch, ci) => (
              <span
                key={ci}
                className="inline-block"
                style={{ animation: `letter .6s cubic-bezier(.2,.8,.2,1) ${0.3 + n++ * 0.045}s backwards` }}
              >
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </>
  );
});

/* ============================== Page =============================== */

export default function Referral() {
  const mainRef = useRef(null);
  const bgRef = useRef(null);
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  const inputRef = useRef(null);
  const doneTimer = useRef(0);
  const alive = useRef(true);
  const magnet = useMagnet();
  const navigate = useNavigate();

  usePointerFx(mainRef, bgRef, cardRef, glowRef);

  const [code, setCode] = useState("");          // referral code typed by the user
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [notice, setNotice] = useState(null);   // { text, error }
  const [rip, setRip] = useState(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(doneTimer.current);
    };
  }, []);

  /* Returns the valid code, or null (and shows an error) */
  const getValidCode = () => {
    const c = code.trim();
    if (!c) {
      setNotice({ text: "Please enter your referral code first.", error: true });
      inputRef.current?.focus();
      return null;
    }
    if (!CODE_RE.test(c)) {
      setNotice({ text: "Code should be 4-20 letters or numbers.", error: true });
      inputRef.current?.focus();
      return null;
    }
    return c;
  };

  const handleVerify = async () => {
    if (status !== "idle") return;
    setNotice(null);
    const c = getValidCode();
    if (!c) return;

    setStatus("loading");
    try {
      const ok = await verifyCode(c);
      if (!alive.current) return;

      if (!ok) {
        setStatus("idle");
        setNotice({ text: "Invalid referral code. Please check and try again.", error: true });
        inputRef.current?.focus();
        return;
      }

      setStatus("done");
      setNotice({ text: "Referral code verified!", error: false });
      doneTimer.current = setTimeout(() => {
        if (alive.current) navigate(PRODUCT_PAGE, { state: { referralCode: c } });
      }, 900);
    } catch {
      if (!alive.current) return;
      setStatus("idle");
      setNotice({ text: "Could not verify right now. Please try again.", error: true });
    }
  };

  const onButtonDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
  };
  const clearRipple = useCallback(() => setRip(null), []);

  return (
    <main
      ref={mainRef}
      className="fx relative isolate flex min-h-screen w-full max-w-full items-center justify-center overflow-hidden bg-black px-4 py-8"
    >
      {STYLE_TAG}

      {/* Background: OUTER = cursor zoom + pan, INNER = image auto zoom + drifting orbs */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 -z-20 overflow-hidden will-change-transform"
        style={BG_LAYER_STYLE}
        aria-hidden="true"
      >
        <div className="amb h-full w-full will-change-transform" style={BG_ANIM}>
          <img
            src={BG_IMAGE}
            alt=""
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(rgba(5,13,11,.35), rgba(5,13,11,.55))" }} />
        </div>

        {ORBS.map((o, i) => (
          <span
            key={i}
            className={`amb absolute rounded-full will-change-transform ${o.extra ? "hidden sm:block" : ""}`}
            style={{
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              background: `radial-gradient(circle, ${o.color}, transparent 68%)`,
              animation: `${o.anim} ${o.dur}s ease-in-out infinite alternate`,
            }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-black/15" />

      {/* Floating particles (play once; fewer on small screens) */}
      <div className="amb-hide pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {PARTICLES.map(({ left, dur, delay, extra }, i) => (
          <span
            key={i}
            className={`absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)] will-change-transform ${extra ? "hidden md:block" : ""}`}
            style={{ left: `${left}%`, animation: `float ${dur}s linear ${delay}s 1 both` }}
          />
        ))}
      </div>

      {/* Soft light that follows the cursor */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 -z-10 rounded-full opacity-0 will-change-transform"
        style={GLOW_STYLE}
      />

      {/* tilt wrapper (JS) -> bob wrapper (CSS) -> card (entry animation) */}
      <div ref={cardRef} className="mx-auto w-full min-w-0 max-w-[480px] will-change-transform">
        <div className="amb" style={{ animation: "bob 7s ease-in-out 1.5s infinite" }}>
          <div
            className="relative overflow-hidden rounded-2xl p-px"
            style={{ animation: "reveal .9s cubic-bezier(.2,.8,.2,1) backwards" }}
          >
            {/* rotating gold light border - masked to the 1px edge so it can't
                shine through the transparent card */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl"
              style={{
                padding: 1,
                WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                maskComposite: "exclude",
              }}
            >
              <span
                className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[250%] -translate-x-1/2 -translate-y-1/2 will-change-transform"
                style={{
                  background: "conic-gradient(from 0deg, transparent 0 70%, rgba(241,214,157,.9) 85%, transparent 100%)",
                  animation: "spin 6s linear infinite",
                }}
              />
            </span>

            <section className="group/card relative overflow-hidden rounded-2xl bg-[linear-gradient(160deg,rgba(10,28,24,0.55)_0%,rgba(8,20,17,0.30)_45%,rgba(10,28,24,0.55)_100%)] px-5 py-7 shadow-[0_25px_80px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:px-10 sm:py-8">
              {/* spotlight that follows the cursor inside the card */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
                style={SPOTLIGHT_STYLE}
              />

              {SPARKLES.map((s, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="amb-hide pointer-events-none absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(255,210,120,.6)]"
                  style={{
                    left: `${s.left}%`,
                    top: `${s.top}%`,
                    width: s.size,
                    height: s.size,
                    animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
                  }}
                />
              ))}

              <span
                aria-hidden="true"
                className="amb pointer-events-none absolute left-0 top-0 h-px w-1/3 bg-gradient-to-r from-transparent via-amber-200 to-transparent [animation:sweep_4s_ease-in-out_1s_infinite]"
              />

              {/* Header */}
              <header className="relative mb-6 text-center">
                <div className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center" aria-hidden="true">
                  <span
                    className="amb absolute inset-0 rounded-full border border-amber-300/25"
                    style={{ animation: "emblem-glow 6s ease-in-out infinite" }}
                  />
                  <span
                    className="amb absolute inset-2 rounded-full bg-amber-300/10 blur-md"
                    style={{ animation: "emblem-glow 6s ease-in-out infinite" }}
                  />
                  <span
                    className="amb relative text-3xl leading-none text-amber-300"
                    style={{ animation: "emblem 6s ease-in-out infinite", textShadow: "0 0 18px rgba(241,214,157,.65)" }}
                  >
                    ✦
                  </span>
                </div>

                <p className="text-[10px] tracking-[5px] text-amber-200" style={rise(0.25)}>
                  LEMORA VANAM
                </p>

                <h1 className="mt-3 font-['Cinzel',serif] text-3xl font-bold leading-tight text-[#f5e7c8] sm:text-4xl fx-text-hero" style={{ perspective: 600 }}>
                  <span className="sr-only">Verify Your Code</span>
                  <span aria-hidden="true">
                    <AnimatedTitle text="Verify Your Code" />
                  </span>
                </h1>

                <p className="mx-auto mt-3 text-xs leading-6 text-stone-300" style={rise(0.8)}>
                  Enter your referral code to continue and earn rewards!
                </p>

                <div className="mt-5 flex items-center justify-center gap-4 text-amber-300" aria-hidden="true">
                  <span className="h-px w-16 origin-right bg-gradient-to-r from-transparent to-amber-300/60" style={{ animation: "grow .8s ease .6s backwards" }} />
                  <span style={{ animation: "pop .6s ease .8s backwards" }}>✧</span>
                  <span className="h-px w-16 origin-left bg-gradient-to-l from-transparent to-amber-300/60" style={{ animation: "grow .8s ease .6s backwards" }} />
                </div>
              </header>

              {/* Referral code (typed manually) */}
              <div className="relative" style={rise(0.9)}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <label htmlFor="referral-code" className="text-xs tracking-wider text-amber-100">
                    Enter Referral Code
                  </label>
                  <span id="referral-code-hint" className="text-[10px] tracking-[1px] text-stone-500">
                    4–20 characters
                  </span>
                </div>
                <div className={`relative flex items-center gap-2.5 rounded-xl border bg-white/[0.06] px-3.5 py-2 transition-all duration-300 focus-within:border-amber-300 focus-within:shadow-[0_0_0_3px_rgba(251,191,36,0.14)] hover:border-amber-300/70 hover:shadow-[0_10px_30px_rgba(223,183,109,0.15)] ${
                  notice && !notice.error
                    ? "border-emerald-400/60 shadow-[0_0_0_3px_rgba(52,211,153,0.12)]"
                    : "border-amber-200/30"
                }`}>
                  <svg className="h-5 w-5 shrink-0 text-amber-300/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6Z" strokeLinejoin="round" />
                    <path d="M14 5v14" strokeDasharray="2 3" />
                  </svg>
                  <input
                    ref={inputRef}
                    id="referral-code"
                    type="text"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
                      if (notice?.error) setNotice(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleVerify();
                    }}
                    placeholder="ENTER CODE"
                    maxLength={20}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-describedby="referral-code-hint"
                    aria-invalid={notice?.error ? true : undefined}
                    className="min-w-0 w-full bg-transparent font-['Cinzel',serif] text-lg font-bold tracking-[2px] text-amber-200 outline-none placeholder:text-sm placeholder:font-normal placeholder:tracking-[2px] placeholder:text-stone-500 sm:text-2xl sm:tracking-[3px] sm:placeholder:tracking-[3px]"
                  />
                  {code && (
                    <button
                      type="button"
                      onClick={() => {
                        setCode("");
                        setNotice(null);
                        inputRef.current?.focus();
                      }}
                      aria-label="Clear referral code"
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-amber-200/25 text-amber-200/80 transition hover:border-amber-300 hover:bg-amber-300/10 hover:text-amber-100 ${FOCUS}`}
                    >
                      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* How it works */}
              <div className="relative mt-6">
                <h2 className="mb-3 text-center text-[10px] tracking-[4px] text-amber-300 fx-text-shadow" style={rise(1)}>
                  HOW IT WORKS
                </h2>
                <ol className="relative space-y-2">
                  <span
                    aria-hidden="true"
                    className="amb pointer-events-none absolute bottom-5 left-[27px] top-5 w-px origin-top bg-gradient-to-b from-amber-300/60 via-amber-300/20 to-transparent"
                    style={{ animation: "lineDown .9s ease 1.1s backwards" }}
                  />
                  {STEPS.map((text, i) => {
                    const delay = 1.1 + i * 0.12;
                    return (
                      <li key={text} className={STEP_CLS} style={{ animation: `fieldIn .55s ease ${delay.toFixed(2)}s backwards` }}>
                        <span
                          className={TICK_CLS}
                          aria-hidden="true"
                          style={{ animation: `pop .45s ease ${(delay + 0.3).toFixed(2)}s backwards` }}
                        >
                          {i + 1}
                        </span>
                        <span className="min-w-0">{text}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Messages (verify result) */}
              <div aria-live="polite" className="relative mt-3 flex min-h-[1.75rem] items-center justify-center">
                {notice && (
                  <p
                    key={notice.text}
                    role={notice.error ? "alert" : "status"}
                    className={`flex max-w-full items-center gap-2 rounded-full border px-3.5 py-1.5 text-center text-[11px] leading-5 ${
                      notice.error
                        ? "border-red-400/35 bg-red-500/10 text-red-200"
                        : "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                    }`}
                    style={{ animation: "pop .5s ease backwards" }}
                  >
                    {notice.error ? (
                      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8v5M12 16.5v.01" />
                      </svg>
                    ) : (
                      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    )}
                    <span>{notice.text}</span>
                  </p>
                )}
              </div>

              {/* Verify button: magnetic wrapper + glow pulse, ripple, spinner, success tick */}
              <div
                ref={magnet.ref}
                onPointerMove={magnet.onPointerMove}
                onPointerLeave={magnet.onPointerLeave}
                className="relative mt-2 transition-transform duration-200 ease-out"
                style={{ transform: "translate(var(--bx, 0px), var(--by, 0px))", ...rise(1.5) }}
              >
                <div className="amb" style={{ animation: "glowpulse 3s ease-in-out 2s infinite" }}>
                  <button
                    type="button"
                    onClick={handleVerify}
                    onPointerDown={onButtonDown}
                    disabled={status !== "idle"}
                    aria-busy={status === "loading"}
                    className={`group relative flex h-[52px] w-full items-center justify-center gap-4 overflow-hidden rounded-xl border border-amber-100/70 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] text-xs font-bold tracking-[2px] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,0.55)] active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${FOCUS}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[320%]"
                    />

                    {rip && (
                      <span
                        key={rip.k}
                        aria-hidden="true"
                        onAnimationEnd={clearRipple}
                        className="amb-hide pointer-events-none absolute h-72 w-72 rounded-full bg-white/60"
                        style={{ left: rip.x, top: rip.y, animation: "ripple .7s ease-out both" }}
                      />
                    )}

                    {status === "loading" && (
                      <span
                        aria-hidden="true"
                        className="relative h-5 w-5 rounded-full border-2 border-[#1a1305]/30 border-t-[#1a1305]"
                        style={{ animation: "spin .7s linear infinite" }}
                      />
                    )}
                    {status === "done" && (
                      <svg
                        className="relative"
                        width="22" height="22" viewBox="0 0 24 24" fill="none"
                        stroke="#1a1305" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                        aria-hidden="true"
                        style={{ animation: "pop .4s ease backwards" }}
                      >
                        <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "draw .5s ease .1s backwards" }} />
                      </svg>
                    )}
                    {status === "idle" ? (
                      <span className="relative flex items-center gap-2">
                        VERIFY &amp; CONTINUE
                        <svg
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                        >
                          <path d="M5 12h13M13 6l6 6-6 6" />
                        </svg>
                      </span>
                    ) : (
                      <span className="sr-only">{status === "loading" ? "Verifying" : "Verified"}</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Back link */}
              <div className="relative mt-6 text-center text-xs" style={rise(1.6)}>
                <button
                  type="button"
                  onClick={() => navigate(BACK_PAGE)}
                  className={`text-amber-200 underline underline-offset-4 transition hover:text-white ${FOCUS}`}
                >
                  ← Back to Dashboard
                </button>
              </div>

              <footer className="relative mt-6 flex items-center justify-center gap-3 border-t border-amber-200/10 pt-4 text-[9px] tracking-[2px] text-amber-100/70" style={rise(1.7)}>
                <span className="text-amber-300" aria-hidden="true">✧</span>
                YOUR JOURNEY BEGINS HERE
                <span className="text-amber-300" aria-hidden="true">✧</span>
              </footer>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}