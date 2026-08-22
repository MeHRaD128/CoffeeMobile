from django.db import models
from django.conf import settings

# Create your models here.

class Settlement(models.Model):


    STATUS_CHOICES = [

        ("PENDING", "Pending"),
        ("PROCESSING", "Processing"),
        ("PAID", "Paid"),
        ("CANCELLED", "Cancelled"),

    ]


    shop = models.ForeignKey(
        "organizations.Shop",
        on_delete=models.PROTECT,
        related_name="settlements"
    )


    settlement_number = models.CharField(
        max_length=100,
        unique=True
    )


    total_amount = models.DecimalField(
        max_digits=15,
        decimal_places=0
    )


    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING"
    )


    processed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="processed_settlements"
    )


    paid_at = models.DateTimeField(
        null=True,
        blank=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):
        return self.settlement_number





class SettlementItem(models.Model):


    settlement = models.ForeignKey(
        Settlement,
        on_delete=models.CASCADE,
        related_name="items"
    )


    invoice = models.ForeignKey(
        "billing.Invoice",
        on_delete=models.PROTECT
    )


    invoice_amount = models.DecimalField(
        max_digits=15,
        decimal_places=0
    )


    shop_amount = models.DecimalField(
        max_digits=15,
        decimal_places=0
    )


    central_fee = models.DecimalField(
        max_digits=15,
        decimal_places=0,
        default=0 # type: ignore
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )
    