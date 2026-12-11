# 10: Scoped chat

**What to build:** End-to-end **Scoped Chat** across backend and frontend: hard enforcement of `scope_type` (`all` | `category` | `product`) and `scope_id` in both Chroma `where` filters and SQLite DB routing (never leaking out-of-scope chunks or fallback products), an explicit scope chip with clear/switch controls in the Assistant header, Catalog "Ask AI" deep-linking into category- or product-scoped Assistant, and wiring the Product Detail sticky *"Ask about this product"* panel to live product-scoped `/api/chat/` requests.

**Blocked by:** 03: Product detail page & document metadata, 08: Assistant split pane UI, 09: DB price/stock routing, hybrid queries & empty-retrieval fallback

**Status:** ready-for-agent

- [ ] `POST /api/chat/` enforces `scope_type` (`all` | `category` | `product`) and `scope_id` across both ChromaDB `where` filtering and SQLite DB queries, never falling back out of scope when retrieval returns nothing
- [ ] Assistant header displays the active scope chip (e.g., `All Products`, category name, or product name) with explicit switching/clearing, independent of clicking **View** on Matched Product cards
- [ ] Catalog screen launches Assistant pre-scoped to the active category or product when clicking "Ask AI"
- [ ] Product Detail sticky *"Ask about this product"* panel sends live `product`-scoped `/api/chat/` requests and renders grounded answers, inline `[n]` citations, **Locator** source labels, and follow-up chips
- [ ] Backend scope-isolation tests and Vitest UI tests verify category/product hard filtering and inspector-vs-scope independence
