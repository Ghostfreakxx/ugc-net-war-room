"use client";
import { useState } from "react";
import Link from "next/link";

const lessons = [
  {name:"Fractions", concept:"A fraction is a part of a whole. The denominator tells us how many equal parts make the whole.", example:"What is 3/5 of 40?", steps:["Divide 40 into 5 equal parts: 40 ÷ 5 = 8.","Take 3 of those parts: 3 × 8 = 24."], question:"Find 3/8 of 64.", answer:"24. Divide 64 by 8 to get 8; multiply 8 by 3."},
  {name:"Percentages", concept:"Percent means out of 100. To find a percentage of a number, multiply the number by the percentage and divide by 100.", example:"Calculate 15% of 240.", steps:["10% of 240 = 240 ÷ 10 = 24.","5% is half of 10%: 24 ÷ 2 = 12.","Add 24 + 12 = 36."], question:"Find 35% of 200.", answer:"70. 30% = 60 and 5% = 10, making 70."},
  {name:"Ratio", concept:"A ratio compares quantities. Add the ratio parts before dividing a total.", example:"Divide 72 in the ratio 5:3.", steps:["Total parts = 5 + 3 = 8.","One part = 72 ÷ 8 = 9.","First share = 5 × 9 = 45; second = 3 × 9 = 27."], question:"Divide 96 in the ratio 5:3.", answer:"60 and 36. One part = 96 ÷ 8 = 12. Multiply by 5 and 3."},
  {name:"Averages", concept:"Average = total of all values divided by how many values there are.", example:"The marks are 12, 18, 15, 19 and 16. Find the average.", steps:["Add: 12 + 18 = 30; +15 = 45; +19 = 64; +16 = 80.","There are 5 scores.","80 ÷ 5 = 16."],question:"The average of 4 numbers is 18. Three numbers are 11, 19 and 20. Find the fourth.",answer:"22. Total = 18 × 4 = 72. Known sum = 11 + 19 + 20 = 50. Missing value = 72 − 50."},
  {name:"Percentage change & DI", concept:"Percentage change is the change divided by the original value, multiplied by 100.", example:"A college has 120 students in 2025 and 150 in 2026. What is the percentage increase?", steps:["Change = 150 − 120 = 30.","Divide by the original count: 30 ÷ 120 = 1/4.","Multiply by 100: 25%."],question:"A library has 80 visitors on Monday and 100 on Tuesday. What is the percentage increase?",answer:"25%. Increase = 20; 20 ÷ 80 × 100 = 25%."},
  {name:"Time & work", concept:"When a person completes a job in n days, their daily work rate is 1/n of the job. Add rates, not days.", example:"A completes a job in 6 days; B in 3 days. How long together?",steps:["A's daily work = 1/6; B's = 1/3.","Use a common denominator: 1/6 + 2/6 = 3/6 = 1/2.","At half a job per day, the whole job takes 2 days."],question:"A takes 12 days and B takes 6. How long together?",answer:"4 days. 1/12 + 1/6 = 3/12 = 1/4; reciprocal = 4."},
];

export default function MathsAcademy() {
  const [index,setIndex]=useState(0);
  const [show,setShow]=useState(false);
  const lesson=lessons[index];
  return <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-4 sm:p-6">
    <h2 className="text-lg font-semibold">Maths Academy · fundamentals</h2>
    <p className="mt-2 text-sm text-slate-400">Work slowly through each step. Try the practice problem before revealing its worked solution.</p>
    <div className="mt-4 flex flex-wrap gap-2">{lessons.map((l,i)=><button key={l.name} aria-pressed={i===index} onClick={()=>{setIndex(i);setShow(false)}} className={"rounded-lg border px-3 py-2 text-sm "+(i===index?"border-cyan-300 bg-cyan-300/10 text-cyan-200":"border-slate-700 text-slate-300")}>{l.name}</button>)}</div>
    <div className="mt-5 rounded-xl border border-slate-700 p-4"><h3 className="font-semibold text-cyan-200">{lesson.name}</h3><p className="mt-2 text-sm leading-relaxed">{lesson.concept}</p><p className="mt-4 font-medium">Worked example: {lesson.example}</p><ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-300">{lesson.steps.map(s=><li key={s}>{s}</li>)}</ol></div>
    <div className="mt-4 rounded-xl border border-slate-700 p-4"><p className="text-xs font-semibold text-amber-300">Your turn</p><p className="mt-2">{lesson.question}</p><button className="mt-3 rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950" onClick={()=>setShow(v=>!v)} aria-expanded={show}>{show?"Hide solution":"Reveal solution"}</button>{show&&<p role="status" className="mt-3 text-sm leading-relaxed text-emerald-200">{lesson.answer}</p>}</div>
    <Link href="/maths" className="mt-4 inline-block text-sm text-cyan-300 underline">More maths practice</Link>
  </section>;
}
