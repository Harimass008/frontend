import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Leaf, RotateCcw } from "lucide-react";
import male from "../assets/Male.png";
import female from "../assets/Female.png";
import logo from "../assets/logo.png";
import { useLang } from "../i18n/context";

const NEXT_PAGE = "/user";
const LEAVE_MS = 450;
const BG = "#0a1c1e";
const SERIF = "font-['Fraunces',Georgia,serif]";
const EASE = [0.2, 0.8, 0.2, 1];

const OPTIONS = [
  { id: "male", img: male, tint: "#a8d684", shape: "rounded-[999px_999px_2rem_2rem]" },
  { id: "female", img: female, tint: "#f7cd73", shape: "rounded-[999px_999px_2rem_2rem]" },
];

const COPY = {
  en: {
    title: "Choose Your Path",
    subtitle: "Select one to personalize your wellness journey.",
    group: "Choose male or female",
    hint: "TAP A FIGURE TO BEGIN",
    select: "SELECT",
    selected: "SELECTED",
    again: "Choose again",
    label: { male: "MALE", female: "FEMALE" },
    aria: { male: "Male", female: "Female" },
    line: { male: "Strength, rooted in nature", female: "Balance, grown from the earth" },
    cont: { male: "CONTINUE AS MALE", female: "CONTINUE AS FEMALE" },
  },
  ta: {
    title: "உங்கள் பாதையைத் தேர்ந்தெடுங்கள்",
    subtitle: "உங்கள் நல வாழ்வுப் பயணத்தைத் தனிப்பயனாக்க ஒன்றைத் தேர்ந்தெடுங்கள்.",
    group: "ஆண் அல்லது பெண்ணைத் தேர்ந்தெடுக்கவும்",
    hint: "தொடங்க ஒரு உருவத்தைத் தொடவும்",
    select: "தேர்வு செய்",
    selected: "தேர்ந்தெடுக்கப்பட்டது",
    again: "மீண்டும் தேர்ந்தெடு",
    label: { male: "ஆண்", female: "பெண்" },
    aria: { male: "ஆண்", female: "பெண்" },
    line: { male: "இயற்கையில் வேரூன்றிய வலிமை", female: "மண்ணில் வளர்ந்த சமநிலை" },
    cont: { male: "ஆணாகத் தொடரவும்", female: "பெண்ணாகத் தொடரவும்" },
  },
};

const CSS = `
@keyframes gd-fall { from { translate: 0 -10vh; rotate: 0deg } 50% { translate: 7vw 50vh } to { translate: -3vw 112vh; rotate: 540deg } }
@keyframes gd-fly { 50% { opacity: .15; translate: 20px -30px } }
.gd-leaf { position:absolute; top:0; width:18px; height:11px; border-radius:100% 0; animation: gd-fall linear infinite }
.gd-fly { position:absolute; width:5px; height:5px; border-radius:99px; background:#fde082; box-shadow:0 0 14px 4px rgba(253,224,130,.6); animation: gd-fly 5s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) { .gd-leaf { display:none } .gd-fly { animation:none } }
`;

function Forest() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[100lvh] overflow-hidden bg-linear-to-b from-[#061214] via-[#12392f] to-[#0a1c1e]">
      <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[45vh] w-full">
        <path fill="#14433a" d="M0 170 Q200 90 420 160 T820 140 T1200 130 V300 H0Z" />
        {[40, 130, 210, 330, 470, 560, 700, 790, 900, 1010, 1090, 1170].map((x, i) => (
          <path key={x} fill="#0b2c27" d={`M${x} ${110 + (i % 3) * 30} l34 110 h-68Z`} />
        ))}
        <path fill="#041713" d="M0 240 Q300 180 600 245 T1200 225 V300 H0Z" />
      </svg>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={`l${i}`} className="gd-leaf" style={{ left: `${(i * 83) % 100}%`, background: ["#8fbf6a", "#e5bb72", "#4f9a6b"][i % 3], animationDuration: `${11 + (i % 5) * 2}s`, animationDelay: `-${i * 1.7}s` }} />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <span key={`f${i}`} className="gd-fly" style={{ left: `${(i * 57) % 100}%`, top: `${30 + ((i * 29) % 60)}%`, animationDelay: `-${i * 0.6}s` }} />
      ))}
    </div>
  );
}

export default function Gender() {
  const navigate = useNavigate();
  const { lang } = useLang();
  const reduce = useReducedMotion();
  const timer = useRef(0);
  const [chosen, setChosen] = useState(null);
  const [hover, setHover] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const ta = lang === "ta";
  const t = COPY[ta ? "ta" : "en"];
  const track = (cls) => (ta ? "" : cls);
  const leaveMs = reduce ? 0 : LEAVE_MS;

  /* mouse parallax for the figures */
  const mx = useMotionValue(0);
  const x = useTransform(useSpring(mx, { stiffness: 60, damping: 18 }), [-1, 1], [14, -14]);
  const move = (e) => e.pointerType === "mouse" && !reduce && mx.set((e.clientX / window.innerWidth - 0.5) * 2);

  useEffect(() => {
    if (!document.getElementById("lv-fonts")) {
      const link = document.createElement("link");
      link.id = "lv-fonts";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,400&display=swap";
      document.head.append(link);
    }
    const root = document.documentElement;
    const prev = root.style.backgroundColor;
    root.style.backgroundColor = BG;
    return () => {
      root.style.backgroundColor = prev;
      clearTimeout(timer.current);
    };
  }, []);

  const next = () => {
    if (!chosen || leaving) return;
    setLeaving(true);
    timer.current = setTimeout(() => navigate(`${NEXT_PAGE}?gender=${chosen}`, { state: { gender: chosen } }), leaveMs);
  };

  const reset = () => {
    setChosen(null);
    setHover(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main onPointerMove={move} style={{ transitionDuration: `${leaveMs}ms` }}
        className={`relative isolate flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-4 py-6 text-center text-[#f1ead7] transition-opacity ${leaving ? "opacity-0" : "opacity-100"}`}>
        <style>{CSS}</style>
        <Forest />

        <motion.img src={logo} alt="Lemora Vanam" animate={{ scale: [1, 1.15, 1, 1], rotateY: [0, 0, 360, 360] }} transition={{ duration: 3.5, repeat: Infinity }}
          className="absolute left-4 top-4 h-14 w-14 object-contain drop-shadow-[0_0_18px_rgba(233,185,90,.6)] sm:left-8 sm:top-6 sm:h-20 sm:w-20" />

        <motion.header initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="mt-14 sm:mt-0">
          <p className={`flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.3em] text-[#b9c9a3]`}>
            <Leaf size={13} aria-hidden="true" /> LEMORA VANAM
          </p>
          <h1 className={`mt-2 text-[clamp(1.6rem,5vw,3rem)] font-bold leading-tight ${SERIF}`}>{t.title}</h1>
          <p className={`mx-auto mt-2 max-w-md text-[#b9c9a3] ${SERIF} ${ta ? "" : "italic"}`}>{t.subtitle}</p>
        </motion.header>

        {/* two forest doorways; the chosen one glides to the centre */}
        <div role="group" aria-label={t.group} className="relative mt-6 flex w-full max-w-2xl items-stretch justify-center gap-3 sm:gap-10">
          <AnimatePresence mode="popLayout" initial={false}>
            {OPTIONS.filter((o) => !chosen || o.id === chosen).map(({ id, img, tint, shape }) => {
              const active = chosen === id;
              const lit = active || hover === id;
              return (
                <motion.button key={id} layout type="button" aria-pressed={active} aria-label={t.aria[id]}
                  onClick={() => setChosen(id)}
                  onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(null)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHover(id)} onBlur={() => setHover(null)}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: hover && !chosen && !lit ? 0.55 : 1, scale: 1, y: lit ? -8 : 0 }}
                  exit={{ opacity: 0, scale: 0.6, rotate: id === "male" ? -8 : 8 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="flex w-1/2 max-w-[17rem] flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#e9b95a]"
                >
                  <span className={`relative block h-[clamp(200px,calc(100svh_-_420px),480px)] w-full overflow-hidden border-2 bg-[#0a1c1e]/60 transition-[border-color,box-shadow] duration-500 ${shape} ${lit ? "border-[#e9b95a] shadow-[0_0_45px_rgba(233,185,90,.45)]" : "border-[#e9b95a]/30"}`}>
                    <motion.span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-full origin-bottom" initial={false}
                      animate={{ scaleY: lit ? 1 : 0.3 }} transition={{ duration: 0.8, ease: EASE }}
                      style={{ background: `linear-gradient(to top, ${tint}66, transparent)` }} />
                    <motion.img src={img} alt="" draggable={false} style={{ x }} animate={{ scale: lit ? 1.06 : 1 }}
                      className="absolute inset-x-0 bottom-0 h-[92%] w-full origin-bottom object-contain object-bottom" />
                  </span>
                  <span className={`mt-4 text-2xl font-bold sm:text-3xl ${SERIF}`}>{t.label[id]}</span>
                  <span className={`mt-1 text-sm text-[#b9c9a3] sm:text-base ${SERIF} ${ta ? "" : "italic"}`}>{t.line[id]}</span>
                  <span className={`mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#e9b95a] ${track("tracking-[0.25em]")}`}>
                    {active && <Check size={13} aria-hidden="true" />}{active ? t.selected : t.select}
                  </span>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>

        <div aria-live="polite" className="mt-5 flex min-h-[96px] flex-col items-center gap-3">
          {chosen ? (
            <motion.div key={chosen} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3">
              <motion.button type="button" onClick={next} disabled={leaving} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                className={`flex h-14 items-center gap-3 rounded-[100%_0/100%_0] bg-linear-to-r from-[#e9b95a] via-[#f6dc9a] to-[#d99a2b] px-12 text-sm font-bold text-[#1a2a1c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9b95a] ${track("tracking-[0.18em]")}`}>
                {t.cont[chosen]} <ArrowRight size={18} aria-hidden="true" />
              </motion.button>
              <button type="button" onClick={reset} disabled={leaving} className="flex items-center gap-1.5 text-xs text-[#b9c9a3] underline underline-offset-4 hover:text-[#f1ead7] focus-visible:outline-2 focus-visible:outline-[#e9b95a]">
                <RotateCcw size={12} aria-hidden="true" /> {t.again}
              </button>
            </motion.div>
          ) : (
            <p className={`text-xs font-semibold text-[#b9c9a3] ${track("tracking-[0.3em]")}`}>{t.hint}</p>
          )}
        </div>
      </main>
    </MotionConfig>
  );
}