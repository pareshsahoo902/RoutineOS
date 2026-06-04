/* ============================================================
   RoutineOS — App root
   State + persistence · actions · router · add-routine sheet
   ============================================================ */
import React from "react";
import { ROS } from "./lib/ros.js";
import { Icon, CatIcon, catColor, BottomNav, Toast, SplashScreen } from "./components/ui.jsx";
import { Onboarding } from "./components/Onboarding.jsx";
import { Dashboard } from "./components/Dashboard.jsx";
import { Analytics } from "./components/Analytics.jsx";
import { Measurements } from "./components/Measurements.jsx";
import { Settings } from "./components/Settings.jsx";

function AddRoutineSheet({ db, onClose, onAdd }) {
  // canonical catalog + any custom categories the user added
  const extra = (db.categories || []).filter((c) => !ROS.DEFAULT_CATEGORIES.some((k) => k.id === c.id));
  const cats = [...ROS.DEFAULT_CATEGORIES, ...extra];
  const [draft, setDraft] = React.useState({ name: "", categoryId: cats[0]?.id || "health", frequencyType: "daily", targetCount: 1 });
  const save = () => {
    onAdd({ id: "r" + Date.now() + Math.random().toString(36).slice(2, 5), name: draft.name.trim(), categoryId: draft.categoryId, frequencyType: draft.frequencyType, targetCount: draft.targetCount, active: true, icon: ROS.DEFAULT_CATEGORIES.find((c) => c.id === draft.categoryId)?.icon || "leaf", createdAt: ROS.today() });
    onClose();
  };
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grab" />
        <h2 style={{ fontSize: 22, marginBottom: 4 }}>New routine</h2>
        <p className="muted" style={{ fontSize: 14, marginBottom: 18 }}>Small and specific wins. What would you like to nurture?</p>
        <div className="field"><label>Routine name</label><input className="input" autoFocus placeholder="e.g. Morning stretch" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></div>
        <div className="field"><label>Category</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {cats.map((c) => {
              const on = draft.categoryId === c.id; const col = catColor(c.id);
              return <button key={c.id} className={"chip" + (on ? " on" : "")} style={on ? { background: col.fg, borderColor: col.fg } : undefined} onClick={() => setDraft({ ...draft, categoryId: c.id })}><CatIcon catId={c.id} size={16} /> {c.name}</button>;
            })}
          </div>
        </div>
        <div className="field"><label>Frequency</label>
          <div className="seg">{["daily", "weekly", "monthly"].map((f) => <button key={f} className={draft.frequencyType === f ? "on" : ""} onClick={() => setDraft({ ...draft, frequencyType: f })}>{f[0].toUpperCase() + f.slice(1)}</button>)}</div>
        </div>
        <div className="field"><label>{`How many times ${draft.frequencyType === "daily" ? "per day" : "per " + draft.frequencyType.replace("ly", "")}?`}</label>
          <div className="seg">{[1, 2, 3, 4, 5].map((n) => <button key={n} className={draft.targetCount === n ? "on" : ""} onClick={() => setDraft({ ...draft, targetCount: n })}>{n}</button>)}</div>
        </div>
        <button className="btn btn-primary btn-block" style={{ marginTop: 8 }} disabled={!draft.name.trim()} onClick={save}>Add routine</button>
      </div>
    </div>
  );
}

export default function App() {
  const [db, setDb] = React.useState(() => ROS.load());
  const [tab, setTab] = React.useState("home");
  const [adding, setAdding] = React.useState(false);
  const [toast, setToast] = React.useState(null);
  const toastTimer = React.useRef(null);
  const [splash, setSplash] = React.useState("show"); // show -> leaving -> gone

  // splash: hold briefly, fade, then unmount
  React.useEffect(() => {
    const t1 = setTimeout(() => setSplash("leaving"), 1500);
    const t2 = setTimeout(() => setSplash("gone"), 2150);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // persist + apply theme
  React.useEffect(() => { ROS.save(db); }, [db]);
  React.useEffect(() => {
    const theme = db.settings.theme || "light";
    const root = document.getElementById("ros-root");
    if (root) root.setAttribute("data-theme", theme);
    // drive the desktop body background + browser theme-color
    document.documentElement.setAttribute("data-app-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#1B1622" : "#9576D6");
  }, [db.settings.theme]);

  const showToast = (msg) => { setToast(msg); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 2200); };

  const actions = React.useMemo(() => ({
    logComplete: (routineId, date = ROS.today()) => setDb((d) => ({ ...d, logs: [...d.logs, { id: Date.now(), routineId, completionDate: date, completedAt: new Date().toISOString() }] })),
    logUndo: (routineId, date = ROS.today()) => setDb((d) => {
      const idx = [...d.logs].reverse().findIndex((l) => l.routineId === routineId && l.completionDate === date);
      if (idx === -1) return d;
      const realIdx = d.logs.length - 1 - idx;
      return { ...d, logs: d.logs.filter((_, i) => i !== realIdx) };
    }),
    addRoutine: (r) => { setDb((d) => ({ ...d, routines: [...d.routines, r] })); showToast("Routine added 🌱"); },
    addMeasurement: (rec) => { setDb((d) => ({ ...d, measurements: [...d.measurements, { id: Date.now(), recordedAt: new Date().toISOString(), completionDate: ROS.today(), ...rec }] })); showToast("Check-in saved 🌿"); },
    setTheme: (theme) => setDb((d) => ({ ...d, settings: { ...d.settings, theme } })),
    toast: showToast,
    exportData: () => {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob); const a = document.createElement("a");
      a.href = url; a.download = "routineos-backup.json"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      showToast("Backup exported");
    },
    importData: (data) => { if (data && data.routines) { setDb({ ...ROS.emptyDb(), ...data, settings: { ...(data.settings || {}), onboarded: true } }); showToast("Backup restored ✨"); } },
    loadDemo: () => setDb(ROS.buildSeed("balanced")),
    resetApp: () => { ROS.reset(); setDb(ROS.emptyDb()); setTab("home"); },
  }), [db]);

  const onboarded = db.settings.onboarded && db.profile;

  const completeOnboarding = ({ profile, body, cats, routines }) => {
    const categories = ROS.DEFAULT_CATEGORIES.filter((c) => cats.includes(c.id)).map((c) => ({ ...c }));
    const measurements = [];
    if (body && Object.keys(body).some((k) => body[k])) {
      const rec = { id: Date.now(), recordedAt: new Date().toISOString(), completionDate: ROS.today() };
      ["waist", "chest", "biceps", "hips", "neck", "bodyFat"].forEach((k) => { if (body[k]) rec[k] = +body[k]; });
      if (profile.weight) rec.weight = +profile.weight;
      measurements.push(rec);
    } else if (profile.weight) {
      measurements.push({ id: Date.now(), recordedAt: new Date().toISOString(), completionDate: ROS.today(), weight: +profile.weight });
    }
    setDb({
      profile: { id: 1, ...profile }, categories: categories.length ? categories : ROS.DEFAULT_CATEGORIES,
      routines, logs: [], measurements, settings: { theme: db.settings.theme || "light", onboarded: true },
    });
    setTab("home");
  };

  if (!onboarded) {
    return (
      <div className="app-shell">
        <div className="ros" id="ros-root">
          <Onboarding onComplete={completeOnboarding} onDemo={() => actions.loadDemo()} />
          {splash !== "gone" && <SplashScreen leaving={splash === "leaving"} />}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <div className="ros" id="ros-root">
        {tab === "home" && <Dashboard db={db} actions={actions} onAdd={() => setAdding(true)} onTab={setTab} />}
        {tab === "insights" && <Analytics db={db} />}
        {tab === "measure" && <Measurements db={db} actions={actions} />}
        {tab === "settings" && <Settings db={db} actions={actions} />}

        <BottomNav tab={tab} onTab={setTab} onAdd={() => setAdding(true)} />
        {adding && <AddRoutineSheet db={db} onClose={() => setAdding(false)} onAdd={actions.addRoutine} />}
        <Toast msg={toast} />
        {splash !== "gone" && <SplashScreen leaving={splash === "leaving"} />}
      </div>
    </div>
  );
}
