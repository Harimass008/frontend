import { useEffect } from "react";
import { useReducedMotion } from "motion/react";

const OWN_MOTION_ROUTES = new Set(["/user", "/adminlogin", "/admin-login", "/admin/login"]);
const REVEAL = "main h1, main h2, main form label, .av-root h1, .av-root h2, [data-reveal]";
const CARDS = ".db-card, .vn-form, .pc-panel, .lv-panel, [id^='card-'], .av-root article";
const EASE = "cubic-bezier(.2,.8,.2,1)";

/* Animate existing elements without adding layout wrappers or changing styles.
   Individual transform properties coexist with Motion's transform animations. */
export default function PageMotionEffects({ rootRef, pathname }) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduce || OWN_MOTION_ROUTES.has(pathname)) return;

    const seen = new WeakSet();
    const animations = new Set();
    const tilts = new Map();
    const presses = new Map();
    const hover = new Map();
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    const play = (element, frames, options) => {
      const animation = element.animate(frames, options);
      animations.add(animation);
      animation.onfinish = () => {
        if (options.fill !== "forwards") animations.delete(animation);
      };
      return animation;
    };
    const stop = (map, element) => {
      const animation = map.get(element);
      animation?.cancel();
      animations.delete(animation);
      map.delete(element);
    };

    const hasSeenAncestor = (element) => {
      let parent = element.parentElement;
      while (parent && parent !== root) {
        if (seen.has(parent)) return true;
        parent = parent.parentElement;
      }
      return false;
    };
    const revealDelay = (target, index) => {
      if (!target.hasAttribute("data-reveal") || !target.parentElement) {
        return Math.min(index, 4) * 80;
      }
      const siblings = Array.from(target.parentElement.children).filter(child => child.hasAttribute("data-reveal"));
      const position = siblings.indexOf(target);
      return Math.min(Math.max(position, 0), 6) * 70;
    };

    const observer = new IntersectionObserver((entries) => {
      entries.filter(entry => entry.isIntersecting).forEach(({ target }, index) => {
        observer.unobserve(target);
        play(target, [
          { translate: "0 24px", rotate: "x -12deg" },
          { translate: "0 0", rotate: "x 0deg" },
        ], { duration: 650, delay: revealDelay(target, index), easing: EASE });
      });
    }, { threshold: 0.15 });
    const scan = () => {
      root.querySelectorAll(REVEAL).forEach(element => {
        if (seen.has(element) || hasSeenAncestor(element)) return;
        seen.add(element);
        observer.observe(element);
      });
      // Dispose effects for removed tabs/cards.
      for (const map of [tilts, presses, hover]) {
        for (const element of map.keys()) if (!root.contains(element)) stop(map, element);
      }
    };
    scan();
    const mutations = new MutationObserver(scan);
    mutations.observe(root, { childList: true, subtree: true });

    const buttonFor = (event) => {
      const button = event.target.closest?.("button");
      return button && root.contains(button) && !button.disabled &&
        !button.closest('[inert], [aria-busy="true"]') ? button : null;
    };
    const move = (event) => {
      if (event.pointerType !== "mouse" || !finePointer.matches) return;
      const card = event.target.closest?.(CARDS);
      if (!card || card.contains(document.activeElement)) return;
      const box = card.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      const current = getComputedStyle(card).rotate;
      stop(tilts, card);
      tilts.set(card, play(card, [
        { rotate: current },
        { rotate: `${-y} ${x} 0 ${Math.hypot(x, y) * 5}deg` },
      ], { duration: 220, easing: EASE, fill: "forwards" }));
    };
    const over = (event) => {
      const button = buttonFor(event);
      if (!button || event.pointerType !== "mouse" || button.contains(event.relatedTarget)) return;
      // Shared AnimatedButton already has spring hover/tap effects.
      if (button.hasAttribute("data-own-motion")) return;
      stop(hover, button);
      hover.set(button, play(button, [{ scale: "1" }, { scale: "1.035" }],
        { duration: 220, easing: EASE, fill: "forwards" }));
    };
    const out = (event) => {
      for (const map of [tilts, hover, presses]) {
        for (const element of map.keys()) {
          if (!element.contains(event.relatedTarget)) stop(map, element);
        }
      }
    };
    const down = (event) => {
      const button = buttonFor(event);
      if (!button || button.hasAttribute("data-own-motion")) return;
      stop(presses, button);
      presses.set(button, play(button, [{ scale: "1" }, { scale: ".96" }],
        { duration: 120, easing: EASE, fill: "forwards" }));
      play(button, [
        { boxShadow: "0 0 0 0 rgba(229,187,114,.45)" },
        { boxShadow: "0 0 0 12px rgba(229,187,114,0)" },
      ], { duration: 650, easing: "ease-out" });
    };
    const release = () => {
      for (const element of presses.keys()) stop(presses, element);
    };
    const flatten = () => {
      for (const element of tilts.keys()) stop(tilts, element);
    };
    const events = { pointermove: move, pointerover: over, pointerout: out, pointerdown: down, focusin: flatten };
    Object.entries(events).forEach(([name, handler]) => root.addEventListener(name, handler));
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", flatten);

    return () => {
      observer.disconnect();
      mutations.disconnect();
      Object.entries(events).forEach(([name, handler]) => root.removeEventListener(name, handler));
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", flatten);
      animations.forEach(animation => animation.cancel());
    };
  }, [rootRef, pathname, reduce]);

  return null;
}
