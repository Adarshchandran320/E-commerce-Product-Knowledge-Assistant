"""URL routes for catalog API endpoints."""

from django.urls import path

from .views import category_list, product_detail, product_document_raw, product_list

urlpatterns = [
    path("categories/", category_list, name="category-list"),
    path("products/", product_list, name="product-list"),
    path("products/<slug:slug>/", product_detail, name="product-detail"),
    path(
        "products/<slug:slug>/documents/<int:doc_id>/raw/",
        product_document_raw,
        name="product-document-raw",
    ),
]
