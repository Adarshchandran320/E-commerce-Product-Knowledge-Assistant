# 09: DB price/stock routing, hybrid queries & empty-retrieval fallback

**What to build:** Add the simple rule-based DB intent router (`price of X`, `in stock`, `under $N`, `brand`; anything unclassified routes to RAG) plus `RAG_MIN_SIMILARITY` (default `0.35`) empty-retrieval fallback. Pure DB questions short-circuit to formatted SQLite facts (`answered_from_docs: false`, `citations: []`, `products[]`), hybrid questions narrow candidate products in SQLite before Chroma retrieval, and empty/sub-threshold doc queries skip the LLM to return a transparent **Ungrounded Answer** with recovery `followups[]`.

**Blocked by:** 07: Grounded Q&A backend

**Status:** ready-for-agent

- [ ] Simple rule-based DB intent parser detects `price of X`, `in stock`, `under $N`, and `brand` queries; any unclassified query falls through to RAG
- [ ] Pure DB queries answer deterministically from SQLite without calling `rag/llm.py generate()`, returning `answered_from_docs: false`, `citations: []`, and DB-hydrated `products[]`
- [ ] Hybrid queries filter candidate `product_id` values in SQLite first (returning a deterministic no-match message if zero products match) and constrain Chroma retrieval to those candidates
- [ ] Doc queries with zero chunks meeting `RAG_MIN_SIMILARITY` (default `0.35`) short-circuit before `generate()` and return an **Ungrounded Answer** (`answered_from_docs: false`, `citations: []`, `products: []`) plus recovery `followups[]`
- [ ] Assistant UI renders DB answers cleanly and displays a clear non-alarmist empty-doc notice for **Ungrounded Answer** responses
- [ ] Tests cover pure DB routing, unclassified-to-RAG routing, hybrid SQLite+Chroma narrowing, and `RAG_MIN_SIMILARITY` empty-retrieval fallback without calling a real LLM
