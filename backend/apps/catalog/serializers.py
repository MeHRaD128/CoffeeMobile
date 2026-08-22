from rest_framework import serializers
from .models import Category, Brand, Product


class CategorySerializer(serializers.ModelSerializer):

    product_count = serializers.IntegerField(source="products.count", read_only=True)

    class Meta:

        model = Category

        fields = [
            "id",
            "name",
            "description",
            "product_count",
            "created_at",
        ]


class BrandSerializer(serializers.ModelSerializer):

    product_count = serializers.IntegerField(source="products.count", read_only=True)

    class Meta:

        model = Brand

        fields = [
            "id",
            "name",
            "product_count",
            "created_at",
        ]


class ProductSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(source="category.name", read_only=True)

    brand_name = serializers.CharField(source="brand.name", read_only=True)

    class Meta:

        model = Product

        fields = [
            "id",
            "category",
            "category_name",
            "brand",
            "brand_name",
            "name",
            "model_number",
            "sku",
            "description",
            "base_price",
            "status",
            "created_at",
            "updated_at",
        ]
