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
- A browser can import/export the audited JSON locally in Sources. This validates structure and provenance links, not the underlying contents. The public research feed is fetched by the browser from the dedicated research-feed branch. Private Library and browser data are never uploaded. See the publication contract below.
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

## Scheduled coworker publication contract

The daily coworker may write only `public/research-feed.json` on branch `research-feed`. It must never change application code, main, other branches, deploy settings, private study data, nor use paid APIs. The branch is configured not to trigger Vercel deployments. The browser checks for new evidence on page load and via Refresh feed. Last validated feed is cached locally; failed fetches show an explicit offline status. No login or secret is required.

Envelope: `{"version":1,"publishedAt":null,"dataset":{"version":1,"sources":[],"observations":[]},"highlights":[]}`. Null means no verified public batch exists. For a real batch, set publishedAt to a UTC ISO 8601 timestamp with milliseconds (for example 2027-01-01T04:30:00.000Z; example only). Include a cumulative, self-contained version 1 dataset, with all sources referenced by observations. Use stable IDs, deduplicate and preserve previously verified entries. Each highlight is exactly `{"title":"...","summary":"...","sourceIds":["..."]}` (maximum 3 highlights, 120 characters/title, 600/summary, 1–8 source IDs from this feed). Use short publicly shareable research summaries; source-only findings are permitted if accurately labeled. Never upload source texts, question stems/options, user responses, marks, personal identifiers, unpublished analyses of the user's answer sheet, credentials, or files.

Validate against `app/june-2027/research-feed.ts` and `evidence.ts` plus the bundled seed before committing. Review actual underlying official materials: validation is structural, not independent proof of source correctness. Read the current branch file and SHA, merge only genuinely new verified material, preserve the old dataset, validate and update with the observed blob SHA. If the SHA conflicts, fetch and re-merge once; stop on unresolved conflicts. Never invent a publication, date, observation or conclusion. If no substantive new evidence, keep the feed unchanged and report privately. Do not use a sample or a test fixture in the public feed.

## Landing page

The current Mission 250 workspace is available at both / and /june-2027. The former homepage is preserved at /december-2026. Both current routes share the same local study keys and public feed. The v15 service worker precaches the archive and does not replace a successful cached navigation with an HTTP error.
