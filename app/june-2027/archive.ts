import { paper1Bank, paper2Bank } from "../daily/questions";
import { morePaper1, morePaper2 } from "../daily/bank-more";
import { paper1Pyq } from "../daily/bank-p1-pyq";
import { officialJune2025 } from "../daily/bank-official-2025";
import { predictedDec2026 } from "../daily/bank-dec2026";
import { setterPaper } from "../daily/bank-setter";
import { setterPaperP1 } from "../daily/bank-setter-p1";
import { videoQuestions } from "../daily/bank-video";
import { realDec14 } from "../daily/bank-real-dec14";
import type { MCQ } from "../daily/questions";
import { deduplicate, type ArchiveGroup, type PracticeQuestion } from "./practice";

const tagged = (bank: MCQ[], group?: ArchiveGroup): PracticeQuestion[] =>
  bank.map(q => ({ ...q, archiveGroup: group || (q.source ? "Past-paper tagged" : "Core practice") }));

export const archived = [
  ...tagged(officialJune2025, "Past-paper tagged"),
  ...tagged(paper1Pyq, "Past-paper tagged"),
  ...tagged(paper1Bank), ...tagged(paper2Bank), ...tagged(morePaper1), ...tagged(morePaper2),
  ...tagged(predictedDec2026, "December 2026 predictions"), ...tagged(setterPaper, "December 2026 predictions"),
  ...tagged(setterPaperP1, "December 2026 predictions"), ...tagged(videoQuestions, "Memory-based / video"),
  ...tagged(realDec14, "Memory-based / video"),
];
export const archive = deduplicate(archived);
// Standalone daily practice should not remove comprehension/DI questions from their original pages;
// those questions require shared passages/tables, so exclude them from this mixed standalone mode.
export const standalone = archive.filter(q => q.archiveGroup !== "Memory-based / video" &&
  q.archiveGroup !== "December 2026 predictions" && !/comprehension|data interpretation/i.test(q.unit));
