/* ============================================================
   RoutineOS — Measurements (Body)
   Weight goal · per-metric trend chart · history · add sheet
   ============================================================ */
import React from "react";
import Chart from "chart.js/auto";
import { ROS } from "../lib/ros.js";
import { Icon, ProgressRing } from "./ui.jsx";

function useChart2(makeConfig, deps) {
  const ref = React.useRef(null);
  const inst = React.useRef(null);
  React.useEffect(() => {
    if (!ref.current) return;
    inst.current = new Chart(ref.current.getContext("2d"), makeConfig());
    return () => { if (inst.current) inst.current.destroy(); };
  }, deps);
  return ref;
}

const METRICS = [
  { k: "weight", label: "Weight", unit: "kg" },
  { k: "waist", label: "Waist", unit: "cm" },
  { k: "chest", label: "Chest", unit: "cm" },
  { k: "biceps", label: "Biceps", unit: "cm" },
  { k: "hips", label: "Hips", unit: "cm" },
  { k: "neck", label: "Neck", unit: "cm" },
  { k: "bodyFat", label: "Body Fat", unit: "%" },
];

function MetricTrend({ rows, metric, color }) {
  const data = rows.filter((r) => r[metric] != null);
  const ref = useChart2(() => {
    const ctx = document.createElement("canvas").getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 190);
    grad.addColorStop(0, color + "44");
    grad.addColorStop(1, color + "05");
    return {
      type: "line",
      data: {
        labels: data.map((r) => ROS.fmtPretty(r.completionDate)),
        datasets: [{ data: data.map((r) => r[metric]), borderColor: color, borderWidth: 3, tension: 0.4, fill: true, backgroundColor: grad, pointBackgroundColor: "#fff", pointBorderColor: color, pointBorderWidth: 2.5, pointRadius: 4, pointHoverRadius: 6 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: "#3A2C50", padding: 10, cornerRadius: 12, displayColors: false } },
        scales: {
          y: { ticks: { color: "#9A8FAC", font: { family: "Nunito Sans", size: 11 } }, grid: { color: "rgba(74,58,99,0.06)" }, border: { display: false } },
          x: { ticks: { color: "#9A8FAC", font: { family: "Nunito Sans", size: 10 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 5 }, grid: { display: false }, border: { display: false } },
        },
      },
    };
  }, [rows, metric, color]);
  return <div style={{ height: 190 }}><canvas ref={ref} /></div>;
}

function AddMeasureSheet({ onClose, onSave, last }) {
  const [v, setV] = React.useState({});
  const set = (k, val) => setV((o) => ({ ...o, [k]: val }));
  const save = () => {
    const rec = {};
    METRICS.forEach((m) => { if (v[m.k] !== undefined && v[m.k] !== "") rec[m.k] = +v[m.k]; });
    onSave(rec); onClose();
  };
  const any = Object.values(v).some((x) => x !== "" && x !== undefined);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grab" />
        <h2 style={{ fontSize: 22, marginBottom: 4 }}>Today's check-in</h2>
        <p className="muted" style={{ fontSize: 14, marginBottom: 18 }}>Log what you like — empty fields are skipped.</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {METRICS.map((m) => (
            <div className="field" key={m.k} style={{ marginBottom: 0 }}>
              <label>{m.label}</label>
              <div className="input-suffix">
                <input className="input" inputMode="decimal" placeholder={last && last[m.k] != null ? String(last[m.k]) : "—"} value={v[m.k] || ""} onChange={(e) => set(m.k, e.target.value)} />
                <span className="unit">{m.unit}</span>
              </div>
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} disabled={!any} onClick={save}>Save check-in</button>
      </div>
    </div>
  );
}

export function Measurements({ db, actions }) {
  const rows = [...db.measurements].sort((a, b) => a.completionDate.localeCompare(b.completionDate));
  const last = rows[rows.length - 1];
  const first = rows[0];
  const [metric, setMetric] = React.useState("weight");
  const [adding, setAdding] = React.useState(false);
  const m = METRICS.find((x) => x.k === metric);
  const col = metric === "weight" ? "#9576D6" : metric === "bodyFat" ? "#EC8BAF" : "#5FC78D";

  const target = db.profile?.targetWeight ? +db.profile.targetWeight : null;
  const startW = first?.weight, curW = last?.weight;
  let goalPct = 0;
  if (target && startW != null && curW != null && startW !== target) goalPct = Math.max(0, Math.min(1, (startW - curW) / (startW - target)));

  const delta = (k) => (first && last && first[k] != null && last[k] != null) ? +(last[k] - first[k]).toFixed(1) : null;

  return (
    <div className="screen">
      <div className="rise" style={{ marginTop: 4, marginBottom: 16, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div><div className="eyebrow">Your body</div><h1 className="h-page" style={{ fontSize: 28 }}>Measurements</h1></div>
        <button className="btn btn-soft" style={{ minHeight: 44, padding: "10px 16px" }} onClick={() => setAdding(true)}><Icon name="plus" size={18} stroke={2.4} /> Log</button>
      </div>

      {rows.length === 0 ? (
        <div className="card empty rise" style={{ marginTop: 20 }}>
          <div className="emoji-orb"><Icon name="scale" size={34} color="var(--primary)" /></div>
          <h3>Your story starts here</h3>
          <p>Log your first measurement to begin watching your gentle progress unfold.</p>
          <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => setAdding(true)}><Icon name="plus" size={18} stroke={2.4} /> Add measurement</button>
        </div>
      ) : (
        <React.Fragment>
          {/* weight goal hero */}
          <div className="card pad rise" style={{ display: "flex", alignItems: "center", gap: 18, background: "linear-gradient(135deg,var(--surface),var(--primary-tint))" }}>
            <ProgressRing value={goalPct} size={116} stroke={12}>
              <div className="ring-num" style={{ fontSize: 26 }}>{curW}<span style={{ fontSize: 13, color: "var(--text-soft)" }}>kg</span></div>
              <div style={{ fontSize: 10.5, color: "var(--text-muted)", fontWeight: 700 }}>current</div>
            </ProgressRing>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 17 }}>{target ? `${Math.round(goalPct * 100)}% to goal` : "Tracking weight"}</div>
              {target && <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>{Math.abs((curW - target)).toFixed(1)} kg to your {target} kg goal. {delta("weight") < 0 ? `Down ${Math.abs(delta("weight"))} kg so far 🌿` : "Keep going."}</p>}
            </div>
          </div>

          {/* metric chips */}
          <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "16px 2px", margin: "0 -2px" }}>
            {METRICS.map((x) => (
              <button key={x.k} className={"chip" + (metric === x.k ? " on" : "")} style={{ whiteSpace: "nowrap" }} onClick={() => setMetric(x.k)}>{x.label}</button>
            ))}
          </div>

          {/* trend */}
          <div className="card pad rise">
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
              <div><span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 24 }}>{last[metric] ?? "—"}</span> <span className="muted" style={{ fontSize: 14 }}>{m.unit}</span></div>
              {delta(metric) != null && <div className="tag" style={{ background: delta(metric) <= 0 && metric !== "biceps" ? "var(--success-soft)" : "var(--primary-soft)", color: delta(metric) <= 0 && metric !== "biceps" ? "var(--mint-500)" : "var(--primary)" }}>{delta(metric) > 0 ? "+" : ""}{delta(metric)} {m.unit} all-time</div>}
            </div>
            <MetricTrend rows={rows} metric={metric} color={col} />
          </div>

          {/* latest snapshot grid */}
          <div className="sec-head"><h3>Latest snapshot</h3><span className="soft" style={{ fontSize: 12 }}>{ROS.fmtPretty(last.completionDate)}</span></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {METRICS.map((x) => (
              <div className="stat" key={x.k} style={{ padding: 13 }}>
                <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 19 }}>{last[x.k] ?? "—"}<span style={{ fontSize: 11, color: "var(--text-soft)", fontWeight: 600 }}> {x.unit}</span></div>
                <div className="key" style={{ fontSize: 11.5, marginTop: 3 }}>{x.label}</div>
              </div>
            ))}
          </div>

          {/* history */}
          <div className="sec-head"><h3>History</h3></div>
          <div className="list-card rise">
            {[...rows].reverse().map((r) => (
              <div className="list-row" key={r.id}>
                <div className="lr-ico" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}><Icon name="calendar" size={17} /></div>
                <div className="lr-body"><div className="lr-title" style={{ fontSize: 14.5 }}>{ROS.parse(r.completionDate).toLocaleDateString(undefined, { month: "long", day: "numeric" })}</div>
                  <div className="lr-sub">{r.weight} kg · {r.bodyFat}% fat · {r.waist} cm waist</div></div>
              </div>
            ))}
          </div>
          <div style={{ height: 8 }} />
        </React.Fragment>
      )}

      {adding && <AddMeasureSheet onClose={() => setAdding(false)} onSave={actions.addMeasurement} last={last} />}
    </div>
  );
}
