import React, { useEffect, useMemo, useRef, useState } from "react";
import Background from "../assets/background.png";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";

/* ============================ Settings ============================ */
const PRODUCT_NAME = "[Official Product Name]";
const PRODUCT_TYPE = "Multi-Purpose Nutritional Health Drink / Malt Powder";
const TOTAL_STEPS = 7;
const CURRENT_STEP = 7;

const HIGHLIGHTS = [
    "Everyday nutritional convenience.",
    "Suitable for different lifestyle needs, subject to age and product suitability.",
    "Easy-to-prepare nutritional drink.",
    "Designed to complement a balanced diet.",
    "Convenient addition to daily nutrition routines.",
];

const INFO = [
    ["Ingredients", "[Add verified ingredients]"],
    ["Nutritional Information", "[Add verified nutrition facts]"],
    ["Recommended Serving", "[As per product label]"],
    ["Preparation Method", "[As per product label]"],
    ["Storage Instructions", "[As per product label]"],
];

/* ============================== Styles ============================= */
const css = `
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
@keyframes drawLine { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes shimmer { 0% { background-position: -200% 0 } 100% { background-position: 200% 0 } }
@keyframes pulseGlow { 0%,100% { box-shadow: 0 0 0 rgba(251,191,36,0) } 50% { box-shadow: 0 0 24px rgba(251,191,36,.45) } }
@keyframes floatOrb { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(18px,-22px) scale(1.08) } }
@keyframes spinSlow { to { transform: rotate(360deg) } }
@keyframes pendingPulse { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
@keyframes wordUp { from { opacity: 0; transform: translateY(26px) rotateX(-40deg); filter: blur(6px) } to { opacity: 1; transform: none; filter: blur(0) } }
@keyframes particleRise { 0% { transform: translateY(0) scale(.6); opacity: 0 } 15% { opacity: .9 } 100% { transform: translateY(-110vh) scale(1.1); opacity: 0 } }
@keyframes borderFlow { to { transform: rotate(360deg) } }
@keyframes shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-8px) } 40% { transform: translateX(8px) } 60% { transform: translateX(-5px) } 80% { transform: translateX(5px) } }
@keyframes ripple { to { transform: scale(4); opacity: 0 } }
@keyframes checkDraw { to { stroke-dashoffset: 0 } }
@keyframes popIn { 0% { transform: scale(.4); opacity: 0 } 70% { transform: scale(1.15) } 100% { transform: scale(1); opacity: 1 } }
@keyframes dotPing { 0% { transform: scale(1); opacity: .8 } 100% { transform: scale(2.6); opacity: 0 } }
@keyframes gradientMove { 0% { background-position: 0% 50% } 100% { background-position: 200% 50% } }
@keyframes barFill { from { transform: scaleX(0) } to { transform: scaleX(1) } }

/* Scroll reveal */
.pc-reveal { opacity: 0; transform: translate(var(--x, 0px), 34px) scale(.98); filter: blur(4px); transition: opacity .8s cubic-bezier(.2,.8,.2,1), transform .8s cubic-bezier(.2,.8,.2,1), filter .8s ease; transition-delay: var(--d, 0s); }
.pc-reveal.in { opacity: 1; transform: none; filter: blur(0); }
/* Desktop / landscape: columns slide in sideways (horizontal motion) */
@media (min-width: 1024px) {
  .pc-reveal[data-from="left"] { --x: -28px; }
  .pc-reveal[data-from="right"] { --x: 28px; }
}

/* 3D tilt card with cursor spotlight */
.pc-card { position: relative; transform-style: preserve-3d; transform: perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)); transition: transform .25s ease, border-color .3s ease, box-shadow .3s ease; will-change: transform; }
.pc-card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity .3s ease; background: radial-gradient(260px circle at var(--mx,50%) var(--my,50%), rgba(251,191,36,.16), transparent 60%); }
.pc-card:hover { border-color: rgba(251,191,36,.5); box-shadow: 0 16px 38px rgba(0,0,0,.4); }
.pc-card:hover::before { opacity: 1; }

/* Title */
.pc-word { display: inline-block; opacity: 0; animation: wordUp .8s cubic-bezier(.2,.8,.2,1) both, gradientMove 6s linear infinite; }
.pc-title-grad { background: linear-gradient(100deg, #fffaf0 15%, #ffe9a8 40%, #e8bd63 58%, #fffaf0 84%); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; }

/* Step progress */
.pc-seg { height: 3px; border-radius: 9999px; background: rgba(245,231,200,.12); overflow: hidden; }
.pc-seg > span { display: block; height: 100%; transform-origin: left; background: linear-gradient(90deg, #d9a441, #f6d98a); animation: barFill .6s ease both; }

/* Inputs & buttons */
.pc-input { transition: border-color .3s ease, box-shadow .3s ease, transform .3s ease; }
.pc-input:focus { outline: none; border-color: #fbbf24; box-shadow: 0 0 0 3px rgba(251,191,36,.22), 0 0 24px rgba(251,191,36,.15); transform: translateY(-1px); }
.pc-shake { animation: shake .45s ease; border-color: #f87171 !important; }
.pc-btn { position: relative; overflow: hidden; animation: pulseGlow 2.8s ease-in-out infinite; transition: transform .2s ease, filter .2s ease; }
.pc-btn::after { content: ""; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 30%, rgba(255,255,255,.38) 50%, transparent 70%); background-size: 200% 100%; animation: shimmer 2.8s linear infinite; pointer-events: none; }
.pc-btn:hover { transform: translateY(-2px); filter: brightness(1.08); }
.pc-btn:active { transform: scale(.98); }
.pc-btn:focus-visible { outline: 2px solid #fbbf24; outline-offset: 3px; }
.pc-ripple { position: absolute; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 9999px; background: rgba(255,255,255,.55); pointer-events: none; animation: ripple .65s ease-out forwards; }

/* Highlight list */
.pc-li { transition: transform .3s ease, color .3s ease; }
.pc-li:hover { transform: translateX(6px); color: #fbf5e6; }
.pc-li .pc-dash { transition: width .3s ease; }
.pc-li:hover .pc-dash { width: 1.25rem; }

/* Info rows */
.pc-info { transition: transform .3s ease, background .3s ease; border-radius: .55rem; }
.pc-info:hover { transform: translateX(3px); background: rgba(251,191,36,.05); }

/* Decorative */
.pc-line { transform-origin: left; animation: drawLine 1s ease both; }
.pc-orb { animation: floatOrb 12s ease-in-out infinite; }
.pc-spin { animation: spinSlow 20s linear infinite; }
.pc-pending { animation: pendingPulse 2.4s ease-in-out infinite; }
.pc-particle { position: absolute; bottom: -10px; border-radius: 9999px; background: radial-gradient(circle, rgba(252,211,77,.95), rgba(252,211,77,0) 70%); animation: particleRise linear infinite; }

/* Animated gradient border for purchase card.
   Masked to the 1px edge so the light cannot shine through the glass card. */
.pc-glow-wrap { position: relative; border-radius: 1rem; padding: 1px; }
.pc-glow-ring { position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude; }
.pc-glow-ring::before { content: ""; position: absolute; inset: -60%; background: conic-gradient(from 0deg, transparent 0 58%, rgba(251,191,36,.9) 78%, rgba(52,211,153,.8) 90%, transparent 100%); animation: borderFlow 6s linear infinite; }
.pc-glow-inner { position: relative; border-radius: calc(1rem - 1px); }

/* Success check */
.pc-check-circle { animation: popIn .5s cubic-bezier(.2,.8,.2,1) both; }
.pc-check-path { stroke-dasharray: 30; stroke-dashoffset: 30; animation: checkDraw .5s ease .35s forwards; }

/* Status dot ping */
.pc-ping::after { content: ""; position: absolute; inset: 0; border-radius: 9999px; background: #fbbf24; animation: dotPing 1.8s ease-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .pc-reveal { opacity: 1; transform: none; filter: none; transition: none; }
  .pc-card, .pc-word, .pc-title-grad, .pc-seg > span, .pc-line, .pc-orb, .pc-spin, .pc-pending, .pc-btn, .pc-btn::after,
  .pc-particle, .pc-glow-ring::before, .pc-shake, .pc-check-circle, .pc-check-path, .pc-ping::after { animation: none !important; transition: none !important; }
  .pc-word { opacity: 1; }
  .pc-check-path { stroke-dashoffset: 0; }
  .pc-card { transform: none; }
}
`;

/* ============================ Helpers ============================== */

// Fades/slides an element in when it scrolls into view
function Reveal({ children, delay = 0, className = "", as: Tag = "div", from, ...rest }) {
    const ref = useRef(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (typeof IntersectionObserver === "undefined") {
            setShown(true);
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { threshold: 0.12 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <Tag ref={ref} data-from={from} className={`pc-reveal ${shown ? "in" : ""} ${className}`} style={{ "--d": `${delay}s` }} {...rest}>
            {children}
        </Tag>
    );
}

// Card with subtle 3D tilt + cursor spotlight
function TiltCard({ children, className = "", max = 5 }) {
    const ref = useRef(null);

    const onMove = (e) => {
        const el = ref.current;
        if (!el || e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", `${(px - 0.5) * max * 2}deg`);
        el.style.setProperty("--rx", `${(0.5 - py) * max * 2}deg`);
        el.style.setProperty("--mx", `${px * 100}%`);
        el.style.setProperty("--my", `${py * 100}%`);
    };
    const onLeave = () => {
        const el = ref.current;
        if (!el) return;
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
    };

    return (
        <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`pc-card ${className}`}>
            {children}
        </div>
    );
}

// Floating gold particles rising in the background
function Particles({ count = 16 }) {
    const items = useMemo(
        () =>
            Array.from({ length: count }, (_, i) => {
                const seed = (i * 9301 + 49297) % 233280;
                const r = seed / 233280;
                return {
                    left: `${(r * 100).toFixed(1)}%`,
                    size: 3 + ((i * 7) % 5),
                    duration: 14 + ((i * 5) % 12),
                    delay: -((i * 3) % 18),
                };
            }),
        [count]
    );
    return (
        <>
            {items.map((p, i) => (
                <span
                    key={i}
                    className="pc-particle"
                    style={{ left: p.left, width: p.size, height: p.size, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s` }}
                />
            ))}
        </>
    );
}

/* ============================== Page =============================== */
export default function PurchaseCode() {
    const [code, setCode] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [shake, setShake] = useState(false);
    const [ripples, setRipples] = useState([]);
    const { lang } = useLang();
    const titleWords = String(
        translateText("Your Wellness Journey Starts Here.", lang),
    ).split(" ");

    const addRipple = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = Date.now() + Math.random();
        setRipples((prev) => [...prev, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
        setTimeout(() => setRipples((prev) => prev.filter((x) => x.id !== id)), 700);
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (code.trim()) {
            setSubmitted(true);
        } else {
            setShake(true);
            setTimeout(() => setShake(false), 500);
        }
    };

    return (
        <main className="relative isolate min-h-screen w-full max-w-full overflow-hidden text-slate-200">
            <style>{css}</style>
            <img
                src={Background}
                alt=""
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover opacity-50"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 -z-20 bg-[linear-gradient(180deg,rgba(5,11,9,0.84)_0%,rgba(5,11,9,0.56)_32%,rgba(5,11,9,0.8)_100%)]"
            />

            {/* Ambient background */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="pc-orb absolute -left-24 top-10 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />
                <div className="pc-orb absolute -right-24 top-1/2 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" style={{ animationDelay: "-4s" }} />
                <div className="pc-orb absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-amber-300/10 blur-3xl" style={{ animationDelay: "-8s" }} />
                <Particles />
            </div>

            <div className="mx-auto w-full min-w-0 max-w-md px-4 py-8 sm:max-w-2xl sm:px-5 sm:py-12 lg:max-w-6xl lg:px-8">
                {/* Top bar */}
                <header style={{ animation: "fadeIn .6s ease both" }}>
                    <div className="flex items-center text-[10px] tracking-[3px] text-amber-300">
                        <span>LEMORA VANAM</span>
                    </div>
                    <div className="mt-3 flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_STEPS} aria-valuenow={CURRENT_STEP}>
                        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
                            <div key={i} className="pc-seg flex-1">
                                {i < CURRENT_STEP && <span style={{ animationDelay: `${0.2 + i * 0.1}s` }} />}
                            </div>
                        ))}
                    </div>
                </header>

                {/* Title */}
                <h1 className="mt-7 max-w-3xl font-['Cinzel',serif] text-3xl font-semibold leading-[1.18] drop-shadow-[0_3px_12px_rgba(0,0,0,0.65)] sm:text-4xl lg:text-5xl fx-text-float fx-text-shadow" style={{ perspective: "600px" }}>
                    {titleWords.map((w, i) => (
                        <span key={i} className="pc-word pc-title-grad mr-[.28em]" style={{ animationDelay: `${0.15 + i * 0.12}s, 0s` }}>
                            {w}
                        </span>
                    ))}
                </h1>
                <div className="mt-5 flex items-center gap-3 text-amber-300" style={{ animation: "fadeIn .8s ease .6s both" }} aria-hidden="true">
                    <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-300/70" />
                    <span className="text-xs">✧</span>
                    <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-300/70" />
                </div>

                {/* Product card */}
                {/* Vertical stack on mobile/portrait, two columns on desktop/landscape */}
                <div className="mt-7 grid min-w-0 items-start gap-5 lg:grid-cols-2 lg:gap-8">
                <div className="contents min-w-0 lg:block lg:space-y-5">
                <Reveal delay={0.1} from="left" className="order-2">
                    <TiltCard className="rounded-2xl border border-amber-200/15 bg-black/40 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-6">
                        <p className="text-[10px] tracking-[3px] text-amber-300">PRODUCT NAME</p>
                        <h2 className="mt-2 font-['Cinzel',serif] text-2xl text-[#f5e7c8] fx-text-glow sm:text-3xl">{PRODUCT_NAME}</h2>
                        <span className="mt-3 inline-block rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[11px] text-amber-200">
                            {PRODUCT_TYPE}
                        </span>
                        <p className="mt-4 text-sm leading-7 text-stone-300">
                            A convenient nutritional addition to everyday life, designed to complement different lifestyle and dietary needs.
                        </p>
                    </TiltCard>
                </Reveal>

                {/* Highlights */}
                <Reveal delay={0.05} from="left" className="order-3">
                    <TiltCard className="rounded-2xl border border-amber-200/15 bg-black/40 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-6">
                        <p className="text-[10px] tracking-[3px] text-amber-300">PRODUCT HIGHLIGHTS</p>
                        <ul className="mt-4 space-y-3.5">
                            {HIGHLIGHTS.map((h, i) => (
                                <Reveal as="li" key={i} delay={0.1 + i * 0.09} className="pc-li flex gap-3 text-sm leading-7 text-stone-300">
                                    <span className="pc-dash mt-3 h-px w-3 shrink-0 bg-amber-300/80" />
                                    <span>{h}</span>
                                </Reveal>
                            ))}
                        </ul>
                    </TiltCard>
                </Reveal>

                {/* Product information */}
                <Reveal delay={0.05} from="left" className="order-4">
                    <TiltCard className="rounded-2xl border border-amber-200/15 bg-black/40 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-6">
                        <p className="text-[10px] tracking-[3px] text-amber-300">PRODUCT INFORMATION</p>
                        <dl className="mt-4 divide-y divide-amber-200/10">
                            {INFO.map(([k, v], i) => (
                                <Reveal key={k} delay={0.08 * i} className="pc-info flex flex-col gap-0.5 px-2 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5">
                                    <dt className="text-[10px] uppercase tracking-[2px] text-amber-200/80">{k}</dt>
                                    <dd className="text-sm text-stone-300 sm:text-right">{v}</dd>
                                </Reveal>
                            ))}
                        </dl>
                    </TiltCard>
                </Reveal>

                {/* Purchase code */}
                </div>

                <div className="contents min-w-0 lg:block lg:space-y-5">
                <Reveal delay={0.05} from="right" className="order-1">
                    <div className="pc-glow-wrap">
                        <span className="pc-glow-ring" aria-hidden="true" />
                        <TiltCard max={3} className="pc-glow-inner overflow-hidden bg-black/45 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:p-6">
                            <div className="pc-spin pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full border border-amber-300/15" aria-hidden="true" />
                            <div className="pc-spin pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full border border-dashed border-emerald-300/15" aria-hidden="true" style={{ animationDirection: "reverse" }} />
                            <p className="text-[10px] tracking-[3px] text-amber-300">PURCHASE CODE</p>
                            <h2 className="mt-2 font-['Cinzel',serif] text-2xl text-[#f5e7c8] fx-text-glow">Have a Purchase Code?</h2>
                            <p className="mt-2 text-sm leading-6 text-stone-300">Enter your approved purchase code below to continue.</p>

                            {submitted ? (
                                <div
                                    className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-sm text-emerald-200"
                                    style={{ animation: "wordUp .6s ease both" }}
                                    role="status"
                                >
                                    <svg className="pc-check-circle h-8 w-8 shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                                        <circle cx="16" cy="16" r="15" stroke="currentColor" strokeWidth="1.5" className="text-emerald-300" />
                                        <path className="pc-check-path text-emerald-300" d="M9 16.5l5 5 9-10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <span>Code submitted. Awaiting admin approval.</span>
                                </div>
                            ) : (
                                <form onSubmit={onSubmit} className="mt-5 space-y-4">
                                    <label className="sr-only" htmlFor="purchase-code">Purchase code</label>
                                    <input
                                        id="purchase-code"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        placeholder="Enter Your Purchase Code"
                                        className={`pc-input w-full rounded-xl border border-amber-200/25 bg-black/40 px-4 py-3 font-['Cinzel',serif] text-base tracking-[2px] text-amber-100 placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-stone-500 ${shake ? "pc-shake" : ""}`}
                                    />
                                    <button
                                        type="submit"
                                        onClick={addRipple}
                                        className="pc-btn w-full rounded-xl border border-amber-100/60 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] px-4 py-3 text-sm font-bold tracking-[1px] text-[#1a1305] shadow-[0_6px_20px_rgba(232,184,74,0.3)]"
                                    >
                                        Submit Purchase Code
                                        {ripples.map((r) => (
                                            <span key={r.id} className="pc-ripple" style={{ left: r.x, top: r.y }} />
                                        ))}
                                    </button>
                                </form>
                            )}
                        </TiltCard>
                    </div>
                </Reveal>

                {/* Pending approval */}
                <Reveal delay={0.15} from="right" className="order-5">
                    <TiltCard className="rounded-2xl border border-emerald-300/15 bg-black/40 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-6">
                        <span className="pc-pending inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-300/[0.06] px-3 py-1 text-[10px] tracking-[2px] text-emerald-200">
                            <span className="pc-ping relative inline-block h-1.5 w-1.5 rounded-full bg-amber-300" />
                            PENDING ADMIN APPROVAL
                        </span>
                        <h2 className="mt-4 font-['Cinzel',serif] text-2xl text-[#f5e7c8] fx-text-glow">Your Purchase Code Is on Its Way!</h2>
                        <p className="mt-3 text-sm leading-7 text-stone-300">Thank you for choosing Lemora Vanam.</p>
                        <p className="mt-2 text-sm leading-7 text-stone-300">
                            Your request is currently awaiting admin approval. Our team will review your details and send your purchase code to your
                            registered WhatsApp number and email address within approximately 48 hours.
                        </p>
                        <p className="mt-2 text-sm leading-7 text-stone-300">Please keep an eye on your registered contact details.</p>

                        <div className="mt-5 grid gap-3 border-t border-amber-200/10 pt-4 sm:grid-cols-2">
                            <div className="rounded-xl border border-amber-200/10 bg-amber-200/[0.04] px-3 py-2.5">
                                <p className="text-[9px] tracking-[2px] text-amber-300">STATUS</p>
                                <p className="pc-pending mt-1 text-sm text-stone-200">Waiting for Admin Approval</p>
                            </div>
                            <div className="rounded-xl border border-amber-200/10 bg-amber-200/[0.04] px-3 py-2.5">
                                <p className="text-[9px] tracking-[2px] text-amber-300">EXPECTED PROCESSING TIME</p>
                                <p className="mt-1 text-sm text-stone-200">Up to 48 Hours</p>
                            </div>
                        </div>

                        <p className="mt-5 text-center text-xs italic text-stone-400">Thank you for being a part of Lemora Vanam!</p>
                    </TiltCard>
                </Reveal>
                </div>
                </div>
            </div>
        </main>
    );
}