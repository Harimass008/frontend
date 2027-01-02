import React, { forwardRef, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import { Check, Leaf, RotateCcw } from "lucide-react";
import male from "../assets/Male.png";
import female from "../assets/Female.png";
import AnimatedButton from "./ui/AnimatedButton";
import { useLang } from "../i18n/context";
import { saveJourneyGender } from "../data/journey";

const NEXT_PAGE = "/user";
const LEAVE_MS = 450;
const BG = "#0a1c1e";
const SERIF = "font-['Fraunces',Georgia,serif]";
const EASE = [0.2, 0.8, 0.2, 1];

const CARD_EASE = "ease-[cubic-bezier(0.2,0.8,0.2,1)]";

/**
 * One arch-framed choice. A toggle button: state is exposed with aria-pressed,
 * and the card never unmounts when the other one is chosen.
 */
const IllustratedChoiceCard = forwardRef(function IllustratedChoiceCard(
  { img, tint, label, ariaLabel, line, status, selected, quiet, disabled, tracked, onSelect },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onSelect}
      className={`group flex min-w-0 flex-col items-center rounded-[999px_999px_1rem_1rem] text-center transition-transform duration-300 ${CARD_EASE} focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#f1ead7] enabled:cursor-pointer disabled:cursor-wait motion-reduce:transition-none ${
        selected ? "-translate-y-1.5 motion-reduce:translate-y-0" : "enabled:hover:-translate-y-1 motion-reduce:enabled:hover:translate-y-0"
      }`}
    >
      <span
        className={`relative block h-[clamp(170px,calc(100svh_-_460px),290px)] sm:h-[clamp(170px,calc(100svh_-_460px),380px)] w-full overflow-hidden rounded-[999px_999px_1.5rem_1.5rem] bg-[#0d2a27] transition-[border-color,box-shadow] duration-300 group-disabled:border-dashed motion-reduce:transition-none ${
          selected
            ? "border-[3px] border-[#e9b95a] shadow-[0_0_34px_rgba(233,185,90,0.4)]"
            : "border-2 border-[#e9b95a]/45 group-enabled:group-hover:border-[#e9b95a]"
        }`}
      >
        {/* selection reveal */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 origin-bottom transition-transform duration-500 ${CARD_EASE} motion-reduce:transition-none ${selected ? "scale-y-100" : "scale-y-[0.28]"}`}
          style={{ background: `linear-gradient(to top, ${tint}66, transparent)` }}
        />
        <img
          src={img}
          alt=""
          draggable={false}
          decoding="async"
          className={`absolute inset-x-0 bottom-0 h-[calc(100%-52px)] w-full object-contain object-bottom px-2 transition-opacity duration-300 motion-reduce:transition-none ${quiet ? "opacity-60" : ""}`}
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-[7px] rounded-[999px_999px_1.1rem_1.1rem] border border-[#e9b95a]/30" />
        <span
          aria-hidden="true"
          className={`absolute left-1/2 top-3.5 flex size-8 -translate-x-1/2 items-center justify-center rounded-full bg-[#e9b95a] text-[#0a1c1e] transition-[opacity,scale] duration-300 motion-reduce:transition-none ${selected ? "scale-100 opacity-100" : "scale-[0.6] opacity-0"}`}
        >
          <Check size={18} strokeWidth={3.5} />
        </span>
      </span>
      <span className={`mt-3 text-xl font-bold sm:text-3xl ${SERIF}`}>{label}</span>
      <span className={`mt-0.5 text-xs leading-normal text-[#b9c9a3] sm:text-base ${SERIF} ${tracked ? "italic" : ""}`}>{line}</span>
      <span className={`mt-1.5 max-w-full text-xs font-bold text-[#e9b95a] [overflow-wrap:anywhere] ${tracked ? "tracking-[0.2em]" : ""}`}>{status}</span>
    </button>
  );
});

const OPTIONS = [
  { id: "male", img: male, tint: "#a8d684" },
  { id: "female", img: female, tint: "#f7cd73" },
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
  const cards = useRef({});
  const [leaving, setLeaving] = useState(false);
  const ta = lang === "ta";
  const t = COPY[ta ? "ta" : "en"];
  const track = (cls) => (ta ? "" : cls);
  const leaveMs = reduce ? 0 : LEAVE_MS;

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
    saveJourneyGender(chosen);
    setLeaving(true);
    timer.current = setTimeout(() => navigate(`${NEXT_PAGE}?gender=${chosen}`, { state: { gender: chosen } }), leaveMs);
  };

  /* "Choose again" removes itself, so hand focus back to the card that was chosen */
  const reset = () => {
    cards.current[chosen]?.focus();
    setChosen(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main style={{ transitionDuration: `${leaveMs}ms` }}
        className={`relative isolate flex min-h-[100dvh] w-full min-w-0 max-w-full flex-col items-center justify-center overflow-x-clip px-4 pb-6 pt-8 sm:pt-20 text-center text-[#f1ead7] transition-opacity ${leaving ? "opacity-0" : "opacity-100"}`}>
        <style>{CSS}</style>
        <Forest />

        <motion.header initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="mt-14 max-w-full sm:mt-8">
          <p className={`flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.3em] text-[#b9c9a3]`}>
            <Leaf size={13} aria-hidden="true" /> LEMORA VANAM
          </p>
          <h1 className={`mt-2 text-[clamp(1.25rem,5vw,3rem)] font-bold leading-tight sm:text-[clamp(1.6rem,5vw,3rem)] ${SERIF}`}>{t.title}</h1>
          <p className={`mx-auto mt-2 max-w-md text-sm text-[#b9c9a3] sm:text-base ${SERIF} ${ta ? "" : "italic"}`}>{t.subtitle}</p>
        </motion.header>

        {/* two forest doorways; both stay in place so the choice can be switched directly */}
        <div role="group" aria-label={t.group} className="mt-6 grid w-full max-w-[40rem] [@media(max-height:500px)]:max-w-[30rem] grid-cols-2 items-start gap-3 sm:gap-12">
          {OPTIONS.map(({ id, img, tint }) => (
            <IllustratedChoiceCard
              key={id}
              ref={(node) => { cards.current[id] = node; }}
              img={img}
              tint={tint}
              label={t.label[id]}
              ariaLabel={t.aria[id]}
              line={t.line[id]}
              status={chosen === id ? t.selected : t.select}
              selected={chosen === id}
              quiet={Boolean(chosen) && chosen !== id}
              disabled={leaving}
              tracked={!ta}
              onSelect={() => setChosen(id)}
            />
          ))}
        </div>

        <div aria-live="polite" className="mt-4 flex min-h-[108px] w-full flex-col items-center gap-2">
          {chosen ? (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex w-full flex-col items-center gap-3">
              <AnimatedButton type="button" onClick={next} disabled={leaving} withArrow
                className={`min-h-12 w-full max-w-[18rem] self-center flex-wrap gap-2 px-3 py-2 text-center text-xs leading-snug text-[#1a2a1c] sm:min-h-14 sm:w-fit sm:max-w-full sm:px-12 sm:py-3 sm:text-sm ${ta ? "normal-case tracking-normal" : track("tracking-[0.18em]")}`}>
                {t.cont[chosen]}
              </AnimatedButton>
              <button type="button" onClick={reset} disabled={leaving} className="flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-center text-sm text-[#b9c9a3] underline underline-offset-4 hover:text-[#f1ead7] focus-visible:outline-2 focus-visible:outline-[#e9b95a]">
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
