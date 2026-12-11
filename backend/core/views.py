"""Core API views for ShopSense."""

from django.db import connection
from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(["GET"])
def health(request):
    """Verify API readiness and SQLite connectivity."""
    connection.ensure_connection()
    return Response({"status": "ok", "database": "ok"})
