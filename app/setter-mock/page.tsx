"use client";

import Link from "next/link";
import { SETTER_UNITS, setterPaper } from "../daily/bank-setter";
import SetterPaper from "./setter-paper";

// Political Science Paper 2 "as the paper setter would build it": 100 questions, 10 per unit.
export default function SetterMockPage() {
  return (
    <SetterPaper
      storageKey="setter"
      seed={2026}
      questions={setterPaper}
      units={SETTER_UNITS}
      marksPerQuestion={2}
      target={67}
      title="The Setter's Paper: Political Science Paper 2"
      intro={
        <>
          <p>
            A full Paper 2 written the way an NTA paper setter would build it: 100 new questions, exactly 10 from each of
            the 10 syllabus units, in NTA&apos;s format mix (40 direct, 20 match, 20 statements, 10 chronology, 10
            assertion–reason). No timer: tap an option and the answer shows at once, with a setter&apos;s note on what
            the question tests and the trap it sets. Wrong answers go straight into your Daily MCQ mistake log.
          </p>
          <p>
            Also try the{" "}
            <Link href="/setter-paper-1" className="underline text-purple-300">
              Setter&apos;s Paper for Paper 1
            </Link>
            .
          </p>
        </>
      }
    />
  );
}
