"""Management command to seed ShopSense categories, products, and document metadata."""

import json
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import Category, Product, ProductDocument

VALID_DOC_TYPES = {value for value, _label in ProductDocument.DOC_TYPE_CHOICES}


def _extract_h1_title(markdown_path: Path, fallback_title: str) -> str:
    """Return the first Markdown H1 heading text without the leading '#'."""
    for line in markdown_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if stripped.startswith("# "):
            return stripped[2:].strip()
    return fallback_title


class Command(BaseCommand):
    """Idempotently load categories, products, and ProductDocument metadata."""

    help = "Seed ShopSense categories, products, and ProductDocument pointers"

    def add_arguments(self, parser):
        parser.add_argument(
            "--seed-file",
            default=str(Path(settings.BASE_DIR) / "data" / "seed" / "products.json"),
            help="Path to the products.json seed file.",
        )
        parser.add_argument(
            "--docs-dir",
            default=str(Path(settings.BASE_DIR) / "data" / "documents"),
            help="Directory containing per-product markdown documents.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        base_dir = Path(settings.BASE_DIR).resolve()
        seed_path = Path(options["seed_file"])
        docs_dir = Path(options["docs_dir"]).resolve()
        payload = json.loads(seed_path.read_text(encoding="utf-8"))

        categories_by_slug: dict[str, Category] = {}
        for cat_data in payload["categories"]:
            category, _ = Category.objects.update_or_create(
                slug=cat_data["slug"],
                defaults={
                    "name": cat_data["name"],
                    "tile_token": cat_data["tile_token"],
                    "description": cat_data.get("description", ""),
                },
            )
            categories_by_slug[category.slug] = category

        products_by_slug: dict[str, Product] = {}
        for prod_data in payload["products"]:
            category = categories_by_slug[prod_data["category"]]
            stock_count = int(prod_data.get("stock_count", 0))
            if not prod_data.get("in_stock", True):
                stock_count = 0
            elif stock_count <= 0:
                stock_count = 1

            product, _ = Product.objects.update_or_create(
                slug=prod_data["slug"],
                defaults={
                    "name": prod_data["name"],
                    "brand": prod_data["brand"],
                    "category": category,
                    "price": Decimal(str(prod_data["price"])),
                    "stock_count": stock_count,
                    "summary": prod_data.get("summary", ""),
                    "images": prod_data.get("images", []),
                    "specs": prod_data.get("specs", {}),
                    "warranty": prod_data.get("warranty", {}),
                },
            )
            products_by_slug[product.slug] = product

        doc_count = 0
        if docs_dir.is_dir():
            for product_dir in sorted(p for p in docs_dir.iterdir() if p.is_dir()):
                product = products_by_slug.get(product_dir.name)
                if not product:
                    continue
                for md_file in sorted(product_dir.glob("*.md")):
                    doc_type = md_file.stem.lower()
                    if doc_type not in VALID_DOC_TYPES:
                        continue
                    resolved_md = md_file.resolve()
                    try:
                        rel_path = resolved_md.relative_to(base_dir).as_posix()
                    except ValueError:
                        rel_path = resolved_md.as_posix()
                    title = _extract_h1_title(
                        md_file,
                        fallback_title=f"{product.name} — {doc_type.title()}",
                    )
                    ProductDocument.objects.update_or_create(
                        product=product,
                        file_path=rel_path,
                        defaults={
                            "title": title,
                            "doc_type": doc_type,
                        },
                    )
                    doc_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(categories_by_slug)} categories, "
                f"{len(products_by_slug)} products, and {doc_count} documents."
            )
        )
