/* ============================================================
   RoutineOS — Data layer
   - localStorage-backed store (mirrors the Dexie/Supabase schema)
   - balanced demo seed
   - frequency engine (what's due today)
   - analytics engine (streaks, scores, category perf, heatmap)
   Exported as the `ROS` object (framework-agnostic).
   ============================================================ */

const KEY = "routineos.db.v1";

/* ---------- date helpers ---------- */
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const addDays = (dateStr, n) => { const d = new Date(dateStr + "T00:00:00"); d.setDate(d.getDate() + n); return iso(d); };
const parse = (s) => new Date(s + "T00:00:00");
const dow = (s) => parse(s).getDay();                 // 0 Sun..6 Sat
const startOfWeek = (s) => addDays(s, -((dow(s) + 6) % 7)); // Monday
const startOfMonth = (s) => s.slice(0, 8) + "01";
const fmtPretty = (s) => parse(s).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const monthName = (s) => parse(s).toLocaleDateString(undefined, { month: "long" });

/* ---------- category palette (derived from brand) ---------- */
const CAT_COLORS = {
  health:     { fg: "#41B274", bg: "#E2F5EA" },
  workout:    { fg: "#7E5DC4", bg: "#E9E1F8" },
  medication: { fg: "#E26C97", bg: "#FBE0EC" },
  skincare:   { fg: "#EA8C4E", bg: "#FDEBDD" },
  selfcare:   { fg: "#C879A8", bg: "#F8E4F0" },
  budgeting:  { fg: "#D99441", bg: "#FBEFD7" },
  sleep:      { fg: "#5E86C9", bg: "#E2ECFA" },
  learning:   { fg: "#8A6FD0", bg: "#EDE6FA" },
  reading:    { fg: "#D76C8B", bg: "#FBE2EA" },
  office:     { fg: "#3E9C9C", bg: "#DCF0EF" },
  foods:      { fg: "#E0805F", bg: "#FBE7DE" },
  custom:     { fg: "#9576D6", bg: "#EFEAFB" },
};

const DEFAULT_CATEGORIES = [
  { id: "health",     name: "Health",     icon: "heart" },
  { id: "workout",    name: "Workout",    icon: "dumbbell" },
  { id: "medication", name: "Medication", icon: "pill" },
  { id: "skincare",   name: "Skin Care",  icon: "sparkle" },
  { id: "selfcare",   name: "Self Care",  icon: "lotus" },
  { id: "budgeting",  name: "Budgeting",  icon: "wallet" },
  { id: "sleep",      name: "Sleep",      icon: "moon" },
  { id: "learning",   name: "Learning",   icon: "bulb" },
  { id: "reading",    name: "Reading",    icon: "book" },
  { id: "office",     name: "Office",        icon: "briefcase" },
  { id: "foods",      name: "Foods to Make", icon: "pot" },
];

/* ---------- demo routines (balanced mix, all categories) ---------- */
// freq: daily | weekly | monthly ; target = count per period ; adh = seed adherence
const DEMO_ROUTINES = [
  { id: "r1",  name: "Vitamin D",         cat: "health",     icon: "pill",     freq: "daily",  target: 1, adh: 0.92 },
  { id: "r2",  name: "Drink Water",       cat: "health",     icon: "drop",     freq: "daily",  target: 3, adh: 0.80 },
  { id: "r3",  name: "Strength Training",  cat: "workout",    icon: "dumbbell", freq: "weekly", target: 4, adh: 0.74 },
  { id: "r4",  name: "Evening Walk",      cat: "workout",    icon: "walk",     freq: "daily",  target: 1, adh: 0.83 },
  { id: "r5",  name: "Allergy Meds",      cat: "medication", icon: "pill",     freq: "daily",  target: 1, adh: 0.95 },
  { id: "r6",  name: "Sunscreen SPF 50",  cat: "skincare",   icon: "sparkle",  freq: "daily",  target: 1, adh: 0.78 },
  { id: "r7",  name: "Night Serum",       cat: "skincare",   icon: "sparkle",  freq: "daily",  target: 1, adh: 0.71 },
  { id: "r8",  name: "Gratitude Journal", cat: "selfcare",   icon: "pen",      freq: "daily",  target: 1, adh: 0.68 },
  { id: "r9",  name: "Meditate 10 min",   cat: "selfcare",   icon: "lotus",    freq: "daily",  target: 1, adh: 0.62 },
  { id: "r10", name: "Log Expenses",      cat: "budgeting",  icon: "wallet",   freq: "daily",  target: 1, adh: 0.66 },
  { id: "r11", name: "Lights out by 11",  cat: "sleep",      icon: "moon",     freq: "daily",  target: 1, adh: 0.58 },
  { id: "r12", name: "Read 20 pages",     cat: "reading",    icon: "book",     freq: "daily",  target: 1, adh: 0.70 },
  { id: "r13", name: "Spanish Lesson",    cat: "learning",   icon: "bulb",     freq: "weekly", target: 5, adh: 0.64 },
  { id: "r14", name: "Deep Work Block",   cat: "office",     icon: "briefcase",freq: "daily",  target: 1, adh: 0.73 },
  { id: "r15", name: "Cook a Fresh Meal", cat: "foods",      icon: "pot",      freq: "daily",  target: 1, adh: 0.67 },
];

/* deterministic pseudo-random so the seed is stable */
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function buildSeed(persona = "balanced") {
  const profile = { id: 1, name: "Maya", age: "29", gender: "Female", height: "166", weight: "62", targetWeight: "58" };
  const categories = DEFAULT_CATEGORIES.map((c) => ({ ...c }));
  const routines = DEMO_ROUTINES.map((r, i) => ({
    id: r.id, name: r.name, categoryId: r.cat, icon: r.icon,
    frequencyType: r.freq, targetCount: r.target, active: true,
    createdAt: addDays(today(), -120 + i),
  }));

  // logs across last 120 days
  const logs = [];
  let lid = 1;
  const DAYS = 120;
  DEMO_ROUTINES.forEach((r, ri) => {
    const rand = rng(1000 + ri * 31);
    for (let d = DAYS; d >= 0; d--) {
      const date = addDays(today(), -d);
      // recent slight upward trend in adherence ("most improved" feel)
      const trend = 1 + ((DAYS - d) / DAYS) * 0.12;
      const p = Math.min(0.98, r.adh * trend);
      if (r.freq === "daily") {
        const reps = r.target > 1 ? r.target : 1;
        let count = 0;
        for (let k = 0; k < reps; k++) if (rand() < p) count++;
        for (let k = 0; k < count; k++) logs.push({ id: lid++, routineId: r.id, completionDate: date, completedAt: date + "T08:00:00" });
      } else if (r.freq === "weekly") {
        // only roll on Mon/Wed/Fri/Sat-ish to spread across week
        if ([1, 3, 5, 6].includes(dow(date)) && rand() < p * (r.target / 4)) {
          logs.push({ id: lid++, routineId: r.id, completionDate: date, completedAt: date + "T18:00:00" });
        }
      }
    }
  });

  // measurements — monthly-ish history, gentle downward weight trend
  const measurements = [];
  let mid = 1;
  for (let m = 8; m >= 0; m--) {
    const date = addDays(today(), -m * 14);
    const t = (8 - m) / 8;
    measurements.push({
      id: mid++, recordedAt: date + "T07:30:00", completionDate: date,
      weight: +(66 - t * 4 + (Math.random() - 0.5)).toFixed(1),
      waist: +(78 - t * 5).toFixed(0),
      chest: +(92 - t * 1).toFixed(0),
      biceps: +(28 + t * 0.6).toFixed(0),
      hips: +(98 - t * 3).toFixed(0),
      neck: +(33 - t * 0.5).toFixed(0),
      bodyFat: +(27 - t * 4).toFixed(1),
    });
  }

  const settings = { theme: "light", onboarded: true };
  return { profile, categories, routines, logs, measurements, settings };
}

function emptyDb() {
  return {
    profile: null,
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    routines: [],
    logs: [],
    measurements: [],
    settings: { theme: "light", onboarded: false },
  };
}

/* ---------- persistence ---------- */
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  return emptyDb();
}
function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
function reset() { try { localStorage.removeItem(KEY); } catch (e) {} }

/* ---------- frequency engine ---------- */
function logsFor(db, routineId) { return db.logs.filter((l) => l.routineId === routineId); }
function countOn(db, routineId, date) { return logsFor(db, routineId).filter((l) => l.completionDate === date).length; }
function countInRange(db, routineId, from, to) { return logsFor(db, routineId).filter((l) => l.completionDate >= from && l.completionDate <= to).length; }

function periodInfo(db, r, date) {
  if (r.frequencyType === "weekly") {
    const from = startOfWeek(date), to = addDays(from, 6);
    return { done: countInRange(db, r.id, from, to), target: r.targetCount, label: "this week" };
  }
  if (r.frequencyType === "monthly") {
    const from = startOfMonth(date), to = addDays(startOfMonth(addDays(from, 32)), -1);
    return { done: countInRange(db, r.id, from, to), target: r.targetCount, label: "this month" };
  }
  return { done: countOn(db, r.id, date), target: r.targetCount, label: "today" };
}

// tasks shown on the dashboard for `date`
function dueToday(db, date = today()) {
  const active = db.routines.filter((r) => r.active);
  return active
    .map((r) => {
      const p = periodInfo(db, r, date);
      const doneToday = countOn(db, r.id, date);
      const isDaily = r.frequencyType === "daily";
      // weekly/monthly stay on the list until their period goal is met
      const include = isDaily || p.done < p.target || doneToday > 0;
      const target = isDaily ? r.targetCount : 1;        // per-tap target shown on the row
      const count = isDaily ? doneToday : Math.min(doneToday, 1);
      return { routine: r, period: p, doneToday, target, count, complete: count >= target, isDaily, include };
    })
    .filter((t) => t.include);
}

function todayProgress(db, date = today()) {
  const tasks = dueToday(db, date);
  const total = tasks.length || 1;
  const done = tasks.filter((t) => t.complete).length;
  const fraction = tasks.reduce((a, t) => a + Math.min(t.count / t.target, 1), 0) / total;
  return { done, total: tasks.length, fraction, tasks };
}

/* ---------- analytics engine ---------- */
// daily completion ratio across all active daily routines
function dayRatio(db, date) {
  const daily = db.routines.filter((r) => r.active && r.frequencyType === "daily");
  if (!daily.length) return 0;
  let sum = 0;
  daily.forEach((r) => { sum += Math.min(countOn(db, r.id, date) / r.targetCount, 1); });
  return sum / daily.length;
}

// overall streak = consecutive days (ending today/yesterday) with ratio >= threshold
function currentStreak(db, threshold = 0.6) {
  let streak = 0;
  let cursor = today();
  if (dayRatio(db, cursor) < threshold) cursor = addDays(cursor, -1); // allow today still in progress
  while (dayRatio(db, cursor) >= threshold) { streak++; cursor = addDays(cursor, -1); }
  return streak;
}
function longestStreak(db, threshold = 0.6, lookback = 120) {
  let best = 0, run = 0;
  for (let d = lookback; d >= 0; d--) {
    if (dayRatio(db, addDays(today(), -d)) >= threshold) { run++; best = Math.max(best, run); } else run = 0;
  }
  return best;
}

function routineStreak(db, r) {
  // consecutive days completed (daily) ending today/yesterday
  if (r.frequencyType !== "daily") {
    // weeks meeting target
    let s = 0, wk = startOfWeek(today());
    while (countInRange(db, r.id, wk, addDays(wk, 6)) >= r.targetCount && s < 80) { s++; wk = addDays(wk, -7); }
    return s;
  }
  let s = 0, cur = today();
  if (countOn(db, r.id, cur) < r.targetCount) cur = addDays(cur, -1);
  while (countOn(db, r.id, cur) >= r.targetCount && s < 400) { s++; cur = addDays(cur, -1); }
  return s;
}

function completionRate(db, days) {
  let sum = 0, n = 0;
  for (let d = days - 1; d >= 0; d--) { sum += dayRatio(db, addDays(today(), -d)); n++; }
  return n ? Math.round((sum / n) * 100) : 0;
}

function categoryPerf(db, days = 30) {
  const map = {};
  db.routines.filter((r) => r.active).forEach((r) => {
    let sum = 0, n = 0;
    for (let d = days - 1; d >= 0; d--) {
      const date = addDays(today(), -d);
      if (r.frequencyType === "daily") { sum += Math.min(countOn(db, r.id, date) / r.targetCount, 1); n++; }
    }
    const score = n ? sum / n : 0;
    if (!map[r.categoryId]) map[r.categoryId] = { sum: 0, n: 0 };
    map[r.categoryId].sum += score; map[r.categoryId].n += 1;
  });
  return Object.entries(map)
    .map(([id, v]) => ({ id, score: Math.round((v.sum / v.n) * 100) }))
    .sort((a, b) => b.score - a.score);
}

// improvement: last 14d vs prior 14d
function categoryImprovement(db) {
  const recent = categoryPerf(db, 14);
  const map = {}; recent.forEach((c) => (map[c.id] = c.score));
  // prior window
  const prior = {};
  db.routines.filter((r) => r.active && r.frequencyType === "daily").forEach((r) => {
    let sum = 0, n = 0;
    for (let d = 27; d >= 14; d--) { sum += Math.min(countOn(db, r.id, addDays(today(), -d)) / r.targetCount, 1); n++; }
    const sc = n ? sum / n : 0;
    if (!prior[r.categoryId]) prior[r.categoryId] = { sum: 0, n: 0 };
    prior[r.categoryId].sum += sc; prior[r.categoryId].n++;
  });
  return Object.keys(map).map((id) => {
    const before = prior[id] ? Math.round((prior[id].sum / prior[id].n) * 100) : 0;
    return { id, delta: map[id] - before, now: map[id] };
  }).sort((a, b) => b.delta - a.delta);
}

function missedThisWeek(db) {
  const from = startOfWeek(today());
  let missed = 0;
  db.routines.filter((r) => r.active && r.frequencyType === "daily").forEach((r) => {
    for (let d = 0; d <= (dow(today()) + 6) % 7; d++) {
      const date = addDays(from, d);
      if (date > today()) break;
      missed += Math.max(0, r.targetCount - countOn(db, r.id, date));
    }
  });
  return missed;
}

// heatmap: last `weeks` weeks of daily ratios (col=week, row=weekday Mon..Sun)
function heatmap(db, weeks = 16) {
  const cells = [];
  const end = today();
  const startMon = startOfWeek(addDays(end, -7 * (weeks - 1)));
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const date = addDays(startMon, w * 7 + d);
      const future = date > end;
      cells.push({ date, ratio: future ? null : dayRatio(db, date), future });
    }
  }
  return cells;
}

// weekly trend: last 7 days ratios; monthly: last ~30 by week
function dailyTrend(db, days = 7) {
  const out = [];
  for (let d = days - 1; d >= 0; d--) { const date = addDays(today(), -d); out.push({ date, value: Math.round(dayRatio(db, date) * 100) }); }
  return out;
}
function weeklyTrend(db, weeks = 8) {
  const out = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const wk = startOfWeek(addDays(today(), -w * 7));
    let sum = 0, n = 0;
    for (let d = 0; d < 7; d++) { const date = addDays(wk, d); if (date <= today()) { sum += dayRatio(db, date); n++; } }
    out.push({ label: fmtPretty(wk), value: n ? Math.round((sum / n) * 100) : 0 });
  }
  return out;
}

function wellnessScore(db) {
  // blended: 7d completion (50%) + streak factor (25%) + breadth of categories active today (25%)
  const c = completionRate(db, 7);
  const streak = Math.min(currentStreak(db) / 14, 1) * 100;
  const perf = categoryPerf(db, 7);
  const breadth = perf.length ? perf.filter((p) => p.score >= 50).length / perf.length * 100 : 0;
  return Math.round(c * 0.5 + streak * 0.25 + breadth * 0.25);
}
function consistencyScore(db) {
  // inverse of variance of last 14 daily ratios
  const vals = dailyTrend(db, 14).map((d) => d.value / 100);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
  return Math.round(Math.max(0, 1 - Math.sqrt(variance)) * 100);
}

export const ROS = {
  KEY, CAT_COLORS, DEFAULT_CATEGORIES,
  iso, today, addDays, dow, startOfWeek, fmtPretty, monthName, parse,
  buildSeed, emptyDb, load, save, reset,
  dueToday, todayProgress, periodInfo, countOn, countInRange,
  dayRatio, currentStreak, longestStreak, routineStreak, completionRate,
  categoryPerf, categoryImprovement, missedThisWeek, heatmap,
  dailyTrend, weeklyTrend, wellnessScore, consistencyScore,
};

export default ROS;
