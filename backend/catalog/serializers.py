"""DRF serializers for Category and Product."""

from rest_framework import serializers

from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    """Serialize Category with count of products in that category."""

    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ("id", "name", "slug", "tile_token", "description", "product_count")


class ProductSerializer(serializers.ModelSerializer):
    """Serialize Product with authoritative DB fields and category metadata."""

    category = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id",
            "slug",
            "name",
            "brand",
            "category",
            "category_slug",
            "price",
            "in_stock",
            "stock_count",
            "summary",
            "image",
            "images",
            "specs",
        )

    def get_image(self, obj: Product) -> str | None:
        return obj.images[0] if obj.images else None
