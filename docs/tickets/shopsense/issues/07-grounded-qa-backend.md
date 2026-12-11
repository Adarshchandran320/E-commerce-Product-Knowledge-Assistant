# 07: Grounded Q&A backend

**What to build:** The store-wide `POST /api/chat/` RAG pipeline returning `{answer, citations[], products[], followups[], answered_from_docs}`: retrieve chunks above `RAG_MIN_SIMILARITY` (default `0.35`), synthesize strict JSON `{"answer", "followups"}` via `rag/llm.py generate(prompt)` with safe plain-text fallback, run **v1 Stage 1 citation validation** (every `[n]` must map to a retrieved chunk in scope and match the named product when applicable; strip invalid `[n]` markers; fall back to **Ungrounded Answer** if zero valid citations survive), and hydrate `products[]` exclusively from SQLite. *(Embedding sentence-support check and sentence cleanup/renumbering are parked for v2.)*

**Blocked by:** 02: Catalog models, seed catalog & catalog screen, 05: Section-bounded chunking & ChromaDB ingestion, 06: Write seed documents

**Status:** ready-for-human

- [ ] `POST /api/chat/` retrieves top-k chunks filtered by `RAG_MIN_SIMILARITY` (default `0.35`, configured via Django settings) and synthesizes JSON `{"answer", "followups"}` via `rag/llm.py generate(prompt)` with plain-text fallback if JSON parsing fails
- [ ] Stage 1 citation validation verifies every `[n]` marker in `answer` maps to a valid retrieved chunk index in scope (and matching the product referenced when multiple products are retrieved), stripping any invalid `[n]` marker
- [ ] If zero valid citations survive, response falls back to an **Ungrounded Answer** (`answered_from_docs: false`, `citations: []`)
- [ ] `citations[]` carries complete **Source Card** fields (`index`, `chunk_id`, `product_id`, `product_name`, `document_id`, `doc_title`, `doc_type`, `locator_type`, `locator`, `excerpt` from raw `chunk_text`)
- [ ] `products[]` is hydrated strictly from SQLite (`price`, `stock_count`, `in_stock`, `brand`, `category`), never from LLM output or Chroma metadata
- [ ] `APIClient` tests with `LLM_PROVIDER=mock` and cached MiniLM fixture verify grounded answers, `[n]` stripping for out-of-range/cross-product citations, DB product hydration, and JSON fallback
- [ ] Before closing, run the retrieval and chat flow against the real seed documents from Ticket 06 (ingested via Ticket 05), not only test fixtures
