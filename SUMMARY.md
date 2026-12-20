# Summary

**Before:** the API could not start on `main`. **After:** 441 tests pass, and answers are scored against real reports.

## Scores

Live API, default offline stack. "Before" means boot and crash fixes only, since the original could not run.

| Measure | Tuning set before | Tuning set after | Held out before | Held out after |
|---|---|---|---|---|
| Questions answered | 45% | 85% | 30% | 95% |
| Right incident cited | 35% | 75% | 30% | 95% |
| Expected facts found | 14% (12/87) | 44% (38/87) | 15% (7/46) | 65% (30/46) |
| Correct refusals | 4/4 | 4/4 | 3/8 | 6/8 |

Limits: both sets are small, and I wrote the held out questions myself from the report text. The second held out run followed one more round of changes made from the tuning set only. The first run scored 95%, 95%, 57% and 6/8.

## Bugs fixed

1. `compare.js` imported a file that does not exist, and `qa.js` declared a function twice. Either one stopped the server.
2. Endless loop on cause questions, which ended in an out of memory crash.
3. The sentence splitter dropped the start of any sentence with a decimal or version number. An example paragraph of 1,110 characters was indexed as 299.
4. Chunks could exceed their size limit (3,999 characters against a limit of 700).
5. Key fact answers failed the project's own citation check, so they were refused.
6. Questions about companies not in the corpus were answered with another company's incident.
7. Intent patterns such as `\b(caus|resolv)\b` never matched "caused" or "resolved".
8. `logger.error("message", error)` discarded the error.
9. The evaluation harness did not wait for an async result, so its recall figure was always 0.
10. The model path (Ollama) only received 320 characters of each section. Not tested with a live model.
11. `/compare` accepted malformed ids and had no size limit.

## Commands run

```bash
pnpm -r --workspace-concurrency=1 test     # 194 + 181 + 66 passed
node scripts/eval-real.mjs --gate
node scripts/eval-real.mjs --heldout --gate
```

Run against real Postgres with pgvector, real Redis, and moto for object storage. Prisma's native engine could not be downloaded here, so its WebAssembly engine was used in a scratch copy.

The workflow file is new at the root and has not run on GitHub yet.

## After you merge

Run `pnpm reindex:chunks` on any existing database, because the old index is missing text.

## Highest value next upgrade

Switch on real embeddings (the code supports them) and rerun `pnpm eval:heldout`. The default hashes words, so it cannot match synonyms.
