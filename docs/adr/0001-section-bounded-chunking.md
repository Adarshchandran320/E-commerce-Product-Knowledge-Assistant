# Section-bounded 200-token chunking with typed locators

We split product documents into ~200-token chunks (~30-token overlap) including a prepended context header (`"{product_name} — {doc_title} ({doc_type})"`), bounded by section headings or FAQ Q&A pairs, and accept `(text, locator)` sections in v1 using Markdown/plain text (`locator_type: "section"`), deferring PDF page extraction (`locator_type: "page"`) to v2. This keeps every embedded input safely under `all-MiniLM-L6-v2`'s 256-token truncation limit, ensures clean excerpts on Source Cards by storing raw `chunk_text` separately from the header-enriched embedding text, omits absent metadata keys because ChromaDB rejects `None`, and makes re-ingestion idempotent via `{document_id}:{chunk_index}` IDs deleted by `document_id` beforehand.

## Considered Options

- **~400-token chunks with PDF support in v1**: Rejected because `all-MiniLM-L6-v2` silently truncates inputs past 256 tokens (losing chunk tails), and PDF parsing adds brittle layout complexity before the core RAG pipeline is proven.
- **Store header + chunk text as the Chroma document**: Rejected because repeating the synthetic product/doc header inside Source Card snippets degrades readability.

## Consequences

- Ingestion must verify `model.max_seq_length` and assert that no `header + chunk_text` exceeds it.
- Adding PDF ingestion in v2 only requires a new parser producing `(text, page_number)` tuples with `locator_type: "page"`, without changing chunking or retrieval contracts.
