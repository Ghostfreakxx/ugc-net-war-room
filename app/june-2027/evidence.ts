export type Paper = 1 | 2;
export type SourceKind = "syllabus" | "archive" | "question-paper" | "final-key" | "reference";
export type EvidenceSource = {
  id: string;
  title: string;
  url: string;
  kind: SourceKind;
  authority: "official" | "secondary";
  examDate?: string;
  shift?: string;
  note?: string;
};
// This is a topic observation, not a copy of a question or a prediction.
export type Observation = {
  paper: Paper;
  examDate: string;
  shift: string;
  questionId: string;
  unit: string;
  topic: string;
  paperSourceId: string;
  keySourceId: string;
  verification: "final-key-paired";
};
export type Dataset = { version: 1; sources: EvidenceSource[]; observations: Observation[] };

const kinds: SourceKind[] = ["syllabus", "archive", "question-paper", "final-key", "reference"];
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const string = (v: unknown, max = 240): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const validDate = (v: unknown): v is string => {
  if (!string(v, 10) || !/^\d{4}-\d\d-\d\d$/.test(v)) return false;
  const date = new Date(v + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === v;
};
const key = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const officialHost = (host: string) => ["nta.ac.in", "ugc.ac.in", "ugcnetonline.in", "cbse.gov.in", "cbse.nic.in"].some(domain => host === domain || host.endsWith("." + domain));
function safeUrl(value: unknown, official = false): value is string {
  if (!string(value, 2000)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && (!official || officialHost(url.hostname));
  } catch {
    return false;
  }
}

export function validateDataset(value: unknown): Dataset {
  if (!object(value) || value.version !== 1 || !Array.isArray(value.sources) || !Array.isArray(value.observations)) {
    throw new Error("Use a version 1 evidence dataset with sources and observations arrays.");
  }
  if (value.sources.length > 5000 || value.observations.length > 40000) throw new Error("Dataset too large. Split it into smaller reviewed batches.");
  const sources = new Map<string, EvidenceSource>();
  for (const item of value.sources) {
    if (!object(item) || !string(item.id, 150) || !string(item.title) ||
      !kinds.includes(item.kind as SourceKind) || (item.authority !== "official" && item.authority !== "secondary") ||
      !safeUrl(item.url, item.authority === "official")) throw new Error("Invalid source metadata or HTTPS/official-domain link.");
    if (sources.has(item.id)) throw new Error("Duplicate source ID: " + item.id);
    if (item.examDate !== undefined && !validDate(item.examDate)) throw new Error("Invalid source date: " + item.id);
    if (item.shift !== undefined && !string(item.shift, 40)) throw new Error("Invalid source shift: " + item.id);
    sources.set(item.id, {
      id: item.id, title: item.title.trim(), url: item.url, kind: item.kind as SourceKind,
      authority: item.authority, ...(item.examDate ? { examDate: item.examDate as string } : {}),
      ...(item.shift ? { shift: item.shift as string } : {}),
      ...(string(item.note, 600) ? { note: item.note.trim() } : {}),
    });
  }
  const observations: Observation[] = [];
  const seen = new Set<string>();
  for (const item of value.observations) {
    if (!object(item) || (item.paper !== 1 && item.paper !== 2) || !validDate(item.examDate) ||
      !string(item.shift, 40) || !string(item.questionId, 100) || !string(item.unit) || !string(item.topic) ||
      !string(item.paperSourceId, 150) || !string(item.keySourceId, 150) ||
      item.verification !== "final-key-paired") throw new Error("Invalid observation or missing final-key pairing.");
    const paperSource = sources.get(item.paperSourceId), keySource = sources.get(item.keySourceId);
    if (!paperSource || !keySource || paperSource.kind !== "question-paper" || keySource.kind !== "final-key" ||
      keySource.authority !== "official" || paperSource.examDate !== item.examDate || keySource.examDate !== item.examDate ||
      key(paperSource.shift || "") !== key(item.shift) || key(keySource.shift || "") !== key(item.shift)) {
      throw new Error("Paper and official final key must match the observation's exam date and shift: " + item.questionId);
    }
    const unique = [item.paper, item.examDate, key(item.shift), key(item.questionId)].join("|");
    if (seen.has(unique)) throw new Error("Duplicate question observation: " + item.questionId);
    seen.add(unique);
    observations.push({ paper: item.paper, examDate: item.examDate, shift: item.shift.trim(), questionId: item.questionId.trim(),
      unit: item.unit.trim(), topic: item.topic.trim(), paperSourceId: item.paperSourceId, keySourceId: item.keySourceId, verification: "final-key-paired" });
  }
  return { version: 1, sources: [...sources.values()], observations };
}

export function mergeDataset(base: Dataset, incoming: Dataset): Dataset {
  const sources = new Map(base.sources.map(s => [s.id, s]));
  for (const source of incoming.sources) {
    const existing = sources.get(source.id);
    if (existing && JSON.stringify(existing) !== JSON.stringify(source)) throw new Error("Conflicting source ID: " + source.id);
    sources.set(source.id, source);
  }
  const unique = (o: Observation) => [o.paper, o.examDate, key(o.shift), key(o.questionId)].join("|");
  const observations = new Map(base.observations.map(o => [unique(o), o]));
  for (const observation of incoming.observations) {
    const id = unique(observation);
    const existing = observations.get(id);
    if (existing && JSON.stringify(existing) !== JSON.stringify(observation)) throw new Error("Conflicting observation: " + observation.questionId);
    observations.set(id, observation);
  }
  return validateDataset({ version: 1, sources: [...sources.values()], observations: [...observations.values()] });
}

const topicKey = (o: Observation) => key(o.unit) + "|" + key(o.topic);
const shiftKey = (o: Observation) => o.examDate + "|" + key(o.shift);
export type TopicStat = { id: string; unit: string; topic: string; questions: number; shifts: number; latest: string };
export function rankTopics(data: Observation[], paper: Paper, method: "shifts" | "frequency" = "shifts"): TopicStat[] {
  const map = new Map<string, { stat: TopicStat; sessions: Set<string> }>();
  for (const row of data.filter(r => r.paper === paper)) {
    const id = topicKey(row);
    const value = map.get(id) ?? { stat: { id, unit: row.unit, topic: row.topic, questions: 0, shifts: 0, latest: row.examDate }, sessions: new Set() };
    value.stat.questions++;
    value.sessions.add(shiftKey(row));
    value.stat.shifts = value.sessions.size;
    if (row.examDate > value.stat.latest) value.stat.latest = row.examDate;
    map.set(id, value);
  }
  return [...map.values()].map(x => x.stat).sort((a, b) =>
    (method === "shifts" ? b.shifts - a.shifts || b.questions - a.questions : b.questions - a.questions || b.shifts - a.shifts) ||
    b.latest.localeCompare(a.latest) || a.id.localeCompare(b.id));
}

export type BacktestFold = { date: string; trainingDates: number; tested: number; shiftHits: number; frequencyHits: number };
export function backtest(data: Observation[], paper: Paper, topK: number): BacktestFold[] {
  const rows = data.filter(r => r.paper === paper);
  const dates = [...new Set(rows.map(r => r.examDate))].sort();
  const folds: BacktestFold[] = [];
  // At least two earlier exam dates are required. Same-day shifts never train on one another.
  for (const date of dates.slice(2)) {
    const training = rows.filter(r => r.examDate < date);
    const heldOut = rows.filter(r => r.examDate === date);
    const k = Math.max(1, Math.floor(topK));
    const recurrent = new Set(rankTopics(training, paper, "shifts").slice(0, k).map(r => r.id));
    const baseline = new Set(rankTopics(training, paper, "frequency").slice(0, k).map(r => r.id));
    folds.push({ date, trainingDates: new Set(training.map(r => r.examDate)).size, tested: heldOut.length,
      shiftHits: heldOut.filter(r => recurrent.has(topicKey(r))).length,
      frequencyHits: heldOut.filter(r => baseline.has(topicKey(r))).length });
  }
  return folds;
}
