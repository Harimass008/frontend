import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useScroll } from "motion/react";
import { Baby, Briefcase, GraduationCap, Sprout, Sun } from "lucide-react";
import logo from "../assets/Logo-mark.png";
import { useLang } from "../i18n/context";
import { translateText } from "../i18n/translator";

const NEXT_PAGE = "/gen";
const LOAD_MS = 2600;
const EASE = [0.2, 0.8, 0.2, 1];
const SERIF = "font-['Fraunces',serif]";
const LABEL = "text-xs font-semibold uppercase tracking-[0.25em] text-[#e5bb72]";
const WRAP = "relative mx-auto max-w-5xl px-5 py-24 md:px-12";

const STAGES = [
  ["Little ones", "Roots of health.", "Gentle, wholesome nutrition that helps young minds and bodies grow strong."],
  ["Young achievers", "Fuel for big goals.", "Clean energy for studies, sports and everything that keeps you moving."],
  ["Working adults", "Balance in a busy world.", "Easy daily nutrition that fits your schedule and keeps you steady."],
  ["Golden years", "Strength that lasts.", "Caring, easy-to-digest nourishment for a healthy and graceful life."],
];

const STAGE_ICONS = [Baby, GraduationCap, Briefcase, Sun]; // same order as STAGES

const LIST = [
  "Rooted in nature, guided by tradition",
  "Pure ingredients you can trust",
  "Daily nutrition for every age",
  "Made simple for the whole family",
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,400&display=swap');
html { scroll-behavior: smooth }
@keyframes hm-foil { to { background-position: 100% 50% } }
.hm-title { background: linear-gradient(100deg,#e5bb72,#fdf0cd,#a9c98a,#fdf0cd,#e5bb72); background-size:250% 100%; -webkit-background-clip:text; background-clip:text; color:transparent; animation: hm-foil 6s ease-in-out infinite alternate }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior:auto } .hm-title { animation:none } }
`;

/* fade-up when the block scrolls into view */
const reveal = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.8, ease: EASE },
};

/* full-page living forest: scrolling moves the day from dawn to night */
const SKY = [["#0b1f33", "#7a4a42"], ["#0b3442", "#3d7a5c"], ["#1d1638", "#94492c"], ["#020812", "#103234"]];
const LAYERS = [
  { base: 0.74, tree: 46, color: "#14433a", shift: 14 },
  { base: 0.83, tree: 70, color: "#0b2c27", shift: 30 },
  { base: 0.93, tree: 104, color: "#041713", shift: 55 },
];
const mix = (a, b, k) => {
  const n = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k)).join(",")})`;
};

/* each tree layer is painted once, then only moved */
function paintLayer({ base, tree, color }, w, h) {
  const c = document.createElement("canvas");
  c.width = w + 80;
  c.height = h + 80;
  const g = c.getContext("2d");
  const ground = (x) => h * base + Math.sin(x / 190 + tree) * 22 + Math.sin(x / 71) * 8;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, c.height);
  for (let x = 0; x <= c.width + 10; x += 10) g.lineTo(x, ground(x));
  g.lineTo(c.width, c.height);
  g.fill();
  for (let x = 0; x < c.width; x += tree * (0.3 + Math.random() * 0.5)) {
    const s = tree * (0.5 + Math.random() * 0.8);
    const y = ground(x) + 6;
    g.beginPath();
    if (Math.random() < 0.6) {
      for (let k = 0; k < 3; k++) {
        const top = y - s * (1.5 - k * 0.38);
        g.moveTo(x, top);
        g.lineTo(x + s * (0.2 + k * 0.09), top + s * 0.62);
        g.lineTo(x - s * (0.2 + k * 0.09), top + s * 0.62);
        g.closePath();
      }
      g.rect(x - 2, y - s * 0.3, 4, s * 0.3);
    } else {
      g.rect(x - 2, y - s * 0.6, 4, s * 0.6);
      [[0, -0.9, 0.34], [-0.22, -0.68, 0.26], [0.22, -0.68, 0.26]].forEach(([dx, dy, r]) => {
        g.moveTo(x + dx * s + r * s, y + dy * s);
        g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      });
    }
    g.fill();
  }
  return c;
}

function Background() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -999, y: -999 };
    let w, h, layers, flies, leaves, frame;
    let p = 0;
    let time = 0;

    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const glowDot = (x, y, r, rgb, alpha) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${alpha})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    const draw = () => {
      time += 0.01;
      p = still ? progress() : p + (progress() - p) * 0.06;

      const step = Math.min(2, Math.floor(p * 3));
      const k = p * 3 - step;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, mix(SKY[step][0], SKY[step + 1][0], k));
      sky.addColorStop(1, mix(SKY[step][1], SKY[step + 1][1], k));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      /* stars appear towards night */
      const night = Math.max(0, (p - 0.65) / 0.35);
      ctx.fillStyle = "#fdf0cd";
      for (let i = 0; i < 70; i++) {
        ctx.globalAlpha = night * (0.35 + 0.35 * Math.sin(time * 2 + i));
        ctx.fillRect((i * 197.3) % w, (i * 89.7) % (h * 0.6), 1.6, 1.6);
      }
      ctx.globalAlpha = 1;

      /* sun crosses the sky and cools into a moon */
      const sx = w * (0.1 + 0.8 * p);
      const sy = h * (0.6 - Math.sin(p * Math.PI) * 0.45) - night * h * 0.35;
      const tint = night > 0.5 ? "205,225,255" : "255,205,120";
      glowDot(sx, sy, Math.max(w, h) * 0.45, tint, 0.22);
      for (let i = 0; i < 6; i++) {
        const a = 0.5 + i * 0.42 + Math.sin(time * 0.6 + i) * 0.08;
        ctx.fillStyle = `rgba(${tint},${0.035 * (1 - night)})`;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(a) * h * 1.5, sy + Math.sin(a) * h * 1.5);
        ctx.lineTo(sx + Math.cos(a + 0.12) * h * 1.5, sy + Math.sin(a + 0.12) * h * 1.5);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(${tint},.85)`;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.min(w, h) * 0.045, 0, Math.PI * 2);
      ctx.fill();

      /* trees with parallax and drifting mist between them */
      const sway = pointer.x < 0 ? 0 : pointer.x / w - 0.5;
      layers.forEach((layer, i) => {
        const { shift, base } = LAYERS[i];
        ctx.drawImage(layer, -40 - sway * shift, (1 - p) * shift);
        glowDot(w * (0.5 + Math.sin(time * 0.3 + i * 2) * 0.4), h * base, w * 0.4, "169,201,138", 0.09);
      });

      /* falling leaves, pushed by the pointer */
      for (const l of leaves) {
        const near = Math.hypot(l.x - pointer.x, l.y - pointer.y) < 130;
        if (!still) {
          l.y += l.v;
          l.a += l.v * 0.025;
          l.x += Math.sin(l.a) * 0.9 + (near ? Math.sign(l.x - pointer.x) * 3 : 0);
          if (l.y > h + 20) {
            l.y = -20;
            l.x = Math.random() * w;
          }
        }
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.a);
        ctx.fillStyle = l.c;
        ctx.beginPath();
        ctx.moveTo(-l.s, 0);
        ctx.quadraticCurveTo(0, -l.s * 0.75, l.s, 0);
        ctx.quadraticCurveTo(0, l.s * 0.75, -l.s, 0);
        ctx.fill();
        ctx.restore();
      }

      /* fireflies get brighter as evening comes */
      for (const f of flies) {
        const x = f.x + Math.sin(time * f.v + f.o) * 30;
        const y = f.y + Math.cos(time * f.v * 1.3 + f.o) * 22;
        const a = (0.25 + 0.75 * p) * (0.55 + 0.45 * Math.sin(time * 3 + f.o));
        glowDot(x, y, 10, "253,224,130", a);
      }

      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const newW = window.innerWidth;
      const newH = window.innerHeight;
      /* ignore small height changes from the mobile address bar */
      if (newW === w && Math.abs(newH - h) < 120) return;
      w = canvas.width = newW;
      h = canvas.height = newH;
      layers = LAYERS.map((l) => paintLayer(l, w, h));
      flies = Array.from({ length: Math.min(45, Math.round(w / 28)) }, () => ({
        x: Math.random() * w, y: h * (0.35 + Math.random() * 0.65), v: 0.4 + Math.random(), o: Math.random() * 7,
      }));
      leaves = Array.from({ length: Math.min(18, Math.round(w / 70)) }, (_, i) => ({
        x: Math.random() * w, y: Math.random() * h, a: Math.random() * 7, v: 0.4 + Math.random() * 0.7,
        s: 6 + Math.random() * 7, c: ["#a9c98a99", "#e5bb7299", "#5f9e6e99"][i % 3],
      }));
      if (still) draw();
    };

    const move = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const leave = () => {
      pointer.x = pointer.y = -999;
    };
    const redraw = () => still && draw();
    const events = [["resize", resize], ["scroll", redraw], ["pointermove", move], ["pointerup", leave], ["pointercancel", leave]];

    resize();
    if (!still) draw();
    events.forEach(([name, fn]) => window.addEventListener(name, fn, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      events.forEach(([name, fn]) => window.removeEventListener(name, fn));
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 -z-10 h-[100lvh] w-full bg-[#0a1c1e]" />;
}

function Loader() {
  return (
    <motion.div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-[#0a1c1e]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      <motion.img
        src={logo}
        alt=""
        className="h-[min(30vh,50vw)] w-auto drop-shadow-[0_0_30px_rgba(229,187,114,.6)]"
        initial={{ scale: 0.08, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.2, ease: EASE }}
      />
      <span className="h-px w-40 bg-[#e5bb72]/20">
        <motion.span
          className="block h-full origin-left bg-[#e5bb72]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: LOAD_MS / 1000 }}
        />
      </span>
    </motion.div>
  );
}

export default function Home() {
  const { lang } = useLang();
  const t = (s) => translateText(s, lang);
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();
  const lineRef = useRef(null);
  /* timeline line grows while this block scrolls past */
  const { scrollYProgress: lineProgress } = useScroll({ target: lineRef, offset: ["start 75%", "end 60%"] });

  useEffect(() => {
    const id = setTimeout(() => setLoading(false), LOAD_MS);
    return () => clearTimeout(id);
  }, []);

  const enter = (delay) => ({
    initial: { opacity: 0, y: 24 },
    animate: loading ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  return (
    <MotionConfig reducedMotion="user">
      <style>{CSS}</style>
      <AnimatePresence>{loading && <Loader />}</AnimatePresence>

      <main className="relative isolate w-full text-[#f2ecdd] [overflow-x:clip]">
        <Background />
        <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#e5bb72]" style={{ scaleX: scrollYProgress }} />

        <header className="absolute inset-x-0 top-0 z-50 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-5 md:px-12">
          <a href="#top" className={`${SERIF} text-lg font-bold text-[#e5bb72]`}>LEMORA VANAM</a>
          <nav aria-label="Page sections" className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-1 sm:gap-x-8">
            {["why", "journey", "vision", "join"].map((id) => (
              <a key={id} href={`#${id}`} className={`${LABEL} hover:text-[#fff6dc]`}>{t(id[0].toUpperCase() + id.slice(1))}</a>
            ))}
          </nav>
        </header>

        {/* HERO: centred logo */}
        <section id="top" className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-12 pt-20 text-center">
          <motion.div
            className="relative grid h-[min(44vh,72vw)] w-[min(44vh,72vw)] place-items-center"
            initial={{ scale: 0.6 }}
            animate={{ scale: loading ? 0.6 : 1 }}
            transition={{ duration: 1.4, ease: EASE }}
          >
            {/* big transparent wordmark behind the logo */}
            <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap bg-gradient-to-b from-[#e5bb72]/30 to-[#e5bb72]/5 bg-clip-text text-[11vw] font-bold leading-none text-transparent ${SERIF}`}>
              LEMORA VANAM
            </span>
            <img src={logo} alt="Lemora Vanam logo" className="relative h-[66%] w-auto drop-shadow-[0_0_30px_rgba(229,187,114,.6)]" />
          </motion.div>

          <motion.h1 {...enter(0.3)} className={`hm-title relative mt-5 text-[clamp(2rem,min(9vw,11vh),6rem)] font-bold leading-[1.2] ${SERIF}`}>
            {t("LEMORA")} {t("VANAM")}
          </motion.h1>
          <motion.p {...enter(0.5)} className={`relative text-xl italic md:text-2xl ${SERIF}`}>
            {t("Nourishment for Every Generation")}
          </motion.p>
          <motion.a {...enter(0.8)} href="#why" className={`relative mt-8 ${LABEL}`}>{t("Scroll to explore")}</motion.a>
        </section>

        <section id="why" className={WRAP}>
          <motion.div {...reveal}>
            <p className={LABEL}>{t("About us")}</p>
            <p className={`mt-6 text-2xl font-bold leading-relaxed md:text-3xl ${SERIF}`}>
              {t("Real wellness begins with what we eat each day. Inspired by nature and age-old wisdom, we bring pure, balanced nutrition to every home, one simple meal at a time.")}
            </p>
          </motion.div>
        </section>

        <section id="journey" className={WRAP}>
          <p className={LABEL}>{t("Life stages")}</p>
          <div ref={lineRef} className="relative ml-2 mt-10">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-[#e5bb72]/15" />
            <motion.span
              aria-hidden="true"
              className="absolute inset-y-0 left-[-1px] w-[3px] origin-top bg-gradient-to-b from-[#a9c98a] to-[#e5bb72] shadow-[0_0_12px_#e5bb72]"
              style={{ scaleY: lineProgress }}
            />
            {STAGES.map(([who, head, text], i) => {
              const Icon = STAGE_ICONS[i];
              return (
              <motion.article
                key={who}
                className="relative pb-10 pl-10 md:pl-16"
                initial="hide"
                whileInView="show"
                viewport={{ once: true, amount: 0.5 }}
                transition={{ staggerChildren: 0.18 }}
              >
                <motion.span variants={{ hide: { scale: 0 }, show: { scale: 1 } }} className="absolute -left-[17px] -top-2 grid h-9 w-9 place-items-center rounded-full border border-[#e5bb72] bg-[#0a1c1e] text-[#e5bb72] shadow-[0_0_14px_rgba(229,187,114,.6)]">
                  <Icon size={18} aria-hidden="true" />
                </motion.span>
                {[
                  [who, LABEL],
                  [head, `mt-2 text-3xl font-bold md:text-5xl ${SERIF}`],
                  [text, "mt-3 max-w-xl leading-relaxed text-[#f2ecdd]/80"],
                ].map(([line, cls]) => (
                  <motion.p key={line} className={cls} variants={{ hide: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } } }}>
                    {t(line)}
                  </motion.p>
                ))}
              </motion.article>
              );
            })}
          </div>
        </section>

        <section id="vision" className={WRAP}>
          <h2 className={`mb-8 text-3xl font-bold md:text-4xl ${SERIF}`}>{t("Built for daily life")}</h2>
          {LIST.map((item) => (
            <motion.p key={item} {...reveal} className={`border-t border-[#e5bb72]/25 py-5 text-lg italic ${SERIF}`}>
              {t(item)}
            </motion.p>
          ))}
        </section>

        <section id="join" className="relative overflow-hidden px-5 pt-24 text-center md:px-12">
          {/* open CTA: big headline + round button with ripples */}
          <motion.div {...reveal} className="relative mx-auto flex max-w-4xl flex-col items-center">
            <h2 className={`hm-title max-w-full break-words text-4xl font-bold leading-tight md:text-7xl ${SERIF}`}>
              {t("Nourishment for Every Generation")}
            </h2>
            {/* leaf button: liquid gold fills it on hover / focus */}
            <motion.a
              href={NEXT_PAGE}
              initial="rest"
              animate="rest"
              whileHover="grow"
              whileFocus="grow"
              whileTap={{ scale: 0.96 }}
              className="relative mt-16 grid h-40 w-[min(20rem,85vw)] place-items-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#e5bb72]"
            >
              <motion.span aria-hidden="true" className="absolute -top-7 text-[#a9c98a]" variants={{ rest: { y: 14, scale: 0.6, rotate: -20 }, grow: { y: -8, scale: 1.3, rotate: 0 } }}>
                <Sprout size={34} />
              </motion.span>
              <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[100%_0_100%_0] border-2 border-[#e5bb72] bg-[#0d2a2b]">
                <motion.span
                  className="absolute -left-1/2 h-[200%] w-[200%] rounded-[42%] bg-gradient-to-b from-[#fdf0cd] to-[#d6a24d]"
                  variants={{ rest: { top: "78%" }, grow: { top: "-35%" } }}
                  transition={{ duration: 0.9, ease: EASE }}
                />
              </span>
              {/* leaf vein */}
              <motion.span aria-hidden="true" className="absolute h-px w-[115%] -rotate-[26deg] bg-[#e5bb72]/50" variants={{ rest: { scaleX: 0.3 }, grow: { scaleX: 1 } }} />
              <motion.span
                className="relative max-w-[12rem] text-sm font-bold uppercase leading-relaxed tracking-[0.18em]"
                variants={{ rest: { color: "#fdf0cd" }, grow: { color: "#102b28" } }}
              >
                {t("Begin Your Family Wellness")}
              </motion.span>
            </motion.a>
            <p className={`mt-6 italic text-[#cfe1d7] ${SERIF}`}>{t("Takes less than a minute")}</p>
          </motion.div>

          {/* footer */}
          <footer className="relative mt-20 border-t border-[#e5bb72]/25 py-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className={LABEL}>© Lemora Vanam</span>
              <span className={LABEL}>Ancient • Mystery • Nature</span>
              <a href="#top" className={`${LABEL} hover:text-[#fff6dc]`}>Back to top ↑</a>
            </div>
          </footer>
        </section>
      </main>
    </MotionConfig>
  );
}