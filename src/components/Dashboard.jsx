
import React, {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";
import { Check, ChevronDown, Copy, UserRound, X } from "lucide-react";
import dashboard from "../assets/dashboard.png";
import { formatAddress, loadAddresses } from "../data/delivery";

/* =====================================================
   SETTINGS
===================================================== */

const PLAN = {
  name: "Lemora Premium Membership",
  amount: 999,
  period: "/ Year",
};

const REFERRAL_PAGE = "/referral";
const ACCOUNT_PAGE = "/account";

/* Lightweight profile data for the dashboard header menu.
   Swap these values for the signed-in user when the API is ready. */
const PROFILE = {
  name: "Demo Member",
  email: "demo@lemoravanam.com",
  initials: "DM",
  memberId: "LV-2026-0421",
  joined: "12 Feb 2026",
  renews: "12 Feb 2027",
  referralCode: "LEMORA2026",
  status: "Active",
};

const BASE_SCALE = 1.1;
const ZOOM_RANGE = 0.1;
const PAN = 3;
const SMOOTH = 0.08;
const GLOW = 180;

const IMAGE_SHADE =
  "linear-gradient(rgba(5,13,11,.2), rgba(5,13,11,.4))";

const BENEFITS = [
  "Access to product information",
  "Personalized wellness questionnaire",
  "Nutrition-related product guidance",
  "Member account access",
  "Purchase code access after approval",
];

const TERMS = [
  "Membership details and validity",
  "Payment confirmation conditions",
  "Subscription terms",
  "Refund and cancellation policy",
  "Purchase code approval process",
  "Privacy and user information policy",
];

/* =====================================================
   TAILWIND CLASSES
===================================================== */

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

const BENEFIT_CLS =
  "group/item flex items-center gap-3 border border-amber-200/15 bg-black/30 px-4 py-2.5 text-sm text-[#f5e7c8] backdrop-blur-[2px] transition-all duration-300 hover:translate-x-2 hover:border-amber-300/60 hover:bg-black/50 hover:shadow-[0_0_18px_rgba(223,183,109,0.18)]";

const TICK_CLS =
  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-300/60 text-[10px] text-amber-300 transition-all duration-300 group-hover/item:scale-110 group-hover/item:bg-amber-300 group-hover/item:text-[#18241c]";

const TERM_CLS =
  "group/term flex items-start gap-2.5 border border-amber-200/15 bg-white/[0.04] px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300/60 hover:bg-white/[0.08]";

const STAR_CLS =
  "text-amber-300 transition-transform duration-500 group-hover/term:rotate-180";

const INFO_CARD_CLS =
  "border border-amber-200/30 bg-white/[0.05] p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/70 hover:shadow-[0_10px_30px_rgba(223,183,109,0.15)]";

/* =====================================================
   BACKGROUND ORBS
===================================================== */

const ORBS = [
  {
    left: "-8%",
    top: "-10%",
    size: 620,
    color: "rgba(223,183,109,.22)",
    anim: "drift1",
    dur: 22,
  },
  {
    left: "55%",
    top: "-5%",
    size: 560,
    color: "rgba(46,125,100,.32)",
    anim: "drift2",
    dur: 26,
  },
  {
    left: "10%",
    top: "55%",
    size: 600,
    color: "rgba(46,125,100,.28)",
    anim: "drift3",
    dur: 30,
    extra: true,
  },
  {
    left: "60%",
    top: "58%",
    size: 520,
    color: "rgba(241,214,157,.18)",
    anim: "drift4",
    dur: 24,
    extra: true,
  },
];

const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37) % 100,
  dur: 8 + (i % 7),
  delay: (i % 10) * 0.6,
  extra: i >= 12,
}));

const SPARKLES = Array.from({ length: 10 }, (_, i) => ({
  left: (i * 29 + 8) % 96,
  top: (i * 47 + 5) % 94,
  size: 2 + (i % 3),
  dur: 2.5 + (i % 4) * 0.7,
  delay: i * 0.45,
}));

/* =====================================================
   REDUCED MOTION
===================================================== */

const reducedMotionQuery =
  typeof window !== "undefined"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

/* =====================================================
   POINTER EFFECTS
===================================================== */

function usePointerFx(mainRef, bgRef, panelRef, glowRef) {
  useEffect(() => {
    const main = mainRef.current;
    const bg = bgRef.current;
    const panel = panelRef.current;
    const glow = glowRef.current;

    if (!main || !bg || !panel || !glow) return;

    if (
      window.matchMedia("(pointer: coarse)").matches ||
      reducedMotionQuery?.matches
    ) {
      return;
    }

    let tx = 0;
    let ty = 0;
    let ts = BASE_SCALE;
    let tgx = 0;
    let tgy = 0;
    let tgo = 0;

    let x = 0;
    let y = 0;
    let s = BASE_SCALE;
    let gx = 0;
    let gy = 0;
    let go = 0;

    let mx = 0;
    let my = 0;

    let raf = 0;
    let seen = false;

    let mainRect = null;
    let panelRect = null;

    const invalidate = () => {
      mainRect = null;
      panelRect = null;
    };

    const tick = () => {
      x += (tx - x) * SMOOTH;
      y += (ty - y) * SMOOTH;
      s += (ts - s) * SMOOTH;

      gx += (tgx - gx) * 0.12;
      gy += (tgy - gy) * 0.12;
      go += (tgo - go) * 0.12;

      bg.style.transform =
        `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${s.toFixed(4)})`;

      glow.style.transform =
        `translate3d(${(gx - GLOW / 2).toFixed(1)}px, ${(gy - GLOW / 2).toFixed(1)}px, 0)`;

      glow.style.opacity = go.toFixed(3);

      panel.style.setProperty("--mx", `${mx.toFixed(0)}px`);
      panel.style.setProperty("--my", `${my.toFixed(0)}px`);

      const settled =
        Math.abs(tx - x) < 0.001 &&
        Math.abs(ty - y) < 0.001 &&
        Math.abs(ts - s) < 0.0001 &&
        Math.abs(tgx - gx) < 0.1 &&
        Math.abs(tgy - gy) < 0.1 &&
        Math.abs(tgo - go) < 0.002;

      raf = settled ? 0 : requestAnimationFrame(tick);
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;

      mainRect ||= main.getBoundingClientRect();
      panelRect ||= panel.getBoundingClientRect();

      const nx =
        ((e.clientX - mainRect.left) / mainRect.width - 0.5) * 2;

      const ny =
        ((e.clientY - mainRect.top) / mainRect.height - 0.5) * 2;

      const d = Math.min(1, Math.hypot(nx, ny));

      tx = -nx * PAN;
      ty = -ny * PAN;
      ts = BASE_SCALE + ZOOM_RANGE * (1 - d);

      tgx = e.clientX - mainRect.left;
      tgy = e.clientY - mainRect.top;
      tgo = 1;

      if (!seen) {
        gx = tgx;
        gy = tgy;
        seen = true;
      }

      mx = e.clientX - panelRect.left;
      my = e.clientY - panelRect.top;

      start();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      ts = BASE_SCALE;
      tgo = 0;
      seen = false;
      start();
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(invalidate)
        : null;

    ro?.observe(panel);

    main.addEventListener("pointermove", onMove, {
      passive: true,
    });

    main.addEventListener("pointerleave", onLeave);

    window.addEventListener("scroll", invalidate, {
      passive: true,
      capture: true,
    });

    window.addEventListener("resize", invalidate, {
      passive: true,
    });

    return () => {
      main.removeEventListener("pointermove", onMove);
      main.removeEventListener("pointerleave", onLeave);

      window.removeEventListener("scroll", invalidate, {
        capture: true,
      });

      window.removeEventListener("resize", invalidate);

      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [mainRef, bgRef, panelRef, glowRef]);
}

/* =====================================================
   MAGNETIC BUTTON
===================================================== */

function useMagnet() {
  const ref = useRef(null);

  const onPointerMove = useCallback((e) => {
    const el = ref.current;

    if (
      !el ||
      e.pointerType !== "mouse" ||
      reducedMotionQuery?.matches
    ) {
      return;
    }

    const r = el.getBoundingClientRect();

    el.style.setProperty(
      "--bx",
      `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(1)}px`
    );

    el.style.setProperty(
      "--by",
      `${(((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(1)}px`
    );
  }, []);

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;

    el.style.setProperty("--bx", "0px");
    el.style.setProperty("--by", "0px");
  }, []);

  return {
    ref,
    onPointerMove,
    onPointerLeave,
  };
}

/* =====================================================
   ANIMATED TITLE
===================================================== */

const AnimatedTitle = memo(function AnimatedTitle({ text }) {
  let n = 0;

  const words = text.split(" ");

  return (
    <>
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
          <span className="inline-block whitespace-nowrap">
            {word.split("").map((ch, ci) => (
              <span
                key={ci}
                className="inline-block"
                style={{
                  animation: `letter .6s cubic-bezier(.2,.8,.2,1) ${
                    0.3 + n++ * 0.04
                  }s backwards`,
                }}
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

/* =====================================================
   COUNT UP
===================================================== */

const CountUp = memo(function CountUp({
  to,
  delay = 600,
  duration = 1300,
}) {
  const [value, setValue] = useState(to);

  useEffect(() => {
    if (reducedMotionQuery?.matches) return;

    let raf = 0;
    let startTime = 0;

    setValue(0);

    const step = (now) => {
      startTime ||= now;

      const p = Math.min(1, (now - startTime) / duration);

      setValue(
        Math.round(to * (1 - Math.pow(1 - p, 3)))
      );

      if (p < 1) {
        raf = requestAnimationFrame(step);
      }
    };

    const id = setTimeout(() => {
      raf = requestAnimationFrame(step);
    }, delay);

    return () => {
      clearTimeout(id);
      cancelAnimationFrame(raf);
    };
  }, [to, delay, duration]);

  return <>{value.toLocaleString("en-IN")}</>;
});

/* =====================================================
   MAIN DASHBOARD
===================================================== */

export default function Dashboard() {
  const mainRef = useRef(null);
  const bgRef = useRef(null);
  const panelRef = useRef(null);
  const glowRef = useRef(null);

  const timer = useRef(0);
  const shakeTimer = useRef(0);
  const navTimer = useRef(0);
  const profileRef = useRef(null);
  const profileBtnRef = useRef(null);
  const profileTimer = useRef(0);

  const magnet = useMagnet();
  const navigate = useNavigate();

  const [leaving, setLeaving] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [needAgree, setNeedAgree] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileCopied, setProfileCopied] = useState(false);
  const [delivery] = useState(() => {
    const list = loadAddresses();
    return list.find((a) => a.isDefault) ?? list[0];
  });

  const [status, setStatus] = useState("idle");
  const [rip, setRip] = useState(null);

  useLayoutEffect(() => {
    const scrollElement = document.scrollingElement;

    if (scrollElement) {
      scrollElement.scrollTop = 0;
    }
  }, []);

  usePointerFx(mainRef, bgRef, panelRef, glowRef);

  useEffect(() => {
    return () => {
      clearTimeout(timer.current);
      clearTimeout(shakeTimer.current);
      clearTimeout(navTimer.current);
      clearTimeout(profileTimer.current);
    };
  }, []);

  /* PROFILE MENU */

  useEffect(() => {
    if (!profileOpen) return;

    const onPointerDown = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        profileBtnRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [profileOpen]);

  const copyProfileCode = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.referralCode);
      }
    } catch {
      /* Clipboard may be blocked - the code is still visible. */
    }

    setProfileCopied(true);
    clearTimeout(profileTimer.current);
    profileTimer.current = setTimeout(() => setProfileCopied(false), 1800);
  };

  /* PAYMENT */

  const handleProceed = () => {
    if (status !== "idle") return;

    if (!agreed) {
      setNeedAgree(true);
      setShaking(true);

      clearTimeout(shakeTimer.current);

      shakeTimer.current = setTimeout(() => {
        setShaking(false);
      }, 480);

      return;
    }

    // Replace with your actual payment API.
    setStatus("loading");

    timer.current = setTimeout(() => {
      setStatus("done");
    }, 1400);
  };

  /* REFERRAL */

  const handleReferral = () => {
    if (leaving) return;

    if (reducedMotionQuery?.matches) {
      navigate(REFERRAL_PAGE);
      return;
    }

    setLeaving(true);

    navTimer.current = setTimeout(() => {
      navigate(REFERRAL_PAGE);
    }, 450);
  };

  /* RIPPLE */

  const onButtonDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();

    setRip({
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      k: e.timeStamp,
    });
  };

  const clearRipple = useCallback(() => {
    setRip(null);
  }, []);

  /* =====================================================
     JSX
  ===================================================== */

  return (
    <main
      ref={mainRef}
      className={`fx relative isolate min-h-screen w-full max-w-full bg-black transition-opacity duration-500 ease-in lg:h-screen lg:min-h-[640px] lg:overflow-hidden ${
        leaving
          ? "pointer-events-none opacity-0"
          : "opacity-100"
      }`}
    >
      {/* ==========================================
          BACKGROUND IMAGE
      ========================================== */}

      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden will-change-transform scale-[1.1] lg:absolute"
      >
        <div className="amb h-full w-full animate-bg-zoom will-change-transform">
          <img
            src={dashboard}
            alt=""
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className="h-full w-full object-cover object-center"
          />

          <div
            className="absolute inset-0"
            style={{
              background: IMAGE_SHADE,
            }}
          />
        </div>

        {/* AMBIENT ORBS */}

        {ORBS.map((o, i) => (
          <span
            key={i}
            className={`amb absolute rounded-full will-change-transform ${
              o.extra ? "hidden sm:block" : ""
            }`}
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

      {/* LEFT SIDE SHADE */}

      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-black/60 via-black/25 to-black/5" />

      {/* ==========================================
          FLOATING PARTICLES
      ========================================== */}

      <div
        aria-hidden="true"
        className="amb-hide pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {PARTICLES.map(({ left, dur, delay, extra }, i) => (
          <span
            key={i}
            className={`absolute bottom-[-10px] h-[3px] w-[3px] rounded-full bg-amber-200 opacity-0 shadow-[0_0_12px_3px_rgba(255,210,120,0.5)] will-change-transform ${
              extra ? "hidden md:block" : ""
            }`}
            style={{
              left: `${left}%`,
              animation: `float ${dur}s linear ${delay}s 1 both`,
            }}
          />
        ))}
      </div>

      {/* ==========================================
          CURSOR GLOW
      ========================================== */}

      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 -z-10 h-[180px] w-[180px] rounded-full opacity-0 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(241,214,157,.14), transparent 65%)",
        }}
      />

      {/* ==========================================
          MAIN GRID
      ========================================== */}

      <div className="grid w-full min-w-0 grid-cols-1 overflow-x-clip lg:h-full lg:overflow-y-auto lg:grid-cols-[1.1fr_1fr]">

        {/* ========================================
            LEFT SECTION
        ======================================== */}

        <section className="flex min-w-0 flex-col justify-start px-8 py-10 lg:justify-center lg:px-14 xl:px-24">

          {/* EMBLEM */}

          <span
            aria-hidden="true"
            className="amb relative mb-3 inline-block w-fit animate-emblem text-3xl text-amber-300"
          >
            ✦

            <span className="amb absolute inset-0 animate-emblem-glow text-amber-300 blur-[6px]">
              ✦
            </span>
          </span>

          {/* BRAND */}

          <p className="animate-rise text-[10px] tracking-[5px] text-amber-200 [animation-delay:250ms]">
            LEMORA VANAM
          </p>

          {/* MAIN TITLE */}

          <h1
            className="mt-4 max-w-xl font-cinzel text-4xl font-bold leading-tight text-[#f5e7c8] xl:text-5xl 2xl:text-6xl fx-text-hero"
            style={{
              perspective: 600,
            }}
          >
            <span className="sr-only">
              Become a Part of Lemora Vanam
            </span>

            <span aria-hidden="true">
              <AnimatedTitle text="Become a Part of Lemora Vanam" />
            </span>
          </h1>

          {/* DESCRIPTION */}

          <p className="mt-4 max-w-lg animate-rise text-sm leading-7 text-stone-200 [animation-delay:1200ms] xl:text-base">
            Join our wellness community and take the next step
            towards a more informed approach to everyday nutrition.
          </p>

          {/* DECORATIVE DIVIDER */}

          <div
            className="mt-7 flex w-fit items-center gap-4 text-amber-300"
            aria-hidden="true"
          >
            <span className="h-px w-16 origin-right animate-grow bg-amber-300/50 [animation-delay:1300ms]" />

            <span className="animate-pop [animation-delay:1500ms]">
              ✧
            </span>

            <span className="h-px w-16 origin-left animate-grow bg-amber-300/50 [animation-delay:1300ms]" />
          </div>

          {/* BENEFITS TITLE */}

          <h2 className="mb-4 mt-7 animate-rise text-xs tracking-[3px] text-amber-300 [animation-delay:1400ms]">
            YOUR MEMBERSHIP INCLUDES
          </h2>

          {/* BENEFITS LIST */}

          <ul className="max-w-xl space-y-2.5">
            {BENEFITS.map((text, i) => {
              const delay = 1.5 + i * 0.1;

              return (
                <li
                  key={text}
                  className={`${BENEFIT_CLS} animate-field-in`}
                  style={{
                    animationDelay: `${delay}s`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className={`${TICK_CLS} animate-pop`}
                    style={{
                      animationDelay: `${delay + 0.35}s`,
                    }}
                  >
                    ✓
                  </span>

                  {text}
                </li>
              );
            })}
          </ul>
        </section>

        {/* ========================================
            RIGHT SECTION
        ======================================== */}

        <section
          ref={panelRef}
          className="group/card relative flex min-w-0 flex-col justify-start overflow-clip bg-[#0c201c]/35 px-8 py-10 shadow-[-25px_0_80px_rgba(0,0,0,0.5)] backdrop-blur-xl lg:justify-center lg:overflow-clip lg:px-12 xl:px-16"
          style={{
            animation:
              status === "done"
                ? "panelglow 1.6s ease-in-out 1"
                : "slide-in .9s cubic-bezier(.2,.8,.2,1) backwards",
          }}
        >
          {/* GOLD EDGE */}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-px bg-gradient-to-b from-transparent via-amber-300/60 to-transparent lg:block"
          />

          {/* CURSOR SPOTLIGHT */}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
            style={{
              background:
                "radial-gradient(90px circle at var(--mx, 50%) var(--my, 50%), rgba(241,214,157,.12), transparent 60%)",
            }}
          />

          {/* SPARKLES */}

          {SPARKLES.map((s, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="amb-hide pointer-events-none absolute rounded-full bg-amber-200 shadow-[0_0_8px_2px_rgba(255,210,120,.6)]"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                width: s.size,
                height: s.size,
                animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          ))}

          {/* TOP SWEEP */}

          <span
            aria-hidden="true"
            className="amb pointer-events-none absolute left-0 top-0 h-px w-1/3 animate-sweep bg-gradient-to-r from-transparent via-amber-200 to-transparent"
          />

          {/* ======================================
              MEMBERSHIP INFORMATION
          ====================================== */}

          <div
            className="relative grid animate-rise gap-4 sm:grid-cols-2"
            style={{
              animationDelay: "0.5s",
            }}
          >
            {/* PLAN CARD */}

            <div className={INFO_CARD_CLS}>
              <h2 className="text-[10px] tracking-[3px] text-amber-200 fx-text-glow">
                MEMBERSHIP PLAN
              </h2>

              <p className="mt-2 font-cinzel text-lg font-bold text-[#f5e7c8] fx-text-glow">
                {PLAN.name}
              </p>
            </div>

            {/* AMOUNT CARD */}

            <div className={INFO_CARD_CLS}>
              <h2 className="text-[10px] tracking-[3px] text-amber-200 fx-text-glow">
                SUBSCRIPTION AMOUNT
              </h2>

              <p className="amb mt-2 animate-shimmer bg-gradient-to-r from-[#fff3c4] via-[#e9b95a] to-[#fff3c4] bg-[length:200%_100%] bg-clip-text font-cinzel text-2xl font-bold text-transparent">
                <span className="sr-only">
                  ₹{PLAN.amount.toLocaleString("en-IN")} {PLAN.period}
                </span>

                <span aria-hidden="true">
                  ₹<CountUp to={PLAN.amount} /> {PLAN.period}
                </span>
              </p>
            </div>
          </div>

          {/* ======================================
              TERMS AND CONDITIONS
          ====================================== */}

          <div className="relative mt-7">
            <h2 className="animate-rise text-xs tracking-[3px] text-amber-300 [animation-delay:700ms]">
              PAYMENT TERMS &amp; CONDITIONS
            </h2>

            <p className="mt-2 animate-rise text-xs leading-6 text-stone-300 [animation-delay:800ms]">
              Please review the membership and payment conditions
              before proceeding.
            </p>

            <ul className="mt-4 grid gap-2.5 text-sm text-[#f5e7c8] sm:grid-cols-2">
              {TERMS.map((text, i) => (
                <li
                  key={text}
                  className={`${TERM_CLS} animate-field-in`}
                  style={{
                    animationDelay: `${0.9 + i * 0.1}s`,
                  }}
                >
                  <span
                    className={STAR_CLS}
                    aria-hidden="true"
                  >
                    ✧
                  </span>

                  {text}
                </li>
              ))}
            </ul>
          </div>

          {/* ======================================
              AGREEMENT AND PAYMENT
          ====================================== */}

          <div
            className="relative mt-7 animate-rise"
            style={{
              animationDelay: "1.4s",
            }}
          >
            {/* CHECKBOX */}

            <div className={shaking ? "animate-shake" : ""}>
              <label className="group/check flex cursor-pointer select-none items-start gap-3 text-sm text-amber-100">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);

                    if (e.target.checked) {
                      setNeedAgree(false);
                    }
                  }}
                  aria-invalid={needAgree}
                  aria-describedby={
                    needAgree ? "agree-err" : undefined
                  }
                  className="peer sr-only"
                />

                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border text-[11px] text-transparent transition-all duration-300 peer-checked:scale-110 peer-checked:border-amber-300 peer-checked:bg-amber-300 peer-checked:text-[#18241c] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-300 group-hover/check:border-amber-300 ${
                    needAgree
                      ? "border-red-400"
                      : "border-amber-200/50"
                  }`}
                >
                  ✓
                </span>

                I have read and agree to the Terms &amp; Conditions.
              </label>

              <div aria-live="polite">
                {needAgree && (
                  <p
                    id="agree-err"
                    className="mt-2 animate-rise pl-8 text-xs text-red-300"
                  >
                    Accept the Terms &amp; Conditions to continue.
                  </p>
                )}
              </div>
            </div>

            {/* ==================================
                MAGNETIC PAYMENT BUTTON
            ================================== */}

            <div
              ref={magnet.ref}
              onPointerMove={magnet.onPointerMove}
              onPointerLeave={magnet.onPointerLeave}
              className="mt-5 transition-transform duration-200 ease-out"
              style={{
                transform:
                  "translate(var(--bx, 0px), var(--by, 0px))",
              }}
            >
              <div className="amb animate-glow-pulse">
                <button
                  type="button"
                  onClick={handleProceed}
                  onPointerDown={onButtonDown}
                  disabled={status === "loading"}
                  aria-busy={status === "loading"}
                  className={`group relative flex h-[52px] w-full items-center justify-center gap-4 overflow-hidden border border-amber-100/70 bg-gradient-to-r from-[#e8b84a] via-[#ffe29a] to-[#d99a2b] text-xs font-bold tracking-[2px] text-[#1a1305] shadow-[0_4px_18px_rgba(232,184,74,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,200,90,0.55)] active:translate-y-0 active:scale-[0.98] disabled:cursor-wait ${FOCUS} ${
                    agreed ? "" : "saturate-50"
                  }`}
                >
                  {/* BUTTON SHIMMER */}

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-[-20deg] bg-white/50 blur-md transition-transform duration-700 group-hover:translate-x-[320%]"
                  />

                  {/* RIPPLE */}

                  {rip && (
                    <span
                      key={rip.k}
                      aria-hidden="true"
                      onAnimationEnd={clearRipple}
                      className="amb-hide pointer-events-none absolute h-72 w-72 animate-ripple rounded-full bg-white/60"
                      style={{
                        left: rip.x,
                        top: rip.y,
                      }}
                    />
                  )}

                  {/* LOADING SPINNER */}

                  {status === "loading" && (
                    <span
                      aria-hidden="true"
                      className="relative h-5 w-5 animate-spin rounded-full border-2 border-[#1a1305]/30 border-t-[#1a1305]"
                    />
                  )}

                  {/* SUCCESS ICON */}

                  {status === "done" && (
                    <svg
                      className="relative animate-pop"
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#1a1305"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        style={{
                          strokeDasharray: 30,
                          animation: "draw .5s ease .1s backwards",
                        }}
                      />
                    </svg>
                  )}

                  {/* BUTTON LABEL */}

                  {status === "idle" ? (
                    <span className="relative">
                      PROCEED TO PAYMENT
                    </span>
                  ) : (
                    <span className="sr-only">
                      {status === "loading" ? "Please wait" : "Done"}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* ==================================
                SUCCESS MESSAGE
            ================================== */}

            {status === "done" && (
              <p
                role="status"
                className="mt-3 animate-pop text-center text-xs leading-6 text-green-300"
              >
                Membership request submitted. Connect your payment
                gateway to complete the payment.
              </p>
            )}

            {/* ==================================
                REFERRAL
            ================================== */}

            <div
              className="mt-4 animate-rise text-center"
              style={{
                animationDelay: "1.6s",
              }}
            >
              <button
                type="button"
                onClick={handleReferral}
                className={`text-xs text-amber-200 underline underline-offset-4 transition duration-300 hover:text-white ${FOCUS}`}
              >
                Enter referral code
              </button>
            </div>

            {/* ==================================
                FOOTER
            ================================== */}

            <p className="mt-6 flex items-center justify-center gap-3 text-[9px] tracking-[2px] text-amber-100/70">
              <span
                className="text-amber-300"
                aria-hidden="true"
              >
                ✧
              </span>

              YOUR JOURNEY BEGINS HERE

              <span
                className="text-amber-300"
                aria-hidden="true"
              >
                ✧
              </span>
            </p>
          </div>
        </section>
      </div>

      {/* ==========================================
          PROFILE MENU
      ========================================== */}

      <div
        ref={profileRef}
        className="absolute right-4 top-4 z-40 sm:right-6 sm:top-6"
      >
        <button
          ref={profileBtnRef}
          type="button"
          onClick={() => setProfileOpen((open) => !open)}
          aria-expanded={profileOpen}
          aria-controls="dashboard-profile-menu"
          aria-label="Profile details"
          className={`group flex items-center gap-2 border border-amber-200/30 bg-black/40 p-1.5 pr-2.5 text-left backdrop-blur-[3px] transition-all duration-300 hover:border-amber-300/70 hover:bg-black/60 ${FOCUS}`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/60 bg-amber-300/10 font-cinzel text-xs font-bold text-amber-200 fx-box-glow">
            {PROFILE.initials}
          </span>

          <span className="hidden sm:block">
            <span className="block max-w-[9rem] truncate text-[11px] text-[#f5e7c8]">
              {PROFILE.name}
            </span>
            <span className="block text-[9px] tracking-[1.5px] text-emerald-200">
              {PROFILE.status.toUpperCase()} MEMBER
            </span>
          </span>

          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`text-amber-200 transition-transform duration-300 ${
              profileOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {profileOpen && (
          <div
            id="dashboard-profile-menu"
            role="dialog"
            aria-label="Profile details"
            className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100vh-7rem)] w-[min(20rem,calc(100vw-2.5rem))] origin-top-right animate-rise overflow-y-auto border border-amber-200/30 bg-[#0b1f1b]/95 shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-md"
          >
            {/* HEADER */}

            <div className="flex items-start gap-3 border-b border-amber-200/15 p-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-amber-300/60 bg-amber-300/10 font-cinzel text-sm font-bold text-amber-200">
                {PROFILE.initials}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate font-cinzel text-base font-bold text-[#f5e7c8] fx-text-glow">
                  {PROFILE.name}
                </p>
                <p className="truncate text-[11px] text-stone-300">
                  {PROFILE.email}
                </p>

                <span className="mt-1.5 inline-flex items-center gap-1 border border-emerald-300/40 bg-emerald-400/10 px-2 py-0.5 text-[8px] tracking-[1.5px] text-emerald-200">
                  <Check size={9} aria-hidden="true" />
                  {PROFILE.status.toUpperCase()}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                aria-label="Close profile"
                className={`shrink-0 text-stone-400 transition-colors duration-300 hover:text-amber-200 ${FOCUS}`}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            {/* DETAILS */}

            <dl className="divide-y divide-amber-200/10 px-4">
              {[
                ["Member ID", PROFILE.memberId],
                ["Plan", PLAN.name],
                [
                  "Amount",
                  `₹${PLAN.amount.toLocaleString("en-IN")} ${PLAN.period}`,
                ],
                ["Joined", PROFILE.joined],
                ["Renews", PROFILE.renews],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-3 py-2.5"
                >
                  <dt className="text-[9px] tracking-[2px] text-amber-200">
                    {label.toUpperCase()}
                  </dt>
                  <dd className="max-w-[62%] text-right text-[11px] leading-5 text-stone-200">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* DELIVERY */}

            <div className="border-t border-amber-200/15 px-4 py-2.5">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 text-amber-300" aria-hidden="true">
                  ⌖
                </span>

                <div className="min-w-0">
                  <p className="text-[9px] tracking-[2px] text-amber-200">
                    DELIVERY
                  </p>
                  <p className="mt-1 break-words text-[11px] leading-5 text-stone-300">
                    {formatAddress(delivery)}
                  </p>
                </div>
              </div>
            </div>

            {/* REFERRAL CODE + LINK */}

            <div className="border-t border-amber-200/15 p-4">
              <p className="text-[9px] tracking-[2px] text-amber-200">
                REFERRAL CODE
              </p>

              <div className="mt-2 flex items-stretch gap-2">
                <span className="flex min-w-0 flex-1 items-center border border-amber-200/25 bg-black/35 px-3 py-2 font-cinzel text-sm font-bold tracking-[2px] text-amber-200">
                  {PROFILE.referralCode}
                </span>

                <button
                  type="button"
                  onClick={copyProfileCode}
                  aria-label="Copy referral code"
                  className={`flex w-10 shrink-0 items-center justify-center border transition-all duration-300 ${FOCUS} ${
                    profileCopied
                      ? "border-emerald-300/70 bg-emerald-400/15 text-emerald-200"
                      : "border-amber-200/30 bg-black/25 text-amber-200 hover:border-amber-300/70 hover:bg-black/45"
                  }`}
                >
                  {profileCopied ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                </button>
              </div>

              <p
                aria-live="polite"
                className="mt-1.5 h-4 text-[10px] text-stone-400"
              >
                {profileCopied
                  ? "Copied to clipboard."
                  : "Share this code to earn rewards."}
              </p>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate(ACCOUNT_PAGE);
                }}
                className={`mt-2 flex w-full items-center justify-center gap-2 border border-amber-300/70 bg-amber-300 px-4 py-2.5 text-[10px] font-semibold tracking-[2px] text-[#18241c] transition-all duration-300 hover:bg-amber-200 hover:shadow-[0_0_24px_rgba(223,183,109,0.35)] ${FOCUS}`}
              >
                <UserRound size={13} aria-hidden="true" />
                VIEW FULL PROFILE
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
