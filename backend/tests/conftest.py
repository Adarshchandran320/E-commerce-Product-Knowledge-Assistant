import os
import pytest


os.environ["LLM_PROVIDER"] = "mock"


@pytest.fixture(autouse=True)
def force_mock_llm_provider(monkeypatch, settings):
    """Ensure automated tests never call a real LLM or require an API key."""
    monkeypatch.setenv("LLM_PROVIDER", "mock")
    settings.LLM_PROVIDER = "mock"


@pytest.fixture(scope="session")
def cached_minilm_model():
    """Provide the single session-cached MiniLM model via rag.embeddings."""
    from rag.embeddings import get_model

    return get_model()
