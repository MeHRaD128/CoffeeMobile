from django.db import models
from django.conf import settings

# Create your models here.


class Organization(models.Model):

    TYPE_CHOICES = [
        ("COMPANY", "Company"),
        ("CENTRAL_OFFICE", "Central Office"),
    ]

    name = models.CharField(
        max_length=255,
    )

    code = models.CharField(
        max_length=50,
        unique=True,
    )

    organization_type = models.CharField(
        max_length=30,
        choices=TYPE_CHOICES,
        default="COMPANY",
    )

    phone = models.CharField(
        max_length=20,
        blank=True,
    )

    email = models.EmailField(
        blank=True,
    )

    address = models.TextField(
        blank=True,
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):

        return self.name


class Shop(models.Model):

    class Status(models.TextChoices):

        PENDING = "PENDING", "در انتظار بررسی"

        APPROVED = "APPROVED", "تأیید شده"

        REJECTED = "REJECTED", "رد شده"

        SUSPENDED = "SUSPENDED", "معلق"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="owned_shops",
    )

    staff = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name="managed_shops",
        blank=True,
    )

    name = models.CharField(
        max_length=255,
    )

    business_license_number = models.CharField(
        max_length=16,
        unique=True,
    )

    phone = models.CharField(
        max_length=20,
    )

    account_number = models.CharField(
        max_length=30,
        unique=True,
        null=True,
        blank=True,
    )

    iban = models.CharField(
        max_length=26,
        unique=True,
        null=True,
        blank=True,
    )

    guild_category = models.CharField(
        max_length=255,
    )

    address = models.TextField(
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_shops",
    )

    reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    rejection_reason = models.TextField(
        blank=True,
    )

    suspension_reason = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):

        return self.name


class ShopFinancingPlan(models.Model):

    shop = models.ForeignKey(
        Shop,
        on_delete=models.CASCADE,
        related_name="financing_plans",
    )

    plan = models.ForeignKey(
        "central.FinancingPlan",
        on_delete=models.PROTECT,
        related_name="shop_assignments",
    )

    is_active = models.BooleanField(
        default=True,
    )

    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="assigned_shop_financing_plans",
    )

    assigned_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:

        constraints = [
            models.UniqueConstraint(
                fields=["shop", "plan"],
                name="unique_shop_financing_plan",
            )
        ]

    def __str__(self):
        return f"{self.shop.name} - {self.plan.name}"
