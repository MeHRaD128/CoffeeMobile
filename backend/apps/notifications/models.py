from django.db import models
from django.conf import settings

# Create your models here.

class Notification(models.Model):


    TYPE_CHOICES = [

        ("SYSTEM", "System"),
        ("SALE", "Sale"),
        ("PAYMENT", "Payment"),
        ("INSTALLMENT", "Installment"),
        ("APPROVAL", "Approval"),

    ]


    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications"
    )


    notification_type = models.CharField(
        max_length=30,
        choices=TYPE_CHOICES,
        default="SYSTEM"
    )


    title = models.CharField(
        max_length=255
    )


    message = models.TextField()


    # برای اتصال به هر مدل دیگر
    # مثلا SaleRequest یا Payment
    object_type = models.CharField(
        max_length=100,
        blank=True
    )


    object_id = models.PositiveIntegerField(
        null=True,
        blank=True
    )


    is_read = models.BooleanField(
        default=False
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    read_at = models.DateTimeField(
        null=True,
        blank=True
    )


    def __str__(self):
        return self.title
    