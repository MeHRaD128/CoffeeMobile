from django.db import models
from django.conf import settings

# Create your models here.

class Approval(models.Model):

    TYPE_CHOICES = [

        ("SHOP", "Shop Approval"),
        ("SALE", "Sale Approval"),
        ("CUSTOMER", "Customer Approval"),

    ]


    STATUS_CHOICES = [

        ("PENDING", "Pending"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),

    ]


    approval_type = models.CharField(
        max_length=50,
        choices=TYPE_CHOICES
    )


    approval_level = models.PositiveIntegerField(
        default=1
    )


    object_id = models.PositiveIntegerField()


    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING"
    )


    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="assigned_approvals"
    )


    decided_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="decided_approvals"
    )


    comment = models.TextField(
        blank=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    decided_at = models.DateTimeField(
        null=True,
        blank=True
    )



    def __str__(self):
        return f"{self.approval_type} - {self.status}"





class ApprovalHistory(models.Model):


    approval = models.ForeignKey(
        Approval,
        on_delete=models.CASCADE,
        related_name="history"
    )


    action = models.CharField(
        max_length=100
    )


    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT
    )


    description = models.TextField(
        blank=True
    )


    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )
