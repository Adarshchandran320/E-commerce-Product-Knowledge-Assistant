"""Authoritative catalog models for Category and Product."""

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
