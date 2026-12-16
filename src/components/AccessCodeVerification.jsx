/**
 * AccessCodeVerification — Lemora Vanam
 *
 * Single-file component. Sections:
 *   1. Constants & theme
 *   2. Motion variants
 *   3. Small presentational pieces (Backdrop, Particles, ResendRing, SuccessSeal)
 *   4. Main component (state → pointer FX → handlers → render)
 *
 * Palette: deep forest emerald (#040d0b) + lemon-gold (amber 200/300/400)
 * with fresh emerald accents for "secure / success" and soft red for errors.
 */
import { useEffect, useRef, useState } from "react";
import {
  MotionConfig,
  AnimatePresence,
  motion,
  useAnimation,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Check, ShieldCheck } from "lucide-react";
import background from "../assets/background.png";
import { useLang } from "../i18n/context";

/* ───────────────────────── 1. Constants & theme ───────────────────────── */

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;
const EMPTY_CODE = Array(CODE_LENGTH).fill("");
const EASE_OUT = [0.22, 1, 0.36, 1];

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300";

const resendLabel = (lang, remaining) =>
  lang === "ta"
    ? `குறியீட்டை மீண்டும் அனுப்பு${remaining > 0 ? ` (${remaining} வி)` : ""}`
    : `Resend code${remaining > 0 ? ` (${remaining}s)` : ""}`;

// Deterministic pseudo-random so the particle field is stable between renders.
const seeded = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Floating "lemon-blossom pollen" particles.
const PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const size = 2 + seeded(i + 100) * 4;
  const gold = i % 3 !== 0;
  return {
    id: i,
    size,
    left: `${seeded(i) * 100}%`,
    top: `${45 + seeded(i + 50) * 55}%`,
    duration: 9 + seeded(i + 150) * 9,
    delay: seeded(i + 200) * 8,
    drift: (seeded(i + 250) - 0.5) * 90,
    rise: 160 + seeded(i + 300) * 240,
    color: gold ? "#fcd34d" : "#6ee7b7",
    glow: `0 0 ${size * 3}px ${gold ? "rgba(252,211,77,.8)" : "rgba(110,231,183,.7)"}`,
  };
});

// Rays for the success burst.
const BURST = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  return { id: i, x: Math.cos(angle) * 78, y: Math.sin(angle) * 78 };
});

/* ───────────────────────── 2. Motion variants ───────────────────────── */

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.2 } },
};

const rise = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE_OUT },
  },
};

const line = {
  hidden: { opacity: 0, scaleX: 0 },
  show: { opacity: 1, scaleX: 1, transition: { duration: 1, ease: EASE_OUT } },
};

/* ───────────────────── 3. Presentational pieces ───────────────────── */

/** Background image (kept) + parallax, vignette, cursor spotlight, particles. */
function Backdrop({ image, bgX, bgY, spotlight, reduceMotion }) {
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <motion.img
          src={image}
          alt=""
          decoding="async"
          style={{ x: bgX, y: bgY }}
          initial={{ scale: 1.05 }}
          animate={{ scale: 1.16 }}
          transition={{ duration: 24, ease: "easeOut" }}
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* dark vignette keeps text readable over any photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(4,13,11,0.78)_0%,rgba(4,13,11,0.68)_45%,rgba(4,13,11,0.92)_100%)]"
      />

      {/* gold glow that follows the cursor */}
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10"
        />
      )}

      {/* drifting pollen */}
      {!reduceMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              className="absolute rounded-full"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                boxShadow: p.glow,
              }}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.9, 0], y: -p.rise, x: [0, p.drift, 0] }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}

/** Small depleting ring shown next to the resend countdown. */
function ResendRing({ remaining }) {
  const radius = 7;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="-rotate-90">
      <circle cx="9" cy="9" r={radius} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="2" />
      <motion.circle
        cx="9"
        cy="9"
        r={radius}
        fill="none"
        stroke="#fcd34d"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={circumference}
        animate={{ strokeDashoffset: circumference * (1 - remaining / RESEND_SECONDS) }}
        transition={{ duration: 1, ease: "linear" }}
      />
    </svg>
  );
}

/** Gold wax seal: lock dissolves, check draws in, rays burst outward. */
function SuccessSeal() {
  return (
    <div aria-hidden="true" className="relative mx-auto mt-6 h-16 w-16">
      {BURST.map((ray) => (
        <motion.span
          key={ray.id}
          className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200"
          initial={{ x: 0, y: 0, opacity: 0, scale: 1 }}
          animate={{ x: ray.x, y: ray.y, opacity: [0, 1, 0], scale: 0.3 }}
          transition={{ duration: 0.95, delay: 0.5, ease: "easeOut" }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.4, rotate: -18 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 190, damping: 15, delay: 0.1 }}
        className="relative flex h-full w-full items-center justify-center rounded-full border border-amber-200/70 bg-[radial-gradient(circle_at_32%_28%,#fff3c4,#e2b34c_45%,#a97722)] text-[#2a1c05] shadow-[0_10px_30px_-10px_rgba(0,0,0,.8),0_0_28px_rgba(252,211,77,.35)]"
      >
        <span className="absolute inset-1 rounded-full border border-[#7c5518]/40" />
        <motion.span
          className="absolute inset-0 rounded-full border border-amber-200/60"
          animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />

        {/* lock fades out */}
        <motion.svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          initial={{ opacity: 1, scale: 1 }}
          animate={{ opacity: 0, scale: 0.6 }}
          transition={{ delay: 0.35, duration: 0.35 }}
        >
          <rect x="5" y="10.5" width="14" height="9" rx="1.6" />
          <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
        </motion.svg>

        {/* check draws in */}
        <motion.svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 16 }}
        >
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.55, duration: 0.45 }}
          />
        </motion.svg>
      </motion.div>
    </div>
  );
}

/* ───────────────────────── 4. Main component ───────────────────────── */

export default function AccessCodeVerification({
  onVerify,
  onResend,
  backgroundImage = background,
}) {
  /* state */
  const [code, setCode] = useState(EMPTY_CODE);
  const [remaining, setRemaining] = useState(RESEND_SECONDS);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const inputs = useRef([]);
  const shake = useAnimation();
  const { lang } = useLang();
  const reduceMotion = useReducedMotion();

  const filled = code.filter(Boolean).length;
  const ready = filled === CODE_LENGTH;
  const notice = error || message;

  /* pointer-driven effects: parallax bg, card tilt, cursor spotlight */
  const nx = useMotionValue(0);
  const ny = useMotionValue(0);
  const px = useMotionValue(typeof window === "undefined" ? 0 : window.innerWidth / 2);
  const py = useMotionValue(typeof window === "undefined" ? 0 : window.innerHeight / 2);
  const soft = { stiffness: 90, damping: 20, mass: 0.6 };
  const sx = useSpring(nx, soft);
  const sy = useSpring(ny, soft);
  const spotX = useSpring(px, { stiffness: 120, damping: 24 });
  const spotY = useSpring(py, { stiffness: 120, damping: 24 });

  const bgX = useTransform(sx, [-0.5, 0.5], [10, -10]);
  const bgY = useTransform(sy, [-0.5, 0.5], [10, -10]);
  const tiltX = useTransform(sy, [-0.5, 0.5], [4, -4]);
  const tiltY = useTransform(sx, [-0.5, 0.5], [-4, 4]);
  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${spotX}px ${spotY}px, rgba(252,211,77,0.14), transparent 70%)`;

  const handlePointerMove = (event) => {
    if (reduceMotion) return;
    nx.set(event.clientX / window.innerWidth - 0.5);
    ny.set(event.clientY / window.innerHeight - 0.5);
    px.set(event.clientX);
    py.set(event.clientY);
  };

  /* effects */
  useEffect(() => {
    inputs.current[0]?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (remaining === 0) return undefined;
    const timer = window.setTimeout(() => setRemaining((v) => v - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  /* helpers */
  const clearNotices = () => {
    setError("");
    setMessage("");
  };

  const showError = (text) => {
    setError(text);
    shake.start({ x: [0, -10, 10, -7, 7, -3, 0], transition: { duration: 0.5 } });
  };

  // spring pop + gold ring pulse on every typed digit
  const popBox = (element) => {
    if (!element || typeof element.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.14)" }, { transform: "scale(1)" }],
      { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    element.animate(
      [
        { boxShadow: "0 0 0 0 rgba(252,211,77,.55)" },
        { boxShadow: "0 0 0 9px rgba(252,211,77,0)" },
      ],
      { duration: 460, easing: "ease-out" },
    );
  };

  /* input handlers */
  // typing or pasting digits; an empty value clears that box
  const updateCode = (startIndex, value) => {
    const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH - startIndex);

    if (!digits) {
      setCode((current) => current.map((d, i) => (i === startIndex ? "" : d)));
      clearNotices();
      return;
    }

    setCode((current) => {
      const next = [...current];
      digits.split("").forEach((digit, offset) => {
        next[startIndex + offset] = digit;
      });
      return next;
    });
    digits.split("").forEach((_, offset) => popBox(inputs.current[startIndex + offset]));
    clearNotices();
    inputs.current[Math.min(startIndex + digits.length, CODE_LENGTH - 1)]?.focus();
  };

  const handlePaste = (event, index) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text");
    // a full code always fills from the first box, whichever box got the paste
    const startIndex = pasted.replace(/\D/g, "").length >= CODE_LENGTH ? 0 : index;
    updateCode(startIndex, pasted);
  };

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      event.preventDefault();
      setCode((current) => current.map((d, i) => (i === index - 1 ? "" : d)));
      inputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  /* actions */
  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = code.join("");

    if (value.length !== CODE_LENGTH) {
      showError("Please enter all 6 digits to continue.");
      inputs.current[code.findIndex((d) => !d)]?.focus();
      return;
    }

    if (!onVerify) {
      setMessage("Connect your verification service to validate this code.");
      return;
    }

    setIsSubmitting(true);
    clearNotices();
    try {
      await onVerify(value);
      setIsVerified(true);
    } catch (verificationError) {
      showError(verificationError.message || "We couldn't verify that code. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (remaining > 0) return;
    if (!onResend) {
      setMessage("Connect your verification service to request a new code.");
      return;
    }

    clearNotices();
    try {
      await onResend();
      setCode(EMPTY_CODE);
      setRemaining(RESEND_SECONDS);
      inputs.current[0]?.focus();
      setMessage("A new verification code has been sent.");
    } catch (resendError) {
      showError(resendError.message || "We couldn't resend your code. Please try again.");
    }
  };

  /* render */
  return (
    <MotionConfig reducedMotion="user">
      <main
        onPointerMove={handlePointerMove}
        className="relative isolate flex min-h-screen w-full max-w-full items-center justify-center overflow-x-hidden bg-[#040d0b] px-5 py-10 text-white"
      >
        <Backdrop
          image={backgroundImage}
          bgX={bgX}
          bgY={bgY}
          spotlight={spotlight}
          reduceMotion={reduceMotion}
        />

        {/* 3D tilt wrapper (follows the cursor) */}
        <motion.div
          style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}
          className="relative w-full max-w-md"
        >
          {/* gradient hairline border */}
          <div className="rounded-3xl bg-gradient-to-b from-amber-200/45 via-white/10 to-emerald-300/25 p-px shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9),0_0_60px_-20px_rgba(252,211,77,0.25)]">
            <motion.section
              aria-labelledby="otp-heading"
              variants={stagger}
              initial="hidden"
              animate="show"
              className="relative min-w-0 overflow-hidden rounded-[calc(1.5rem-1px)] bg-[#05120e]/70 px-6 py-8 text-center backdrop-blur-xl [text-shadow:0_1px_3px_rgba(0,0,0,0.7)] sm:px-9 sm:py-10"
            >
              {/* soft gold glow in the card's top corner */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-amber-300/15 blur-3xl"
              />

              {/* top line */}
              <motion.header variants={rise} className="relative flex items-center justify-between">
                <a
                  href="/"
                  aria-label="Lemora Vanam home"
                  className={`text-[11px] font-semibold tracking-[0.3em] text-amber-200 transition-opacity hover:opacity-70 ${FOCUS}`}
                >
                  LEMORA VANAM
                </a>
                <span className="flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-emerald-200">
                  <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                    <motion.span
                      className="absolute inset-0 rounded-full bg-emerald-300"
                      animate={{ scale: [1, 3.2], opacity: [0.7, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    />
                    <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  </span>
                  SECURE
                </span>
              </motion.header>
              <motion.span
                aria-hidden="true"
                variants={line}
                className="relative mt-4 block h-px origin-center bg-gradient-to-r from-transparent via-amber-300/70 to-transparent"
              />

              {/* heading */}
              <div className="relative mt-10">
                <motion.div variants={rise} className="relative mx-auto flex h-14 w-14 items-center justify-center">
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-amber-300/50"
                    animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
                  />
                  <motion.span
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="text-amber-300 drop-shadow-[0_0_12px_rgba(252,211,77,0.6)]"
                  >
                    <ShieldCheck size={30} strokeWidth={1.4} aria-hidden="true" />
                  </motion.span>
                </motion.div>

                <motion.p
                  variants={rise}
                  className="mt-5 text-[11px] font-semibold tracking-[0.28em] text-amber-200"
                >
                  ACCESS CODE VERIFICATION
                </motion.p>

                <motion.h1
                  id="otp-heading"
                  variants={rise}
                  className="mt-3 font-serif text-4xl font-medium leading-tight text-white sm:text-5xl"
                >
                  Verify your
                  <br />
                  <motion.span
                    className="bg-gradient-to-r from-amber-100 via-amber-300 to-amber-100 bg-clip-text text-transparent [text-shadow:none]"
                    style={{ backgroundSize: "200% 100%" }}
                    animate={{ backgroundPosition: ["0% 50%", "200% 50%"] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                  >
                    access code
                  </motion.span>
                </motion.h1>

                <motion.p
                  variants={rise}
                  className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-slate-100/85"
                >
                  Enter the 6-digit code sent to your registered WhatsApp number and email address.
                </motion.p>
              </div>

              {/* code entry */}
              <form className="relative mt-10" onSubmit={handleSubmit} noValidate>
                <fieldset className="border-0 p-0">
                  <legend className="sr-only">Your 6-digit access code</legend>

                  <motion.div variants={rise}>
                    {/* shake wrapper (error feedback) */}
                    <motion.div
                      animate={shake}
                      role="group"
                      aria-label="6-digit verification code"
                      className="mx-auto flex w-full max-w-xs justify-center gap-2 sm:gap-3"
                    >
                      {code.map((digit, index) => (
                        <input
                          key={index}
                          ref={(element) => {
                            inputs.current[index] = element;
                          }}
                          aria-label={`Digit ${index + 1} of 6`}
                          aria-invalid={Boolean(error)}
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          inputMode="numeric"
                          pattern="[0-9]*"
                          // first box accepts a whole autofilled code (SMS / email autofill)
                          maxLength={index === 0 ? CODE_LENGTH : 1}
                          placeholder="·"
                          value={digit}
                          disabled={isVerified}
                          style={{ transitionDelay: isVerified ? `${index * 70}ms` : "0ms" }}
                          onFocus={(event) => event.target.select()}
                          onChange={(event) => updateCode(index, event.target.value)}
                          onPaste={(event) => handlePaste(event, index)}
                          onKeyDown={(event) => handleKeyDown(event, index)}
                          className={`h-14 min-w-0 flex-1 rounded-xl border bg-white/[0.06] p-0 text-center font-serif text-3xl text-amber-50 caret-amber-300 outline-none transition-[border-color,background-color,box-shadow,color] duration-300 placeholder:text-white/20 focus:border-amber-300 focus:bg-white/10 focus:shadow-[0_0_0_4px_rgba(252,211,77,0.14),0_0_24px_rgba(252,211,77,0.28)] disabled:cursor-not-allowed disabled:border-emerald-300/70 disabled:bg-emerald-300/10 disabled:text-emerald-100 ${
                            error
                              ? "border-red-300/80"
                              : digit
                                ? "border-amber-200/70 bg-amber-200/[0.08]"
                                : "border-white/20"
                          }`}
                        />
                      ))}
                    </motion.div>

                    {/* fill progress */}
                    <div
                      aria-hidden="true"
                      className="mx-auto mt-4 h-0.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10"
                    >
                      <motion.div
                        className="h-full origin-left rounded-full bg-gradient-to-r from-amber-200 to-amber-400"
                        animate={{ scaleX: filled / CODE_LENGTH }}
                        transition={{ type: "spring", stiffness: 160, damping: 20 }}
                      />
                    </div>
                  </motion.div>

                  {/* resend */}
                  <motion.p
                    variants={rise}
                    className="mt-6 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-sm text-slate-100/75"
                  >
                    <span>Didn’t receive your code?</span>
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={remaining > 0 || isVerified}
                      className={`inline-flex items-center gap-2 font-semibold text-amber-200 underline underline-offset-4 transition-colors hover:text-white disabled:cursor-not-allowed disabled:text-white/40 disabled:no-underline ${FOCUS}`}
                    >
                      {remaining > 0 && !isVerified && <ResendRing remaining={remaining} />}
                      {resendLabel(lang, remaining)}
                    </button>
                  </motion.p>
                </fieldset>

                {/* errors and notices */}
                <p
                  role={error ? "alert" : "status"}
                  aria-live="polite"
                  className="mx-auto mt-5 min-h-6 max-w-xs text-sm font-medium"
                >
                  <AnimatePresence mode="wait">
                    {notice && (
                      <motion.span
                        key={notice}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.25 }}
                        className={`block ${error ? "text-red-300" : "text-amber-100"}`}
                      >
                        {notice}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </p>

                {/* success */}
                {isVerified && (
                  <>
                    <motion.p
                      role="status"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                      className="mx-auto mt-2 flex max-w-xs items-center justify-center gap-3 text-left text-sm text-emerald-100"
                    >
                      <Check size={20} strokeWidth={2.5} className="shrink-0 text-emerald-300" aria-hidden="true" />
                      <span>
                        Your account has been successfully verified.
                        <br />
                        Welcome to Lemora Vanam!
                      </span>
                    </motion.p>
                    <SuccessSeal />
                  </>
                )}

                {/* the one main action */}
                <motion.button
                  variants={rise}
                  type="submit"
                  disabled={isSubmitting || isVerified}
                  whileHover={isSubmitting || isVerified ? undefined : { y: -2 }}
                  whileTap={isSubmitting || isVerified ? undefined : { scale: 0.97 }}
                  className={`group relative mt-6 inline-flex w-full max-w-xs items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#18241c] transition-shadow duration-500 [text-shadow:none] disabled:cursor-not-allowed disabled:opacity-70 ${FOCUS} ${
                    ready
                      ? "shadow-[0_16px_40px_-10px_rgba(252,211,77,1)]"
                      : "shadow-[0_12px_28px_-12px_rgba(252,211,77,0.8)]"
                  }`}
                >
                  {/* light sweep */}
                  {!isSubmitting && !isVerified && (
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 bg-white/60 blur-md"
                      style={{ skewX: -18 }}
                      animate={{ x: ["0%", "560%"] }}
                      transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.2, ease: "easeInOut" }}
                    />
                  )}

                  {isSubmitting && (
                    <span
                      className="relative h-4 w-4 animate-spin rounded-full border-2 border-[#18241c]/30 border-t-[#18241c]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative">
                    {isSubmitting ? "VERIFYING..." : isVerified ? "VERIFIED" : "VERIFY & CONTINUE"}
                  </span>
                  {!isSubmitting && !isVerified && (
                    <span
                      className="relative transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  )}
                </motion.button>
              </form>

              <motion.p
                variants={rise}
                className="relative mt-10 text-[10px] tracking-[0.25em] text-slate-300/60"
              >
                SECURE • PRIVATE • JUST FOR YOU
              </motion.p>
            </motion.section>
          </div>
        </motion.div>
      </main>
    </MotionConfig>
  );
}