import type { MCQ } from "../daily/questions";
export type ArchiveGroup = "Core practice" | "Past-paper tagged" | "December 2026 predictions" | "Memory-based / video";
export type PracticeQuestion = MCQ & { archiveGroup: ArchiveGroup };
export type Attempt = { picked: number; correct: boolean };
export type StudyLog = Record<string, { wrong: number; correct: number }>;
export type Session = { ids: string[]; answers: Record<string, Attempt>; seed: number };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function deduplicate(questions: PracticeQuestion[]) {
  const ids = new Set<string>(), stems = new Set<string>();
  return questions.filter(q => {
    const key = q.paper + ":" + q.question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    if (ids.has(q.id) || stems.has(key)) return false;
    ids.add(q.id); stems.add(key); return true;
  });
}
export function makeSession(bank: PracticeQuestion[], size: number, seed: number, log: StudyLog, paper: "mixed" | "1" | "2", reviewOnly = false): Session {
  const all = deduplicate(bank).filter(q => !reviewOnly || (log[q.id]?.wrong ?? 0) > (log[q.id]?.correct ?? 0));
  const rank = (items: PracticeQuestion[]) => [...items].sort((a, b) => {
    const priority = (q: PracticeQuestion) => {
      const record = log[q.id];
      return record ? Math.max(0, record.wrong - record.correct) > 0 ? 0 : 2 : 1;
    };
    return priority(a) - priority(b) || hash(seed + ":" + a.id) - hash(seed + ":" + b.id) || a.id.localeCompare(b.id);
  });
  const p1 = rank(all.filter(q => q.paper === 1)), p2 = rank(all.filter(q => q.paper === 2));
  const n2 = paper === "mixed" ? Math.round(size * 0.7) : paper === "2" ? size : 0;
  const n1 = size - n2;
  const both = [...p2.slice(0, n2), ...p1.slice(0, n1)];
  // In review-only mode do not add non-mistake questions just to meet size.
  if (paper === "mixed" && both.length < size) {
    const included = new Set(both.map(q => q.id));
    both.push(...[...p2, ...p1].filter(q => !included.has(q.id)).slice(0, size - both.length));
  }
  return { ids: both.map(q => q.id), answers: {}, seed };
}
export function orderedOptions(q: MCQ, seed: number) {
  // Keep the original order: old questions can refer to option numbers in their wording/explanation.
  // Select from a new seeded question order instead of learning a fixed sequence.
  void seed;
  return q.options.map((text, index) => ({ text, index }));
}
export function totalScore(session: Session, bank: PracticeQuestion[]) {
  const map = new Map(bank.map(q => [q.id, q]));
  let answered = 0, correct = 0;
  for (const id of session.ids) {
    const answer = session.answers[id], question = map.get(id);
    if (answer && question && Number.isInteger(answer.picked) && answer.picked >= 0 && answer.picked <= 3) {
      answered++;
      if (answer.picked === question.answer) correct++;
    }
  }
  return { answered, correct, marks: correct * 2, total: session.ids.length * 2 };
}
