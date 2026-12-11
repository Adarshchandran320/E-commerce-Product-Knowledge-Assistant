import json
from pathlib import Path

import pytest
from django.contrib import admin
from django.core.management import call_command
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_seed_shopsense_loads_categories_and_products_idempotently():
    from catalog.models import Category, Product

    seed_path = Path(__file__).resolve().parent.parent / "data" / "seed" / "products.json"
    expected = json.loads(seed_path.read_text(encoding="utf-8"))

    call_command("seed_shopsense")
    call_command("seed_shopsense")

    assert Category.objects.count() == 4
    assert Product.objects.count() == len(expected["products"]) == 8
    assert set(Category.objects.values_list("name", flat=True)) == {
        "Audio",
        "Wearables",
        "Computing",
        "Gaming",
    }

    aurora = Product.objects.get(slug="aurora-x1")
    assert aurora.name == "Aurora X1 Wireless Headphones"
    assert aurora.category.slug == "audio"
    assert aurora.specs["drivers"] == "40 mm dynamic"
    assert aurora.in_stock is True

    lumen = Product.objects.get(slug="lumen-w1")
    assert lumen.stock_count == 0
    assert lumen.in_stock is False

    for product_entry in expected["products"]:
        assert product_entry["warranty"]["how_to_claim"]

    assert Category in admin.site._registry
    assert Product in admin.site._registry


@pytest.mark.django_db
def test_categories_endpoint_returns_four_categories_with_counts():
    call_command("seed_shopsense")
    client = APIClient()

    response = client.get("/api/categories/")

    assert response.status_code == 200
    data = response.json()
    by_slug = {category_entry["slug"]: category_entry for category_entry in data}
    assert set(by_slug.keys()) == {"audio", "wearables", "computing", "gaming"}
    assert by_slug["audio"]["product_count"] == 3
    assert by_slug["wearables"]["product_count"] == 3
    assert by_slug["computing"]["product_count"] == 1
    assert by_slug["gaming"]["product_count"] == 1


@pytest.mark.django_db
def test_products_endpoint_paginates_at_six_and_filters():
    call_command("seed_shopsense")
    client = APIClient()

    page1 = client.get("/api/products/")
    assert page1.status_code == 200
    body1 = page1.json()
    assert body1["count"] == 8
    assert body1["page"] == 1
    assert body1["page_size"] == 6
    assert body1["total_pages"] == 2
    assert len(body1["results"]) == 6

    page2 = client.get("/api/products/", {"page": 2})
    assert page2.status_code == 200
    assert len(page2.json()["results"]) == 2

    audio = client.get("/api/products/", {"category": "audio"}).json()
    assert {product["slug"] for product in audio["results"]} == {
        "aurora-x1",
        "aurora-x1-pro",
        "resonate-m1",
    }

    by_search = client.get("/api/products/", {"q": "titanium"}).json()
    assert [product["slug"] for product in by_search["results"]] == ["halo-r1"]

    by_brand = client.get("/api/products/", {"brand": "Aurora"}).json()
    assert {product["slug"] for product in by_brand["results"]} == {
        "aurora-x1",
        "aurora-x1-pro",
    }

    by_price = client.get(
        "/api/products/", {"min_price": "150", "max_price": "300"}
    ).json()
    assert {product["slug"] for product in by_price["results"]} == {
        "aurora-x1",
        "aurora-x1-pro",
        "tempo-s3",
        "lumen-w1",
    }

    out_of_stock = client.get("/api/products/", {"in_stock": "false"}).json()
    assert [product["slug"] for product in out_of_stock["results"]] == ["lumen-w1"]

    in_stock_wearables = client.get(
        "/api/products/", {"category": "wearables", "in_stock": "true"}
    ).json()
    assert {product["slug"] for product in in_stock_wearables["results"]} == {
        "tempo-s3",
        "halo-r1",
    }


@pytest.mark.django_db
def test_products_endpoint_rejects_invalid_price_filter():
    call_command("seed_shopsense")
    client = APIClient()

    response = client.get("/api/products/", {"max_price": "not-a-number"})
    assert response.status_code == 400
