from pathlib import Path

import pytest
from django.contrib import admin
from django.core.management import call_command
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_seed_shopsense_loads_24_product_documents_from_disk_idempotently():
    from catalog.models import Product, ProductDocument

    call_command("seed_shopsense")
    call_command("seed_shopsense")

    assert ProductDocument.objects.count() == 24
    assert ProductDocument in admin.site._registry

    aurora = Product.objects.get(slug="aurora-x1")
    docs = {doc.doc_type: doc for doc in aurora.documents.all()}
    assert set(docs.keys()) == {"manual", "warranty", "faq"}
    assert docs["manual"].title == "Aurora X1 Wireless Headphones — User Manual"
    assert docs["manual"].file_path == "data/documents/aurora-x1/manual.md"
    assert docs["warranty"].file_path == "data/documents/aurora-x1/warranty.md"
    assert docs["faq"].file_path == "data/documents/aurora-x1/faq.md"

    # Confirm no raw document text field was stored on ProductDocument
    field_names = {f.name for f in ProductDocument._meta.get_fields()}
    assert "raw_text" not in field_names
    assert "file_path" in field_names


@pytest.mark.django_db
def test_product_detail_endpoint_returns_specs_warranty_and_documents():
    call_command("seed_shopsense")
    client = APIClient()

    response = client.get("/api/products/aurora-x1/")

    assert response.status_code == 200
    payload = response.json()
    assert payload["slug"] == "aurora-x1"
    assert payload["name"] == "Aurora X1 Wireless Headphones"
    assert payload["price"] == "199.00"
    assert payload["in_stock"] is True
    assert payload["images"] == []
    assert payload["specs"]["drivers"] == "40 mm dynamic"
    assert "2-year limited warranty" in payload["warranty"]["duration"]
    assert payload["warranty"]["coverage"]
    assert payload["warranty"]["exclusions"]
    assert payload["warranty"]["how_to_claim"]

    assert len(payload["documents"]) == 3
    manual_meta = next(d for d in payload["documents"] if d["doc_type"] == "manual")
    assert manual_meta["title"] == "Aurora X1 Wireless Headphones — User Manual"
    assert manual_meta["raw_url"].endswith(f"/api/products/aurora-x1/documents/{manual_meta['id']}/raw/")


@pytest.mark.django_db
def test_product_document_raw_endpoint_returns_exact_markdown_from_disk():
    call_command("seed_shopsense")
    client = APIClient()

    detail = client.get("/api/products/forge-g5/").json()
    manual_meta = next(d for d in detail["documents"] if d["doc_type"] == "manual")

    raw_response = client.get(manual_meta["raw_url"])
    assert raw_response.status_code == 200
    assert "text/markdown" in raw_response["Content-Type"]

    expected_path = (
        Path(__file__).resolve().parent.parent / "data" / "documents" / "forge-g5" / "manual.md"
    )
    assert raw_response.content.decode("utf-8") == expected_path.read_text(encoding="utf-8")


@pytest.mark.django_db
def test_product_detail_returns_404_for_unknown_slug():
    call_command("seed_shopsense")
    client = APIClient()

    assert client.get("/api/products/nonexistent-device/").status_code == 404


@pytest.mark.django_db
def test_product_document_raw_returns_404_when_file_missing_or_outside_root():
    from catalog.models import Product, ProductDocument

    call_command("seed_shopsense")
    product = Product.objects.get(slug="aurora-x1")
    missing_doc = ProductDocument.objects.create(
        product=product,
        title="Missing Doc",
        doc_type="spec",
        file_path="data/documents/aurora-x1/does-not-exist.md",
    )
    outside_doc = ProductDocument.objects.create(
        product=product,
        title="Outside Doc",
        doc_type="spec",
        file_path="../../.env",
    )

    client = APIClient()
    assert client.get(f"/api/products/aurora-x1/documents/{missing_doc.id}/raw/").status_code == 404
    assert client.get(f"/api/products/aurora-x1/documents/{outside_doc.id}/raw/").status_code == 404
