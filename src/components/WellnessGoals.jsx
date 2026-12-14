import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import dashboard from "../assets/dashboard.png";
import { useLang } from "../i18n/context";
import { splitGraphemes, translateText } from "../i18n/translator";

/* ============================ Settings ============================ */

const BG_IMAGE = dashboard;          // background image (swap for another one if you like)
const BACK_PAGE = "/product-detail"; // "Back" opens this page
const NEXT_PAGE = "/recommendation"; // "Continue" opens this page (step 07, use your real route)

/* type: "single" = one answer, "multi" = many answers */
const QUESTIONS = [
  {
    id: "audience",
    q: "Who is this product intended for?",
    type: "single",
    options: ["Myself", "My Child", "My Parents", "My Family"],
  },
  {
    id: "age",
    q: "What is your age group?",
    type: "single",
    options: ["Below 12 years", "13–18 years", "19–30 years", "31–45 years", "46–60 years", "Above 60 years"],
  },
  {
    id: "interest",
    q: "What is your primary wellness interest?",
    type: "single",
    options: [
      "Everyday Nutrition",
      "Energy & Active Lifestyle",
      "Fitness & Exercise",
      "Children's Nutrition",
      "Women's Wellness",
      "Senior Nutrition",
      "Family Wellness",
    ],
  },
  {
    id: "lifestyle",
    q: "What best describes your lifestyle?",
    type: "single",
    options: ["Mostly sedentary", "Moderately active", "Highly active", "Regular gym / fitness routine"],
  },
  {
    id: "allergy",
    q: "Do you have any dietary restrictions or known allergies?",
    type: "yesno", // Yes / No + text box when Yes
    options: ["Yes", "No"],
  },
  {
    id: "concerns",
    q: "Are there any specific nutritional concerns you would like us to know about?",
    type: "multi",
    options: [
      "General nutritional support",
      "Weight management goals",
      "Fitness nutrition",
      "Women's nutritional needs",
      "Other",
    ],
  },
];

const BG_ZOOM_MAX = 1.15;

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
@keyframes pop     { 0% { opacity: 0; transform: scale(.85) } 60% { transform: scale(1.06) } 100% { opacity: 1; transform: scale(1) } }
@keyframes letter  { from { opacity: 0; transform: translateY(20px) rotateX(70deg); filter: blur(4px) } to { opacity: 1; transform: none; filter: blur(0) } }
@keyframes glowpulse { 0%,100% { box-shadow: 0 0 0 rgba(223,183,109,0) } 50% { box-shadow: 0 0 24px rgba(223,183,109,.45) } }
@keyframes ripple  { from { transform: translate(-50%,-50%) scale(0); opacity: .6 } to { transform: translate(-50%,-50%) scale(1); opacity: 0 } }
@keyframes spin    { to { transform: rotate(360deg) } }
@keyframes shake   { 0%,100% { transform: translateX(0) } 20%,60% { transform: translateX(-6px) } 40%,80% { transform: translateX(6px) } }
@keyframes draw    { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
@keyframes slidedown { from { opacity: 0; transform: translateY(-8px); max-height: 0 } to { opacity: 1; transform: none; max-height: 120px } }

@keyframes drift1 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(22vw,14vh) scale(1.25) } 100% { transform: translate(6vw,30vh) scale(.9) } }
@keyframes drift2 { 0% { transform: translate(0,0) scale(1) }   50% { transform: translate(-24vw,-12vh) scale(1.2) } 100% { transform: translate(-8vw,-28vh) scale(.9) } }
@keyframes drift3 { 0% { transform: translate(0,0) scale(.9) }  50% { transform: translate(16vw,-20vh) scale(1.3) } 100% { transform: translate(-14vw,-6vh) scale(1) } }

/* scroll reveal */
.reveal { opacity: 0; transform: translateY(36px) scale(.97); transition: opacity .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1); transition-delay: var(--d, 0s); }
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
const BG_ANIM = { animation: `bg-zoom 12s ease-in-out infinite alternate, bg-in 1.2s ease backwards` };

/* ============================ Static data ========================== */

const ORBS = [
  { left: "-8%", top: "-10%", size: 620, color: "rgba(223,183,109,.2)", anim: "drift1", dur: 22 },
  { left: "55%", top: "5%", size: 560, color: "rgba(46,125,100,.32)", anim: "drift2", dur: 26 },
  { left: "20%", top: "55%", size: 600, color: "rgba(46,125,100,.28)", anim: "drift3", dur: 30, extra: true },
];

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37) % 100,
  dur: 9 + (i % 7),
  delay: (i % 10) * 0.7,
  extra: i >= 9,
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
      { threshold: 0.12 }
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
        bg.style.transform = `translate3d(0, ${(window.scrollY * 0.12).toFixed(1)}px, 0) scale(1.1)`;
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
                style={{ animation: `letter .45s cubic-bezier(.2,.8,.2,1) ${(start + n++ * 0.012).toFixed(3)}s backwards` }}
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

/* One answer chip */
const Chip = memo(function Chip({ label, selected, onClick, role }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onClick}
      className={`group/chip relative overflow-hidden rounded-full border px-4 py-1.5 text-xs transition-all duration-300 hover:-translate-y-0.5 active:scale-95 ${FOCUS} ${
        selected
          ? "border-amber-300 bg-gradient-to-r from-[#e8b84a] to-[#ffe29a] font-semibold text-[#1a1305] shadow-[0_0_18px_rgba(232,184,74,0.45)]"
          : "border-amber-200/25 bg-white/[0.05] text-stone-200 hover:border-amber-300/70 hover:bg-amber-300/10 hover:text-amber-100"
      }`}
      style={selected ? { animation: "pop .35s ease" } : undefined}
    >
      {selected && <span className="mr-1.5" aria-hidden="true">✓</span>}
      {label}
    </button>
  );
});

/* Question card with scroll reveal, cursor spotlight and gold border when answered */
function QuestionCard({ index, question, answered, invalid, delay, children }) {
  const ref = useRef(null);
  const onMove = useCallback((e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
    el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
  }, []);

  return (
    <Reveal delay={delay}>
      <section
        ref={ref}
        onPointerMove={onMove}
        aria-labelledby={`q-${index}`}
        className={`group/q relative overflow-hidden border bg-[#0c201c]/40 p-5 backdrop-blur-lg transition-all duration-500 ${
          invalid
            ? "border-red-400/70"
            : answered
            ? "border-amber-300/50 shadow-[0_0_22px_rgba(223,183,109,0.12)]"
            : "border-amber-200/15 hover:border-amber-300/40"
        }`}
        style={invalid ? { animation: "shake .45s ease" } : undefined}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/q:opacity-100"
          style={{
            background: "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.11), transparent 60%)",
          }}
        />
        {/* gold line grows when answered */}
        <span
          aria-hidden="true"
          className={`absolute left-0 top-0 h-full w-[2px] origin-top bg-gradient-to-b from-amber-300 to-[#fff3c4] transition-transform duration-500 ${
            answered ? "scale-y-100" : "scale-y-0"
          }`}
        />

        <div className="relative">
          <p className="text-[9px] tracking-[4px] text-amber-300">QUESTION {String(index + 1).padStart(2, "0")}</p>
          <h2 id={`q-${index}`} className="mt-2 font-['Cinzel',serif] text-[15px] font-bold leading-6 text-[#f5e7c8] fx-text-glow">
            {question}
          </h2>
          <div className="mt-4">{children}</div>
          {invalid && (
            <p role="alert" className="mt-3 text-xs text-red-300" style={{ animation: "pop .4s ease" }}>
              Please answer this question.
            </p>
          )}
        </div>
      </section>
    </Reveal>
  );
}

/* ============================== Page =============================== */

export default function WellnessGoals() {
  const bgRef = useRef(null);
  const allergyRef = useRef(null);
  const doneTimer = useRef(0);
  const alive = useRef(true);
  const navigate = useNavigate();
  const { state } = useLocation();
  const { lang } = useLang();
  const referralCode = state?.referralCode; // sent from the earlier pages

  const [answers, setAnswers] = useState({
    audience: "",
    age: "",
    interest: "",
    lifestyle: "",
    allergy: "",        // "Yes" | "No"
    allergyText: "",
    concerns: [],       // multi select
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | done
  const [rip, setRip] = useState(null);

  useParallax(bgRef);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(doneTimer.current);
    };
  }, []);

  const clearError = (id) => setErrors((prev) => (prev[id] ? { ...prev, [id]: false } : prev));

  const setSingle = (id, value) => {
    setAnswers((a) => ({ ...a, [id]: a[id] === value && id === "allergy" ? a[id] : value }));
    clearError(id);
    if (id === "allergy" && value === "Yes") setTimeout(() => allergyRef.current?.focus(), 150);
  };

  const toggleMulti = (id, value) => {
    setAnswers((a) => ({
      ...a,
      [id]: a[id].includes(value) ? a[id].filter((v) => v !== value) : [...a[id], value],
    }));
    clearError(id);
  };

  const isAnswered = (q) => {
    if (q.type === "multi") return answers[q.id].length > 0;
    if (q.type === "yesno") return answers.allergy === "No" || (answers.allergy === "Yes" && answers.allergyText.trim().length > 0);
    return Boolean(answers[q.id]);
  };

  const answeredCount = QUESTIONS.filter(isAnswered).length;
  const progress = (answeredCount / QUESTIONS.length) * 100;

  const handleContinue = () => {
    if (status !== "idle") return;

    const next = {};
    QUESTIONS.forEach((q) => { if (!isAnswered(q)) next[q.id] = true; });
    setErrors(next);

    const firstBad = QUESTIONS.find((q) => next[q.id]);
    if (firstBad) {
      document.getElementById(`q-${QUESTIONS.indexOf(firstBad)}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (firstBad.id === "allergy" && answers.allergy === "Yes") allergyRef.current?.focus();
      return;
    }

    const payload = {
      ...answers,
      allergyText: answers.allergy === "Yes" ? answers.allergyText.trim() : "",
    };
    // TODO: send `payload` to your API here
    // await fetch("/api/wellness", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });

    setStatus("done");
    doneTimer.current = setTimeout(() => {
      if (alive.current) navigate(NEXT_PAGE, { state: { referralCode, answers: payload } });
    }, 900);
  };

  const onButtonDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setRip({ x: e.clientX - r.left, y: e.clientY - r.top, k: e.timeStamp });
  };
  const clearRipple = useCallback(() => setRip(null), []);

  return (
    <main className="fx relative isolate min-h-screen w-full max-w-full overflow-x-clip bg-black text-stone-200">
      {STYLE_TAG}

      {/* Fixed background: image + drifting orbs */}
      <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden" aria-hidden="true">
        <div ref={bgRef} className="h-full w-full will-change-transform" style={{ transform: "scale(1.1)" }}>
          <div className="amb h-full w-full" style={BG_ANIM}>
            <img src={BG_IMAGE} alt="" decoding="async" draggable={false} className="h-full w-full object-cover object-center" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(rgba(5,13,11,.6), rgba(5,13,11,.88))" }} />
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

      {/* Sticky top bar: brand + progress */}
      <div className="sticky top-0 z-30 border-b border-amber-200/10 bg-[#07130f]/80 backdrop-blur-md" style={rise(0.1)}>
        <div className="mx-auto flex w-full min-w-0 max-w-2xl items-center justify-between px-5 py-3">
          <span className="text-[10px] tracking-[5px] text-amber-200">LEMORA VANAM</span>
        </div>
        <div className="h-[2px] w-full bg-amber-200/10" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={answeredCount} aria-label="Questions answered">
          <div
            className="h-full bg-gradient-to-r from-amber-300 via-[#fff3c4] to-amber-300 shadow-[0_0_10px_rgba(241,214,157,0.8)] transition-[width] duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="relative mx-auto w-full min-w-0 max-w-2xl px-5 pb-20 pt-10">
        {/* Heading */}
        <header className="mb-8 text-center sm:text-left">
          <span
            aria-hidden="true"
            className="amb relative mb-3 inline-block text-3xl text-amber-300"
            style={{ animation: "emblem 6s ease-in-out infinite" }}
          >
            ✦
            <span className="amb absolute inset-0 text-amber-300 blur-[6px]" style={{ animation: "emblem-glow 6s ease-in-out infinite" }}>
              ✦
            </span>
          </span>

          <h1 className="font-['Cinzel',serif] text-3xl font-bold leading-tight text-[#f5e7c8] sm:text-4xl fx-text-hero" style={{ perspective: 700 }}>
            <span className="sr-only">Let's Understand Your Wellness Goals.</span>
            <span aria-hidden="true">
              <AnimatedText text="Let's Understand Your Wellness Goals." />
            </span>
          </h1>

          <p className="mt-4 text-sm leading-7 text-stone-300" style={rise(1.3)}>
            Everyone has different nutritional needs. Answer a few simple questions to help us understand your lifestyle
            and wellness interests.
          </p>

          <div className="mt-6 flex items-center justify-center gap-4 text-amber-300 sm:justify-start" aria-hidden="true">
            <span className="h-px w-16 origin-left bg-amber-300/50" style={{ animation: "grow .8s ease 1.4s backwards" }} />
            <span style={{ animation: "pop .6s ease 1.6s backwards" }}>✧</span>
          </div>
        </header>

        {/* Questions */}
        <div className="space-y-4">
          {QUESTIONS.map((q, i) => (
            <QuestionCard
              key={q.id}
              index={i}
              question={q.q}
              answered={isAnswered(q)}
              invalid={Boolean(errors[q.id])}
              delay={0.05}
            >
              {q.type === "single" && (
                <div role="radiogroup" aria-labelledby={`q-${i}`} className="flex flex-wrap gap-2">
                  {q.options.map((opt) => (
                    <Chip key={opt} role="radio" label={opt} selected={answers[q.id] === opt} onClick={() => setSingle(q.id, opt)} />
                  ))}
                </div>
              )}

              {q.type === "multi" && (
                <div role="group" aria-labelledby={`q-${i}`} className="flex flex-wrap gap-2">
                  {q.options.map((opt) => (
                    <Chip key={opt} role="checkbox" label={opt} selected={answers[q.id].includes(opt)} onClick={() => toggleMulti(q.id, opt)} />
                  ))}
                </div>
              )}

              {q.type === "yesno" && (
                <>
                  <div role="radiogroup" aria-labelledby={`q-${i}`} className="flex flex-wrap gap-2">
                    {q.options.map((opt) => (
                      <Chip key={opt} role="radio" label={opt} selected={answers.allergy === opt} onClick={() => setSingle("allergy", opt)} />
                    ))}
                  </div>

                  {answers.allergy === "Yes" && (
                    <div className="overflow-hidden" style={{ animation: "slidedown .4s ease backwards" }}>
                      <label htmlFor="allergy-text" className="mb-2 mt-4 block text-[11px] text-stone-400">
                        If yes, please specify.
                      </label>
                      <input
                        ref={allergyRef}
                        id="allergy-text"
                        type="text"
                        value={answers.allergyText}
                        onChange={(e) => {
                          setAnswers((a) => ({ ...a, allergyText: e.target.value }));
                          clearError("allergy");
                        }}
                        placeholder="Restrictions or allergies"
                        maxLength={120}
                        autoComplete="off"
                        className="w-full border border-amber-200/25 bg-white/[0.06] px-4 py-2.5 text-sm text-[#f5e7c8] outline-none transition-all duration-300 placeholder:text-stone-500 hover:border-amber-300/60 focus:border-amber-300 focus:shadow-[0_0_18px_rgba(223,183,109,0.2)]"
                      />
                    </div>
                  )}
                </>
              )}
            </QuestionCard>
          ))}
        </div>

        {/* Buttons */}
        <Reveal className="mt-10">
          <div className="amb" style={{ animation: "glowpulse 3s ease-in-out 1s infinite" }}>
            <button
              type="button"
              onClick={handleContinue}
              onPointerDown={onButtonDown}
              disabled={status === "done"}
              className={`group relative flex h-14 w-full items-center justify-center gap-3 overflow-hidden border border-amber-100/70 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] text-xs font-bold tracking-[2px] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,0.55)] active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${FOCUS}`}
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

              {status === "done" ? (
                <>
                  <svg
                    className="relative"
                    width="22" height="22" viewBox="0 0 24 24" fill="none"
                    stroke="#1a1305" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ animation: "pop .4s ease backwards" }}
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" style={{ strokeDasharray: 30, animation: "draw .5s ease .1s backwards" }} />
                  </svg>
                  <span className="sr-only">Saved</span>
                </>
              ) : (
                <>
                  <span className="relative">CONTINUE</span>
                  <span className="relative transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true">→</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-3 text-center text-[11px] text-stone-400" aria-live="polite">
            {lang === "ta"
              ? `${QUESTIONS.length} இல் ${answeredCount} பதிலளிக்கப்பட்டது`
              : `${answeredCount} of ${QUESTIONS.length} answered`}
          </p>

          <div className="mt-6 text-center text-xs">
            <button
              type="button"
              onClick={() => navigate(BACK_PAGE, { state: { referralCode } })}
              className={`text-amber-200 underline underline-offset-4 transition hover:text-white ${FOCUS}`}
            >
              ← Back
            </button>
          </div>

          <footer className="mt-10 flex items-center justify-center gap-3 text-[9px] tracking-[2px] text-amber-100/70">
            <span className="text-amber-300" aria-hidden="true">✧</span>
            LEMORA VANAM
            <span className="text-amber-300" aria-hidden="true">✧</span>
          </footer>
        </Reveal>
      </div>
    </main>
  );
}