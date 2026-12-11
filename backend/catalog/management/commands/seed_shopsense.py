"""Management command to seed ShopSense categories and products from JSON."""

import json
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import Category, Product


class Command(BaseCommand):
    """Idempotently load categories and products from backend/data/seed/products.json."""

    help = "Seed ShopSense categories and products from backend/data/seed/products.json"

    def add_arguments(self, parser):
        parser.add_argument(
            "--seed-file",
            default=str(Path(settings.BASE_DIR) / "data" / "seed" / "products.json"),
            help="Path to the products.json seed file.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        seed_path = Path(options["seed_file"])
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

        for prod_data in payload["products"]:
            category = categories_by_slug[prod_data["category"]]
            stock_count = int(prod_data.get("stock_count", 0))
            if not prod_data.get("in_stock", True):
                stock_count = 0
            elif stock_count <= 0:
                stock_count = 1

            Product.objects.update_or_create(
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
                },
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(categories_by_slug)} categories and "
                f"{len(payload['products'])} products."
            )
        )
