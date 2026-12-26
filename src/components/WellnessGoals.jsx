import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import logo from "../assets/logo.png"; // <-- un logo file path inga mathikko

/* ============================ Settings ============================ */

const BACK_PAGE = "/wellness-needs"; // "Back" opens this page
const NEXT_PAGE = "/product-detail"; // "Continue" opens this page

/* "No health issues" select panna: indha 3 questions hide aagum */
const NO_ISSUES = "No health issues";
const OTHER = "Other (Please Specify)";
const SKIP_WHEN_HEALTHY = ["medicineSystem", "medicationDuration", "monthlyHealthcareSpend"];

/* type: "single" = one answer, "multi" = many answers */
const QUESTIONS = [
  { id: "gender", q: "What is your gender?", type: "single", options: ["Male", "Female", "Other"] },
  {
    id: "ageGroup",
    q: "Which age group do you belong to?",
    type: "single",
    options: ["12–20 years", "21–30 years", "31–40 years", "41–50 years", "51–60 years", "Above 60 years"],
  },
  { id: "physicalActivity", q: "Do you regularly engage in physical activities or exercise?", type: "single", options: ["Yes", "No"] },
  {
    id: "healthConditions",
    q: "Do you currently have any of the following health conditions?",
    type: "multi",
    options: [
      NO_ISSUES, "Diabetes", "High Blood Pressure (Hypertension)", "Heart Disease", "Kidney-Related Problems",
      "Thyroid Disorders", "Menopause-Related Issues", "Irregular Menstruation", "Nutritional or Vitamin Deficiencies",
      "Asthma", "Anaemia", "Obesity", "Arthritis", "Fatty Liver Disease", "Polycystic Ovary Syndrome (PCOS)",
      "Osteoporosis", "Breast Cancer", OTHER,
    ],
  },
  {
    id: "medicineSystem",
    q: "Which system of medicine do you currently follow or prefer?",
    type: "single",
    options: ["Ayurveda", "Siddha", "Allopathy (Modern Medicine)", "Homeopathy", "Other"],
  },
  {
    id: "medicationDuration",
    q: "How long have you been taking medication for your health conditions?",
    type: "single",
    options: ["Less than 1 year", "1–3 years", "3–6 years", "6–10 years", "More than 10 years", "Not currently taking any medication"],
  },
  {
    id: "monthlyHealthcareSpend",
    q: "Approximately how much do you spend on healthcare and medical expenses per month?",
    type: "single",
    options: ["Below ₹1,000", "₹1,000–₹3,000", "₹3,000–₹6,000", "₹6,000–₹10,000", "More than ₹10,000"],
  },
  {
    id: "purchaseFor",
    q: "Who are you planning to purchase products for?",
    type: "single",
    options: ["For personal use", "For family members", "For others"],
  },
];

/* Palette: forest #07130f, card #0e211b, gold #e8b84a, cream #f5e7c8 */
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

/* ============================ Components =========================== */

/* One answer option: round pill, clear selected state */
const Chip = memo(function Chip({ id, label, selected, onPick, role }) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={() => onPick(id, label)}
      className={`min-h-[44px] rounded-full border px-5 py-2 text-sm leading-5 transition-all ${FOCUS} ${
        selected
          ? "border-[#e8b84a] bg-[#e8b84a] font-semibold text-[#1a1305]"
          : "border-white/15 text-stone-200 hover:-translate-y-0.5 hover:border-[#e8b84a]"
      }`}
    >
      {selected && <span aria-hidden="true">✓ </span>}
      {label}
    </button>
  );
});

/* One question on the vertical timeline */
function QuestionStep({ id, index, question, answered, invalid, children }) {
  return (
    <section id={`card-${id}`} aria-labelledby={`q-${id}`} className="relative pb-10 pl-11 last:[&>i]:hidden">
      <i aria-hidden="true" className={`absolute bottom-1 left-[15px] top-10 w-0.5 rounded ${answered ? "bg-[#e8b84a]" : "bg-white/10"}`} />
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full text-xs font-semibold ${
          invalid ? "bg-red-400 text-[#1a1305]" : answered ? "bg-[#e8b84a] text-[#1a1305]" : "bg-white/10 text-stone-300"
        }`}
      >
        {answered ? "✓" : index + 1}
      </span>
      <h2 id={`q-${id}`} className="pt-0.5 text-lg font-semibold leading-7 text-[#f5e7c8]">{question}</h2>
      <div className="mt-4">{children}</div>
      {invalid && <p role="alert" className="mt-3 text-sm text-red-300">Please answer this question.</p>}
    </section>
  );
}

const isAnswered = (q, answers) => {
  if (q.type !== "multi") return Boolean(answers[q.id]);
  const list = answers[q.id];
  if (list.length === 0) return false;
  return !list.includes(OTHER) || answers.otherHealthConditionText.trim().length > 0;
};

/* Re-renders only when its own answer or error changes */
const Question = memo(function Question({ q, index, value, otherText, answered, invalid, otherRef, onPick, onOtherText }) {
  const multi = q.type === "multi";
  return (
    <QuestionStep id={q.id} index={index} question={q.q} answered={answered} invalid={invalid}>
      <div role={multi ? "group" : "radiogroup"} aria-labelledby={`q-${q.id}`} className="flex flex-wrap gap-2.5">
        {q.options.map((opt) => (
          <Chip
            key={opt}
            id={q.id}
            role={multi ? "checkbox" : "radio"}
            label={opt}
            selected={multi ? value.includes(opt) : value === opt}
            onPick={onPick}
          />
        ))}
      </div>

      {multi && value.includes(OTHER) && (
        <div>
          <label htmlFor="other-health-condition" className="mb-2 mt-4 block text-sm text-stone-300">
            Please specify your other health condition.
          </label>
          <input
            ref={otherRef}
            id="other-health-condition"
            type="text"
            value={otherText}
            onChange={(e) => onOtherText(e.target.value)}
            placeholder="Specify the health condition"
            maxLength={120}
            autoComplete="off"
            className="w-full border-b-2 border-white/15 bg-transparent py-3 text-base text-[#f5e7c8] outline-none placeholder:text-stone-500 focus:border-[#e8b84a]"
          />
        </div>
      )}
    </QuestionStep>
  );
});

/* ============================== Page =============================== */

export default function WellnessGoals() {
  const otherRef = useRef(null);
  const doneTimer = useRef(0);
  const navigate = useNavigate();
  const { state } = useLocation();
  const { lang } = useLang();
  const referralCode = state?.referralCode; // sent from the earlier pages

  const [answers, setAnswers] = useState({
    gender: "",
    ageGroup: "",
    physicalActivity: "",
    healthConditions: [],
    otherHealthConditionText: "",
    medicineSystem: "",
    medicationDuration: "",
    monthlyHealthcareSpend: "",
    purchaseFor: "",
  });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  useEffect(() => () => clearTimeout(doneTimer.current), []);

  const clearError = useCallback((id) => setErrors((prev) => (prev[id] ? { ...prev, [id]: false } : prev)), []);

  const pick = useCallback((id, value) => {
    setAnswers((a) => {
      if (id !== "healthConditions") return { ...a, [id]: value };
      const list = a.healthConditions;
      let next;
      if (list.includes(value)) next = list.filter((v) => v !== value);
      else if (value === NO_ISSUES) next = [NO_ISSUES];
      else next = [...list.filter((v) => v !== NO_ISSUES), value];
      return { ...a, healthConditions: next };
    });
    clearError(id);
  }, [clearError]);

  const setOtherText = useCallback((text) => {
    setAnswers((a) => ({ ...a, otherHealthConditionText: text }));
    clearError("healthConditions");
  }, [clearError]);

  const hasOther = answers.healthConditions.includes(OTHER);
  const noIssues = answers.healthConditions.includes(NO_ISSUES);
  const visible = QUESTIONS.filter((q) => !(noIssues && SKIP_WHEN_HEALTHY.includes(q.id)));
  const count = visible.filter((q) => isAnswered(q, answers)).length;
  const allAnswered = count === visible.length;

  const handleContinue = () => {
    if (done) return;
    const next = {};
    visible.forEach((q) => { if (!isAnswered(q, answers)) next[q.id] = true; });
    setErrors(next);

    const firstBad = visible.find((q) => next[q.id]);
    if (firstBad) {
      document.getElementById(`card-${firstBad.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (firstBad.id === "healthConditions" && hasOther) otherRef.current?.focus({ preventScroll: true });
      return;
    }

    const payload = { ...answers, otherHealthConditionText: hasOther ? answers.otherHealthConditionText.trim() : "" };
    if (noIssues) SKIP_WHEN_HEALTHY.forEach((id) => { payload[id] = ""; });
    // TODO: send `payload` to your API here

    setDone(true);
    doneTimer.current = setTimeout(() => navigate(NEXT_PAGE, { state: { referralCode, answers: payload } }), 600);
  };

  const status = allAnswered
    ? lang === "ta" ? "அனைத்தும் தயார் ✓" : "All set ✓"
    : `${count}/${visible.length} ${lang === "ta" ? "பதிலளித்தவை" : "answered"}`;

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#07130f] bg-[radial-gradient(ellipse_at_50%_0%,#17493a_0%,transparent_60%)] text-stone-200">
      <div className="mx-auto w-full max-w-2xl px-4 pb-32 pt-8 sm:px-6 sm:pt-12">
        <header className="mb-10">
          <div className="flex items-center gap-3">
            <img src={logo} alt="" className="h-14 w-14 object-contain" />
            <p className="font-['Cinzel',serif] text-lg font-bold text-[#e8b84a]">Lemora Vanam</p>
          </div>
          <h1 className="mt-6 font-['Cinzel',serif] text-[28px] font-bold leading-tight text-[#f5e7c8] sm:text-4xl">
            {translateText("Let's Understand Your Wellness Goals.", lang)}
          </h1>
          <p className="mt-3 max-w-prose text-[15px] leading-7 text-stone-300">
            Everyone has different nutritional needs. Answer a few simple questions to help us understand your lifestyle
            and wellness interests.
          </p>
        </header>

        <div>
          {visible.map((q, i) => (
            <Question
              key={q.id}
              q={q}
              index={i}
              value={answers[q.id]}
              otherText={q.type === "multi" ? answers.otherHealthConditionText : ""}
              answered={isAnswered(q, answers)}
              invalid={Boolean(errors[q.id])}
              otherRef={otherRef}
              onPick={pick}
              onOtherText={setOtherText}
            />
          ))}
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-[#07130f]/95 pb-[env(safe-area-inset-bottom)]">
        <div className="h-1 bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={visible.length} aria-valuenow={count} aria-label="Questions answered">
          <div className="h-full bg-[#e8b84a] transition-[width] duration-500" style={{ width: `${(count / visible.length) * 100}%` }} />
        </div>
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => navigate(BACK_PAGE, { state: { referralCode } })}
            className={`h-12 rounded-full border border-white/20 px-5 text-sm hover:bg-white/5 ${FOCUS}`}
          >
            Back
          </button>
          <p className="text-center text-xs text-stone-400" aria-live="polite">{status}</p>
          <button
            type="button"
            onClick={handleContinue}
            disabled={done}
            className={`h-12 min-w-[120px] rounded-full px-6 text-sm font-bold transition-colors disabled:cursor-wait ${FOCUS} ${
              allAnswered ? "bg-[#e8b84a] text-[#1a1305] hover:bg-[#ffd873]" : "border border-[#e8b84a]/50 text-[#ffe9b0]"
            }`}
          >
            {done ? "✓" : "Continue"}
          </button>
        </div>
      </div>
    </main>
  );
}