import React, { useEffect, useRef, useState } from "react";
import background from "../assets/main.png";

const css = `
@keyframes bg-zoom { from { transform: scale(1) } to { transform: scale(1.15) } }
@keyframes float   { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-110vh); opacity: 0 } }
@keyframes rise    { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes fieldIn { from { opacity: 0; transform: translateX(-18px) } to { opacity: 1; transform: none } }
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

@media (prefers-reduced-motion: reduce) {
  .fx, .fx *, .fx *::before, .fx *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
`;

export default function Dashboard() {
  const mainRef = useRef(null);
  const bgRef = useRef(null);
  const panelRef = useRef(null);
  const timer = useRef(0);
  const shakeTimer = useRef(0);

  const [agreed, setAgreed] = useState(false);
  const [needAgree, setNeedAgree] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | loading | done

  // Background cursor zoom + pan, and the gold spotlight on the right panel
  useEffect(() => {
    const main = mainRef.current, bg = bgRef.current, panel = panelRef.current;
    if (!main || !bg || !panel) return;
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let tx = 0, ty = 0, ts = 1.1;
    let x = 0, y = 0, s = 1.1;
    let raf = 0;

    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      s += (ts - s) * 0.08;
      bg.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${s.toFixed(4)})`;
      const settled = Math.abs(tx - x) < 0.001 && Math.abs(ty - y) < 0.001 && Math.abs(ts - s) < 0.0001;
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

      const pr = panel.getBoundingClientRect();
      panel.style.setProperty("--mx", `${e.clientX - pr.left}px`);
      panel.style.setProperty("--my", `${e.clientY - pr.top}px`);
      start();
    };
    const onLeave = () => { tx = 0; ty = 0; ts = 1.1; start(); };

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

  return (
    <main
      ref={mainRef}
      className="fx relative isolate h-screen min-h-[640px] w-full overflow-hidden bg-black"
    >
      <style>{css}</style>

      {/* Background: OUTER = cursor zoom + pan, INNER = auto zoom */}
      <div
        ref={bgRef}
        className="pointer-events-none absolute inset-0 -z-20 will-change-transform"
        style={{ transform: "scale(1.1)" }}
      >
        <div
          className="h-full w-full bg-cover bg-center bg-no-repeat will-change-transform"
          style={{ backgroundImage: `url(${background})`, animation: "bg-zoom 10s ease-in-out infinite alternate" }}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />

      {/* Floating particles (play once) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {[...Array(18)].map((_, i) => (
          <span
            key={i}
            className="absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)] will-change-transform"
            style={{ left: `${(i * 37) % 100}%`, animation: `float ${8 + (i % 7)}s linear ${(i % 10) * 0.6}s 1 both` }}
          />
        ))}
      </div>

      {/* Full-screen layout: left = intro + benefits, right = plan + payment */}
      <div className="grid h-full w-full grid-cols-1 overflow-y-auto lg:grid-cols-[1.1fr_1fr] lg:overflow-hidden">
        {/* ===== LEFT ===== */}
        <section className="flex flex-col justify-center px-8 py-10 lg:px-14 xl:px-24">
          <span aria-hidden="true" className="mb-3 inline-block w-fit text-3xl text-amber-300" style={{ animation: "emblem 6s ease-in-out infinite" }}>✦</span>
          <p className="text-[10px] tracking-[5px] text-amber-200" style={{ animation: "rise .7s ease .25s backwards" }}>LEMORA VANAM</p>

          <h1
            className="mt-4 max-w-xl font-['Cinzel',serif] text-4xl font-bold leading-tight text-[#f5e7c8] xl:text-5xl 2xl:text-6xl"
            style={{ animation: "rise .7s ease .4s backwards" }}
          >
            Become a Part of Lemora Vanam
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-stone-200 xl:text-base" style={{ animation: "rise .7s ease .55s backwards" }}>
            Join our wellness community and take the next step towards a more informed approach to everyday nutrition.
          </p>

          <div className="mt-7 flex w-fit items-center gap-4 text-amber-300" aria-hidden="true">
            <span className="h-px w-16 bg-amber-300/50" />
            <span>✧</span>
            <span className="h-px w-16 bg-amber-300/50" />
          </div>

          <h2 className="mb-4 mt-7 text-xs tracking-[3px] text-amber-300" style={{ animation: "rise .7s ease .6s backwards" }}>
            YOUR MEMBERSHIP INCLUDES
          </h2>

          <ul className="max-w-xl space-y-2.5">
            <li className="group/item flex items-center gap-3 border border-amber-200/15 bg-black/30 px-4 py-2.5 text-sm text-[#f5e7c8] backdrop-blur-[2px] transition-all duration-300 hover:translate-x-1 hover:border-amber-300/60 hover:bg-black/50" style={{ animation: "fieldIn .55s ease .7s backwards" }}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-300/60 text-[10px] text-amber-300 transition-colors duration-300 group-hover/item:bg-amber-300 group-hover/item:text-[#18241c]">✓</span>
              Access to product information
            </li>
            <li className="group/item flex items-center gap-3 border border-amber-200/15 bg-black/30 px-4 py-2.5 text-sm text-[#f5e7c8] backdrop-blur-[2px] transition-all duration-300 hover:translate-x-1 hover:border-amber-300/60 hover:bg-black/50" style={{ animation: "fieldIn .55s ease .8s backwards" }}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-300/60 text-[10px] text-amber-300 transition-colors duration-300 group-hover/item:bg-amber-300 group-hover/item:text-[#18241c]">✓</span>
              Personalized wellness questionnaire
            </li>
            <li className="group/item flex items-center gap-3 border border-amber-200/15 bg-black/30 px-4 py-2.5 text-sm text-[#f5e7c8] backdrop-blur-[2px] transition-all duration-300 hover:translate-x-1 hover:border-amber-300/60 hover:bg-black/50" style={{ animation: "fieldIn .55s ease .9s backwards" }}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-300/60 text-[10px] text-amber-300 transition-colors duration-300 group-hover/item:bg-amber-300 group-hover/item:text-[#18241c]">✓</span>
              Nutrition-related product guidance
            </li>
            <li className="group/item flex items-center gap-3 border border-amber-200/15 bg-black/30 px-4 py-2.5 text-sm text-[#f5e7c8] backdrop-blur-[2px] transition-all duration-300 hover:translate-x-1 hover:border-amber-300/60 hover:bg-black/50" style={{ animation: "fieldIn .55s ease 1s backwards" }}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-300/60 text-[10px] text-amber-300 transition-colors duration-300 group-hover/item:bg-amber-300 group-hover/item:text-[#18241c]">✓</span>
              Member account access
            </li>
            <li className="group/item flex items-center gap-3 border border-amber-200/15 bg-black/30 px-4 py-2.5 text-sm text-[#f5e7c8] backdrop-blur-[2px] transition-all duration-300 hover:translate-x-1 hover:border-amber-300/60 hover:bg-black/50" style={{ animation: "fieldIn .55s ease 1.1s backwards" }}>
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-300/60 text-[10px] text-amber-300 transition-colors duration-300 group-hover/item:bg-amber-300 group-hover/item:text-[#18241c]">✓</span>
              Purchase code access after approval
            </li>
          </ul>
        </section>

        {/* ===== RIGHT ===== */}
        <section
          ref={panelRef}
          className="group/card relative flex flex-col justify-center overflow-hidden bg-[#0c201c] px-8 py-10 shadow-[-25px_0_80px_rgba(0,0,0,0.5)] lg:px-12 xl:px-16"
        >
          {/* gold line on the left edge */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-px bg-gradient-to-b from-transparent via-amber-300/60 to-transparent lg:block" />
          {/* spotlight following the cursor */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
            style={{ background: "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.12), transparent 60%)" }}
          />
          {[...Array(10)].map((_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(255,210,120,.6)]"
              style={{
                left: `${(i * 29 + 8) % 96}%`,
                top: `${(i * 47 + 5) % 94}%`,
                width: 2 + (i % 3),
                height: 2 + (i % 3),
                animation: `twinkle ${2.5 + (i % 4) * 0.7}s ease-in-out ${i * 0.45}s infinite`,
              }}
            />
          ))}
          <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-px w-1/3 bg-gradient-to-r from-transparent via-amber-200 to-transparent [animation:sweep_4s_ease-in-out_1s_infinite]" />

          {/* Plan + amount */}
          <div className="relative grid gap-4 sm:grid-cols-2" style={{ animation: "rise .7s ease .5s backwards" }}>
            <div className="border border-amber-200/30 bg-white/[0.05] p-5 text-center">
              <h2 className="text-[10px] tracking-[3px] text-amber-200">MEMBERSHIP PLAN</h2>
              <p className="mt-2 font-['Cinzel',serif] text-lg font-bold text-[#f5e7c8]">[Membership Plan Name]</p>
            </div>
            <div className="border border-amber-200/30 bg-white/[0.05] p-5 text-center">
              <h2 className="text-[10px] tracking-[3px] text-amber-200">SUBSCRIPTION AMOUNT</h2>
              <p className="mt-2 bg-gradient-to-b from-[#fff3c4] via-[#e9b95a] to-[#a86f1f] bg-clip-text font-['Cinzel',serif] text-2xl font-bold text-transparent">[Amount]</p>
            </div>
          </div>

          {/* Terms */}
          <div className="relative mt-7" style={{ animation: "rise .7s ease .7s backwards" }}>
            <h2 className="text-xs tracking-[3px] text-amber-300">PAYMENT TERMS &amp; CONDITIONS</h2>
            <p className="mt-2 text-xs leading-6 text-stone-300">
              Please review the membership and payment conditions before proceeding.
            </p>

            <ul className="mt-4 grid gap-2.5 text-sm text-[#f5e7c8] sm:grid-cols-2">
              <li className="flex items-start gap-2.5 border border-amber-200/15 bg-white/[0.04] px-3 py-2.5 transition-colors duration-300 hover:border-amber-300/60 hover:bg-white/[0.08]">
                <span className="text-amber-300" aria-hidden="true">✧</span>
                Membership details and validity
              </li>
              <li className="flex items-start gap-2.5 border border-amber-200/15 bg-white/[0.04] px-3 py-2.5 transition-colors duration-300 hover:border-amber-300/60 hover:bg-white/[0.08]">
                <span className="text-amber-300" aria-hidden="true">✧</span>
                Payment confirmation conditions
              </li>
              <li className="flex items-start gap-2.5 border border-amber-200/15 bg-white/[0.04] px-3 py-2.5 transition-colors duration-300 hover:border-amber-300/60 hover:bg-white/[0.08]">
                <span className="text-amber-300" aria-hidden="true">✧</span>
                Subscription terms
              </li>
              <li className="flex items-start gap-2.5 border border-amber-200/15 bg-white/[0.04] px-3 py-2.5 transition-colors duration-300 hover:border-amber-300/60 hover:bg-white/[0.08]">
                <span className="text-amber-300" aria-hidden="true">✧</span>
                Refund and cancellation policy
              </li>
              <li className="flex items-start gap-2.5 border border-amber-200/15 bg-white/[0.04] px-3 py-2.5 transition-colors duration-300 hover:border-amber-300/60 hover:bg-white/[0.08]">
                <span className="text-amber-300" aria-hidden="true">✧</span>
                Purchase code approval process
              </li>
              <li className="flex items-start gap-2.5 border border-amber-200/15 bg-white/[0.04] px-3 py-2.5 transition-colors duration-300 hover:border-amber-300/60 hover:bg-white/[0.08]">
                <span className="text-amber-300" aria-hidden="true">✧</span>
                Privacy and user information policy
              </li>
            </ul>
          </div>

          {/* Agree + proceed */}
          <div className="relative mt-7" style={{ animation: "rise .7s ease .9s backwards" }}>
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
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border text-[11px] text-transparent transition-all duration-300 peer-checked:border-amber-300 peer-checked:bg-amber-300 peer-checked:text-[#18241c] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-300 group-hover/check:border-amber-300 ${
                    needAgree ? "border-red-400" : "border-amber-200/50"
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

            <div className="mt-5" style={{ animation: "glowpulse 3s ease-in-out 1.5s infinite" }}>
              <button
                type="button"
                onClick={handleProceed}
                disabled={status === "loading"}
                aria-busy={status === "loading"}
                className={`group relative flex h-[52px] w-full items-center justify-center gap-4 overflow-hidden border border-amber-200 bg-gradient-to-r from-[#d5ad68] via-[#f1d69d] to-[#c69a51] text-xs font-semibold tracking-[2px] text-[#18241c] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_25px_rgba(223,183,109,0.35)] active:translate-y-0 active:scale-[0.98] disabled:cursor-wait focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
                  agreed ? "" : "saturate-50"
                }`}
              >
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[320%]" />

                {status === "loading" && (
                  <span className="relative h-5 w-5 rounded-full border-2 border-[#18241c]/30 border-t-[#18241c]" style={{ animation: "spin .7s linear infinite" }} />
                )}
                {status === "done" && (
                  <svg className="relative" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18241c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "pop .4s ease backwards" }}>
                    <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "draw .5s ease .1s backwards" }} />
                  </svg>
                )}
                {status === "idle" && (
                  <>
                    <span className="relative">PROCEED TO PAYMENT</span>
                    <span aria-hidden="true" className="relative text-lg transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
                  </>
                )}
              </button>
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