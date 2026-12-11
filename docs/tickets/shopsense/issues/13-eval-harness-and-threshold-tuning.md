# 13: Eval harness (`run_eval`) & threshold tuning

**What to build:** Implement the `run_eval` Django management command consuming `questions.json` from Ticket 12 against seeded SQLite + ChromaDB to measure `hit@5`, citation validity rate, and unanswerable-refused rate, then sweep and tune `RAG_MIN_SIMILARITY` without requiring an external LLM API key in automated tests.

**Blocked by:** 09: DB price/stock routing, hybrid queries & empty-retrieval fallback, 10: Scoped chat, 11: Sessions, history & follow-up condensation, 12: Write eval questions (`questions.json`)

**Status:** ready-for-agent

- [ ] `run_eval` management command loads `questions.json` and runs end-to-end against seeded SQLite + ChromaDB
- [ ] `run_eval` computes and reports `hit@5`, citation validity rate, and unanswerable-refused rate (supporting `--min-similarity` override for threshold sweeps)
- [ ] `RAG_MIN_SIMILARITY` default in Django settings is tuned/confirmed from sweep results against `questions.json`, with results documented in the ticket comments
- [ ] Automated eval smoke test verifies `run_eval` executes cleanly using the cached MiniLM fixture and `LLM_PROVIDER=mock` without needing an external LLM API key
