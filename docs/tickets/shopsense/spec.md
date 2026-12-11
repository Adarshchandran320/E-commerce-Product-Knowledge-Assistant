# ShopSense Product Specification

**Status:** ready-for-agent

## Problem Statement

Electronics shoppers researching technical products struggle to get trustworthy, product-specific answers from standard e-commerce catalog pages. Generic search only matches keywords, marketing blurbs omit operational limits (battery life, temperature ratings, compatibility, warranty exclusions), and generic chatbots either hallucinate specifications, quote stale prices, or fail to show where an answer came from. Shoppers need a fast way to browse and filter an electronics catalog while asking targeted questions—across the whole store, a single **Category**, or a single **Product**—and receiving concise answers backed by verifiable **Citation** links and **Source Card** excerpts from official documentation, paired with authoritative catalog prices and stock status.

## Solution

ShopSense pairs a clean, minimal electronics catalog with a source-grounded AI knowledge assistant across three connected screens:

1. **Catalog**: Browse and search **Product** items, filter by **Category** tiles (4 seeded categories, ~16–20 products), brand, and price, and jump straight into a **Product** detail view or launch a **Scoped Chat** in the Assistant.
2. **Assistant (Split Pane)**: A 55% chat pane paired with a 45% **Product** inspector panel (`Details`, `Specs`, `Docs`, `Sources` tabs). Answers combine authoritative DB facts (price, stock, brand, category) with **Grounded Answer** responses synthesized from retrieved **Chunk** passages, featuring clickable inline **Citation** badges (`[1]`, `[2]`), matching **Source Card** panels, DB-hydrated **Product** cards, and clickable follow-up chips. Users can switch scope explicitly via a scope chip, start a new **Chat Session**, or reopen prior sessions from `History`.
3. **Product Detail**: Full **Product** gallery, authoritative price/brand/stock metadata, `Specs | Documents | Warranty` tabs, and a sticky **Scoped Chat** widget (*"Ask about this product"*) locked to that **Product**.

When a question asks about price, stock, brand, or category constraints, the assistant routes directly to SQLite. When a **Product Document** query yields no sufficiently relevant **Chunk** evidence inside the active scope, the assistant skips LLM generation and returns a transparent **Ungrounded Answer** with recovery suggestions.

## User Stories

1. As a shopper, I want to browse all electronics **Product** items in a clean catalog grid, so that I can discover available devices quickly.
2. As a shopper, I want to filter the catalog by **Category** using the 4 category tiles, so that I can focus on the type of hardware I care about.
3. As a shopper, I want to search the catalog by keyword and filter by brand or price, so that I can narrow down matching **Product** options.
4. As a shopper, I want to see authoritative price, brand, category, and stock availability on every **Product** card, so that I never rely on guessed commercial data.
5. As a shopper, I want to launch the Assistant pre-scoped to the **Category** I am browsing in the Catalog, so that my questions only consider relevant products.
6. As a shopper, I want to open a **Product** detail page with its image gallery, specifications table, downloadable/viewable **Product Document** list, and warranty summary, so that I can inspect all official facts in one place.
7. As a shopper, I want to ask questions directly inside a sticky *"Ask about this product"* panel on the **Product** detail page, so that I get answers strictly about that **Product** without leaving the page.
8. As a shopper, I want to open the full split-pane Assistant workspace from anywhere in the app, so that I can ask store-wide, category-scoped, or product-scoped questions with rich source inspection.
9. As a shopper, I want to ask natural-language product questions (e.g., battery life, water resistance, compatibility, warranty coverage), so that I receive concise **Grounded Answer** responses synthesized from official manuals, spec sheets, warranties, and FAQs.
10. As a shopper, I want inline numbered **Citation** links (`[1]`, `[2]`) inside every **Grounded Answer** sentence, so that I can see which source backs each claim.
11. As a shopper, I want a **Source Card** below the answer for every **Citation** showing the cited **Chunk** excerpt, **Product Document** title, document type pill (`Manual`, `Spec`, `Warranty`, `FAQ`), and **Locator**, so that I can verify the exact wording.
12. As a shopper, I want invalid or out-of-scope citations stripped automatically before a response reaches me, so that every visible **Citation** actually supports its sentence and belongs to the allowed scope.
13. As a shopper, I want matched **Product** cards displayed under relevant answers with DB-sourced prices and a **View** button, so that I can inspect a product in the right-hand panel.
14. As a shopper, I want clicking **View** on a matched **Product** card to update only the right-hand inspector panel (`Details`, `Specs`, `Docs`, `Sources`) without silently narrowing my chat scope, so that I can inspect one candidate while continuing a broader comparison.
15. As a shopper, I want an explicit scope chip in the Assistant (with an option to narrow to a **Category**/**Product** or clear back to store-wide), so that I always control which products retrieval searches.
16. As a shopper, I want price, stock, and brand questions (e.g., *"How much is Oura Ring 4?"* or *"Which headphones under $350 are in stock?"*) answered directly from the catalog database, so that pricing and availability are always 100% exact.
17. As a shopper, I want hybrid questions (combining price/stock constraints with documentation criteria, like *"titanium rings under $400 with 7-day battery"*) to filter candidates in the database first and then retrieve **Product Document** chunks for those candidates, so that both commercial constraints and doc claims are accurate.
18. As a shopper, I want multi-turn follow-up questions (e.g., *"Is it safe in a sauna?"* or *"How much does it cost?"*) condensed with recent conversation context before routing and retrieval, so that pronouns and follow-up references resolve accurately.
19. As a shopper, I want an explicit **Ungrounded Answer** when documentation retrieval finds no relevant **Chunk** above the similarity threshold inside the active scope, so that the assistant never invents unverified specifications.
20. As a shopper, I want clickable follow-up chips beneath assistant answers (including recovery suggestions on an **Ungrounded Answer**), so that I can explore next questions in one click.
21. As a shopper, I want my **Chat Session** history persisted across page reloads without creating an account, so that I can revisit previous research under the Assistant `History` tab or start a `New Chat`.
22. As a maintainer, I want an idempotent ingestion command that parses Markdown/plain-text **Product Document** files into section-bounded chunks and indexes them in ChromaDB, so that re-running ingestion never creates duplicate chunks or stale content.
23. As a maintainer, I want to manage **Category**, **Product**, and **Product Document** records via Django Admin, so that the catalog and knowledge base can be updated without a custom admin UI.

## Implementation Decisions

- **Domain Model & Persistence (SQLite + Django ORM)**:
  - `Category`: `name`, `slug`, `tile_token` (mapped to the six `DESIGN.md` category tile tokens), `description`.
  - `Product`: `name`, `slug`, `brand`, `category` (FK), `price` (Decimal), `stock_count` (integer, exposing `in_stock` boolean), `summary`, `images` (list of local static/media asset paths), `specs` (ordered key-value pairs), timestamps. No rating, review, cart, or checkout fields.
  - `ProductDocument`: `product` (FK), `title`, `doc_type` (`manual` | `spec` | `warranty` | `faq`), `raw_text` (or file path to Markdown/plain-text source), `revision`, timestamps.
  - `ChatSession`: UUID primary key, `client_token` (anonymous browser UUID from `localStorage`), `title`, `scope_type` (`all` | `category` | `product`), `scope_id` (nullable FK/UUID/ID matching `scope_type`), timestamps.
  - `ChatMessage`: `session` (FK), `role` (`user` | `assistant`), `content`, `condensed_query` (optional, recorded on turns 2+), `citations_json`, `products_json`, `followups_json`, `answered_from_docs` (boolean), `created_at`.
- **Chunking & Ingestion Pipeline (per ADR 0001)**:
  - Chunker accepts a sequence of `(text, locator)` sections with `locator_type` (`"section"` in v1 for Markdown headings and FAQ Q&A blocks; `"page"` reserved for v2 PDF support).
  - Never splits across section headings or FAQ Q&A boundaries. Targets ~200 tokens per **Chunk** with ~30 tokens of overlap *including* the prepended metadata context header (`"{product_name} — {doc_title} ({doc_type}):\n"`).
  - Ingestion asserts `model.max_seq_length` on the loaded `all-MiniLM-L6-v2` model and verifies that no embedded `header + chunk_text` exceeds `model.max_seq_length`.
  - ChromaDB stores `raw_chunk_text` as the document text (for clean **Source Card** rendering) while embedding `header + chunk_text`.
  - Chroma metadata stores `{product_id, category_id, document_id, doc_type, doc_title, chunk_index, locator_type}` plus `section_heading` (or `page_number` in v2), omitting any key whose value would be `None`.
  - Deterministic chunk IDs follow `"{document_id}:{chunk_index}"`; re-ingestion deletes all existing Chroma entries matching `document_id` before upserting.
  - ChromaDB collection is configured with `cosine` distance space.
- **Embeddings & LLM Adapter Boundaries**:
  - Embeddings run exclusively through `embed(texts)` in the embeddings adapter using local `sentence-transformers` (`all-MiniLM-L6-v2`).
  - All LLM calls run exclusively through `generate(prompt) -> str` in the LLM adapter, configured via `.env` (`LLM_PROVIDER` supporting `gemini`, `openai`-compatible, `ollama`, and `mock`).
- **Scoping & Multi-Turn Follow-Up Condensation**:
  - Turn 1 skips condensation and uses the raw user query directly.
  - Turns 2+ pass the last 3 turns (up to 6 messages, assistant replies truncated) and the active scope label to `generate(prompt)` to rewrite the latest message into a standalone search query without answering it. Empty, multi-line, or overlong outputs fall back to the raw user query.
  - Both DB routing and ChromaDB retrieval apply the condensed query and strictly enforce the session's `scope_type`/`scope_id` via Chroma `where` filters (`product_id` or `category_id`) and SQLite `QuerySet` filters. Clicking **View** on a matched **Product** updates only the right-hand inspector panel, never the session scope.
- **DB Intent Routing & Hybrid Query Handling**:
  - Simple deterministic rule/keyword + price-constraint parser inspects the condensed query for commercial intent (`price of X`, `in stock`, `under $N`, `brand`). Anything unclassified routes directly to RAG.
  - **Pure DB queries**: Query SQLite within the active scope, short-circuit without calling the LLM, and return a deterministic formatted answer with `answered_from_docs: false`, `citations: []`, DB-hydrated `products[]`, and helpful `followups[]`.
  - **Hybrid queries**: Apply SQLite commercial/scope filters first to obtain matching product IDs; if none match, return a deterministic empty-catalog reply without calling the LLM; otherwise pass the DB facts into the RAG prompt and constrain Chroma retrieval to those candidate `product_id` values.
- **Empty-Retrieval Threshold & Ungrounded Fallback**:
  - ChromaDB retrieval enforces a minimum cosine similarity threshold controlled by `RAG_MIN_SIMILARITY` (default `0.35`, tuned via the eval set).
  - If a doc/knowledge query yields zero chunks meeting `RAG_MIN_SIMILARITY`, short-circuit before calling the LLM and return a deterministic **Ungrounded Answer** (`answered_from_docs: false`, `citations: []`, `products: []`) explaining that no supporting documentation was found in the current scope, with deterministic recovery `followups[]` (e.g., suggesting valid doc topics or clearing scope).
- **Grounded Synthesis & Citation Validation (v1 Stage 1)**:
  - RAG prompt supplies retrieved chunks labeled `[1]..[k]` (with product name, doc title, doc type, locator, and chunk text) plus authoritative DB facts (`name`, `brand`, `price`, `stock`) for any referenced products, requesting strict JSON: `{"answer": "...", "followups": ["...", "..."]}`. If JSON parsing fails, treat the raw string as `answer` and supply deterministic fallback `followups[]`.
  - **v1 Validation (Stage 1 only)**: Parse `[n]` markers in `answer`; verify every `[n]` maps to a retrieved chunk index `[1..k]` belonging to the active scope (and matching the product named in that sentence if multiple products were retrieved). Strip any invalid or out-of-scope `[n]` marker; if zero valid citations remain across the answer, fall back to the **Ungrounded Answer** payload. Emit only valid cited chunks in `citations[]`.
  - *(Parked for v2)*: Embedding-based sentence-to-chunk support validation, unsupported-sentence removal, and sequential `[1..m]` renumbering.
- **API Contract**:
  - `GET /api/categories/` and `GET /api/products/` (supporting `q`, `category`, `brand`, `min_price`, `max_price`, `in_stock` query params).
  - `GET /api/products/<slug>/` returning authoritative DB fields, `specs`, `images`, and `documents` (grouped/typed for `Specs | Documents | Warranty` tabs).
  - `GET /api/sessions/` & `POST /api/sessions/` & `GET /api/sessions/<uuid>/` & `PATCH /api/sessions/<uuid>/` scoped by `X-Client-Token` header (anonymous `localStorage` UUID).
  - `POST /api/chat/` accepting `{session_id?, client_token, message, scope_type?, scope_id?}` and returning `{session_id, scope_type, scope_id, answer, citations, products, followups, answered_from_docs}`.
    ```json
    {
      "session_id": "uuid",
      "scope_type": "all | category | product",
      "scope_id": "id-or-null",
      "answer": "string with sequential [1], [2] markers",
      "citations": [
        {
          "index": 1,
          "chunk_id": "doc_id:chunk_index",
          "product_id": 1,
          "product_name": "Oura Ring 4",
          "document_id": 10,
          "doc_title": "Oura Ring 4 User Manual",
          "doc_type": "manual",
          "locator_type": "section",
          "locator": "Battery & Charging",
          "excerpt": "raw chunk_text"
        }
      ],
      "products": [
        {
          "id": 1,
          "slug": "oura-ring-4",
          "name": "Oura Ring 4",
          "brand": "Oura",
          "category": "Smart Rings",
          "price": "349.00",
          "in_stock": true,
          "stock_count": 14,
          "image": "/media/..."
        }
      ],
      "followups": ["string", "string"],
      "answered_from_docs": true
    }
    ```
- **Frontend Architecture & Design Tokens**:
  - Rebuild the three screens from the Stitch HTML references as React components using Tailwind tokens mapped strictly to `DESIGN.md` (colors, Inter + JetBrains Mono typography, `8px` spacing grid, `12px`/`8px`/`9999px` radii, `150ms` ease-out transitions).
  - Strip Stitch placeholder star ratings/review counts, account icon, and any checkout/cart/purchase copy.

## Testing Decisions

- **Testing Philosophy & Seams**: Test external behavior through the highest practical seams—HTTP API endpoints (`APIClient`), the ingestion/eval CLI commands, and React screen components—avoiding brittle assertions on private helpers or internal prompt strings. Automated tests must **never** call a real LLM or require an external API key. Tests that load MiniLM (`all-MiniLM-L6-v2`) are marked `slow` and share a single cached model fixture.
- **High-Level Test Seams**:
  1. **Backend API & RAG Pipeline Seam (`POST /api/chat/`, `GET /api/products/`)**: Exercise Django + DRF against a test SQLite database, a temporary ChromaDB directory, cached local `all-MiniLM-L6-v2` embeddings (for `slow`-marked integration tests), and `LLM_PROVIDER=mock` (controlling deterministic LLM replies to test grounded synthesis, out-of-range/out-of-scope `[n]` stripping, follow-up condensation on turn 2+, hard scope enforcement, rule-based DB price/stock routing, hybrid filtering, and `RAG_MIN_SIMILARITY` ungrounded fallback)—verifying retrieval and chat flows against both minimal fixtures and the real human-written seed documents.
  2. **Ingestion & Eval CLI Seam (`ingest_docs`, `seed_shopsense`, `run_eval`)**: Verify Markdown heading and FAQ Q&A splitting, metadata header prepending vs raw `chunk_text` storage, `None`-key omission, deterministic `{document_id}:{chunk_index}` IDs, idempotent re-ingestion, the explicit assertion that `model.max_seq_length` is checked and no embedded text exceeds it, and 25-question evaluation metrics from `questions.json` (`hit@5`, citation validity rate, unanswerable-refused rate).
  3. **Frontend Component Seam (Vitest + React Testing Library)**: Mock HTTP `fetch` with payloads matching the exact `/api/products/` and `/api/chat/` contracts to verify Catalog filtering & "Ask AI" scoped launch, Product Detail tabs & sticky product-locked chat, Assistant split-pane citation badges scrolling/highlighting Source Cards, Matched Product **View** updating only the inspector without mutating scope, and `History`/`New Chat` persistence via `localStorage` `client_token`.

## Out of Scope

- Shopping cart, checkout, payments, orders, or any transactional/purchase wording.
- User accounts, login, authentication, or personalized profiles.
- Product reviews, star ratings, or user-generated Q&A.
- PDF document extraction with page-number locators (`locator_type: "page"`, deferred to v2).
- Embedding-based sentence-to-chunk support check, unsupported-sentence removal, and sequential citation renumbering (deferred to v2).
- Custom admin/CMS UI beyond standard Django Admin.
- Streaming token-by-token SSE/WebSocket responses (v1 uses standard request/response JSON).

## Further Notes

- Stitch HTML files under `docs/design/stitch/` remain visual references only and must never have their Tailwind CDN script or inline `<script>` blocks copied into the React app.
- Seed data (`seed_shopsense`) will populate 16–20 electronics products across 4 `DESIGN.md` categories, paired with human-written Markdown seed documents (3 per product, including retrieval/grounding traps) and a human-authored 25-question evaluation file (`questions.json`) executed via `run_eval` to tune `RAG_MIN_SIMILARITY`.
