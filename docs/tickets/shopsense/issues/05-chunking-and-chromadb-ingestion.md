# 05: Section-bounded chunking & ChromaDB ingestion

**What to build:** Per ADR `0001-section-bounded-chunking.md`, build the `(text, locator)` Markdown/plain-text and FAQ Q&A section parser (`locator_type="section"`), ~200-token / ~30-token overlap chunker with prepended metadata header, and idempotent ChromaDB ingestion command (`ingest_docs`). Assert `model.max_seq_length` on the MiniLM model and verify no embedded `header + chunk_text` ever exceeds it.

**Blocked by:** 03: Product detail page & document metadata, 04: Embeddings & swappable LLM adapter

**Status:** ready-for-human

- [ ] Section parser produces `(text, locator)` tuples from Markdown headings and keeps FAQ Q&A pairs intact without crossing section boundaries
- [ ] Chunker targets ~200 tokens with ~30-token overlap including the prepended context header (`"{product_name} — {doc_title} ({doc_type})"`)
- [ ] Ingestion explicitly asserts `model.max_seq_length` (256 for `all-MiniLM-L6-v2`) and asserts that every embedded `header + chunk_text` stays within `model.max_seq_length`
- [ ] ChromaDB collection uses `cosine` distance space, stores raw `chunk_text` as the Chroma document, embeds `header + chunk_text`, omits any metadata key that would be `None`, and sets `locator_type` (`"section"`) plus `section_heading`
- [ ] Deterministic IDs (`"{document_id}:{chunk_index}"`) and pre-upsert delete-by-`document_id` make `ingest_docs` idempotent on repeated runs
- [ ] Slow integration tests verify chunking invariants, `None`-key omission, idempotency, and cosine retrieval over fixture documents using the cached MiniLM fixture
