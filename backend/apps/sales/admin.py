from django.contrib import admin

from .models import (
    InstallmentSale,
    InstallmentSaleItem,
    SaleRequest,
    SaleItem,
)


@admin.register(InstallmentSale)
class InstallmentSaleAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "customer",
        "products_display",
        "plan",
        "total_amount",
        "months",
        "monthly_payment",
        "status",
        "identity_verified",
        "created_at",
    )

    list_filter = (
        "status",
        "identity_verified",
        "plan",
        "created_at",
    )

    search_fields = (
        "customer__full_name",
        "customer__national_id",
        "customer__mobile_number",
        "items__device_name",
        "items__device_type",
        "items__product__name",
        "items__product__sku",
    )

    readonly_fields = (
        "principal_amount",
        "total_interest",
        "total_payout",
        "monthly_payment",
        "created_at",
        "updated_at",
    )

    def products_display(self, obj):
        items = obj.items.all()

        if not items:
            return "-"

        return "، ".join(f"{item.device_name} × {item.device_count}" for item in items)

    products_display.short_description = "محصولات فروش"  # type: ignore


@admin.register(InstallmentSaleItem)
class InstallmentSaleItemAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "sale",
        "device_name",
        "device_type",
        "device_count",
        "device_unit_price",
        "total_price",
        "created_at",
    )

    search_fields = (
        "device_name",
        "device_type",
        "product__name",
        "product__sku",
        "sale__customer__full_name",
        "sale__customer__national_id",
    )

    list_filter = (
        "device_type",
        "created_at",
    )

    readonly_fields = (
        "total_price",
        "created_at",
    )


class SaleItemInline(admin.TabularInline):
    model = SaleItem
    extra = 0


@admin.register(SaleRequest)
class SaleRequestAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "sale_number",
        "shop",
        "customer",
        "status",
        "total_amount",
        "created_at",
    )

    search_fields = (
        "sale_number",
        "customer__full_name",
        "customer__national_id",
        "shop__name",
    )

    list_filter = (
        "status",
        "created_at",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    inlines = (SaleItemInline,)


@admin.register(SaleItem)
class SaleItemAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "sale",
        "product",
        "quantity",
        "unit_price",
        "total_price",
    )

    search_fields = (
        "product__name",
        "sale__sale_number",
    )

    list_filter = ("created_at",)

    readonly_fields = (
        "total_price",
        "created_at",
    )
