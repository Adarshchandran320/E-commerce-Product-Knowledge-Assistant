"""Django app config for catalog."""

from django.apps import AppConfig


class CatalogConfig(AppConfig):
    """App configuration for ShopSense product catalog."""

    default_auto_field = "django.db.models.BigAutoField"
    name = "catalog"
