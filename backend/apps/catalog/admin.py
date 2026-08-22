from django.contrib import admin
from .models import Category, Brand, Product

# Register your models here.

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):

    list_display = [
        "name",
        "created_at",
    ]

    search_fields = [
        "name",
    ]



@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):

    list_display = [
        "name",
        "created_at",
    ]

    search_fields = [
        "name",
    ]



@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):

    list_display = [
        "name",
        "brand",
        "category",
        "base_price",
        "status",
        "created_at",
    ]

    search_fields = [
        "name",
        "model_number",
    ]

    list_filter = [
        "status",
        "brand",
        "category",
    ]
