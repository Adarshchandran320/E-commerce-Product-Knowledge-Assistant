"""Management command to verify local embeddings and configured LLM provider."""

from django.core.management.base import BaseCommand

from rag import embeddings
from rag.llm import generate, get_provider


class Command(BaseCommand):
    """Embed one sample sentence, report dimension/max_seq_length, and call generate()."""

    help = "Verify ShopSense embeddings and configured LLM provider"

    def handle(self, *args, **options):
        vectors = embeddings.embed(["ShopSense verified product knowledge check."])
        dimension = len(vectors[0]) if vectors else 0
        max_seq_length = embeddings.MAX_SEQ_LENGTH
        provider = get_provider()
        reply = generate("Say hi")

        self.stdout.write(f"Embedding dimension: {dimension}")
        self.stdout.write(f"MAX_SEQ_LENGTH: {max_seq_length}")
        self.stdout.write(f"LLM_PROVIDER={provider}: {reply}")
