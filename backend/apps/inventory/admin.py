from django.contrib import admin
from .models import Warehouse, Stock, StockMovement

# Register your models here.

@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "warehouse_type",
        "shop",
        "created_at",
    )
    list_filter = (
        "warehouse_type",
    )
    search_fields = (
        "name",
    )


@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "warehouse",
        "product",
        "quantity",
        "updated_at",
    )
    list_filter = (
        "warehouse",
    )
    search_fields = (
        "product__name",
        "warehouse__name",
    )


@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "warehouse",
        "product",
        "movement_type",
        "quantity",
        "reference",
        "created_at",
    )
    list_filter = (
        "movement_type",
        "warehouse",
    )
    search_fields = (
        "reference",
        "product__name",
    )
