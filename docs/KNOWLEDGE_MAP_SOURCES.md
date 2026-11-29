# Knowledge map: sources, licences and limits

The prerequisite maps in `src/data/concepts.ts` (32 Maths, 16 Physics, 14 English modules) decide
what KOVA teaches before what. This file says where they come from, honestly.

## What we did
- The maps are **authored by us**, informed by how open learning-progression maps order ideas
  (arithmetic before fractions, fractions before ratio, expressions before equations, equations before
  quadratics, and so on). They are **not imported** from any dataset.
- We tried to fetch the Learning Commons Knowledge Graph (Coherence Map) so the edges could be cross-checked.
  The download host returned 403 from the build sandbox, and we did not work around that.
  **So no edge has been compared with that dataset yet.**

## Open sources to cross-check against (when reachable)
| Source | What it gives | Licence (check before use) |
| --- | --- | --- |
| Learning Commons Knowledge Graph (Coherence Map) | standards and "builds towards" relationships | relationships CC BY 4.0, per its own notice |
| Student Achievement Partners progressions | progressions between grade-level ideas | CC0, per its own notice |

If any data from these is copied into the app, add the attribution text its licence requires to the
app's About screen and to this file. Today nothing is copied, so nothing needs attributing.

## How to validate the edges later (chunk 9)
1. Export our edges as pairs `prerequisite -> concept` (`CONCEPTS` flatMap `prereq`).
2. For each pair, find the matching standards in the open graph and check an ancestor path exists. Record: confirmed, missing, or contradicted.
3. Keep contradicted edges in the list below with the reason for any we decide to keep.
4. Never add an edge that creates a cycle: `tests/diagnose.test.ts` fails the build if one appears.

## Edges not yet verified
All of them. Cross-subject edges (Physics needs Maths) are the least certain:
p-motion/m-ratio, p-uam/a-lineq, p-pressure/g-area, p-waves/g-angles, p-vectors/g-trig.

## What the AI adds
AI may write extra questions and lesson wording for a module, using the learner's known and weak
module names as context. It never changes the map and never decides correctness: answers are
re-computed by code (`src/ai/arith.ts`) and drafts are checked by `parseDraft` before they are cached.
