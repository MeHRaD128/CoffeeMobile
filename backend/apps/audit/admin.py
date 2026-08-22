from django.contrib import admin
from .models import AuditLog

# Register your models here.

@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "action",
        "model_name",
        "object_id",
        "created_at",
    )

    list_filter = (
        "action",
        "model_name",
    )

    search_fields = (
        "model_name",
        "description",
        "user__phone_number",
    )

    readonly_fields = (
        "created_at",
    )
