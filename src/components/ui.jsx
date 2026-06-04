/* ============================================================
   RoutineOS — Shared components + icon set
   Line icons: 1.8 stroke, round caps/joins (matches logo aesthetic)
   ============================================================ */
import React, { useMemo } from "react";
import { ROS } from "../lib/ros.js";
import { asset } from "../lib/asset.js";

const I_PATHS = {
  // nav
  home: <path d="M3.5 11.5 12 4l8.5 7.5M5.5 10v9a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-9" />,
  insights: <g><path d="M4 19h16" /><path d="M7 19v-6M12 19V6M17 19v-9" /></g>,
  ruler: <g><rect x="3" y="8" width="18" height="8" rx="2" /><path d="M7 8v3M11 8v4M15 8v3M19 8v3" /></g>,
  gear: <g><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v2.5M12 19v2.5M21.5 12H19M5 12H2.5M18.7 5.3l-1.7 1.7M7 17l-1.7 1.7M18.7 18.7 17 17M7 7 5.3 5.3" /></g>,
  // categories
  heart: <path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10Z" />,
  dumbbell: <g><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" /></g>,
  pill: <g><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-45 12 12)" /><path d="M9 9l6 6" /></g>,
  sparkle: <path d="M12 3c.4 3.6 1.4 4.6 5 5-3.6.4-4.6 1.4-5 5-.4-3.6-1.4-4.6-5-5 3.6-.4 4.6-1.4 5-5ZM18.5 13c.2 1.6.7 2.1 2.3 2.3-1.6.2-2.1.7-2.3 2.3-.2-1.6-.7-2.1-2.3-2.3 1.6-.2 2.1-.7 2.3-2.3Z" />,
  lotus: <path d="M12 20c-4 0-7-2.2-7-5 1.6 0 3 .5 4 1.3C8.4 13.5 10 11 12 9c2 2 3.6 4.5 3 7.3 1-.8 2.4-1.3 4-1.3 0 2.8-3 5-7 5Zm0-11c-1.2-1.6-1.2-3.4 0-5 1.2 1.6 1.2 3.4 0 5Z" />,
  wallet: <g><rect x="3.5" y="6" width="17" height="13" rx="3" /><path d="M3.5 9.5h12a2 2 0 0 1 0 4h-2.5" /><circle cx="16" cy="11.5" r="1" fill="currentColor" stroke="none" /></g>,
  moon: <path d="M20 13.5A8 8 0 1 1 10.5 4 6.5 6.5 0 0 0 20 13.5Z" />,
  bulb: <g><path d="M9 17h6M9.5 20h5M8 12a5 5 0 1 1 8 0c-.8 1-1.5 1.6-1.5 3h-5C9.5 13.6 8.8 13 8 12Z" /></g>,
  book: <path d="M5 4.5h9a2 2 0 0 1 2 2V20a2 2 0 0 0-2-2H5Zm0 0V18m0 0a2 2 0 0 0 2 2h12V6.5" />,
  briefcase: <g><rect x="3" y="8" width="18" height="11" rx="2.5" /><path d="M8.5 8V6.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V8M3 13.5h18" /></g>,
  pot: <g><path d="M5 11h14v4.5a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 5 15.5V11Z" /><path d="M3.5 11h17" /><path d="M9 8.2c.7-.8-.7-1.6 0-2.6M12 8.2c.7-.8-.7-1.6 0-2.6M15 8.2c.7-.8-.7-1.6 0-2.6" /></g>,
  drop: <path d="M12 3.5c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0c0-3 2-5.5 5-9.5Z" />,
  walk: <g><circle cx="13" cy="4.5" r="1.6" /><path d="M11 9l2-1 2 2 2 1M13 8l-1 5 2 5M12 13l-3 1-1 4" /></g>,
  pen: <path d="M4 20l1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3" />,
  // ui
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  checkBold: <path d="M5 12.5l4.5 4.5L19 7" strokeWidth="3" />,
  plus: <path d="M12 5v14M5 12h14" />,
  flame: <path d="M12 3c2.5 3 4.5 5 4.5 8a4.5 4.5 0 0 1-9 0c0-1.2.5-2.2 1.3-3 .2 1 .8 1.6 1.6 1.8C9.8 7.8 10.5 5.6 12 3Z" />,
  chevron: <path d="M9 6l6 6-6 6" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  back: <path d="M15 6l-6 6 6 6" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  share: <g><path d="M12 15V4M8.5 7.5 12 4l3.5 3.5" /><path d="M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" /></g>,
  download: <g><path d="M12 4v11M8.5 11.5 12 15l3.5-3.5" /><path d="M5 19h14" /></g>,
  sun: <g><circle cx="12" cy="12" r="4" /><path d="M12 2v2.5M12 19.5V22M22 12h-2.5M4.5 12H2M19 5l-1.7 1.7M6.7 17.3 5 19M19 19l-1.7-1.7M6.7 6.7 5 5" /></g>,
  trash: <path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M7 7l1 12a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-12" />,
  target: <g><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="0.6" fill="currentColor" stroke="none" /></g>,
  calendar: <g><rect x="4" y="5.5" width="16" height="15" rx="2.5" /><path d="M4 9.5h16M8 3.5v3M16 3.5v3" /></g>,
  trendUp: <path d="M4 16l5-5 3 3 8-8M15 6h5v5" />,
  leaf: <path d="M5 19C4 13 7 6 19 5c1 11-5 14-11 14-2 0-3-.8-3-.8Zm3-1c2.5-4 5-6 8-7.5" />,
  award: <g><circle cx="12" cy="9" r="5" /><path d="M9 13.5 8 21l4-2 4 2-1-7.5" /></g>,
  bell: <path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 5 2 6 2 6H4.5s2-1 2-6ZM10 20a2 2 0 0 0 4 0" />,
  edit: <path d="M5 19l1-4L16 5a2 2 0 0 1 3 3L9 18l-4 1Z" />,
  scale: <g><path d="M12 4v3" /><rect x="4" y="7" width="16" height="13" rx="3" /><path d="M8 11.5h8" /></g>,
};

export function Icon({ name, size = 22, stroke = 1.8, color = "currentColor", style }) {
  const p = I_PATHS[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      style={{ display: "block", flexShrink: 0, ...style }}>
      {p || null}
    </svg>
  );
}

export function CatIcon({ catId, size = 22, stroke = 1.9 }) {
  const meta = ROS.DEFAULT_CATEGORIES.find((c) => c.id === catId);
  return <Icon name={meta ? meta.icon : "leaf"} size={size} stroke={stroke} />;
}
export function catColor(catId) { return ROS.CAT_COLORS[catId] || ROS.CAT_COLORS.custom; }

/* ---------- Progress ring ---------- */
export function ProgressRing({ value = 0, size = 188, stroke = 16, children, gradient = true, track }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(1, value)));
  const gid = useMemo(() => "rg" + Math.random().toString(36).slice(2, 7), []);
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#BFA9E7" />
            <stop offset="55%" stopColor="#9576D6" />
            <stop offset="100%" stopColor="#EC8BAF" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track || "var(--primary-soft)"} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={gradient ? `url(#${gid})` : "var(--primary)"} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={off}
          style={{ transition: "stroke-dashoffset .9s cubic-bezier(.2,.7,.3,1)" }} />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

/* ---------- Check toggle ---------- */
export function CheckBubble({ on, color }) {
  return (
    <div className={"check" + (on ? " on" : "")} style={on && color ? { background: color, borderColor: "transparent" } : undefined}>
      <Icon name="check" size={17} stroke={3} color="#fff" />
    </div>
  );
}

/* ---------- Confetti burst ---------- */
export function Confetti({ show }) {
  if (!show) return null;
  const cols = ["#9576D6", "#F2A9C4", "#F6B98E", "#5FC78D", "#BFA9E7"];
  const bits = Array.from({ length: 16 }).map((_, i) => ({
    left: 12 + Math.random() * 76, delay: Math.random() * 0.18,
    bg: cols[i % cols.length], dx: (Math.random() - 0.5) * 80,
  }));
  return (
    <div className="confetti">
      {bits.map((b, i) => (
        <i key={i} style={{ left: b.left + "%", background: b.bg, animationDelay: b.delay + "s", transform: `translateX(${b.dx}px)` }} />
      ))}
    </div>
  );
}

/* ---------- Toast ---------- */
export function Toast({ msg }) { return msg ? <div className="toast">{msg}</div> : null; }

/* ---------- Splash screen ---------- */
export function SplashScreen({ leaving }) {
  return (
    <div className={"splash" + (leaving ? " leaving" : "")}>
      <img className="splash-logo" src={asset("assets/images/splashscreen.png")} alt="RoutineOS — Plan · Track · Grow" />
      <div className="splash-dots"><i /><i /><i /></div>
    </div>
  );
}

/* ---------- Bottom nav ---------- */
export function BottomNav({ tab, onTab, onAdd }) {
  const item = (id, icon, label) => (
    <button className={"navitem" + (tab === id ? " on" : "")} onClick={() => onTab(id)}>
      <Icon name={icon} size={24} stroke={tab === id ? 2.2 : 1.9} />
      <span className="lbl">{label}</span>
    </button>
  );
  return (
    <nav className="bottomnav">
      {item("home", "home", "Today")}
      {item("insights", "insights", "Insights")}
      <button className="navitem" onClick={onAdd} aria-label="Add routine">
        <span className="fab"><Icon name="plus" size={26} stroke={2.4} color="#fff" /></span>
      </button>
      {item("measure", "ruler", "Body")}
      {item("settings", "gear", "Settings")}
    </nav>
  );
}

/* ---------- Tiny sparkline / bar chart (canvas-free, svg) ---------- */
export function MiniBars({ data, max = 100, height = 64 }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height }}>
      {data.map((d, i) => {
        const h = Math.max(6, (d.value / max) * height);
        const hot = d.value >= 80;
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{
              width: "100%", height: h, borderRadius: 8,
              background: hot ? "linear-gradient(180deg,var(--lavender-400),var(--lavender-600))" : "var(--primary-soft)",
              transition: "height .6s cubic-bezier(.2,.7,.3,1)",
            }} />
            <span style={{ fontSize: 10.5, color: "var(--text-soft)", fontWeight: 700 }}>{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
