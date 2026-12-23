import React, { useEffect, useState } from "react";
import { MotionConfig, motion, useScroll } from "motion/react";
import { Check, Leaf } from "lucide-react";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";
import logo from "../assets/logo.png";

const PRODUCT_NAME = "[Official Product Name]";
const PRODUCT_TYPE = "Multi-Purpose Nutritional Health Drink / Malt Powder";

const HIGHLIGHTS = [
  "Everyday nutritional convenience.",
  "Suitable for different lifestyle needs, subject to age and product suitability.",
  "Easy-to-prepare nutritional drink.",
  "Designed to complement a balanced diet.",
  "Convenient addition to daily nutrition routines.",
];

const INFO = [
  ["Ingredients", "[Add verified ingredients]"],
  ["Nutritional Information", "[Add verified nutrition facts]"],
  ["Recommended Serving", "[As per product label]"],
  ["Preparation Method", "[As per product label]"],
  ["Storage Instructions", "[As per product label]"],
];

const SERIF = "font-['Fraunces',Georgia,serif]";
const LABEL = "text-xs font-semibold tracking-[0.25em] text-[#e5bb72]";
const CARD = "border border-[#e5bb72]/25 bg-[#0a1c1e]/90 p-6 shadow-2xl md:bg-[#0a1c1e]/75 md:backdrop-blur-xl sm:p-9";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&display=swap');
@keyframes pc-fall { from { translate: 0 -10vh; rotate: 0deg } 50% { translate: 7vw 50vh } to { translate: -3vw 112vh; rotate: 540deg } }
@keyframes pc-fly { 50% { opacity: .15; translate: 20px -30px } }
.pc-leaf { position:absolute; top:0; width:18px; height:11px; border-radius:100% 0; animation: pc-fall linear infinite }
.pc-fly { position:absolute; width:5px; height:5px; border-radius:99px; background:#fde082; box-shadow:0 0 14px 4px rgba(253,224,130,.6); animation: pc-fly 5s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) { .pc-leaf { display:none } .pc-fly { animation:none } }
`;

/* fade up on scroll */
const reveal = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] },
};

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
        <span key={`l${i}`} className="pc-leaf" style={{ left: `${(i * 83) % 100}%`, background: ["#8fbf6a", "#e5bb72", "#4f9a6b"][i % 3], animationDuration: `${11 + (i % 5) * 2}s`, animationDelay: `-${i * 1.7}s` }} />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <span key={`f${i}`} className="pc-fly" style={{ left: `${(i * 57) % 100}%`, top: `${30 + ((i * 29) % 60)}%`, animationDelay: `-${i * 0.6}s` }} />
      ))}
    </div>
  );
}

/* random characters settle into the real code */
function ScrambleText({ text }) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#*+";
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 1100);
      const settled = Math.floor(p * text.length);
      setShown([...text].map((c, i) => (i < settled || c === " " ? c : chars[Math.floor(Math.random() * chars.length)])).join(""));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text]);
  return <span aria-label={text}>{shown}</span>;
}

export default function PurchaseCode() {
  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [shakes, setShakes] = useState(0);
  const [view, setView] = useState(0);
  const { lang } = useLang();
  const { scrollYProgress } = useScroll();
  const title = String(translateText("Your Wellness Journey Starts Here.", lang)).split(" ");

  const onSubmit = (e) => {
    e.preventDefault();
    if (code.trim()) setSubmitted(true);
    else setShakes((n) => n + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative isolate min-h-screen w-full overflow-x-clip text-[#f2ecdd]">
        <style>{CSS}</style>
        <Forest />
        <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-[#e5bb72]" style={{ scaleX: scrollYProgress }} />

        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <header>
            <div className="flex items-center gap-3">
              <motion.img src={logo} alt="Lemora Vanam logo" animate={{ rotateY: [0, 0, 360] }} transition={{ duration: 7, times: [0, 0.75, 1], repeat: Infinity }} className="h-16 w-auto object-contain lg:h-20" />
              <p className={LABEL}>LEMORA VANAM</p>
            </div>
          </header>

          <div className="mt-10 grid items-center gap-8 lg:grid-cols-2">
          <h1 className={`text-center text-[clamp(2.25rem,6vw,4.5rem)] font-bold leading-[1.2] lg:text-left ${SERIF}`}>
            {title.map((word, i) => (
              <motion.span key={i} className="mr-[.25em] inline-block text-[#fdf0cd]" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.1 }}>
                {word}
              </motion.span>
            ))}
          </h1>

          {/* code entry: a golden ticket */}
          <motion.section {...reveal} className={`relative mx-auto w-full max-w-xl rounded-[3rem_0.75rem] text-center ${CARD}`}>
            <p className={LABEL}>PURCHASE CODE</p>
            <h2 className={`mt-2 text-3xl ${SERIF}`}>Have a Purchase Code?</h2>
            <p className="mt-2 text-sm text-[#cfe1d7]">Enter your approved purchase code below to continue.</p>
            <div aria-hidden="true" className="my-6 border-t-2 border-dashed border-[#e5bb72]/35" />

            {submitted ? (
              <div role="status">
                <p className={LABEL}>SUBMITTED CODE</p>
                <p className={`mt-2 break-all text-3xl tracking-[0.2em] text-[#fdf0cd] ${SERIF}`}><ScrambleText text={code.trim()} /></p>
                <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-4 flex items-center justify-center gap-2 text-emerald-200">
                  <Check aria-hidden="true" className="rounded-full border border-emerald-300 p-1" size={32} />
                  Code submitted. Awaiting admin approval.
                </motion.p>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <label className="sr-only" htmlFor="purchase-code">Purchase code</label>
                <motion.input key={shakes} id="purchase-code" value={code} onChange={(e) => setCode(e.target.value)}
                  animate={shakes ? { x: [0, -10, 10, -6, 6, 0] } : {}} autoFocus={shakes > 0} aria-invalid={shakes > 0 && !code.trim()}
                  placeholder="Enter your purchase code" autoComplete="off" autoCapitalize="characters" spellCheck={false}
                  className="w-full border-b-2 border-[#e5bb72]/40 bg-transparent py-3 text-center text-2xl tracking-[0.15em] text-[#fdf0cd] outline-none placeholder:text-base placeholder:tracking-normal focus:border-[#e5bb72] aria-invalid:border-red-300" />
                <motion.button type="submit" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                  className="mt-7 rounded-[100%_0/100%_0] bg-linear-to-r from-[#d6a24d] via-[#fdf0cd] to-[#d6a24d] px-12 py-4 text-sm font-bold tracking-[0.12em] text-[#102b28] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e5bb72]">
                  SUBMIT PURCHASE CODE
                </motion.button>
              </form>
            )}
          </motion.section>
          </div>

          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
            <motion.section {...reveal} className={`order-2 rounded-3xl lg:order-1 ${CARD}`}>
              <p className={LABEL}>PRODUCT NAME</p>
              <h2 className={`mt-2 text-3xl ${SERIF}`}>{PRODUCT_NAME}</h2>
              <p className="mt-2 text-sm text-[#e5bb72]">{PRODUCT_TYPE}</p>
              <p className="mt-4 text-sm leading-7">A convenient nutritional addition to everyday life, designed to complement different lifestyle and dietary needs.</p>

              <div className="mt-8 flex gap-1 rounded-full border border-[#e5bb72]/30 p-1">
                {["PRODUCT HIGHLIGHTS", "PRODUCT INFORMATION"].map((name, n) => (
                  <button key={name} type="button" aria-pressed={view === n} onClick={() => setView(n)}
                    className={`relative min-h-11 flex-1 rounded-full px-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-[#fdf0cd] ${view === n ? "text-[#0a1c1e]" : "text-[#e5bb72]"}`}>
                    {view === n && <motion.span layoutId="pc-tab" className="absolute inset-0 rounded-full bg-[#e5bb72]" />}
                    <span className="relative">{name}</span>
                  </button>
                ))}
              </div>

              <motion.div key={view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4 min-h-[17rem]">
                {view === 0 ? (
                  <ul className="space-y-3">
                    {HIGHLIGHTS.map((h) => (
                      <li key={h} className="flex gap-3 text-sm leading-7">
                        <Leaf size={16} aria-hidden="true" className="mt-1.5 shrink-0 text-[#a9c98a]" />{h}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <dl className="divide-y divide-[#e5bb72]/20 border-y border-[#e5bb72]/20">
                    {INFO.map(([k, v]) => (
                      <div key={k} className="flex flex-col py-3 sm:flex-row sm:justify-between sm:gap-5">
                        <dt className="text-xs uppercase tracking-[0.15em] text-[#e5bb72]">{k}</dt>
                        <dd className="text-sm sm:text-right">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </motion.div>
            </motion.section>

            <motion.section {...reveal} className={`order-1 rounded-[0.75rem_3rem] lg:sticky lg:top-8 lg:order-2 ${CARD}`}>
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.15em] text-emerald-200">
                <span aria-hidden="true" className="h-2 w-2 animate-ping rounded-full bg-[#e5bb72] motion-reduce:animate-none" />
                PENDING ADMIN APPROVAL
              </p>
              <h2 className={`mt-4 text-2xl ${SERIF}`}>Your Purchase Code Is on Its Way!</h2>
              <div className="mt-3 space-y-2 text-sm leading-7">
                <p>Thank you for choosing Lemora Vanam.</p>
                <p>Your request is currently awaiting admin approval. Our team will review your details and send your purchase code to your registered WhatsApp number and email address within approximately 48 hours.</p>
                <p>Please keep an eye on your registered contact details.</p>
              </div>
              <dl className="mt-6 space-y-4 border-l-2 border-[#e5bb72] pl-4">
                <div><dt className={LABEL}>STATUS</dt><dd className="text-sm">Waiting for Admin Approval</dd></div>
                <div><dt className={LABEL}>EXPECTED PROCESSING TIME</dt><dd className="text-sm">Up to 48 Hours</dd></div>
              </dl>
              <p className="mt-6 text-center text-xs italic text-[#cfe1d7]">Thank you for being a part of Lemora Vanam!</p>
            </motion.section>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}