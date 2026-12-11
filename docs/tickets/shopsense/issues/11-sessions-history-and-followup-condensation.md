# 11: Sessions, history & follow-up condensation

**What to build:** Persist **Chat Session** and message history in SQLite keyed by an anonymous browser `localStorage` `client_token` (no user accounts), wire the Assistant `New Chat` and `History` tabs (`/api/sessions/`), and implement multi-turn follow-up condensation (skip turn 1; on turns 2+ condense with the last 3 turns + active scope via `rag/llm.py generate(prompt)`, route and retrieve with the condensed query, and fall back safely to the raw query if condensation fails).

**Blocked by:** 10: Scoped chat

**Status:** ready-for-agent

- [ ] `ChatSession` and `ChatMessage` models persist scope, turns, `condensed_query`, `citations`, `products`, `followups`, and `answered_from_docs` in SQLite keyed by `X-Client-Token`
- [ ] `GET /api/sessions/`, `POST /api/sessions/`, `GET /api/sessions/<uuid>/`, and `PATCH /api/sessions/<uuid>/` manage anonymous session history and scope updates
- [ ] Assistant `New Chat` and `History` tabs let shoppers start fresh sessions, reload prior sessions across page refreshes, and preserve each session's active scope
- [ ] Turn 1 skips condensation; turns 2+ condense using the last 3 turns (up to 6 messages) + active scope via `generate()`, apply the condensed query to both DB intent routing and Chroma retrieval, and fall back to the raw query on empty/multi-line/error outputs
- [ ] Backend multi-turn condensation tests (`LLM_PROVIDER=mock`) and Vitest session history tests pass
