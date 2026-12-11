# 02: Catalog models, seed catalog & catalog screen

**What to build:** Authoritative **Category** and **Product** database persistence, Django Admin registration, an idempotent `seed_shopsense` catalog seed (4 categories from `DESIGN.md`, ~16–20 electronics products with realistic prices, stock counts, brands, and specs), `/api/categories/` and `/api/products/` filtering endpoints, and the Catalog React screen rebuilt from the Stitch visual reference without cart, checkout, or review UI.

**Blocked by:** 01: Project skeleton, design tokens & health check

**Status:** ready-for-agent

- [ ] `Category` and `Product` models exist in SQLite and are manageable in Django Admin, with no cart, checkout, order, user, or review fields
- [ ] `seed_shopsense` creates 4 categories and 16–20 products idempotently with DB-backed `price`, `stock_count`, `brand`, `category`, `summary`, `images`, and `specs`
- [ ] `GET /api/categories/` and `GET /api/products/` support filtering by `q`, `category`, `brand`, `min_price`, `max_price`, and `in_stock`
- [ ] Catalog screen renders the 4 category tiles, search/filter controls, and product cards using `DESIGN.md` tokens only, displaying DB `price`, `brand`, and stock badge with zero cart/checkout/review copy
- [ ] API tests and Vitest catalog component tests pass using mocked `fetch` on the frontend and SQLite on the backend
