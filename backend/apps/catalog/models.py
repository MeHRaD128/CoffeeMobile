from django.db import models

# Create your models here.

class Category(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )


    description = models.TextField(
        blank=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):
        return self.name




class Brand(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):
        return self.name




class Product(models.Model):

    STATUS_CHOICES = [

        ("ACTIVE", "Active"),
        ("INACTIVE", "Inactive"),

    ]


    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products"
    )


    brand = models.ForeignKey(
        Brand,
        on_delete=models.PROTECT,
        related_name="products"
    )


    sku = models.CharField(
        max_length=100,
        unique=True
    )


    name = models.CharField(
        max_length=255
    )


    model_number = models.CharField(
        max_length=100,
        blank=True
    )


    description = models.TextField(
        blank=True
    )


    base_price = models.DecimalField(
        max_digits=15,
        decimal_places=0
    )


    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="ACTIVE"
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    updated_at = models.DateTimeField(
        auto_now=True
    )
    