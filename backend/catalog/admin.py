"""Django Admin registration for ShopSense catalog models."""

from django.contrib import admin

from .models import Category, Product, ProductDocument


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """Admin configuration for Category."""

    list_display = ("name", "slug", "tile_token")
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name", "slug")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    """Admin configuration for Product."""

    list_display = ("name", "slug", "brand", "category", "price", "stock_count", "in_stock")
    list_filter = ("category", "brand")
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name", "slug", "brand", "summary")

    @admin.display(boolean=True, description="In stock")
    def in_stock(self, obj: Product) -> bool:
        return obj.in_stock


@admin.register(ProductDocument)
class ProductDocumentAdmin(admin.ModelAdmin):
    """Admin configuration for ProductDocument metadata pointers."""

    list_display = ("title", "product", "doc_type", "file_path", "revision")
    list_filter = ("doc_type", "product__category")
    search_fields = ("title", "file_path", "product__name", "product__slug")
