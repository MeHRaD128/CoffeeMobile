from django.contrib import admin
from .models import Invoice, InvoiceItem

# Register your models here.

class InvoiceItemInline(admin.TabularInline):

    model = InvoiceItem
    extra = 0



@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):

    list_display = [
        "invoice_number",
        "sale",
        "shop",
        "customer",
        "total_amount",
        "status",
        "created_at",
    ]

    search_fields = [
        "invoice_number",
        "customer__full_name",
        "shop__name",
    ]

    list_filter = [
        "status",
        "created_at",
    ]

    inlines = [
        InvoiceItemInline,
    ]



@admin.register(InvoiceItem)
class InvoiceItemAdmin(admin.ModelAdmin):

    list_display = [
        "invoice",
        "product",
        "quantity",
        "unit_price",
    ]
