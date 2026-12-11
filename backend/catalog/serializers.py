"""DRF serializers for Category, Product, and ProductDocument."""

from rest_framework import serializers

from .models import Category, Product, ProductDocument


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


class ProductDocumentSerializer(serializers.ModelSerializer):
    """Serialize ProductDocument metadata with a URL for raw markdown text."""

    raw_url = serializers.SerializerMethodField()

    class Meta:
        model = ProductDocument
        fields = ("id", "title", "doc_type", "file_path", "revision", "raw_url")

    def get_raw_url(self, obj: ProductDocument) -> str:
        return f"/api/products/{obj.product.slug}/documents/{obj.id}/raw/"


class ProductDetailSerializer(ProductSerializer):
    """Serialize full Product detail including warranty and document metadata."""

    documents = ProductDocumentSerializer(many=True, read_only=True)

    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ("warranty", "documents")
