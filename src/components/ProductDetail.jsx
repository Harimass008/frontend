import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import dashboard from "../assets/dashboard.png";
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";

/* ============================ Settings ============================ */

const BG_IMAGE = dashboard;             // background image (swap for another one if you like)
const NEXT_PAGE = "/wellness-needs";    // "Explore Your Wellness Needs" opens this page (use your real route)
const PRODUCT_NAME = "[Official Product Name]"; // put the real product name here

/* Shared layout sizes: every section uses these so widths line up */
const PAGE_PAD = "px-5 sm:px-8 lg:px-12";          // same side padding everywhere
const CONTAINER = "mx-auto w-full min-w-0 max-w-6xl";      // same max content width everywhere
const SECTION_Y = "py-16 sm:py-24";                // same vertical spacing everywhere

const CARDS = [
    { icon: "sprout", title: "Growing Kids", text: "Everyday nutritional support for growing children as part of a balanced diet." },
    { icon: "bolt", title: "Active Adults", text: "Convenient nutrition for people with busy schedules and active lifestyles." },
    { icon: "dumbbell", title: "Fitness Enthusiasts", text: "Complement your fitness routine with appropriate daily nutrition." },
    { icon: "heart", title: "Women's Wellness", text: "Nutrition-conscious choices for different stages of a woman's life." },
    { icon: "leaf", title: "Senior Wellness", text: "An easy-to-include nutritional option for older adults." },
    { icon: "home", title: "Family Nutrition", text: "Make everyday nutritional habits a shared family priority." },
];

/* Gold line icons (SVG paths, drawn with currentColor) */
const ICONS = {
    sprout: (
        <>
            <path d="M12 21v-9" />
            <path d="M12 12c0-4-3-7-8-7 0 4 3 7 8 7z" />
            <path d="M12 12c0-3 2-6 8-6 0 4-3 7-8 7" />
        </>
    ),
    bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
    dumbbell: <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />,
    heart: (
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
    ),
    leaf: (
        <>
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.5 2 8 0 5.5-4.8 10-10 10z" />
            <path d="M2 21c0-3 1.9-5.5 5-7" />
        </>
    ),
    home: (
        <>
            <path d="M3 11l9-8 9 8" />
            <path d="M5 10v10h14V10" />
            <path d="M10 20v-6h4v6" />
        </>
    ),
};

const BG_ZOOM_MAX = 1.15;
const TILT = 8; // card 3D tilt (deg)

/* ============================== Styles ============================= */

const FOCUS =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

/* .amb = looping / ambient animation (off for reduced motion)
   .amb-hide = decorative effect (hidden for reduced motion) */
const css = `
@keyframes bg-zoom { from { transform: scale(1) } to { transform: scale(${BG_ZOOM_MAX}) } }
@keyframes bg-in   { from { opacity: 0 } to { opacity: 1 } }
@keyframes float   { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-110vh); opacity: 0 } }
@keyframes rise    { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
@keyframes grow    { from { transform: scaleX(0); opacity: 0 } to { transform: scaleX(1); opacity: 1 } }
@keyframes emblem  { 0%,100% { transform: rotate(0) scale(1) } 50% { transform: rotate(180deg) scale(1.2) } }
@keyframes emblem-glow { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
@keyframes pop     { 0% { opacity: 0; transform: scale(.85) } 60% { transform: scale(1.05) } 100% { opacity: 1; transform: scale(1) } }
@keyframes spin    { to { transform: rotate(360deg) } }
@keyframes bob     { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
@keyframes letter  { from { opacity: 0; transform: translateY(20px) rotateX(70deg); filter: blur(4px) } to { opacity: 1; transform: none; filter: blur(0) } }
@keyframes twinkle { 0%,100% { opacity: 0; transform: scale(.4) } 50% { opacity: 1; transform: scale(1) } }
@keyframes shimmer { 0% { background-position: 0% 50% } 100% { background-position: 200% 50% } }
@keyframes glowpulse { 0%,100% { box-shadow: 0 0 0 rgba(223,183,109,0) } 50% { box-shadow: 0 0 24px rgba(223,183,109,.45) } }
@keyframes ripple  { from { transform: translate(-50%,-50%) scale(0); opacity: .6 } to { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
@keyframes scrollcue { 0% { transform: translateY(0); opacity: 0 } 30% { opacity: 1 } 100% { transform: translateY(14px); opacity: 0 } }
@keyframes badge   { from { opacity: 0; transform: translateY(-12px) scale(.9) } to { opacity: 1; transform: none } }

@keyframes drift1 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(22vw,14vh) scale(1.25) } 100% { transform: translate(6vw,30vh) scale(.9) } }
@keyframes drift2 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(-24vw,-12vh) scale(1.2) } 100% { transform: translate(-8vw,-28vh) scale(.9) } }
@keyframes drift3 { 0% { transform: translate(0,0) scale(.9) }  50% { transform: translate(16vw,-20vh) scale(1.3) } 100% { transform: translate(-14vw,-6vh) scale(1) } }

.cur-root { position: fixed; top: 0; left: 0; width: 0; height: 0; pointer-events: none; }

/* scroll reveal */
.reveal { opacity: 0; transform: translateY(40px) scale(.96); transition: opacity .8s cubic-bezier(.2,.8,.2,1), transform .8s cubic-bezier(.2,.8,.2,1); transition-delay: var(--d, 0s); }
.reveal.in { opacity: 1; transform: none; }

@media (prefers-reduced-motion: reduce) {
  .fx, .fx *, .fx *::before, .fx *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
  .reveal { opacity: 1; transform: none; }
  .amb { animation: none !important; }
  .amb-hide { display: none !important; }
}
`;
const STYLE_TAG = <style>{css}</style>;

const rise = (delay) => ({ animation: `rise .8s ease ${delay}s backwards` });
const BG_ANIM = {
    animation: `bg-zoom 12s ease-in-out infinite alternate, bg-in 1.2s ease backwards`,
};

/* ============================ Static data ========================== */

const ORBS = [
    { left: "-8%", top: "-10%", size: 620, color: "rgba(223,183,109,.22)", anim: "drift1", dur: 22 },
    { left: "55%", top: "5%", size: 560, color: "rgba(46,125,100,.32)", anim: "drift2", dur: 26 },
    { left: "20%", top: "55%", size: 600, color: "rgba(46,125,100,.28)", anim: "drift3", dur: 30, extra: true },
];

const PARTICLES = Array.from({ length: 22 }, (_, i) => ({
    left: (i * 37) % 100,
    dur: 9 + (i % 7),
    delay: (i % 10) * 0.7,
    extra: i >= 11,
}));

const reducedMotionQuery =
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

/* ============================== Hooks ============================== */

/* Adds the "in" class when the element scrolls into view (once) */
function useReveal() {
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (typeof IntersectionObserver === "undefined") {
            el.classList.add("in");
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.classList.add("in");
                    io.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return ref;
}

/* Slow parallax: background moves a little while scrolling */
function useParallax(bgRef) {
    useEffect(() => {
        const bg = bgRef.current;
        if (!bg || reducedMotionQuery?.matches) return;
        let raf = 0;
        const onScroll = () => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
                bg.style.transform = `translate3d(0, ${(window.scrollY * 0.15).toFixed(1)}px, 0) scale(1.1)`;
                raf = 0;
            });
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            cancelAnimationFrame(raf);
        };
    }, [bgRef]);
}

/* ============================ Components =========================== */

function Reveal({ delay = 0, className = "", children }) {
    const ref = useReveal();
    return (
        <div ref={ref} className={`reveal ${className}`} style={{ "--d": `${delay}s` }}>
            {children}
        </div>
    );
}

const AnimatedText = memo(function AnimatedText({ text, start = 0.3 }) {
    const { lang } = useLang();
    const display = translateText(text, lang);
    let n = 0;
    const words = String(display).split(" ");
    return (
        <>
            {words.map((word, wi) => (
                <React.Fragment key={wi}>
                    <span className="inline-block whitespace-nowrap">
                        {splitGraphemes(word).map((ch, ci) => (
                            <span
                                key={ci}
                                className="inline-block"
                                style={{ animation: `letter .6s cubic-bezier(.2,.8,.2,1) ${(start + n++ * 0.04).toFixed(2)}s backwards` }}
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

/* Card with 3D tilt + cursor spotlight (mouse only) */
function TiltCard({ icon, title, text }) {
    const ref = useRef(null);

    const onMove = useCallback((e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse" || reducedMotionQuery?.matches) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${((0.5 - py) * TILT).toFixed(2)}deg) rotateY(${((px - 0.5) * TILT).toFixed(2)}deg) translateY(-6px)`;
        el.style.setProperty("--mx", `${(px * 100).toFixed(0)}%`);
        el.style.setProperty("--my", `${(py * 100).toFixed(0)}%`);
    }, []);

    const onLeave = useCallback(() => {
        const el = ref.current;
        if (el) el.style.transform = "";
    }, []);

    return (
        <article
            ref={ref}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            className="group relative h-full overflow-hidden border border-amber-200/20 bg-[#0c201c]/40 p-5 backdrop-blur-lg transition-[transform,border-color,box-shadow] duration-300 ease-out hover:border-amber-300/70 hover:shadow-[0_18px_50px_rgba(0,0,0,0.5),0_0_24px_rgba(223,183,109,0.15)] sm:p-6"
        >
            {/* spotlight */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                    background: "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.16), transparent 60%)",
                }}
            />
            {/* gold line grows on hover */}
            <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-amber-300 via-[#fff3c4] to-amber-300 transition-transform duration-500 group-hover:scale-x-100"
            />

            <div className="relative">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/40 bg-black/30 text-amber-300 transition-all duration-300 group-hover:rotate-6 group-hover:scale-110 group-hover:border-amber-300 group-hover:bg-amber-300/10 group-hover:text-[#fff3c4]">
                    <svg
                        viewBox="0 0 24 24"
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        {ICONS[icon]}
                    </svg>
                </span>
                <h3 className="font-['Cinzel',serif] text-base font-bold text-[#f5e7c8] sm:text-lg fx-text-glow">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-300">{text}</p>
            </div>
        </article>
    );
}

/* ============================== Page =============================== */

export default function ProductDetail() {
    const bgRef = useRef(null);
    const navigate = useNavigate();
    const { state } = useLocation();
    const referralCode = state?.referralCode; // sent from the referral page
    const [rip, setRip] = useState(null);

    useParallax(bgRef);

    const onButtonDown = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
    };
    const clearRipple = useCallback(() => setRip(null), []);

    return (
        <main className="fx relative isolate min-h-screen w-full max-w-full overflow-x-hidden bg-black text-stone-200">
            {STYLE_TAG}

            {/* Fixed background: image + drifting orbs */}
            <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden" aria-hidden="true">
                <div ref={bgRef} className="h-full w-full will-change-transform" style={{ transform: "scale(1.1)" }}>
                    <div className="amb h-full w-full" style={BG_ANIM}>
                        <img
                            src={BG_IMAGE}
                            alt=""
                            decoding="async"
                            draggable={false}
                            className="h-full w-full object-cover object-center"
                        />
                        <div className="absolute inset-0" style={{ background: "linear-gradient(rgba(5,13,11,.6), rgba(5,13,11,.85))" }} />
                    </div>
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

            {/* Floating particles */}
            <div className="amb-hide pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
                {PARTICLES.map(({ left, dur, delay, extra }, i) => (
                    <span
                        key={i}
                        className={`absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)] will-change-transform ${extra ? "hidden md:block" : ""}`}
                        style={{ left: `${left}%`, animation: `float ${dur}s linear ${delay}s infinite both` }}
                    />
                ))}
            </div>

            {/* ============================ HERO ============================ */}
            <section className={`relative flex min-h-[100svh] w-full min-w-0 flex-col items-center justify-center py-20 text-center ${PAGE_PAD}`}>
                {referralCode && (
                    <p
                        className="absolute top-6 border border-emerald-400/40 bg-emerald-400/10 px-4 py-1.5 text-[10px] tracking-[3px] text-emerald-200"
                        style={{ animation: "badge .7s ease .2s backwards" }}
                    >
                        ✓ REFERRAL {referralCode} APPLIED
                    </p>
                )}

                <div className={`${CONTAINER} flex flex-col items-center`}>
                    <span
                        aria-hidden="true"
                        className="amb relative mb-4 inline-block text-4xl text-amber-300"
                        style={{ animation: "emblem 6s ease-in-out infinite" }}
                    >
                        ✦
                        <span className="amb absolute inset-0 text-amber-300 blur-[7px]" style={{ animation: "emblem-glow 6s ease-in-out infinite" }}>
                            ✦
                        </span>
                    </span>

                    <p className="text-[11px] tracking-[6px] text-amber-200" style={rise(0.2)}>
                        LEMORA VANAM
                    </p>

                    <h1
                        className="mt-5 max-w-4xl font-['Cinzel',serif] text-3xl font-bold leading-tight text-[#f5e7c8] sm:text-5xl lg:max-w-6xl lg:text-6xl fx-text-hero"
                        style={{ perspective: 700 }}
                    >
                        <span className="sr-only">Nutrition That Fits Every Generation.</span>
                        <span aria-hidden="true">
                            <AnimatedText text="Nutrition That Fits Every Generation." />
                        </span>
                    </h1>

                    <p className="mt-5 max-w-xl text-sm leading-7 text-stone-300 sm:text-base" style={rise(1.4)}>
                        One nutritional product, multiple lifestyle possibilities.
                    </p>

                    <div className="mt-8 flex items-center justify-center gap-4 text-amber-300" aria-hidden="true">
                        <span className="h-px w-16 origin-right bg-amber-300/50 sm:w-20" style={{ animation: "grow .8s ease 1.5s backwards" }} />
                        <span style={{ animation: "pop .6s ease 1.7s backwards" }}>✧</span>
                        <span className="h-px w-16 origin-left bg-amber-300/50 sm:w-20" style={{ animation: "grow .8s ease 1.5s backwards" }} />
                    </div>
                </div>

                {/* scroll cue */}
                <a
                    href="#product"
                    aria-label="Scroll to product details"
                    className={`amb absolute bottom-8 flex h-10 w-6 justify-center rounded-full border border-amber-300/50 pt-2 ${FOCUS}`}
                    style={{ animation: "bob 3s ease-in-out infinite", ...rise(2) }}
                >
                    <span className="amb h-2 w-1 rounded-full bg-amber-300" style={{ animation: "scrollcue 1.8s ease-in-out infinite" }} />
                </a>
            </section>

            {/* ========================= PRODUCT INFO ======================== */}
            <section id="product" className={`relative w-full scroll-mt-6 text-center ${PAGE_PAD} ${SECTION_Y}`}>
                <div className={`${CONTAINER}`}>
                    <Reveal>
                        <p className="text-[10px] tracking-[5px] text-amber-300">PRODUCT NAME</p>
                    </Reveal>

                    <Reveal delay={0.1}>
                        <h2 className="mt-4 bg-gradient-to-r from-[#fff3c4] via-[#e9b95a] to-[#fff3c4] bg-[length:200%_100%] bg-clip-text font-['Cinzel',serif] text-2xl font-bold text-transparent sm:text-4xl lg:text-5xl">
                            <span className="amb inline-block bg-inherit bg-clip-text" style={{ animation: "shimmer 5s linear infinite" }}>
                                {PRODUCT_NAME}
                            </span>
                        </h2>
                    </Reveal>

                    <Reveal delay={0.2}>
                        <p className="mx-auto mt-7 max-w-3xl text-sm leading-8 text-stone-300 sm:text-base">
                            Discover a convenient nutritional powder designed to complement everyday dietary routines. Whether you're
                            managing a busy lifestyle, staying active, supporting your family's nutritional habits or focusing on
                            everyday wellness, make nutrition a part of your daily routine.
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* ========================= POSSIBILITIES ======================= */}
            <section className={`relative w-full pb-16 pt-2 sm:pb-24 ${PAGE_PAD}`}>
                <div className={CONTAINER}>
                    <Reveal className="mb-10 text-center sm:mb-12">
                        <h2 className="font-['Cinzel',serif] text-xl font-bold tracking-[3px] text-[#f5e7c8] sm:text-3xl sm:tracking-[4px] fx-text-glow">
                            EXPLORE THE POSSIBILITIES
                        </h2>
                        <div className="mt-5 flex items-center justify-center gap-4 text-amber-300" aria-hidden="true">
                            <span className="h-px w-12 bg-amber-300/50 sm:w-16" />
                            <span>✧</span>
                            <span className="h-px w-12 bg-amber-300/50 sm:w-16" />
                        </div>
                    </Reveal>

                    <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                        {CARDS.map((c, i) => (
                            <Reveal key={c.title} delay={(i % 3) * 0.12}>
                                <TiltCard {...c} />
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* ============================ CTA ============================== */}
            <section className={`relative w-full pb-20 text-center sm:pb-28 ${PAGE_PAD}`}>
                <div className={CONTAINER}>
                    <Reveal>
                        <div className="amb mx-auto w-full max-w-xl" style={{ animation: "glowpulse 3s ease-in-out 1s infinite" }}>
                            <button
                                type="button"
                                onClick={() => navigate(NEXT_PAGE, { state: { referralCode } })}
                                onPointerDown={onButtonDown}
                                className={`group relative flex h-14 w-full items-center justify-center gap-3 overflow-hidden border border-amber-100/70 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] px-4 text-xs font-bold tracking-[2px] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,0.55)] active:translate-y-0 active:scale-[0.98] ${FOCUS}`}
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
                                <span className="relative">EXPLORE YOUR WELLNESS NEEDS</span>
                                <span className="relative transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true">
                                    →
                                </span>
                            </button>
                        </div>
                    </Reveal>

                    <Reveal delay={0.15}>
                        <footer className="mt-12 flex items-center justify-center gap-3 text-[9px] tracking-[2px] text-amber-100/70">
                            <span className="text-amber-300" aria-hidden="true">✧</span>
                            LEMORA VANAM
                            <span className="text-amber-300" aria-hidden="true">✧</span>
                        </footer>
                    </Reveal>
                </div>
            </section>
        </main>
    );
}