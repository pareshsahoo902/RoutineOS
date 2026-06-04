/* ============================================================
   RoutineOS — Insights / Analytics
   Wellness & consistency scores · streaks · trends (Chart.js)
   · habit heatmap · category performance · missed analysis
   ============================================================ */
import React from "react";
import Chart from "chart.js/auto";
import { ROS } from "../lib/ros.js";
import { Icon, CatIcon, catColor, ProgressRing } from "./ui.jsx";

function useChart(makeConfig, deps) {
  const ref = React.useRef(null);
  const inst = React.useRef(null);
  React.useEffect(() => {
    if (!ref.current) return;
    const cfg = makeConfig();
    inst.current = new Chart(ref.current.getContext("2d"), cfg);
    return () => { if (inst.current) inst.current.destroy(); };
  }, deps);
  return ref;
}

const FONT = "Nunito Sans, sans-serif";

function TrendChart({ data }) {
  const ref = useChart(() => {
    const ctx = document.createElement("canvas").getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 170);
    grad.addColorStop(0, "rgba(149,118,214,0.32)");
    grad.addColorStop(1, "rgba(149,118,214,0.02)");
    return {
      type: "line",
      data: {
        labels: data.map((d) => d.label),
        datasets: [{
          data: data.map((d) => d.value),
          borderColor: "#9576D6", borderWidth: 3, tension: 0.42,
          fill: true, backgroundColor: grad,
          pointBackgroundColor: "#fff", pointBorderColor: "#9576D6", pointBorderWidth: 2.5,
          pointRadius: data.length > 12 ? 0 : 4, pointHoverRadius: 6,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: "#3A2C50", padding: 10, cornerRadius: 12, displayColors: false, callbacks: { label: (c) => c.parsed.y + "%" } } },
        scales: {
          y: { min: 0, max: 100, ticks: { stepSize: 25, color: "#9A8FAC", font: { family: FONT, size: 11 }, callback: (v) => v + "%" }, grid: { color: "rgba(74,58,99,0.06)" }, border: { display: false } },
          x: { ticks: { color: "#9A8FAC", font: { family: FONT, size: 11 }, maxRotation: 0 }, grid: { display: false }, border: { display: false } },
        },
      },
    };
  }, [data]);
  return <div style={{ height: 180 }}><canvas ref={ref} /></div>;
}

function CategoryDoughnut({ perf }) {
  const ref = useChart(() => ({
    type: "doughnut",
    data: {
      labels: perf.map((p) => ROS.DEFAULT_CATEGORIES.find((c) => c.id === p.id)?.name || p.id),
      datasets: [{ data: perf.map((p) => p.score), backgroundColor: perf.map((p) => ROS.CAT_COLORS[p.id]?.fg || "#9576D6"), borderWidth: 0, hoverOffset: 6, borderRadius: 6, spacing: 2 }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: "68%",
      plugins: { legend: { display: false }, tooltip: { backgroundColor: "#3A2C50", padding: 10, cornerRadius: 12, callbacks: { label: (c) => " " + c.label + ": " + c.parsed + "%" } } },
    },
  }), [perf]);
  return <div style={{ height: 150, position: "relative" }}><canvas ref={ref} /></div>;
}

function ScoreCard({ value, label, hint, color }) {
  return (
    <div className="card pad" style={{ textAlign: "center" }}>
      <ProgressRing value={value / 100} size={104} stroke={11} gradient={false} track="var(--bg-tint)">
        <div className="ring-num" style={{ fontSize: 26, color }}>{value}</div>
        <div style={{ fontSize: 10, color: "var(--text-soft)", fontWeight: 700 }}>/ 100</div>
      </ProgressRing>
      <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15, marginTop: 10 }}>{label}</div>
      <div className="soft" style={{ fontSize: 12, marginTop: 2 }}>{hint}</div>
    </div>
  );
}

function Heatmap({ db }) {
  const cells = ROS.heatmap(db, 16);
  const color = (ratio) => {
    if (ratio === null) return "var(--hairline)";
    if (ratio === 0) return "var(--primary-soft)";
    const stops = ["#E9E1F8", "#D7C9F1", "#BFA9E7", "#9576D6", "#7E5DC4"];
    return stops[Math.min(4, Math.floor(ratio * 4.999))];
  };
  return (
    <div>
      <div className="heat">
        {cells.map((c, i) => (
          <i key={i} title={`${c.date}: ${c.ratio === null ? "—" : Math.round(c.ratio * 100) + "%"}`}
            style={{ background: color(c.ratio), opacity: c.future ? 0.4 : 1 }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6, marginTop: 12 }}>
        <span className="soft" style={{ fontSize: 11 }}>Less</span>
        {["#E9E1F8", "#D7C9F1", "#BFA9E7", "#9576D6", "#7E5DC4"].map((c) => <i key={c} style={{ width: 11, height: 11, borderRadius: 3, background: c, display: "inline-block" }} />)}
        <span className="soft" style={{ fontSize: 11 }}>More</span>
      </div>
    </div>
  );
}

function CatPerfRow({ p, delta }) {
  const meta = ROS.DEFAULT_CATEGORIES.find((c) => c.id === p.id);
  const col = catColor(p.id);
  return (
    <div className="list-row">
      <div className="lr-ico" style={{ background: col.bg, color: col.fg }}><CatIcon catId={p.id} size={18} /></div>
      <div className="lr-body">
        <div className="lr-title" style={{ fontSize: 14.5 }}>{meta?.name || p.id}</div>
        <div className="bar" style={{ marginTop: 6, background: col.bg }}><span style={{ width: p.score + "%", background: col.fg }} /></div>
      </div>
      <div style={{ textAlign: "right", minWidth: 52 }}>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15 }}>{p.score}%</div>
        {delta !== undefined && delta !== 0 && <div style={{ fontSize: 11, fontWeight: 700, color: delta > 0 ? "var(--mint-500)" : "var(--text-soft)" }}>{delta > 0 ? "▲" : "▼"} {Math.abs(delta)}</div>}
      </div>
    </div>
  );
}

export function Analytics({ db }) {
  const [range, setRange] = React.useState("week");
  const trend = range === "week" ? ROS.dailyTrend(db, 7).map((d) => ({ label: ROS.parse(d.date).toLocaleDateString(undefined, { weekday: "short" })[0], value: d.value }))
    : range === "month" ? ROS.dailyTrend(db, 30).map((d) => ({ label: ROS.parse(d.date).getDate() % 5 === 0 ? String(ROS.parse(d.date).getDate()) : "", value: d.value }))
    : ROS.weeklyTrend(db, 12);

  const wellness = ROS.wellnessScore(db);
  const consistency = ROS.consistencyScore(db);
  const streak = ROS.currentStreak(db);
  const longest = ROS.longestStreak(db);
  const rangeRate = ROS.completionRate(db, range === "week" ? 7 : range === "month" ? 30 : 90);
  const perf = ROS.categoryPerf(db, range === "week" ? 7 : 30);
  const improve = ROS.categoryImprovement(db);
  const best = perf[0], worst = perf[perf.length - 1], mostImproved = improve[0];
  const catName = (id) => ROS.DEFAULT_CATEGORIES.find((c) => c.id === id)?.name || id;

  return (
    <div className="screen">
      <div className="rise" style={{ marginTop: 4, marginBottom: 16 }}>
        <div className="eyebrow">Your progress</div>
        <h1 className="h-page" style={{ fontSize: 28 }}>Insights</h1>
      </div>

      <div className="seg rise" style={{ marginBottom: 18 }}>
        {["week", "month", "year"].map((r) => <button key={r} className={range === r ? "on" : ""} onClick={() => setRange(r)}>{r[0].toUpperCase() + r.slice(1)}</button>)}
      </div>

      {/* scores */}
      <div className="stagger" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <ScoreCard value={wellness} label="Wellness" hint="Overall balance" color="var(--primary)" />
        <ScoreCard value={consistency} label="Consistency" hint="Steady rhythm" color="var(--secondary)" />
      </div>

      {/* streak strip */}
      <div className="card pad rise" style={{ marginTop: 14, display: "flex", justifyContent: "space-around", textAlign: "center" }}>
        <div><div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}><Icon name="flame" size={20} color="var(--peach-400)" /><span className="val" style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 24 }}>{streak}</span></div><div className="key" style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4, fontWeight: 600 }}>Current streak</div></div>
        <div style={{ width: 1, background: "var(--hairline)" }} />
        <div><div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}><Icon name="award" size={20} color="var(--primary)" /><span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 24 }}>{longest}</span></div><div className="key" style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4, fontWeight: 600 }}>Longest streak</div></div>
        <div style={{ width: 1, background: "var(--hairline)" }} />
        <div><div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 24, color: "var(--mint-500)" }}>{rangeRate}%</div><div className="key" style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4, fontWeight: 600 }}>Completion</div></div>
      </div>

      {/* trend */}
      <div className="sec-head"><h3>Completion trend</h3></div>
      <div className="card pad rise"><TrendChart data={trend} /></div>

      {/* category breakdown */}
      <div className="sec-head"><h3>Category balance</h3></div>
      <div className="card pad rise" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ flex: 1.1, minWidth: 0, position: "relative" }}>
          <CategoryDoughnut perf={perf} />
        </div>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {perf.slice(0, 5).map((p) => (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: catColor(p.id).fg }} />
              <span style={{ flex: 1, color: "var(--text)", fontWeight: 600 }}>{catName(p.id)}</span>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--text-muted)" }}>{p.score}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* highlight cards */}
      <div className="stagger" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
        <div className="stat" style={{ background: "linear-gradient(135deg,var(--success-soft),var(--surface))" }}>
          <div className="soft" style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Thriving</div>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 17, marginTop: 6 }}>{best ? catName(best.id) : "—"}</div>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>{best ? best.score + "% kept" : ""}</div>
        </div>
        <div className="stat" style={{ background: "linear-gradient(135deg,var(--accent-soft),var(--surface))" }}>
          <div className="soft" style={{ fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Most improved</div>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 17, marginTop: 6 }}>{mostImproved ? catName(mostImproved.id) : "—"}</div>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>{mostImproved && mostImproved.delta > 0 ? "▲ " + mostImproved.delta + " pts" : "Holding steady"}</div>
        </div>
      </div>

      {/* gentle nudge instead of "worst" */}
      {worst && (
        <div className="card pad rise" style={{ marginTop: 14, display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: catColor(worst.id).bg, color: catColor(worst.id).fg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><CatIcon catId={worst.id} size={22} /></div>
          <div><div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15 }}>A little love for {catName(worst.id)}?</div>
            <p className="muted" style={{ fontSize: 13, marginTop: 2 }}>This area could use a gentle nudge — try one small step today.</p></div>
        </div>
      )}

      {/* heatmap */}
      <div className="sec-head"><h3>Consistency map</h3><span className="soft" style={{ fontSize: 12 }}>16 weeks</span></div>
      <div className="card pad rise"><Heatmap db={db} /></div>

      {/* category performance */}
      <div className="sec-head"><h3>By category</h3></div>
      <div className="list-card rise">
        {perf.map((p) => <CatPerfRow key={p.id} p={p} delta={(improve.find((x) => x.id === p.id) || {}).delta} />)}
      </div>

      <div style={{ height: 8 }} />
    </div>
  );
}
