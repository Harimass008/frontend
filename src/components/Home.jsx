import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll } from "motion/react";
import { Baby, Briefcase, GraduationCap, Leaf, Sprout, Sun } from "lucide-react";
import logo from "../assets/Logo-mark.png";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";

const NEXT_PAGE = "/gen";
const LOAD_MS = 2600;
const EASE = [0.2, 0.8, 0.2, 1];
const SERIF = "font-['Fraunces',serif]";
const LABEL = "text-xs font-semibold uppercase tracking-[0.25em] text-[#e5bb72]";
const WRAP = "relative mx-auto max-w-5xl px-5 py-24 md:px-12";

const STAGES = [
  ["Little ones", "Roots of health.", "Gentle, wholesome nutrition that helps young minds and bodies grow strong."],
  ["Young achievers", "Fuel for big goals.", "Clean energy for studies, sports and everything that keeps you moving."],
  ["Working adults", "Balance in a busy world.", "Easy daily nutrition that fits your schedule and keeps you steady."],
  ["Golden years", "Strength that lasts.", "Caring, easy-to-digest nourishment for a healthy and graceful life."],
];

const STAGE_ICONS = [Baby, GraduationCap, Briefcase, Sun]; // same order as STAGES

const LIST = [
  "Rooted in nature, guided by tradition",
  "Pure ingredients you can trust",
  "Daily nutrition for every age",
  "Made simple for the whole family",
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,400&display=swap');
html { scroll-behavior: smooth }
@keyframes hm-drift { from { transform: translate(-8%,-4%) scale(1) } to { transform: translate(8%,6%) scale(1.25) } }
@keyframes hm-spin { to { transform: rotate(360deg) } }
@keyframes hm-foil { to { background-position: 100% 50% } }
.hm-blob { position:absolute; border-radius:999px; filter:blur(70px); animation: hm-drift 14s ease-in-out infinite alternate }
.hm-ring { animation: hm-spin 40s linear infinite }
.hm-title { background: linear-gradient(100deg,#e5bb72,#fdf0cd,#a9c98a,#fdf0cd,#e5bb72); background-size:250% 100%; -webkit-background-clip:text; background-clip:text; color:transparent; animation: hm-foil 6s ease-in-out infinite alternate }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior:auto } .hm-blob,.hm-ring,.hm-title { animation:none } }
`;

/* fade-up when the block scrolls into view */
const reveal = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.8, ease: EASE },
};

function Loader() {
  return (
    <motion.div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-[#0a1c1e]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      <motion.img
        src={logo}
        alt=""
        className="h-[min(30vh,50vw)] w-auto drop-shadow-[0_0_30px_rgba(229,187,114,.6)]"
        initial={{ scale: 0.08, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.2, ease: EASE }}
      />
      <span className="h-px w-40 bg-[#e5bb72]/20">
        <motion.span
          className="block h-full origin-left bg-[#e5bb72]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: LOAD_MS / 1000 }}
        />
      </span>
    </motion.div>
  );
}

export default function Home() {
  const { lang } = useLang();
  const t = (s) => translateText(s, lang);
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();
  const lineRef = useRef(null);
  /* timeline line grows while this block scrolls past */
  const { scrollYProgress: lineProgress } = useScroll({ target: lineRef, offset: ["start 75%", "end 60%"] });

  useEffect(() => {
    const id = setTimeout(() => setLoading(false), LOAD_MS);
    return () => clearTimeout(id);
  }, []);

  const enter = (delay) => ({
    initial: { opacity: 0, y: 24 },
    animate: loading ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  return (
    <MotionConfig reducedMotion="user">
      <style>{CSS}</style>
      <AnimatePresence>{loading && <Loader />}</AnimatePresence>

      <main className="w-full bg-[#0a1c1e] text-[#f2ecdd] [overflow-x:clip]">
        <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#e5bb72]" style={{ scaleX: scrollYProgress }} />

        <header className="absolute inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-5 md:px-12">
          <a href="#top" className={`${SERIF} text-lg font-bold text-[#e5bb72]`}>LEMORA Vanam</a>
          <nav aria-label="Page sections" className="flex gap-4 sm:gap-8">
            {["why", "journey", "vision", "join"].map((id) => (
              <a key={id} href={`#${id}`} className={`${LABEL} hover:text-[#fff6dc]`}>{t(id[0].toUpperCase() + id.slice(1))}</a>
            ))}
          </nav>
        </header>

        {/* HERO: aurora background + centred logo */}
        <section id="top" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-12 pt-20 text-center">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="hm-blob left-[5%] top-[10%] h-[50vh] w-[45vw] bg-[#1f7a5c]/45" />
            <span className="hm-blob right-0 top-[25%] h-[55vh] w-[40vw] bg-[#c58a2c]/25" style={{ animationDelay: "-5s" }} />
            <span className="hm-blob bottom-0 left-[30%] h-[40vh] w-[45vw] bg-[#7fc8a9]/20" style={{ animationDelay: "-9s" }} />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,#0a1c1e)]" />
          </div>

          <motion.div
            className="relative grid h-[min(44vh,72vw)] w-[min(44vh,72vw)] place-items-center"
            initial={{ scale: 0.6 }}
            animate={{ scale: loading ? 0.6 : 1 }}
            transition={{ duration: 1.4, ease: EASE }}
          >
            {/* big transparent wordmark behind the logo */}
            <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap bg-gradient-to-b from-[#e5bb72]/30 to-[#e5bb72]/5 bg-clip-text text-[11vw] font-bold leading-none text-transparent ${SERIF}`}>
              LEMORA VANAM
            </span>
            <svg aria-hidden="true" viewBox="0 0 120 120" className="hm-ring absolute inset-0 h-full w-full">
              <path id="hm-circle" fill="none" d="M60,60 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" />
              <text fill="#e5bb72" fontSize="6.5">
                <textPath href="#hm-circle" textLength="322">NOURISHMENT • EVERY GENERATION • LEMORA VANAM •</textPath>
              </text>
            </svg>
            <img src={logo} alt="Lemora Vanam logo" className="h-[66%] w-auto drop-shadow-[0_0_30px_rgba(229,187,114,.6)]" />
          </motion.div>

          <motion.h1 {...enter(0.3)} className={`hm-title relative mt-5 text-[clamp(2rem,min(9vw,11vh),6rem)] font-bold leading-[1.2] ${SERIF}`}>
            {t("LEMORA")} {t("VANAM")}
          </motion.h1>
          <motion.p {...enter(0.5)} className={`relative text-xl italic md:text-2xl ${SERIF}`}>
            {t("Nourishment for Every Generation")}
          </motion.p>
          <motion.a {...enter(0.8)} href="#why" className={`relative mt-8 ${LABEL}`}>{t("Scroll to explore")}</motion.a>
        </section>

        <section id="why" className={WRAP}>
          <motion.div {...reveal}>
            <p className={LABEL}>{t("About us")}</p>
            <p className={`mt-6 text-2xl font-bold leading-relaxed md:text-3xl ${SERIF}`}>
              {t("Real wellness begins with what we eat each day. Inspired by nature and age-old wisdom, we bring pure, balanced nutrition to every home, one simple meal at a time.")}
            </p>
          </motion.div>
        </section>

        <section id="journey" className={WRAP}>
          <p className={LABEL}>{t("Life stages")}</p>
          <div ref={lineRef} className="relative ml-2 mt-10">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-[#e5bb72]/15" />
            <motion.span
              aria-hidden="true"
              className="absolute inset-y-0 left-[-1px] w-[3px] origin-top bg-gradient-to-b from-[#a9c98a] to-[#e5bb72] shadow-[0_0_12px_#e5bb72]"
              style={{ scaleY: lineProgress }}
            />
            {STAGES.map(([who, head, text], i) => {
              const Icon = STAGE_ICONS[i];
              return (
              <motion.article
                key={who}
                className="relative pb-10 pl-10 md:pl-16"
                initial="hide"
                whileInView="show"
                viewport={{ once: true, amount: 0.5 }}
                transition={{ staggerChildren: 0.18 }}
              >
                <motion.span variants={{ hide: { scale: 0 }, show: { scale: 1 } }} className="absolute -left-[17px] -top-2 grid h-9 w-9 place-items-center rounded-full border border-[#e5bb72] bg-[#0a1c1e] text-[#e5bb72] shadow-[0_0_14px_rgba(229,187,114,.6)]">
                  <Icon size={18} aria-hidden="true" />
                </motion.span>
                {[
                  [who, LABEL],
                  [head, `mt-2 text-3xl font-bold md:text-5xl ${SERIF}`],
                  [text, "mt-3 max-w-xl leading-relaxed text-[#f2ecdd]/80"],
                ].map(([line, cls]) => (
                  <motion.p key={line} className={cls} variants={{ hide: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } } }}>
                    {t(line)}
                  </motion.p>
                ))}
              </motion.article>
              );
            })}
          </div>
        </section>

        <section id="vision" className={WRAP}>
          <h2 className={`mb-8 text-3xl font-bold md:text-4xl ${SERIF}`}>{t("Built for daily life")}</h2>
          {LIST.map((item) => (
            <motion.p key={item} {...reveal} className={`border-t border-[#e5bb72]/25 py-5 text-lg italic ${SERIF}`}>
              {t(item)}
            </motion.p>
          ))}
        </section>

        <section id="join" className="relative overflow-hidden px-5 pt-24 text-center md:px-12">
          {/* glow rising from the bottom + floating leaves */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="hm-blob -bottom-40 left-[15%] h-[55vh] w-[70vw] bg-[#1f7a5c]/40" />
            {[8, 22, 76, 90].map((left, i) => (
              <motion.span
                key={left}
                className="absolute bottom-24 text-[#a9c98a]"
                style={{ left: `${left}%` }}
                animate={{ y: [0, -320], rotate: [0, 180], opacity: [0, 0.8, 0] }}
                transition={{ duration: 8 + i * 2, delay: i, repeat: Infinity, ease: "linear" }}
              >
                <Leaf size={18 + i * 4} />
              </motion.span>
            ))}
          </div>

          {/* open CTA: big headline + round button with ripples */}
          <motion.div {...reveal} className="relative mx-auto flex max-w-4xl flex-col items-center">
            <h2 className={`hm-title text-4xl font-bold leading-tight md:text-7xl ${SERIF}`}>
              {t("Nourishment for Every Generation")}
            </h2>
            {/* leaf button: liquid gold fills it on hover / focus */}
            <motion.a
              href={NEXT_PAGE}
              initial="rest"
              animate="rest"
              whileHover="grow"
              whileFocus="grow"
              whileTap={{ scale: 0.96 }}
              className="relative mt-16 grid h-40 w-[min(20rem,85vw)] place-items-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#e5bb72]"
            >
              <motion.span aria-hidden="true" className="absolute -top-7 text-[#a9c98a]" variants={{ rest: { y: 14, scale: 0.6, rotate: -20 }, grow: { y: -8, scale: 1.3, rotate: 0 } }}>
                <Sprout size={34} />
              </motion.span>
              <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[100%_0_100%_0] border-2 border-[#e5bb72] bg-[#0d2a2b]">
                <motion.span
                  className="absolute -left-1/2 h-[200%] w-[200%] rounded-[42%] bg-gradient-to-b from-[#fdf0cd] to-[#d6a24d]"
                  variants={{ rest: { top: "78%" }, grow: { top: "-35%" } }}
                  transition={{ duration: 0.9, ease: EASE }}
                />
              </span>
              {/* leaf vein */}
              <motion.span aria-hidden="true" className="absolute h-px w-[115%] -rotate-[26deg] bg-[#e5bb72]/50" variants={{ rest: { scaleX: 0.3 }, grow: { scaleX: 1 } }} />
              <motion.span
                className="relative max-w-[12rem] text-sm font-bold uppercase leading-relaxed tracking-[0.18em]"
                variants={{ rest: { color: "#fdf0cd" }, grow: { color: "#102b28" } }}
              >
                {t("Begin Your Family Wellness")}
              </motion.span>
            </motion.a>
            <p className={`mt-6 italic text-[#cfe1d7] ${SERIF}`}>{t("Takes less than a minute")}</p>
          </motion.div>

          {/* footer */}
          <footer className="relative mt-20 border-t border-[#e5bb72]/25 pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className={LABEL}>© Lemora Vanam</span>
              <span className={LABEL}>Ancient • Mystery • Nature</span>
              <a href="#top" className={`${LABEL} hover:text-[#fff6dc]`}>Back to top ↑</a>
            </div>
          </footer>
        </section>
      </main>
    </MotionConfig>
  );
}