import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";
import AnimatedButton from "./ui/AnimatedButton";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import { conditionsForGender, normalizeGender, readJourneyGender } from "../data/journey";

const BRAND = "Lemora Vanam";
const ROUTES = { back: "/wellness-needs", next: "/product-detail" };
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";
const GLASS = "border border-white/20 bg-white/[0.08] backdrop-blur-md shadow-[inset_0_1px_0_#ffffff40,0_24px_48px_-24px_#000]";
const NO_ISSUES = "No health issues";
const OTHER = "Other (Please Specify)";
const SKIP_WHEN_HEALTHY = ["medicineSystem", "medicationDuration", "monthlyHealthcareSpend"];
const one = (id, q, options) => ({ id, q, type: "single", options });

const QUESTIONS = [
  one("gender", "What is your gender?", ["Male", "Female", "Other"]),
  one("ageGroup", "Which age group do you belong to?", ["12–20 years", "21–30 years", "31–40 years", "41–50 years", "51–60 years", "Above 60 years"]),
  one("physicalActivity", "Do you regularly engage in physical activities or exercise?", ["Yes", "No"]),
  { id: "healthConditions", type: "multi", q: "Do you currently have any of the following health conditions?",
    options: [NO_ISSUES, "Diabetes", "High Blood Pressure (Hypertension)", "Heart Disease", "Kidney-Related Problems", "Thyroid Disorders", "Menopause-Related Issues", "Irregular Menstruation", "Nutritional or Vitamin Deficiencies", "Asthma", "Anaemia", "Obesity", "Arthritis", "Fatty Liver Disease", "Polycystic Ovary Syndrome (PCOS)", "Osteoporosis", "Breast Cancer", OTHER] },
  one("medicineSystem", "Which system of medicine do you currently follow or prefer?", ["Ayurveda", "Siddha", "Allopathy (Modern Medicine)", "Homeopathy", "Other"]),
  one("medicationDuration", "How long have you been taking medication for your health conditions?", ["Less than 1 year", "1–3 years", "3–6 years", "6–10 years", "More than 10 years", "Not currently taking any medication"]),
  one("monthlyHealthcareSpend", "Approximately how much do you spend on healthcare and medical expenses per month?", ["Below ₹1,000", "₹1,000–₹3,000", "₹3,000–₹6,000", "₹6,000–₹10,000", "More than ₹10,000"]),
  one("purchaseFor", "Who are you planning to purchase products for?", ["For personal use", "For family members", "For others"]),
];

/* ---------- form logic ---------- */
const initialAnswers = () => ({
  ...Object.fromEntries(QUESTIONS.map((q) => [q.id, q.type === "multi" ? [] : ""])),
  otherHealthConditionText: "",
});

const isAnswered = (q, a) => {
  if (q.type !== "multi") return Boolean(a[q.id]);
  const list = a[q.id];
  return list.length > 0 && (!list.includes(OTHER) || a.otherHealthConditionText.trim().length > 0);
};

const applyPick = (a, id, value) => {
  if (id === "gender") return { ...a, gender: value, healthConditions: conditionsForGender(a.healthConditions, value) };
  if (id !== "healthConditions") return { ...a, [id]: value };
  const list = a.healthConditions;
  if (list.includes(value)) return { ...a, [id]: list.filter((i) => i !== value) };
  return { ...a, [id]: value === NO_ISSUES ? [NO_ISSUES] : [...list.filter((i) => i !== NO_ISSUES), value] };
};

const buildPayload = (a) => {
  const payload = { ...a, healthConditions: conditionsForGender(a.healthConditions, a.gender), otherHealthConditionText: a.healthConditions.includes(OTHER) ? a.otherHealthConditionText.trim() : "" };
  if (a.healthConditions.includes(NO_ISSUES)) SKIP_WHEN_HEALTHY.forEach((id) => (payload[id] = ""));
  return payload;
};

// Replace with your actual API request.
async function submitWellness(payload) {
  return payload;
}

function useWellnessForm() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const referralCode = state?.referralCode;
  const [journeyGender] = useState(() => normalizeGender(state?.gender) || readJourneyGender());
  const otherRef = useRef(null);
  const timer = useRef(null);
  const [answers, setAnswers] = useState(() => ({ ...initialAnswers(), gender: journeyGender }));
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => () => clearTimeout(timer.current), []);

  const clear = useCallback((id) => setErrors((e) => (e[id] ? { ...e, [id]: false } : e)), []);
  const pick = useCallback((id, value) => {
    setAnswers((a) => applyPick(a, id, value));
    clear(id);
  }, [clear]);
  const setOtherText = useCallback((text) => {
    setAnswers((a) => ({ ...a, otherHealthConditionText: text }));
    clear("healthConditions");
  }, [clear]);

  const visible = QUESTIONS
    .filter(q => !(q.id === "gender" && journeyGender))
    .filter(q => !(answers.healthConditions.includes(NO_ISSUES) && SKIP_WHEN_HEALTHY.includes(q.id)))
    .map(q => q.id === "healthConditions" ? { ...q, options: conditionsForGender(q.options, answers.gender) } : q);
  const count = visible.filter((q) => isAnswered(q, answers)).length;
  const back = () => navigate(ROUTES.back, { state: { referralCode } });

  const next = async () => {
    if (done) return;
    setSubmitError("");
    const bad = visible.filter((q) => !isAnswered(q, answers));
    setErrors(Object.fromEntries(bad.map((q) => [q.id, true])));
    if (bad.length) {
      document.getElementById(`card-${bad[0].id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (bad[0].id === "healthConditions" && answers.healthConditions.includes(OTHER)) otherRef.current?.focus({ preventScroll: true });
      return;
    }
    setDone(true);
    try {
      const payload = await submitWellness(buildPayload(answers));
      timer.current = setTimeout(() => navigate(ROUTES.next, { state: { referralCode, answers: payload } }), 900);
    } catch (error) {
      console.error("Wellness submission failed:", error);
      setDone(false);
      setSubmitError("Your answers were not sent. Press Continue to try again.");
    }
  };

  return { answers, errors, done, visible, count, otherRef, submitError, pick, setOtherText, back, next };
}

/* ---------- 3D (plain canvas, no three.js) ---------- */
// Runs draw() every frame while the canvas is on screen; draws once if motion is reduced
function useCanvas(draw) {
  const ref = useRef(null);
  const paint = useRef(draw);
  const reduce = useReducedMotion();
  const reducedDraw = reduce ? draw : null;
  useEffect(() => { paint.current = draw; });
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let frame = 0;
    let visible = true;
    const render = (time) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
      if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      paint.current(ctx, w, h, reduce ? 0 : time / 1000);
      if (visible && !reduce) frame = requestAnimationFrame(render);
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(render);
    });
    watch.observe(canvas);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduce, reducedDraw]);
  return ref;
}

// Background DNA helix: rungs light up from the top as questions are answered
function Helix({ total, filled }) {
  const ref = useCanvas((ctx, w, h, t) => {
    const rungs = total * 3;
    const lit = (filled / total) * rungs;
    const radius = Math.min(w * 0.36, 300);
    for (let i = 0; i < rungs; i++) {
      const a = i * 0.55 + t * 0.5;
      const y = 80 + (i / (rungs - 1)) * (h - 200);
      const [p, q] = [a, a + Math.PI].map((v) => {
        const z = Math.cos(v);
        const k = 3 / (3 - z * 0.7);
        return { x: w / 2 + Math.sin(v) * radius * k, k, z };
      });
      const on = i < lit;
      ctx.strokeStyle = on ? "#cdf28f" : "#ffffff";
      ctx.globalAlpha = on ? 0.4 : 0.1;
      ctx.lineWidth = on ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(p.x, y);
      ctx.lineTo(q.x, y);
      ctx.stroke();
      [p, q].forEach((d, side) => {
        ctx.globalAlpha = 0.2 + (d.z + 1) * 0.2;
        ctx.fillStyle = side ? "#8fd46a" : "#ffe29a";
        ctx.beginPath();
        ctx.arc(d.x, y, 6 * d.k, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.globalAlpha = 1;
  });
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

const LEAVES = Array.from({ length: 36 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.377) % 1, z: 0.35 + ((i * 0.233) % 0.65) }));

// Falling leaves at different depths
function Leaves() {
  const ref = useCanvas((ctx, w, h, t) => {
    LEAVES.forEach((l, i) => {
      const y = ((l.y + t * 0.03 * l.z) % 1) * (h + 40) - 20;
      const x = l.x * w + Math.sin(t * l.z + i) * 30 * l.z;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * l.z + i);
      ctx.scale(1, Math.abs(Math.cos(t * l.z * 1.7 + i)) + 0.15);
      ctx.globalAlpha = l.z * 0.7;
      ctx.fillStyle = i % 4 ? "#79b643" : "#e8b84a";
      ctx.beginPath();
      ctx.ellipse(0, 0, 14 * l.z, 7 * l.z, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  });
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

/* ---------- effects ---------- */
function RippleButton({ onClick, children, ...props }) {
  const reduce = useReducedMotion();
  const [ripples, setRipples] = useState([]);
  const handle = (e) => {
    onClick();
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.detail ? e.clientX - r.left : r.width / 2;
    const y = e.detail ? e.clientY - r.top : r.height / 2;
    const id = e.timeStamp;
    setRipples((list) => [...list, { id, x, y }]);
  };
  return (
    <motion.button {...props} onClick={handle}>
      {ripples.map((p) => (
        <motion.i key={p.id} aria-hidden="true" className="pointer-events-none absolute h-10 w-10 rounded-full bg-white/50" style={{ left: p.x - 20, top: p.y - 20 }}
          initial={{ scale: 0, opacity: 1 }} animate={{ scale: 12, opacity: 0 }} transition={{ duration: 0.6 }}
          onAnimationComplete={() => setRipples((list) => list.filter((i) => i.id !== p.id))} />
      ))}
      {children}
    </motion.button>
  );
}

function Burst() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 grid place-items-center overflow-hidden">
      {Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const far = i % 2 ? 180 : 110;
        return (
          <motion.i key={i} className={`col-start-1 row-start-1 h-3 w-3 rounded-full ${i % 3 ? "bg-[#cdf28f]" : "bg-[#ffd56b]"}`}
            initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(angle) * far, y: Math.sin(angle) * far, opacity: 0, scale: 0.3 }} transition={{ duration: 0.85, ease: "easeOut" }} />
        );
      })}
    </div>
  );
}

/* ---------- UI ---------- */
// 3D tilt with a light that follows the mouse
function GlassCard({ children, invalid }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0);
  const ry = useSpring(0);
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const glow = useMotionTemplate`radial-gradient(280px at ${x}px ${y}px, rgb(255 226 160 / 0.18), transparent)`;
  const move = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    x.set(px);
    y.set(py);
    ry.set((px / r.width - 0.5) * 6);
    rx.set((0.5 - py / r.height) * 6);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
    x.set(-300);
    y.set(-300);
  };
  return (
    <motion.div onPointerMove={move} onPointerLeave={leave} style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className={`relative rounded-3xl p-4 sm:p-7 ${GLASS} ${invalid ? "!border-red-300" : "hover:border-[#ffe29a]/60"}`}>
      <motion.i aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-3xl" style={{ background: glow }} />
      <div className="relative">{children}</div>
    </motion.div>
  );
}

const Question = memo(function Question({ q, index, value, otherText, answered, invalid, otherRef, onPick, onOtherText }) {
  const multi = q.type === "multi";
  const reduce = useReducedMotion();
  return (
    <motion.section id={`card-${q.id}`} aria-labelledby={`q-${q.id}`} className="pb-5 sm:pb-7"
      initial={reduce ? false : { opacity: 0, rotateX: -25, y: 50 }} whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 1000 }}>
      <GlassCard invalid={invalid}>
        <div className="flex gap-3">
          <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${answered ? "bg-[radial-gradient(circle_at_35%_30%,#ffe6a3,#c48f28)] text-[#07130f]" : "bg-white/15"}`}>
            {answered ? <Check size={17} /> : index + 1}
          </span>
          <h2 id={`q-${q.id}`} className="min-w-0 flex-1 break-words pt-1 text-base font-semibold text-[#fff4d8] sm:text-lg">{q.q}</h2>
        </div>

        <div role={multi ? "group" : "radiogroup"} aria-labelledby={`q-${q.id}`} className={`mt-5 grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 sm:gap-3 ${q.options.length > 4 || q.options.length === 3 ? "lg:grid-cols-3" : ""}`}>
          {q.options.map((option) => {
            const selected = multi ? value.includes(option) : value === option;
            return (
              <RippleButton key={option} type="button" role={multi ? "checkbox" : "radio"} aria-checked={selected} onClick={() => onPick(q.id, option)} whileHover={{ y: -3 }} whileTap={{ scale: 0.96 }}
                className={`relative flex min-h-13 items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left text-sm ${FOCUS} ${selected
                  ? "border-[#cdf28f] bg-gradient-to-br from-[#d4f29a]/95 to-[#79b643]/90 font-semibold text-[#0c2010] shadow-[0_10px_28px_-8px_#8fd46a]"
                  : "border-white/20 bg-white/[0.07] hover:border-[#ffe29a]/70 hover:bg-white/[0.14]"}`}>
                <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center border-2 ${multi ? "rounded-md" : "rounded-full"} ${selected ? "border-[#0c2010] bg-[#0c2010] text-[#d4f29a]" : "border-white/40"}`}>
                  {selected && <Check size={12} strokeWidth={4} />}
                </span>
                <span className="min-w-0 break-words">{option}</span>
              </RippleButton>
            );
          })}
        </div>

        {multi && value.includes(OTHER) && (
          <label className="mt-5 block text-sm text-stone-200">
            Please specify your other health condition.
            <input ref={otherRef} value={otherText} onChange={(e) => onOtherText(e.target.value)} maxLength={120} autoComplete="off" placeholder="Specify the health condition"
              className="mt-2 w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-base text-[#f5e7c8] outline-none focus:ring-2 focus:ring-[#e8b84a]" />
          </label>
        )}

        {invalid && <p role="alert" className="mt-4 text-sm text-red-300">Please answer this question.</p>}
      </GlassCard>
    </motion.section>
  );
});

function StepDots({ questions, answers }) {
  return (
    <nav aria-label="Jump to question" className={`fixed right-2 top-1/2 z-20 hidden -translate-y-1/2 flex-col rounded-full p-1 lg:flex ${GLASS}`}>
      {questions.map((q, i) => (
        <button key={q.id} type="button" title={q.q} aria-label={`Question ${i + 1}: ${q.q}`}
          onClick={() => document.getElementById(`card-${q.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
          className={`group grid h-10 w-10 place-items-center rounded-full ${FOCUS}`}>
          <span className={`h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-150 ${isAnswered(q, answers) ? "bg-[#cdf28f] shadow-[0_0_8px_#8fd46a]" : "bg-white/35"}`} />
        </button>
      ))}
    </nav>
  );
}

function ActionBar({ count, total, done, lang, onBack, onNext }) {
  const all = count === total;
  const tamil = lang === "ta";
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4">
      <div className={`mx-auto max-w-2xl overflow-hidden rounded-3xl ${GLASS}`}>
        <div role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} className="h-1.5 bg-black/40">
          <div className="h-full bg-gradient-to-r from-[#8fd46a] to-[#ffe29a] shadow-[0_0_12px_#ffe29a] transition-[width] duration-500" style={{ width: `${total ? (count / total) * 100 : 0}%` }} />
        </div>
        <div className="flex items-center justify-between gap-2 p-2.5 sm:gap-3 sm:p-3">
          <button type="button" onClick={onBack} className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 px-3 text-center text-sm hover:bg-white/10 sm:px-5 ${FOCUS}`}>
            <ArrowLeft size={16} />
            Back
          </button>
          <p aria-live="polite" className="min-w-0 flex-1 break-words text-center text-xs leading-tight text-stone-200">
            {all ? (tamil ? "அனைத்தும் தயார் ✓" : "All set ✓") : `${count}/${total} ${tamil ? "பதிலளித்தவை" : "answered"}`}
          </p>
          <AnimatedButton type="button" onClick={onNext} disabled={done} withArrow={false}
            className={`min-h-11 min-w-24 shrink-0 rounded-full px-4 text-xs font-bold normal-case tracking-normal disabled:cursor-wait sm:min-w-30 sm:px-5 ${FOCUS} ${all
              ? "bg-gradient-to-b from-[#ffdc83] to-[#d29d2f] text-[#07130f] shadow-[0_0_24px_#e8b84a99]"
              : "border border-[#e8b84a]/50 text-[#f5e7c8] shadow-none"}`}>
            {done ? <Check className="mx-auto" aria-label="Saved" /> : tamil ? "தொடரவும்" : "Continue"}
          </AnimatedButton>
        </div>
      </div>
    </div>
  );
}

export default function WellnessGoals() {
  const { lang } = useLang();
  const form = useWellnessForm();
  const { scrollYProgress } = useScroll();

  return (
    <main className="isolate min-h-screen overflow-x-clip pt-16 text-stone-200">
      <style>{"html,body{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}"}</style>
      <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-gradient-to-r from-[#8fd46a] to-[#ffe29a]" style={{ scaleX: scrollYProgress }} />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(circle_at_15%_0%,#ffe7a355,transparent_40%),linear-gradient(180deg,#24503a,#0b2316_55%,#06140c)]">
        <Helix total={form.visible.length} filled={form.count} />
        <Leaves />
      </div>
      <StepDots questions={form.visible} answers={form.answers} />

      <div className="mx-auto w-full max-w-2xl px-3 pb-8 sm:px-6 lg:max-w-3xl 2xl:max-w-4xl">
        <section className="pt-6 pb-8 text-center sm:pt-10 sm:pb-10">
          <h1 className="font-['Cinzel',serif] text-[clamp(1.75rem,6vw,3.25rem)] font-bold leading-tight text-[#f5e7c8]">
            {translateText("Let's Understand Your Wellness Goals.", lang)}
          </h1>
          <p className="mx-auto mt-4 max-w-prose text-sm leading-6 sm:text-[15px] sm:leading-7">
            Everyone has different nutritional needs. Answer a few simple questions to help us understand your lifestyle and wellness interests.
          </p>
        </section>

        {form.visible.map((question, index) => (
          <Question key={question.id} q={question} index={index} value={form.answers[question.id]}
            otherText={question.type === "multi" ? form.answers.otherHealthConditionText : ""}
            answered={isAnswered(question, form.answers)} invalid={Boolean(form.errors[question.id])}
            otherRef={form.otherRef} onPick={form.pick} onOtherText={form.setOtherText} />
        ))}

        {form.submitError && <p role="alert" className="mb-5 text-center text-sm text-red-300">{form.submitError}</p>}
      </div>

      <footer className="pb-36 text-center font-['Cinzel',serif] text-sm text-stone-400">{BRAND}</footer>

      {form.done && <Burst />}
      <ActionBar count={form.count} total={form.visible.length} done={form.done} lang={lang} onBack={form.back} onNext={form.next} />
    </main>
  );
}
