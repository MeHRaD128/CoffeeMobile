from django.contrib import admin
from .models import Payment

# Register your models here.

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):

    list_display = [
        "id",
        "installment",
        "amount",
        "payment_method",
        "status",
        "paid_by",
        "created_at",
    ]

    search_fields = [
        "transaction_id",
        "installment__contract__contract_number",
    ]

    list_filter = [
        "status",
        "payment_method",
        "created_at",
    ]

    readonly_fields = [
        "created_at",
    ]
