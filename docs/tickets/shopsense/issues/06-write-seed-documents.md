# 06: Write seed documents

**What to build:** Author human-written Markdown **Product Document** files—3 documents per seeded product (covering `manual`, `spec`, `warranty`, and `faq` types across the 16–20 products in 4 categories from Ticket 02)—including realistic edge-case traps (e.g., model lookalikes, accessory compatibility caveats, warranty exclusions, and out-of-doc topics) so they can be authored in parallel and later ingested via `seed_shopsense` / `ingest_docs`.

**Blocked by:** 02: Catalog models, seed catalog & catalog screen

**Status:** ready-for-human

- [ ] Every seeded product from Ticket 02 has 3 human-written Markdown documents with clear section headings (`## ...`) and/or atomic FAQ Q&A blocks
- [ ] Documents include intentional retrieval/grounding traps (confusable sibling models, nuanced exclusions, temperature/water limits, and topics deliberately absent from docs for unanswerable eval cases)
- [ ] Documents are plain Markdown/text (`locator_type="section"` compatible, no PDFs) and match the product slugs/names defined in Ticket 02
- [ ] Documents contain no cart, checkout, or purchase language
