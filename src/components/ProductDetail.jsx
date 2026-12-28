import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowRight, Leaf, Sprout, Wheat, Droplets, CheckCircle2 } from "lucide-react";
import productJar from "../assets/product-jar.png";
import imageKit from "../assets/kit.png";
import imageGen from "../assets/gen.png";
import imageMale from "../assets/Female.png";
import logo from "../assets/logo.png"; // <-- un logo file path inga mathikko
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";

/* ============================ Settings ============================ */

const NEXT_PAGE = "/recommendation"; // "Continue" opens this page
const PRODUCT_NAME = "[Official Product Name]";

/* scale: image chinnadha therinja 1.2 / 1.35, perusa irundha 0.9 */
const STORIES = [
    { image: imageMale, scale: 1, title: "Active Adults", tag: "Busy lifestyles", text: "Convenient nutrition for people with busy schedules and active lifestyles." },
    { image: imageKit, scale: 1, title: "Growing Kids", tag: "Everyday support", text: "Everyday nutritional support for growing children as part of a balanced diet." },
    { image: imageGen, scale: 1, title: "Fitness Enthusiasts", tag: "Training partner", text: "A simple addition that complements your fitness routine and daily effort." },
];

/* Feature markers sit in the margin beside the jar so the photo keeps its own colour. */
const INGREDIENTS = [
    { id: "herbal", label: "Herbal Blend", note: "Rooted in traditional botanicals", x: 11, y: 27, to: [34, 12], pos: "left-0 top-[2%] text-left", Icon: Leaf },
    { id: "fibre", label: "Natural Fibre", note: "Gentle everyday support", x: 89, y: 38, to: [66, 11], pos: "right-0 top-[1%] text-right", Icon: Wheat },
    { id: "protein", label: "Plant Protein", note: "Plant-based nourishment", x: 11, y: 73, to: [34, 88], pos: "left-0 bottom-[2%] text-left", Icon: Sprout },
    { id: "balance", label: "Daily Balance", note: "One simple habit for the family", x: 89, y: 66, to: [66, 90], pos: "right-0 bottom-[2%] text-right", Icon: Droplets },
];

const hotspotPath = ({ x, y, to }) => `M${x} ${y} Q${(x + to[0]) / 2} ${y} ${to[0]} ${to[1]}`;

const BLOBS = [
    "60% 40% 55% 45% / 50% 60% 40% 50%",
    "42% 58% 46% 54% / 58% 44% 56% 42%",
    "55% 45% 38% 62% / 46% 56% 44% 54%",
];
const PARTICLES = Array.from({ length: 8 }, (_, i) => ({ left: (i * 37 + 9) % 100, dur: 14 + (i % 6) * 2, delay: -(i * 1.8), size: 7 + (i % 3) * 3 }));
const MOTES = Array.from({ length: 7 }, (_, i) => ({
    left: 10 + ((i * 29) % 80),
    top: 20 + ((i * 17) % 60),
    dur: 5 + (i % 4),
    delay: -i * 0.9,
    size: 3 + (i % 3) * 1.5,
}));

const EASE = [0.2, 0.8, 0.2, 1];
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9b95a]";
const SERIF = "font-['Fraunces',serif]";
const SANS = "font-['Hanken_Grotesk',sans-serif]";
const pad = (n) => String(n).padStart(2, "0");

/* Neutral shadow instead of a coloured glow, so the image keeps its own colours.
   If the jar PNG shows a black box, set JAR_BLEND to "mix-blend-screen". */
const IMG_SHADOW = "drop-shadow(0 16px 18px rgba(0,0,0,.45))";
const JAR_BLEND = "";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,400&family=Hanken+Grotesk:wght@400;500;600&display=swap');
.ol { color: transparent; -webkit-text-stroke: 1.5px rgba(241,234,215,.6) }
/* Short / landscape screens: keep the scroll stages and the final screen inside one viewport */
@media (max-height: 540px) and (max-width: 1023px) {
  .pd-stage-grid { padding-top: 0.5rem; padding-bottom: 0.5rem; gap: 0.25rem; }
  .pd-frame { height: 31svh; }
  .pd-title-slot { height: 2.5rem; }
  .pd-num-slot { height: 2.5rem; }
  .pd-stage-num { font-size: 2.25rem; line-height: 1; }
  .pd-text-slot { height: 4.25rem; }
}
@media (max-height: 600px) and (max-width: 1023px) {
  .pd-intro-grid { padding-top: 4rem; padding-bottom: 9.5rem; gap: 0.5rem; }
  .pd-jar { height: 26svh; }
  .pd-pinned { bottom: 5.5rem; }
  .pd-explore { bottom: 0.75rem; }
}
@media (max-height: 540px) and (min-width: 640px) and (max-width: 1023px) {
  .pd-intro-grid { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 2rem; align-items: center; padding-top: 5rem; }
  .pd-intro-copy { align-items: flex-start; text-align: left; }
  .pd-intro-copy h1 { font-size: 1.75rem; line-height: 1.15; }
}
@media (max-height: 420px) and (max-width: 1023px) {
  .pd-logo { width: 2.5rem; height: 2.5rem; }
  .pd-intro-grid { padding-top: 3.5rem; }
  .pd-intro-copy h1 { font-size: 1.5rem; line-height: 1.15; }
  .pd-jar { height: 20svh; }
  .pd-pinned { bottom: 4.75rem; }
  .pd-explore { bottom: 0.5rem; }
}
`;
const STYLE_TAG = <style>{css}</style>;

/* ============================ Components =========================== */

/* soft cream dust floating around the image, no theme colour */
function Motes({ reduce }) {
    if (reduce) return null;
    return (
        <span aria-hidden="true" className="pointer-events-none absolute inset-[-10%] z-0">
            {MOTES.map(({ left, top, dur, delay, size }, i) => (
                <motion.span
                    key={i}
                    className="absolute rounded-full bg-[#f1ead7]/60"
                    style={{ left: `${left}%`, top: `${top}%`, width: size, height: size }}
                    animate={{ y: [0, -26, 0], opacity: [0, 0.7, 0] }}
                    transition={{ duration: dur, delay, repeat: Infinity, ease: "easeInOut" }}
                />
            ))}
        </span>
    );
}

/* dark contact shadow under the image, shrinks while the image floats up */
function GroundShadow({ reduce }) {
    return (
        <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[6%] left-[15%] z-0 h-[7%] w-[70%] rounded-[50%] bg-black/45 blur-md"
            animate={reduce ? undefined : { scaleX: [1, 0.85, 1], opacity: [0.9, 0.55, 0.9] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        />
    );
}

/* drifting organic blobs + falling leaves, replaces the old background image */
function Backdrop({ reduce }) {
    return (
        <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#0f1d16]" aria-hidden="true">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_10%,#24402c_0%,transparent_55%),radial-gradient(ellipse_at_90%_85%,#3a3217_0%,transparent_50%)]" />
            {[
                { c: "radial-gradient(closest-side, rgba(92,128,84,.55), transparent)", cls: "-left-28 -top-24 h-[34rem] w-[34rem]", i: 0, d: 28 },
                { c: "radial-gradient(closest-side, rgba(233,185,90,.3), transparent)", cls: "-right-28 top-1/3 h-[32rem] w-[32rem]", i: 1, d: 34 },
            ].map(({ c, cls, i, d }) => (
                <motion.span
                    key={i}
                    className={`absolute ${cls}`}
                    style={{ background: c, borderRadius: BLOBS[i] }}
                    animate={reduce ? undefined : { borderRadius: [BLOBS[i], BLOBS[i + 1], BLOBS[i]], rotate: [0, 30, 0] }}
                    transition={{ duration: d, repeat: Infinity, ease: "easeInOut" }}
                />
            ))}
            {!reduce &&
                PARTICLES.map(({ left, dur, delay, size }, i) => (
                    <motion.span
                        key={i}
                        className="absolute -bottom-4 hidden bg-[#cfe0a8]/60 shadow-[0_0_8px_2px_rgba(233,185,90,.35)] md:block"
                        style={{ left: `${left}%`, width: size, height: size * 1.6, borderRadius: "80% 0 80% 0" }}
                        animate={{ y: ["0vh", "-110vh"], x: [0, i % 2 ? 40 : -40, 0], rotate: [0, 180, 360], opacity: [0, 0.8, 0] }}
                        transition={{ duration: dur, delay, repeat: Infinity, ease: "linear" }}
                    />
                ))}
        </div>
    );
}

/* Brand logo: flips in on load, then flips again every few seconds */
function BrandLogo({ reduce }) {
    return (
        <motion.div
            className="pd-logo relative h-12 w-12 shrink-0 sm:h-16 sm:w-16 lg:h-20 lg:w-20"
            style={{ perspective: 800 }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: -180, scale: 0.6 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, rotateY: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: EASE }}
        >
            <motion.img
                src={logo}
                alt="Lemora Vanam logo"
                draggable={false}
                decoding="async"
                className="h-full w-full select-none object-contain"
                style={{ filter: IMG_SHADOW, transformStyle: "preserve-3d" }}
                animate={reduce ? undefined : { rotateY: [0, 360] }}
                transition={{ duration: 1.2, delay: 3, ease: "easeInOut", repeat: Infinity, repeatDelay: 6 }}
                whileHover={reduce ? undefined : { scale: 1.1 }}
            />
        </motion.div>
    );
}

const AnimatedText = memo(function AnimatedText({ text, start = 0.05 }) {
    const { lang } = useLang();
    const display = translateText(text, lang);
    let n = 0;
    const words = String(display).split(" ");
    return (
        <>
            <span className="sr-only">{display}</span>
            <span aria-hidden="true">
                {words.map((word, wi) => (
                    <React.Fragment key={wi}>
                        <span className="inline-block whitespace-nowrap">
                            {splitGraphemes(word).map((ch, ci) => (
                                <motion.span
                                    key={ci}
                                    className="inline-block"
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, ease: EASE, delay: start + n++ * 0.015 }}
                                >
                                    {ch}
                                </motion.span>
                            ))}
                        </span>
                        {wi < words.length - 1 ? " " : null}
                    </React.Fragment>
                ))}
            </span>
        </>
    );
});

function IngredientHotspots() {
    const [active, setActive] = useState(null);
    const current = INGREDIENTS.find((item) => item.id === active);

    return (
        <div className="absolute inset-0 z-30 hidden sm:block">
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full text-[#e9b95a]" fill="none">
                {current && (
                    <motion.path
                        key={current.id}
                        d={hotspotPath(current)}
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeOpacity=".8"
                        strokeDasharray="2 2"
                        vectorEffect="non-scaling-stroke"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                    />
                )}
            </svg>

            {INGREDIENTS.map((item) => {
                const open = active === item.id;
                return (
                    <motion.button
                        key={item.id}
                        type="button"
                        aria-label={`${item.label}: ${item.note}`}
                        aria-expanded={open}
                        onClick={() => setActive(open ? null : item.id)}
                        onPointerDown={(e) => e.preventDefault()}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.92 }}
                        className={`absolute z-30 grid h-9 w-9 place-items-center rounded-full border transition-colors duration-300 ${FOCUS} ${open ? "border-[#e9b95a] bg-[#e9b95a] text-[#1a2a1c] shadow-[0_0_16px_rgba(233,185,90,.6)]" : "border-[#e9b95a]/60 bg-[#0f1d16]/70 text-[#e9b95a] backdrop-blur"
                            }`}
                        style={{ left: `${item.x}%`, top: `${item.y}%`, x: "-50%", y: "-50%" }}
                    >
                        <item.Icon size={15} aria-hidden="true" />
                    </motion.button>
                );
            })}

            <AnimatePresence>
                {current && (
                    <motion.div
                        key={current.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className={`pointer-events-none absolute w-[42%] ${current.pos}`}
                    >
                        <p className={`${SANS} text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f1ead7]`}>{current.label}</p>
                        <p className={`${SANS} mt-1 text-xs leading-4 text-[#b9c9a3]`}>{current.note}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/* Hero jar: original image colours, neutral ground shadow and soft dust */
function ProductShowcase({ image, alt, reduce }) {
    const ref = useRef(null);

    const onMove = useCallback(
        (e) => {
            const el = ref.current;
            if (!el || e.pointerType !== "mouse" || reduce) return;
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            el.style.transform = `perspective(1100px) rotateX(${(-py * 9).toFixed(2)}deg) rotateY(${(px * 11).toFixed(2)}deg) translate3d(${(px * 10).toFixed(1)}px, ${(py * 6).toFixed(1)}px, 0)`;
        },
        [reduce]
    );
    const onLeave = useCallback(() => {
        if (ref.current) ref.current.style.transform = "";
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
            className="relative flex min-h-0 items-center justify-center"
        >
            <div className="pd-jar relative aspect-square h-[30svh] max-h-full sm:h-[34svh] lg:h-[46svh]">
                <Motes reduce={reduce} />
                <GroundShadow reduce={reduce} />

                {/* fixed circle: floating wrapper-ku veliya irukku, so move aagathu */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[-12%] rounded-full border border-dashed border-[#f1ead7]/15"
                />

                <motion.div
                    className="absolute inset-0"
                    animate={reduce ? undefined : { y: [0, -12, 0] }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                >
                    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className="relative h-full w-full transition-transform duration-300 ease-out will-change-transform">
                        <img
                            src={image}
                            alt={alt}
                            decoding="async"
                            fetchPriority="high"
                            draggable={false}
                            className={`relative z-10 h-full w-full select-none object-contain ${JAR_BLEND}`}
                            style={{ filter: IMG_SHADOW }}
                        />
                    </div>

                    <IngredientHotspots />
                </motion.div>
            </div>
        </motion.div>
    );
}

/* Final call-to-action, pinned to the bottom of the last screen */
function ExploreButton({ onExplore, reduce }) {
    const [rip, setRip] = useState(null);
    const onDown = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
    };
    const clear = useCallback(() => setRip(null), []);
    return (
        <div className="pd-explore pointer-events-none absolute inset-x-5 bottom-6 flex justify-center sm:inset-x-8 lg:inset-x-10">
            <motion.button
                type="button"
                onClick={onExplore}
                onPointerDown={onDown}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.2, ease: EASE }}
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className={`${SANS} group pointer-events-auto relative flex min-h-12 w-full max-w-xs items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-[#e9b95a] via-[#f6dc9a] to-[#d99a2b] px-6 py-3 text-center text-xs font-bold tracking-[0.14em] text-[#1a2a1c] shadow-[0_0_28px_rgba(233,185,90,.45)] ${FOCUS}`}
            >
                <motion.span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/20"
                    animate={reduce ? undefined : { x: ["-130%", "260%"], skewX: -20 }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.2 }}
                />
                {rip && (
                    <motion.span
                        key={rip.k}
                        aria-hidden="true"
                        onAnimationComplete={clear}
                        initial={{ scale: 0, opacity: 0.5 }}
                        animate={{ scale: 1, opacity: 0 }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                        className="pointer-events-none absolute -ml-36 -mt-36 h-72 w-72 rounded-full bg-white/40"
                        style={{ left: rip.x, top: rip.y }}
                    />
                )}
                <span className="relative leading-tight">EXPLORE YOUR WELLNESS NEEDS</span>
                <ArrowRight size={16} aria-hidden="true" className="relative shrink-0 transition-transform duration-300 group-hover:translate-x-1.5" />
            </motion.button>
        </div>
    );
}

/* Scroll-driven stage: image + number + title + text swap in one place */
function Stories({ scrollerRef, reduce }) {
    const trackRef = useRef(null);
    const stageRef = useRef(null);
    const [active, setActive] = useState(0);
    const total = STORIES.length;

    /* preload, so image swap pannumbodhu blank varaadhu */
    useEffect(() => {
        STORIES.forEach(({ image }) => {
            const img = new Image();
            img.src = image;
        });
    }, []);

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
        sc.scrollTo({ top: base + i * sc.clientHeight, behavior: reduce ? "auto" : "smooth" });
    };

    const story = STORIES[active];
    const swap = { initial: { opacity: 0, y: 16, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -12, transition: { duration: 0.2 } }, transition: { duration: 0.4, ease: EASE } };

    return (
        <section ref={trackRef} aria-label="Who it is for" className="relative" style={{ height: `${total * 100}svh` }}>
            {/* soft snap points, one per story */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {STORIES.map((s, i) => (
                    <div key={s.title} className="absolute inset-x-0 snap-start" style={{ top: `${i * 100}svh`, height: "100svh" }} />
                ))}
            </div>

            <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden">
                <div className="pd-stage-grid relative z-10 mx-auto grid h-full max-w-6xl content-center gap-3 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch lg:gap-10 lg:px-10 lg:py-20">
                    {/* LEFT: meta + big title */}
                    <div className="order-2 flex flex-col items-center justify-end text-center lg:order-1 lg:items-start lg:justify-between lg:text-left">
                        <div className={`${SANS} relative hidden h-20 w-full text-sm text-[#b9c9a3] lg:block`}>
                            <AnimatePresence initial={false}>
                                <motion.div key={active} {...swap} className="absolute inset-0 space-y-1.5">
                                    <p><span className="text-[#e9b95a]">For</span>&nbsp;&nbsp;&nbsp;{story.title}</p>
                                    <p><span className="text-[#e9b95a]">Focus</span>&nbsp;&nbsp;{story.tag}</p>
                                    <p><span className="text-[#e9b95a]">Stage</span>&nbsp;&nbsp;{pad(active + 1)} / {pad(total)}</p>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        <div className="pd-title-slot relative h-12 w-full sm:h-14 lg:h-36">
                            <AnimatePresence initial={false}>
                                <motion.h2
                                    key={active}
                                    {...swap}
                                    className={`${SERIF} absolute inset-x-0 bottom-0 text-2xl font-bold leading-[1.05] text-[#f1ead7] sm:text-4xl lg:text-5xl xl:text-6xl`}
                                >
                                    {story.title}
                                </motion.h2>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* CENTER: same frame, same baseline for all images */}
                    <div className="order-1 flex items-center justify-center lg:order-2">
                        <div className="pd-frame relative aspect-[4/5] h-[34svh] sm:h-[38svh] lg:h-[56svh]">
                            <Motes reduce={reduce} />

                            {/* fixed dashed ring. Gap koottanum na w-[115%] value-a perusaakku */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#e9b95a]/40"
                            />

                            <motion.div
                                className="absolute inset-0"
                                animate={reduce ? undefined : { y: [0, -10, 0] }}
                                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <AnimatePresence initial={false} mode="wait">
                                    <motion.div key={active} {...swap} className="absolute inset-0">
                                        <img
                                            src={story.image}
                                            alt={story.title}
                                            draggable={false}
                                            className="h-full w-full select-none object-contain object-bottom"
                                            style={{ transform: `scale(${story.scale})`, transformOrigin: "bottom" }}
                                        />
                                    </motion.div>
                                </AnimatePresence>
                            </motion.div>
                        </div>
                    </div>

                    {/* RIGHT: giant outlined number, text, action */}
                    <div className="order-3 flex flex-col items-center text-center lg:items-end lg:justify-between lg:text-right">
                        <div className="pd-num-slot relative h-12 w-full sm:h-14 lg:h-44">
                            <AnimatePresence initial={false}>
                                <motion.div key={active} {...swap} className="absolute inset-0 flex items-start justify-center lg:justify-end">
                                    <span className={`pd-stage-num ol ${SERIF} text-5xl font-bold leading-none sm:text-6xl lg:text-[9rem]`}>{pad(active + 1)}</span>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        <div className="flex w-full flex-col items-center gap-3 lg:items-end">
                            <div className="pd-text-slot relative h-28 w-full max-w-xs">
                                <AnimatePresence initial={false}>
                                    <motion.p key={active} {...swap} className={`${SANS} absolute inset-0 text-[0.9375rem] leading-relaxed text-[#d6dcc4]`}>
                                        {story.text}
                                    </motion.p>
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>
                </div>

                {/* side spine with leaf nodes (tap to jump) */}
                <div className="absolute right-1.5 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1 sm:right-4" role="tablist" aria-label="Choose story">
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-3 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#e9b95a]/40 to-transparent" />
                    {STORIES.map((s, i) => (
                        <button
                            key={s.title}
                            type="button"
                            role="tab"
                            aria-selected={i === active}
                            aria-label={s.title}
                            onClick={() => goTo(i)}
                            className={`relative flex h-8 w-6 items-center justify-center ${FOCUS}`}
                        >
                            {i === active ? (
                                <motion.span
                                    layoutId="story-active-rail"
                                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                    className="block h-3 w-3 bg-[#e9b95a] shadow-[0_0_14px_3px_rgba(233,185,90,.6)]"
                                    style={{ borderRadius: "80% 0 80% 0" }}
                                />
                            ) : (
                                <span className="block h-2 w-2 bg-[#e9b95a]/40 transition-colors duration-300 hover:bg-[#e9b95a]" style={{ borderRadius: "80% 0 80% 0" }} />
                            )}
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
    const reduce = useReducedMotion();
    const referralCode = state?.referralCode;
    const scrollerRef = useRef(null);
    const introRef = useRef(null);
    const introInView = useInView(introRef, { amount: 0.3, once: true });

    const { scrollYProgress } = useScroll({ container: scrollerRef });
    const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

    const onExplore = useCallback(() => navigate(NEXT_PAGE, { state: { referralCode } }), [navigate, referralCode]);

    return (
        <main
            ref={scrollerRef}
            className="relative isolate h-[100svh] w-full max-w-full snap-y snap-proximity overflow-y-auto overflow-x-hidden bg-[#0f1d16] text-[#f1ead7]"
        >
            {STYLE_TAG}
            <Backdrop reduce={reduce} />

            {/* scroll progress, a thin growing vine */}
            <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#e9b95a] to-[#f6dc9a] shadow-[0_0_10px_rgba(233,185,90,.7)]" style={{ scaleX: progress }} />

            {/* header stays on top while scrolling (zero height so it does not push content) */}
            <header className="pointer-events-none sticky top-0 z-40 h-0">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.1 }}
                    className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-3 px-5 pt-3 sm:px-8 sm:pt-4 lg:px-10"
                >
                    <div className="flex items-center gap-3">
                        <BrandLogo reduce={reduce} />
                        <p className={`${SANS} hidden text-[12px] font-semibold tracking-[0.3em] text-[#f1ead7] sm:block`}>LEMORA VANAM</p>
                    </div>
                    {referralCode && (
                        <p className={`${SANS} flex min-w-0 max-w-full flex-wrap items-center gap-1 rounded-2xl bg-[#e9b95a]/15 px-2.5 py-1 text-[10px] font-medium tracking-[0.04em] text-[#f6dc9a] ring-1 ring-[#e9b95a]/40 sm:gap-1.5 sm:rounded-full sm:px-3 sm:text-[12px] sm:tracking-[0.08em]`}>
                            <CheckCircle2 size={14} aria-hidden="true" className="shrink-0" /> <span className="min-w-0">REFERRAL {referralCode} APPLIED</span>
                        </p>
                    )}
                </motion.div>
            </header>

            {/* scroll-driven stories, first thing on the page */}
            <Stories scrollerRef={scrollerRef} reduce={reduce} />

            {/* LAST SCREEN: product intro (mounts when scrolled into view so its entrance animation plays) */}
            <section ref={introRef} className="relative h-[100svh] snap-start">
                {introInView && (
                    <>
                        <div className="pd-intro-grid mx-auto grid h-[100svh] max-w-6xl content-start items-center gap-3 px-5 pb-44 pt-20 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:grid-rows-[minmax(0,1fr)] lg:gap-10 lg:px-10 lg:pt-24">
                            <div className="pd-intro-copy flex min-w-0 flex-col items-center self-start text-center lg:items-start lg:text-left">
                                <h1 className={`${SERIF} max-w-xl break-words text-[1.7rem] font-bold leading-tight text-[#f1ead7] sm:text-4xl lg:text-5xl`}>
                                    <AnimatedText text="Nutrition That Fits Every Generation." />
                                </h1>

                                <motion.p
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.6, ease: EASE }}
                                    className={`${SANS} mt-3 max-w-md text-sm leading-6 text-[#d6dcc4] sm:text-base`}
                                >
                                    One nutritional product, multiple lifestyle possibilities.
                                </motion.p>

                                <motion.p
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.75, ease: EASE }}
                                    className={`${SANS} mt-3 hidden max-w-md text-[15px] leading-7 text-[#d6dcc4] lg:block`}
                                >
                                    A convenient nutritional powder designed to complement everyday dietary routines, whether you are busy, active or building healthy habits for the whole family.
                                </motion.p>

                            </div>

                            <ProductShowcase image={productJar} alt="Lemora Vanam Premium wild herbal powder jar" reduce={reduce} />
                        </div>

                        {/* product name pinned to the bottom of the screen */}
                        <div className="pd-pinned pointer-events-none absolute inset-x-0 bottom-28 lg:bottom-24">
                            <div className="mx-auto flex max-w-6xl flex-col items-center px-5 text-center sm:px-8 lg:items-start lg:px-10 lg:text-left">
                                <motion.span
                                    aria-hidden="true"
                                    initial={{ scaleX: 0, opacity: 0 }}
                                    animate={{ scaleX: 1, opacity: 1 }}
                                    transition={{ duration: 0.8, delay: 0.9 }}
                                    className="mb-3 block h-px w-40 origin-left bg-gradient-to-r from-[#e9b95a] to-transparent"
                                />
                                <motion.div
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 1, ease: EASE }}
                                >
                                    <p className={`${SANS} text-[12px] font-semibold tracking-[0.25em] text-[#e9b95a]`}>PRODUCT NAME</p>
                                    <p className={`${SERIF} mt-1 text-lg font-bold text-[#f6dc9a] sm:text-2xl lg:text-3xl`}>{PRODUCT_NAME}</p>
                                </motion.div>
                            </div>
                        </div>

                        <ExploreButton onExplore={onExplore} reduce={reduce} />
                    </>
                )}
            </section>
        </main>
    );
}