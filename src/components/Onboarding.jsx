/* ============================================================
   RoutineOS — Onboarding flow
   Welcome · Profile · Body (optional) · Categories · Routines · Ready
   ============================================================ */
import React from "react";
import { ROS } from "../lib/ros.js";
import { asset } from "../lib/asset.js";
import { Icon, CatIcon, catColor, Confetti } from "./ui.jsx";

const ONB_STEPS = ["welcome", "profile", "body", "categories", "routines", "ready"];

const SUGGESTED = {
  health:     ["Vitamin D", "Drink Water", "10k Steps"],
  workout:    ["Strength Training", "Evening Walk", "Stretch"],
  medication: ["Morning Meds", "Allergy Meds", "Supplements"],
  skincare:   ["Sunscreen SPF 50", "Night Serum", "Cleanse"],
  selfcare:   ["Gratitude Journal", "Meditate 10 min", "Digital Sunset"],
  budgeting:  ["Log Expenses", "No-Spend Day", "Review Budget"],
  sleep:      ["Lights out by 11", "No screens 9pm", "Wake 7am"],
  learning:   ["Spanish Lesson", "Practice Code", "Online Course"],
  reading:    ["Read 20 pages", "Read Before Bed"],
  office:     ["Deep Work Block", "Inbox Zero", "Stand & Stretch", "Plan Tomorrow"],
  foods:      ["Cook a Fresh Meal", "Meal Prep", "Try a New Recipe", "Pack Lunch"],
};

function OnbHeader({ step }) {
  const idx = ONB_STEPS.indexOf(step);
  if (idx < 1) return null;
  return (
    <div className="dots" style={{ marginBottom: 22 }}>
      {ONB_STEPS.slice(1).map((s, i) => <i key={s} className={i <= idx - 1 ? "on" : ""} />)}
    </div>
  );
}

/* ---------- Welcome ---------- */
function Welcome({ onNext, onDemo }) {
  return (
    <div className="screen no-nav fade" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", justifyContent: "center", minHeight: "100%" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <img className="float" src={asset("assets/images/splashscreen.png")} alt="RoutineOS — Plan · Track · Grow" style={{ width: "82%", maxWidth: 300, height: "auto" }} />
        <div>
          <h1 style={{ fontSize: 33, lineHeight: 1.15, maxWidth: 300 }}>Build consistency<br />one day at a time.</h1>
          <p className="muted" style={{ marginTop: 14, fontSize: 16, maxWidth: 290 }}>
            A gentle companion for your routines, habits, and the small things that help you feel good.
          </p>
        </div>
      </div>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
        <button className="btn btn-primary btn-block" onClick={onNext}>Get Started</button>
        <button className="btn btn-ghost btn-block" onClick={onDemo}>Explore with demo data</button>
      </div>
    </div>
  );
}

/* ---------- Step shell ---------- */
function StepShell({ step, title, sub, children, onBack, onNext, nextLabel = "Continue", nextDisabled, onSkip }) {
  return (
    <div className="screen no-nav" style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 18 }}>
        <button className="btn-ghost" onClick={onBack} style={{ width: 40, height: 40, marginLeft: -8 }} aria-label="Back">
          <Icon name="back" size={24} />
        </button>
        {onSkip && <button className="btn-ghost" style={{ marginLeft: "auto", color: "var(--text-muted)", fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15 }} onClick={onSkip}>Skip</button>}
      </div>
      <OnbHeader step={step} />
      <h1 style={{ fontSize: 27, marginBottom: 8 }}>{title}</h1>
      {sub && <p className="muted" style={{ marginBottom: 24, fontSize: 15 }}>{sub}</p>}
      <div className="rise" style={{ flex: 1 }}>{children}</div>
      <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} disabled={nextDisabled} onClick={onNext}>{nextLabel}</button>
    </div>
  );
}

function Field({ label, children }) {
  return <div className="field"><label>{label}</label>{children}</div>;
}
function TextInput(props) { return <input className="input" {...props} />; }

/* ---------- Profile ---------- */
function ProfileStep({ data, set, onBack, onNext, step }) {
  const ok = data.name && data.name.trim().length > 0;
  return (
    <StepShell step={step} onBack={onBack} onNext={onNext} nextDisabled={!ok}
      title="Tell us about you" sub="This personalizes your greeting and goals. Nothing leaves your device.">
      <Field label="What should we call you?">
        <TextInput placeholder="Your name" value={data.name} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 1 }}><Field label="Age"><TextInput placeholder="29" inputMode="numeric" value={data.age} onChange={(e) => set({ age: e.target.value })} /></Field></div>
        <div style={{ flex: 1.4 }}>
          <Field label="Gender">
            <select className="select" value={data.gender} onChange={(e) => set({ gender: e.target.value })}>
              <option value="">Select</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option>
            </select>
          </Field>
        </div>
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 1 }}><Field label="Height"><div className="input-suffix"><TextInput placeholder="166" inputMode="numeric" value={data.height} onChange={(e) => set({ height: e.target.value })} /><span className="unit">cm</span></div></Field></div>
        <div style={{ flex: 1 }}><Field label="Weight"><div className="input-suffix"><TextInput placeholder="62" inputMode="numeric" value={data.weight} onChange={(e) => set({ weight: e.target.value })} /><span className="unit">kg</span></div></Field></div>
        <div style={{ flex: 1 }}><Field label="Goal"><div className="input-suffix"><TextInput placeholder="58" inputMode="numeric" value={data.targetWeight} onChange={(e) => set({ targetWeight: e.target.value })} /><span className="unit">kg</span></div></Field></div>
      </div>
    </StepShell>
  );
}

/* ---------- Body measurements (optional) ---------- */
function BodyStep({ data, set, onBack, onNext, onSkip, step }) {
  const fields = [["waist", "Waist", "cm"], ["chest", "Chest", "cm"], ["biceps", "Biceps", "cm"], ["hips", "Hips", "cm"], ["neck", "Neck", "cm"], ["bodyFat", "Body Fat", "%"]];
  return (
    <StepShell step={step} onBack={onBack} onNext={onNext} onSkip={onSkip} nextLabel="Save & Continue"
      title="A snapshot of today" sub="Optional — log a baseline so you can watch your progress over time. You can always skip.">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {fields.map(([k, lbl, unit]) => (
          <Field key={k} label={lbl}>
            <div className="input-suffix">
              <TextInput placeholder="—" inputMode="decimal" value={data[k] || ""} onChange={(e) => set({ [k]: e.target.value })} />
              <span className="unit">{unit}</span>
            </div>
          </Field>
        ))}
      </div>
    </StepShell>
  );
}

/* ---------- Category selection ---------- */
function CategoryStep({ selected, toggle, onBack, onNext, step }) {
  return (
    <StepShell step={step} onBack={onBack} onNext={onNext} nextDisabled={selected.length === 0}
      nextLabel={selected.length ? `Continue with ${selected.length}` : "Pick a few"}
      title="What matters to you?" sub="Choose the areas of life you'd like to nurture. Mix and match — add more anytime.">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {ROS.DEFAULT_CATEGORIES.map((c) => {
          const on = selected.includes(c.id);
          const col = catColor(c.id);
          return (
            <button key={c.id} onClick={() => toggle(c.id)} style={{
              textAlign: "left", padding: "16px 16px", borderRadius: "var(--r-md)",
              background: on ? col.bg : "var(--surface)",
              border: "2px solid " + (on ? col.fg : "var(--border)"),
              boxShadow: on ? "none" : "var(--shadow-sm)", transition: "all .2s",
            }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: col.bg, color: col.fg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                <CatIcon catId={c.id} size={22} />
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 15, color: "var(--text)" }}>{c.name}</div>
            </button>
          );
        })}
      </div>
    </StepShell>
  );
}

/* ---------- Routine setup ---------- */
function RoutineStep({ selectedCats, routines, setRoutines, onBack, onNext, step }) {
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState({ name: "", categoryId: selectedCats[0] || "health", frequencyType: "daily", targetCount: 1 });

  const add = (name, categoryId, frequencyType = "daily", targetCount = 1) => {
    setRoutines((rs) => [...rs, { id: "r" + Date.now() + Math.random().toString(36).slice(2, 5), name, categoryId, frequencyType, targetCount, active: true, icon: ROS.DEFAULT_CATEGORIES.find((c) => c.id === categoryId)?.icon || "leaf", createdAt: ROS.today() }]);
  };
  const has = (name) => routines.some((r) => r.name === name);

  return (
    <StepShell step={step} onBack={onBack} onNext={onNext} nextDisabled={routines.length === 0}
      nextLabel={routines.length ? "Finish setup" : "Add a routine"}
      title="Add your first routines" sub="Tap a suggestion to add it, or create your own. Start small — even one is a win.">

      {/* current list */}
      {routines.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 18 }}>
          {routines.map((r) => {
            const col = catColor(r.categoryId);
            return (
              <div key={r.id} className="task" style={{ padding: "11px 14px" }}>
                <div className="task-ico" style={{ background: col.bg, color: col.fg, width: 36, height: 36 }}><CatIcon catId={r.categoryId} size={19} /></div>
                <div className="task-body"><div className="task-name" style={{ fontSize: 15 }}>{r.name}</div>
                  <div className="task-meta">{r.frequencyType === "daily" ? (r.targetCount > 1 ? `${r.targetCount}× daily` : "Daily") : `${r.targetCount}× ${r.frequencyType.replace("ly", "")}`}</div></div>
                <button className="btn-ghost" onClick={() => setRoutines((rs) => rs.filter((x) => x.id !== r.id))} style={{ color: "var(--text-soft)" }}><Icon name="x" size={18} /></button>
              </div>
            );
          })}
        </div>
      )}

      {/* suggestions */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginBottom: 16 }}>
        {selectedCats.flatMap((c) => SUGGESTED[c] || []).filter((n) => !has(n)).slice(0, 9).map((n) => {
          const cat = selectedCats.find((c) => (SUGGESTED[c] || []).includes(n));
          return (
            <button key={n} className="chip" onClick={() => add(n, cat)}>
              <Icon name="plus" size={15} stroke={2.4} /> {n}
            </button>
          );
        })}
      </div>

      {/* custom add */}
      {!adding ? (
        <button className="btn btn-soft btn-block" onClick={() => setAdding(true)}><Icon name="plus" size={18} stroke={2.4} /> Create custom routine</button>
      ) : (
        <div className="card pad" style={{ boxShadow: "var(--shadow-sm)" }}>
          <Field label="Routine name"><TextInput autoFocus placeholder="e.g. Morning stretch" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
          <Field label="Category">
            <select className="select" value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}>
              {ROS.DEFAULT_CATEGORIES.filter((c) => selectedCats.includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Frequency">
            <div className="seg">
              {["daily", "weekly", "monthly"].map((f) => <button key={f} className={draft.frequencyType === f ? "on" : ""} onClick={() => setDraft({ ...draft, frequencyType: f })}>{f[0].toUpperCase() + f.slice(1)}</button>)}
            </div>
          </Field>
          <Field label={`How many times ${draft.frequencyType === "daily" ? "per day" : "per " + draft.frequencyType.replace("ly", "")}?`}>
            <div className="seg">
              {[1, 2, 3, 4, 5].map((n) => <button key={n} className={draft.targetCount === n ? "on" : ""} onClick={() => setDraft({ ...draft, targetCount: n })}>{n}</button>)}
            </div>
          </Field>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setAdding(false)}>Cancel</button>
            <button className="btn btn-primary" style={{ flex: 1.6 }} disabled={!draft.name.trim()} onClick={() => { add(draft.name.trim(), draft.categoryId, draft.frequencyType, draft.targetCount); setDraft({ ...draft, name: "" }); setAdding(false); }}>Add routine</button>
          </div>
        </div>
      )}
    </StepShell>
  );
}

/* ---------- Ready ---------- */
function ReadyStep({ name, count, onFinish }) {
  return (
    <div className="screen no-nav fade" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", justifyContent: "center", minHeight: "100%" }}>
      <Confetti show={true} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <div className="pop" style={{ width: 120, height: 120, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
          background: "radial-gradient(circle at 35% 30%, var(--secondary-soft), var(--primary-soft))" }}>
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: "linear-gradient(135deg,var(--lavender-400),var(--lavender-600))", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-primary)" }}>
            <Icon name="check" size={44} stroke={3} color="#fff" />
          </div>
        </div>
        <div>
          <h1 style={{ fontSize: 28 }}>You're all set, {name || "friend"}!</h1>
          <p className="muted" style={{ marginTop: 12, fontSize: 16, maxWidth: 290 }}>
            {count} routine{count === 1 ? "" : "s"} ready to go. Remember — consistency beats intensity. Let's begin gently.
          </p>
        </div>
      </div>
      <button className="btn btn-primary btn-block" onClick={onFinish}>Go to my day</button>
    </div>
  );
}

/* ---------- Orchestrator ---------- */
export function Onboarding({ onComplete, onDemo }) {
  const [step, setStep] = React.useState("welcome");
  const [profile, setProfile] = React.useState({ name: "", age: "", gender: "", height: "", weight: "", targetWeight: "" });
  const [body, setBody] = React.useState({});
  const [cats, setCats] = React.useState(["health", "skincare", "selfcare", "workout"]);
  const [routines, setRoutines] = React.useState([]);

  const go = (s) => setStep(s);
  const setP = (p) => setProfile((o) => ({ ...o, ...p }));
  const setB = (b) => setBody((o) => ({ ...o, ...b }));
  const toggleCat = (id) => setCats((c) => c.includes(id) ? c.filter((x) => x !== id) : [...c, id]);

  const finish = () => onComplete({ profile, body, cats, routines });

  return (
    <React.Fragment>
      {step === "welcome" && <Welcome onNext={() => go("profile")} onDemo={onDemo} />}
      {step === "profile" && <ProfileStep step={step} data={profile} set={setP} onBack={() => go("welcome")} onNext={() => go("body")} />}
      {step === "body" && <BodyStep step={step} data={body} set={setB} onBack={() => go("profile")} onNext={() => go("categories")} onSkip={() => go("categories")} />}
      {step === "categories" && <CategoryStep step={step} selected={cats} toggle={toggleCat} onBack={() => go("body")} onNext={() => go("routines")} />}
      {step === "routines" && <RoutineStep step={step} selectedCats={cats} routines={routines} setRoutines={setRoutines} onBack={() => go("categories")} onNext={() => go("ready")} />}
      {step === "ready" && <ReadyStep name={profile.name} count={routines.length} onFinish={finish} />}
    </React.Fragment>
  );
}
