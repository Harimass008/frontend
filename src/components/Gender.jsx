import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import background from "../assets/background.png";
import male from "../assets/Male.png";
import female from "../assets/Female.png";
import { useLang } from "../i18n/context";

/* ============================ Settings ============================ */

const NEXT_PAGE = "/user"; // opened by CONTINUE (gets ?gender=male|female)

// background: auto zoom + cursor zoom/pan
const BASE_SCALE = 1.08, ZOOM_RANGE = 0.04, PAN = 1.5, SMOOTH = 0.08;

const GOLD_TEXT =
  "bg-gradient-to-b from-[#fff3c4] via-[#e9b95a] to-[#a86f1f] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(0,0,0,.75)] [text-shadow:none]";

const OPTIONS = [
  { id: "male", label: "MALE", line: "Strength, rooted in nature", img: male, side: "left", depth: -16 },
  { id: "female", label: "FEMALE", line: "Balance, grown from the earth", img: female, side: "right", depth: -11 },
];

// fireflies
const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 5) % 100,
  size: 2 + (i % 3),
  dur: 10 + (i % 7),
  delay: -((i * 1.7) % 12), // negative delay: already floating when the page opens
  sway: (i % 2 ? 1 : -1) * (18 + (i % 5) * 8),
  extra: i >= 11,
}));

/* ============================== Styles ============================= */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Cormorant+Garamond:ital,wght@1,500&display=swap');

@keyframes gs-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-1.4%) } }
@keyframes gs-halo  { 0%,100% { opacity: .55; transform: scale(.96) } 50% { opacity: .95; transform: scale(1.05) } }
@keyframes gs-inl   { from { opacity: 0; transform: translateX(-80px); filter: blur(8px) } }
@keyframes gs-inr   { from { opacity: 0; transform: translateX(80px); filter: blur(8px) } }
@keyframes gs-rise  { from { opacity: 0; transform: translateY(24px); filter: blur(4px) } }
@keyframes gs-pop   { from { opacity: 0; transform: scale(.85) } }
@keyframes gs-fade  { from { opacity: 0 } }
@keyframes gs-bgz   { from { transform: scale(1) translate(0, 0) } to { transform: scale(1.12) translate(-1%, -1%) } }
@keyframes gs-mist  { from { transform: translateX(-12%) } to { transform: translateX(12%) } }
@keyframes gs-beam  { 0%,100% { opacity: .15; transform: rotate(18deg) translateX(-6vw) } 50% { opacity: .55; transform: rotate(18deg) translateX(8vw) } }
@keyframes gs-part  {
  0%   { opacity: 0; transform: translate3d(0, 0, 0) }
  15%  { opacity: 1 }
  50%  { opacity: .45; transform: translate3d(var(--sway), -55vh, 0) }
  80%  { opacity: 1 }
  100% { opacity: 0; transform: translate3d(0, -110vh, 0) }
}
@keyframes gs-ring  { from { transform: translateX(-50%) scale(.5); opacity: .9 } to { transform: translateX(-50%) scale(1.4); opacity: 0 } }
@keyframes gs-spin  { from { transform: translate(-50%, -50%) rotate(0deg) } to { transform: translate(-50%, -50%) rotate(360deg) } }

.gs-float { animation: gs-float 6s ease-in-out infinite }
.gs-halo  { animation: gs-halo 5s ease-in-out infinite }
.gs-inl   { animation: gs-inl 1.1s cubic-bezier(.2,.8,.2,1) .35s backwards }
.gs-inr   { animation: gs-inr 1.1s cubic-bezier(.2,.8,.2,1) .35s backwards }
.gs-rise  { animation: gs-rise .9s cubic-bezier(.2,.8,.2,1) backwards }
.gs-pop   { animation: gs-pop .5s cubic-bezier(.2,.8,.2,1) backwards }
.gs-fade  { animation: gs-fade 1.6s ease-out backwards }
.gs-bgz   { animation: gs-bgz 18s ease-in-out infinite alternate; will-change: transform }
.gs-mist  { animation: gs-mist 22s ease-in-out infinite alternate }
.gs-beam  { animation: gs-beam 12s ease-in-out infinite }
.gs-part  { opacity: 0; animation: gs-part linear infinite }
.gs-rays  { animation: gs-spin 40s linear infinite }
.gs-focus:focus-visible { outline: 2px solid #f2c66d; outline-offset: 6px; border-radius: 24px }

@media (prefers-reduced-motion: reduce) {
  .gs-float, .gs-halo, .gs-inl, .gs-inr, .gs-rise, .gs-pop, .gs-fade, .gs-bgz, .gs-mist, .gs-beam, .gs-rays { animation: none !important }
  .gs-part, .gs-ring { display: none }
}
`;

/* ============================== Hooks ============================== */

// Background zoom / pan, cursor glow and figure parallax (written straight to the DOM)
function useStage(mainRef, bgRef, glowRef) {
  useEffect(() => {
    const main = mainRef.current, bg = bgRef.current, glow = glowRef.current;
    if (!main || !bg || !glow) return;
    if (matchMedia("(pointer: coarse)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = 0, ty = 0, ts = BASE_SCALE, x = 0, y = 0, s = BASE_SCALE;
    let px = 0, py = 0, npx = 0, npy = 0, gx = 0, gy = 0, tgx = 0, tgy = 0, go = 0, tgo = 0;
    let raf = 0, seen = false;

    const tick = () => {
      x += (tx - x) * SMOOTH; y += (ty - y) * SMOOTH; s += (ts - s) * SMOOTH;
      px += (npx - px) * 0.08; py += (npy - py) * 0.08;
      gx += (tgx - gx) * 0.12; gy += (tgy - gy) * 0.12; go += (tgo - go) * 0.12;
      bg.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${s.toFixed(4)})`;
      glow.style.transform = `translate3d(${(gx - 130).toFixed(1)}px, ${(gy - 130).toFixed(1)}px, 0)`;
      glow.style.opacity = go.toFixed(3);
      main.style.setProperty("--px", px.toFixed(3));
      main.style.setProperty("--py", py.toFixed(3));
      const done =
        Math.abs(tx - x) < 0.001 && Math.abs(ty - y) < 0.001 && Math.abs(ts - s) < 0.0001 &&
        Math.abs(npx - px) < 0.001 && Math.abs(npy - py) < 0.001 &&
        Math.abs(tgx - gx) < 0.1 && Math.abs(tgy - gy) < 0.1 && Math.abs(tgo - go) < 0.002;
      raf = done ? 0 : requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    // viewport-based maths, so it stays correct even after scrolling
    const move = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      tx = -nx * PAN; ty = -ny * PAN;
      ts = BASE_SCALE + ZOOM_RANGE * (1 - Math.min(1, Math.hypot(nx, ny)));
      npx = nx; npy = ny;
      tgx = e.clientX; tgy = e.clientY; tgo = 1;
      if (!seen) { gx = tgx; gy = tgy; seen = true; }
      start();
    };
    const leave = () => { tx = 0; ty = 0; ts = BASE_SCALE; npx = 0; npy = 0; tgo = 0; seen = false; start(); };

    const root = document.documentElement;
    window.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [mainRef, bgRef, glowRef]);
}

/* ============================ Background =========================== */

// position: fixed -> background stays still while the content scrolls
function Backdrop({ bgRef, glowRef }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* cursor zoom/pan layer -> fade in + auto zoom layer -> image */}
      <div ref={bgRef} className="absolute inset-0 will-change-transform" style={{ transform: `scale(${BASE_SCALE})` }}>
        <div className="gs-fade h-full w-full">
          <img src={background} alt="" draggable={false} decoding="async" className="gs-bgz h-full w-full object-cover object-center" />
        </div>
      </div>

      {/* shade for readability + vignette */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,8,6,.68),rgba(3,8,6,.32)_40%,rgba(3,8,6,.8))]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,.6))]" />

      {/* light beam */}
      <div className="gs-beam absolute -top-1/4 left-[20%] h-[150%] w-[22vw] bg-gradient-to-r from-transparent via-amber-100/20 to-transparent blur-2xl" />

      {/* drifting mist */}
      <div className="gs-mist absolute -bottom-[10%] -left-[15%] h-[45%] w-[130%] bg-[radial-gradient(ellipse_at_center,rgba(180,220,190,.18),transparent_65%)] blur-2xl" />

      {PARTICLES.map(({ left, size, dur, delay, sway, extra }, i) => (
        <span
          key={i}
          className={`gs-part absolute -bottom-3 rounded-full bg-amber-200 shadow-[0_0_10px_3px_rgba(255,200,90,.5)] ${extra ? "hidden md:block" : ""}`}
          style={{ left: `${left}%`, width: size, height: size, animationDuration: `${dur}s`, animationDelay: `${delay}s`, "--sway": `${sway}px` }}
        />
      ))}

      {/* cursor glow */}
      <div
        ref={glowRef}
        className="absolute left-0 top-0 h-[260px] w-[260px] rounded-full opacity-0 will-change-transform"
        style={{ background: "radial-gradient(circle, rgba(241,214,157,.2), transparent 65%)" }}
      />
    </div>
  );
}

/* ============================== Figure ============================= */

function Figure({ opt, chosen, hover, onPick, onHover }) {
  const active = chosen === opt.id;
  const hidden = Boolean(chosen) && !active;
  const focusOn = active || (!chosen && hover === opt.id);
  const dim = !chosen && hover && hover !== opt.id;
  const left = opt.side === "left";

  // after choosing: the picked figure glides to the centre, the other fades away
  const pos = active ? (left ? "translate-x-[calc(50%+var(--g))]" : "translate-x-[calc(-50%-var(--g))]") : "";

  return (
    <button
      type="button"
      onClick={() => onPick(opt.id)}
      onPointerEnter={() => onHover(opt.id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(opt.id)}
      onBlur={() => onHover(null)}
      aria-pressed={active}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : 0}
      aria-label={left ? "Male" : "Female"}
      className={`gs-focus relative isolate flex w-full max-w-[18rem] select-none flex-col items-center transition-all duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] [-webkit-tap-highlight-color:transparent] ${
        left ? "gs-inl justify-self-end" : "gs-inr justify-self-start"
      } ${pos} ${active ? "scale-[1.04]" : ""} ${
        hidden ? "pointer-events-none scale-90 opacity-0 blur-md" : dim ? "scale-[.95] opacity-40 saturate-50" : "opacity-100"
      }`}
    >
      {/* sun rays when selected (centred) */}
      {active && (
        <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[42%] -z-10 aspect-square w-[260%] max-w-[110vw] -translate-x-1/2 -translate-y-1/2">
          <span
            className="gs-rays absolute left-1/2 top-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40"
            style={{
              background: "repeating-conic-gradient(from 0deg, rgba(241,214,157,.5) 0 4deg, transparent 4deg 18deg)",
              WebkitMaskImage: "radial-gradient(closest-side, #000, transparent)",
              maskImage: "radial-gradient(closest-side, #000, transparent)",
            }}
          />
        </span>
      )}

      {/* gold halo: outer span positions, inner span animates */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-[44%] -z-10 h-[100%] w-[180%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 ${focusOn ? "opacity-100" : "opacity-60"}`}
      >
        <span
          className="gs-halo block h-full w-full rounded-full"
          style={{ background: "radial-gradient(closest-side, rgba(233,185,90,.42), rgba(233,185,90,.12) 45%, transparent 75%)" }}
        />
      </span>

      {/* figure: fixed box + object-contain = never cropped or stretched */}
      <span
        className="relative block h-[clamp(220px,min(calc(100svh_-_430px),105vw),560px)] w-full"
        style={{ transform: `translate3d(calc(var(--px, 0) * ${opt.depth}px), calc(var(--py, 0) * ${opt.depth / 2}px), 0)` }}
      >
        <span className={`block h-full w-full origin-bottom transition-transform duration-700 ease-out ${focusOn ? "scale-[1.05]" : "scale-100"}`}>
          <img
            src={opt.img}
            alt=""
            draggable={false}
            decoding="async"
            className="gs-float h-full w-full object-contain object-bottom drop-shadow-[0_18px_30px_rgba(0,0,0,.7)]"
            style={{ animationDelay: left ? "0s" : "-3s" }}
          />
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 left-1/2 h-4 w-[80%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(233,185,90,.6),transparent)] blur-md" />
        {active && (
          <span
            aria-hidden="true"
            className="gs-ring pointer-events-none absolute -bottom-3 left-1/2 h-10 w-[90%] rounded-[50%] border border-amber-300/70"
            style={{ animation: "gs-ring 1.2s ease-out 1 both" }}
          />
        )}
      </span>

      {/* label */}
      <span className="mt-3 flex w-full flex-col items-center [text-shadow:0_2px_12px_rgba(0,0,0,.8)]">
        <span className={`font-['Cinzel',serif] text-2xl font-bold tracking-[0.18em] sm:text-3xl ${GOLD_TEXT}`}>{opt.label}</span>
        <span className="mt-1 max-w-[16rem] text-center font-['Cormorant_Garamond',serif] text-base italic text-[#fff1cf] sm:text-lg">{opt.line}</span>
        <span aria-hidden="true" className={`mt-3 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent transition-all duration-700 ${focusOn ? "w-32 opacity-100" : "w-10 opacity-40"}`} />
        <span className="mt-2 text-[11px] tracking-[0.3em] text-amber-300">{active ? "✓ SELECTED" : "SELECT"}</span>
      </span>
    </button>
  );
}

/* ============================== Page =============================== */

export default function Gender() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const mainRef = useRef(null), bgRef = useRef(null), glowRef = useRef(null), timer = useRef(0);
  const [chosen, setChosen] = useState(null);
  const [hover, setHover] = useState(null);
  const [leaving, setLeaving] = useState(false);

  useStage(mainRef, bgRef, glowRef);
  useEffect(() => () => clearTimeout(timer.current), []);

  const next = () => {
    if (!chosen || leaving) return;
    setLeaving(true);
    timer.current = setTimeout(
      () => navigate(`${NEXT_PAGE}?gender=${chosen}`, { state: { gender: chosen } }),
      450
    );
  };

  const reset = () => {
    setChosen(null);
    setHover(null); // otherwise one figure can stay dimmed
  };

  return (
    <main
      ref={mainRef}
      className={`relative isolate flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-4 text-[#fff1cf] transition-opacity duration-500 ${leaving ? "opacity-0" : "opacity-100"}`}
    >
      <style>{css}</style>
      <Backdrop bgRef={bgRef} glowRef={glowRef} />

      {/* heading */}
      <header className="gs-rise flex flex-col items-center text-center [text-shadow:0_2px_14px_rgba(0,0,0,.8)]">
        <span aria-hidden="true" className="mb-2 text-3xl text-amber-300 [@media(max-height:900px)]:hidden">✦</span>
        <p className="text-[11px] tracking-[0.4em] text-amber-200">LEMORA VANAM</p>
        <h1 className="mt-3 font-['Cinzel',serif] text-3xl font-bold leading-tight sm:text-5xl">
          <span className={GOLD_TEXT}>Choose Your Path</span>
        </h1>
        <p className="mt-2 max-w-md font-['Cormorant_Garamond',serif] text-lg italic text-[#fff1cf]">
          Select one to personalize your wellness journey.
        </p>
      </header>

      {/* the two figures */}
      <div
        role="group"
        aria-label="Choose male or female"
        className="relative mt-4 grid w-full max-w-4xl grid-cols-2 items-end gap-x-2 [--g:.25rem] sm:gap-x-10 sm:[--g:1.25rem]"
      >
        {OPTIONS.map((opt) => (
          <Figure key={opt.id} opt={opt} chosen={chosen} hover={hover} onPick={setChosen} onHover={setHover} />
        ))}

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-[8%] flex h-[62%] -translate-x-1/2 flex-col items-center transition-opacity duration-700 ${chosen ? "opacity-0" : "opacity-100"}`}
        >
          <span className="w-px flex-1 bg-gradient-to-b from-transparent to-amber-300/60" />
          <span className="py-2 text-amber-300">✧</span>
          <span className="w-px flex-1 bg-gradient-to-t from-transparent to-amber-300/60" />
        </span>
      </div>

      {/* continue / choose again */}
      <div className="mt-4 flex min-h-[96px] flex-col items-center gap-3" aria-live="polite">
        {chosen ? (
          <>
            <button
              key={chosen}
              type="button"
              onClick={next}
              disabled={leaving}
              className="gs-pop group relative flex h-[54px] items-center gap-4 overflow-hidden rounded-full border border-amber-100/70 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] px-8 text-[13px] font-bold tracking-[0.2em] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,.55)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300 active:translate-y-0 active:scale-[0.98] sm:px-10"
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[320%]" />
              <span className="relative">
                {lang === "ta"
                  ? (chosen === "male" ? "ஆணாகத் தொடரவும்" : "பெண்ணாகத் தொடரவும்")
                  : `CONTINUE AS ${chosen.toUpperCase()}`}
              </span>
              <span aria-hidden="true" className="relative transition-transform duration-300 group-hover:translate-x-1.5">→</span>
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={leaving}
              className="gs-pop text-xs text-amber-200 underline underline-offset-4 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
            >
              Choose again
            </button>
          </>
        ) : (
          <p className="text-[11px] tracking-[0.3em] text-amber-100/80 [text-shadow:0_2px_10px_rgba(0,0,0,.8)]">TAP A FIGURE TO BEGIN</p>
        )}
      </div>
    </main>
  );
}