# 14: End-to-end verification, design token audit & README

**What to build:** Cross-screen verification covering Catalog → Scoped Assistant → Product Detail → History flows, an automated/checklist audit confirming strict `DESIGN.md` token usage and zero cart/checkout/purchase/review copy anywhere in the app, and an updated `README.md` documenting environment setup, seeding, ingestion, `run_eval`, and test execution.

**Blocked by:** 10: Scoped chat, 11: Sessions, history & follow-up condensation, 13: Eval harness (`run_eval`) & threshold tuning

**Status:** ready-for-agent

- [ ] End-to-end tests verify Catalog filtering → scoped Assistant launch, Product Detail *"Ask about this product"* flow, DB price routing, empty-retrieval fallback, and session history persistence
- [ ] Codebase audit confirms zero hardcoded hex colors/radii outside `DESIGN.md` tokens, zero Tailwind CDN scripts or Stitch inline `<script>` remnants, and zero cart/checkout/purchase/review strings
- [ ] `README.md` documents `.env` configuration (`LLM_PROVIDER`), `seed_shopsense`, `ingest_docs`, `run_eval`, and running backend/frontend test suites (including skipping/running `slow` MiniLM tests)
- [ ] Full backend and frontend test suites pass cleanly after final edits
