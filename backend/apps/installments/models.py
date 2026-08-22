from django.db import models
from decimal import Decimal

# Create your models here.

class Installment(models.Model):

    sale = models.ForeignKey(
        "sales.InstallmentSale",
        on_delete=models.CASCADE,
        related_name="installments",
    )

    month_number = models.PositiveIntegerField()

    due_date = models.DateField()

    amount = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    paid_amount = models.DecimalField(
        max_digits=18,
        decimal_places=0,
        default=0,  # type: ignore
    )

    is_paid = models.BooleanField(default=False)

    paid_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["month_number"]

        constraints = [
            models.UniqueConstraint(
                fields=["sale", "month_number"],
                name="unique_installment_per_sale_month",
            )
        ]

    def __str__(self):
        return f"{self.sale} - قسط {self.month_number}"
