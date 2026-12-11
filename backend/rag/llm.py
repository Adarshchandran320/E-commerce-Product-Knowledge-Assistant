"""Swappable LLM generation adapter configured via LLM_PROVIDER in .env."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")


class LLMConfigurationError(ValueError):
    """Raised when LLM_PROVIDER is unsupported or missing required credentials."""


@dataclass(frozen=True)
class _ProviderSpec:
    default_model: str
    handler: Callable[[str, str], str]


def _require_env(var_name: str, provider: str) -> str:
    value = os.getenv(var_name, "").strip()
    if not value:
        raise LLMConfigurationError(
            f"{var_name} is required when LLM_PROVIDER={provider!r}."
        )
    return value


def _generate_mock(prompt: str, model: str) -> str:
    normalized = prompt.strip()
    if "say hi" in normalized.lower():
        return f"[mock:{model}] Hi! ShopSense mock LLM is ready."
    return f"[mock:{model}] {normalized[:120]}"


def _generate_gemini(prompt: str, model: str) -> str:
    api_key = _require_env("GEMINI_API_KEY", "gemini")
    from google import genai

    client = genai.Client(api_key=api_key)
    interaction = client.interactions.create(model=model, input=prompt)
    return interaction.output_text or ""


def _generate_openai(prompt: str, model: str) -> str:
    api_key = _require_env("OPENAI_API_KEY", "openai")
    from openai import OpenAI

    base_url = os.getenv("OPENAI_BASE_URL", "").strip() or None
    client = OpenAI(api_key=api_key, base_url=base_url)
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
    )
    return response.choices[0].message.content or ""


def _generate_ollama(prompt: str, model: str) -> str:
    api_key = _require_env("OLLAMA_API_KEY", "ollama")
    import requests

    base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").strip().rstrip("/")
    response = requests.post(
        f"{base_url}/api/generate",
        headers={"Authorization": f"Bearer {api_key}"},
        json={"model": model, "prompt": prompt, "stream": False},
        timeout=60,
    )
    response.raise_for_status()
    return response.json().get("response", "")


_PROVIDERS: dict[str, _ProviderSpec] = {
    "mock": _ProviderSpec("mock-deterministic", _generate_mock),
    "gemini": _ProviderSpec("gemini-4-hydrogen", _generate_gemini),
    "openai": _ProviderSpec("gpt-4o-mini", _generate_openai),
    "ollama": _ProviderSpec("llama3.2", _generate_ollama),
}


def get_provider() -> str:
    """Return the normalized active LLM_PROVIDER name."""
    return (os.getenv("LLM_PROVIDER") or "mock").strip().lower()


def generate(prompt: str) -> str:
    """Generate text from the configured LLM_PROVIDER and LLM_MODEL."""
    provider = get_provider()
    spec = _PROVIDERS.get(provider)
    if spec is None:
        supported = ", ".join(sorted(_PROVIDERS))
        raise LLMConfigurationError(
            f"Unsupported LLM_PROVIDER: {provider!r}. Expected one of: {supported}."
        )
    model = (os.getenv("LLM_MODEL") or spec.default_model).strip()
    return spec.handler(prompt, model)
