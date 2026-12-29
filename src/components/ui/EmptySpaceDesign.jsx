import React from "react";

/* Floating decorative orbs that fill empty/white spaces with subtle motion.
   These appear behind the main content when spacing is available. */
const ORBS = [
  { left: "10%", top: "10%", color: "#1f7a5c", size: "30vw", delay: 0 },
  { left: "40%", top: "25%", color: "#c58a2c", size: "25vw", delay: -5 },
  { left: "70%", top: "70%", color: "#7fc8a9", size: "35vw", delay: -9 },
];

export default function EmptySpaceDesign({ count = 3 }) {
  return (
    <div aria-hidden="true" className="empty-space-design pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {ORBS.slice(0, count).map((orb, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: orb.left,
            top: orb.top,
            width: orb.size,
            height: orb.size,
            background: orb.color,
            opacity: 0.15,
            filter: "blur(70px)",
            animation: "hx-drift 14s ease-in-out infinite alternate",
            animationDelay: orb.delay,
          }}
        />
      ))}

      <style>{`
        @keyframes hx-drift {
          from { transform: translate3d(-8%, -4%, 0) scale(1) }
          to { transform: translate3d(8%, 6%, 0) scale(1.25) }
        }
        @media (prefers-reduced-motion: reduce) {
          .empty-space-design span { animation: none !important; }
        }
      `}</style>
    </div>
  );
}