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
    """Provide a single session-cached MiniLM model for slow embedding tests."""
    sentence_transformers = pytest.importorskip("sentence_transformers")
    return sentence_transformers.SentenceTransformer("all-MiniLM-L6-v2")
