"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { SETTER_UNITS, setterPaper } from "../daily/bank-setter";
import QuestionText from "../daily/question-text";
import type { MCQ } from "../daily/questions";
import { KEY_PREFIX, parse, readKey, subscribe, todayKey, useStoredValue, writeKey, type MistakeLog } from "../daily/progress";

// A full Paper 2 mock set "as the paper setter would": 100 questions, 10 per unit,
// timed, scored only on submit, with a unit-wise breakdown and a setter's note on
// every question. Wrong answers go into the Daily MCQ mistake log.

const DURATION_MIN = 120; // Paper 2's share of the 3-hour combined session
const K = {
  answers: `${KEY_PREFIX}setter:answers`,
  start: `${KEY_PREFIX}setter:start`,
  done: `${KEY_PREFIX}setter:submitted`,
};

// Deterministic, balanced answer positions so the key isn't skewed to one option.
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const TARGETS = (() => {
  const base = Array.from({ length: setterPaper.length }, (_, i) => i % 4);
  const rand = seeded(2026);
  for (let i = base.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  return base;
})();

type Shown = { q: MCQ; options: string[]; correct: number };
const PAPER: Shown[] = setterPaper.map((q, i) => {
  if (q.format === "Assertion-Reason") return { q, options: [...q.options], correct: q.answer };
  const wrong = q.options.filter((_, k) => k !== q.answer);
  const target = TARGETS[i];
  const options = [...wrong.slice(0, target), q.options[q.answer], ...wrong.slice(target)];
  return { q, options, correct: target };
});

function fmt(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function SetterMockPage() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const answers = parse<Record<string, number>>(useStoredValue(K.answers), {});
  const start = parse<number | null>(useStoredValue(K.start), null);
  const submitted = parse<boolean>(useStoredValue(K.done), false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!start || submitted) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [start, submitted]);

  const remaining = start ? start + DURATION_MIN * 60_000 - now : DURATION_MIN * 60_000;
  const answered = Object.keys(answers).length;

  function submit() {
    if (submitted) return;
    const wrongIds = PAPER.filter(({ q, correct }) => answers[q.id] !== undefined && answers[q.id] !== correct).map(
      ({ q }) => q.id,
    );
    const mistakes = parse<string[]>(readKey(`${KEY_PREFIX}mistakes`), []);
    writeKey(`${KEY_PREFIX}mistakes`, JSON.stringify(Array.from(new Set([...wrongIds, ...mistakes]))));
    const log = parse<MistakeLog>(readKey(`${KEY_PREFIX}mistakeLog`), {});
    const today = todayKey();
    wrongIds.forEach((id) => {
      log[id] = { wrong: (log[id]?.wrong ?? 0) + 1, last: today };
    });
    writeKey(`${KEY_PREFIX}mistakeLog`, JSON.stringify(log));
    writeKey(K.done, "true");
  }

  // Auto-submit when time runs out.
  useEffect(() => {
    if (start && !submitted && remaining <= 0) submit();
  });

  function choose(id: string, index: number) {
    if (submitted) return;
    writeKey(K.answers, JSON.stringify({ ...answers, [id]: index }));
  }

  function reset() {
    if (!window.confirm("Clear your answers and start the paper again?")) return;
    writeKey(K.answers, "{}");
    writeKey(K.start, "null");
    writeKey(K.done, "false");
    window.scrollTo(0, 0);
  }

  if (!hydrated) {
    return <main className="min-h-screen bg-slate-950 text-white p-4 md:p-10 text-slate-400">Loading the paper…</main>;
  }

  const score = PAPER.filter(({ q, correct }) => answers[q.id] === correct).length;

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-10">
      <h1 className="text-3xl md:text-4xl font-bold mb-2">The Setter&apos;s Paper: Political Science Paper 2</h1>
      <p className="text-slate-400 mb-4 max-w-3xl">
        A full Paper 2 written the way an NTA paper setter would build it: 100 new questions, exactly
        10 from each of the 10 syllabus units, in NTA&apos;s format mix (40 direct, 20 match, 20
        statements, 10 chronology, 10 assertion–reason). The answer is shown only after you submit,
        with a setter&apos;s note on what each question tests and the trap it sets.
      </p>

      {!start && !submitted && (
        <div className="rounded-2xl border border-fuchsia-500/50 bg-fuchsia-500/10 p-5 mb-6 max-w-3xl space-y-2">
          <p className="font-semibold text-fuchsia-200">Before you start</p>
          <ul className="list-disc ml-5 text-slate-200 space-y-1">
            <li>Time: {DURATION_MIN} minutes (Paper 2&apos;s share of the 3-hour session). The timer keeps running if you leave the page.</li>
            <li>No negative marking: answer every question. You can change answers until you submit.</li>
            <li>2 marks per question. JRF target from the JRF page: 67+ correct (134/200).</li>
            <li>Wrong answers go into your Daily MCQ mistake log after you submit.</li>
          </ul>
          <button
            type="button"
            onClick={() => writeKey(K.start, JSON.stringify(Date.now()))}
            className="mt-2 rounded-xl bg-fuchsia-600 px-5 py-3 font-semibold hover:bg-fuchsia-500"
          >
            Start the paper ▶
          </button>
        </div>
      )}

      {(start || submitted) && (
        <div
          className="sticky z-40 mb-6 rounded-2xl border border-slate-700 bg-slate-900/95 backdrop-blur p-3 flex flex-wrap items-center gap-3"
          style={{ top: "calc(env(safe-area-inset-top) + 58px)" }}
        >
          {!submitted ? (
            <>
              <span className={`font-mono text-lg font-bold ${remaining < 10 * 60_000 ? "text-red-300" : "text-white"}`}>
                ⏱ {fmt(remaining)}
              </span>
              <span className="text-slate-300 text-sm">
                Answered {answered}/100
              </span>
              <button
                type="button"
                onClick={() => {
                  const left = 100 - answered;
                  if (window.confirm(left > 0 ? `${left} questions are still blank. Submit anyway?` : "Submit the paper?")) submit();
                }}
                className="ml-auto rounded-xl bg-green-600 px-4 py-2 font-semibold hover:bg-green-500"
              >
                Submit
              </button>
            </>
          ) : (
            <>
              <span className="text-lg font-bold">
                Score {score}/100 · {score * 2}/200 marks
              </span>
              <button type="button" onClick={reset} className="ml-auto rounded-xl bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600">
                Retake
              </button>
            </>
          )}
        </div>
      )}

      {submitted && <Results answers={answers} score={score} />}

      {(start || submitted) && (
        <>
          <details className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4" open={!submitted}>
            <summary className="cursor-pointer text-sm text-purple-300 select-none">Question palette</summary>
            <div className="mt-3 grid grid-cols-10 gap-1.5 max-w-xl">
              {PAPER.map(({ q, correct }, i) => {
                const picked = answers[q.id];
                let style = "bg-slate-800 text-slate-400";
                if (submitted) style = picked === correct ? "bg-green-600 text-white" : picked === undefined ? "bg-slate-700 text-slate-300" : "bg-red-600 text-white";
                else if (picked !== undefined) style = "bg-fuchsia-600 text-white";
                return (
                  <a key={q.id} href={`#q${i + 1}`} className={`aspect-square rounded-md flex items-center justify-center text-xs font-semibold ${style}`}>
                    {i + 1}
                  </a>
                );
              })}
            </div>
          </details>

          <div className="space-y-5 max-w-4xl">
            {PAPER.map(({ q, options, correct }, i) => {
              const picked = answers[q.id];
              const showUnitHeader = i % 10 === 0;
              return (
                <div key={q.id}>
                  {showUnitHeader && (
                    <h2 className="text-xl font-bold text-amber-200 mt-8 mb-3">
                      Unit {i / 10 + 1}: {SETTER_UNITS[i / 10]}
                    </h2>
                  )}
                  <div id={`q${i + 1}`} className="scroll-mt-40 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                    <p className="text-xs uppercase tracking-wide text-purple-300 font-semibold mb-3">
                      Q{i + 1} • {q.format}
                    </p>
                    <div className="mb-4">
                      <QuestionText text={q.question} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {options.map((text, k) => {
                        let style = "border-slate-700 bg-slate-950 hover:border-fuchsia-500";
                        if (!submitted && picked === k) style = "border-fuchsia-500 bg-fuchsia-500/15";
                        if (submitted && k === correct) style = "border-green-500 bg-green-500/15";
                        else if (submitted && k === picked) style = "border-red-500 bg-red-500/15";
                        else if (submitted) style = "border-slate-800 bg-slate-950 opacity-60";
                        return (
                          <button
                            key={k}
                            type="button"
                            disabled={submitted}
                            onClick={() => choose(q.id, k)}
                            className={`text-left rounded-xl border px-4 py-3 transition ${style}`}
                          >
                            <span className="font-bold text-purple-300 mr-2">({k + 1})</span>
                            {text}
                          </button>
                        );
                      })}
                    </div>
                    {submitted && (
                      <div className="mt-4 rounded-xl bg-slate-950 p-4">
                        <p className={`font-semibold ${picked === correct ? "text-green-300" : picked === undefined ? "text-slate-300" : "text-red-300"}`}>
                          {picked === correct ? "Correct" : picked === undefined ? `Not answered · answer (${correct + 1})` : `Wrong · answer (${correct + 1})`}
                        </p>
                        <p className="text-slate-300 mt-1 leading-relaxed">{q.explain}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {!submitted && (
            <button
              type="button"
              onClick={() => {
                const left = 100 - answered;
                if (window.confirm(left > 0 ? `${left} questions are still blank. Submit anyway?` : "Submit the paper?")) submit();
              }}
              className="mt-8 rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-500"
            >
              Submit paper
            </button>
          )}
        </>
      )}
    </main>
  );
}

function Results({ answers, score }: { answers: Record<string, number>; score: number }) {
  const byUnit = SETTER_UNITS.map((unit) => {
    const qs = PAPER.filter(({ q }) => q.unit === unit);
    const right = qs.filter(({ q, correct }) => answers[q.id] === correct).length;
    return { unit, right, total: qs.length };
  });
  const weakest = [...byUnit].sort((a, b) => a.right - b.right).slice(0, 3);
  const verdict =
    score >= 67 ? "On JRF track for Paper 2. Keep it steady." : score >= 55 ? "Close to the line: 10–12 more correct gets you to the JRF target." : "Below target: spend tomorrow on the three weakest units below and your mistake log.";

  return (
    <section className="rounded-2xl border border-green-500/40 bg-green-500/5 p-5 mb-6 max-w-4xl">
      <p className="text-2xl font-bold">
        {score}/100 correct · {score * 2}/200
      </p>
      <p className="text-slate-300 mt-1">{verdict}</p>
      <div className="mt-4 space-y-2">
        {byUnit.map((u) => (
          <div key={u.unit} className="flex items-center gap-3">
            <span className="w-44 md:w-56 shrink-0 text-sm text-slate-300">{u.unit}</span>
            <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full ${u.right >= 7 ? "bg-green-500" : u.right >= 5 ? "bg-amber-400" : "bg-red-500"}`}
                style={{ width: `${(u.right / u.total) * 100}%` }}
              />
            </div>
            <span className="w-12 text-right text-sm font-semibold">
              {u.right}/{u.total}
            </span>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-300 mt-4">
        Revise first: <span className="text-amber-200">{weakest.map((w) => w.unit).join(", ")}</span>. Your wrong
        answers are now in the{" "}
        <Link href="/daily" className="underline text-purple-300">
          Daily MCQ mistake log
        </Link>
        . Read the setter&apos;s notes below; they explain the trap behind each question.
      </p>
    </section>
  );
}
