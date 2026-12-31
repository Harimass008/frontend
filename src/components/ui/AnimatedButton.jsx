import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";

const VARIANTS = {
  primary: "bg-[#e5bb72] text-[#102b28] hover:bg-[#ffd873]",
  secondary: "bg-white/10 text-[#f5e7c8] border border-white/20 hover:bg-white/15",
  ghost: "text-white border-transparent hover:border-[#e5bb72]",
  outline: "border border-[#e5bb72] text-[#fdf0cd] hover:border-[#f5b83d]",
};

const SPARKS = ["10%", "28%", "50%", "72%", "90%"];

export default function AnimatedButton({
  children,
  label,
  variant = "primary",
  onClick,
  className = "",
  withArrow = true,
  ...props
}) {
  const content = children ?? label;
  const reduce = useReducedMotion();

  return (
    <motion.button
      data-own-motion
      type="button"
      onClick={onClick}
      initial="rest"
      animate="rest"
      whileHover={reduce ? undefined : "hover"}
      whileFocus={reduce ? undefined : "hover"}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      variants={{
        rest: { scale: 1 },
        hover: { scale: 1.05, transition: { type: "spring", stiffness: 300, damping: 20 } },
      }}
      className={`relative inline-flex min-h-11 max-w-full items-center justify-center gap-3 rounded-full px-8 py-3 text-center text-sm font-semibold uppercase tracking-[0.18em] shadow-[0_10px_30px_-12px_rgba(229,187,114,.7)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e5bb72] ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {/* spark dots that pop on hover */}
      {SPARKS.map((pos, i) => (
        <motion.span
          key={pos}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 h-1.5 w-1.5 rounded-full bg-[#fde082] shadow-[0_0_10px_3px_#fde08299]"
          style={{ left: pos }}
          variants={{
            rest: { opacity: 0, y: 0 },
            hover: { opacity: [0, 1, 0], y: [0, -28], transition: { duration: 1, delay: i * 0.12, repeat: Infinity } },
          }}
        />
      ))}

      <span className="relative min-w-0">{content}</span>

      {withArrow && (
        <motion.span
          aria-hidden="true"
          className="relative grid shrink-0 place-items-center"
          variants={{ rest: { x: 0 }, hover: { x: 4 } }}
        >
          <ArrowRight size={18} />
        </motion.span>
      )}
    </motion.button>
  );
}
