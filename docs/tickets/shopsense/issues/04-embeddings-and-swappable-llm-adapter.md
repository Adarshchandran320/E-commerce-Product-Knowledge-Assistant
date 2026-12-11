# 04: Embeddings & swappable LLM adapter

**What to build:** The two mandatory RAG boundary adapters—`rag/embeddings.py` (`embed(texts)` backed by local `all-MiniLM-L6-v2` exposing `model.max_seq_length`) and `rag/llm.py` (`generate(prompt) -> str` switching via `.env` `LLM_PROVIDER` across `gemini`, `openai`-compatible, `ollama`, and `mock`)—plus a cached `slow` test fixture so MiniLM loads at most once per test run and tests never call a real LLM or need an API key.

**Blocked by:** 01: Project skeleton, design tokens & health check

**Status:** ready-for-agent

- [ ] `rag/embeddings.py` exposes `embed(texts)` and `model.max_seq_length` using local `sentence-transformers` (`all-MiniLM-L6-v2`) with lazy singleton loading
- [ ] `rag/llm.py` exposes `generate(prompt) -> str` reading `LLM_PROVIDER` and keys from `.env`, supporting `gemini`, `openai`, `ollama`, and deterministic `mock`
- [ ] A shared cached MiniLM pytest fixture marks MiniLM-loading tests as `slow`
- [ ] Adapter tests verify `mock` provider determinism, invalid-provider error handling, and embedding vector dimensions without any external network call or API key
