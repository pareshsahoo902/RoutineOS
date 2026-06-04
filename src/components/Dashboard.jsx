/* ============================================================
   RoutineOS — Home Dashboard (hero screen)
   Greeting · progress ring · today's tasks · streaks · quick stats
   ============================================================ */
import React from "react";
import { ROS } from "../lib/ros.js";
import { Icon, CatIcon, catColor, ProgressRing, CheckBubble, Confetti } from "./ui.jsx";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function TaskRow({ t, onComplete, onUndo }) {
  const col = catColor(t.routine.categoryId);
  const multi = t.isDaily && t.target > 1;
  const r = t.routine;
  const periodLabel = r.frequencyType === "daily"
    ? (multi ? `${t.count} of ${t.target} today` : "Daily")
    : `${t.period.done} of ${t.period.target} ${t.period.label}`;

  return (
    <div className={"task" + (t.complete ? " done" : "")}>
      <div className="task-ico" style={{ background: col.bg, color: col.fg }}><CatIcon catId={r.categoryId} size={22} /></div>
      <div className="task-body">
        <div className="task-name">{r.name}</div>
        <div className="task-meta">
          <span style={{ width: 6, height: 6, borderRadius: 3, background: col.fg, display: "inline-block" }} />
          {periodLabel}
        </div>
      </div>

      {multi ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {t.count > 0 && <button className="btn-ghost" onClick={() => onUndo(r.id)} style={{ color: "var(--text-soft)", padding: 4 }} aria-label="Undo one"><Icon name="back" size={18} /></button>}
          <button onClick={() => (t.complete ? null : onComplete(r.id))} aria-label="Add one"
            style={{ minWidth: 54, height: 38, borderRadius: 999, padding: "0 6px",
              background: t.complete ? "linear-gradient(135deg,var(--mint-300),var(--mint-500))" : col.bg,
              color: t.complete ? "#fff" : col.fg, fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            {t.complete ? <Icon name="check" size={18} stroke={3} color="#fff" /> : <React.Fragment><Icon name="plus" size={15} stroke={2.6} /> {t.count}/{t.target}</React.Fragment>}
          </button>
        </div>
      ) : (
        <button onClick={() => (t.complete ? onUndo(r.id) : onComplete(r.id))} aria-label={t.complete ? "Mark incomplete" : "Mark complete"} style={{ padding: 2 }}>
          <CheckBubble on={t.complete} />
        </button>
      )}
    </div>
  );
}

export function Dashboard({ db, actions, onAdd, onTab }) {
  const date = ROS.today();
  const prog = ROS.todayProgress(db, date);
  const streak = ROS.currentStreak(db);
  const weekPct = ROS.completionRate(db, 7);
  const [celebrate, setCelebrate] = React.useState(false);

  const incomplete = prog.tasks.filter((t) => !t.complete);
  const complete = prog.tasks.filter((t) => t.complete);
  const allDone = prog.tasks.length > 0 && incomplete.length === 0;

  const handleComplete = (id) => {
    const before = ROS.todayProgress(db, date);
    actions.logComplete(id, date);
    const after = ROS.todayProgress({ ...db, logs: [...db.logs, { id: -1, routineId: id, completionDate: date }] }, date);
    if (after.done === after.total && after.total > 0 && before.done < before.total) {
      setCelebrate(true); setTimeout(() => setCelebrate(false), 1300);
      actions.toast("All done for today — beautiful work 🌿");
    }
  };

  const dateLabel = ROS.parse(date).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const ringPct = Math.round(prog.fraction * 100);

  return (
    <div className="screen">
      <Confetti show={celebrate} />

      {/* greeting */}
      <div className="rise" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18, marginTop: 4 }}>
        <div>
          <div className="h-greet">{greeting()},</div>
          <h1 style={{ fontSize: 28 }}>{db.profile?.name || "friend"} 🌿</h1>
          <div className="soft" style={{ fontSize: 13, marginTop: 2 }}>{dateLabel}</div>
        </div>
        {streak > 0 && <div className="streak-badge" style={{ marginTop: 6 }}><Icon name="flame" size={16} color="var(--peach-400)" /> {streak}</div>}
      </div>

      {/* hero progress */}
      <div className="card pad rise" style={{ display: "flex", alignItems: "center", gap: 18, background: "linear-gradient(135deg, var(--surface), var(--primary-tint))" }}>
        <ProgressRing value={prog.fraction} size={132} stroke={13}>
          <div className="ring-num" style={{ fontSize: 30 }}>{prog.done}<span style={{ fontSize: 17, color: "var(--text-soft)" }}>/{prog.total}</span></div>
          <div style={{ fontSize: 11.5, color: "var(--text-muted)", fontWeight: 700, marginTop: 2 }}>complete</div>
        </ProgressRing>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 19, color: "var(--text-strong)", marginBottom: 4 }}>
            {allDone ? "Day complete!" : ringPct >= 60 ? "Almost there" : ringPct > 0 ? "Off to a good start" : "Let's begin"}
          </div>
          <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.4 }}>
            {allDone ? "Every routine checked off. Rest well — you earned it." : `${prog.total - prog.done} gentle thing${prog.total - prog.done === 1 ? "" : "s"} left for today.`}
          </p>
        </div>
      </div>

      {/* quick stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
        <button className="stat rise" style={{ textAlign: "left" }} onClick={() => onTab("insights")}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="flame" size={18} color="var(--peach-400)" /><span className="val">{streak}</span></div>
          <div className="key">day streak</div>
        </button>
        <button className="stat rise" style={{ textAlign: "left" }} onClick={() => onTab("insights")}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="trendUp" size={18} color="var(--mint-500)" /><span className="val">{weekPct}%</span></div>
          <div className="key">this week</div>
        </button>
      </div>

      {/* tasks */}
      <div className="sec-head"><h3>Today's routines</h3>{prog.tasks.length > 0 && <span className="link">{complete.length}/{prog.tasks.length}</span>}</div>

      {prog.tasks.length === 0 ? (
        <div className="card empty rise">
          <div className="emoji-orb"><Icon name="leaf" size={36} color="var(--primary)" /></div>
          <h3>A fresh, open day</h3>
          <p>You have no routines yet. Add your first one and let's grow together.</p>
          <button className="btn btn-soft" style={{ marginTop: 18 }} onClick={onAdd}><Icon name="plus" size={18} stroke={2.4} /> Add a routine</button>
        </div>
      ) : (
        <div className="stagger" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {incomplete.map((t) => <TaskRow key={t.routine.id} t={t} onComplete={handleComplete} onUndo={actions.logUndo} />)}
          {complete.length > 0 && incomplete.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "8px 4px 2px" }}>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 12.5, color: "var(--text-soft)", letterSpacing: "0.04em" }}>COMPLETED</span>
              <div style={{ flex: 1, height: 1, background: "var(--hairline)" }} />
            </div>
          )}
          {complete.map((t) => <TaskRow key={t.routine.id} t={t} onComplete={handleComplete} onUndo={actions.logUndo} />)}
        </div>
      )}

      {allDone && (
        <div className="card pad fade" style={{ marginTop: 14, textAlign: "center", background: "linear-gradient(135deg, var(--success-soft), var(--surface))" }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, color: "var(--mint-500)" }}>🌸 Every routine done</div>
          <p className="muted" style={{ fontSize: 13.5, marginTop: 4 }}>Come back tomorrow to keep your {streak}-day streak alive.</p>
        </div>
      )}
    </div>
  );
}
