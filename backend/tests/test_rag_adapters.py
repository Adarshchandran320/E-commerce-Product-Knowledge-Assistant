from io import StringIO

import pytest
from django.core.management import call_command


def test_llm_mock_provider_returns_deterministic_text():
    from rag.llm import generate

    first = generate("Say hi")
    second = generate("Say hi")

    assert isinstance(first, str)
    assert len(first.strip()) > 0
    assert first == second


def test_llm_raises_clear_error_when_provider_unknown(monkeypatch):
    from rag.llm import LLMConfigurationError, generate

    monkeypatch.setenv("LLM_PROVIDER", "unknown-provider")

    with pytest.raises(LLMConfigurationError, match="Unsupported LLM_PROVIDER"):
        generate("Say hi")


@pytest.mark.parametrize(
    ("provider", "key_env"),
    [
        ("gemini", "GEMINI_API_KEY"),
        ("openai", "OPENAI_API_KEY"),
        ("ollama", "OLLAMA_API_KEY"),
    ],
)
def test_llm_real_providers_raise_clear_error_when_api_key_missing(
    monkeypatch, provider, key_env
):
    from rag.llm import LLMConfigurationError, generate

    monkeypatch.setenv("LLM_PROVIDER", provider)
    monkeypatch.delenv(key_env, raising=False)

    with pytest.raises(LLMConfigurationError, match=key_env):
        generate("Say hi")


@pytest.mark.slow
def test_embeddings_embed_max_seq_length_and_token_count(cached_minilm_model):
    from rag import embeddings

    assert embeddings.MAX_SEQ_LENGTH == cached_minilm_model.max_seq_length == 256

    vectors = embeddings.embed(["Wireless headphones with active noise cancellation."])
    assert len(vectors) == 1
    assert len(vectors[0]) == 384
    assert all(isinstance(val, float) for val in vectors[0])

    assert embeddings.embed([]) == []

    short_tokens = embeddings.token_count("hello world")
    long_tokens = embeddings.token_count(" ".join(["battery"] * 300))
    assert 2 <= short_tokens < 10
    assert long_tokens > embeddings.MAX_SEQ_LENGTH


@pytest.mark.slow
def test_check_rag_command_prints_dimension_max_seq_length_and_greeting(
    cached_minilm_model,
):
    stdout = StringIO()
    call_command("check_rag", stdout=stdout)
    output = stdout.getvalue()

    assert "384" in output
    assert "256" in output
    assert "mock" in output.lower()
