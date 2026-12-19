
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        "bg-zoom": {
          from: { transform: "scale(1)" },
          to: { transform: "scale(1.15)" },
        },
        "bg-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "field-in": {
          from: { opacity: "0", transform: "translateX(-18px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "slide-in": {
          from: { opacity: "0", transform: "translateX(40px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        emblem: {
          "0%, 100%": { transform: "rotate(0) scale(1)" },
          "50%": { transform: "rotate(180deg) scale(1.2)" },
        },
        "emblem-glow": {
          "0%, 100%": { opacity: ".25" },
          "50%": { opacity: "1" },
        },
        sweep: {
          from: { transform: "translateX(-120%)" },
          to: { transform: "translateX(320%)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-7px)" },
          "40%": { transform: "translateX(7px)" },
          "60%": { transform: "translateX(-4px)" },
          "80%": { transform: "translateX(4px)" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(.85)" },
          "60%": { transform: "scale(1.05)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        spin: {
          to: { transform: "rotate(360deg)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0", transform: "scale(.4)" },
          "50%": { opacity: "1", transform: "scale(1)" },
        },
        draw: {
          from: { strokeDashoffset: "30" },
          to: { strokeDashoffset: "0" },
        },
        "glow-pulse": {
          "0%, 100%": {
            boxShadow: "0 0 0 rgba(223,183,109,0)",
          },
          "50%": {
            boxShadow: "0 0 22px rgba(223,183,109,.45)",
          },
        },
        letter: {
          from: {
            opacity: "0",
            transform: "translateY(18px) rotateX(70deg)",
            filter: "blur(4px)",
          },
          to: {
            opacity: "1",
            transform: "none",
            filter: "blur(0)",
          },
        },
        ripple: {
          from: {
            transform: "translate(-50%,-50%) scale(0)",
            opacity: ".6",
          },
          to: {
            transform: "translate(-50%,-50%) scale(1)",
            opacity: "0",
          },
        },
        grow: {
          from: { transform: "scaleX(0)", opacity: "0" },
          to: { transform: "scaleX(1)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        drift1: {
          "0%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(22vw,14vh) scale(1.25)" },
          "100%": { transform: "translate(6vw,30vh) scale(.9)" },
        },
        drift2: {
          "0%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(-24vw,-12vh) scale(1.2)" },
          "100%": { transform: "translate(-8vw,-28vh) scale(.9)" },
        },
        drift3: {
          "0%": { transform: "translate(0,0) scale(.9)" },
          "50%": { transform: "translate(16vw,-20vh) scale(1.3)" },
          "100%": { transform: "translate(-14vw,-6vh) scale(1)" },
        },
        drift4: {
          "0%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(-18vw,18vh) scale(1.15)" },
          "100%": { transform: "translate(12vw,8vh) scale(1.3)" },
        },
      },
      animation: {
        "bg-zoom": "bg-zoom 10s ease-in-out infinite alternate",
        "bg-in": "bg-in 1.2s ease backwards",
        rise: "rise .7s ease backwards",
        "field-in": "field-in .55s ease backwards",
        "slide-in": "slide-in .9s cubic-bezier(.2,.8,.2,1) backwards",
        emblem: "emblem 6s ease-in-out infinite",
        "emblem-glow": "emblem-glow 6s ease-in-out infinite",
        sweep: "sweep 4s ease-in-out 1s infinite",
        shake: "shake .45s ease",
        pop: "pop .4s ease backwards",
        spin: "spin .7s linear infinite",
        twinkle: "twinkle 3s ease-in-out infinite",
        draw: "draw .5s ease .1s backwards",
        "glow-pulse": "glow-pulse 3s ease-in-out 1.5s infinite",
        letter: "letter .6s cubic-bezier(.2,.8,.2,1) backwards",
        ripple: "ripple .7s ease-out both",
        grow: "grow .8s ease backwards",
        shimmer: "shimmer 4s linear infinite",
        drift1: "drift1 22s ease-in-out infinite alternate",
        drift2: "drift2 26s ease-in-out infinite alternate",
        drift3: "drift3 30s ease-in-out infinite alternate",
        drift4: "drift4 24s ease-in-out infinite alternate",
      },
      fontFamily: {
        cinzel: ["Cinzel", "serif"],
      },
    },
  },
  plugins: [],
};
