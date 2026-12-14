"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import QuestionText from "../daily/question-text";
import type { MCQ } from "../daily/questions";
import { KEY_PREFIX, parse, readKey, subscribe, todayKey, useStoredValue, writeKey, type MistakeLog } from "../daily/progress";

// A full paper "as the setter would build it": untimed, one tap per question shows the
// answer and the setter's note at once, wrong answers go to the Daily MCQ mistake log,
// and "See my score" gives a unit-wise breakdown. Used for both Paper 1 and Paper 2.

type Props = {
  storageKey: string; // e.g. "setter" or "setter-p1"
  seed: number;
  questions: MCQ[];
  units: string[];
  marksPerQuestion: number;
  target: number; // correct answers that put this paper on JRF track
  title: string;
  intro: ReactNode;
  unitNotes?: Partial<Record<string, ReactNode>>; // shown under a unit header (passage, data table)
};

function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type Shown = { q: MCQ; options: string[]; correct: number };

// Deterministic, balanced answer positions so the key isn't skewed to one option.
// Assertion–Reason keeps NTA's fixed option order.
function buildPaper(questions: MCQ[], seed: number): Shown[] {
  const targets = Array.from({ length: questions.length }, (_, i) => i % 4);
  const rand = seeded(seed);
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }
  return questions.map((q, i) => {
    if (q.format === "Assertion-Reason") return { q, options: [...q.options], correct: q.answer };
    const wrong = q.options.filter((_, k) => k !== q.answer);
    const target = targets[i];
    return { q, options: [...wrong.slice(0, target), q.options[q.answer], ...wrong.slice(target)], correct: target };
  });
}

export default function SetterPaper({ storageKey, seed, questions, units, marksPerQuestion, target, title, intro, unitNotes }: Props) {
  const K = {
    answers: `${KEY_PREFIX}${storageKey}:answers`,
    done: `${KEY_PREFIX}${storageKey}:submitted`,
    logged: `${KEY_PREFIX}${storageKey}:logged`,
  };
  const paper = useMemo(() => buildPaper(questions, seed), [questions, seed]);
  const total = paper.length;
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const answers = parse<Record<string, number>>(useStoredValue(K.answers), {});
  const submitted = parse<boolean>(useStoredValue(K.done), false);
  const answered = Object.keys(answers).length;

  function logMistakes(ids: string[]) {
    const already = new Set(parse<string[]>(readKey(K.logged), []));
    const fresh = ids.filter((id) => !already.has(id));
    if (!fresh.length) return;
    const mistakes = parse<string[]>(readKey(`${KEY_PREFIX}mistakes`), []);
    writeKey(`${KEY_PREFIX}mistakes`, JSON.stringify(Array.from(new Set([...fresh, ...mistakes]))));
    const log = parse<MistakeLog>(readKey(`${KEY_PREFIX}mistakeLog`), {});
    const today = todayKey();
    fresh.forEach((id) => {
      log[id] = { wrong: (log[id]?.wrong ?? 0) + 1, last: today };
    });
    writeKey(`${KEY_PREFIX}mistakeLog`, JSON.stringify(log));
    writeKey(K.logged, JSON.stringify([...already, ...fresh]));
  }

  function submit() {
    if (submitted) return;
    logMistakes(paper.filter(({ q, correct }) => answers[q.id] !== undefined && answers[q.id] !== correct).map(({ q }) => q.id));
    writeKey(K.done, "true");
  }

  function askSubmit() {
    const left = total - answered;
    if (left === 0 || window.confirm(`${left} questions are still blank. See your score anyway?`)) submit();
  }

  function choose(id: string, index: number, correct: number) {
    if (submitted || answers[id] !== undefined) return;
    writeKey(K.answers, JSON.stringify({ ...answers, [id]: index }));
    if (index !== correct) logMistakes([id]);
  }

  function reset() {
    if (!window.confirm("Clear your answers and start the paper again?")) return;
    writeKey(K.answers, "{}");
    writeKey(K.done, "false");
    writeKey(K.logged, "[]");
    window.scrollTo(0, 0);
  }

  if (!hydrated) {
    return <main className="min-h-screen bg-slate-950 text-white p-4 md:p-10 text-slate-400">Loading the paper…</main>;
  }

  const score = paper.filter(({ q, correct }) => answers[q.id] === correct).length;

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-10">
      <h1 className="text-3xl md:text-4xl font-bold mb-2">{title}</h1>
      <div className="text-slate-400 mb-4 max-w-3xl space-y-2">{intro}</div>

      <div
        className="sticky z-40 mb-6 rounded-2xl border border-slate-700 bg-slate-900/95 backdrop-blur p-3 flex flex-wrap items-center gap-3"
        style={{ top: "calc(env(safe-area-inset-top) + 58px)" }}
      >
        {!submitted ? (
          <>
            <span className="text-slate-200 text-sm font-semibold">
              Done {answered}/{total} · {score} correct
            </span>
            <button type="button" onClick={askSubmit} className="ml-auto rounded-xl bg-green-600 px-4 py-2 font-semibold hover:bg-green-500">
              See my score
            </button>
          </>
        ) : (
          <>
            <span className="text-lg font-bold">
              Score {score}/{total} · {score * marksPerQuestion}/{total * marksPerQuestion} marks
            </span>
            <button type="button" onClick={reset} className="ml-auto rounded-xl bg-slate-700 px-4 py-2 text-sm hover:bg-slate-600">
              Retake
            </button>
          </>
        )}
      </div>

      {submitted && <Results paper={paper} units={units} answers={answers} score={score} total={total} target={target} marks={marksPerQuestion} />}

      <details className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4" open={!submitted}>
        <summary className="cursor-pointer text-sm text-purple-300 select-none">Question palette</summary>
        <div className="mt-3 grid grid-cols-10 gap-1.5 max-w-xl">
          {paper.map(({ q, correct }, i) => {
            const picked = answers[q.id];
            let style = "bg-slate-800 text-slate-400";
            if (picked !== undefined) style = picked === correct ? "bg-green-600 text-white" : "bg-red-600 text-white";
            else if (submitted) style = "bg-slate-700 text-slate-300";
            return (
              <a key={q.id} href={`#q${i + 1}`} className={`aspect-square rounded-md flex items-center justify-center text-xs font-semibold ${style}`}>
                {i + 1}
              </a>
            );
          })}
        </div>
      </details>

      <div className="space-y-5 max-w-4xl">
        {paper.map(({ q, options, correct }, i) => {
          const picked = answers[q.id];
          const shown = submitted || picked !== undefined;
          const newUnit = i === 0 || paper[i - 1].q.unit !== q.unit;
          return (
            <div key={q.id}>
              {newUnit && (
                <>
                  <h2 className="text-xl font-bold text-amber-200 mt-8 mb-3">
                    Unit {units.indexOf(q.unit) + 1}: {q.unit}
                  </h2>
                  {unitNotes?.[q.unit] && (
                    <div className="mb-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-slate-200 leading-relaxed">
                      {unitNotes[q.unit]}
                    </div>
                  )}
                </>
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
                    if (shown && k === correct) style = "border-green-500 bg-green-500/15";
                    else if (shown && k === picked) style = "border-red-500 bg-red-500/15";
                    else if (shown) style = "border-slate-800 bg-slate-950 opacity-60";
                    return (
                      <button
                        key={k}
                        type="button"
                        disabled={shown}
                        onClick={() => choose(q.id, k, correct)}
                        className={`text-left rounded-xl border px-4 py-3 transition ${style}`}
                      >
                        <span className="font-bold text-purple-300 mr-2">({k + 1})</span>
                        {text}
                      </button>
                    );
                  })}
                </div>
                {shown && (
                  <div className="mt-4 rounded-xl bg-slate-950 p-4">
                    <p className={`font-semibold ${picked === correct ? "text-green-300" : picked === undefined ? "text-slate-300" : "text-red-300"}`}>
                      {picked === correct ? "Correct" : picked === undefined ? `Not answered · answer (${correct + 1})` : `Wrong · answer (${correct + 1})`}
                    </p>
                    <p className="text-slate-300 mt-1 leading-relaxed whitespace-pre-line">{q.explain}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!submitted && (
        <button type="button" onClick={askSubmit} className="mt-8 rounded-xl bg-green-600 px-6 py-3 font-semibold hover:bg-green-500">
          See my score
        </button>
      )}
    </main>
  );
}

function Results({
  paper,
  units,
  answers,
  score,
  total,
  target,
  marks,
}: {
  paper: Shown[];
  units: string[];
  answers: Record<string, number>;
  score: number;
  total: number;
  target: number;
  marks: number;
}) {
  const byUnit = units.map((unit) => {
    const qs = paper.filter(({ q }) => q.unit === unit);
    const right = qs.filter(({ q, correct }) => answers[q.id] === correct).length;
    return { unit, right, total: qs.length };
  });
  const weakest = [...byUnit].sort((a, b) => a.right / a.total - b.right / b.total).slice(0, 3);
  const close = Math.round(target * 0.82);
  const verdict =
    score >= target
      ? "On JRF track for this paper. Keep it steady."
      : score >= close
        ? `Close to the line: ${target - score} more correct gets you to the JRF target (${target}+).`
        : `Below the JRF target (${target}+): spend your next session on the three weakest units below and your mistake log.`;

  return (
    <section className="rounded-2xl border border-green-500/40 bg-green-500/5 p-5 mb-6 max-w-4xl">
      <p className="text-2xl font-bold">
        {score}/{total} correct · {score * marks}/{total * marks}
      </p>
      <p className="text-slate-300 mt-1">{verdict}</p>
      <div className="mt-4 space-y-2">
        {byUnit.map((u) => {
          const pct = u.right / u.total;
          return (
            <div key={u.unit} className="flex items-center gap-3">
              <span className="w-44 md:w-56 shrink-0 text-sm text-slate-300">{u.unit}</span>
              <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${pct >= 0.7 ? "bg-green-500" : pct >= 0.5 ? "bg-amber-400" : "bg-red-500"}`}
                  style={{ width: `${pct * 100}%` }}
                />
              </div>
              <span className="w-12 text-right text-sm font-semibold">
                {u.right}/{u.total}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-sm text-slate-300 mt-4">
        Revise first: <span className="text-amber-200">{weakest.map((w) => w.unit).join(", ")}</span>. Your wrong answers are
        now in the{" "}
        <Link href="/daily" className="underline text-purple-300">
          Daily MCQ mistake log
        </Link>
        . Read the setter&apos;s notes; they explain the trap behind each question.
      </p>
    </section>
  );
}
