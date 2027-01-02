# Mathhub development guidance

Read [docs/curriculum-batch-workflow.md](docs/curriculum-batch-workflow.md) before extending curriculum lessons. It records Magnus's agreed chapter-by-chapter approach and the status definitions.

- Start from the manuscript and objectives in `data/curriculum.json`. The 287 activity plans in `docs/curriculum-drafts/` are unreviewed drafts, not finished lessons.
- Group related mathematical skills and reuse checked answer logic and trusted visuals. Practice should require calculations or mathematical action where the objective calls for it; flag banks dominated by multiple choice.
- Use `node scripts/prepare-curriculum-batch.js --chapter <id> --summary` to inspect gaps. Generate only with explicit authoring enabled and a SQLite bank in `scratch/`. Keep provider keys server-side; never write test content to production.
- Separate manuscript, draft, implemented contract, validated 12-slot bank and browser-reviewed lesson in reports. Never describe a stored model label as proof of a live Qwen call or a code check as full educational approval.
- Test wrong-answer replacement, saved progress, independent work, mathematical content and desktop/mobile visuals before calling a lesson complete.

- The student path has four phases: introduction/video, eight practice tasks, two understanding tasks and two independent tasks. Do not reintroduce a shown worked-example phase. Give a worked solution as feedback after a student answers.
