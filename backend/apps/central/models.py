from django.db import models
from decimal import Decimal

# Create your models here.


class FinancingPlan(models.Model):

    class Code(models.TextChoices):

        CHECK = "CHECK", "طرح چک"

        GOLD = "GOLD", "طرح طلا"

        SOCIAL_SECURITY = (
            "RETIREMENT",
            "طرح بازنشستگان تأمین اجتماعی",
        )

        CHECK_TWO_MONTH = (
            "TWO_MONTH_CHECK",
            "طرح چک دوماهه",
        )

    code = models.CharField(
        max_length=30,
        choices=Code.choices,
        unique=True,
    )

    name = models.CharField(
        max_length=100,
    )

    fee_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("0.00"),
    )

    is_active = models.BooleanField(
        default=True,
    )

    description = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"{self.name} - {self.fee_percent}%"
