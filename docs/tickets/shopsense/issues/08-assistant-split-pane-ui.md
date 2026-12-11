# 08: Assistant split pane UI

**What to build:** Rebuild the Assistant split-pane React screen (`55%` chat left, `45%` Product Panel right) from the Stitch visual reference using `DESIGN.md` tokens only: user & assistant chat bubbles, clickable inline `[1]` **Citation** badges scrolling/highlighting matching **Source Card** items (`doc_type` pill, title, raw excerpt, **Locator**), DB-hydrated Matched Products cards, clickable `followups[]` chips, and the right-hand Product Panel (`Details | Specs | Docs | Sources` tabs) where clicking **View** updates only the inspector.

**Blocked by:** 07: Grounded Q&A backend

**Status:** ready-for-agent

- [ ] Split-pane layout matches `DESIGN.md` (`55%` chat / `45%` inspector, `12px` card radii, `Inter` + `JetBrains Mono`, no Tailwind CDN, no inline JS, no star ratings/account icon/cart copy)
- [ ] Inline `[n]` **Citation** pills link/scroll to the matching **Source Card** rendered from `citations[]`
- [ ] Matched Products cards show DB `price`, `brand`, and stock status, and clicking **View** updates only the right-hand Product Panel (`Details | Specs | Docs | Sources`)
- [ ] Clicking a `followups[]` chip submits that follow-up question cleanly
- [ ] Vitest + React Testing Library tests verify citation linking, Source Card rendering, inspector-only **View** updates, and follow-up chip submission using mocked `fetch`
