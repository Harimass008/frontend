import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Logo from "./Logo";

const ROUTE_MS = 360;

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
          className="lv-route-theme pointer-events-none fixed inset-0 z-[150] flex select-none flex-col items-center justify-center gap-6 print:hidden"
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <span aria-hidden="true" className="lv-route-aurora lv-route-aurora-a" />
          <span aria-hidden="true" className="lv-route-aurora lv-route-aurora-b" />
          <span aria-hidden="true" className="lv-route-beam" />
          <div className="relative grid place-items-center">
            <span
              aria-hidden="true"
              className="lv-route-halo absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(229,187,114,.18)_0%,transparent_68%)]"
            />
            <motion.span
              aria-hidden="true"
              className="absolute h-32 w-32 rounded-full border border-[#e5bb72]/25 border-t-[#e5bb72] shadow-[0_0_28px_rgba(229,187,114,.18)]"
              animate={{ rotate: 360 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              initial={false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Logo size="xl" className="h-20 w-auto drop-shadow-[0_0_28px_rgba(229,187,114,.5)]" />
            </motion.div>
          </div>
          <span className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#e5bb72]/85">
            <span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-transparent to-[#e5bb72]/60" />
            Lemora Vanam
            <span aria-hidden="true" className="h-px w-7 bg-gradient-to-l from-transparent to-[#e5bb72]/60" />
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
