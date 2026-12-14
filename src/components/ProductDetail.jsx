import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import dashboard from "../assets/dashboard.png";
import productJar from "../assets/product-jar.png";
import imageKit from "../assets/kit.png";
import imageGen from "../assets/gen.png";
import imageOut from "../assets/out.png";
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";

/* ============================ Settings ============================ */

const BG_IMAGE = dashboard;
const NEXT_PAGE = "/wellness-needs";
const PRODUCT_NAME = "[Official Product Name]";

/* Six stories. While the user scrolls, the image, number, title and text
   all change IN THE SAME PLACE, one after another.
   TEMP images for some stories: swap `image` with your own files later.
   `tint` only shifts the colour mood. */
const STORIES = [
    { image: imageKit, title: "Growing Kids", tag: "Everyday support", text: "Everyday nutritional support for growing children as part of a balanced diet." },
    { image: imageGen, title: "Active Adults", tag: "Busy lifestyles", text: "Convenient nutrition for people with busy schedules and active lifestyles." },
    { image: imageGen, tint: "hue-rotate(-25deg) saturate(1.15)", title: "Fitness Enthusiasts", tag: "Training partner", text: "A simple addition that complements your fitness routine and daily effort." },
    { image: imageOut, title: "Women's Wellness", tag: "Every stage of life", text: "Nutrition-conscious choices for different stages of a woman's life." },
    { image: imageKit, tint: "hue-rotate(35deg) saturate(1.1)", title: "Senior Wellness", tag: "Gentle & easy", text: "An easy, comfortable nutritional option for older adults." },
    { image: productJar, title: "Family Nutrition", tag: "One shared habit", text: "One jar, one habit, shared by the whole family at the same table." },
];

const BG_ZOOM_MAX = 1.12;
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

/* ============================== Styles ============================= */

const css = `
@keyframes bg-zoom { from { transform: scale(1) } to { transform: scale(${BG_ZOOM_MAX}) } }
@keyframes bg-in   { from { opacity: 0 } to { opacity: 1 } }
@keyframes float   { 0% { transform: translateY(0); opacity: 0 } 20% { opacity: 1 } 100% { transform: translateY(-110vh); opacity: 0 } }
@keyframes rise    { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
@keyframes grow    { from { transform: scaleX(0); opacity: 0 } to { transform: scaleX(1); opacity: 1 } }
@keyframes emblem  { 0%,100% { transform: rotate(0) scale(1) } 50% { transform: rotate(180deg) scale(1.2) } }
@keyframes letter  { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
@keyframes ripple  { from { transform: translate(-50%,-50%) scale(0); opacity: .6 } to { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
@keyframes badge   { from { opacity: 0; transform: translateY(-10px) } to { opacity: 1; transform: none } }
@keyframes pfloat  { 0%,100% { transform: translateY(0) rotate(0deg) } 50% { transform: translateY(-12px) rotate(.6deg) } }
@keyframes sfloat  { 0%,100% { transform: translateY(0) scale(1) } 50% { transform: translateY(-10px) scale(1.03) } }
@keyframes phalo   { 0%,100% { opacity: .5; transform: scale(.94) } 50% { opacity: .95; transform: scale(1.06) } }
@keyframes pspin   { to { transform: rotate(360deg) } }
@keyframes psheen  { 0% { transform: translateX(-170%) rotate(14deg); opacity: 0 } 22% { opacity: .45 } 60%,100% { transform: translateX(230%) rotate(14deg); opacity: 0 } }
@keyframes ptwinkle{ 0%,100% { opacity: .15; transform: scale(.7) } 50% { opacity: 1; transform: scale(1) } }
@keyframes bsheen  { 0% { transform: translateX(-130%) skewX(-20deg) } 60%,100% { transform: translateX(260%) skewX(-20deg) } }
@keyframes cue     { 0% { transform: scaleY(0); transform-origin: top } 50% { transform: scaleY(1); transform-origin: top } 51% { transform: scaleY(1); transform-origin: bottom } 100% { transform: scaleY(0); transform-origin: bottom } }
@keyframes beam    { 0%,100% { opacity: .35 } 50% { opacity: .8 } }
@keyframes tick    { 0%,100% { opacity: .35 } 50% { opacity: 1 } }

/* big outlined number, like the reference */
.ol { color: transparent; -webkit-text-stroke: 1.5px rgba(245,231,200,.85); text-shadow: none; filter: drop-shadow(0 0 14px rgba(255,210,120,.3)) }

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

const rise = (delay) => ({ animation: `rise .6s cubic-bezier(.2,.8,.2,1) ${delay}s backwards` });
const BG_ANIM = { animation: "bg-zoom 36s ease-in-out infinite alternate, bg-in 1s ease backwards" };

/* Scroll scrubbing helper.
   The stage owns a CSS variable --p (scroll progress, 0 … N-1).
   Each layer i computes its distance d = i - p and derives opacity/position from it,
   so everything is driven by the scroll itself (no re-render on every frame). */
const ABS_D = "max(var(--d), calc(var(--d) * -1))";
const scrub = (i, { travel = "60px", fade = 1.8, extra = "" } = {}) => ({
    "--i": i,
    "--d": "calc(var(--i) - var(--p, 0))",
    opacity: `calc(1 - min(1, ${ABS_D} * ${fade}))`,
    transform: `translateY(calc(var(--d) * ${travel})) ${extra}`,
    willChange: "transform, opacity",
});

const PARTICLES = Array.from({ length: 8 }, (_, i) => ({
    left: (i * 37 + 9) % 100,
    dur: 10 + (i % 6),
    delay: (i % 8) * 0.9,
}));

const SPARKLES = [
    { left: "4%", top: "22%", d: 0 },
    { left: "92%", top: "34%", d: 1.3 },
    { left: "84%", top: "74%", d: 2.6 },
];

const reducedMotionQuery =
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

const pad = (n) => String(n).padStart(2, "0");

/* ============================ Components =========================== */

const AnimatedText = memo(function AnimatedText({ text, start = 0.05 }) {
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
                                style={{ animation: `letter .5s cubic-bezier(.2,.8,.2,1) ${(start + n++ * 0.015).toFixed(3)}s backwards` }}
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

/* Hero jar: floating, glowing halo, orbit rings, pointer tilt */
function ProductShowcase({ image, alt }) {
    const ref = useRef(null);

    const onMove = useCallback((e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse" || reducedMotionQuery?.matches) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1100px) rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 11).toFixed(2)}deg) translate3d(${(px * 10).toFixed(1)}px, ${(py * 6).toFixed(1)}px, 0)`;
    }, []);
    const onLeave = useCallback(() => {
        if (ref.current) ref.current.style.transform = "";
    }, []);

    return (
        <div className="relative flex min-h-0 items-center justify-center" style={rise(0.3)}>
            <div className="amb relative aspect-square h-[30svh] max-h-full sm:h-[34svh] lg:h-[46svh]" style={{ animation: "pfloat 7s ease-in-out infinite" }}>
                <div
                    aria-hidden="true"
                    className="amb pointer-events-none absolute left-1/2 top-1/2 h-[125%] w-[125%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                        background: "radial-gradient(circle, rgba(241,214,157,.30), rgba(46,125,100,.18) 46%, transparent 70%)",
                        animation: "phalo 7s ease-in-out infinite",
                    }}
                />
                <div aria-hidden="true" className="amb pointer-events-none absolute inset-[-6%] rounded-full border border-amber-200/20" style={{ animation: "pspin 44s linear infinite" }}>
                    <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200 shadow-[0_0_12px_3px_rgba(255,210,120,.55)]" />
                </div>
                <div aria-hidden="true" className="amb pointer-events-none absolute inset-[4%] rounded-full border border-dashed border-amber-200/10" style={{ animation: "pspin 70s linear infinite reverse" }} />

                <div
                    ref={ref}
                    onPointerMove={onMove}
                    onPointerLeave={onLeave}
                    className="relative h-full w-full transition-transform duration-300 ease-out will-change-transform"
                >
                    <img
                        src={image}
                        alt={alt}
                        decoding="async"
                        fetchPriority="high"
                        draggable={false}
                        className="relative z-10 h-full w-full select-none object-contain mix-blend-screen"
                        style={{ filter: "drop-shadow(0 18px 24px rgba(0,0,0,.55))" }}
                    />
                    <span aria-hidden="true" className="amb-hide pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[26%]">
                        <span
                            className="absolute -inset-y-12 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                            style={{ animation: "psheen 7s ease-in-out 1.6s infinite" }}
                        />
                    </span>
                </div>

                {SPARKLES.map((s) => (
                    <span
                        key={s.left}
                        aria-hidden="true"
                        className="amb-hide pointer-events-none absolute text-base text-amber-200/80"
                        style={{ left: s.left, top: s.top, animation: `ptwinkle 3.4s ease-in-out ${s.d}s infinite` }}
                    >
                        ✦
                    </span>
                ))}
            </div>
        </div>
    );
}

/* Triangle guide lines around the capsule (decorative, like the reference) */
function Guides() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 100 140"
            className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[80svh] w-[57svh] -translate-x-1/2 -translate-y-1/2 text-amber-200 lg:block"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.35"
            strokeDasharray="1.2 1.6"
            opacity="0.5"
        >
            <path d="M50 2 L3 136 M50 2 L97 136 M3 136 L97 136" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

/* Scroll-driven stage: image + number + title + text swap in one place */
function Stories({ scrollerRef, onExplore }) {
    const trackRef = useRef(null);
    const stageRef = useRef(null);
    const [active, setActive] = useState(0);
    const [rip, setRip] = useState(null);
    const total = STORIES.length;

    useEffect(() => {
        const sc = scrollerRef.current;
        const track = trackRef.current;
        const stage = stageRef.current;
        if (!sc || !track || !stage) return undefined;
        let raf = 0;
        let last = -1;

        const update = () => {
            raf = 0;
            const vh = sc.clientHeight || 1;
            const top = track.getBoundingClientRect().top - sc.getBoundingClientRect().top;
            const p = Math.min(total - 1, Math.max(0, -top / vh));
            stage.style.setProperty("--p", p.toFixed(3));
            const a = Math.round(p);
            if (a !== last) {
                last = a;
                setActive(a);
            }
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update);
        };

        update();
        sc.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            sc.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            if (raf) cancelAnimationFrame(raf);
        };
    }, [scrollerRef, total]);

    const goTo = (i) => {
        const sc = scrollerRef.current;
        const track = trackRef.current;
        if (!sc || !track) return;
        const base = track.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
        sc.scrollTo({ top: base + i * sc.clientHeight, behavior: reducedMotionQuery?.matches ? "auto" : "smooth" });
    };

    const onButtonDown = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
    };
    const clearRipple = useCallback(() => setRip(null), []);

    return (
        <section ref={trackRef} aria-label="Who it is for" className="relative" style={{ height: `${total * 100}svh` }}>
            {/* soft snap points, one per story */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {STORIES.map((s, i) => (
                    <div key={s.title} className="absolute inset-x-0 snap-start" style={{ top: `${i * 100}svh`, height: "100svh" }} />
                ))}
            </div>

            <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden">
                <Guides />

                {/* light beams */}
                <div
                    aria-hidden="true"
                    className="amb pointer-events-none absolute left-1/2 top-0 h-full w-[70%] -translate-x-1/2"
                    style={{
                        background: "radial-gradient(ellipse at 50% 0%, rgba(241,214,157,.16), transparent 60%)",
                        animation: "beam 6s ease-in-out infinite",
                    }}
                />

                <div className="relative z-10 mx-auto grid h-full max-w-6xl content-center gap-3 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch lg:gap-10 lg:px-10 lg:py-20">
                    {/* LEFT: meta lines + big title */}
                    <div className="order-2 flex flex-col items-center justify-end text-center lg:order-1 lg:items-start lg:justify-between lg:text-left">
                        <div className="relative hidden h-16 w-full font-mono text-[11px] tracking-[3px] text-amber-200 lg:block">
                            {STORIES.map((s, i) => (
                                <div key={s.title} aria-hidden="true" className="absolute inset-0 space-y-2" style={scrub(i, { travel: "34px" })}>
                                    <p><span className="text-amber-300/70">FOR&nbsp;&nbsp;&nbsp;&nbsp;:</span> {s.title.toUpperCase()}</p>
                                    <p><span className="text-amber-300/70">FOCUS&nbsp;&nbsp;:</span> {s.tag.toUpperCase()}</p>
                                    <p><span className="text-amber-300/70">STAGE&nbsp;&nbsp;:</span> {pad(i + 1)} / {pad(total)}</p>
                                </div>
                            ))}
                        </div>

                        <div className="relative h-12 w-full sm:h-14 lg:h-36">
                            {STORIES.map((s, i) => (
                                <h2
                                    key={s.title}
                                    aria-hidden={i !== active}
                                    className="absolute inset-x-0 bottom-0 font-['Cinzel',serif] text-3xl font-bold leading-[1.05] text-[#f5e7c8] sm:text-4xl lg:text-4xl xl:text-5xl"
                                    style={scrub(i, { travel: "70px" })}
                                >
                                    {s.title}
                                </h2>
                            ))}
                        </div>
                    </div>

                    {/* CENTER: the capsule where the image changes in place */}
                    <div className="order-1 flex items-center justify-center lg:order-2">
                        <div className="relative aspect-[0.62] h-[34svh] sm:h-[38svh] lg:h-[56svh]">
                            <span
                                aria-hidden="true"
                                className="amb pointer-events-none absolute inset-[-14%] rounded-full"
                                style={{ background: "radial-gradient(circle, rgba(241,214,157,.26), rgba(46,125,100,.14) 50%, transparent 72%)", animation: "phalo 6s ease-in-out infinite" }}
                            />
                            <span aria-hidden="true" className="amb pointer-events-none absolute inset-[-3%] rounded-[999px] border border-dashed border-amber-200/25" style={{ animation: "phalo 5s ease-in-out infinite" }} />

                            {/* glass capsule: colour slowly shifts while scrolling */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 rounded-[999px] border border-amber-200/30"
                                style={{
                                    background: "linear-gradient(170deg, rgba(46,125,100,.5), rgba(223,183,109,.18) 55%, rgba(5,13,11,.4))",
                                    filter: "hue-rotate(calc(var(--p, 0) * 16deg))",
                                    boxShadow: "inset 0 0 40px rgba(241,214,157,.12), 0 0 40px rgba(46,125,100,.25)",
                                }}
                            />

                            <div className="absolute inset-[-8%]">
                                {STORIES.map((s, i) => (
                                    <div
                                        key={s.title}
                                        className="absolute inset-0"
                                        style={scrub(i, {
                                            travel: "32%",
                                            fade: 1.5,
                                            extra: `scale(calc(1 - min(1, ${ABS_D}) * .3)) rotate(calc(var(--d) * 12deg))`,
                                        })}
                                    >
                                        <div className="amb h-full w-full p-[7%]" style={{ animation: `sfloat ${6 + (i % 3)}s ease-in-out ${i * 0.5}s infinite` }}>
                                            <img
                                                src={s.image}
                                                alt={i === active ? s.title : ""}
                                                decoding="async"
                                                draggable={false}
                                                className="h-full w-full select-none object-contain mix-blend-screen"
                                                style={{ filter: `${s.tint ? `${s.tint} ` : ""}drop-shadow(0 16px 22px rgba(0,0,0,.5))` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: giant outlined number, text, action */}
                    <div className="order-3 flex flex-col items-center text-center lg:items-end lg:justify-between lg:text-right">
                        <div className="relative h-12 w-full sm:h-14 lg:h-44">
                            {STORIES.map((s, i) => (
                                <div key={s.title} aria-hidden="true" className="absolute inset-0 flex items-start justify-center lg:justify-end" style={scrub(i, { travel: "90px", fade: 1.6 })}>
                                    <span className="ol font-['Cinzel',serif] text-5xl font-bold leading-none sm:text-6xl lg:text-[9rem]">{pad(i + 1)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex w-full flex-col items-center gap-3 lg:items-end">
                            <div className="relative h-24 w-full max-w-xs lg:h-28">
                                {STORIES.map((s, i) => (
                                    <p
                                        key={s.title}
                                        aria-hidden={i !== active}
                                        className="absolute inset-0 text-sm leading-6 text-stone-200"
                                        style={scrub(i, { travel: "50px" })}
                                    >
                                        {s.text}
                                    </p>
                                ))}
                            </div>

                            {/* centered at the bottom of the screen */}
                            <div className="pointer-events-none absolute inset-x-5 bottom-5 flex justify-center sm:inset-x-8 lg:inset-x-10">
                            <button
                                type="button"
                                onClick={onExplore}
                                onPointerDown={onButtonDown}
                                className={`group pointer-events-auto relative flex h-12 w-full max-w-xs items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] px-6 text-xs font-bold tracking-[2px] text-[#1a1305] [text-shadow:none] shadow-[0_8px_24px_-10px_rgba(232,184,74,0.8)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-12px_rgba(255,200,90,0.9)] active:translate-y-0 active:scale-[0.98] ${FOCUS}`}
                            >
                                <span aria-hidden="true" className="amb pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/45" style={{ animation: "bsheen 3.6s ease-in-out infinite" }} />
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
                                <span className="relative transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true">→</span>
                            </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* vertical progress lines on the right edge (tap to jump) */}
                <div className="absolute right-1.5 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1 sm:right-4" role="tablist" aria-label="Choose story">
                    {STORIES.map((s, i) => (
                        <button
                            key={s.title}
                            type="button"
                            role="tab"
                            aria-selected={i === active}
                            aria-label={s.title}
                            onClick={() => goTo(i)}
                            className={`flex h-7 w-5 items-center justify-center ${FOCUS}`}
                        >
                            <span
                                className={`block w-[2px] rounded-full transition-all duration-500 ${i === active ? "h-6 bg-amber-300 shadow-[0_0_10px_2px_rgba(255,210,120,.6)]" : "h-3 bg-amber-200/30"}`}
                            />
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ============================== Page =============================== */

export default function ProductDetail() {
    const navigate = useNavigate();
    const { state } = useLocation();
    const referralCode = state?.referralCode;
    const scrollerRef = useRef(null);

    const onExplore = useCallback(() => navigate(NEXT_PAGE, { state: { referralCode } }), [navigate, referralCode]);

    return (
        <main
            ref={scrollerRef}
            className="fx relative isolate h-[100svh] w-full max-w-full snap-y snap-proximity overflow-y-auto overflow-x-hidden bg-black text-stone-200 [text-shadow:0_1px_3px_rgba(0,0,0,0.75)]"
        >
            {STYLE_TAG}

            {/* Fixed background image: slow zoom + dark overlay */}
            <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden" aria-hidden="true">
                <div className="amb h-full w-full" style={BG_ANIM}>
                    <img src={BG_IMAGE} alt="" decoding="async" draggable={false} className="h-full w-full object-cover object-center" />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(rgba(5,13,11,.66), rgba(5,13,11,.9))" }} />
                </div>
                <span className="absolute -left-24 -top-24 h-[34rem] w-[34rem] rounded-full" style={{ background: "radial-gradient(circle, rgba(223,183,109,.2), transparent 68%)" }} />
                <span className="absolute -right-24 top-1/3 h-[32rem] w-[32rem] rounded-full" style={{ background: "radial-gradient(circle, rgba(46,125,100,.28), transparent 68%)" }} />
            </div>

            <div className="amb-hide pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden md:block" aria-hidden="true">
                {PARTICLES.map(({ left, dur, delay }, i) => (
                    <span
                        key={i}
                        className="absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_10px_2px_rgba(255,210,120,0.5)]"
                        style={{ left: `${left}%`, animation: `float ${dur}s linear ${delay}s infinite both` }}
                    />
                ))}
            </div>

            {/* header stays on top while scrolling (zero height so it does not push content) */}
            <header className="pointer-events-none sticky top-0 z-40 h-0">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pt-4 sm:px-8 lg:px-10" style={{ animation: "badge .7s ease .1s backwards" }}>
                    <p className="flex items-center gap-2 text-[11px] tracking-[5px] text-amber-200">
                        <span aria-hidden="true" className="amb inline-block text-lg text-amber-300" style={{ animation: "emblem 6s ease-in-out infinite" }}>✦</span>
                        LEMORA VANAM
                    </p>
                    {referralCode && <p className="text-[11px] tracking-[2px] text-emerald-200">✓ REFERRAL {referralCode} APPLIED</p>}
                </div>
            </header>

            {/* SCREEN 1: intro */}
            <section className="relative snap-start">
                <div className="mx-auto grid h-[100svh] max-w-6xl content-center items-center gap-3 px-5 pb-10 pt-14 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:px-10">
                    <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                        <h1 className="max-w-xl font-['Cinzel',serif] text-[1.7rem] font-bold leading-tight text-[#f5e7c8] sm:text-4xl lg:text-5xl">
                            <span className="sr-only">Nutrition That Fits Every Generation.</span>
                            <span aria-hidden="true"><AnimatedText text="Nutrition That Fits Every Generation." /></span>
                        </h1>
                        <p className="mt-3 max-w-md text-xs leading-6 text-stone-200 sm:text-sm" style={rise(0.6)}>
                            One nutritional product, multiple lifestyle possibilities.
                        </p>
                        <span aria-hidden="true" className="mt-3 block h-px w-40 origin-left bg-gradient-to-r from-amber-300 to-transparent lg:mt-5" style={{ animation: "grow .8s ease .9s backwards" }} />
                        <div className="mt-3 lg:mt-5" style={rise(0.8)}>
                            <p className="text-[11px] tracking-[4px] text-amber-300">PRODUCT NAME</p>
                            <p className="mt-1 bg-gradient-to-r from-[#fff3c4] via-[#e9b95a] to-[#fff3c4] bg-clip-text font-['Cinzel',serif] text-lg font-bold text-transparent sm:text-2xl lg:text-3xl">
                                {PRODUCT_NAME}
                            </p>
                        </div>
                        <p className="mt-3 hidden max-w-md text-sm leading-7 text-stone-200 lg:block" style={rise(0.95)}>
                            A convenient nutritional powder designed to complement everyday dietary routines, whether you are busy, active or building healthy habits for the whole family.
                        </p>
                    </div>

                    <ProductShowcase image={productJar} alt="Lemora Vanam Premium wild herbal powder jar" />
                </div>

                {/* scroll cue */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-2" style={rise(1.6)}>
                    <span className="text-[10px] tracking-[5px] text-amber-200/80">SCROLL</span>
                    <span className="amb block h-8 w-px bg-amber-300" style={{ animation: "cue 2s ease-in-out infinite" }} />
                </div>
            </section>

            {/* SCREEN 2…7: scroll-driven stories, same place, one by one */}
            <Stories scrollerRef={scrollerRef} onExplore={onExplore} />
        </main>
    );
}