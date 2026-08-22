from django.contrib import admin
from .models import Installment

# Register your models here.


@admin.register(Installment)
class InstallmentAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "sale",
        "month_number",
        "amount",
        "paid_amount",
        "is_paid",
        "due_date",
        "paid_at",
    )

    list_filter = (
        "is_paid",
        "due_date",
        "created_at",
    )

    search_fields = (
        "sale__items__device_name",
        "sale__customer__full_name",
        "sale__customer__national_id",
    )

    readonly_fields = ("created_at",)
