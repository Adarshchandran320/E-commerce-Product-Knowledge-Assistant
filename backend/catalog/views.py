"""DRF views for catalog categories, products, details, and document raw views."""

from decimal import Decimal, InvalidOperation
import math

from django.db.models import Count, Q
from django.http import Http404, HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Category, Product, ProductDocument
from .serializers import CategorySerializer, ProductDetailSerializer, ProductSerializer

CATALOG_PAGE_SIZE = 6


def _parse_decimal(raw_value: str | None, param_name: str) -> Decimal | None:
    if raw_value is None or raw_value.strip() == "":
        return None
    try:
        return Decimal(raw_value.strip())
    except InvalidOperation as exc:
        raise ValueError(f"Invalid {param_name} parameter: {raw_value}") from exc


def _parse_bool(raw_value: str | None) -> bool | None:
    if raw_value is None or raw_value.strip() == "":
        return None
    normalized = raw_value.strip().lower()
    if normalized in ("true", "1", "yes"):
        return True
    if normalized in ("false", "0", "no"):
        return False
    raise ValueError(f"Invalid boolean parameter: {raw_value}")


def _split_csv(raw_value: str | None) -> list[str]:
    if not raw_value:
        return []
    return [part.strip() for part in raw_value.split(",") if part.strip()]


@api_view(["GET"])
def category_list(request):
    """List all catalog categories with product counts."""
    categories = Category.objects.annotate(product_count=Count("products")).order_by("id")
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)


@api_view(["GET"])
def product_list(request):
    """Filter and paginate products (page size 6) from SQLite."""
    queryset = Product.objects.select_related("category").all()

    q = (request.query_params.get("q") or "").strip()
    if q:
        queryset = queryset.filter(
            Q(name__icontains=q)
            | Q(brand__icontains=q)
            | Q(summary__icontains=q)
            | Q(slug__icontains=q)
        )

    categories = _split_csv(request.query_params.get("category"))
    if categories:
        cat_filter = Q()
        for category_key in categories:
            cat_filter |= Q(category__slug__iexact=category_key) | Q(
                category__name__iexact=category_key
            )
        queryset = queryset.filter(cat_filter)

    brands = _split_csv(request.query_params.get("brand"))
    if brands:
        brand_filter = Q()
        for brand in brands:
            brand_filter |= Q(brand__iexact=brand)
        queryset = queryset.filter(brand_filter)

    try:
        min_price = _parse_decimal(request.query_params.get("min_price"), "min_price")
        max_price = _parse_decimal(request.query_params.get("max_price"), "max_price")
        in_stock = _parse_bool(request.query_params.get("in_stock"))
    except ValueError as err:
        return Response({"detail": str(err)}, status=status.HTTP_400_BAD_REQUEST)

    if min_price is not None:
        queryset = queryset.filter(price__gte=min_price)
    if max_price is not None:
        queryset = queryset.filter(price__lte=max_price)
    if in_stock is True:
        queryset = queryset.filter(stock_count__gt=0)
    elif in_stock is False:
        queryset = queryset.filter(stock_count=0)

    try:
        page = max(1, int(request.query_params.get("page", "1")))
    except ValueError:
        return Response(
            {"detail": "Invalid page parameter."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    total_count = queryset.count()
    total_pages = max(1, math.ceil(total_count / CATALOG_PAGE_SIZE))
    page = min(page, total_pages)
    offset = (page - 1) * CATALOG_PAGE_SIZE
    page_products = queryset[offset : offset + CATALOG_PAGE_SIZE]

    all_brands = list(
        Product.objects.order_by("brand").values_list("brand", flat=True).distinct()
    )
    serializer = ProductSerializer(page_products, many=True)
    return Response(
        {
            "count": total_count,
            "page": page,
            "page_size": CATALOG_PAGE_SIZE,
            "total_pages": total_pages,
            "brands": all_brands,
            "results": serializer.data,
        }
    )


@api_view(["GET"])
def product_detail(request, slug: str):
    """Return authoritative product details, specs, warranty, and document metadata."""
    product = get_object_or_404(
        Product.objects.select_related("category").prefetch_related("documents"),
        slug=slug,
    )
    serializer = ProductDetailSerializer(product)
    return Response(serializer.data)


@api_view(["GET"])
def product_document_raw(request, slug: str, doc_id: int):
    """Return the raw markdown text for a ProductDocument directly from disk."""
    document = get_object_or_404(
        ProductDocument.objects.select_related("product"),
        id=doc_id,
        product__slug=slug,
    )
    try:
        disk_path = document.resolve_disk_path()
    except ValueError as exc:
        raise Http404("Invalid document path") from exc

    if not disk_path.is_file():
        raise Http404("Document file not found")

    raw_markdown = disk_path.read_text(encoding="utf-8")
    return HttpResponse(raw_markdown, content_type="text/markdown; charset=utf-8")
