from django.db import models

# Create your models here.

class Warehouse(models.Model):

    TYPE_CHOICES = [

        ("CENTRAL", "Central Warehouse"),
        ("SHOP", "Shop Warehouse"),

    ]


    name = models.CharField(
        max_length=255
    )


    warehouse_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES
    )


    shop = models.OneToOneField(
        "organizations.Shop",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="warehouse"
    )


    address = models.TextField(
        blank=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):
        return self.name





class Stock(models.Model):


    warehouse = models.ForeignKey(
        Warehouse,
        on_delete=models.CASCADE,
        related_name="stocks"
    )


    product = models.ForeignKey(
        "catalog.Product",
        on_delete=models.PROTECT,
        related_name="stocks"
    )


    quantity = models.PositiveIntegerField(
        default=0
    )


    updated_at = models.DateTimeField(
        auto_now=True
    )


    class Meta:
        unique_together = (
            "warehouse",
            "product",
        )


    def __str__(self):
        return f"{self.product} - {self.quantity}"






class StockMovement(models.Model):


    TYPE_CHOICES = [

        ("IN", "Stock In"),
        ("OUT", "Stock Out"),
        ("TRANSFER", "Transfer"),

    ]


    warehouse = models.ForeignKey(
        Warehouse,
        on_delete=models.PROTECT
    )


    product = models.ForeignKey(
        "catalog.Product",
        on_delete=models.PROTECT
    )


    movement_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES
    )


    quantity = models.IntegerField()


    reference = models.CharField(
        max_length=255,
        blank=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )
