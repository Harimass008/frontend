import { useEffect, useRef, useState } from "react";
import { Check, ShieldCheck } from "lucide-react";
import background from "../assets/background.png";
import { useLang } from "../i18n/context";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;
const REVEAL_DELAYS = {
  100: "delay-[100ms]",
  200: "delay-[200ms]",
  300: "delay-[300ms]",
  400: "delay-[400ms]",
  500: "delay-[500ms]",
  600: "delay-[600ms]",
  900: "delay-[900ms]",
  1100: "delay-[1100ms]",
};
const INPUT_DELAYS = [
  "delay-[700ms]",
  "delay-[770ms]",
  "delay-[840ms]",
  "delay-[910ms]",
  "delay-[980ms]",
  "delay-[1050ms]",
];

export default function AccessCodeVerification({
  onVerify,
  onResend,
  backgroundImage = background,
}) {
  const [code, setCode] = useState(Array(CODE_LENGTH).fill(""));
  const [remaining, setRemaining] = useState(RESEND_SECONDS);
  const { lang } = useLang();
  const resendLabel =
    lang === "ta"
      ? `குறியீட்டை மீண்டும் அனுப்பு${remaining > 0 ? ` (${remaining} வி)` : ""}`
      : `Resend Code${remaining > 0 ? ` (${remaining}s)` : ""}`;
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [mounted, setMounted] = useState(false);
  const inputs = useRef([]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (remaining === 0) return undefined;
    const timer = window.setTimeout(() => setRemaining((v) => v - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  const updateCode = (startIndex, value) => {
    const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH - startIndex);
    if (!digits) return;

    setCode((current) => {
      const next = [...current];
      digits.split("").forEach((digit, offset) => {
        next[startIndex + offset] = digit;
      });
      return next;
    });
    setError("");
    setMessage("");
    inputs.current[Math.min(startIndex + digits.length, CODE_LENGTH - 1)]?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = code.join("");
    if (value.length !== CODE_LENGTH) {
      setError("Please enter all 6 digits to continue.");
      inputs.current[code.findIndex((d) => !d)]?.focus();
      return;
    }

    if (!onVerify) {
      setMessage("Connect your verification service to validate this code.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setMessage("");
    try {
      await onVerify(value);
      setIsVerified(true);
    } catch (verificationError) {
      setError(verificationError.message || "We couldn't verify that code. Please try again.");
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

    setError("");
    setMessage("");
    try {
      await onResend();
      setCode(Array(CODE_LENGTH).fill(""));
      setRemaining(RESEND_SECONDS);
      inputs.current[0]?.focus();
      setMessage("A new verification code has been sent.");
    } catch (resendError) {
      setError(resendError.message || "We couldn't resend your code. Please try again.");
    }
  };

  // Simple fade-up used for every block, staggered by delay
  const fadeUp = (delay) => ({
    className: `transition-all duration-700 ease-out ${REVEAL_DELAYS[delay] || ""} ${
      mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
    }`,
  });

  return (
    <main className="relative isolate flex min-h-screen w-full max-w-full items-center justify-center overflow-x-hidden bg-slate-950 px-4 py-8 text-white">
      <img
        src={backgroundImage}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 z-0 h-full w-full object-cover object-center transition-transform duration-[20000ms] ease-out ${
          mounted ? "scale-110" : "scale-100"
        }`}
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-br from-slate-950/75 via-slate-950/65 to-slate-950/85"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute -right-32 -top-32 z-0 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl motion-safe:animate-pulse" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 z-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl motion-safe:animate-pulse" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -right-32 top-8 h-96 w-[34rem] rotate-[-24deg] rounded-[50%] border border-amber-200/25 motion-safe:animate-[spin_55s_linear_infinite]" />
        <div className="absolute -bottom-48 -left-32 h-96 w-[36rem] rotate-[18deg] rounded-[50%] border border-amber-200/20 motion-safe:animate-[spin_65s_linear_infinite]" />
      </div>

      <section
        className={`relative z-10 mx-auto w-full min-w-0 max-w-[26rem] rounded-3xl border border-amber-100/20 bg-slate-950/40 px-6 py-9 shadow-[0_30px_90px_rgba(0,0,0,0.55)] backdrop-blur-2xl transition-all duration-1000 ease-out sm:px-10 ${
          mounted ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
        aria-labelledby="otp-heading"
      >
        <header className={`flex items-center justify-between ${fadeUp(100).className}`}>
          <a
            className="text-[10px] font-semibold tracking-[0.28em] text-amber-200 transition-opacity hover:opacity-70"
            href="/"
            aria-label="Lemora Vanam home"
          >
            LEMORA VANAM
          </a>
          <span className="flex items-center gap-2 rounded-full border border-emerald-200/20 bg-emerald-300/10 px-3 py-1.5 text-[9px] font-medium tracking-[0.16em] text-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.8)]" />
            SECURE
          </span>
        </header>

        <div className="mt-9">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200/30 bg-amber-100/10 text-amber-100 shadow-[0_0_30px_rgba(251,191,36,0.12)] ${fadeUp(200).className}`}
            aria-hidden="true"
          >
            <ShieldCheck size={20} strokeWidth={1.5} />
          </div>

          <p
            className={`mt-5 text-[10px] font-semibold tracking-[0.26em] text-amber-200 fx-text-glow ${fadeUp(300).className}`}
          >
            ACCESS CODE VERIFICATION
          </p>
          <h1
            id="otp-heading"
            className={`mt-3 font-serif text-3xl font-medium leading-tight text-white sm:text-[2.1rem] fx-text-glow ${fadeUp(400).className}`}
          >
            Verify Your
            <br />
            Access Code
          </h1>
          <p
            className={`mt-4 max-w-xs text-sm leading-relaxed text-slate-200/75 ${fadeUp(500).className}`}
          >
            Enter the 6-digit code sent to your registered WhatsApp number and email address.
          </p>
        </div>

        <form className="mt-8" onSubmit={handleSubmit} noValidate>
          <fieldset className="border-0 p-0">
            <legend
              className={`mb-4 w-full text-[10px] font-semibold tracking-[0.22em] text-slate-200/70 ${fadeUp(600).className}`}
            >
              YOUR 6-DIGIT ACCESS CODE
            </legend>

            <div className="mx-auto flex w-full max-w-[20rem] justify-center gap-2 sm:gap-2.5" role="group" aria-label="6-digit verification code">
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputs.current[index] = element;
                  }}
                  aria-label={`Digit ${index + 1} of 6`}
                  aria-invalid={Boolean(error)}
                  data-filled={Boolean(digit)}
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(event) => updateCode(index, event.target.value)}
                  onPaste={(event) => {
                    event.preventDefault();
                    updateCode(index, event.clipboardData.getData("text"));
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Backspace" && !code[index] && index > 0) {
                      inputs.current[index - 1]?.focus();
                    } else if (event.key === "ArrowLeft" && index > 0) {
                      inputs.current[index - 1]?.focus();
                    } else if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
                      inputs.current[index + 1]?.focus();
                    }
                  }}
                  disabled={isVerified}
                  className={`h-12 min-w-0 max-w-11 flex-1 rounded-xl border bg-white/10 text-center text-lg font-medium text-white caret-white outline-none transition-all duration-300 focus:-translate-y-0.5 focus:border-cyan-200 focus:bg-cyan-300/15 focus:ring-2 focus:ring-cyan-200/20 disabled:cursor-not-allowed disabled:border-emerald-300/60 disabled:bg-emerald-300/10 sm:h-14 ${
                    mounted ? "" : INPUT_DELAYS[index]
                  } ${
                    mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                  } ${
                    error ? "border-red-300/70" : digit ? "border-amber-200/70" : "border-white/25"
                  }`}
                />
              ))}
            </div>

            <div
              className={`mt-5 text-center text-xs text-slate-200/65 ${fadeUp(900).className}`}
            >
              Didn’t receive your code?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={remaining > 0 || isVerified}
                className="font-semibold text-amber-200 underline-offset-4 transition-colors hover:text-white hover:underline disabled:cursor-not-allowed disabled:text-white/40 disabled:no-underline"
              >
                {resendLabel}
              </button>
            </div>
          </fieldset>

          {/* Error / message */}
          <div
            className={`grid transition-all duration-500 ease-out ${
              error || message ? "mt-4 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              {error && (
                <p className="rounded-xl border border-red-300/30 bg-red-500/15 px-4 py-2.5 text-sm text-red-100" role="alert">
                  {error}
                </p>
              )}
              {message && !error && (
                <p className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white/90" role="status">
                  {message}
                </p>
              )}
            </div>
          </div>

          {/* Success */}
          <div
            className={`grid transition-all duration-700 ease-out ${
              isVerified ? "mt-4 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div
                className="flex items-center justify-center gap-3 rounded-xl border border-emerald-300/30 bg-emerald-400/15 px-4 py-3 text-left text-sm text-emerald-50"
                role="status"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-300 text-emerald-950">
                  <Check size={15} strokeWidth={2.5} />
                </span>
                <span>
                  Your account has been successfully verified.
                  <br />
                  Welcome to Lemora Vanam!
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isVerified}
              className={`group mt-7 flex w-full items-center justify-center gap-2 rounded-full border border-cyan-100/30 bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-500 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-white shadow-lg shadow-cyan-950/40 transition-all duration-300 hover:-translate-y-0.5 hover:from-blue-500 hover:via-cyan-500 hover:to-teal-400 hover:shadow-cyan-500/20 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-none motion-safe:animate-pulse ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            } ${mounted ? "" : "delay-[1000ms]"}`}
          >
            {isSubmitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900" />
            )}
            <span>{isSubmitting ? "VERIFYING..." : isVerified ? "VERIFIED" : "VERIFY & CONTINUE"}</span>
            {!isSubmitting && !isVerified && (
              <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                →
              </span>
            )}
          </button>
        </form>

        <p
          className={`mt-8 text-center text-[9px] tracking-[0.25em] text-slate-300/45 ${fadeUp(1100).className}`}
        >
          SECURE • PRIVATE • JUST FOR YOU
        </p>
      </section>
    </main>
  );
}