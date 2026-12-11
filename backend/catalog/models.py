"""Authoritative catalog models for Category, Product, and ProductDocument."""

from pathlib import Path

from django.conf import settings
from django.db import models


class Category(models.Model):
    """Top-level grouping of Product items for browsing and scoped chat."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    tile_token = models.CharField(max_length=50, default="tile-headphones")
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["id"]
        verbose_name_plural = "categories"

    def __str__(self) -> str:
        return self.name


class Product(models.Model):
    """Authoritative electronics product backed by SQLite."""

    slug = models.SlugField(max_length=120, unique=True)
    name = models.CharField(max_length=200)
    brand = models.CharField(max_length=100)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
    )
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock_count = models.PositiveIntegerField(default=0)
    summary = models.TextField(blank=True)
    images = models.JSONField(default=list, blank=True)
    specs = models.JSONField(default=dict, blank=True)
    warranty = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["id"]

    @property
    def in_stock(self) -> bool:
        """Derive stock availability directly from authoritative stock_count."""
        return self.stock_count > 0

    def __str__(self) -> str:
        return self.name


class ProductDocument(models.Model):
    """Metadata pointer to a Product Document stored on disk."""

    DOC_TYPE_MANUAL = "manual"
    DOC_TYPE_SPEC = "spec"
    DOC_TYPE_WARRANTY = "warranty"
    DOC_TYPE_FAQ = "faq"

    DOC_TYPE_CHOICES = [
        (DOC_TYPE_MANUAL, "Manual"),
        (DOC_TYPE_SPEC, "Spec Sheet"),
        (DOC_TYPE_WARRANTY, "Warranty"),
        (DOC_TYPE_FAQ, "FAQ"),
    ]

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="documents",
    )
    title = models.CharField(max_length=255)
    doc_type = models.CharField(max_length=20, choices=DOC_TYPE_CHOICES)
    file_path = models.CharField(max_length=500)
    revision = models.CharField(max_length=50, default="1.0")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.UniqueConstraint(
                fields=["product", "file_path"],
                name="unique_product_document_path",
            )
        ]

    def resolve_disk_path(self) -> Path:
        """Resolve relative file_path safely inside backend/data/documents/."""
        docs_root = (Path(settings.BASE_DIR) / "data" / "documents").resolve()
        candidate = (Path(settings.BASE_DIR) / self.file_path).resolve()
        if not candidate.is_relative_to(docs_root):
            raise ValueError(f"Document path outside allowed root: {self.file_path}")
        return candidate

    def __str__(self) -> str:
        return f"{self.product.name} — {self.title}"
