/* ============================================================
   RoutineOS — Settings
   Profile · theme · data (export / import / demo / reset) · about
   ============================================================ */
import React from "react";
import { ROS } from "../lib/ros.js";
import { asset } from "../lib/asset.js";
import { Icon } from "./ui.jsx";

function SettingRow({ icon, iconBg, iconFg, title, sub, right, onClick, danger }) {
  return (
    <button className="list-row" style={{ width: "100%", textAlign: "left" }} onClick={onClick}>
      <div className="lr-ico" style={{ background: iconBg, color: iconFg }}><Icon name={icon} size={18} /></div>
      <div className="lr-body">
        <div className="lr-title" style={{ fontSize: 15, color: danger ? "var(--danger)" : "var(--text)" }}>{title}</div>
        {sub && <div className="lr-sub">{sub}</div>}
      </div>
      {right !== undefined ? right : <Icon name="chevron" size={18} color="var(--text-soft)" />}
    </button>
  );
}

export function Settings({ db, actions }) {
  const p = db.profile || {};
  const dark = db.settings.theme === "dark";
  const fileRef = React.useRef(null);
  const [confirmReset, setConfirmReset] = React.useState(false);

  const routineCount = db.routines.filter((r) => r.active).length;
  const logCount = db.logs.length;

  const onImportFile = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { try { actions.importData(JSON.parse(reader.result)); } catch (err) { actions.toast("Couldn't read that file"); } };
    reader.readAsText(f);
  };

  return (
    <div className="screen">
      <input ref={fileRef} type="file" accept="application/json" style={{ display: "none" }} onChange={onImportFile} />
      <div className="rise" style={{ marginTop: 4, marginBottom: 18 }}>
        <div className="eyebrow">Preferences</div>
        <h1 className="h-page" style={{ fontSize: 28 }}>Settings</h1>
      </div>

      {/* profile card */}
      <div className="card pad rise" style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg,var(--lavender-300),var(--pink-300))", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 24, flexShrink: 0 }}>
          {(p.name || "?").slice(0, 1).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 19 }}>{p.name || "Welcome"}</div>
          <div className="muted" style={{ fontSize: 13.5 }}>{[p.age && p.age + " yrs", p.height && p.height + " cm", p.weight && p.weight + " kg"].filter(Boolean).join(" · ") || "Tap to add details"}</div>
        </div>
        <div className="streak-badge" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}><Icon name="flame" size={15} color="var(--primary)" /> {ROS.currentStreak(db)}</div>
      </div>

      {/* appearance */}
      <div className="sec-head"><h3 style={{ fontSize: 16 }}>Appearance</h3></div>
      <div className="list-card rise">
        <div className="list-row">
          <div className="lr-ico" style={{ background: "var(--accent-soft)", color: "var(--peach-400)" }}><Icon name={dark ? "moon" : "sun"} size={18} /></div>
          <div className="lr-body"><div className="lr-title" style={{ fontSize: 15 }}>Dark mode</div><div className="lr-sub">{dark ? "Cozy wellness journal at night" : "Warm and bright by day"}</div></div>
          <button className={"switch" + (dark ? " on" : "")} onClick={() => actions.setTheme(dark ? "light" : "dark")} aria-label="Toggle dark mode"><i /></button>
        </div>
      </div>

      {/* data */}
      <div className="sec-head"><h3 style={{ fontSize: 16 }}>Your data</h3></div>
      <div className="list-card rise">
        <SettingRow icon="share" iconBg="var(--primary-soft)" iconFg="var(--primary)" title="Export backup" sub={`${routineCount} routines · ${logCount} check-ins`} onClick={actions.exportData} />
        <SettingRow icon="download" iconBg="var(--success-soft)" iconFg="var(--mint-500)" title="Import backup" sub="Restore from a .json file" onClick={() => fileRef.current?.click()} />
        <SettingRow icon="sparkle" iconBg="var(--secondary-soft)" iconFg="var(--secondary)" title="Load demo data" sub="Fill the app with a sample journey" onClick={() => { actions.loadDemo(); actions.toast("Demo data loaded ✨"); }} />
      </div>

      {/* danger */}
      <div className="sec-head"><h3 style={{ fontSize: 16 }}>Reset</h3></div>
      <div className="list-card rise">
        <SettingRow icon="trash" iconBg="rgba(232,120,138,0.12)" iconFg="var(--danger)" title="Reset app" sub="Erase everything and start fresh" danger onClick={() => setConfirmReset(true)} right={<span />} />
      </div>

      {/* about */}
      <div className="center" style={{ marginTop: 28, marginBottom: 8 }}>
        <div style={{ width: 54, height: 54, borderRadius: 16, overflow: "hidden", margin: "0 auto 10px", background: "#000" }}>
          <img src={asset("assets/icons/icon.png")} alt="RoutineOS" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--text-muted)" }}>RoutineOS</div>
        <div className="soft" style={{ fontSize: 12 }}>Plan · Track · Grow — v1.0 · Local-first PWA</div>
      </div>

      {confirmReset && (
        <div className="sheet-backdrop" onClick={() => setConfirmReset(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grab" />
            <div style={{ textAlign: "center", padding: "0 8px" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(232,120,138,0.12)", color: "var(--danger)", display: "flex", alignItems: "center", justifyContent: "center", margin: "4px auto 16px" }}><Icon name="trash" size={28} /></div>
              <h2 style={{ fontSize: 22, marginBottom: 8 }}>Start fresh?</h2>
              <p className="muted" style={{ fontSize: 14.5, marginBottom: 22 }}>This erases your profile, routines, history, and measurements. This can't be undone — consider exporting a backup first.</p>
              <button className="btn btn-danger-soft btn-block" onClick={() => { setConfirmReset(false); actions.resetApp(); }}>Yes, reset everything</button>
              <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={() => setConfirmReset(false)}>Keep my data</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
