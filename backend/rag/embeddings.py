"""Local sentence-transformers embeddings adapter (all-MiniLM-L6-v2)."""

from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from sentence_transformers import SentenceTransformer

EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"

_model: SentenceTransformer | None = None


def get_model() -> SentenceTransformer:
    """Lazily load and cache the all-MiniLM-L6-v2 embedding model once."""
    global _model
    if _model is None:
        from sentence_transformers import SentenceTransformer

        try:
            _model = SentenceTransformer(EMBEDDING_MODEL_NAME, local_files_only=True)
        except OSError:
            _model = SentenceTransformer(EMBEDDING_MODEL_NAME)
    return _model


def __getattr__(name: str):
    if name == "MAX_SEQ_LENGTH":
        return int(get_model().max_seq_length)
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")


def token_count(text: str) -> int:
    """Return the exact token count for text using the cached model tokenizer."""
    if not text:
        return 0
    tokenizer = get_model().tokenizer
    return len(tokenizer.encode(text, add_special_tokens=True))


def embed(texts: list[str]) -> list[list[float]]:
    """Embed texts into normalized float vectors using all-MiniLM-L6-v2."""
    if not texts:
        return []
    vectors = get_model().encode(texts, normalize_embeddings=True)
    return [[float(value) for value in vector] for vector in vectors]
