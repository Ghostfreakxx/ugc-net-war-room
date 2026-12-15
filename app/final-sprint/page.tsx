"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { predictedDec2026 } from "../daily/bank-dec2026";
import { KEY_PREFIX, parse, subscribe, todayKey, useStoredValue, writeKey } from "../daily/progress";

// Catch-up plan for the last four days before the exam on Wednesday 16 December 2026.
// It folds the skipped weeks (mocks, current-affairs sweep) into what time is left.

const EXAM_DAY = "2026-12-16";
const DONE_KEY = `${KEY_PREFIX}sprint`;
const PREDICTED_COUNT = predictedDec2026.length;

type Task = { id: string; text: string; link?: { href: string; label: string } };
type Day = { date: string; title: string; goal: string; tasks: Task[] };

const plan: Day[] = [
  {
    date: "2026-12-12",
    title: "Saturday 12 Dec: current affairs catch-up",
    goal: "This is the 'late November current affairs sweep' you skipped, squeezed into one day.",
    tasks: [
      { id: "s1", text: "Daily MCQ → 🎯 Dec 2026 predicted, set size 50 (batch 1). Read every explanation, even for the ones you get right.", link: { href: "/daily", label: "Daily MCQ" } },
      { id: "s2", text: "Read the 'Political Institutions' and 'India's Foreign Policy' cards on the JRF page. Say each item out loud once.", link: { href: "/jrf-2027", label: "JRF page" } },
      { id: "s3", text: "Daily MCQ → Paper 1, no maths, 50 questions." },
      { id: "s4", text: "Copy the Last-minute fact sheet below into your notebook by hand (about 20 minutes). Writing it once makes it stick." },
    ],
  },
  {
    date: "2026-12-13",
    title: "Sunday 13 Dec: one mock under exam conditions",
    goal: "You missed the November mocks. One honest timed run now is worth more than three half-done ones.",
    tasks: [
      { id: "u1", text: "Timed run, no phone, at your exam shift time: Daily MCQ → 🎯 Dec 2026 predicted at 50 (batch 2, new questions), 60 min. Then Past-paper only at 50, 60 min." },
      { id: "u2", text: "Spend 1 hour on analysis. For each wrong answer, write WHY you got it wrong: didn't know, confused two names, or misread the format.", link: { href: "/daily", label: "Mistake log" } },
      { id: "u3", text: "Chronology page: thinkers' books with years, amendments, committees. These are the cheapest marks in Paper 2.", link: { href: "/chronology", label: "Chronology" } },
      { id: "u4", text: "30 minutes of Paper 1 maths and DI: percentages, ratios, averages. One table set." },
    ],
  },
  {
    date: "2026-12-14",
    title: "Monday 14 Dec: finish the predicted set and clear mistakes",
    goal: "Finish the last predicted batch and shrink the mistake log.",
    tasks: [
      { id: "m1", text: `Daily MCQ → 🎯 Dec 2026 predicted at 50 (batch 3). Saturday + Sunday + today together cover 150 of the ${PREDICTED_COUNT} predicted questions. Then Paper 1, no maths at 50.` },
      { id: "m2", text: "Retry everything in the mistake log until it's under 20.", link: { href: "/daily", label: "Mistake log" } },
      { id: "m3", text: "Question Lab: re-read the tricks for statements, match-list and chronology formats. That's ~40% of Paper 2.", link: { href: "/question-lab", label: "Question Lab" } },
      { id: "m4", text: "Home page → Trap Notes. Read all 20 pairs once." },
      { id: "m5", text: "Do the Setter's Paper: 100 new Paper 2 questions, no timer. Each answer and setter's note shows as you tap; read every note you got wrong.", link: { href: "/setter-mock", label: "Setter's Paper" } },
      { id: "m7", text: "FIRST: the real 14 Dec 2026 Shift 1 Paper 1 (memory-based, 46 Qs). Read the 'what this shift tells you' box — DI + maths were 18 of 46 questions.", link: { href: "/real-14-dec", label: "Real 14 Dec paper" } },
      { id: "m6", text: "Paper 1: read Maths Shortcuts (10 tricks, ~45 min), then do the Paper 1 Setter's Paper (50 Qs on the Dec 2026 shift pattern) and the 📺 analysis-video set in Daily MCQ.", link: { href: "/maths", label: "Maths Shortcuts" } },
    ],
  },
  {
    date: "2026-12-15",
    title: "Tuesday 15 Dec: revise only, nothing new",
    goal: "Learning new things now only causes confusion. Consolidate and rest.",
    tasks: [
      { id: "t0", text: "⚡ Question Twins: read every row once, then turn on self-test and go through it again.", link: { href: "/twins", label: "Question Twins" } },
      { id: "t1", text: "Mistake log to zero (or as close as you can get)." },
      { id: "t2", text: "Read the Last-minute fact sheet below twice: morning and evening." },
      { id: "t6", text: "Maths: re-read only the 'shortcut' boxes on the Maths Shortcuts page. Don't learn new maths today.", link: { href: "/maths", label: "Maths Shortcuts" } },
      { id: "t3", text: "Check July–December 2026 news yourself: new CJI/CEC/ministers, the BRICS summit India hosts, new amendments or Acts, COP31. This site's facts stop at mid-2026." },
      { id: "t4", text: "Pack: admit card (printed), original photo ID, a passport photo if your admit card asks for one, a transparent water bottle. Check the reporting time and centre address." },
      { id: "t5", text: "Stop studying by 9 pm. Sleep by 10:30." },
    ],
  },
  {
    date: "2026-12-16",
    title: "Wednesday 16 Dec: exam day",
    goal: "Calm beats cramming. Your preparation is done.",
    tasks: [
      { id: "w1", text: "Light breakfast. Glance at the fact sheet once, then put it away." },
      { id: "w2", text: "Reach the centre at least an hour before the gate closes." },
      { id: "w3", text: "There is no negative marking: answer all 150 questions. Never leave one blank." },
      { id: "w4", text: "First pass: answer what you know, mark the rest for review. Second pass: use elimination. Keep the last 10 minutes to fill in every remaining blank." },
    ],
  },
];

const triage = [
  "Dec 2026 predicted set: 50 questions (it covers the current-affairs gap fastest).",
  "Mistake log: retry until you get each one right.",
  "Last-minute fact sheet below: read it once.",
];

const factSheet: { head: string; items: string[] }[] = [
  {
    head: "Office-holders (as of mid-2026; re-check)",
    items: [
      "President: Droupadi Murmu (15th) · Vice-President: C.P. Radhakrishnan (elected Sept 2025, after Dhankhar resigned)",
      "CJI: Surya Kant (53rd, from 24 Nov 2025). Before him: B.R. Gavai (52nd, first Buddhist CJI)",
      "CEC: Gyanesh Kumar (first under the CEC & ECs Act 2023) · CAG: K. Sanjay Murthy",
      "16th Finance Commission: Arvind Panagariya (2026–31; report Nov 2025) · 15th: N.K. Singh",
      "UN Secretary-General: António Guterres (term to 31 Dec 2026) · UNGA-80 President: Annalena Baerbock",
    ],
  },
  {
    head: "Amendments and Bills",
    items: [
      "101st: GST (2016) · 103rd: EWS 10% (2019) · 104th: SC/ST seats to 2030, ends Anglo-Indian nomination · 105th: states identify SEBCs (2021) · 106th: women 33% (2023)",
      "129th Bill (2024): One Nation One Election, new Art 82A, not local bodies, with a JPC · Kovind Committee report March 2024",
      "130th Bill (2025): remove PM/CM/Minister after 30 days' custody (5+ yr offence), amends Arts 75, 164, 239AA, with a JPC",
      "84th (2001): delimitation frozen till first census after 2026 → Census 2027 (reference date 1 March 2027; snow-bound areas 1 Oct 2026; caste enumeration; digital)",
      "Waqf (Amendment) Act 2025 → 'UMEED Act' · BNS/BNSS/BSA replaced IPC/CrPC/Evidence Act on 1 July 2024",
    ],
  },
  {
    head: "Verdicts",
    items: [
      "Davinder Singh (2024): SC sub-classification allowed, overruled Chinnaiah (2004)",
      "ADR v UoI (Feb 2024): electoral bonds struck down · In Re Article 370 (Dec 2023): abrogation upheld",
      "Anoop Baranwal (2023): CJI on the EC panel until a law was made → 2023 Act swapped CJI for a Cabinet Minister",
      "TN v Governor (Apr 2025): timelines and 'deemed assent' via Art 142 → Presidential Reference (Art 143), opinion Nov 2025: no fixed timelines, no deemed assent",
      "Indra Sawhney (1992): 50% cap · Janhit Abhiyan (2022): EWS upheld 3:2",
    ],
  },
  {
    head: "Foreign policy and IR",
    items: [
      "Pahalgam attack 22 Apr 2025 → Indus Waters Treaty (1960) in abeyance → Operation Sindoor 7 May 2025",
      "Look East 1991 → Gujral Doctrine 1996 → Act East 2014 → SAGAR 2015 → MAHASAGAR 2025 (both announced in Mauritius)",
      "BRICS: India chairs 2026; Indonesia joined Jan 2025; Rio summit 2025 · SCO: Belarus 10th member 2024; Tianjin summit 2025",
      "G20: AU made permanent member at New Delhi 2023; IMEC announced there · South Africa 2025 · USA 2026",
      "NATO: Finland 31st (2023), Sweden 32nd (2024) · Weaponised interdependence = Farrell & Newman (not Keohane & Nye)",
    ],
  },
  {
    head: "Paper 1 quick hits",
    items: [
      "COP26 Glasgow (net zero 2070) · COP28 Dubai · COP29 Baku (NCQG $300 bn/yr by 2035) · COP30 Belém (TFFF)",
      "India NDC: −45% emission intensity by 2030 (vs 2005); 50% non-fossil capacity (reached 2025)",
      "UGC-CARE list discontinued (2025) · One Nation One Subscription (1 Jan 2025) · APAAR = One Nation One Student ID",
      "Viksit Bharat Shiksha Adhishthan Bill (Dec 2025): one regulator replacing UGC/AICTE/NCTE, with a JPC (check its status)",
      "Plagiarism (UGC 2018): ≤10% none · 10–40% L1 · 40–60% L2 · >60% L3 · Bloom revised: Remember → Understand → Apply → Analyse → Evaluate → Create",
      "Nyaya pramanas: 4 (pratyaksha, anumana, upamana, shabda) · Bhatta Mimamsa/Vedanta: 6 (+arthapatti, anupalabdhi)",
    ],
  },
];

function dayNumber(key: string) {
  return Math.floor(Date.parse(`${key}T00:00:00Z`) / 86_400_000);
}

export default function FinalSprintPage() {
  const today = useSyncExternalStore(subscribe, todayKey, () => null);
  const done = parse<string[]>(useStoredValue(DONE_KEY), []);

  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id];
    writeKey(DONE_KEY, JSON.stringify(next));
  };

  const totalTasks = plan.reduce((n, d) => n + d.tasks.length, 0);
  const daysLeft = today ? dayNumber(EXAM_DAY) - dayNumber(today) : null;

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-10">

      <h1 className="text-4xl font-bold mb-2">Final Sprint: to Wednesday 16 December</h1>
      <p className="text-slate-400 mb-6 max-w-3xl">
        A catch-up plan for the last four days. It folds the missed mocks and the current-affairs
        sweep into the time that&apos;s left. Tick tasks off as you go; ticks are saved in this
        browser.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 max-w-4xl">
        <div className="rounded-2xl border border-fuchsia-500/50 bg-fuchsia-500/10 p-5">
          <p className="text-sm text-fuchsia-200">Days to exam</p>
          <p className="text-4xl font-bold mt-1">
            {daysLeft === null ? "…" : daysLeft > 0 ? daysLeft : daysLeft === 0 ? "Today" : "Done"}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <p className="text-sm text-slate-400">Plan done</p>
          <p className="text-4xl font-bold mt-1">
            {done.filter((id) => plan.some((d) => d.tasks.some((t) => t.id === id))).length} / {totalTasks}
          </p>
        </div>
        <Link
          href="/daily"
          className="rounded-2xl border border-green-500/50 bg-green-500/10 p-5 hover:border-green-400 transition"
        >
          <p className="text-sm text-green-200">Start now</p>
          <p className="text-xl font-bold mt-1">🎯 {PREDICTED_COUNT} predicted questions →</p>
          <p className="text-xs text-slate-400 mt-1">Daily MCQ → &quot;Dec 2026 predicted&quot;, set size 50</p>
        </Link>
      </div>

      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 mb-8 max-w-4xl">
        <p className="text-amber-200 font-semibold">Only have 2 hours today? Do just these, in order:</p>
        <ol className="list-decimal ml-5 mt-2 space-y-1 text-slate-200">
          {triage.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
      </div>

      <div className="space-y-5 max-w-4xl">
        {plan.map((day) => {
          const isToday = day.date === today;
          const isPast = today !== null && day.date < today;
          const dayDone = day.tasks.every((t) => done.includes(t.id));
          return (
            <section
              key={day.date}
              className={`rounded-2xl border p-5 ${
                isToday
                  ? "border-fuchsia-500 bg-slate-900"
                  : dayDone
                    ? "border-green-500/40 bg-slate-900/50"
                    : "border-slate-800 bg-slate-900/70"
              } ${isPast && !dayDone ? "opacity-80" : ""}`}
            >
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-2xl font-bold">{day.title}</h2>
                {isToday && <span className="text-xs rounded-full bg-fuchsia-600 px-3 py-1">Today</span>}
                {dayDone && <span className="text-xs rounded-full bg-green-500/20 text-green-300 px-3 py-1">Done ✅</span>}
              </div>
              <p className="text-slate-400 mb-4">{day.goal}</p>
              <div className="space-y-2">
                {day.tasks.map((task) => {
                  const checked = done.includes(task.id);
                  return (
                    <label
                      key={task.id}
                      className={`flex gap-3 items-start rounded-xl p-3 cursor-pointer transition ${
                        checked ? "bg-green-500/10" : "bg-slate-950 hover:bg-slate-950/60"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(task.id)}
                        className="mt-1 h-5 w-5 accent-fuchsia-500 shrink-0"
                      />
                      <span className={checked ? "text-slate-400 line-through" : "text-slate-200"}>
                        {task.text}
                        {task.link && (
                          <>
                            {" "}
                            <Link href={task.link.href} className="text-purple-300 hover:underline no-underline">
                              {task.link.label} →
                            </Link>
                          </>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <h2 className="text-3xl font-bold mt-12 mb-2">Last-minute fact sheet</h2>
      <p className="text-sm text-amber-300/90 mb-5 max-w-3xl">
        Facts as known by mid-2026. Anything that changed between July and December 2026 is not
        here, so check the news on Tuesday.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {factSheet.map((block) => (
          <div key={block.head} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h3 className="text-xl font-bold text-purple-300 mb-3">{block.head}</h3>
            <ul className="space-y-2">
              {block.items.map((item) => (
                <li key={item} className="rounded-xl bg-slate-950 p-3 text-slate-200 leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </main>
  );
}
