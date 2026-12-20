# Decision: make Incident Atlas Pro start, stay up, and answer from the right incident

1. **It could not start:** `main` had a missing import and a duplicate declaration, so the API exited on launch and 11 of 13 API test files could not load.
2. **It could be killed by its core question:** "What was the root cause?" entered an endless loop and exhausted memory.
3. **Nobody could see it:** the workflow file sat in a subfolder, where GitHub never runs it.
4. **Why not a new feature:** this is the headline portfolio project, and a reviewer who clones it would have hit an error first.
5. **Profile value:** retrieval augmented generation (RAG) debugging backed by a held out evaluation and a quality gate in continuous integration.
