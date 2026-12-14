"use client";

import Link from "next/link";
import { DEC14_PASSAGE, DEC14_TABLE1, DEC14_TABLE2, REAL14_UNITS, realDec14 } from "../daily/bank-real-dec14";
import SetterPaper from "../setter-mock/setter-paper";

function Table({ t }: { t: { caption: string; head: string[]; rows: string[][] } }) {
  return (
    <>
      <p className="text-amber-200 font-semibold mb-2">{t.caption} Answer the five questions below.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              {t.head.map((h) => (
                <th key={h} className="border border-slate-700 bg-slate-800 px-2 py-2 text-left">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={i} className="border border-slate-700 px-2 py-2">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const PATTERN = [
  ["Data Interpretation", "10 Qs (two tables) = 20 marks", "The biggest block. Ratios inside percentages. Practise the shortcut: boys' share = boys ÷ (girls + boys)."],
  ["Maths & Reasoning", "8 Qs", "Fractions, speed, series, letter codes, % statements. All solvable by plugging in options."],
  ["Research", "5 Qs", "Levels of measurement (NOIR), CV, validity types, pretest–posttest design, types of research."],
  ["Logic", "4 Qs", "Informal fallacies + Indian logic: pramāṇas, vyāpti, anumāna terms."],
  ["ICT", "5 Qs", "File extensions, PAN<LAN<MAN<WAN, email protocols with CC/BCC, how a browser loads a page, RAM vs ROM."],
  ["Comprehension", "5 Qs", "A passage on the UN — Political Science territory. Easy marks for you."],
  ["Communication & Teaching", "4 Qs", "Types of communication, chronemics, psychological barriers, MOOC/LMS/OER. Teaching aptitude was light."],
  ["Higher Education", "3 Qs", "NEP GER/HECI, commissions with chairpersons in order, PM-JAY/PM POSHAN facts."],
  ["Environment", "2 Qs", "Montreal Protocol, POPs (Stockholm)."],
];

export default function RealDec14Page() {
  return (
    <SetterPaper
      storageKey="real-14-dec"
      seed={1412}
      questions={realDec14}
      units={[...REAL14_UNITS]}
      marksPerQuestion={2}
      target={32}
      title="Real paper: Paper 1, 14 Dec 2026 (Shift 1)"
      intro={
        <>
          <p>
            The memory-based Paper 1 from <strong>14 December 2026, Shift 1</strong> — two days before your exam, same
            cycle, same setters. 46 questions as recalled by candidates, grouped by section, with the original number in
            brackets. Every answer was re-worked and comes with a shortcut. Two items were broken in the memory-based copy
            (Q6 and Q36); they are rebuilt and flagged.
          </p>
          <details className="rounded-2xl border border-sky-500/40 bg-sky-500/10 p-4 text-slate-200" open>
            <summary className="cursor-pointer font-semibold text-sky-200">What this shift tells you about Wednesday</summary>
            <div className="mt-3 space-y-2 text-sm">
              {PATTERN.map(([unit, count, what]) => (
                <p key={unit}>
                  <span className="font-semibold text-white">{unit}</span> <span className="text-amber-200">· {count}</span> — {what}
                </p>
              ))}
              <p className="pt-1 text-sky-100">
                Biggest lesson: DI + maths were <strong>18 of 46 questions</strong>. You can&apos;t skip maths. Do the{" "}
                <Link href="/maths" className="underline">
                  Maths Shortcuts
                </Link>{" "}
                page first, then this paper.
              </p>
            </div>
          </details>
        </>
      }
      unitNotes={{
        "Data Interpretation: School results": <Table t={DEC14_TABLE1} />,
        "Data Interpretation: Programme pass %": <Table t={DEC14_TABLE2} />,
        "Comprehension: The UN": (
          <>
            <p className="text-amber-200 font-semibold mb-2">Read the passage and answer the five questions below.</p>
            <p>{DEC14_PASSAGE}</p>
          </>
        ),
      }}
    />
  );
}
