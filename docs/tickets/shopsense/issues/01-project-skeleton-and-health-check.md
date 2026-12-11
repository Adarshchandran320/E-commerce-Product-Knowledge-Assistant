# 01: Project skeleton, design tokens & health check

**What to build:** Bootable Django + DRF backend (`backend/`) and React + Vite + Tailwind frontend (`frontend/`) wired to `DESIGN.md` tokens, `.env` configuration, a `/api/health/` endpoint, and working test harnesses (`pytest`/Django test runner with `slow` marker + cached MiniLM fixture support, and Vitest).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Django + DRF project boots with SQLite, `.env` loading, and `GET /api/health/` returning `200 OK`
- [ ] React + Vite + Tailwind app boots and renders a smoke shell styled exclusively with `DESIGN.md` tokens (colors, Inter & JetBrains Mono typography, `8px` spacing grid, radii) without any Tailwind CDN script or hardcoded colors/radii
- [ ] Backend test runner configures the `slow` marker and never requires an external LLM API key
- [ ] Frontend Vitest + React Testing Library test runner runs and passes a smoke test
