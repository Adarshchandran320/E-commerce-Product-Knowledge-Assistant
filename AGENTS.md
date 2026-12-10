# ShopSense project rules
- Stack: Django + DRF (backend/), React + Vite + Tailwind (frontend/), ChromaDB, SQLite.
- Before any UI work, read DESIGN.md at the repo root. Use its tokens only; no hardcoded colors, sizes, or radii.
- docs/design/stitch/*.html is a visual reference only. Rebuild as React components. Never copy the Tailwind CDN script or inline JS.
- Price, stock, brand, category ALWAYS come from the database, never from the LLM or Chroma.
- Every citation must point to a chunk that supports that sentence and belongs to the same product (or the scoped category).
- No cart, checkout, or purchase language anywhere.
- LLM calls only through rag/llm.py generate(prompt) -> str. Embeddings only through rag/embeddings.py embed(texts).
- Secrets in .env only. Never commit .env, chroma_db/, media/.
- Engineering skills live in .agents/skills/. When a task matches a skill (grilling, spec, tickets, implement, tdd, code-review), use it instead of improvising.
- Keep existing code comments. One ticket per branch, small commits.

## Agent skills

### Issue tracker

Local markdown files under `docs/tickets/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context (`GLOSSARY.md` at repo root, ADRs in `docs/adr/`). See `docs/agents/domain.md`.
