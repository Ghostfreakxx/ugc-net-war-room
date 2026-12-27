# June 2027 evidence and release workflow

## Original archive

The pre-examination reference commit is `aedb4c373229ec1fdcff2582717aba84946af388`.
Keep original question banks and December prediction pages unchanged. The June workspace does not interpret a legacy source tag as a verified final-key pairing. Its duplicate filter uses record ID or normalized stem; subtler duplicates require researcher review. The syllabus chart counts distinct legacy stems with known unit labels, not NTA unit weights. Standalone practice excludes the generated December predictions, the video/memory bank and shared-context comprehension/DI items. Use the original pages for those.

## Incoming research data

The research coworker can prepare a UTF-8 JSON dataset using the structure at `app/june-2027/evidence-seed.json` and the types/validator at `app/june-2027/evidence.ts`. Keep the approved evidence file free of personal details, private response sheets, credentials or full copyrighted sources. Only include authorized research metadata; do not copy protected compilations. A source archive or an answer key on its own is not an observation.

Each version 1 batch contains:
- `sources`: entries with unique `id`, `title`, HTTPS `url`, `kind` (syllabus, archive, question-paper, final-key, reference), and `authority` (official or secondary). For paired paper/key entries include the actual `examDate` (YYYY-MM-DD) and matching shift string. Optional `note`.
- `observations`: each has `paper` (1/2), `examDate`, `shift`, official `questionId`, canonical `unit`, canonical `topic`, `paperSourceId`, `keySourceId` and `verification: "final-key-paired"`. The key source must be official and the date/shift must match the paper. Verify the final answer against the original paper/key manually before inclusion; label uncertain or dropped questions outside the paired dataset. Use a single observation per exam-date/shift/paper/question ID and do not treat multiple lookup tags as multiple questions.
- Keep source IDs stable. Identical imports merge; conflicting ID or observation content is rejected to avoid silent overwrites.
- A browser can import/export the audited JSON locally in Sources. This validates structure and provenance links, not the underlying contents. The automatic Library-to-GitHub sync is intentionally not implemented. A maintainer may review a batch, validate it, merge it into the bundled JSON in a separate branch and test before release. No API keys or payment are required.
- For older papers, record the old pattern separately, and do not include old-regime questions in current-format prediction comparisons unless explicitly normalized. Seed entries are directory links or keys not yet paired, so the starting observation array is empty.

## Prediction interpretation

Distinct-shift recurrence and total question frequency produce rankings using only earlier examination dates in a holdout test. At least two distinct training dates and one later date are required; same-day shifts are excluded from training for that test date. Topic rank is descriptive. Percentage coverage is the proportion of held-out observations whose topic appeared in the top K on earlier dates; never claim it is exact-question prediction accuracy, marks, or a calibrated probability. Incomplete or unbalanced paper collection may bias both methods. A later release should compare results by syllabus regime and perform independent review of topic coding and data completeness before promoting any priority tiers.

June study progress has its own browser key namespace `war-room:june-2027:v1:`. No student data is sent to a server. The existing daily progress and December source pages are preserved. Local storage may be unavailable or cleared; the Sources export can save the evidence register separately.

## Release checks

- Run `npm ci`, `npx tsc --noEmit`, `npm run lint` (or ESLint on changed files), `npm run build`.
- Run pure logic tests `node --experimental-strip-types --test tests/june-2027.test.mjs` (Node 22.6+).
- Preview /june-2027 at desktop and mobile widths. Confirm legacy navigation and previous practice progress.
- Verify a browser JSON import rejects malformed/unpaired/mismatched evidence, and an export reimports without duplication.
- Do not deploy from a draft branch without user approval.
