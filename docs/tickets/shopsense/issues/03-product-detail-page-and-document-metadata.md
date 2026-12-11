# 03: Product detail page & document metadata

**What to build:** **Product Document** model and Django Admin support (`manual`, `spec`, `warranty`, `faq`), the `/api/products/<slug>/` detail endpoint, and the Product Detail React screen featuring image gallery, authoritative DB price/brand/stock, `Specs | Documents | Warranty` tabs, and a sticky *"Ask about this product"* panel shell ready for scoped chat wiring.

**Blocked by:** 02: Catalog models, seed catalog & catalog screen

**Status:** ready-for-agent

- [ ] `ProductDocument` model (`product`, `title`, `doc_type`, `raw_text`, `revision`) is migrated and registered in Django Admin
- [ ] `GET /api/products/<slug>/` returns authoritative DB product metadata, `specs`, `images`, and attached `ProductDocument` summaries/content
- [ ] Product Detail screen renders gallery thumbnails, DB price/brand/stock status, and accessible `Specs | Documents | Warranty` tabs matching `DESIGN.md` tokens (no star ratings or account icons)
- [ ] Sticky *"Ask about this product"* panel renders cleanly alongside the detail view with placeholder/disabled submit state until Ticket 10 wires scoped chat
- [ ] Backend detail API tests and Vitest Product Detail tab/gallery tests pass
