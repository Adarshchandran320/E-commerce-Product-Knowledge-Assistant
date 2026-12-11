"""Django app config for core."""

from django.apps import AppConfig


class CoreConfig(AppConfig):
    """App configuration for ShopSense core endpoints."""

    default_auto_field = "django.db.models.BigAutoField"
    name = "core"
