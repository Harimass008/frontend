import React, { memo } from "react";
import { motion } from "motion/react";
import logo from "../assets/Logo-mark.png";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";

const EASE = [0.2, 0.8, 0.2, 1];

const CSS = `
@keyframes hx-drift { from { transform: translate3d(-8%,-4%,0) scale(1) } to { transform: translate3d(8%,6%,0) scale(1.25) } }
@keyframes hx-spin { to { transform: rotate(360deg) } }
@keyframes hx-foil { from { background-position: 0% 50% } to { background-position: 100% 50% } }
.hx-blob { position:absolute; border-radius:9999px; filter:blur(70px); animation: hx-drift 14s ease-in-out infinite alternate }
.hx-rays {
  background: repeating-conic-gradient(from 0deg, rgba(229,187,114,.13) 0 6deg, transparent 6deg 18deg);
  -webkit-mask-image: radial-gradient(closest-side, #000 20%, transparent);
  mask-image: radial-gradient(closest-side, #000 20%, transparent);
  animation: hx-spin 90s linear infinite;
}
.hx-ring { animation: hx-spin 40s linear infinite }
.hx-title {
  background: linear-gradient(100deg,#e5bb72,#fdf0cd,#a9c98a,#fdf0cd,#e5bb72);
  background-size: 250% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent;
  animation: hx-foil 6s ease-in-out infinite alternate;
}
@media (prefers-reduced-motion: reduce) { .hx-blob, .hx-rays, .hx-ring, .hx-title { animation: none } }
`;

/* fade-up used by the text that follows the logo */
const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: EASE },
});

function Hero() {
  const { lang } = useLang();
  const t = (s) => translateText(s, lang);

  return (
    <section
      id="top"
      aria-label="Lemora Vanam"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#0a1c1e] px-5 pb-16 pt-20 text-center"
    >
      <style>{CSS}</style>

      {/* aurora background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="hx-blob left-[5%] top-[10%] h-[50vh] w-[45vw] bg-[#1f7a5c]/45" />
        <span className="hx-blob right-[0%] top-[25%] h-[55vh] w-[40vw] bg-[#c58a2c]/25" style={{ animationDelay: "-5s" }} />
        <span className="hx-blob bottom-[0%] left-[30%] h-[40vh] w-[45vw] bg-[#7fc8a9]/20" style={{ animationDelay: "-9s" }} />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_60%,#0a1c1e)]" />
      </div>

      {/* centre logo: far away -> zooms in */}
      <div className="relative grid h-[min(44vh,72vw)] w-[min(44vh,72vw)] place-items-center">
        <span aria-hidden="true" className="hx-rays pointer-events-none absolute -inset-[60%]" />

        <motion.svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="absolute inset-0 h-full w-full"
          initial={{ opacity: 0, scale: 1.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, delay: 0.8, ease: EASE }}
        >
          <g className="hx-ring" style={{ transformOrigin: "60px 60px" }}>
            <path id="hx-circle" fill="none" d="M60,60 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" />
            <text fill="#e5bb72" fontSize="6.5" className="font-['Fraunces',serif]">
              <textPath href="#hx-circle" textLength="322" lengthAdjust="spacing">
                NOURISHMENT • EVERY GENERATION • LEMORA VANAM •{" "}
              </textPath>
            </text>
          </g>
        </motion.svg>

        <motion.img
          src={logo}
          alt="Lemora Vanam logo"
          draggable={false}
          className="relative h-[68%] w-auto object-contain drop-shadow-[0_0_30px_rgba(229,187,114,.6)]"
          initial={{ scale: 0.08, opacity: 0, filter: "blur(14px)" }}
          animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 2.2, ease: EASE }}
        />
      </div>

      <motion.h1
        {...rise(1.5)}
        className="hx-title relative mt-5 font-['Fraunces',serif] text-[clamp(2rem,min(9vw,11vh),6rem)] font-bold leading-[1.2]"
      >
        {t("LEMORA")} {t("VANAM")}
      </motion.h1>

      <motion.p {...rise(1.8)} className="relative font-['Fraunces',serif] text-xl italic text-[#f2ecdd] md:text-2xl">
        {t("Nourishment for Every Generation")}
      </motion.p>

      <motion.a
        {...rise(2.2)}
        href="#why"
        className="absolute bottom-6 text-xs font-semibold uppercase tracking-[0.3em] text-[#e5bb72] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e5bb72]"
      >
        {t("Scroll to explore")}
      </motion.a>
    </section>
  );
}

export default memo(Hero);