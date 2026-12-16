/* =====================================================================
   LEMORA VANAM · ADMIN CONSOLE  (single-file component)

   Concept: "the garden gate". A fixed left rail holds the status dial
   (the one bold element), while the right side scrolls like a ledger.
   Access requests are a queue: one is read at a time, the rest wait.

   Structure
     1. Imports
     2. Config & mock data
     3. Palette & status tones
     4. Styles
     5. Utilities & hooks
     6. Pieces (backdrop, dial, rail, rows, queue, toast)
     7. Admin page
===================================================================== */

/* 1. IMPORTS ------------------------------------------------------- */
import React, { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Search, ShieldCheck, Ticket, UserRound, X } from "lucide-react";
import dashboard from "../assets/dashboard.png";

/* 2. CONFIG & MOCK DATA -------------------------------------------- */
const BACK_PAGE = "/dashboard";
const ACCOUNT_PAGE = "/account";
const STATUSES = ["Active", "Pending", "Expired", "Suspended"];
const HEADLINE = "Membership control center";

const INITIAL_MEMBERS = [
  { id: "LV-2026-0421", name: "Demo Member", email: "demo@lemoravanam.com", plan: "Premium", status: "Active", joined: "12 Feb 2026", referrals: 8 },
  { id: "LV-2026-0422", name: "Aarav Kumar", email: "aarav.k@example.com", plan: "Premium", status: "Active", joined: "18 Feb 2026", referrals: 4 },
  { id: "LV-2026-0423", name: "Meera Lakshmi", email: "meera.l@example.com", plan: "Premium", status: "Pending", joined: "02 Mar 2026", referrals: 0 },
  { id: "LV-2026-0424", name: "Karthik Raja", email: "karthik.r@example.com", plan: "Annual", status: "Active", joined: "11 Mar 2026", referrals: 6 },
  { id: "LV-2026-0425", name: "Priya Selvam", email: "priya.s@example.com", plan: "Premium", status: "Expired", joined: "22 Jan 2026", referrals: 2 },
  { id: "LV-2026-0426", name: "Naveen Prasath", email: "naveen.p@example.com", plan: "Premium", status: "Pending", joined: "05 Apr 2026", referrals: 1 },
];

const INITIAL_REQUESTS = [
  { id: "REQ-1042", name: "Aarav Kumar", email: "aarav.k@example.com", type: "Purchase code", date: "08 Dec 2026" },
  { id: "REQ-1043", name: "Meera Lakshmi", email: "meera.l@example.com", type: "Access code", date: "07 Dec 2026" },
  { id: "REQ-1044", name: "Naveen Prasath", email: "naveen.p@example.com", type: "Purchase code", date: "06 Dec 2026" },
];

/* 3. PALETTE & STATUS TONES ---------------------------------------- */
/* Canopy teal for depth, jasmine for text, marigold (the garland
   flower) as the single action colour. Status = colour + word.      */
const PALETTE = {
  canopy: "#051a16",
  jasmine: "#f4efe3",
  marigold: "#f5b83d",
  fern: "#5bc79b",
  hibiscus: "#ec6f86",
  ash: "#8c9a94",
};

const STATUS_TONE = {
  Active: { color: PALETTE.fern, text: "text-emerald-200" },
  Pending: { color: PALETTE.marigold, text: "text-amber-200" },
  Expired: { color: PALETTE.ash, text: "text-stone-400" },
  Suspended: { color: PALETTE.hibiscus, text: "text-rose-200" },
};

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5b83d]";

/* 4. STYLES -------------------------------------------------------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Figtree:wght@400;500;600&display=swap');

.av-root{--canopy:${PALETTE.canopy};--jasmine:${PALETTE.jasmine};--gold:${PALETTE.marigold};font-family:'Figtree',system-ui,sans-serif}
.av-serif{font-family:'Fraunces',Georgia,'Times New Roman',serif;font-variation-settings:"SOFT" 100}
.av-rail{scrollbar-width:none}.av-rail::-webkit-scrollbar{display:none}

/* the one orchestrated moment: headline rises, dial turns in */
.av-word{display:inline-block;transform:translateY(105%);animation:av-word .9s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes av-word{to{transform:none}}
.av-dial{opacity:0;animation:av-dial 1.3s cubic-bezier(.2,.8,.2,1) .35s forwards}
@keyframes av-dial{from{opacity:0;transform:rotate(-50deg) scale(.86)}to{opacity:1;transform:none}}
.av-fade{opacity:0;animation:av-fade .8s ease forwards}
@keyframes av-fade{to{opacity:1}}
.av-zoom{animation:av-zoom 22s ease-out forwards}
@keyframes av-zoom{from{transform:scale(1.12)}to{transform:scale(1.03)}}

/* ledger rows */
.av-reveal{opacity:0;transform:translateY(14px);transition:opacity .6s cubic-bezier(.2,.7,.2,1),transform .6s cubic-bezier(.2,.7,.2,1)}
.av-reveal.av-in{opacity:1;transform:none}
.av-row{position:relative;isolation:isolate}
.av-row::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1px;background:var(--gold);transform:scaleX(0);transform-origin:left;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
.av-row:hover::after,.av-row:focus-within::after{transform:scaleX(1)}
.av-name{transition:transform .45s cubic-bezier(.2,.7,.2,1),color .3s}
.av-row:hover .av-name,.av-row:focus-within .av-name{transform:translateX(8px);color:var(--gold)}
.av-flash-go::before,.av-flash-stop::before{content:"";position:absolute;inset:0 -14px;z-index:-1;border-radius:12px;pointer-events:none;animation:av-flash 1s ease-out forwards}
.av-flash-go::before{background:linear-gradient(90deg,rgba(91,199,155,.28),transparent 75%)}
.av-flash-stop::before{background:linear-gradient(90deg,rgba(236,111,134,.26),transparent 75%)}
@keyframes av-flash{from{opacity:1;transform:scaleX(.15);transform-origin:left}to{opacity:0;transform:scaleX(1);transform-origin:left}}

/* round action that opens into a label */
.av-pill .av-lbl{max-width:5.5rem;opacity:1;transition:max-width .45s cubic-bezier(.2,.7,.2,1),opacity .3s,margin .45s}
@media (min-width:768px){
  .av-pill .av-lbl{max-width:0;opacity:0;margin-left:-.25rem}
  .av-pill:hover .av-lbl,.av-pill:focus-visible .av-lbl{max-width:5.5rem;opacity:1;margin-left:0}
}
.av-pill:active{transform:scale(.94)}

/* queue */
.av-swap{animation:av-swap .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes av-swap{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}
.av-out{animation:av-out .32s ease forwards}
@keyframes av-out{to{opacity:0;transform:translateX(-30px)}}

/* dial */
.av-arc{transition:stroke-dasharray .8s cubic-bezier(.2,.7,.2,1),stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1),stroke-width .3s,opacity .3s;pointer-events:stroke;cursor:pointer}
.av-arc:hover{stroke-width:9}

.av-toast{animation:av-toast .45s cubic-bezier(.2,.9,.3,1.2) both}
@keyframes av-toast{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}
.av-pulse{animation:av-pulse 2s ease-in-out infinite}
@keyframes av-pulse{0%,100%{box-shadow:0 0 0 0 rgba(245,184,61,.55)}50%{box-shadow:0 0 0 6px rgba(245,184,61,0)}}

@media (prefers-reduced-motion:reduce){
  .av-word{transform:none;animation:none}
  .av-dial,.av-fade{opacity:1;animation:none}
  .av-zoom,.av-swap,.av-out,.av-toast,.av-pulse,.av-flash-go::before,.av-flash-stop::before{animation:none}
  .av-reveal{opacity:1;transform:none;transition:none}
  .av-arc,.av-row::after,.av-name,.av-pill .av-lbl{transition:none}
}
`;

/* 5. UTILITIES & HOOKS --------------------------------------------- */
const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* One shared IntersectionObserver for every reveal. */
let sharedObserver;
const observed = new WeakMap();

function observeOnce(el, onSeen) {
  if (typeof IntersectionObserver === "undefined") {
    onSeen();
    return () => {};
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const cb = observed.get(e.target);
          observed.delete(e.target);
          sharedObserver.unobserve(e.target);
          cb?.();
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
  }
  observed.set(el, onSeen);
  sharedObserver.observe(el);
  return () => {
    observed.delete(el);
    sharedObserver.unobserve(el);
  };
}

function useCountUp(target) {
  const [value, setValue] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      from.current = target;
      return undefined;
    }
    const start = performance.now();
    const origin = from.current;
    let raf = 0;
    const step = (now) => {
      const p = Math.min((now - start) / 800, 1);
      const next = Math.round(origin + (target - origin) * (1 - Math.pow(1 - p, 3)));
      setValue(next);
      from.current = next;
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return value;
}

/* Progress line, image parallax, scroll scrim and dial rotation:
   one passive listener, one rAF per frame, no re-renders. */
function useScrollFx({ progress, bg, scrim, ticks }) {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const calm = prefersReducedMotion();
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      if (scrim.current) scrim.current.style.opacity = String(0.08 + Math.min(y / 700, 1) * 0.5);
      if (!calm && bg.current) bg.current.style.transform = `translate3d(0,${-Math.min(y * 0.06, 60)}px,0)`;
      if (!calm && ticks.current) ticks.current.style.transform = `rotate(${y * 0.06}deg)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [progress, bg, scrim, ticks]);
}

const initials = (name) =>
  name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

/* 6. PIECES --------------------------------------------------------- */

/* --- background: your image, tinted teal, darker behind the rail --- */
const Backdrop = memo(function Backdrop({ bgRef, scrimRef }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-[#051a16]">
      <div ref={bgRef} className="absolute -inset-[6%] will-change-transform">
        <img
          src={dashboard}
          alt=""
          decoding="async"
          draggable={false}
          className="av-zoom h-full w-full object-cover object-center"
          style={{ filter: "saturate(1.1) contrast(1.05) brightness(.95)" }}
        />
      </div>
      <div className="absolute inset-0 bg-[#0c4a3a] opacity-60 mix-blend-soft-light" />
      <div
        className="absolute inset-0 mix-blend-soft-light"
        style={{ background: "radial-gradient(90% 70% at 100% 100%, rgba(245,184,61,.5), transparent 60%)" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(5,26,22,.94) 0%, rgba(5,26,22,.62) 34%, rgba(5,26,22,.22) 100%), linear-gradient(to bottom, rgba(5,26,22,.55) 0%, rgba(5,26,22,0) 30%, rgba(5,26,22,.45) 100%)",
        }}
      />
      <div ref={scrimRef} className="absolute inset-0 bg-[#051a16]" style={{ opacity: 0.08 }} />
    </div>
  );
});

function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => observeOnce(ref.current, () => setSeen(true)), []);

  return (
    <Tag
      ref={ref}
      className={`av-reveal ${seen ? "av-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

const StatusMark = memo(function StatusMark({ status }) {
  const tone = STATUS_TONE[status] ?? STATUS_TONE.Expired;
  return (
    <span className={`inline-flex items-center gap-2 text-xs ${tone.text}`}>
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${status === "Pending" ? "av-pulse" : ""}`}
        style={{ background: tone.color }}
      />
      {status}
    </span>
  );
});

/* --- the dial: members by status, doubles as the filter --- */
const TICKS = Array.from({ length: 60 }, (_, i) => i);
const GAP = 1.6;

const StatusDial = memo(function StatusDial({ counts, totalMembers, filter, onPick, ticksRef }) {
  const total = useCountUp(totalMembers);

  const arcs = useMemo(() => {
    let acc = 0;
    return STATUSES.map((s) => {
      const share = totalMembers ? (counts[s] / totalMembers) * 100 : 0;
      const arc = { s, len: Math.max(share - (share > 0 ? GAP : 0), 0), off: acc };
      acc += share;
      return arc;
    });
  }, [counts, totalMembers]);

  return (
    <div>
      <div className="av-dial relative mx-auto aspect-square w-60 sm:w-64 lg:w-56 xl:w-64">
        <svg ref={ticksRef} viewBox="0 0 100 100" className="absolute inset-0 h-full w-full will-change-transform" aria-hidden="true">
          {TICKS.map((i) => (
            <line
              key={i}
              x1="50"
              y1="1.5"
              x2="50"
              y2={i % 5 === 0 ? "5" : "3.4"}
              stroke={i % 5 === 0 ? PALETTE.marigold : "rgba(244,239,227,.3)"}
              strokeWidth={i % 5 === 0 ? 0.6 : 0.35}
              transform={`rotate(${i * 6} 50 50)`}
            />
          ))}
        </svg>

        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(244,239,227,.07)" strokeWidth="7" />
          {arcs.map(({ s, len, off }) => (
            <circle
              key={s}
              className="av-arc"
              cx="50"
              cy="50"
              r="38"
              fill="none"
              pathLength="100"
              strokeWidth="7"
              stroke={STATUS_TONE[s].color}
              strokeDasharray={`${len} ${100 - len}`}
              strokeDashoffset={-off}
              opacity={filter === "All" || filter === s ? 1 : 0.2}
              onClick={() => onPick(s)}
            />
          ))}
        </svg>

        <p className="av-serif absolute inset-0 flex flex-col items-center justify-center text-center leading-none text-[#f4efe3]">
          <span className="text-6xl font-semibold">{String(total).padStart(2, "0")}</span>
          <span className="mt-2 font-sans text-xs text-stone-300">members</span>
        </p>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm" aria-label="Filter members by status">
        {STATUSES.map((s) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => onPick(s)}
              aria-pressed={filter === s}
              className={`group flex w-full items-center gap-2.5 text-left transition-colors duration-300 ${FOCUS} ${
                filter === s ? "text-[#f4efe3]" : "text-stone-400 hover:text-[#f4efe3]"
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full transition-transform duration-300 group-hover:scale-150"
                style={{ background: STATUS_TONE[s].color }}
              />
              {s}
              <span className="av-serif ml-auto text-base font-semibold text-[#f4efe3]">{counts[s]}</span>
            </button>
          </li>
        ))}
      </ul>

      {filter !== "All" && (
        <button
          type="button"
          onClick={() => onPick("All")}
          className={`mt-4 inline-flex items-center gap-1.5 text-xs text-amber-200 underline decoration-amber-300/40 underline-offset-4 hover:decoration-amber-300 ${FOCUS}`}
        >
          <X size={12} aria-hidden="true" />
          Show everyone
        </button>
      )}
    </div>
  );
});

/* --- left rail: brand, headline, dial, section switch --- */
const Rail = memo(function Rail({ pendingCount, requestCount, dialProps, tab, onTab, tabs, onNavigate }) {
  const words = HEADLINE.split(" ");
  const allClear = pendingCount + requestCount === 0;

  const links = [
    { label: "My account", icon: UserRound, to: ACCOUNT_PAGE },
    { label: "Back to dashboard", icon: ArrowLeft, to: BACK_PAGE },
  ];

  return (
    <aside className="av-rail flex shrink-0 flex-col gap-9 px-5 pb-8 pt-7 sm:px-8 lg:sticky lg:top-0 lg:h-screen lg:w-[24rem] lg:overflow-y-auto lg:py-9 xl:w-[27rem]">
      <div className="av-fade flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="av-serif text-lg font-semibold text-[#f4efe3]">Lemora Vanam</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-amber-200/80">
            <ShieldCheck size={12} aria-hidden="true" />
            Admin console
          </p>
        </div>

        <nav aria-label="Page links" className="flex gap-2">
          {links.map(({ label, icon: Icon, to }) => (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              onClick={() => onNavigate(to)}
              className={`flex h-10 w-10 items-center justify-center rounded-full border border-amber-200/25 text-amber-100 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#f5b83d] hover:text-[#f5b83d] ${FOCUS}`}
            >
              <Icon size={15} aria-hidden="true" />
            </button>
          ))}
        </nav>
      </div>

      <div>
        <h1 aria-label={HEADLINE} className="av-serif text-5xl font-semibold leading-[1.02] text-[#f4efe3] drop-shadow-[0_4px_28px_rgba(0,0,0,.5)] lg:text-[3.4rem] xl:text-6xl">
          {words.map((w, i) => (
            <span key={w} aria-hidden="true" className="block overflow-hidden pb-[.1em]">
              <span className="av-word" style={{ animationDelay: `${0.12 + i * 0.12}s` }}>
                {w}
              </span>
            </span>
          ))}
        </h1>

        <p className="av-fade mt-5 max-w-sm text-sm leading-7 text-stone-300" style={{ animationDelay: "0.6s" }}>
          {allClear
            ? "Everyone is approved and every request is answered. Nothing is waiting on you."
            : `${pendingCount} ${pendingCount === 1 ? "member is" : "members are"} awaiting approval and ${requestCount} ${requestCount === 1 ? "request is" : "requests are"} open.`}
        </p>
      </div>

      <StatusDial {...dialProps} />

      <div role="tablist" aria-label="Admin sections" aria-orientation="vertical" className="mt-auto flex gap-6 lg:flex-col lg:gap-1">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active}
              aria-controls={`panel-${t.id}`}
              onClick={() => onTab(t.id)}
              className={`group flex items-center gap-3 py-2 text-left ${FOCUS}`}
            >
              <span
                aria-hidden="true"
                className={`h-px bg-[#f5b83d] transition-all duration-500 ${active ? "w-10" : "w-3 opacity-40 group-hover:w-6 group-hover:opacity-100"}`}
              />
              <span
                className={`av-serif text-2xl font-semibold transition-colors duration-300 ${
                  active ? "text-[#f4efe3]" : "text-stone-500 group-hover:text-amber-200"
                }`}
              >
                {t.label}
              </span>
              <span className={`text-xs ${active ? "text-[#f5b83d]" : "text-stone-500"}`}>{t.count}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
});

/* --- round action that opens into a label --- */
function Pill({ tone, icon: Icon, label, ...props }) {
  const styles =
    tone === "go"
      ? "border-emerald-300/30 text-emerald-200 hover:border-emerald-300/70 hover:bg-emerald-300/10"
      : "border-rose-300/30 text-rose-200 hover:border-rose-300/70 hover:bg-rose-300/10";

  return (
    <button
      type="button"
      className={`av-pill inline-flex h-9 items-center gap-2 overflow-hidden rounded-full border px-3 text-xs transition-[color,background-color,border-color,transform] duration-300 ${styles} ${FOCUS}`}
      {...props}
    >
      <Icon size={14} aria-hidden="true" className="shrink-0" />
      <span className="av-lbl overflow-hidden whitespace-nowrap">{label}</span>
    </button>
  );
}

/* --- members --- */
const MEMBER_COLS = "md:grid-cols-[minmax(0,1.8fr)_0.8fr_0.8fr_0.8fr_auto]";

const MemberRow = memo(function MemberRow({ member: m, index, flash, onApprove, onSuspend }) {
  const flashCls = flash === "go" ? "av-flash-go" : flash === "stop" ? "av-flash-stop" : "";

  return (
    <Reveal
      as="li"
      delay={Math.min(index, 5) * 50}
      className={`av-row ${flashCls} grid grid-cols-1 gap-3 border-b border-[#f4efe3]/10 py-6 md:items-center md:gap-5 ${MEMBER_COLS}`}
    >
      <div className="min-w-0">
        <p className="av-name av-serif truncate text-2xl font-semibold text-[#f4efe3]">{m.name}</p>
        <p className="mt-1 truncate text-xs text-stone-400">{m.email}</p>
        <p className="mt-0.5 text-[11px] text-stone-500">{m.id}</p>
      </div>

      <p className="flex items-center justify-between text-sm text-stone-200 md:block">
        <span className="text-xs text-stone-500 md:hidden">Plan</span>
        <span>
          {m.plan}
          <span className="block text-[11px] text-stone-500 md:mt-0.5">
            {m.referrals} {m.referrals === 1 ? "referral" : "referrals"}
          </span>
        </span>
      </p>

      <p className="flex items-center justify-between md:block">
        <span className="text-xs text-stone-500 md:hidden">Status</span>
        <StatusMark status={m.status} />
      </p>

      <p className="flex items-center justify-between text-sm text-stone-300 md:block">
        <span className="text-xs text-stone-500 md:hidden">Joined</span>
        {m.joined}
      </p>

      <div className="flex md:justify-end">
        {m.status !== "Active" ? (
          <Pill tone="go" icon={Check} label="Approve" onClick={() => onApprove(m.id)} aria-label={`Approve ${m.name}`} />
        ) : (
          <Pill tone="stop" icon={X} label="Suspend" onClick={() => onSuspend(m.id)} aria-label={`Suspend ${m.name}`} />
        )}
      </div>
    </Reveal>
  );
});

const MembersPanel = memo(function MembersPanel({ rows, total, filter, query, onQuery, flash, onApprove, onSuspend, onClear }) {
  return (
    <section id="panel-members" role="tabpanel" aria-labelledby="tab-members">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 className="av-serif text-4xl font-semibold text-[#f4efe3] sm:text-5xl">
            {filter === "All" ? "Everyone" : `${filter} members`}
          </h2>
          <p className="mt-2 text-sm text-stone-400">
            Showing {rows.length} of {total}. Data is demo until the API is connected.
          </p>
        </div>

        <label className="group relative block w-full sm:w-72">
          <span className="sr-only">Search members by name, email or ID</span>
          <Search
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-stone-400 transition-colors duration-300 group-focus-within:text-[#f5b83d]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search name, email or ID"
            className="w-full border-b border-[#f4efe3]/25 bg-transparent py-2.5 pl-7 pr-1 text-sm text-[#f4efe3] outline-none placeholder:text-stone-500"
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-[#f5b83d] transition-transform duration-500 group-focus-within:scale-x-100"
          />
        </label>
      </div>

      <div className="mt-10 hidden grid-cols-[minmax(0,1.8fr)_0.8fr_0.8fr_0.8fr_auto] gap-5 border-b border-[#f4efe3]/10 pb-3 text-xs text-stone-500 md:grid">
        <span>Member</span>
        <span>Plan</span>
        <span>Status</span>
        <span>Joined</span>
        <span className="w-9 text-right" aria-hidden="true" />
      </div>

      {rows.length === 0 ? (
        <div className="py-24">
          <p className="av-serif text-3xl text-[#f4efe3]">No members match that.</p>
          <p className="mt-3 text-sm text-stone-400">Try a different name, email or status.</p>
          <button
            type="button"
            onClick={onClear}
            className={`mt-6 text-sm text-amber-200 underline decoration-amber-300/40 underline-offset-4 hover:decoration-amber-300 ${FOCUS}`}
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <ul>
          {rows.map((m, i) => (
            <MemberRow
              key={m.id}
              member={m}
              index={i}
              flash={flash?.id === m.id ? flash.tone : null}
              onApprove={onApprove}
              onSuspend={onSuspend}
            />
          ))}
        </ul>
      )}
    </section>
  );
});

/* --- requests: a queue, one read at a time --- */
const RequestsPanel = memo(function RequestsPanel({ requests, selectedId, leaving, onSelect, onResolve }) {
  const current = requests.find((r) => r.id === selectedId) ?? requests[0];
  const waiting = requests.filter((r) => r !== current);
  const isLeaving = current ? leaving.includes(current.id) : false;

  return (
    <section id="panel-requests" role="tabpanel" aria-labelledby="tab-requests">
      <h2 className="av-serif text-4xl font-semibold text-[#f4efe3] sm:text-5xl">Access requests</h2>
      <p className="mt-2 text-sm text-stone-400">Purchase code and access code approvals, newest first.</p>

      {!current ? (
        <div className="py-24">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-300/50 text-emerald-200">
            <Check size={22} aria-hidden="true" />
          </span>
          <p className="av-serif mt-6 text-3xl text-[#f4efe3]">All caught up.</p>
          <p className="mt-2 text-sm text-stone-400">New access requests will show up here.</p>
        </div>
      ) : (
        <>
          <div key={current.id} className={`mt-14 ${isLeaving ? "av-out" : "av-swap"}`}>
            <p className="flex items-center gap-2 text-xs text-amber-200/90">
              <Ticket size={14} aria-hidden="true" />
              {current.id} · {current.date}
            </p>

            <p className="av-serif mt-5 max-w-2xl text-4xl font-semibold leading-[1.1] text-[#f4efe3] sm:text-6xl">
              {current.name} is asking for a {current.type.toLowerCase()}.
            </p>
            <p className="mt-4 text-sm text-stone-400">{current.email}</p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled={isLeaving}
                onClick={() => onResolve(current.id, true)}
                aria-label={`Approve request ${current.id} from ${current.name}`}
                className={`group inline-flex items-center gap-2 rounded-full bg-[#f5b83d] px-7 py-3.5 text-sm font-semibold text-[#1b1405] shadow-[0_10px_40px_rgba(245,184,61,.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_50px_rgba(245,184,61,.4)] active:scale-95 disabled:pointer-events-none disabled:opacity-60 ${FOCUS}`}
              >
                <Check size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:scale-125" />
                Approve
              </button>
              <button
                type="button"
                disabled={isLeaving}
                onClick={() => onResolve(current.id, false)}
                aria-label={`Decline request ${current.id} from ${current.name}`}
                className={`inline-flex items-center gap-2 rounded-full border border-[#f4efe3]/30 px-7 py-3.5 text-sm text-[#f4efe3] transition-all duration-300 hover:border-rose-300/70 hover:bg-rose-300/10 hover:text-rose-100 active:scale-95 disabled:pointer-events-none disabled:opacity-60 ${FOCUS}`}
              >
                <X size={16} aria-hidden="true" />
                Decline
              </button>
            </div>
          </div>

          {waiting.length > 0 && (
            <div className="mt-20">
              <p className="text-xs text-stone-500">Waiting after this ({waiting.length})</p>
              <ul className="mt-3">
                {waiting.map((r, i) => (
                  <Reveal as="li" key={r.id} delay={i * 60} className="border-b border-[#f4efe3]/10">
                    <button
                      type="button"
                      onClick={() => onSelect(r.id)}
                      className={`group flex w-full items-center justify-between gap-4 py-4 text-left ${FOCUS}`}
                    >
                      <span className="min-w-0">
                        <span className="av-serif block truncate text-xl text-stone-200 transition-all duration-300 group-hover:translate-x-2 group-hover:text-[#f5b83d]">
                          {r.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-stone-500">
                          {r.type} · {r.date}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-stone-500 transition-colors duration-300 group-hover:text-amber-200">
                        Review now
                      </span>
                    </button>
                  </Reveal>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
});

const Toast = memo(function Toast({ toast }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      {toast.text && (
        <div
          key={toast.id}
          className="av-toast flex items-center gap-2 rounded-full border border-emerald-300/40 bg-[#051a16]/95 px-5 py-2.5 text-sm text-emerald-100 shadow-[0_14px_50px_rgba(0,0,0,.6)] backdrop-blur"
        >
          <Check size={14} aria-hidden="true" />
          {toast.text}
        </div>
      )}
    </div>
  );
});

/* 7. ADMIN PAGE ---------------------------------------------------- */
function Admin() {
  const navigate = useNavigate();

  const progressRef = useRef(null);
  const bgRef = useRef(null);
  const scrimRef = useRef(null);
  const ticksRef = useRef(null);
  const timers = useRef({ toast: 0, flash: 0, leave: [] });

  const [tab, setTab] = useState("members");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [selectedId, setSelectedId] = useState(null);
  const [leaving, setLeaving] = useState([]);
  const [flash, setFlash] = useState(null);
  const [toast, setToast] = useState({ id: 0, text: "" });

  const deferredQuery = useDeferredValue(query);

  useScrollFx({ progress: progressRef, bg: bgRef, scrim: scrimRef, ticks: ticksRef });

  useEffect(() => {
    const t = timers.current;
    return () => {
      clearTimeout(t.toast);
      clearTimeout(t.flash);
      t.leave.forEach(clearTimeout);
    };
  }, []);

  /* derived */
  const counts = useMemo(() => {
    const c = { Active: 0, Pending: 0, Expired: 0, Suspended: 0 };
    members.forEach((m) => {
      if (c[m.status] !== undefined) c[m.status] += 1;
    });
    return c;
  }, [members]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return members.filter((m) => {
      const matchStatus = statusFilter === "All" || m.status === statusFilter;
      const matchQuery =
        !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [members, deferredQuery, statusFilter]);

  const tabs = useMemo(
    () => [
      { id: "members", label: "Members", count: members.length },
      { id: "requests", label: "Access requests", count: requests.length },
    ],
    [members.length, requests.length],
  );

  /* actions: stable references keep memoised rows quiet */
  const notify = useCallback((text) => {
    setToast((t) => ({ id: t.id + 1, text }));
    clearTimeout(timers.current.toast);
    timers.current.toast = setTimeout(() => setToast((t) => ({ ...t, text: "" })), 2400);
  }, []);

  const setMemberStatus = useCallback(
    (id, status, tone, verb) => {
      setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      setFlash({ id, tone });
      clearTimeout(timers.current.flash);
      timers.current.flash = setTimeout(() => setFlash(null), 1000);
      notify(`${id} ${verb}.`);
    },
    [notify],
  );

  const approveMember = useCallback((id) => setMemberStatus(id, "Active", "go", "approved"), [setMemberStatus]);
  const suspendMember = useCallback((id) => setMemberStatus(id, "Suspended", "stop", "suspended"), [setMemberStatus]);

  const resolveRequest = useCallback(
    (id, approve) => {
      setLeaving((l) => [...l, id]);
      notify(`${id} ${approve ? "approved" : "declined"}.`);
      const t = setTimeout(
        () => {
          setRequests((prev) => prev.filter((r) => r.id !== id));
          setLeaving((l) => l.filter((x) => x !== id));
          setSelectedId((s) => (s === id ? null : s));
        },
        prefersReducedMotion() ? 0 : 320,
      );
      timers.current.leave.push(t);
    },
    [notify],
  );

  const pickStatus = useCallback((s) => {
    setTab("members");
    setStatusFilter((f) => (s === "All" || f === s ? "All" : s));
  }, []);

  const clearFilters = useCallback(() => {
    setQuery("");
    setStatusFilter("All");
  }, []);

  const dialProps = {
    counts,
    totalMembers: members.length,
    filter: statusFilter,
    onPick: pickStatus,
    ticksRef,
  };

  return (
    <main className="av-root relative min-h-screen w-full max-w-full overflow-x-clip bg-[#051a16] text-[#f4efe3]">
      <style>{CSS}</style>
      <Backdrop bgRef={bgRef} scrimRef={scrimRef} />

      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-0.5">
        <div
          ref={progressRef}
          className="h-full origin-left bg-gradient-to-r from-[#f5b83d] to-[#5bc79b]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[90rem] lg:flex">
        <Rail
          pendingCount={counts.Pending}
          requestCount={requests.length}
          dialProps={dialProps}
          tab={tab}
          onTab={setTab}
          tabs={tabs}
          onNavigate={navigate}
        />

        <div className="min-w-0 flex-1 px-5 pb-16 pt-8 sm:px-8 lg:py-14 lg:pl-10 lg:pr-12">
          {tab === "members" ? (
            <MembersPanel
              rows={filtered}
              total={members.length}
              filter={statusFilter}
              query={query}
              onQuery={setQuery}
              flash={flash}
              onApprove={approveMember}
              onSuspend={suspendMember}
              onClear={clearFilters}
            />
          ) : (
            <RequestsPanel
              requests={requests}
              selectedId={selectedId}
              leaving={leaving}
              onSelect={setSelectedId}
              onResolve={resolveRequest}
            />
          )}

          <footer className="mt-20 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <span>© 2026 Lemora Vanam · Admin</span>
            <span>
              {counts.Active} of {members.length} members active
            </span>
          </footer>
        </div>
      </div>

      <Toast toast={toast} />
    </main>
  );
}

export default memo(Admin);