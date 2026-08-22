from django.shortcuts import render
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Category, Brand, Product
from .serializers import CategorySerializer, BrandSerializer, ProductSerializer
from apps.accounts.permissions import IsManagerOrAdmin
from apps.accounts.permissions import IsCatalogManager

# Create your views here.


class CategoryViewSet(viewsets.ModelViewSet):

    queryset = Category.objects.all().order_by("-id")

    serializer_class = CategorySerializer

    permission_classes = [
        IsAuthenticated,
        IsCatalogManager,
    ]


class BrandViewSet(viewsets.ModelViewSet):

    queryset = Brand.objects.all().order_by("-id")

    serializer_class = BrandSerializer

    permission_classes = [
        IsAuthenticated,
        IsCatalogManager,
    ]


class ProductViewSet(viewsets.ModelViewSet):

    queryset = Product.objects.select_related("category", "brand").all().order_by("-id")

    serializer_class = ProductSerializer

    permission_classes = [
        IsAuthenticated,
        IsCatalogManager,
    ]

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_fields = [
        "category",
        "brand",
        "status",
    ]

    search_fields = [
        "name",
        "model_number",
        "sku",
        "description",
    ]

    ordering_fields = [
        "name",
        "base_price",
        "created_at",
    ]
