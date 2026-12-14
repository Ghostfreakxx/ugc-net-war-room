"use client";

import Link from "next/link";
import { useState } from "react";

// Maths shortcuts for someone who is weak at maths: one unusual trick per question type,
// a worked example taken from the Dec 2026 analysis-video questions, the trap, and two
// tap-to-check practice questions each.

type Practice = { q: string; options: string[]; answer: number; how: string };
type Trick = {
  id: string;
  title: string;
  spot: string; // how to recognise the question
  trick: string[]; // the shortcut, line by line
  example: { q: string; steps: string[] };
  trap: string;
  practice: Practice[];
};

const RULES = [
  "Paper 1 has about 5 maths questions and 5 data-table questions: 20 of 100 marks. You do not need all of them.",
  "No negative marking. Never leave one blank: if you are stuck after 90 seconds, use the tricks below to cut options, then guess.",
  "Try the options backwards. Most Paper 1 maths can be solved by putting each option into the question and seeing which one fits.",
  "Approximate first. Options are usually far apart, so 0.595 ≈ 0.6 is close enough to pick the right one.",
];

const PERCENT_TABLE = [
  ["1/2", "50%"],
  ["1/3", "33.33%"],
  ["1/4", "25%"],
  ["1/5", "20%"],
  ["1/6", "16.67%"],
  ["1/7", "14.28%"],
  ["1/8", "12.5%"],
  ["1/9", "11.11%"],
  ["1/10", "10%"],
  ["1/11", "9.09%"],
  ["1/12", "8.33%"],
  ["1/16", "6.25%"],
  ["1/20", "5%"],
  ["1/25", "4%"],
];

const TRICKS: Trick[] = [
  {
    id: "swap",
    title: "1. “a% of one number = b% of another” → just swap",
    spot: "The question says some % of a number equals another % of a second number and asks for the ratio.",
    trick: ["Answer = the OTHER percentage : THIS percentage.", "Then cut down the ratio (divide both by the same number)."],
    example: {
      q: "40% of a number = 60% of another. First : second = ?",
      steps: ["Swap the percentages: first : second = 60 : 40.", "Divide both by 20 → 3 : 2."],
    },
    trap: "Writing 40 : 60 = 2 : 3 (forgetting to swap). Check: a bigger number needs a smaller % to give the same amount.",
    practice: [
      { q: "25% of A = 75% of B. A : B = ?", options: ["1 : 3", "3 : 1", "3 : 4", "4 : 3"], answer: 1, how: "Swap: 75 : 25 = 3 : 1." },
      { q: "35% of X = 21% of Y. X : Y = ?", options: ["5 : 3", "3 : 5", "7 : 5", "5 : 7"], answer: 1, how: "Swap: 21 : 35 → divide by 7 → 3 : 5." },
    ],
  },
  {
    id: "discount",
    title: "2. Successive discounts → multiply the “you pay” parts",
    spot: "Two discounts one after the other (30% then 15%), or a rise then a fall.",
    trick: [
      "Turn each discount into what you PAY: 30% off → 0.70, 15% off → 0.85.",
      "Multiply them: 0.70 × 0.85 = 0.595. So the customer pays 59.5% of the marked price.",
      "Going backwards (marked price from the amount paid)? Divide by that number.",
      "One-line formula for the net discount: a + b − (a × b)/100. 30 + 15 − 4.5 = 40.5% off.",
    ],
    example: {
      q: "Discounts of 30% and 15%; he receives ₹952. Marked price?",
      steps: ["0.70 × 0.85 = 0.595 ≈ 0.6.", "952 ÷ 0.6 ≈ 1587 → nearest option ₹1600.", "Exact check: 1600 × 0.595 = 952. ✓"],
    },
    trap: "Adding the discounts (30 + 15 = 45%). Successive discounts are ALWAYS less than their sum.",
    practice: [
      { q: "Successive discounts of 20% and 10% are equal to a single discount of:", options: ["30%", "28%", "27%", "25%"], answer: 1, how: "20 + 10 − (20×10)/100 = 28%." },
      { q: "After discounts of 10% and 10%, an item sells for ₹810. Marked price?", options: ["₹900", "₹1000", "₹990", "₹1010"], answer: 1, how: "0.9 × 0.9 = 0.81. 810 ÷ 0.81 = 1000." },
    ],
  },
  {
    id: "average",
    title: "3. Someone joins a group → new average + (old count × rise)",
    spot: "Average of a group, then a teacher/new person joins (or leaves) and the average changes.",
    trick: [
      "Person who JOINS = new average + (old number of people × how much the average went up).",
      "Someone LEAVES? Use totals: total = average × count. Their value = total before − total after.",
    ],
    example: {
      q: "30 students, average age 14. Teacher joins, average becomes 15. Teacher's age?",
      steps: ["The average rose by 1.", "Teacher = 15 + 30 × 1 = 45."],
    },
    trap: "Using the OLD average (14 + 30 = 44). The newcomer must cover the new average for themselves too.",
    practice: [
      { q: "Average weight of 20 boys is 40 kg. A teacher joins and the average rises by 1 kg. Teacher's weight?", options: ["60 kg", "61 kg", "41 kg", "62 kg"], answer: 1, how: "41 + 20 × 1 = 61 kg." },
      { q: "Average of 10 numbers is 25. One more number is added and the average becomes 27. The new number is:", options: ["45", "47", "49", "52"], answer: 1, how: "27 + 10 × 2 = 47." },
    ],
  },
  {
    id: "speed",
    title: "4. Slower speed, reached late → flip the fraction, count the parts",
    spot: "Someone travels at a fraction of usual speed (3/5, 4/5) and is late (or early) by some minutes.",
    trick: [
      "Speed and time flip: speed 3/5 → time 5/3.",
      "Usual time = 3 parts, new time = 5 parts. The gap (2 parts) = the delay.",
      "Find 1 part, then multiply by the parts the question asks for.",
    ],
    example: {
      q: "At 3/5 of his speed, Shivam is 80 min late. Time at real speed?",
      steps: ["Time ratio real : new = 3 : 5.", "Gap = 2 parts = 80 min → 1 part = 40 min.", "Real time = 3 parts = 120 min."],
    },
    trap: "Giving the NEW time (5 parts = 200 min) or the delay itself. Read which time they ask for.",
    practice: [
      { q: "At 4/5 of his usual speed a man is 15 min late. Usual time?", options: ["45 min", "60 min", "75 min", "50 min"], answer: 1, how: "Time 5 : 4. Gap 1 part = 15. Usual 4 parts = 60 min." },
      { q: "At 2/3 of her usual speed a girl takes 20 min longer. Usual time?", options: ["30 min", "40 min", "60 min", "45 min"], answer: 1, how: "Time 3 : 2. Gap 1 part = 20. Usual 2 parts = 40 min." },
    ],
  },
  {
    id: "profit",
    title: "5. Profit % → add up ALL costs first, then use the 1/n table",
    spot: "Buy price plus repairs/transport/tax, then a sale price.",
    trick: [
      "Total cost = price + every extra cost. (15% + 5% extras on ₹5,00,000 → 5,00,000 × 1.20 = 6,00,000.)",
      "Profit % = profit ÷ TOTAL cost.",
      "Turn the fraction into a % with the table below: 50,000 / 6,00,000 = 1/12 = 8.33%.",
    ],
    example: {
      q: "House ₹5,00,000; repairs 15%, decoration 5%; sold for ₹6,50,000. Profit %?",
      steps: ["Cost = 6,00,000.", "Profit = 50,000.", "50,000 / 6,00,000 = 1/12 = 8.33%."],
    },
    trap: "Dividing by the SELLING price, or forgetting the extra costs (gives 30%).",
    practice: [
      { q: "Bought for ₹800, spent ₹200 on repairs, sold for ₹1,250. Profit %?", options: ["25%", "56.25%", "20%", "30%"], answer: 0, how: "Cost 1000, profit 250 → 250/1000 = 1/4 = 25%." },
      { q: "Cost ₹1,200, sold at ₹1,350. Profit %?", options: ["11.11%", "12.5%", "15%", "10%"], answer: 1, how: "Profit 150. 150/1200 = 1/8 = 12.5%." },
    ],
  },
  {
    id: "fractions",
    title: "6. Ordering fractions close to 1 → look at the “missing piece”",
    spot: "Three or four fractions like 7/9, 11/14, 15/19 to put in order.",
    trick: [
      "Each fraction is a little less than 1. Its missing piece is (bottom − top)/bottom.",
      "SMALLER missing piece = BIGGER fraction.",
      "Missing pieces 2/9, 3/14, 4/19 → turn each into 'about 1 in …': 1 in 4.5, 1 in 4.67, 1 in 4.75. The bigger the 'in', the smaller the piece.",
      "Backup: cross-multiply two at a time. 7/9 vs 11/14 → 7×14 = 98 vs 9×11 = 99 → 11/14 is bigger.",
    ],
    example: {
      q: "Arrange 7/9, 11/14, 15/19 in ascending order.",
      steps: ["Missing pieces: 2/9 = 1 in 4.5; 3/14 = 1 in 4.67; 4/19 = 1 in 4.75.", "Biggest piece → smallest fraction: 7/9 < 11/14 < 15/19."],
    },
    trap: "Assuming a bigger top number means a bigger fraction. It happened to work here, but 9/10 is bigger than 15/19.",
    practice: [
      { q: "Which is largest?", options: ["3/4", "5/7", "7/9", "9/11"], answer: 3, how: "Missing pieces: 1/4, 2/7 (1 in 3.5), 2/9 (1 in 4.5), 2/11 (1 in 5.5). Smallest piece = 9/11." },
      { q: "Ascending order of 2/3, 3/5, 4/7:", options: ["4/7 < 3/5 < 2/3", "2/3 < 3/5 < 4/7", "3/5 < 4/7 < 2/3", "4/7 < 2/3 < 3/5"], answer: 0, how: "Decimals: 0.667, 0.6, 0.571 → 4/7 < 3/5 < 2/3. (Here the pieces 1/3, 2/5, 3/7 — just use decimals.)" },
    ],
  },
  {
    id: "coding",
    title: "7. Letter-to-number codes → common letters ↔ common numbers",
    spot: "Two words share some letters; you are given both codes and asked for one letter.",
    trick: [
      "Circle the letters the two words share. Circle the digits the two codes share.",
      "The shared letters own the shared digits. The one letter left over in each word gets the one digit left over in its code.",
      "You never need the position of each letter.",
    ],
    example: {
      q: "BORE = 7513, ROTE = 1457. Code for T?",
      steps: ["Shared letters: O, R, E. Shared digits: 1, 5, 7.", "Leftovers: BORE has B ↔ 3; ROTE has T ↔ 4."],
    },
    trap: "Assuming the codes are in the same order as the letters.",
    practice: [
      { q: "MILK = 4826, LIME = 2849. Code for E?", options: ["2", "4", "8", "9"], answer: 3, how: "Shared M, I, L ↔ 2, 4, 8. Leftover E ↔ 9 (and K = 6)." },
      { q: "PAIN = 3517, NAIL = 1759. Code for L?", options: ["1", "3", "9", "5"], answer: 2, how: "Shared A, I, N ↔ 1, 5, 7. Leftover L ↔ 9 (and P = 3)." },
    ],
  },
  {
    id: "series",
    title: "8. Number series → three checks in this order",
    spot: "A row of numbers with a question mark.",
    trick: [
      "Check 1: write the differences. Same? Growing by the same amount? Doubling?",
      "Check 2: if they double, the rule is ×2 ± something (3, 7, 15, 31 → ×2 + 1).",
      "Check 3: squares/cubes ± 1 (0, 3, 8, 15, 24 = n² − 1) or primes (2, 3, 5, 7, 11, 13).",
    ],
    example: {
      q: "3, 7, 15, 31, 63, ?",
      steps: ["Differences 4, 8, 16, 32 double → next 64.", "63 + 64 = 127."],
    },
    trap: "Stopping at the first pattern that fits two terms; check it on every term.",
    practice: [
      { q: "2, 6, 12, 20, 30, ?", options: ["40", "42", "44", "36"], answer: 1, how: "Differences 4, 6, 8, 10 → next 12 → 42. (Also n × (n+1).)" },
      { q: "1, 8, 27, 64, ?", options: ["100", "125", "81", "216"], answer: 1, how: "Cubes: 1³, 2³, 3³, 4³ → 5³ = 125." },
    ],
  },
  {
    id: "di",
    title: "9. Data tables → read the question type before you calculate",
    spot: "A table of departments/colleges with totals and percentages.",
    trick: [
      "“A is what % of B” = A ÷ B × 100. If A is bigger than B, the answer is above 100% — cross out the options below 100.",
      "“Which is the minimum/maximum” — don't calculate everything. If one row has both the smallest total AND the smallest %, it wins straight away.",
      "Average of percentages ≠ overall percentage when the groups differ in size. Use counts.",
      "Write the five counts on your rough sheet once; the next questions reuse them.",
    ],
    example: {
      q: "Chemistry 550 students, Maths 500. Chemistry is what % of Maths?",
      steps: ["550 > 500, so the answer is above 100%.", "550 ÷ 500 = 1.1 → 110%."],
    },
    trap: "Dividing the wrong way round (500 ÷ 550 ≈ 91% is the planted wrong option).",
    practice: [
      { q: "Dept X has 400 students, Dept Y has 500. X is what % of Y?", options: ["80%", "125%", "90%", "75%"], answer: 0, how: "400 ÷ 500 = 0.8 → 80%." },
      { q: "A: 200 students, 30% girls. B: 800 students, 50% girls. Overall % girls?", options: ["40%", "46%", "45%", "42%"], answer: 1, how: "Girls 60 + 400 = 460 of 1000 = 46%. (Averaging 30 and 50 gives the trap 40%.)" },
    ],
  },
  {
    id: "interest",
    title: "10. Interest → two numbers to remember",
    spot: "Simple or compound interest, doubling time.",
    trick: [
      "Simple interest = P × R × T ÷ 100.",
      "Difference between compound and simple interest for 2 years = P × (R/100)².",
      "Rule of 72: money doubles in about 72 ÷ rate years at compound interest.",
    ],
    example: {
      q: "₹10,000 at 10% for 2 years. CI − SI = ?",
      steps: ["P × (R/100)² = 10,000 × 0.01 = ₹100."],
    },
    trap: "Using the simple-interest formula for compound interest.",
    practice: [
      { q: "₹5,000 at 8% simple interest for 3 years earns:", options: ["₹1,200", "₹1,000", "₹1,500", "₹1,260"], answer: 0, how: "5000 × 8 × 3 ÷ 100 = 1200." },
      { q: "At 12% compound interest, money roughly doubles in:", options: ["4 years", "6 years", "8 years", "12 years"], answer: 1, how: "72 ÷ 12 = 6 years." },
    ],
  },
];

function PracticeCard({ p, n }: { p: Practice; n: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
      <p className="font-semibold mb-3">
        Try {n}: {p.q}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {p.options.map((o, k) => {
          let style = "border-slate-700 hover:border-fuchsia-500";
          if (picked !== null && k === p.answer) style = "border-green-500 bg-green-500/15";
          else if (picked === k) style = "border-red-500 bg-red-500/15";
          else if (picked !== null) style = "border-slate-800 opacity-60";
          return (
            <button
              key={k}
              type="button"
              disabled={picked !== null}
              onClick={() => setPicked(k)}
              className={`text-left rounded-lg border px-3 py-2 ${style}`}
            >
              <span className="font-bold text-purple-300 mr-1">({k + 1})</span> {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className={`mt-3 text-sm ${picked === p.answer ? "text-green-300" : "text-red-300"}`}>
          {picked === p.answer ? "Correct. " : `Answer (${p.answer + 1}). `}
          <span className="text-slate-300">{p.how}</span>
        </p>
      )}
    </div>
  );
}

export default function MathsPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-10">
      <h1 className="text-3xl md:text-4xl font-bold mb-2">Maths Shortcuts for Paper 1</h1>
      <p className="text-slate-400 mb-6 max-w-3xl">
        For people who don&apos;t like maths. One trick per question type, a worked example from the Dec 2026 analysis
        videos, the trap the setter plants, and two questions to try (tap an option to check). Then practise on the{" "}
        <Link href="/setter-paper-1" className="underline text-purple-300">
          Paper 1 Setter&apos;s Paper
        </Link>
        .
      </p>

      <section className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 mb-6 max-w-4xl">
        <p className="font-semibold text-amber-200 mb-2">Four rules before any trick</p>
        <ol className="list-decimal ml-5 space-y-1 text-slate-200">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 mb-6 max-w-4xl">
        <p className="font-semibold text-purple-200 mb-3">Learn this table: fraction → percent (it does half the work)</p>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 text-center text-sm">
          {PERCENT_TABLE.map(([f, pc]) => (
            <div key={f} className="rounded-lg bg-slate-950 border border-slate-800 py-2">
              <p className="font-bold">{f}</p>
              <p className="text-amber-200">{pc}</p>
            </div>
          ))}
        </div>
      </section>

      <details className="mb-6 max-w-4xl rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <summary className="cursor-pointer text-sm text-purple-300 select-none">Jump to a trick</summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {TRICKS.map((t) => (
            <a key={t.id} href={`#${t.id}`} className="rounded-full bg-slate-800 px-3 py-1 text-sm hover:bg-slate-700">
              {t.title.split("→")[0].replace(/^\d+\.\s*/, "")}
            </a>
          ))}
        </div>
      </details>

      <div className="space-y-6 max-w-4xl">
        {TRICKS.map((t) => (
          <section key={t.id} id={t.id} className="scroll-mt-24 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="text-xl font-bold text-amber-200 mb-2">{t.title}</h2>
            <p className="text-sm text-slate-400 mb-3">
              <span className="text-slate-300 font-semibold">Spot it: </span>
              {t.spot}
            </p>
            <div className="rounded-xl border border-fuchsia-500/40 bg-fuchsia-500/10 p-4 mb-3">
              <p className="text-fuchsia-200 font-semibold mb-1">The shortcut</p>
              <ul className="list-disc ml-5 space-y-1 text-slate-100">
                {t.trick.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 mb-3">
              <p className="text-slate-300 font-semibold mb-1">Worked example: {t.example.q}</p>
              <ol className="list-decimal ml-5 space-y-1 text-slate-200">
                {t.example.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <p className="text-sm text-red-200 mb-4">
              <span className="font-semibold">Trap: </span>
              {t.trap}
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {t.practice.map((p, i) => (
                <PracticeCard key={p.q} p={p} n={i + 1} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
