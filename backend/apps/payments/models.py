from django.db import models
from decimal import Decimal
from django.conf import settings

# Create your models here.


class Payment(models.Model):

    METHOD_CHOICES = [
        ("CASH", "Cash"),
        ("CARD", "Card"),
        ("ONLINE", "Online"),
        ("TRANSFER", "Bank Transfer"),
    ]

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("SUCCESS", "Success"),
        ("FAILED", "Failed"),
        ("REFUNDED", "Refunded"),
    ]

    installment = models.ForeignKey(
        "installments.Installment",
        on_delete=models.PROTECT,
        related_name="payments",
        null=True,
        blank=True,
    )

    invoice = models.ForeignKey(
        "billing.Invoice",
        on_delete=models.PROTECT,
        related_name="payments",
        null=True,
        blank=True,
    )

    amount = models.DecimalField(max_digits=15, decimal_places=0)

    payment_method = models.CharField(max_length=20, choices=METHOD_CHOICES)

    description = models.TextField(blank=True)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")

    transaction_id = models.CharField(
        max_length=255, unique=True, null=True, blank=True
    )

    paid_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="payments",
    )

    paid_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment {self.pk}"
