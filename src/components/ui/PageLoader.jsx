import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Logo from "./Logo";

const ROUTE_MS = 180;

/* Brief transition cover, not a simulated network progress indicator. */
export default function PageLoader({ pathname }) {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(!reduce);

  useEffect(() => {
    if (!visible || reduce) return undefined;

    const timer = window.setTimeout(
      () => setVisible(false),
      ROUTE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [visible, pathname, reduce]);

  return (
    <AnimatePresence>
      {visible && !reduce && (
        <motion.div
          key={pathname}
          role="status"
          aria-live="polite"
          aria-label="Loading page"
           className="pointer-events-none fixed inset-0 z-[150] flex select-none flex-col items-center justify-center gap-6 bg-[#0a1c1e] print:hidden"
           initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
           transition={{ duration: 0.12, ease: "easeOut" }}
        >
          <div className="relative grid place-items-center">
            <motion.span
              aria-hidden="true"
              className="absolute h-32 w-32 rounded-full border border-[#e5bb72]/20 border-t-[#e5bb72]"
              animate={{ rotate: 360 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              initial={false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Logo size="xl" className="h-20 w-auto drop-shadow-[0_0_24px_rgba(229,187,114,.45)]" />
            </motion.div>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#e5bb72]/80">
            Lemora Vanam
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
