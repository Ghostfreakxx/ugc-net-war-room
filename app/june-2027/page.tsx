"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import QuestionText from "../daily/question-text";
import { parse, useStoredValue, writeKey } from "../daily/progress";
import { archive, archived, standalone } from "./archive";
import { backtest, mergeDataset, rankTopics, validateDataset, type Dataset, type Paper } from "./evidence";
import seedData from "./evidence-seed.json";
import { useResearchFeed } from "./use-research-feed";
import MathsAcademy from "./maths-academy";
import { FEED_URL } from "./research-feed";
import { makeSession, orderedOptions, totalScore, type Session, type StudyLog } from "./practice";

const BASE = validateDataset(seedData);
const PREFIX = "war-room:june-2027:v1:";
const TABS = ["Overview", "Coworker", "Practice", "Maths Academy", "Sources", "Prediction lab"] as const;
type Tab = typeof TABS[number];
const button = "rounded-lg px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:opacity-45 disabled:cursor-not-allowed";
const secondary = button + " border border-slate-700 text-slate-200 hover:border-cyan-500 hover:text-white";
const primary = button + " bg-cyan-300 text-slate-950 hover:bg-cyan-200";
const input = "rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:outline-2 focus:outline-cyan-400";
const units: Record<Paper, { label: string; aliases: string[] }[]> = {
  1: [
    { label: "Teaching Aptitude", aliases: ["Teaching Aptitude"] },
    { label: "Research Aptitude", aliases: ["Research Aptitude", "Research Ethics"] },
    { label: "Comprehension", aliases: ["Comprehension"] },
    { label: "Communication", aliases: ["Communication"] },
    { label: "Mathematical Reasoning", aliases: ["Mathematical Reasoning"] },
    { label: "Logical Reasoning", aliases: ["Logical Reasoning"] },
    { label: "Data Interpretation", aliases: ["Data Interpretation", "DI"] },
    { label: "ICT", aliases: ["ICT"] },
    { label: "People, Development & Environment", aliases: ["Environment"] },
    { label: "Higher Education System", aliases: ["Higher Education"] },
  ],
  2: [
    { label: "Political Theory", aliases: ["Political Theory"] },
    { label: "Political Thought", aliases: ["Western Thought", "Political Thought"] },
    { label: "Indian Political Thought", aliases: ["Indian Thought", "Indian Political Thought"] },
    { label: "Comparative Political Analysis", aliases: ["Comparative Politics", "Comparative Political Analysis"] },
    { label: "International Relations", aliases: ["International Relations"] },
    { label: "India's Foreign Policy", aliases: ["India's Foreign Policy"] },
    { label: "Political Institutions in India", aliases: ["Political Institutions", "Political Institutions in India"] },
    { label: "Political Processes in India", aliases: ["Political Processes", "Political Processes in India"] },
    { label: "Public Administration", aliases: ["Public Administration"] },
    { label: "Governance and Public Policy", aliases: ["Governance & Policy", "Governance and Public Policy"] },
  ],
};
const normal = (s: string) => s.toLowerCase().trim();
function exportJson(dataset: Dataset) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(dataset, null, 2)], { type: "application/json" }));
  const a = document.createElement("a"); a.href = url; a.download = "ugc-net-june-2027-evidence.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={"rounded-2xl border border-slate-800 bg-slate-900/65 p-4 sm:p-6 " + className}>{children}</section>;
}
function Metric({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return <Panel><p className="text-xs font-medium text-slate-400">{label}</p><p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-white">{value}</p><p className="mt-1 text-xs leading-relaxed text-slate-400">{detail}</p></Panel>;
}
function Heading({ children }: { children: ReactNode }) {
  return <h2 className="text-lg font-semibold tracking-tight text-white">{children}</h2>;
}
function LinkOut({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="text-cyan-300 underline decoration-cyan-600 underline-offset-4 hover:text-cyan-100">{children}</a>;
}

export default function JuneWarRoom() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [paper, setPaper] = useState<Paper>(2);
  const [topK, setTopK] = useState(20);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [size, setSize] = useState(10);
  const [mode, setMode] = useState<"mixed" | "1" | "2">("mixed");
  const [cursor, setCursor] = useState<number | null>(null);
  const { feed, status: feedStatus, refresh } = useResearchFeed(BASE);
  const publicDataset = useMemo(() => feed ? mergeDataset(BASE, feed.dataset) : BASE, [feed]);
  const dataRaw = useStoredValue(PREFIX + "evidence");
  const { dataset, dataError } = useMemo(() => {
    try { return { dataset: dataRaw ? mergeDataset(publicDataset, validateDataset(JSON.parse(dataRaw))) : publicDataset, dataError: "" }; }
    catch { return { dataset: publicDataset, dataError: "Your local evidence conflicts with the public register or is invalid. Public evidence is shown; your local import has not been deleted." }; }
  }, [dataRaw, publicDataset]);
  const log = parse<StudyLog>(useStoredValue(PREFIX + "study-log"), {}) || {};
  const session = parse<Session | null>(useStoredValue(PREFIX + "session"), null);
  const sessionQuestions = session?.ids?.map(id => standalone.find(q => q.id === id)).filter(q => q !== undefined) ?? [];
  const score = session && session.answers ? totalScore(session, standalone) : null;
  const done = !!score && score.answered === sessionQuestions.length && sessionQuestions.length > 0;
  const firstUnanswered = sessionQuestions.findIndex(q => !session?.answers?.[q.id]);
  const index = Math.min(Math.max(0, cursor ?? (firstUnanswered < 0 ? sessionQuestions.length - 1 : firstUnanswered)), Math.max(0, sessionQuestions.length - 1));
  const current = sessionQuestions[index];
  const pick = current && session?.answers?.[current.id];
  const mistakes = Object.entries(log).filter(([id, counts]) => standalone.some(q => q.id === id) && counts.wrong > counts.correct).length;
  const totalAnswered = Object.values(log).reduce((sum, r) => sum + r.correct + r.wrong, 0);
  const totalCorrect = Object.values(log).reduce((sum, r) => sum + r.correct, 0);
  const observations = dataset.observations;
  const ranked = useMemo(() => rankTopics(observations, paper), [observations, paper]);
  const folds = useMemo(() => backtest(observations, paper, topK), [observations, paper, topK]);
  const heldOut = folds.reduce((sum, f) => sum + f.tested, 0);
  const hits = folds.reduce((sum, f) => sum + f.shiftHits, 0);
  const baseline = folds.reduce((sum, f) => sum + f.frequencyHits, 0);
  const dates = new Set(observations.filter(o => o.paper === paper).map(o => o.examDate)).size;
  const shifts = new Set(observations.map(o => o.examDate + "/" + o.shift)).size;
  const visibleSources = dataset.sources.filter(s => (s.title + " " + s.kind + " " + (s.note || "")).toLowerCase().includes(search.toLowerCase()));
  const archiveCounts = archive.reduce<Record<string, number>>((counts, q) => { counts[q.archiveGroup] = (counts[q.archiveGroup] || 0) + 1; return counts; }, {});

  function start(review = false) {
    if (session && score && score.answered > 0 && !done && !window.confirm("Replace your unfinished June practice set? Your recorded answers will remain in your study log.")) return;
    const next = makeSession(standalone, size, (session?.seed ?? 0) + totalAnswered + 1, log, mode, review);
    if (!next.ids.length) { setNotice("No questions match this review yet. Start regular practice to build your mistake bank."); return; }
    writeKey(PREFIX + "session", JSON.stringify(next)); setCursor(0); setNotice(""); setTab("Practice");
  }
  function answer(option: number) {
    if (!current || !session || session.answers[current.id]) return;
    const correct = option === current.answer;
    const old = log[current.id] || { wrong: 0, correct: 0 };
    writeKey(PREFIX + "study-log", JSON.stringify({ ...log, [current.id]: { wrong: old.wrong + (correct ? 0 : 1), correct: old.correct + (correct ? 1 : 0) } }));
    writeKey(PREFIX + "session", JSON.stringify({ ...session, answers: { ...session.answers, [current.id]: { picked: option, correct } } }));
    setCursor(index);
  }
  async function importJson(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > 8 * 1024 * 1024) throw new Error("The file exceeds 8 MB.");
      const incoming = validateDataset(JSON.parse(await file.text()));
      const merged = mergeDataset(dataset, incoming);
      writeKey(PREFIX + "evidence", JSON.stringify(merged));
      setNotice("Imported " + incoming.sources.length + " source entries and " + incoming.observations.length + " observations. Duplicate identical entries were retained only once. Source content still requires researcher review.");
    } catch (error) { setNotice("Import rejected: " + (error instanceof Error ? error.message : "Invalid JSON file.")); }
  }

  return (
    <main className="min-h-screen bg-[#080f1f] text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9 lg:px-9">
        <header className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium tracking-wide text-cyan-300">UGC NET · Political Science</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-5xl">June 2027 War Room</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">Evidence-led preparation. Build a stronger Paper 2 while keeping your Paper 1 revision consistent.</p>
          </div>
          <div className="shrink-0 rounded-xl border border-cyan-300/25 bg-cyan-300/5 px-4 py-3">
            <p className="text-xs text-cyan-200">Preparation target</p><p className="text-2xl font-semibold tabular-nums">220–250 <span className="text-sm text-slate-400">/ 300</span></p>
          </div>
        </header>
        <nav aria-label="June War Room sections" className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-slate-800 bg-slate-950/50 p-1 sm:grid-cols-3 lg:grid-cols-6">
          {TABS.map(t => <button type="button" key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setNotice(""); }} className={button + (tab === t ? " bg-slate-700 text-white" : " text-slate-400 hover:text-white")}>{t}</button>)}
        </nav>
        {(notice || dataError) && <p role="status" className="mb-5 rounded-lg border border-amber-600/40 bg-amber-950/20 px-4 py-3 text-sm text-amber-200">{notice || dataError}</p>}
        {tab === "Overview" && <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Metric label="December archive" value={archived.length} detail={archive.length + " unique ID/stem records"} />
            <Metric label="Registered sources" value={dataset.sources.length} detail="Links, not all paired papers" />
            <Metric label="Paired observations" value={observations.length} detail={shifts + " dated shifts in dataset"} />
            <Metric label="Practice accuracy" value={totalAnswered ? Math.round(totalCorrect / totalAnswered * 100) + "%" : "—"} detail={totalAnswered + " local answers · " + mistakes + " to review"} />
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
            <Panel>
              <Heading>Today’s study session</Heading>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">A 10-question set gives you 7 Political Science questions and 3 Paper 1 questions. Missed concepts have priority in the next set.</p>
              <div className="mt-5 flex h-4 overflow-hidden rounded-full bg-slate-800" aria-label="70 percent Paper 2 and 30 percent Paper 1"><span className="w-[70%] bg-cyan-300"/><span className="w-[30%] bg-amber-400"/></div>
              <div className="mt-2 flex justify-between text-xs font-medium"><span className="text-cyan-200">Paper 2 · 70%</span><span className="text-amber-300">Paper 1 · 30%</span></div>
              <div className="mt-5 flex flex-wrap gap-2">
                <button className={primary} onClick={() => { setTab("Practice"); setNotice(""); }}>Open practice</button>
                <button className={secondary} onClick={() => start(true)} disabled={!mistakes}>Review mistakes ({mistakes})</button>
              </div>
            </Panel>
            <Panel>
              <Heading>Research status</Heading>
              <p className="mt-2 text-sm font-medium text-cyan-300">{feedStatus === "ready" ? (feed?.publishedAt ? "Public coworker feed connected" : "Feed connected · awaiting first verified batch") : feedStatus === "offline" ? "Public feed unavailable · using saved or bundled sources" : "Connecting to public research feed…"}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{observations.length ? "Topic ranking uses only the dated, final-key-paired observations in your evidence file. Review provenance before trusting the result." : "The source register is ready. No extracted question has yet been admitted as final-key-paired evidence. Predictions are not scored until the research dataset has been populated."}</p>
              <div className="mt-5 flex flex-wrap gap-2"><button className={primary} onClick={() => setTab("Coworker")}>Coworker feed</button><button className={secondary} onClick={() => setTab("Sources")}>Source register</button><button className={secondary} onClick={() => setTab("Prediction lab")}>Open prediction lab</button></div>
            </Panel>
          </div>
          <Panel className="mt-5">
            <Heading>Mission 250 · raw-mark targets</Heading>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-700 p-3"><p className="text-sm text-slate-400">Minimum target</p><p className="mt-1 font-semibold text-xl">220 / 300</p><p className="mt-1 text-sm text-slate-300">Paper 1: 35/50 · Paper 2: 75/100 correct</p></div>
              <div className="rounded-lg border border-cyan-300/40 p-3"><p className="text-sm text-cyan-200">Stretch target</p><p className="mt-1 font-semibold text-xl">250 / 300</p><p className="mt-1 text-sm text-slate-300">Paper 1: 40/50 · Paper 2: 85/100 correct</p></div>
            </div>
            <button className={secondary + " mt-4"} onClick={() => setTab("Maths Academy")}>Build maths fundamentals</button>
          </Panel>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {([2, 1] as Paper[]).map(p => <Panel key={p}>
              <Heading>Paper {p} · syllabus coverage</Heading>
              <p className="mt-1 text-xs text-slate-400">Distinct legacy archive records by matching unit label, not verified question frequency.</p>
              <div className="mt-4 space-y-3">
                {units[p].map(unit => {
                  const count = archive.filter(q => q.paper === p && unit.aliases.some(a => normal(a) === normal(q.unit))).length;
                  const max = Math.max(1, ...units[p].map(u => archive.filter(q => q.paper === p && u.aliases.some(a => normal(a) === normal(q.unit))).length));
                  return <div key={unit.label}><div className="flex justify-between gap-3 text-xs"><span className="text-slate-300">{unit.label}</span><span className="shrink-0 tabular-nums text-slate-400">{count}</span></div><div className="mt-1.5 h-1.5 rounded-full bg-slate-800"><div className={"h-full rounded-full " + (p === 2 ? "bg-cyan-400" : "bg-amber-400")} style={{ width: count / max * 100 + "%" }}/></div></div>;
                })}
              </div>
            </Panel>)}
          </div>
          <Panel className="mt-5">
            <Heading>December 2026 archive</Heading>
            <p className="mt-2 text-sm text-slate-400">Original materials remain available; archived predictions are not June 2027 predictions. Legacy past-paper tags have not been independently reverified in this workspace.</p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(archiveCounts).map(([label, value]) => <div key={label} className="rounded-lg border border-slate-800 p-3"><p className="text-xs text-slate-400">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div>)}</div>
            <div className="mt-4 flex flex-wrap gap-2"><Link className={secondary} href="/december-2026">Previous dashboard archive</Link><Link className={secondary} href="/final-sprint">December sprint archive</Link><Link className={secondary} href="/setter-mock">Setter’s Paper 2</Link><Link className={secondary} href="/setter-paper-1">Setter’s Paper 1</Link><Link className={secondary} href="/twins">Question Twins</Link><Link className={secondary} href="/daily">Original daily practice</Link></div>
          </Panel>
        </>}
        {tab === "Coworker" && <>
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-3"><Heading>Research coworker</Heading><button className={secondary} onClick={refresh} disabled={feedStatus === "loading"}>Refresh feed</button></div>
            <p className="mt-2 text-sm text-slate-300" role="status">{feedStatus === "loading" ? "Checking public research feed…" : feedStatus === "ready" ? (feed?.publishedAt ? "Connected · public research batch available" : "Connected · no verified batch published yet") : feed ? "Connection failed · showing last validated cached feed" : "Connection failed · showing bundled source register"}</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">Scheduled research: daily at 10 AM IST through June 2027. Updates appear only after new public evidence is verified and published; the schedule is not a claim of continuous activity.</p>
            <p className="mt-2 text-xs text-slate-400">Latest published batch: {feed?.publishedAt ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(feed.publishedAt)) + " IST" : "None yet"}</p>
            <p className="mt-3 text-xs text-slate-400">Only public source metadata and verified topic observations are published. Personal study records and response sheets are excluded. <LinkOut href={FEED_URL}>View feed JSON</LinkOut>.</p>
          </Panel>
          <div className="mt-4 grid grid-cols-2 gap-3"><Metric label="Coworker sources" value={feed?.dataset.sources.length ?? 0} detail="Public source metadata"/><Metric label="Paired topic observations" value={feed?.dataset.observations.length ?? 0} detail="Paper + official final key"/></div>
          <Panel className="mt-4"><Heading>Latest verified findings</Heading>
            {feed?.highlights.length ? <div className="mt-3 space-y-3">{feed.highlights.map((h,i)=><div className="rounded-xl border border-slate-700 p-4" key={i}><h3 className="font-semibold text-cyan-200">{h.title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-300">{h.summary}</p><div className="mt-2 flex flex-wrap gap-3 text-xs">{h.sourceIds.map(id=>{const source=feed.dataset.sources.find(s=>s.id===id);return source&&<LinkOut key={id} href={source.url}>{source.title}</LinkOut>})}</div></div>)}</div> : <p className="mt-3 text-sm text-slate-400">No published findings yet. An empty feed is not evidence of exam patterns.</p>}
            <div className="mt-4 flex flex-wrap gap-2"><button className={secondary} onClick={()=>setTab("Sources")}>Review sources</button><button className={secondary} onClick={()=>setTab("Prediction lab")}>Prediction lab</button></div>
          </Panel>
          <Panel className="mt-4"><Heading>Study workflow</Heading><div className="mt-3 grid gap-3 sm:grid-cols-3">{[["Examiner","Analyse question formats, concept families and distractors using documented sources."],["Aspirant","Practise independently, review errors, and test topic coverage against held-out papers."],["Maths tutor","Learn one method at a time, then attempt timed variations."]].map(([title,desc])=><div key={title} className="rounded-lg border border-slate-700 p-3"><p className="font-semibold">{title}</p><p className="mt-1 text-sm text-slate-400">{desc}</p></div>)}</div><button className={primary+" mt-4"} onClick={()=>setTab("Maths Academy")}>Maths Academy</button></Panel>
        </>}
        {tab === "Maths Academy" && <MathsAcademy/>}
        {tab === "Practice" && <>
          <Panel>
            <Heading>Build a practice set</Heading>
            <p className="mt-2 text-sm text-slate-400">{standalone.length} distinct standalone legacy questions are available. These are practice material, not certified PYQs. Passage and table sets remain on their original pages.</p>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label className="flex grow flex-col gap-1 text-xs text-slate-400 sm:grow-0">Questions<select value={size} onChange={e => setSize(Number(e.target.value))} className={input}><option>10</option><option>20</option><option>30</option><option>50</option></select></label>
              <label className="flex grow flex-col gap-1 text-xs text-slate-400 sm:grow-0">Focus<select value={mode} onChange={e => setMode(e.target.value as typeof mode)} className={input}><option value="mixed">70% Paper 2 / 30% Paper 1</option><option value="2">Paper 2 only</option><option value="1">Paper 1 only</option></select></label>
              <button className={primary} onClick={() => start()}>Start new set</button><button className={secondary} onClick={() => start(true)} disabled={!mistakes}>Mistakes only ({mistakes})</button>
            </div>
            <p className="mt-3 text-xs text-slate-500">Practice progress is stored on this device under a separate June key. It does not change your December results.</p>
          </Panel>
          {score && session && current ? <Panel className="mt-4">
            <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-400"><span>{score.answered}/{sessionQuestions.length} answered · {score.marks}/{score.total} marks</span><span>Question {index + 1} of {sessionQuestions.length}</span></div>
            <div className="mt-3 h-2 rounded-full bg-slate-800"><div className="h-full rounded-full bg-cyan-300" style={{ width: score.answered / sessionQuestions.length * 100 + "%" }}/></div>
            {done && <p className="mt-4 rounded-lg bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-200">Set completed: {score.correct}/{sessionQuestions.length} correct. Review any answer or start a new set.</p>}
            <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-400"><span className="rounded-md border border-slate-700 px-2 py-1">Paper {current.paper}</span><span className="rounded-md border border-slate-700 px-2 py-1">{current.unit}</span><span className="rounded-md border border-slate-700 px-2 py-1">{current.archiveGroup}</span></div>
            <div className="mt-4 text-base font-medium leading-relaxed sm:text-lg"><QuestionText text={current.question}/></div>
            <div className="mt-4 grid gap-2">
              {orderedOptions(current, session.seed).map(({ text, index: option }) => <button key={option} disabled={!!pick} onClick={() => answer(option)} className={"rounded-xl border p-3.5 text-left text-sm leading-relaxed transition focus-visible:outline-2 focus-visible:outline-cyan-300 " + (pick ? option === current.answer ? "border-emerald-500 bg-emerald-900/30 text-emerald-100" : option === pick.picked ? "border-red-500/70 bg-red-950/30 text-red-100" : "border-slate-800 text-slate-400" : "border-slate-700 hover:border-cyan-400 hover:bg-slate-800")}><span className="mr-2 font-semibold">{option + 1}.</span>{text}{pick && option === current.answer ? " ✓" : ""}</button>)}
            </div>
            {pick && <div role="status" className="mt-4 rounded-xl border border-slate-700 bg-slate-950/70 p-4"><p className={"font-semibold " + (pick.picked === current.answer ? "text-emerald-300" : "text-amber-300")}>{pick.picked === current.answer ? "Correct" : "Review this concept"}</p><p className="mt-2 text-sm leading-relaxed text-slate-300">{current.explain}</p>{current.source && <p className="mt-2 text-xs text-slate-400">Legacy source tag: {current.source.label}</p>}</div>}
            <div className="mt-5 flex items-center justify-between gap-2"><button className={secondary} disabled={index === 0} onClick={() => setCursor(index - 1)}>Previous</button><button className={secondary} disabled={index >= sessionQuestions.length - 1} onClick={() => setCursor(index + 1)}>Next question</button></div>
          </Panel> : <p className="mt-5 rounded-xl border border-slate-800 p-5 text-center text-sm text-slate-400">Start a set to practise and track your answers.</p>}
        </>}
        {tab === "Sources" && <>
          <Panel>
            <Heading>Evidence register</Heading>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">Official syllabus, historical archives and answer keys are indexed below. A source link is not a verified question. Only a date-and-shift-matched paper and official final key can enter the prediction dataset.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <label className={primary + " inline-flex cursor-pointer items-center"}>Import evidence JSON<input type="file" accept=".json,application/json" className="sr-only" onChange={e => { void importJson(e.target.files?.[0]); e.target.value = ""; }}/></label>
              <button className={secondary} onClick={() => exportJson(dataset)}>Export register</button>
              {dataRaw && <button className={secondary} onClick={() => { if (window.confirm("Remove local imported evidence? The public feed and bundled official source links remain.")) { writeKey(PREFIX + "evidence", ""); setNotice("Local import cleared."); } }}>Clear local import</button>}
            </div>
            <p className="mt-3 text-xs text-slate-400">Imports stay in this browser. Schema validation checks required fields, source types and pairing, not the accuracy of the linked documents. Reviewed public evidence is fetched from the coworker feed automatically. Private Library files and local imports are never uploaded.</p>
          </Panel>
          <div className="mt-5 flex items-center justify-between gap-3"><p className="text-sm font-semibold">{visibleSources.length} of {dataset.sources.length} sources</p><input aria-label="Search sources" className={input + " w-1/2 max-w-xs"} placeholder="Search sources" value={search} onChange={e => setSearch(e.target.value)}/></div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {visibleSources.map(s => <Panel key={s.id}><div className="flex flex-wrap gap-2 text-xs text-slate-400"><span className="text-cyan-300">{s.authority}</span><span>·</span><span>{s.kind.replace("-", " ")}</span></div><p className="mt-2 font-semibold"><LinkOut href={s.url}>{s.title}</LinkOut></p>{s.examDate && <p className="mt-1 text-xs text-slate-400">{s.examDate} · Shift {s.shift || "unspecified"}</p>}{s.note && <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.note}</p>}</Panel>)}
          </div>
          {!visibleSources.length && <p className="mt-4 text-sm text-slate-400">No sources match your search.</p>}
        </>}
        {tab === "Prediction lab" && <>
          <Panel>
            <Heading>Topic recurrence and holdout testing</Heading>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">Rank topics by distinct dated shifts, then compare against a question-frequency baseline on later exam dates. Both methods see only dates before the held-out examination. Results measure topic overlap, not marks or the chance of an exact repeat.</p>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1 text-xs text-slate-400">Paper<select className={input} value={paper} onChange={e => setPaper(Number(e.target.value) as Paper)}><option value={2}>Paper 2 · Political Science</option><option value={1}>Paper 1</option></select></label>
              <label className="flex flex-col gap-1 text-xs text-slate-400">Top topics<select className={input} value={topK} onChange={e => setTopK(Number(e.target.value))}><option>10</option><option>20</option><option>30</option></select></label>
            </div>
          </Panel>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric label="Paired topic records" value={observations.filter(o => o.paper === paper).length} detail={dates + " distinct exam dates"}/>
            <Metric label="Held-out questions" value={heldOut} detail={folds.length + " evaluable date folds"}/>
            <Metric label="Shift recurrence" value={heldOut ? Math.round(hits / heldOut * 100) + "%" : "—"} detail={heldOut ? hits + "/" + heldOut + " topic hits" : "Not yet testable"}/>
            <Metric label="Frequency baseline" value={heldOut ? Math.round(baseline / heldOut * 100) + "%" : "—"} detail={heldOut ? baseline + "/" + heldOut + " topic hits" : "Not yet testable"}/>
          </div>
          <Panel className="mt-4">
            <Heading>Observed recurring topics</Heading>
            {!ranked.length ? <p className="mt-3 text-sm text-slate-400">No paired observations for this paper. The research coworker must populate and review the evidence before we rank topics.</p> : <><p className="mt-2 text-xs text-slate-400">Descriptive counts from available records; incomplete coverage and inconsistent topic labels may bias the results. No forecast probabilities.</p><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[470px] text-left text-sm"><thead className="text-xs text-slate-400"><tr><th className="pb-3">Topic / unit</th><th className="pb-3 text-right">Shifts</th><th className="pb-3 text-right">Questions</th><th className="pb-3 text-right">Latest</th></tr></thead><tbody>{ranked.slice(0, topK).map(r => <tr className="border-t border-slate-800" key={r.id}><td className="py-3 pr-3 font-medium">{r.topic}<span className="block text-xs font-normal text-slate-400">{r.unit}</span></td><td className="text-right tabular-nums">{r.shifts}</td><td className="text-right tabular-nums">{r.questions}</td><td className="text-right text-xs text-slate-400">{r.latest}</td></tr>)}</tbody></table></div></>}
          </Panel>
          <Panel className="mt-4"><Heading>Chronological test results</Heading>{folds.length ? <div className="mt-3 space-y-2">{folds.map(f => <div key={f.date} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 p-3 text-sm"><span>{f.date}<span className="ml-2 text-xs text-slate-400">{f.trainingDates} prior training dates</span></span><span className="text-cyan-200">{f.shiftHits}/{f.tested} recurrence · {f.frequencyHits}/{f.tested} baseline</span></div>)}</div> : <p className="mt-3 text-sm text-slate-400">At least three distinct exam dates for this paper are needed: two earlier dates to train and one later date to test. No percentage is invented.</p>}</Panel>
        </>}
      </div>
    </main>
  );
}
