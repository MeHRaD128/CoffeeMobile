from django.contrib import admin
from .models import SystemSetting

# Register your models here.

@admin.register(SystemSetting)
class SystemSettingAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "key",
        "value_type",
        "is_active",
        "updated_at",
    )

    list_filter = (
        "value_type",
        "is_active",
    )

    search_fields = (
        "key",
        "description",
    )
