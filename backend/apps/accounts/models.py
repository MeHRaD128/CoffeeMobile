from django.db import models
from django.conf import settings
from django.contrib.auth.models import AbstractUser

# Create your models here.

class User(AbstractUser):

    ROLE_CHOICES = (
        ("SUPER_ADMIN", "مدیر کل"),
        ("CENTRAL_MANAGER", "مدیر دفتر مرکزی"),
        ("FINANCE", "واحد مالی"),
        ("SHOP_OWNER", "صاحب فروشگاه"),
        ("SHOP_STAFF", "کارمند فروشگاه"),
        ("CUSTOMER", "مشتری"),
    )

    phone_number = models.CharField(max_length=11, unique=True)

    role = models.CharField(max_length=30, choices=ROLE_CHOICES, default="CUSTOMER")

    national_code = models.CharField(max_length=10, null=True, blank=True, unique=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = "phone_number"

    REQUIRED_FIELDS = ["username"]

    def __str__(self):

        return self.phone_number


class ActiveSession(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="active_sessions",
    )

    device_name = models.CharField(max_length=255, default="Unknown Device")

    ip_address = models.GenericIPAddressField(null=True, blank=True)

    user_agent = models.TextField(blank=True, null=True)

    refresh_token = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    last_activity = models.DateTimeField(auto_now=True)

    is_active = models.BooleanField(default=True)

    def __str__(self):

        return f"{self.user} - {self.device_name}"
