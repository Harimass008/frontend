import { useEffect, useRef, useState } from "react";
import { Check, ShieldCheck } from "lucide-react";
import background from "../assets/background.png";
import { useLang } from "../i18n/context";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;
const EMPTY_CODE = Array(CODE_LENGTH).fill("");

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300";

export default function AccessCodeVerification({
  onVerify,
  onResend,
  backgroundImage = background,
}) {
  const [code, setCode] = useState(EMPTY_CODE);
  const [remaining, setRemaining] = useState(RESEND_SECONDS);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [mounted, setMounted] = useState(false);
  const inputs = useRef([]);
  const { lang } = useLang();

  const resendLabel =
    lang === "ta"
      ? `குறியீட்டை மீண்டும் அனுப்பு${remaining > 0 ? ` (${remaining} வி)` : ""}`
      : `Resend code${remaining > 0 ? ` (${remaining}s)` : ""}`;

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (remaining === 0) return undefined;
    const timer = window.setTimeout(() => setRemaining((v) => v - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  const clearNotices = () => {
    setError("");
    setMessage("");
  };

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
    clearNotices();
    inputs.current[Math.min(startIndex + digits.length, CODE_LENGTH - 1)]?.focus();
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
    clearNotices();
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

    clearNotices();
    try {
      await onResend();
      setCode(EMPTY_CODE);
      setRemaining(RESEND_SECONDS);
      inputs.current[0]?.focus();
      setMessage("A new verification code has been sent.");
    } catch (resendError) {
      setError(resendError.message || "We couldn't resend your code. Please try again.");
    }
  };

  // staggered fade-up: opacity + transform only
  const reveal = (delay = 0) => ({
    className: `transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
      mounted ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
    }`,
    style: { transitionDelay: `${delay}ms` },
  });

  const notice = error || message;

  return (
    <main className="relative isolate flex min-h-screen w-full max-w-full items-center justify-center overflow-x-hidden bg-[#040d0b] px-5 py-10 text-white">
      {/* background: one slow zoom, one dark vignette, nothing else */}
      <img
        src={backgroundImage}
        alt=""
        aria-hidden="true"
        decoding="async"
        className={`absolute inset-0 -z-10 h-full w-full object-cover object-center transition-transform duration-[20000ms] ease-out motion-reduce:transition-none ${
          mounted ? "scale-110" : "scale-100"
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(4,13,11,0.82)_0%,rgba(4,13,11,0.7)_45%,rgba(4,13,11,0.9)_100%)]"
      />

      <section
        aria-labelledby="otp-heading"
        className="relative mx-auto w-full min-w-0 max-w-md text-center [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]"
      >
        {/* top line */}
        <header
          {...reveal(100)}
          className={`flex items-center justify-between ${reveal(100).className}`}
        >
          <a
            href="/"
            aria-label="Lemora Vanam home"
            className={`text-[11px] font-semibold tracking-[0.3em] text-amber-200 transition-opacity hover:opacity-70 ${FOCUS}`}
          >
            LEMORA VANAM
          </a>
          <span className="flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
            SECURE
          </span>
        </header>
        <span
          aria-hidden="true"
          className={`mt-4 block h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent ${reveal(200).className}`}
          style={reveal(200).style}
        />

        {/* heading */}
        <div className="mt-12">
          <ShieldCheck
            size={30}
            strokeWidth={1.4}
            aria-hidden="true"
            className={`mx-auto text-amber-300 ${reveal(250).className}`}
            style={reveal(250).style}
          />
          <p
            className={`mt-5 text-[11px] font-semibold tracking-[0.28em] text-amber-200 ${reveal(300).className}`}
            style={reveal(300).style}
          >
            ACCESS CODE VERIFICATION
          </p>
          <h1
            id="otp-heading"
            className={`mt-3 font-serif text-4xl font-medium leading-tight text-white sm:text-5xl ${reveal(400).className}`}
            style={reveal(400).style}
          >
            Verify your
            <br />
            access code
          </h1>
          <p
            className={`mx-auto mt-4 max-w-xs text-sm leading-relaxed text-slate-100/85 ${reveal(500).className}`}
            style={reveal(500).style}
          >
            Enter the 6-digit code sent to your registered WhatsApp number and email address.
          </p>
        </div>

        {/* code entry */}
        <form className="mt-12" onSubmit={handleSubmit} noValidate>
          <fieldset className="border-0 p-0">
            <legend className="sr-only">Your 6-digit access code</legend>

            <div
              role="group"
              aria-label="6-digit verification code"
              className={`mx-auto flex w-full max-w-xs justify-center gap-3 sm:gap-4 ${reveal(600).className}`}
              style={reveal(600).style}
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
                  maxLength={1}
                  value={digit}
                  disabled={isVerified}
                  onFocus={(event) => event.target.select()}
                  onChange={(event) => updateCode(index, event.target.value)}
                  onPaste={(event) => {
                    event.preventDefault();
                    updateCode(index, event.clipboardData.getData("text"));
                  }}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className={`h-14 min-w-0 flex-1 border-0 border-b-2 bg-transparent p-0 text-center font-serif text-3xl text-amber-50 caret-amber-300 outline-none transition-colors duration-300 placeholder:text-white/20 focus:border-amber-300 disabled:cursor-not-allowed disabled:border-emerald-300 disabled:text-emerald-100 ${
                    error ? "border-red-300" : digit ? "border-amber-200/80" : "border-white/30"
                  }`}
                />
              ))}
            </div>

            {/* resend */}
            <p
              className={`mt-6 text-sm text-slate-100/75 ${reveal(800).className}`}
              style={reveal(800).style}
            >
              Didn’t receive your code?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={remaining > 0 || isVerified}
                className={`font-semibold text-amber-200 underline underline-offset-4 transition-colors hover:text-white disabled:cursor-not-allowed disabled:text-white/40 disabled:no-underline ${FOCUS}`}
              >
                {resendLabel}
              </button>
            </p>
          </fieldset>

          {/* errors and notices: plain text, no box */}
          <p
            role={error ? "alert" : "status"}
            aria-live="polite"
            className={`mx-auto mt-5 min-h-6 max-w-xs text-sm font-medium ${
              error ? "text-red-300" : "text-amber-100"
            }`}
          >
            {notice}
          </p>

          {/* success */}
          {isVerified && (
            <p
              role="status"
              className="mx-auto mt-2 flex max-w-xs items-center justify-center gap-3 text-left text-sm text-emerald-100"
            >
              <Check size={20} strokeWidth={2.5} className="shrink-0 text-emerald-300" aria-hidden="true" />
              <span>
                Your account has been successfully verified.
                <br />
                Welcome to Lemora Vanam!
              </span>
            </p>
          )}

          {/* the one main action */}
          <button
            type="submit"
            disabled={isSubmitting || isVerified}
            className={`group mt-6 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-[#18241c] [text-shadow:none] shadow-[0_12px_28px_-12px_rgba(252,211,77,0.8)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-12px_rgba(252,211,77,0.95)] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 ${FOCUS} ${
              reveal(900).className
            }`}
            style={reveal(900).style}
          >
            {isSubmitting && (
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-[#18241c]/30 border-t-[#18241c]"
                aria-hidden="true"
              />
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
          className={`mt-12 text-[10px] tracking-[0.25em] text-slate-300/60 ${reveal(1000).className}`}
          style={reveal(1000).style}
        >
          SECURE • PRIVATE • JUST FOR YOU
        </p>
      </section>
    </main>
  );
}