"""Django Admin registration for ShopSense catalog models."""

from django.contrib import admin

from .models import Category, Product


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
