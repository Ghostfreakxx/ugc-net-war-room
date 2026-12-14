// Lays out a question the way the NTA paper does: List I / List II side by side
// for match questions, one statement per line, and Assertion / Reason as separate blocks.
// Question text stays a plain string in the banks; this only changes how it's shown.

type Item = { label: string; text: string };

export type ParsedQuestion =
  | { kind: "plain"; text: string }
  | { kind: "ar"; stem: string; assertion: string; reason: string }
  | { kind: "items"; stem: string; items: Item[] }
  | { kind: "match"; stem: string; left: Item[]; right: Item[] };

const LETTERS = ["A", "B", "C", "D", "E", "F", "G"];
const ROMANS = ["I", "II", "III", "IV", "V", "VI", "VII"];
const lower = (labels: string[]) => labels.map((l) => l.toLowerCase());
const NUMBERS = ["1", "2", "3", "4", "5", "6", "7"];
// Label sets a list can use, tried in this order.
const LIST_STYLES = [LETTERS, lower(LETTERS), ROMANS, lower(ROMANS), NUMBERS];
const SECOND_COLUMN_STYLES = [ROMANS, NUMBERS, lower(ROMANS)];

type Marker = { label: string; start: number; end: number };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Finds "A." / "(A)" / "A)" style markers in order: A, then B after it, then C, ...
// Requiring the sequence keeps stray capitals inside the text from being mistaken for markers.
function findMarkers(text: string, labels: string[], from: number) {
  const found: Marker[] = [];
  let cursor = from;
  for (const label of labels) {
    const l = escape(label);
    const re = new RegExp(`(^|[\\s:—–])(\\(${l}\\)|${l}[.)])\\s`, "g");
    re.lastIndex = cursor;
    const m = re.exec(text);
    if (!m) break;
    const start = m.index + m[1].length;
    found.push({ label, start, end: start + m[2].length });
    cursor = start + m[2].length;
  }
  return found;
}

function slice(text: string, markers: Marker[], stop: number) {
  return markers.map((m, i) => ({
    label: m.label,
    text: text
      .slice(m.end, i + 1 < markers.length ? markers[i + 1].start : stop)
      .trim()
      .replace(/\s*[—–]\s*(with\s*)?$/, "")
      .trim(),
  }));
}

export function parseQuestion(text: string): ParsedQuestion {
  const ar =
    /^([\s\S]*?)\bA:\s*([\s\S]+?)\s+R:\s*([\s\S]+)$/.exec(text) ??
    /^([\s\S]*?)Assertion \(A\):\s*([\s\S]+?)\s+Reason \(R\):\s*([\s\S]+)$/.exec(text);
  if (ar) return { kind: "ar", stem: ar[1].trim(), assertion: ar[2].trim(), reason: ar[3].trim() };

  const two = /^([\s\S]*?)Statement I:\s*([\s\S]+?)\s+Statement II:\s*([\s\S]+)$/.exec(text);
  if (two) {
    return {
      kind: "items",
      stem: two[1].trim(),
      items: [
        { label: "Statement I", text: two[2].trim() },
        { label: "Statement II", text: two[3].trim() },
      ],
    };
  }

  for (const style of LIST_STYLES) {
    const first = findMarkers(text, style, 0);
    if (first.length < 2) continue;
    const stem = text.slice(0, first[0].start).trim();
    const after = first[first.length - 1].end;
    for (const second of SECOND_COLUMN_STYLES) {
      if (second === style) continue;
      const right = findMarkers(text, second, after);
      if (right.length >= 2 && right.length === first.length) {
        return {
          kind: "match",
          stem,
          left: slice(text, first, right[0].start),
          right: slice(text, right, text.length),
        };
      }
    }
    return { kind: "items", stem, items: slice(text, first, text.length) };
  }
  return { kind: "plain", text };
}

export default function QuestionText({ text }: { text: string }) {
  const q = parseQuestion(text);

  if (q.kind === "plain") {
    return <p className="text-slate-100 leading-relaxed whitespace-pre-line">{text}</p>;
  }

  const stem = q.stem && (
    <p className="text-slate-100 leading-relaxed whitespace-pre-line mb-3">{q.stem}</p>
  );

  if (q.kind === "ar") {
    return (
      <div>
        {stem}
        <div className="space-y-2">
          <Block label="Assertion (A)" text={q.assertion} />
          <Block label="Reason (R)" text={q.reason} />
        </div>
      </div>
    );
  }

  if (q.kind === "items") {
    return (
      <div>
        {stem}
        <ul className="space-y-2">
          {q.items.map((item) => (
            <li key={item.label} className="flex gap-3 rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2">
              <span className="font-bold text-fuchsia-300 shrink-0 min-w-5">
                {item.label.startsWith("Statement") ? `${item.label}:` : `${item.label}.`}
              </span>
              <span className="text-slate-100 leading-relaxed">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      {stem}
      <div className="overflow-hidden rounded-xl border border-slate-700">
        <div className="grid grid-cols-2 bg-slate-800/80 text-xs font-semibold uppercase tracking-wide text-slate-300">
          <div className="px-3 py-2 border-r border-slate-700">List I</div>
          <div className="px-3 py-2">List II</div>
        </div>
        {q.left.map((left, i) => {
          const right = q.right[i];
          return (
            <div key={left.label} className="grid grid-cols-2 border-t border-slate-800 text-sm md:text-base">
              <div className="flex gap-2 px-3 py-3 border-r border-slate-800">
                <span className="font-bold text-fuchsia-300 shrink-0">{left.label}.</span>
                <span className="text-slate-100 leading-snug">{left.text}</span>
              </div>
              <div className="flex gap-2 px-3 py-3">
                <span className="font-bold text-sky-300 shrink-0">{right.label}.</span>
                <span className="text-slate-100 leading-snug">{right.text}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Block({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-fuchsia-300">{label}</p>
      <p className="text-slate-100 leading-relaxed mt-1">{text}</p>
    </div>
  );
}
