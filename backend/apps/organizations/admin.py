from django.contrib import admin
from .models import Organization, Shop


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "code",
        "organization_type",
        "phone",
        "email",
        "is_active",
    )

    list_filter = (
        "organization_type",
        "is_active",
    )

    search_fields = (
        "name",
        "code",
        "phone",
        "email",
    )


@admin.register(Shop)
class ShopAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "owner",
        "business_license_number",
        "phone",
        "guild_category",
        "status",
        "created_at",
    )

    list_filter = ("status",)

    search_fields = (
        "name",
        "business_license_number",
        "phone",
        "owner__username",
        "owner__phone_number",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)
