from django.contrib import admin
from .models import Customer, CustomerDocument, CreditProfile

# Register your models here.

class CustomerDocumentInline(admin.TabularInline):

    model = CustomerDocument
    extra = 0



@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):

    list_display = [
        "full_name",
        "national_id",
        "mobile_number",
        "created_at",
    ]

    search_fields = [
        "full_name",
        "national_id",
        "phone_number",
    ]

    inlines = [
        CustomerDocumentInline,
    ]



@admin.register(CustomerDocument)
class CustomerDocumentAdmin(admin.ModelAdmin):

    list_display = [
        "customer",
        "document_type",
        "uploaded_at",
    ]

    list_filter = [
        "document_type",
    ]



@admin.register(CreditProfile)
class CreditProfileAdmin(admin.ModelAdmin):

    list_display = [
        "customer",
        "credit_score",
        "credit_limit",
        "status",
        "checked_at",
    ]

    list_filter = [
        "status",
    ]

    search_fields = [
        "customer__full_name",
        "customer__phone_number",
    ]
    