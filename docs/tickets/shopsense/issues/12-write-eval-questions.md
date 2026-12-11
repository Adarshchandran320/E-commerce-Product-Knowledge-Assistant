# 12: Write eval questions (`questions.json`)

**What to build:** Author the 25-question evaluation file (`questions.json`) covering store-wide grounded questions, scoped category/product questions, DB price/stock queries, seed-doc traps, and unanswerable out-of-doc questions with expected targets so the `run_eval` harness can score retrieval and refusal behavior objectively.

**Blocked by:** None (can start immediately)

**Status:** ready-for-human

- [ ] `questions.json` contains 25 labeled evaluation questions spanning store-wide RAG, category/product scoped RAG, DB price/stock queries, seed-doc traps, and unanswerable out-of-doc queries
- [ ] Each entry specifies the question, scope (`scope_type`, `scope_id` if scoped), expected answerability/routing (`doc`, `db`, or `unanswerable`), and expected product/document/locator targets for `hit@5` and citation checks
- [ ] Questions align accurately with the seeded products (Ticket 02) and real seed documents (Ticket 06)
