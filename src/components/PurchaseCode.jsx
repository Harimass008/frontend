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

/* ============================== Styles =============================
   Only transform / opacity are animated. No blur filters, no 3D tilt,
   no backdrop blur. Infinite loops: particles, status ping, button sheen.
=====================================================================*/
const css = `
@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
@keyframes wordUp { from { opacity: 0; transform: translateY(22px) } to { opacity: 1; transform: none } }
@keyframes particleRise { 0% { transform: translateY(0) scale(.6); opacity: 0 } 15% { opacity: .9 } 100% { transform: translateY(-110vh) scale(1.1); opacity: 0 } }
@keyframes barFill { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes drawLine { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes shimmer { 0% { transform: translateX(-130%) skewX(-20deg) } 60%,100% { transform: translateX(260%) skewX(-20deg) } }
@keyframes shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-8px) } 40% { transform: translateX(8px) } 60% { transform: translateX(-5px) } 80% { transform: translateX(5px) } }
@keyframes ripple { to { transform: scale(4); opacity: 0 } }
@keyframes checkDraw { to { stroke-dashoffset: 0 } }
@keyframes popIn { 0% { transform: scale(.4); opacity: 0 } 70% { transform: scale(1.15) } 100% { transform: scale(1); opacity: 1 } }
@keyframes dotPing { 0% { transform: scale(1); opacity: .8 } 100% { transform: scale(2.6); opacity: 0 } }

.pc-text { text-shadow: 0 1px 3px rgba(0,0,0,.75) }

/* scroll reveal */
.pc-reveal { opacity: 0; transform: translate(var(--x, 0px), 26px); transition: opacity .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1); transition-delay: var(--d, 0s) }
.pc-reveal.in { opacity: 1; transform: none }
@media (min-width: 1024px) {
  .pc-reveal[data-from="left"] { --x: -24px }
  .pc-reveal[data-from="right"] { --x: 24px }
}

/* title */
.pc-word { display: inline-block; opacity: 0; animation: wordUp .7s cubic-bezier(.2,.8,.2,1) both }
.pc-title-grad { background: linear-gradient(100deg, #fffaf0 15%, #ffe9a8 45%, #e8bd63 70%, #fffaf0 95%); -webkit-background-clip: text; background-clip: text; color: transparent }

/* step progress */
.pc-seg { height: 2px; background: rgba(245,231,200,.18); overflow: hidden }
.pc-seg > span { display: block; height: 100%; transform-origin: left; background: linear-gradient(90deg, #d9a441, #f6d98a); animation: barFill .6s ease both }

/* code entry: underline only */
.pc-input { width: 100%; background: transparent; border: 0; border-bottom: 2px solid rgba(253,230,138,.35); border-radius: 0; padding: 10px 0; font-family: 'Cinzel', serif; font-size: clamp(20px, 5vw, 26px); letter-spacing: 4px; color: #fde68a; caret-color: #fcd34d; outline: none; transition: border-color .3s }
.pc-input::placeholder { font-family: system-ui, sans-serif; font-size: 15px; letter-spacing: 0; color: rgba(214,211,209,.55) }
.pc-input:focus { border-color: #fbbf24 }
.pc-shake { animation: shake .45s ease; border-color: #f87171 !important }

/* the one main button */
.pc-btn { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .25s ease }
.pc-btn::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent); animation: shimmer 3.4s ease-in-out infinite; pointer-events: none }
.pc-btn:hover { transform: translateY(-2px); box-shadow: 0 16px 32px -12px rgba(252,211,77,.9) }
.pc-btn:active { transform: scale(.98) }
.pc-btn:focus-visible { outline: 2px solid #fbbf24; outline-offset: 3px }
.pc-ripple { position: absolute; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 9999px; background: rgba(255,255,255,.55); pointer-events: none; animation: ripple .65s ease-out forwards }

/* lists */
.pc-li .pc-dash { transition: width .3s ease }
@media (hover: hover) { .pc-li:hover .pc-dash { width: 1.25rem } }

.pc-line { transform-origin: left; animation: drawLine 1s ease both }
.pc-particle { position: absolute; bottom: -10px; border-radius: 9999px; background: radial-gradient(circle, rgba(252,211,77,.95), rgba(252,211,77,0) 70%); animation: particleRise linear infinite }

/* success check */
.pc-check-circle { animation: popIn .5s cubic-bezier(.2,.8,.2,1) both }
.pc-check-path { stroke-dasharray: 30; stroke-dashoffset: 30; animation: checkDraw .5s ease .35s forwards }

/* status dot */
.pc-ping::after { content: ""; position: absolute; inset: 0; border-radius: 9999px; background: #fbbf24; animation: dotPing 1.8s ease-out infinite }

@media (prefers-reduced-motion: reduce) {
  .pc-reveal { opacity: 1; transform: none; transition: none }
  .pc-word, .pc-seg > span, .pc-line, .pc-btn::after, .pc-shake, .pc-check-circle, .pc-check-path, .pc-ping::after, .pc-ripple { animation: none !important }
  .pc-word { opacity: 1 }
  .pc-check-path { stroke-dashoffset: 0 }
  .pc-particle { display: none }
}
`;

const FOCUS =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300";
const LABEL = "text-[11px] font-semibold tracking-[3px] text-amber-300";

/* ============================ Helpers ============================== */

// Fades/slides an element in when it scrolls into view
function Reveal({ children, delay = 0, className = "", as: Tag = "div", from, ...rest }) {
    const ref = useRef(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        if (typeof IntersectionObserver === "undefined") {
            setShown(true);
            return undefined;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { threshold: 0.12 },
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

// a few gold particles; hidden on small screens
function Particles({ count = 8 }) {
    const items = useMemo(
        () =>
            Array.from({ length: count }, (_, i) => ({
                left: `${(i * 37 + 11) % 100}%`,
                size: 3 + ((i * 7) % 4),
                duration: 16 + ((i * 5) % 10),
                delay: -((i * 3) % 18),
            })),
        [count],
    );
    return (
        <div className="hidden sm:block">
            {items.map((p, i) => (
                <span
                    key={i}
                    className="pc-particle"
                    style={{ left: p.left, width: p.size, height: p.size, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s` }}
                />
            ))}
        </div>
    );
}

// Decodes random characters into the real code, then settles.
function ScrambleText({ text, duration = 1100 }) {
    const [display, setDisplay] = useState("");
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#*+";

    useEffect(() => {
        if (!text) return undefined;
        let raf = 0;
        const start = performance.now();
        const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const settled = Math.floor(p * text.length);
            setDisplay(
                text
                    .split("")
                    .map((ch, i) => (i < settled ? ch : ch === " " ? " " : chars[Math.floor(Math.random() * chars.length)]))
                    .join(""),
            );
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [text, duration]);

    return <span aria-label={text}>{display}</span>;
}

/* ============================== Page =============================== */
export default function PurchaseCode() {
    const [code, setCode] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [shake, setShake] = useState(false);
    const [ripples, setRipples] = useState([]);
    const timers = useRef(new Set());
    const { lang } = useLang();
    const titleWords = String(translateText("Your Wellness Journey Starts Here.", lang)).split(" ");

    // clear every pending timeout on unmount
    useEffect(() => {
        const set = timers.current;
        return () => {
            set.forEach(clearTimeout);
            set.clear();
        };
    }, []);

    const later = (fn, ms) => {
        const t = setTimeout(() => {
            timers.current.delete(t);
            fn();
        }, ms);
        timers.current.add(t);
    };

    const addRipple = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = Date.now() + Math.random();
        setRipples((prev) => [...prev, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
        later(() => setRipples((prev) => prev.filter((x) => x.id !== id)), 700);
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (code.trim()) {
            setSubmitted(true);
        } else {
            setShake(true);
            later(() => setShake(false), 500);
        }
    };

    return (
        <main className="pc-text relative isolate min-h-screen w-full max-w-full overflow-x-clip bg-[#040d0b] text-slate-200">
            <style>{css}</style>

            {/* background: photo + dark gradient so open text stays readable */}
            <img
                src={Background}
                alt=""
                aria-hidden="true"
                decoding="async"
                className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover opacity-50"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 -z-20 bg-[linear-gradient(180deg,rgba(5,11,9,0.88)_0%,rgba(5,11,9,0.7)_35%,rgba(5,11,9,0.88)_100%)]"
            />
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,.16),transparent_68%)]" />
                <div className="absolute -right-24 top-1/2 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(52,211,153,.12),transparent_68%)]" />
                <Particles />
            </div>

            <div className="mx-auto w-full min-w-0 max-w-md px-5 py-8 sm:max-w-2xl sm:px-6 sm:py-12 lg:max-w-6xl lg:px-8">
                {/* top bar */}
                <header style={{ animation: "fadeIn .6s ease both" }}>
                    <p className="text-[11px] tracking-[4px] text-amber-300">LEMORA VANAM</p>
                    <div
                        className="mt-3 flex gap-1.5"
                        role="progressbar"
                        aria-label="Step progress"
                        aria-valuemin={0}
                        aria-valuemax={TOTAL_STEPS}
                        aria-valuenow={CURRENT_STEP}
                    >
                        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
                            <div key={i} className="pc-seg flex-1">
                                {i < CURRENT_STEP && <span style={{ animationDelay: `${0.2 + i * 0.08}s` }} />}
                            </div>
                        ))}
                    </div>
                </header>

                {/* title */}
                <h1 className="mt-8 max-w-3xl font-['Cinzel',serif] text-3xl font-semibold leading-[1.18] drop-shadow-[0_3px_12px_rgba(0,0,0,0.65)] sm:text-4xl lg:text-5xl">
                    {titleWords.map((w, i) => (
                        <span key={i} className="pc-word pc-title-grad mr-[.28em]" style={{ animationDelay: `${0.15 + i * 0.1}s` }}>
                            {w}
                        </span>
                    ))}
                </h1>
                <span aria-hidden="true" className="pc-line mt-5 block h-px w-48 bg-gradient-to-r from-amber-300 to-transparent" />

                {/* one column on mobile (code first), two open columns on desktop */}
                <div className="mt-10 grid min-w-0 items-start gap-10 lg:grid-cols-2 lg:gap-0">
                    {/* LEFT: the product */}
                    <div className="contents min-w-0 lg:block lg:space-y-12 lg:pr-12">
                        <Reveal delay={0.1} from="left" className="order-2">
                            <p className={LABEL}>PRODUCT NAME</p>
                            <h2 className="mt-2 font-['Cinzel',serif] text-2xl text-[#f5e7c8] fx-text-glow sm:text-3xl">{PRODUCT_NAME}</h2>
                            <p className="mt-2 text-sm tracking-[1px] text-amber-200">{PRODUCT_TYPE}</p>
                            <p className="mt-4 text-sm leading-7 text-stone-200">
                                A convenient nutritional addition to everyday life, designed to complement different lifestyle and dietary needs.
                            </p>
                        </Reveal>

                        <Reveal delay={0.05} from="left" className="order-3">
                            <p className={LABEL}>PRODUCT HIGHLIGHTS</p>
                            <ul className="mt-4 space-y-3.5">
                                {HIGHLIGHTS.map((h, i) => (
                                    <Reveal as="li" key={i} delay={0.08 + i * 0.07} className="pc-li flex gap-3 text-sm leading-7 text-stone-200">
                                        <span className="pc-dash mt-3.5 h-px w-3 shrink-0 bg-amber-300/80" aria-hidden="true" />
                                        <span>{h}</span>
                                    </Reveal>
                                ))}
                            </ul>
                        </Reveal>

                        <Reveal delay={0.05} from="left" className="order-4">
                            <p className={LABEL}>PRODUCT INFORMATION</p>
                            <dl className="mt-3 divide-y divide-amber-200/15 border-y border-amber-200/15">
                                {INFO.map(([k, v]) => (
                                    <div key={k} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5">
                                        <dt className="text-[11px] uppercase tracking-[2px] text-amber-200/90">{k}</dt>
                                        <dd className="text-sm text-stone-200 sm:text-right">{v}</dd>
                                    </div>
                                ))}
                            </dl>
                        </Reveal>
                    </div>

                    {/* RIGHT: purchase code + approval status */}
                    <div className="contents min-w-0 lg:block lg:space-y-12 lg:border-l lg:border-amber-200/15 lg:pl-12">
                        <Reveal delay={0.05} from="right" className="order-1">
                            <p className={LABEL}>PURCHASE CODE</p>
                            <h2 className="mt-2 font-['Cinzel',serif] text-2xl text-[#f5e7c8] fx-text-glow">Have a Purchase Code?</h2>
                            <p className="mt-2 text-sm leading-6 text-stone-200">Enter your approved purchase code below to continue.</p>

                            {submitted ? (
                                <div style={{ animation: "fadeIn .5s ease both" }}>
                                    <p className={`${LABEL} mt-7`}>SUBMITTED CODE</p>
                                    <p className="mt-1 font-['Cinzel',serif] text-[clamp(1.35rem,4vw,1.9rem)] tracking-[6px] text-amber-200 [text-shadow:0_0_18px_rgba(252,211,77,.3)]">
                                        <ScrambleText text={code.trim()} />
                                    </p>
                                    <p
                                        className="mt-4 flex items-center gap-3 text-sm text-emerald-200"
                                        style={{ animation: "wordUp .6s ease both" }}
                                        role="status"
                                    >
                                        <svg className="pc-check-circle h-9 w-9 shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                                            <circle cx="16" cy="16" r="15" stroke="currentColor" strokeWidth="1.5" className="text-emerald-300" />
                                            <path className="pc-check-path text-emerald-300" d="M9 16.5l5 5 9-10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        <span>Code submitted. Awaiting admin approval.</span>
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={onSubmit} noValidate className="mt-6">
                                    <label className="sr-only" htmlFor="purchase-code">Purchase code</label>
                                    <input
                                        id="purchase-code"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        placeholder="Enter your purchase code"
                                        autoComplete="off"
                                        autoCapitalize="characters"
                                        spellCheck={false}
                                        className={`pc-input ${shake ? "pc-shake" : ""}`}
                                    />
                                    <button
                                        type="submit"
                                        onClick={addRipple}
                                        className="pc-btn mt-7 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] px-6 py-3.5 text-[13px] font-bold tracking-[2px] text-[#1a1305] [text-shadow:none] shadow-[0_8px_24px_-10px_rgba(232,184,74,0.8)] sm:w-auto"
                                    >
                                        SUBMIT PURCHASE CODE
                                        {ripples.map((r) => (
                                            <span key={r.id} className="pc-ripple" style={{ left: r.x, top: r.y }} aria-hidden="true" />
                                        ))}
                                    </button>
                                </form>
                            )}
                        </Reveal>

                        <Reveal delay={0.15} from="right" className="order-5">
                            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[2px] text-emerald-200">
                                <span className="pc-ping relative inline-block h-1.5 w-1.5 rounded-full bg-amber-300" aria-hidden="true" />
                                PENDING ADMIN APPROVAL
                            </p>
                            <h2 className="mt-4 font-['Cinzel',serif] text-2xl text-[#f5e7c8] fx-text-glow">Your Purchase Code Is on Its Way!</h2>
                            <p className="mt-3 text-sm leading-7 text-stone-200">Thank you for choosing Lemora Vanam.</p>
                            <p className="mt-2 text-sm leading-7 text-stone-200">
                                Your request is currently awaiting admin approval. Our team will review your details and send your purchase code to your
                                registered WhatsApp number and email address within approximately 48 hours.
                            </p>
                            <p className="mt-2 text-sm leading-7 text-stone-200">Please keep an eye on your registered contact details.</p>

                            <dl className="mt-6 grid gap-4 border-y border-amber-200/15 py-4 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-amber-200/15">
                                <div className="sm:pr-5">
                                    <dt className="text-[11px] tracking-[2px] text-amber-300">STATUS</dt>
                                    <dd className="mt-1 text-sm text-stone-100">Waiting for Admin Approval</dd>
                                </div>
                                <div className="sm:pl-5">
                                    <dt className="text-[11px] tracking-[2px] text-amber-300">EXPECTED PROCESSING TIME</dt>
                                    <dd className="mt-1 text-sm text-stone-100">Up to 48 Hours</dd>
                                </div>
                            </dl>

                            <p className="mt-6 text-center text-xs italic text-stone-300">Thank you for being a part of Lemora Vanam!</p>
                        </Reveal>
                    </div>
                </div>
            </div>
        </main>
    );
}