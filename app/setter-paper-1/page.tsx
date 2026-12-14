"use client";

import Link from "next/link";
import { P1_PASSAGE, P1_TABLE, SETTER_P1_UNITS, setterPaperP1 } from "../daily/bank-setter-p1";
import SetterPaper from "../setter-mock/setter-paper";

// Paper 1 "as the paper setter would build it": 50 questions, 5 per unit, on the
// pattern seen in the Dec 2026 analysis videos.
export default function SetterPaperOnePage() {
  return (
    <SetterPaper
      storageKey="setter-p1"
      seed={1612}
      questions={setterPaperP1}
      units={SETTER_P1_UNITS}
      marksPerQuestion={2}
      target={35}
      title="The Setter's Paper: Paper 1 (General)"
      intro={
        <>
          <p>
            50 new questions, 5 from each of the 10 Paper 1 units, written on the pattern the Dec 2026 shift-1 and
            shift-2 analysis videos showed: statement sets (choose from A–E), match the following, Statement I/II,
            sequences, Indian logic, memory types, email protocols, education commissions, hazards and noise, a
            comprehension passage and a data table. No timer: tap an option to see the answer and the setter&apos;s note.
          </p>
          <p>
            Weak at maths? Read the{" "}
            <Link href="/maths" className="underline text-purple-300">
              Maths Shortcuts
            </Link>{" "}
            page first; every maths and data answer here also shows the shortcut.
          </p>
        </>
      }
      unitNotes={{
        Comprehension: (
          <>
            <p className="text-amber-200 font-semibold mb-2">Read the passage and answer the five questions below.</p>
            <p className="whitespace-pre-line">{P1_PASSAGE}</p>
          </>
        ),
        "Data Interpretation": (
          <>
            <p className="text-amber-200 font-semibold mb-2">
              Study the table and answer the five questions below. {P1_TABLE.caption}.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr>
                    {P1_TABLE.head.map((h) => (
                      <th key={h} className="border border-slate-700 bg-slate-800 px-3 py-2 text-left">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {P1_TABLE.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td key={i} className="border border-slate-700 px-3 py-2">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ),
      }}
    />
  );
}
