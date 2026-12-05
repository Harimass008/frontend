import React, { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import dashboard from "../assets/dashboard.png";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const BENEFIT_CLS =
  "group/item flex items-center gap-3 border border-amber-200/15 bg-black/30 px-4 py-2.5 text-sm text-[#f5e7c8] backdrop-blur-[2px] transition-all duration-300 hover:translate-x-2 hover:border-amber-300/60 hover:bg-black/50 hover:shadow-[0_0_18px_rgba(223,183,109,0.18)]";
const TICK_CLS =
  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-300/60 text-[10px] text-amber-300 transition-all duration-300 group-hover/item:scale-110 group-hover/item:bg-amber-300 group-hover/item:text-[#18241c]";
const TERM_CLS =
  "group/term flex items-start gap-2.5 border border-amber-200/15 bg-white/[0.04] px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300/60 hover:bg-white/[0.08]";
const STAR_CLS = "text-amber-300 transition-transform duration-500 group-hover/term:rotate-180";

/* Background without an image: dark green gradient + slowly drifting glow orbs */
const BG_GRADIENT = "radial-gradient(ellipse at 30% 30%, #1b3a33 0%, #0c201c 55%, #050d0b 100%)";
const ORBS = [
  { left: "-8%", top: "-10%", size: 620, color: "rgba(223,183,109,.22)", anim: "drift1", dur: 22 },
  { left: "55%", top: "-5%", size: 560, color: "rgba(46,125,100,.32)", anim: "drift2", dur: 26 },
  { left: "10%", top: "55%", size: 600, color: "rgba(46,125,100,.28)", anim: "drift3", dur: 30 },
  { left: "60%", top: "58%", size: 520, color: "rgba(241,214,157,.18)", anim: "drift4", dur: 24 },
];

const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37) % 100,
  dur: 8 + (i % 7),
  delay: (i % 10) * 0.6,
}));

const SPARKLES = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 29 + 8) % 96,
  top: (i * 47 + 5) % 94,
  size: 2 + (i % 3),
  dur: 2.5 + (i % 4) * 0.7,
  delay: i * 0.45,
}));

const GLOW = 180; // cursor light size (px)

const css = `
@keyframes bg-zoom { from { transform: scale(1) } to { transform: scale(1.15) } }
@keyframes float   { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-110vh); opacity: 0 } }
@keyframes rise    { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes fieldIn { from { opacity: 0; transform: translateX(-18px) } to { opacity: 1; transform: none } }
@keyframes slideIn { from { opacity: 0; transform: translateX(40px) } to { opacity: 1; transform: none } }
@keyframes emblem  { 0%,100% { transform: rotate(0) scale(1); text-shadow: 0 0 6px rgba(252,211,77,.4) }
                     50% { transform: rotate(180deg) scale(1.2); text-shadow: 0 0 16px rgba(252,211,77,.9) } }
@keyframes sweep   { from { transform: translateX(-120%) } to { transform: translateX(320%) } }
@keyframes shake   { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-7px) } 40% { transform: translateX(7px) }
                     60% { transform: translateX(-4px) } 80% { transform: translateX(4px) } }
@keyframes pop     { 0% { opacity: 0; transform: scale(.85) } 60% { transform: scale(1.05) } 100% { opacity: 1; transform: scale(1) } }
@keyframes spin    { to { transform: rotate(360deg) } }
@keyframes twinkle { 0%,100% { opacity: 0; transform: scale(.4) } 50% { opacity: 1; transform: scale(1) } }
@keyframes draw    { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
@keyframes glowpulse { 0%,100% { box-shadow: 0 0 0 rgba(223,183,109,0) } 50% { box-shadow: 0 0 22px rgba(223,183,109,.45) } }
@keyframes letter  { from { opacity: 0; transform: translateY(18px) rotateX(70deg); filter: blur(4px) } to { opacity: 1; transform: none; filter: blur(0) } }
@keyframes ripple  { from { transform: translate(-50%,-50%) scale(0); opacity: .6 } to { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
@keyframes grow    { from { transform: scaleX(0); opacity: 0 } to { transform: scaleX(1); opacity: 1 } }
@keyframes shimmer { 0% { background-position: 0% 50% } 100% { background-position: 200% 50% } }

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
}
`;

/* Heading letters animate in one by one (words never break in the middle) */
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
                style={{ animation: `letter .6s cubic-bezier(.2,.8,.2,1) ${0.3 + n++ * 0.04}s backwards` }}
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

/* Button gently follows the cursor */
function useMagnet() {
  const ref = useRef(null);
  const onPointerMove = useCallback((e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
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

export default function Dashboard() {
  const mainRef = useRef(null);
  const bgRef = useRef(null);
  const panelRef = useRef(null);
  const glowRef = useRef(null);
  const timer = useRef(0);
  const shakeTimer = useRef(0);
  const magnet = useMagnet();

  const [agreed, setAgreed] = useState(false);
  const [needAgree, setNeedAgree] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [rip, setRip] = useState(null);

  useLayoutEffect(() => {
    const scrollElement = document.scrollingElement;
    if (scrollElement) scrollElement.scrollTop = 0;
  }, []);

  // Background cursor zoom + pan, cursor light, and the gold spotlight on the right panel
  useEffect(() => {
    const main = mainRef.current, bg = bgRef.current, panel = panelRef.current, glow = glowRef.current;
    if (!main || !bg || !panel || !glow) return;
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let tx = 0, ty = 0, ts = 1.1, tgx = 0, tgy = 0, tgo = 0;
    let x = 0, y = 0, s = 1.1, gx = 0, gy = 0, go = 0;
    let raf = 0;
    let seen = false;

    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      s += (ts - s) * 0.08;
      gx += (tgx - gx) * 0.12;
      gy += (tgy - gy) * 0.12;
      go += (tgo - go) * 0.12;
      bg.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${s.toFixed(4)})`;
      glow.style.transform = `translate3d(${(gx - GLOW / 2).toFixed(1)}px, ${(gy - GLOW / 2).toFixed(1)}px, 0)`;
      glow.style.opacity = go.toFixed(3);
      const settled =
        Math.abs(tx - x) < 0.001 && Math.abs(ty - y) < 0.001 && Math.abs(ts - s) < 0.0001 &&
        Math.abs(tgx - gx) < 0.1 && Math.abs(tgy - gy) < 0.1 && Math.abs(tgo - go) < 0.002;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const r = main.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      const d = Math.min(1, Math.hypot(nx, ny));
      tx = -nx * 3;
      ty = -ny * 3;
      ts = 1.1 + 0.1 * (1 - d);
      tgx = e.clientX - r.left;
      tgy = e.clientY - r.top;
      tgo = 1;
      if (!seen) { gx = tgx; gy = tgy; seen = true; }

      const pr = panel.getBoundingClientRect();
      panel.style.setProperty("--mx", `${e.clientX - pr.left}px`);
      panel.style.setProperty("--my", `${e.clientY - pr.top}px`);
      start();
    };
    const onLeave = () => { tx = 0; ty = 0; ts = 1.1; tgo = 0; seen = false; start(); };

    main.addEventListener("pointermove", onMove, { passive: true });
    main.addEventListener("pointerleave", onLeave);
    return () => {
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(shakeTimer.current); }, []);

  const handleProceed = () => {
    if (status !== "idle") return;
    if (!agreed) {
      setNeedAgree(true);
      setShaking(true);
      clearTimeout(shakeTimer.current);
      shakeTimer.current = setTimeout(() => setShaking(false), 480);
      return;
    }
    // TODO: replace this fake delay with your real payment / API call
    setStatus("loading");
    timer.current = setTimeout(() => setStatus("done"), 1400);
  };

  const onButtonDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
  };

  return (
    <main
      ref={mainRef}
      className="fx relative isolate h-screen min-h-[640px] w-full overflow-hidden bg-black"
    >
      <style>{css}</style>

      {/* Background (no image): OUTER = cursor zoom + pan, INNER = gradient auto zoom + drifting orbs */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 -z-20 overflow-hidden will-change-transform"
        style={{ transform: "scale(1.1)" }}
        aria-hidden="true"
      >
        <div
          className="h-full w-full will-change-transform"
          style={{ background: BG_GRADIENT, animation: "bg-zoom 10s ease-in-out infinite alternate" }}
        />
        {ORBS.map((o, i) => (
          <span
            key={i}
            className="absolute rounded-full will-change-transform"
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
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/35 to-black/10" />

      {/* Floating particles (play once) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {PARTICLES.map(({ left, dur, delay }, i) => (
          <span
            key={i}
            className="absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)] will-change-transform"
            style={{ left: `${left}%`, animation: `float ${dur}s linear ${delay}s 1 both` }}
          />
        ))}
      </div>

      {/* Soft light that follows the cursor */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 -z-10 rounded-full opacity-0 will-change-transform"
        style={{
          width: GLOW,
          height: GLOW,
          background: "radial-gradient(circle, rgba(241,214,157,.14), transparent 65%)",
        }}
      />

      {/* Full-screen layout: left = intro + benefits, right = plan + payment */}
      <div className="grid h-full w-full grid-cols-1 overflow-y-auto lg:grid-cols-[1.1fr_1fr] lg:overflow-y-auto">
        {/* ===== LEFT ===== */}
        <section className="flex flex-col justify-center px-8 py-10 lg:px-14 xl:px-24">
          <span aria-hidden="true" className="mb-3 inline-block w-fit text-3xl text-amber-300" style={{ animation: "emblem 6s ease-in-out infinite" }}>✦</span>
          <p className="text-[10px] tracking-[5px] text-amber-200" style={{ animation: "rise .7s ease .25s backwards" }}>LEMORA VANAM</p>

          <h1
            className="mt-4 max-w-xl font-['Cinzel',serif] text-4xl font-bold leading-tight text-[#f5e7c8] xl:text-5xl 2xl:text-6xl"
            style={{ perspective: 600 }}
            aria-label="Become a Part of Lemora Vanam"
          >
            <AnimatedTitle text="Become a Part of Lemora Vanam" />
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-stone-200 xl:text-base" style={{ animation: "rise .7s ease 1.2s backwards" }}>
            Join our wellness community and take the next step towards a more informed approach to everyday nutrition.
          </p>

          <div className="mt-7 flex w-fit items-center gap-4 text-amber-300" aria-hidden="true">
            <span className="h-px w-16 origin-right bg-amber-300/50" style={{ animation: "grow .8s ease 1.3s backwards" }} />
            <span style={{ animation: "pop .6s ease 1.5s backwards" }}>✧</span>
            <span className="h-px w-16 origin-left bg-amber-300/50" style={{ animation: "grow .8s ease 1.3s backwards" }} />
          </div>

          <h2 className="mb-4 mt-7 text-xs tracking-[3px] text-amber-300" style={{ animation: "rise .7s ease 1.4s backwards" }}>
            YOUR MEMBERSHIP INCLUDES
          </h2>

          <ul className="max-w-xl space-y-2.5">
            <li className={BENEFIT_CLS} style={{ animation: "fieldIn .55s ease 1.5s backwards" }}>
              <span className={TICK_CLS}>✓</span>
              Access to product information
            </li>
            <li className={BENEFIT_CLS} style={{ animation: "fieldIn .55s ease 1.6s backwards" }}>
              <span className={TICK_CLS}>✓</span>
              Personalized wellness questionnaire
            </li>
            <li className={BENEFIT_CLS} style={{ animation: "fieldIn .55s ease 1.7s backwards" }}>
              <span className={TICK_CLS}>✓</span>
              Nutrition-related product guidance
            </li>
            <li className={BENEFIT_CLS} style={{ animation: "fieldIn .55s ease 1.8s backwards" }}>
              <span className={TICK_CLS}>✓</span>
              Member account access
            </li>
            <li className={BENEFIT_CLS} style={{ animation: "fieldIn .55s ease 1.9s backwards" }}>
              <span className={TICK_CLS}>✓</span>
              Purchase code access after approval
            </li>
          </ul>
        </section>

        {/* ===== RIGHT ===== */}
        <section
          ref={panelRef}
          className="group/card relative flex flex-col justify-center overflow-hidden bg-[#0c201c] px-8 py-10 shadow-[-25px_0_80px_rgba(0,0,0,0.5)] lg:px-12 xl:px-16"
          style={{ animation: "slideIn .9s cubic-bezier(.2,.8,.2,1) backwards" }}
        >
          {/* gold line on the left edge */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-px bg-gradient-to-b from-transparent via-amber-300/60 to-transparent lg:block" />
          {/* spotlight following the cursor */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
            style={{ background: `radial-gradient(${GLOW / 2}px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.12), transparent 60%)` }}
          />
          {SPARKLES.map((s, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(255,210,120,.6)]"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: s.size,
                height: s.size,
                animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          ))}
          <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-px w-1/3 bg-gradient-to-r from-transparent via-amber-200 to-transparent [animation:sweep_4s_ease-in-out_1s_infinite]" />

          {/* Plan + amount (hardcoded: change the values below) */}
          <div className="relative grid gap-4 sm:grid-cols-2" style={{ animation: "rise .7s ease .5s backwards" }}>
            <div className="border border-amber-200/30 bg-white/[0.05] p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/70 hover:shadow-[0_10px_30px_rgba(223,183,109,0.15)]">
              <h2 className="text-[10px] tracking-[3px] text-amber-200">MEMBERSHIP PLAN</h2>
              <p className="mt-2 font-['Cinzel',serif] text-lg font-bold text-[#f5e7c8]">Lemora Premium Membership</p>
            </div>
            <div className="border border-amber-200/30 bg-white/[0.05] p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/70 hover:shadow-[0_10px_30px_rgba(223,183,109,0.15)]">
              <h2 className="text-[10px] tracking-[3px] text-amber-200">SUBSCRIPTION AMOUNT</h2>
              <p
                className="mt-2 bg-gradient-to-r from-[#fff3c4] via-[#e9b95a] to-[#fff3c4] bg-[length:200%_100%] bg-clip-text font-['Cinzel',serif] text-2xl font-bold text-transparent"
                style={{ animation: "shimmer 4s linear infinite" }}
              >
                ₹999 / Year
              </p>
            </div>
          </div>

          {/* Terms */}
          <div className="relative mt-7">
            <h2 className="text-xs tracking-[3px] text-amber-300" style={{ animation: "rise .7s ease .7s backwards" }}>
              PAYMENT TERMS &amp; CONDITIONS
            </h2>
            <p className="mt-2 text-xs leading-6 text-stone-300" style={{ animation: "rise .7s ease .8s backwards" }}>
              Please review the membership and payment conditions before proceeding.
            </p>

            <ul className="mt-4 grid gap-2.5 text-sm text-[#f5e7c8] sm:grid-cols-2">
              <li className={TERM_CLS} style={{ animation: "fieldIn .55s ease .9s backwards" }}>
                <span className={STAR_CLS} aria-hidden="true">✧</span>
                Membership details and validity
              </li>
              <li className={TERM_CLS} style={{ animation: "fieldIn .55s ease 1s backwards" }}>
                <span className={STAR_CLS} aria-hidden="true">✧</span>
                Payment confirmation conditions
              </li>
              <li className={TERM_CLS} style={{ animation: "fieldIn .55s ease 1.1s backwards" }}>
                <span className={STAR_CLS} aria-hidden="true">✧</span>
                Subscription terms
              </li>
              <li className={TERM_CLS} style={{ animation: "fieldIn .55s ease 1.2s backwards" }}>
                <span className={STAR_CLS} aria-hidden="true">✧</span>
                Refund and cancellation policy
              </li>
              <li className={TERM_CLS} style={{ animation: "fieldIn .55s ease 1.3s backwards" }}>
                <span className={STAR_CLS} aria-hidden="true">✧</span>
                Purchase code approval process
              </li>
              <li className={TERM_CLS} style={{ animation: "fieldIn .55s ease 1.4s backwards" }}>
                <span className={STAR_CLS} aria-hidden="true">✧</span>
                Privacy and user information policy
              </li>
            </ul>
          </div>

          {/* Agree + proceed */}
          <div className="relative mt-7" style={{ animation: "rise .7s ease 1.4s backwards" }}>
            <div style={shaking ? { animation: "shake .45s ease" } : undefined}>
              <label className="group/check flex cursor-pointer select-none items-start gap-3 text-sm text-amber-100">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => { setAgreed(e.target.checked); if (e.target.checked) setNeedAgree(false); }}
                  aria-describedby={needAgree ? "agree-err" : undefined}
                  className="peer sr-only"
                />
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border text-[11px] text-transparent transition-all duration-300 peer-checked:scale-110 peer-checked:border-amber-300 peer-checked:bg-amber-300 peer-checked:text-[#18241c] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-300 group-hover/check:border-amber-300 ${needAgree ? "border-red-400" : "border-amber-200/50"
                    }`}
                >
                  ✓
                </span>
                I have read and agree to the Terms &amp; Conditions.
              </label>
              <div aria-live="polite">
                {needAgree && (
                  <p id="agree-err" className="mt-2 pl-8 text-xs text-red-300" style={{ animation: "rise .3s ease backwards" }}>
                    Accept the Terms &amp; Conditions to continue.
                  </p>
                )}
              </div>
            </div>

            {/* Button: magnetic wrapper + glow pulse, ripple, spinner, success tick (no arrow icon) */}
            <div
              ref={magnet.ref}
              onPointerMove={magnet.onPointerMove}
              onPointerLeave={magnet.onPointerLeave}
              className="mt-5 transition-transform duration-200 ease-out"
              style={{ transform: "translate(var(--bx, 0px), var(--by, 0px))" }}
            >
              <div style={{ animation: "glowpulse 3s ease-in-out 1.5s infinite" }}>
                <button
                  type="button"
                  onClick={handleProceed}
                  onPointerDown={onButtonDown}
                  disabled={status === "loading"}
                  aria-busy={status === "loading"}
                  className={`group relative flex h-[52px] w-full items-center justify-center gap-4 overflow-hidden border border-amber-100/70 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] text-xs font-bold tracking-[2px] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,0.55)] active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${FOCUS} ${agreed ? "" : "saturate-50"
                    }`}
                >
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[320%]" />

                  {rip && (
                    <span
                      key={rip.k}
                      aria-hidden="true"
                      className="pointer-events-none absolute h-72 w-72 rounded-full bg-white/60"
                      style={{ left: rip.x, top: rip.y, animation: "ripple .7s ease-out both" }}
                    />
                  )}

                  {status === "loading" && (
                    <span className="relative h-5 w-5 rounded-full border-2 border-[#1a1305]/30 border-t-[#1a1305]" style={{ animation: "spin .7s linear infinite" }} />
                  )}
                  {status === "done" && (
                    <svg className="relative" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1305" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "pop .4s ease backwards" }}>
                      <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "draw .5s ease .1s backwards" }} />
                    </svg>
                  )}
                  {status === "idle" && <span className="relative">PROCEED TO PAYMENT</span>}
                </button>
              </div>
            </div>

            {status === "done" && (
              <p role="status" className="mt-3 text-center text-xs leading-6 text-green-300" style={{ animation: "pop .5s ease backwards" }}>
                Membership request submitted. Connect your payment gateway to complete the payment.
              </p>
            )}

            <p className="mt-6 flex items-center justify-center gap-3 text-[9px] tracking-[2px] text-amber-100/70">
              <span className="text-amber-300" aria-hidden="true">✧</span>
              YOUR JOURNEY BEGINS HERE
              <span className="text-amber-300" aria-hidden="true">✧</span>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}