/* Functional Foundations: Follow-Up Engine adapter. PREVIEW, IN-APP ONLY. Foundations has no accounts, so this adapter never talks to a server: the streak,
 * saves and Finisher are worked out on this device from the program's own progress record (cs_foundations_progress_v3). No push, no email (Attorney Q6, Salim decisions 9 to 11).
 * A day is a completed strength workout A to D (the optional 5th day E has no Finisher and is ignored). 8 sessions finish the program. */
import APPS from "./apps.json" with { type: "json" };
import { ymd, isoOrNull, pickLang } from "./util.js";

const PROGRESS_KEY = "cs_foundations_progress_v3";
export default {
  app: "foundations", name: "Functional Foundations", config: APPS.foundations,
  localOnly: true, liveFlag: true, // ON: Salim said yes at 6:14 AM MT, Dec 10 2026 (Attorney cleared the wording). Device only: no server, no push, no email. ?fe=1 is still the preview.
  sessionKey: null, privacyUrl: "https://coachsalimheyaime.com/privacy/",
  showCard: true, shortSessionOk: true, emailAllowed: false, uploadNeedsOptIn: true,
  finisherKey: "finisher_foundations", repairTaskKey: "foundations", footerKeys: [], graceExplainer: false,
  today: ymd,
  lang: (storage, search) => pickLang(search, storage, {}), // the Foundations site is English only today
  collect(storage, nowMs, today) {
    let done = {}; try { done = JSON.parse(storage.getItem(PROGRESS_KEY) || "null")?.done || {}; } catch { /* ignore */ }
    const byDate = new Map();
    for (const [k, v] of Object.entries(done)) {
      if (!/^[12][abcd]$/.test(k)) continue;             // week 1 or 2, workouts A to D only
      const t = Number(v); if (!Number.isFinite(t) || t > nowMs) continue;
      const date = ymd(t); if (date > today) continue;
      if (!byDate.has(date) || t < byDate.get(date)) byDate.set(date, t);
    }
    return [...byDate].sort((a, b) => a[0].localeCompare(b[0])).map(([date, t]) => ({ date, kind: "done", completedAt: isoOrNull(t) }));
  },
};
