from django.db import models

# Create your models here.


class Invoice(models.Model):

    STATUS_CHOICES = [
        ("DRAFT", "Draft"),
        ("ISSUED", "Issued"),
        ("PAID", "Paid"),
        ("CANCELLED", "Cancelled"),
        ("REFUNDED", "Refunded"),
    ]

    invoice_number = models.CharField(
        max_length=100,
        unique=True,
    )

    sale = models.OneToOneField(
        "sales.InstallmentSale",
        on_delete=models.PROTECT,
        related_name="invoice",
    )

    shop = models.ForeignKey(
        "organizations.Shop",
        on_delete=models.PROTECT,
        related_name="invoices",
    )

    customer = models.ForeignKey(
        "customers.Customer",
        on_delete=models.PROTECT,
        related_name="invoices",
    )

    total_amount = models.DecimalField(
        max_digits=15,
        decimal_places=0,
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="DRAFT",
    )

    issued_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    paid_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return self.invoice_number


class InvoiceItem(models.Model):

    invoice = models.ForeignKey(
        Invoice,
        on_delete=models.CASCADE,
        related_name="items",
    )

    product = models.ForeignKey(
        "catalog.Product",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
    )

    device_name = models.CharField(
        max_length=255,
    )

    device_type = models.CharField(
        max_length=100,
        blank=True,
    )

    quantity = models.PositiveIntegerField(
        default=1,
    )

    unit_price = models.DecimalField(
        max_digits=15,
        decimal_places=0,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    @property
    def total_price(self):
        return self.quantity * self.unit_price
