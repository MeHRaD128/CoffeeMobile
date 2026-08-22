from django.contrib import admin
from .models import User
from django.contrib.auth.admin import UserAdmin

# Register your models here.

@admin.register(User)
class CustomUserAdmin(UserAdmin):

    model = User

    list_display = [
        "phone_number",
        "username",
        "role",
        "is_staff",
        "is_active",
        "created_at",
    ]

    search_fields = [
        "phone_number",
        "username",
        "national_code",
    ]

    list_filter = [
        "role",
        "is_staff",
        "is_active",
    ]

    fieldsets = (
        (None, {
            "fields": (
                "username",
                "phone_number",
                "password",
            )
        }),

        ("Personal Info", {
            "fields": (
                "national_code",
                "role",
            )
        }),

        ("Permissions", {
            "fields": (
                "is_active",
                "is_staff",
                "is_superuser",
                "groups",
                "user_permissions",
            )
        }),

        ("Dates", {
            "fields": (
                "last_login",
                "created_at",
                "updated_at",
            )
        }),
    )

    readonly_fields = [
        "created_at",
        "updated_at",
    ]
